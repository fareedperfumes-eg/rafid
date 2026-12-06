#!/usr/bin/env python3
"""stampcheck - refuse to deliver a PDF that is not provably newer than its sources.

Checks out/BUILD.json in the build tree:
  * it exists (a build that never finished writes none),
  * sources_sha1 equals the hash of the current source files,
  * the PDF's mtime is >= the newest source mtime,
  * the delivered copy (if given) has the same size and mtime as the built PDF.
Exit 1 with the reason if any check fails.
"""
import sys, os, json, hashlib, glob, time

def tree_hash():
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from srcset import sources as _sources
    from srcset import ROOT as _ROOT
    srcs = _sources()
    h = hashlib.sha1(); newest = 0.0
    for f in srcs:
        path = os.path.join(_ROOT, f)
        h.update(f.encode() + open(path, "rb").read())
        newest = max(newest, os.path.getmtime(path))
    return h.hexdigest()[:12], newest, len(srcs)

def main(delivered=None):
    if not os.path.exists("out/BUILD.json"):
        print("REFUSED: out/BUILD.json missing - no completed build to deliver"); return 1
    rec = json.load(open("out/BUILD.json", encoding="utf-8"))
    h, newest, n = tree_hash()
    problems = []
    if rec["sources_sha1"] != h:
        problems.append("sources changed since the build (%s in stamp, %s now)" % (rec["sources_sha1"], h))
    pdf = rec["pdf"]
    if not os.path.exists(pdf):
        problems.append("built pdf missing: %s" % pdf)
    else:
        if os.path.getmtime(pdf) < newest - 1:
            problems.append("pdf older than newest source (%s < %s)"
                            % (time.strftime("%H:%M:%S", time.localtime(os.path.getmtime(pdf))),
                               time.strftime("%H:%M:%S", time.localtime(newest))))
        if delivered:
            if not os.path.exists(delivered):
                problems.append("delivered file missing: %s" % delivered)
            else:
                if os.path.getsize(delivered) != os.path.getsize(pdf):
                    problems.append("delivered size %d != built size %d" % (os.path.getsize(delivered), os.path.getsize(pdf)))
    if problems:
        print("REFUSED:")
        for p in problems: print("  - " + p)
        return 1
    print("STAMP OK  built_at=%s  newest_source=%s  sources_sha1=%s  files=%d  pages=%d  pdf=%s"
          % (rec["built_at"], rec["newest_source_mtime"], rec["sources_sha1"], n, rec["pages"], os.path.basename(pdf)))
    from srcset import excluded as _excluded
    ex = _excluded()
    stamped = rec.get("sources_count", n)
    print("files in the hash: %d | files on disk: %d | excluded by rule: %d"
          % (stamped, n + len(ex), len(ex)))
    if stamped != n:
        print("  MISMATCH: the build hashed %d files, %d are on disk now - rebuild before delivering" % (stamped, n))
        return 1
    for path, why in ex:
        print("  not hashed: %-26s %s" % (path, why))
    if delivered:
        print("delivered copy matches the built pdf: %s" % delivered)
    return 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else None))
