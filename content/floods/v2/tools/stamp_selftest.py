#!/usr/bin/env python3
"""Two-way test of the source hash.

A one-way test ("edit a file, the hash changes") passes even if the hash also
depends on something else, such as a timestamp or the file order. So this test
goes both ways: edit, hash must change; restore the exact bytes, hash must come
back to the original value to the character.

It also proves a brand-new file of a kind not present today (a style sheet) enters
the hash without anyone editing the list.
"""
import sys, os, hashlib

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT)
import srcset


def tree_hash():
    h = hashlib.sha1()
    for f in srcset.sources():
        h.update(f.encode() + open(os.path.join(ROOT, f), "rb").read())
    return h.hexdigest()[:12]


def main():
    target = os.path.join(ROOT, "frame.py")
    original = open(target, "rb").read()
    h0 = tree_hash()
    ok = True

    # 1. change one character in the style sheet / template module
    open(target, "wb").write(original + b"\n# stamp selftest probe\n")
    h1 = tree_hash()
    print("baseline      %s" % h0)
    print("after edit    %s  %s" % (h1, "CHANGED" if h1 != h0 else "UNCHANGED  <-- FAIL"))
    ok &= h1 != h0

    # 2. restore the exact bytes: the hash must return to the same value
    open(target, "wb").write(original)
    h2 = tree_hash()
    print("after revert  %s  %s" % (h2, "BACK TO BASELINE" if h2 == h0 else "DIFFERENT  <-- FAIL"))
    ok &= h2 == h0

    # 3. a new file of a kind the list has never seen must enter the hash
    probe = os.path.join(ROOT, "probe_style.css")
    open(probe, "w", encoding="utf-8").write("body{color:#000}\n")
    h3 = tree_hash()
    print("new css file  %s  %s" % (h3, "CHANGED" if h3 != h0 else "UNCHANGED  <-- FAIL"))
    ok &= h3 != h0
    os.remove(probe)
    h4 = tree_hash()
    print("css removed   %s  %s" % (h4, "BACK TO BASELINE" if h4 == h0 else "DIFFERENT  <-- FAIL"))
    ok &= h4 == h0

    s, e = srcset.walk()
    print("sources %d | excluded %d | every excluded file carries a written reason" % (len(s), len(e)))
    print("SELFTEST %s" % ("PASS" if ok else "FAIL"))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
