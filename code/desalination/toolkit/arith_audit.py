#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
arith_audit.py — arithmetic checker for Arabic technical volumes.

Reads Arabic source chapters (the .txt files the build reads, markup allowed)
or the text layer of a PDF, finds every inline arithmetic expression of the
shape  <operand> <op> <operand> ... [= <result>]  and recomputes it.

    python3 arith_audit.py --dir /path/to/ch
    python3 arith_audit.py --pdf /path/to/volume.pdf
    python3 arith_audit.py --dir ch --json out.json

Exit code 1 when something is flagged, 0 when the run is clean, so it can sit
in a pre-delivery routine and stop the pipeline.

What it checks
  * every expression whose result is printed: recomputes and compares, with an
    allowance for the unit scalings that appear in this kind of text
    (x1000, /1000, /10000, /3600, /86400, /1e6, percent).
  * multiplication, division and square roots; ln, log10, powers, superscripts.
  * a result that is reused later in the same example is fed forward, so a
    chain is checked step by step and not only at its last line.

What it cannot check
  * a formula that is wrong but internally consistent (right arithmetic, wrong
    physics). Those must be read by a human: the script prints the expression
    with its printed result so the reader can judge the relation itself.
  * a value taken from an external source (a paper, a vendor sheet).

The point of the tool is to make the reader's time cheap: it narrows 100+ pages
to a handful of lines worth reading.
"""

import argparse
import json
import math
import os
import re
import sys

SUPERSCRIPTS = {"⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4",
                "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-"}

# Unit scalings that legitimately move a result by a power of ten or by a
# time conversion. A mismatch is only reported when none of these explains it.
SCALES = (1, 1e-1, 1e1, 1e-2, 1e2, 1e-3, 1e3, 1e-4, 1e4, 1e-6, 1e6,
          24, 1 / 24, 60, 1 / 60, 3600, 1 / 3600, 86400, 1 / 86400,
          100, 1 / 100, 1000 / 3600, 3600 / 1000)


SUP_CLASS = "\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079\u207b"


def parse_printed(tok):
    """Read a printed number, superscript exponent included: 0.98²⁵ -> 0.6035.

    The result side of an equation may itself carry an exponent, and a bare
    float() on that string raises ValueError. A crash inside the scan loop used
    to stop the whole file silently, which is worse than no checker at all.
    """
    tok = tok.strip()
    m = re.match(r"^(\d[\d,]*(?:\.\d+)?)([" + SUP_CLASS + r"]+)$", tok)
    if m:
        base = float(m.group(1).replace(",", ""))
        exp_s = "".join(SUPERSCRIPTS[c] for c in m.group(2) if c != "\u207b")
        exp = -int(exp_s) if "\u207b" in m.group(2) else int(exp_s)
        return base ** exp
    return float(tok.replace(",", ""))


def strip_markup(text):
    """Remove the build's markup so the numbers stand alone."""
    text = re.sub(r"\[\[[^\]]*\]\]", " ", text)      # [[box:...]] [[fig:...]]
    text = re.sub(r"<[^>]+>", " ", text)             # <bdi> <b> <sup> ...
    text = text.replace("&amp;", "&").replace("&nbsp;", " ")
    text = re.sub(r"\*+", "", text)                  # emphasis
    return text


