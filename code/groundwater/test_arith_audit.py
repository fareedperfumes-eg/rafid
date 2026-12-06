#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
test_arith_audit.py — self-tests for arith_audit.py.

Run:  python3 test_arith_audit.py

Each case is a one-line volume. The clean cases must raise no flag; the broken
case must raise exactly one. The cases cover the failure modes that produced
false flags in the first version: a decimal point read as a sentence break,
a thousands separator read as a separator, a superscript exponent read as a
digit, a power of ten read as a subtraction, a unit conversion written with an
equals sign, and a bracketed denominator.
"""

import importlib.util
import os
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("arith_audit",
                                              os.path.join(HERE, "arith_audit.py"))
audit = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit)

CLEAN = {
    "decimals": "0.5 × 9.81 × 55 = 269.8",
    "decimal_second": "1.44 ÷ 19.62 = 0.0734",
    "thousands": "2,400 ÷ (8 × 40) = 7.5",
    "negative_exponent": "3 × 10⁻³ × 2 = 0.006",
    "positive_exponent": "2.5 × 10⁶ ÷ 3,600 = 694.4",
    "superscript_power": "1.44² ÷ 19.62 = 0.106",
    "percent": "200 × 0.45 = 90",
    "percent_ratio": "320 ÷ 32,000 × 100 = 1.0",
    "unit_hours_to_seconds": "250,000 ÷ 86,400 = 2.894",
    "unit_day_to_hours": "222,222 ÷ 24 = 9,259",
    "bracket_denominator": "59,900 ÷ (2.2 × 16.4) = 1,660",
    "root": "√1000 = 31.6",
    "log10": "log10(2000) = 3.301",
    "lsi_b": "13.12 × 2.4742 = 32.46",
}

# v3 of the tool: a superscript exponent on the printed result must not raise,
# and must not stop the scan of the rest of the file.
CLEAN["decimal + compound superscript"] = "0.98²⁵ = 0.603"
CLEAN["integer + superscript"] = "1.05¹⁰ = 1.629"
CLEAN["thousands + superscript"] = "1,234² = 1,522,756"

BROKEN = {
    "multiplied_by_1000": "12,000 × 150 ÷ 1000 = 1,688",
    "wrong_denominator": "59,900 ÷ (2.2 × 16.4) = 2,660",
    "wrong power": "0.98²⁵ = 0.700",
}


def run_line(line):
    findings = []
    known = {}
    findings.extend(audit.scan_line(line, known))
    return findings


def main():
    failures = 0
    print("clean cases (must raise no flag)")
    for name, line in CLEAN.items():
        hits = run_line(line)
        status = "ok" if not hits else "FALSE FLAG"
        if hits:
            failures += 1
        print("  %-24s %-8s %s" % (name, status, line))
        for h in hits:
            print("      computed %g printed %g" % (h[1], h[2]))
    print("broken cases (must raise exactly one flag)")
    for name, line in BROKEN.items():
        hits = run_line(line)
        status = "ok" if len(hits) == 1 else "MISSED"
        if len(hits) != 1:
            failures += 1
        print("  %-24s %-8s %s" % (name, status, line))
        for h in hits:
            print("      computed %g printed %g" % (h[1], h[2]))
    print()
    print("%d failure(s)" % failures)
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
