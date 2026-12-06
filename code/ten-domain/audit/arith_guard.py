# -*- coding: utf-8 -*-
"""Driver around the supplied arith_audit tool.
Runs the tool's own scan_line over a text directory, and reports any line the
tool could not scan (the tool raises instead of skipping), so a crash does not
silently leave part of a volume unchecked.
usage: arith_guard.py <dir> [out.json]"""
import importlib.util, json, sys, traceback

spec = importlib.util.spec_from_file_location("arith", "/downloads/arith_audit-92c2212a.py")
arith = importlib.util.module_from_spec(spec); spec.loader.exec_module(arith)

d = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else None
findings, unscanned, examined = [], [], 0
for name, raw in arith.iter_sources(d):
    text = arith.strip_markup(raw)
    known = {}
    for line in text.splitlines():
        examined += 1
        try:
            hits = arith.scan_line(line, known)
        except Exception as e:
            unscanned.append({"source": name, "line": line.strip()[:180],
                              "error": f"{type(e).__name__}: {e}"})
            continue
        for lhs, value, printed in hits:
            findings.append({"source": name, "expression": lhs, "computed": round(value, 6),
                             "printed": printed, "ratio": round(value / printed, 4),
                             "line": line.strip()[:180]})
print(f"lines read: {examined} | flagged: {len(findings)} | unscanned: {len(unscanned)}")
for f in findings:
    print("FLAG  %-58s computed %-12g printed %-12g x%g" % (f["expression"][:58], f["computed"], f["printed"], f["ratio"]))
    print("      " + f["line"])
for u in unscanned:
    print("UNSCANNED  " + u["error"] + "  |  " + u["line"])
if out:
    json.dump({"findings": findings, "unscanned": unscanned, "examined": examined},
              open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
sys.exit(1 if findings else 0)
