# -*- coding: utf-8 -*-
"""Every file whose change can change one character, one line or one space of the pdf.

The question this list answers is not "which scripts run?" but "what, if it changed,
would change the printed page?". That includes style sheets, templates, fonts,
figure files, numbering dictionaries and verification data - not only the chapter
code. So the rule is inclusive: everything under the volume folder is a source
unless it is a build output or a working note, and every exclusion carries a reason
printed by stampcheck.

The build and the checker both call sources() from here. They used to keep separate
globs; the checker then refused a pdf that was in fact built from the current files.
"""
import os, fnmatch

ROOT = os.path.dirname(os.path.abspath(__file__))

# Excluded by rule, never by omission. A file that stops being an output must be
# removed from here, not silently left out of the hash.
SKIP_DIRS = {
    "out": "build output: pdf, html, page images, BUILD.json",
    "__pycache__": "python bytecode, regenerated",
    ".git": "version control internals",
}
SKIP_FILES = [
    ("*.pyc", "bytecode"),
    ("*.png", "scratch page renders used for eye checks, never placed in the pdf"),
    ("*.pdf", "delivered or intermediate pdf, an output not an input"),
    ("*.md", "working notes for the author, not read by the build"),
    ("*.log", "run logs"),
]


def _skip_reason(name):
    for pat, why in SKIP_FILES:
        if fnmatch.fnmatch(name, pat):
            return why
    return None


def walk():
    """Return (sources, excluded) as lists of paths relative to ROOT."""
    srcs, excl = [], []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        rel_dir = os.path.relpath(dirpath, ROOT)
        if rel_dir == ".":
            rel_dir = ""
        parts = [p for p in rel_dir.split(os.sep) if p]
        if parts and parts[0] in SKIP_DIRS:
            dirnames[:] = []
            continue
        for d in list(dirnames):
            if d in SKIP_DIRS:
                excl.append((os.path.join(rel_dir, d) + "/", SKIP_DIRS[d]))
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for f in filenames:
            rel = os.path.join(rel_dir, f) if rel_dir else f
            why = _skip_reason(f)
            if why:
                excl.append((rel, why))
            else:
                srcs.append(rel)
    return sorted(srcs), sorted(excl)


def sources():
    return walk()[0]


def excluded():
    return walk()[1]


if __name__ == "__main__":
    s, e = walk()
    print("sources %d | excluded %d" % (len(s), len(e)))
    for p, w in e:
        print("  skip %-28s %s" % (p, w))
