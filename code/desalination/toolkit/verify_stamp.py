# -*- coding: utf-8 -*-
"""Does the PDF's stamp still match the sources on disk?"""
import sys
sys.path.insert(0, "/downloads/toolkit")
import pymupdf, fingerprint

def main(pdf):
    d = pymupdf.open(pdf)
    kw = (d.metadata or {}).get("keywords") or ""
    stamp = kw.split("sources-sha1:")[-1].strip() if "sources-sha1:" in kw else ""
    now, n = fingerprint.digest()
    if not stamp:
        print("%s: NO STAMP" % pdf); return 1
    if stamp != now:
        print("%s: STALE  built=%s now=%s" % (pdf, stamp[:12], now[:12])); return 1
    print("%s: fresh  %s over %d files" % (pdf, now[:12], n)); return 0

if __name__ == "__main__":
    rc = 0
    for p in sys.argv[1:]:
        rc |= main(p)
    sys.exit(rc)
