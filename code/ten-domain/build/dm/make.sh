#!/bin/sh
set -e
cd /tmp/build/dm
test -s /tmp/audit/rederive-dm.json || { echo "MISSINGCHECK: /tmp/audit/rederive-dm.json"; exit 1; }
test -s /tmp/build/dm/coverage.json || { echo "MISSINGCHECK: /tmp/build/dm/coverage.json"; exit 1; }
python3 build.py
python3 /tmp/audit/dump.py >/dev/null
python3 /tmp/audit/rederive.py /tmp/audit/txt-dm
python3 build.py
python3 -m weasyprint dm.html dm.pdf 2>/dev/null
python3 /tmp/audit/buildcheck.py dm || true
python3 /tmp/audit/pagecheck.py dm.pdf dm
python3 /tmp/audit/dashcheck.py dm.html dm.pdf dm
python3 /tmp/audit/exprcheck.py dm || true
python3 /tmp/audit/dump.py >/dev/null
python3 /tmp/audit/rederive.py /tmp/audit/txt-dm
python3 /tmp/audit/tocaudit.py dm.pdf dm
python3 /tmp/audit/gen_coverage.py >/dev/null
python3 build.py
python3 -m weasyprint dm.html dm.pdf 2>/dev/null
python3 /tmp/audit/pagecheck.py dm.pdf dm
python3 /tmp/audit/tocaudit.py dm.pdf dm
python3 /tmp/audit/deliver.py dm DM_Vol_Ch01-04_AR_draft.pdf
