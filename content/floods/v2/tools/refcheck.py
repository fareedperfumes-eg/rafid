#!/usr/bin/env python3
"""Reference checker for the volume's one citation system: author + year in the text,
one source register row per source in each chapter.

Stops the build when:
  - a register row is never cited in its chapter's text,
  - a chapter carries the same row twice,
  - an author-year mention in the text names an author that no register in the volume holds
    (a citation with no target), unless the token is on the written exception list below.

Reads the built html, not the python sources: the register is <table class="src-t"> and the
citations are what actually got printed.
"""
import re, sys

# tokens that look like "Name YYYY" in the text but are not author citations.
NON_AUTHORS = {
    "QGIS": "اسم برنامج داخل مثال اسم ملف (dem_srtm30_2020)",
    "SRTM": "اسم مهمة/منتج لا مؤلف",
    "IMERG": "اسم منتج لا مؤلف",
    "GPM": "اسم مهمة لا مؤلف",
}

YEAR = re.compile(r"(?:19|20)\d{2}")
NAME = re.compile(r"[A-Z\u00C0-\u00DE\u0160\u017D\u0106\u010C\u0110][\w'\u2019-]{2,}")
CITE = re.compile(r"(?<![A-Za-z])([A-Z\u00C0-\u00DE\u0160\u017D\u0106\u010C\u0110][\w'\u2019-]{2,})"
                  r"(?:(?:\s*(?:,|&|and)\s*[A-Z][\w'\u2019-]+)|\s*et al\.?)*\s*\(?((?:19|20)\d{2})\)?")

def plain(s):
    s = re.sub(r"[\u2066-\u2069\u200e\u200f]", "", s)
    s = re.sub(r"<svg.*?</svg>", " ", s, flags=re.S)
    s = re.sub(r"https?://\S+", " ", s)
    s = re.sub(r"<[^>]+>", " ", s)
    s = s.replace("&amp;", "&").replace("&nbsp;", " ")
    return re.sub(r"\s+", " ", s)

def chapters(html):
    return ["c" + p for p in re.split(r'<div class="chap" id="c', html)[1:]]

def register(ch):
    rows = []
    for t in re.findall(r'<table class="src-t">.*?</table>', ch, flags=re.S):
        for tr in re.findall(r"<tr>(.*?)</tr>", t, flags=re.S):
            cells = re.findall(r"<t[hd][^>]*>(.*?)</t[hd]>", tr, flags=re.S)
            if not cells:
                continue
            first = plain(cells[0]).strip()
            if first == "المصدر" or not first:
                continue
            status = plain(cells[2]).strip() if len(cells) > 2 else ""
            typ = plain(cells[1]).strip() if len(cells) > 1 else ""
            rows.append((first, status, typ))
    return rows

def body_text(ch):
    s = re.sub(r'<table class="src-t">.*?</table>', " ", ch, flags=re.S)
    s = re.sub(r'<div class="refblk">.*?</div>', " ", s, flags=re.S)
    return plain(s)

def main(path, json_path=None):
    html = open(path, encoding="utf-8").read()
    chs = chapters(html)
    problems, notes = [], []
    rows = []           # (chapter index, row string, author, year or None)
    bodies = [body_text(ch) for ch in chs]
    XREF = re.compile(r"الفصل\s*2\.(\d{1,2})")
    for ci, ch in enumerate(chs):
        seen = set()
        for r, status, typ in register(ch):
            if r in seen:
                problems.append("chapter %d: the same register row twice: %s" % (ci + 1, r))
            seen.add(r)
            m = NAME.search(r)
            y = YEAR.search(r)
            author = m.group(0) if m else None
            if author is None:
                notes.append("chapter %d: row with no author token, not checked: %s" % (ci + 1, r))
                continue
            pub = any(k in typ for k in ("بحث", "كتاب", "مرجع", "ورقة", "مقال"))
            if y is None:
                if pub:
                    problems.append("chapter %d: publication row with no year: %s" % (ci + 1, r))
                    continue
                notes.append("chapter %d: documentation row, matched by name: %s" % (ci + 1, r))
                if author not in bodies[ci]:
                    problems.append("chapter %d: documentation row never named in the text: %s" % (ci + 1, r))
                continue
            rows.append((ci, r, author, y.group(0) if y else None))
            need = [author] + ([y.group(0)] if y else [])
            def cites(txt):
                return all(t in txt for t in need)
            if cites(bodies[ci]):
                continue
            xr = XREF.search(status)
            if xr:
                target = int(xr.group(1)) - 1
                if not (0 <= target < len(chs)):
                    problems.append("chapter %d: row points at chapter 2.%s, which does not exist: %s"
                                    % (ci + 1, xr.group(1), r))
                elif not cites(bodies[target]):
                    problems.append("chapter %d: row says it was read in chapter 2.%s, but that chapter never cites it: %s"
                                    % (ci + 1, xr.group(1), r))
                else:
                    notes.append("chapter %d: cross-reference to 2.%s checked: %s" % (ci + 1, xr.group(1), r))
                continue
            problems.append("chapter %d: register row never cited in the text: %s" % (ci + 1, r))
    # author-year mentions in the text must have a target somewhere in the volume
    known = {a for _, _, a, _ in rows}
    suppressed = {}
    ndocs = sum(1 for n in notes if "documentation row, matched by name" in n)
    ncites = 0
    for ci, ch in enumerate(chs):
        for m in CITE.finditer(body_text(ch)):
            ncites += 1
            nm, y = m.group(1), m.group(2)
            if nm in known:
                continue
            if nm in NON_AUTHORS:
                suppressed[nm] = NON_AUTHORS[nm]
                continue
            problems.append("chapter %d: citation with no target: %s %s" % (ci + 1, nm, y))
    print("chapters %d | register rows %d | distinct authors %d" % (len(chs), len(rows), len(known)))
    for k, v in sorted(suppressed.items()):
        print("   not an author citation: %s (%s)" % (k, v))
    for n in notes:
        print("   " + n)
    if problems:
        print("REFCHECK FAIL: %d problem(s)" % len(problems))
        for p in problems:
            print("   " + p)
        return 1
    print("REFCHECK PASS: every row cited, every author-year mention has a target, no row twice")
    if json_path:
        import json as _j
        _j.dump({"chapters": len(chs), "rows": len(rows), "authors": len(known), "cites": ncites, "docs": ndocs,
                 "xref": sum(1 for n in notes if n.startswith("chapter") and "cross-reference to" in n),
                 "suppressed": len(suppressed), "problems": 0},
                open(json_path, "w", encoding="utf-8"))
    return 0

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    jp = None
    if "--json" in sys.argv:
        jp = sys.argv[sys.argv.index("--json") + 1]
        args = [a for a in args if a != jp]
    sys.exit(main(args[0] if args else "out/body.html", jp))
