# -*- coding: utf-8 -*-
"""Independent derivation gate.

The arithmetic audit re-reads printed lines: it catches a line that contradicts
itself. It cannot catch an example that was wrong from the start, because the
printed line and the printed answer agree with each other.

This gate does the opposite. Each entry names one worked example, the inputs it
needs (pulled from that example's own text), the physical law as a formula the
checker evaluates itself, and the answer printed in the book. If the recomputed
value and the printed answer disagree, the build fails.

Tolerance: half of the last printed digit, never less than 0.05% of the printed
value (0.05% absorbs the rounding carried through a printed chain).

Usage
  python3 derive_gate.py --dir v5/ch        # one volume
  python3 derive_gate.py --dirs v4/ch v5/ch # several
  python3 derive_gate.py --selftest         # planted-error proof
Exit status is 1 when any example disagrees or has missing inputs, else 0.
"""
import argparse, glob, math, os, re, sys

AR = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")
ARW = {"واحد": 1, "واحدة": 1, "اثنان": 2, "اثنين": 2, "اثنتين": 2, "ثلاثة": 3, "أربعة": 4, "خمسة": 5, "ستة": 6, "سبعة": 7, "ثمانية": 8, "تسعة": 9, "عشرة": 10}
ENV = {"round": round, "ceil": math.ceil, "floor": math.floor, "sqrt": math.sqrt, "log10": math.log10, "ln": math.log, "pi": math.pi,
       "exp": math.exp, "abs": abs, "min": min, "max": max}



# Every law the gate evaluates, with where the relation comes from. "no eq. no."
# means the relation is a standard definition rather than a numbered equation in
# a citable text; nothing here invents an equation number.
LAW_SRC = {
 "concentration factor": "CF = 1/(1-r); RO mass balance, standard form (no eq. no.)",
 "specific energy": "SEC = P*24/Q; definition, unit-consistent form (no eq. no.)",
 "capital recovery": "CRF = i(1+i)^n/((1+i)^n-1); capital recovery factor (no eq. no.)",
 "LCOW from CRF": "LCOW = CAPEX*CRF/annual production + energy + O&M (no eq. no.)",
 "LCOW after tariff rise": "LCOW = CAPEX*CRF/annual production + energy + O&M (no eq. no.)",
 "LCOW after financing cost rise": "LCOW = CAPEX*CRF/annual production + energy + O&M (no eq. no.)",
 "LCOW of thermal option": "LCOW = CAPEX*CRF/annual production + energy + O&M (no eq. no.)",
 "LSI (Langelier)": "LSI = pH - pHs; pHs = (9.3+A+B)-(C+D); Langelier 1936 / ASTM D3739 form",
 "LMTD": "dT_lm = (dT1-dT2)/ln(dT1/dT2); standard heat-exchanger relation",
 "high-pressure pump power": "P[kW] = Q[m3/h]*dP[bar]/36/eff; hydraulic power (no eq. no.)",
 "pump power at higher pressure": "P[kW] = Q[m3/h]*dP[bar]/36/eff; hydraulic power (no eq. no.)",
 "shaft power at pump efficiency": "P_shaft = Q*dP/36/eff (no eq. no.)",
 "hydraulic power of the concentrate": "P[MW] = Q[m3/s]*dP[bar]*0.1 (no eq. no.)",
 "power saved by lower stage pressure": "P[kW] = Q[m3/h]*dP[bar]/36 (no eq. no.)",
 "energy-recovery device efficiency": "eff = (P_feed_out-P_feed_in)/(P_brine_in-P_brine_out) (no eq. no.)",
 "dilution ratio": "S = (Cb-Cm)/(Cm-Ca); mixing mass balance at the outfall",
 "cleaning loop volume": "V = (pi*(d/2)^2*L*1000 + n*void)*N; geometry",
 "active chemical mass from weight percent": "m = V*rho*wt% ; definition",
 "percent change": "(new-old)/old*100 ; definition",
 "percent drop in inlet pressure": "(p1-p2)/p1*100 ; definition",
 "break even": "days = cost/daily penalty ; definition",
 "break-even days of energy penalty": "days = cost/daily penalty ; definition",
 "payback of recovery device": "payback = CAPEX/annual saving ; definition",
}

def num(s):
    s = s.translate(AR).replace(",", "").replace("٬", "").strip()
    if s in ARW:
        return float(ARW[s])
    m = re.search(r"-?\d+(?:\.\d+)?", s.replace(",", ""))
    return float(m.group(0))


def tol(printed):
    m = re.search(r"-?(\d[\d,]*)(?:\.(\d+))?", printed)
    dec = len(m.group(2) or "")
    return max(0.5 * 10 ** (-dec), abs(num(printed)) * 0.0005)


