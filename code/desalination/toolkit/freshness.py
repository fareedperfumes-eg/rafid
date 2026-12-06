# -*- coding: utf-8 -*-
"""Refuse to hand over a PDF that is older than the sources it was built from."""
import os, sys, glob
VOLS = [("/downloads/v1/Volume1_Desalination_Encyclopedia_AR.pdf", "/downloads/v1"),
        ("/downloads/v2/Volume2_Desalination_Encyclopedia_AR.pdf", "/downloads/v2"),
        ("/downloads/v3/Volume3_Desalination_Encyclopedia_AR.pdf", "/downloads/v3"),
        ("/downloads/v4/Volume4_Desalination_Encyclopedia_AR.pdf", "/downloads/v4"),
        ("/downloads/v5/Volume5_Desalination_Encyclopedia_AR.pdf", "/downloads/v5"),
        ("/downloads/master/Desalination_Encyclopedia_4Volumes_AR.pdf", "/downloads")]
bad = 0
for pdf, root in VOLS:
    if not os.path.exists(pdf):
        print("MISSING", pdf); bad += 1; continue
    newest, who = 0, ""
    pats = ["ch/*.txt", "build.py", "assemble.py", "figs*.py", "cover.py", "style.css"] if root != "/downloads" else \
           ["v1/Volume1_Desalination_Encyclopedia_AR.pdf", "v2/Volume2_Desalination_Encyclopedia_AR.pdf",
            "v3/Volume3_Desalination_Encyclopedia_AR.pdf", "v4/Volume4_Desalination_Encyclopedia_AR.pdf",
            "v5/Volume5_Desalination_Encyclopedia_AR.pdf"]
    for pat in pats:
        for f in glob.glob(os.path.join(root, pat)):
            t = os.path.getmtime(f)
            if t > newest: newest, who = t, f
    pt = os.path.getmtime(pdf)
    stale = newest - pt
    print("%-70s pdf=%s newest_source=%s %s" % (os.path.basename(pdf),
          __import__("time").strftime("%H:%M:%S", __import__("time").localtime(pt)),
          __import__("time").strftime("%H:%M:%S", __import__("time").localtime(newest)),
          "STALE by %ds (%s)" % (stale, who) if stale > 1 else "fresh"))
    if stale > 1: bad += 1
sys.exit(1 if bad else 0)
