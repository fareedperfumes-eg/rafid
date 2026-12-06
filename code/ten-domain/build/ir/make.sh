#!/bin/sh
set -e
cd /tmp/build/ir
test -s /tmp/audit/rederive-ir.json || { echo "MISSINGCHECK: /tmp/audit/rederive-ir.json"; exit 1; }
test -s /tmp/build/ir/coverage.json || { echo "MISSINGCHECK: /tmp/build/ir/coverage.json"; exit 1; }
python3 build.py
python3 /tmp/audit/dump.py >/dev/null
python3 /tmp/audit/rederive.py /tmp/audit/txt-ir
python3 build.py
python3 -m weasyprint ir.html ir.pdf 2>/dev/null
python3 /tmp/audit/buildcheck.py ir || true
python3 /tmp/audit/pagecheck.py ir.pdf ir
python3 /tmp/audit/dashcheck.py ir.html ir.pdf ir
python3 /tmp/audit/exprcheck.py ir || true
python3 /tmp/audit/dump.py >/dev/null
python3 /tmp/audit/rederive.py /tmp/audit/txt-ir
python3 /tmp/audit/tocaudit.py ir.pdf ir
python3 /tmp/audit/gen_coverage.py >/dev/null
python3 build.py
python3 -m weasyprint ir.html ir.pdf 2>/dev/null
python3 /tmp/audit/pagecheck.py ir.pdf ir
python3 /tmp/audit/tocaudit.py ir.pdf ir
python3 /tmp/audit/deliver.py ir IR_Vol_Ch01-04_AR_draft.pdf