def examples(directory):
    out = []
    for path in sorted(glob.glob(os.path.join(directory, "*.txt"))):
        cur = None
        for ln in open(path, encoding="utf-8").read().split("\n"):
            if ln.startswith("[[box:ex|"):
                vol = os.path.basename(os.path.dirname(os.path.dirname(os.path.abspath(path))))
                cur = {"file": os.path.join(vol, os.path.basename(path)),
                       "title": ln[10:].rstrip("]"), "body": []}
            elif cur is not None and ln.strip().startswith("[[/box]]"):
                out.append(cur); cur = None
            elif cur is not None:
                cur["body"].append(ln)
    for ex in out:
        ex["text"] = "\n".join(ex["body"]).replace("</b>", "")
        m = re.search(r"(\d+-\d+)", ex["title"])
        ex["id"] = (ex["file"].split("/")[0] + "/" + m.group(1)) if m else ex["file"]
    return out


def check(entry, text):
    """Return (status, computed, printed) with status in ok/differ/missing."""
    vals = {}
    for part in entry["in_"].split("|"):
        name, rx = part.split("=", 1)
        m = re.search(rx.strip(), text)
        if not m:
            return "missing:" + name.strip(), None, None
        vals[name.strip()] = num(m.group(1))
    m = re.search(entry["out"], text)
    if not m:
        return "missing:answer", None, None
    printed = m.group(1)
    value = eval(entry["f"], dict(ENV), vals)
    entry["_vals"] = vals
    return ("ok" if abs(value - num(printed)) <= tol(printed) else "differ"), value, printed


def run(dirs, checks, verbose=False, report_path=None):
    exs = {}
    for d in dirs:
        for ex in examples(d):
            exs[ex["id"]] = ex
    seen, ok, differ, missing, qual = set(), 0, 0, 0, 0
    rows_out = []
    for entry in checks:
        ex = exs.get(entry["id"])
        if ex is None:
            print("  NO SUCH EXAMPLE", entry["id"]); differ += 1; continue
        seen.add(entry["id"])
        status, value, printed = check(entry, ex["text"])
        law_src = LAW_SRC.get(entry["law"], "relation defined in this book; no published equation number")
        rows_out.append(dict(example=entry["id"], law=entry["law"], law_text=entry["f"],
                             source=law_src, inputs=entry.get("_vals", {}), computed=value,
                             printed=printed, status=status))
        if status == "ok":
            ok += 1
            if verbose:
                print("  ok      %-12s %-34s %s | computed=%.6g printed=%s"
                      % (entry["id"], entry["law"], entry["f"], value, printed))
        elif status.startswith("missing"):
            missing += 1
            print("  MISSING %-12s %-34s (%s not found in the example text)" % (entry["id"], entry["law"], status))
        else:
            differ += 1
            print("  DIFFER  %-12s %-34s computed=%.6g printed=%s tol=%.6g"
                  % (entry["id"], entry["law"], value, printed, tol(printed)))
    for eid in exs:
        if eid not in seen:
            qual += 1
    if report_path:
        import json
        json.dump(rows_out, open(report_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("examples: %d | gate checks: %d | matched: %d | differed: %d | missing inputs: %d | no numeric answer (qualitative): %d"
          % (len(exs), len(checks), ok, differ, missing, qual))
    return differ + missing


def selftest(checks):
    import shutil, tempfile
    checks = [c for c in checks if c["id"].startswith("v5/")]
    src = "/downloads/v5/ch"
    tmp = os.path.join(tempfile.mkdtemp(), "v5", "ch")
    os.makedirs(tmp)
    try:
        for f in glob.glob(os.path.join(src, "*.txt")):
            shutil.copy(f, tmp)
        base = run([tmp], checks)
        target = os.path.join(tmp, "02.txt")
        t = open(target, encoding="utf-8").read()
        assert "76,364 mg/L" in t
        open(target, "w", encoding="utf-8").write(t.replace("76,364 mg/L", "77,364 mg/L", 1))
        print("--- planted error: 76,364 -> 77,364 in v5 example 2-1 ---")
        planted = run([tmp], checks)
        good = (base == 0 and planted > 0)
        print("selftest: clean run exit=%d, planted run exit=%d -> %s"
              % (base, planted, "PASS (gate rejects the planted error)" if good else "FAIL"))
        return 0 if good else 1
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dirs", nargs="+")
    ap.add_argument("--verbose", action="store_true")
    ap.add_argument("--selftest", action="store_true")
    ap.add_argument("--report", help="write the full check table (example, law, source, inputs, computed, printed) as JSON")
    a = ap.parse_args()
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import checks
    if a.selftest:
        return selftest(checks.CHECKS)
    return 1 if run(a.dirs, checks.CHECKS, a.verbose, a.report) else 0


if __name__ == "__main__":
    sys.exit(main())
