Arabic water-engineering encyclopedia - all source code
=======================================================

This archive holds code only: no PDFs, no rendered pages, no data files.

audit/    the checkers (gates) and the shared tooling
  buildcheck.py     section/page accounting for a built volume
  pagecheck.py      per-page checks: footers, headers, near-empty pages, TOC targets
  tocaudit.py       two-column TOC verification from printed word boxes
  tocaudit.py / tocverify.py  entry-by-entry TOC verification (HTML -> printed number -> heading page)
  dashcheck.py      character-order / bidi sanity on the printed page
  exprcheck.py      finds arithmetic expressions and checks their direction isolation
  selftest_expr.py  planted self-test for exprcheck (exposed / span-isolated / td-isolated / Arabic prose)
  rederive.py       re-derives every worked example from its own inputs and writes rederive-<vol>.json
  arith_guard.py    arithmetic in prose must be computed, not typed
  svgcheck.py       inline-SVG frame checker, with --selftest planting an overflow and a long label
  printedcheck.py   gate: numbers printed on the audit page must match the PDF they sit in
  coverage.py       coverage gate driven by a JSON check description (--config)
  coverage_json.py  writes/validates coverage.json
  gen_coverage.py   builds the coverage table printed on each volume's audit page
  gen_audit_pages.py  generates the audit page chapters
  figs.py           figure list with printed page numbers
  mkindex.py        index terms -> printed pages
  deliver.py        refuses to deliver a PDF older than its sources
  dump.py           dumps built text for the guards
  checks.json       the JSON check description handed to coverage.py

build/g0, build/ir, build/cl, build/dm
  build.py          HTML builder (RTL, WeasyPrint input), formula isolation pass
  ch1..chN.py       chapter sources, one module per chapter (content + formulas + examples)
  css.py            page CSS: headers, footers, two-column TOC, table styles
  figs.py           matplotlib figure generators
  make.sh           the full pipeline for one volume: guards, build, dump, rederive, build,
                    weasyprint, pagecheck, dashcheck, exprcheck, tocaudit, coverage refresh,
                    printedcheck, deliver

How a volume is built
  make.sh is the entry point. It stops on a missing guard file, on a stale PDF, on an
  element leaving its SVG frame, on a footer/header mismatch, on a near-empty page, on a
  TOC entry pointing at the wrong page, on a broken arithmetic derivation, and on the
  printed coverage table disagreeing with the PDF it is printed in.

Conventions worth keeping
  - Every worked example is recomputed by a script from its own inputs, with dimensional,
    balance and plausibility checks; a closed balance from the same equation proves nothing.
  - Every checker prints how many items it examined, against an independent count.
  - A checker that cannot read its input exits non-zero; it never returns a success value.
  - Mixed Arabic/Latin formulas are isolated with <bdi>, one formula per table cell line.
