# -*- coding: utf-8 -*-
"""Fingerprint of everything that can change what is printed.

The failure mode elsewhere: the hash covered chapter text only, so editing the
number register or a dash tool changed the page and left the stamp intact.

Included: every chapter file, every figure module, the stylesheet that sets
the page CSS, every rendered figure SVG, the build and assemble scripts, the
cover, every tool in toolkit/, and the master builder.
"""
import hashlib, glob, os, sys

TOOLKIT = "/downloads/toolkit"

def manifest():
    files = []
    for v in sorted(glob.glob("/downloads/v[1-9]")):
        files += sorted(glob.glob(os.path.join(v, "ch", "*.txt")))
        files += sorted(glob.glob(os.path.join(v, "*.py")))
        files += sorted(glob.glob(os.path.join(v, "style.css")))
        files += sorted(glob.glob(os.path.join(v, "figs", "*.svg")))
        files += sorted(glob.glob(os.path.join(v, "nums_verified.json")))
    files += sorted(glob.glob(os.path.join(TOOLKIT, "*.py")))
    files += sorted(glob.glob("/downloads/master/*.py"))
    return [f for f in files if os.path.exists(f)]

def digest(paths=None):
    paths = paths or manifest()
    h = hashlib.sha1()
    for f in sorted(paths):
        h.update(os.path.relpath(f, "/downloads").encode())
        h.update(open(f, "rb").read())
    return h.hexdigest(), len(paths)

if __name__ == "__main__":
    d, n = digest()
    print("sources in fingerprint: %d" % n)
    print("sha1:", d)
    if "--list" in sys.argv:
        for f in manifest():
            print("  ", f)