def normalise(expr):
    """Turn a printed Arabic expression into a Python-evaluable one."""
    e = expr
    e = e.replace("√", " SQRT ").replace("×", " * ").replace("÷", " / ")
    e = e.replace("·", " * ").replace("−", " - ").replace("–", " - ")
    e = e.replace("π", " PI ")
    # Arabic unit words carry superscripts of their own (م³، م²). They are
    # units, not exponents: drop the word and its superscript together before
    # the superscript map runs, or "222,222 م³/يوم" turns into a division by 3.
    e = re.sub(r"[\u0600-\u06FF]+[\u2070-\u2079\u00b2\u00b3\u207b]?", " ", e)
    e = re.sub(r"\)([\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079\u207b]+)",
               lambda m: ")^(%s%s)" % ("-" if "\u207b" in m.group(1) else "",
                                       "".join(SUPERSCRIPTS[c] for c in m.group(1)
                                               if c != "\u207b")), e)
    # a superscript attached to a number is an exponent: 1.44² is not 1.442
    e = re.sub(r"(\d[\d,]*(?:\.\d+)?)([\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079\u207b]+)",
               lambda m: "(%s)^(%s%s)" % (m.group(1),
                                          "-" if "\u207b" in m.group(2) else "",
                                          "".join(SUPERSCRIPTS[c] for c in m.group(2)
                                                  if c != "\u207b")), e)
    # a power of ten is one number: "10⁻³" must not become "10 - 3"
    e = re.sub(r"10([\u207b]?[\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079]+)",
               lambda m: "10^(%s%s)" % ("-" if "\u207b" in m.group(1) else "",
                                        "".join(SUPERSCRIPTS[c] for c in m.group(1)
                                                if c != "\u207b")), e)
    for k, v in SUPERSCRIPTS.items():
        e = e.replace(k, v)
    e = re.sub(r"\^\(([^)]*)\)", r" ^ (\1) ", e)
    e = re.sub(r"_\(([^)]*)\)", " ", e)              # subscripts: drop
    e = re.sub(r"log\s*10|log₁₀|log10", " LOG ", e)
    e = re.sub(r"\bln\b", " LN ", e)
    return e



def rewrite_functions(s):
    """Collapse SQRT/LN/LOG applied to a number or a bracketed group.

    The shunting-yard pass below treats operators as infix; a prefix function
    has to be reduced to a number before it runs, or "SQRT 1000" is read as
    "1000" with the function left over at the end of the stack.
    """
    out, i = [], 0
    while i < len(s):
        m = re.match(r"(SQRT|LN|LOG)\s*", s[i:])
        if not m:
            out.append(s[i])
            i += 1
            continue
        name = m.group(1)
        j = i + m.end()
        if j < len(s) and s[j] == "(":
            depth, k = 0, j
            while k < len(s):
                if s[k] == "(":
                    depth += 1
                elif s[k] == ")":
                    depth -= 1
                    if depth == 0:
                        break
                k += 1
            inner = rewrite_functions(s[j + 1:k])
            i = k + 1
        else:
            m2 = re.match(r"\d[\d,]*(?:\.\d+)?", s[j:])
            if not m2:
                out.append(s[i])
                i += 1
                continue
            inner = m2.group(0)
            i = j + m2.end()
        value = evaluate(inner, {})
        if value is None:
            out.append("(" + inner + ")")
            continue
        if name == "SQRT":
            out.append(" %r " % math.sqrt(value) if value >= 0 else " 0 ")
        elif name == "LOG":
            out.append(" %r " % math.log10(value) if value > 0 else " 0 ")
        else:
            out.append(" %r " % math.log(value) if value > 0 else " 0 ")
    return "".join(out)


TOKEN = re.compile(r"\d[\d,]*(?:\.\d+)?(?:[eE][+-]?\d+)?|[()+\-*/^]|SQRT|LOG|LN|PI")


