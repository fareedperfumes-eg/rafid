# -*- coding: utf-8 -*-
"""Runs the two audit-kit scripts (rtl_order_check, arith_audit) on a built
volume and returns their own counts for the audit page."""
import re
import subprocess


def audit_tools(pdf, src=None):
    fails = []
    fails = []
    d = {"kit_spots": "\u2014", "kit_compared": "\u2014", "kit_mismatch": "\u2014",
         "kit_lines": "\u2014", "kit_flagged": "\u2014", "kit_stop": "", "dash_tokens": "\u2014", "dash_distinct": "\u2014", "dash_rev": "\u2014", "dash_missing": "\u2014"}
    try:
        r = subprocess.run(["python3", "tools/rtl_order_check.py", "--pdf", pdf],
                           capture_output=True, text=True, timeout=300)
        m = re.search(r"arithmetic lines: (\d+) \| compared: (\d+) \| order mismatches: (\d+)", r.stdout)
        if m:
            d["kit_spots"] = int(m.group(1))
            d["kit_compared"] = int(m.group(2))
            d["kit_mismatch"] = int(m.group(3))
            d["kit_uncompared"] = d["kit_spots"] - d["kit_compared"]
        if r.returncode == 1:
            d["kit_stop"] = "order mismatch"
        if not m:
            fails.append("rtl_order_check printed no counts")
    except Exception as exc:
        fails.append("rtl_order_check failed to run: %s" % exc)
    try:
        r = subprocess.run(["python3", "tools/arith_audit.py", "--pdf", pdf, "--quiet"],
                           capture_output=True, text=True, timeout=300)
        m = re.search(r"lines read: (\d+) \| flagged: (\d+)", r.stdout)
        if m:
            d["kit_lines"] = int(m.group(1))
            d["kit_flagged"] = int(m.group(2))
        else:
            fails.append("arith_audit printed no counts")
    except Exception as exc:
        fails.append("arith_audit failed to run: %s" % exc)
    if src:
        try:
            r = subprocess.run(["python3", "dashchk.py", pdf, "--src", src],
                               capture_output=True, text=True, timeout=300)
            m = re.search(r"source tokens: (\d+) \((\d+) distinct\) \|.*?reversed: (\d+) \| not found: (\d+)", r.stdout)
            if m:
                d["dash_tokens"] = int(m.group(1))
                d["dash_distinct"] = int(m.group(2))
                d["dash_rev"] = int(m.group(3))
                d["dash_missing"] = int(m.group(4))
        except Exception as exc:
            fails.append("dash check failed to run: %s" % exc)
    if fails:
        # A missing number is not a clean page: stop the build instead of printing a dash.
        raise SystemExit("AUDIT KIT FAILED: " + "; ".join(fails))
    return d
