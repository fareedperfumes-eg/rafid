#!/usr/bin/env python3
"""Regenerate data/shelf.js from the personal library catalogue CSV.

Usage:
    python3 tools/build-shelf.py /path/to/فهرس_المكتبة.csv

The CSV columns used: العنوان, التخصص, النوع, المؤلف/المحاضر, الصفحات,
الحجم MB, ملاحظة, المسار المحلي (only the folder, for the shelf).

Deliberately NOT used: the file-link column and the file name inside the local
path. Nothing in the output points at a copy of any book. Rows without a local
path are excluded, because they are not files on the shelf.
"""
import csv
import json
import os
import re
import sys

COLS = {
    "path": "المسار المحلي",
    "title": "العنوان",
    "spec": "التخصص",
    "type": "النوع",
    "author": "المؤلف/المحاضر",
    "pages": "الصفحات",
    "size": "الحجم MB",
    "note": "ملاحظة",
}

# specialty -> track ids it can feed, used by the topic page's "from your shelf"
SPEC_TRACKS = {
    "البنية التحتية مياه وصرف وسيول": ["design", "floods", "groundwater", "drinking-water", "irrigation", "desalination", "canal-lining"],
    "هندسة الري": ["irrigation", "canal-lining", "groundwater"],
    "الهندسة الكيميائية": ["drinking-water", "desalination"],
    "المساحة": ["surveying"],
    "التصميم الإنشائي": ["design", "shop-drawing"],
    "المنشآت المعدنية": ["design", "shop-drawing"],
    "الجيوتقنية والأساسات": ["design"],
    "أعمال التنفيذ": ["design", "shop-drawing"],
    "أعمال التشطيبات": ["shop-drawing"],
    "الترميم والتدعيم": ["design"],
    "هندسة الطرق والكباري": ["design"],
    "الهندسة المعمارية": ["shop-drawing"],
    "الأكواد والمواصفات": ["design", "shop-drawing"],
    "المكتب الفني وإدارة المشاريع": ["design"],
    "البرامج الهندسية والدورات": ["shop-drawing"],
    "ملفات الأوتوكاد والبلوكات": ["shop-drawing"],
    "شيتات الإكسل": ["design"],
    "ضبط الجودة": ["design"],
    "معلومات وأسئلة هندسية عامة": [],
    "الأبحاث والمناهج الدراسية": [],
    "مشاريع كاملة": [],
}


def shelf_of(path):
    parts = path.split("/")
    try:
        i = parts.index("prof-eng")
    except ValueError:
        i = max(0, len(parts) - 3)
    folder = parts[i + 1] if len(parts) > i + 2 else ""
    m = re.match(r"^(\d+)[_\- ]*(.*)$", folder)
    if m:
        return m.group(1), m.group(2).strip()
    return "", folder


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src = sys.argv[1]
    out_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "shelf.js")

    with open(src, encoding="utf-8-sig") as fh:
        rows = [r for r in csv.DictReader(fh) if (r.get(COLS["path"]) or "").strip()]

    seen = set()
    out = []
    specs = {}
    for r in rows:
        path = r[COLS["path"]].strip()
        if path in seen:
            continue
        seen.add(path)
        code, name = shelf_of(path)
        sp = (r.get(COLS["spec"]) or "").strip()
        specs[sp] = specs.get(sp, 0) + 1
        pages = (r.get(COLS["pages"]) or "").strip()
        size = (r.get(COLS["size"]) or "").strip()
        out.append({
            "i": len(out) + 1,
            "t": (r.get(COLS["title"]) or "").strip(),
            "sp": sp,
            "ty": (r.get(COLS["type"]) or "").strip(),
            "au": (r.get(COLS["author"]) or "").strip(),
            "p": int(float(pages)) if pages else None,
            "mb": float(size) if size else None,
            "sh": code,
            "sn": name,
            "note": (r.get(COLS["note"]) or "").strip(),
        })

    spec_list = [{"name": k, "n": v, "tracks": SPEC_TRACKS.get(k, [])}
                 for k, v in sorted(specs.items(), key=lambda kv: -kv[1])]

    parts = ["""/* ==========================================================================
   Personal library index, generated from the user's own catalogue CSV.
   Metadata only: title, specialty, pages, shelf. The catalogue's file links
   and local paths are deliberately NOT in this file. Nothing here points at
   a copy of any book. Regenerate with tools/build-shelf.py, never by hand.
   ========================================================================== */
(function () {
  "use strict";
"""]
    parts.append("  window.SHELF_SPECIALTIES = " + json.dumps(spec_list, ensure_ascii=False, indent=2) + ";\n")
    parts.append("  window.SHELF = [\n")
    for r in out:
        parts.append("    " + json.dumps(r, ensure_ascii=False) + ",\n")
    parts[-1] = parts[-1].rstrip(",\n") + "\n"
    parts.append("  ];\n})();\n")

    text = "".join(parts)
    if "http" in text:
        sys.exit("refusing to write: the output contains a link")
    with open(out_path, "w", encoding="utf-8") as fh:
        fh.write(text)
    print("wrote %s: %d files, %d specialties" % (out_path, len(out), len(spec_list)))


if __name__ == "__main__":
    main()