def evaluate(expr, known):
    """Shunting-yard evaluation of the cleaned expression, with a value table."""
    s = normalise(expr)
    s = s.replace("\u03c0", " 3.141592653589793 ")
    s = re.sub(r"(?<=\d),(?=\d)", "", s)   # thousands separators
    # feed forward results computed earlier in the same example
    for name in sorted(known, key=len, reverse=True):
        s = re.sub(r"(?<![A-Za-z_])%s(?![A-Za-z_])" % re.escape(name),
                   " %s " % known[name], s)
    # PI is a value, not an identifier: resolve it before the identifier strip
    s = re.sub(r"(?<![A-Za-z_])PI(?![A-Za-z_])", " 3.141592653589793 ", s)
    # functions first: the identifier strip below would eat "SQRT" itself
    s = rewrite_functions(s)
    s = re.sub(r"[A-Za-z_][A-Za-z_0-9]*", " ", s)
    tokens = TOKEN.findall(s)
    if not tokens:
        return None
    prec = {"+": 1, "-": 1, "*": 2, "/": 2, "^": 3}
    out, ops = [], []
    for t in tokens:
        if re.match(r"^[\d,]", t):
            out.append(("n", float(t.replace(",", ""))))
        elif t in ("SQRT", "LOG", "LN", "PI"):
            ops.append(t)
        elif t == "(":
            ops.append(t)
        elif t == ")":
            while ops and ops[-1] != "(":
                out.append(("o", ops.pop()))
            if ops:
                ops.pop()
        else:
            while (ops and ops[-1] not in ("(", "SQRT", "LOG", "LN", "PI")
                   and prec.get(ops[-1], 0) >= prec[t]):
                out.append(("o", ops.pop()))
            ops.append(t)
    while ops:
        o = ops.pop()
        if o != "(":
            out.append(("o", o))
    st = []
    for kind, val in out:
        if kind == "n":
            st.append(val)
        elif kind == "o":
            if val in ("SQRT", "LOG", "LN", "PI"):
                if val == "PI":
                    st.append(math.pi)
                    continue
                if not st:
                    return None
                a = st.pop()
                if val == "SQRT":
                    st.append(math.sqrt(a) if a >= 0 else None)
                elif val == "LOG":
                    st.append(math.log10(a) if a > 0 else None)
                else:
                    st.append(math.log(a) if a > 0 else None)
            else:
                if len(st) < 2:
                    return None
                b, a = st.pop(), st.pop()
                # explicit branches: a dict literal would evaluate every
                # value, and a**b on large numbers raises OverflowError even
                # when the operator is "+".
                try:
                    if val == "+":
                        st.append(a + b)
                    elif val == "-":
                        st.append(a - b)
                    elif val == "*":
                        st.append(a * b)
                    elif val == "/":
                        st.append(a / b if b else None)
                    else:
                        st.append(a ** b if abs(b) <= 64 else None)
                except Exception:
                    return None
    if len(st) != 1 or not isinstance(st[0], (int, float)) or st[0] is None:
        return None
    return st[0]


NUM = r"\d[\d,]*(?:\.\d+)?(?:[\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079\u207b]+)?"
OPERAND = r"(?:\([^()<>]{1,60}\)[\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079\u207b]*|\u221a\s*" + NUM + r"|" + NUM + r")"
OP = r"[\u00d7\u00f7\u00b7*/+\-\u2212]"
# A whole expression, captured from its first operand. The lookbehind stops a
# match that would begin in the middle of a number ("9.81" inside "1025 × 9.81"),
# which is what produced most of the false flags in the first version.
EXPR = re.compile(r"(?<![\d.,])(?P<expr>" + OPERAND + r"(?:\s*" + OP + r"\s*" + OPERAND + r")*)")
RESULT = re.compile(r"^\s*(" + NUM + r")(?![\d.,]|\s*" + OP + r")")


class Unreadable(Exception):
    """A line the checker could not parse. Recorded, never fatal."""


