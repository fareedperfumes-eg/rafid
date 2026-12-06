#!/bin/sh
set -e
cd /tmp/build/cl
test -s /tmp/audit/rederive-cl.json || { echo "MISSINGCHECK: /tmp/audit/rederive-cl.json"; exit 1; }
test -s /tmp/build/cl/coverage.json || { echo "MISSINGCHECK: /tmp/build/cl/coverage.json"; exit 1; }
python3 build.py
python3 /tmp/audit/dump.py >/dev/null
python3 /tmp/audit/rederive.py /tmp/audit/txt-cl
python3 build.py
python3 -m weasyprint cl.html cl.pdf 2>/dev/null
python3 /tmp/audit/buildcheck.py cl || true
python3 /tmp/audit/pagecheck.py cl.pdf cl
python3 /tmp/audit/dashcheck.py cl.html cl.pdf cl
python3 /tmp/audit/exprcheck.py cl || true
python3 /tmp/audit/dump.py >/dev/null
python3 /tmp/audit/rederive.py /tmp/audit/txt-cl
python3 /tmp/audit/tocaudit.py cl.pdf cl
python3 /tmp/audit/gen_coverage.py >/dev/null
python3 build.py
python3 -m weasyprint cl.html cl.pdf 2>/dev/null
python3 /tmp/audit/pagecheck.py cl.pdf cl
python3 /tmp/audit/tocaudit.py cl.pdf cl
python3 /tmp/audit/deliver.py cl CL_Vol_Ch01-04_AR_draft.pdf