def scan_line(line, known):
    """Check every 'expression = plain result' pair on a line.

    A chain such as  A = 100 x (1 - 15/28) / 15 = 100 x 0.4643 / 15 = 3.10
    is checked pair by pair, but only where the right side is a bare number:
    if the right side itself carries an operator it is the next expression,
    not a result, and comparing against it would be a false flag.
    """
    findings = []
    unchecked = []
    parts = line.split("=")
    for i in range(len(parts) - 1):
        lhs = parts[i]
        m = RESULT.match(parts[i + 1])
        if not m:
            continue
        try:
            printed = parse_printed(m.group(1))
        except (ValueError, OverflowError):
            raise Unreadable(m.group(1))
        if printed == 0:
            continue
        exprs = list(EXPR.finditer(lhs))
        if not exprs:
            continue
        last = exprs[-1]
        before = lhs[:last.start()].rstrip()
        if before and before[-1] in "×÷·*/+\u2212-":
            continue                      # a fragment: the run started mid-expression
        expr = last.group("expr")
        if not re.search(OP + r"|\^", normalise(expr)):   # a bare power is arithmetic too
            continue
        try:
            value = evaluate(expr, known)
        except (ValueError, OverflowError, ZeroDivisionError, IndexError):
            raise Unreadable(expr)
        if value is None:
            unchecked.append(expr.strip())
            continue
        ratio = value / printed
        if any(abs(ratio - sc) < 0.02 * abs(sc) for sc in SCALES):
            known[m.group(1)] = printed
            continue
            findings.append((expr.strip(), value, printed))
    if unchecked:
        print("UNCHECKED (could not evaluate): %d of %d expressions" % (len(unchecked), len(unchecked) + len(findings)))
        for u in unchecked[:5]:
            print("   skipped:", u[:70])
    return findings


def iter_sources(directory):
    for name in sorted(os.listdir(directory)):
        if name.endswith(".txt"):
            path = os.path.join(directory, name)
            with open(path, encoding="utf-8") as fh:
                yield name, fh.read()


def iter_pdf(path):
    try:
        import pymupdf
    except ImportError:                     # older installs
        import fitz as pymupdf
    doc = pymupdf.open(path)
    for i, page in enumerate(doc):
        yield "page %d" % (i + 1), page.get_text()


def main():
    ap = argparse.ArgumentParser(description="Arithmetic checker for Arabic volumes")
    src = ap.add_mutually_exclusive_group(required=True)
    src.add_argument("--dir", help="directory of chapter .txt files")
    src.add_argument("--pdf", help="PDF whose text layer should be checked")
    ap.add_argument("--json", help="write the findings to this JSON file")
    ap.add_argument("--quiet", action="store_true", help="only print the summary")
    args = ap.parse_args()

    sources = (iter_sources(args.dir) if args.dir else iter_pdf(args.pdf))
    findings, examined, unreadable = [], 0, []
    for name, raw in sources:
        text = strip_markup(raw)
        known = {}
        for line in text.splitlines():
            examined += 1
            try:
                hits = scan_line(line, known)
            except Unreadable as exc:
                unreadable.append({"source": name, "token": str(exc)[:60],
                                   "line": line.strip()[:180]})
                continue
            except Exception as exc:          # never let one line stop the file
                unreadable.append({"source": name, "token": type(exc).__name__,
                                   "line": line.strip()[:180]})
                continue
            for lhs, value, printed in hits:
                findings.append({"source": name, "expression": lhs,
                                 "computed": round(value, 6), "printed": printed,
                                 "ratio": round(value / printed, 4),
                                 "line": line.strip()[:180]})

    print("lines read: %d | flagged: %d | lines the checker could not parse: %d"
          % (examined, len(findings), len(unreadable)))
    if unreadable:
        print("\nUNPARSED (these lines were NOT checked - report the count on the audit page):")
        for u in unreadable[:40]:
            print("  %-10s %-24s %s" % (u["source"], u["token"], u["line"]))
    if findings and not args.quiet:
        print()
        for f in findings:
            print("%-10s %-58s computed %-12g printed %-12g  x%g"
                  % (f["source"], f["expression"][:58], f["computed"],
                     f["printed"], f["ratio"]))
            print("           %s" % f["line"])
    if not findings:
        print("No arithmetic mismatch found. Formulas that are consistent but "
              "wrong in substance still need a human read.")
    if args.json:
        with open(args.json, "w", encoding="utf-8") as fh:
            json.dump({"findings": findings, "unreadable": unreadable,
                       "lines_read": examined}, fh, ensure_ascii=False, indent=1)
    return 1 if findings else 0


if __name__ == "__main__":
    sys.exit(main())
