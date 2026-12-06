# -*- coding: utf-8 -*-
import json, re, sys, io
src = sys.argv[1]
raw = io.open(src, encoding="utf-8").read().split("\n")
end = next(i for i, l in enumerate(raw) if l.startswith("# ======") and i > 100)
lines = raw[:end]
def clean(t):
    t = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", t)
    t = t.replace("\\", "").replace("مَجْرَى", "مَجْرَى").replace("MAJRA", "MAJRA ACADEMY")
    return t.strip()
lines = [clean(l) for l in lines]
text = "\n".join(lines)
def section(title_re):
    m = re.search(title_re, text, re.M)
    if not m: return ""
    start = m.end()
    nxt = re.search(r"\n#{2,3} \d+\\?\. ", text[start:])
    return text[start: start + nxt.start()] if nxt else text[start:]
def table_rows(block):
    rows = []
    for l in block.split("\n"):
        if not l.strip().startswith("|"): continue
        cells = [c.strip() for c in l.strip().strip("|").split("|")]
        if all(re.fullmatch(r"[-: ]+", c or "-") for c in cells): continue
        rows.append(cells)
    return rows
out = {"v": 1, "built": "2026-12-06"}
g = section(r"### 1\\?\. الهيكل الأكاديمي العام")
layers = []
for m in re.finditer(r"### (MAJRA ACADEMY [A-Z ]+)\n\n([^\n]+)\n\n([^\n]+)", g):
    layers.append({"en": m.group(1).strip(), "ar": m.group(2).strip(), "tags": m.group(3).strip()})
out["layers"] = layers
note = re.search(r"قاعدة أساسية:[^\n]+", g)
out["layersNote"] = note.group(0).strip() if note else ""
lv = section(r"### 2\\?\. تصنيف مستويات الدراسة")
rows = table_rows(lv)
out["levels"] = [{"code": r[0], "en": r[1], "nature": r[2]} for r in rows[1:]]
out["levelsNote"] = next((l.strip() for l in lv.split("\n") if l.startswith("والطالب")), "")
idx = section(r"### 3\\?\. الفهرس النهائي للسلاسل التعليمية")
counts = re.findall(r"### (\d+)\n\n([^\n]+)", idx)
out["counts"] = [{"n": int(a), "label": b.strip()} for a, b in counts]
irows = table_rows(idx)
out["index"] = [{"n": r[0], "ar": r[1], "en": r[2]} for r in irows[1:]]
out["indexNote"] = next((l.strip() for l in idx.split("\n") if l.startswith("تصنيف")), "")
det = section(r"### 4\\?\. الخريطة التفصيلية لكل سلسلة")
chunks = re.split(r"\n### ", det)
series, group = [], ""
for ch in chunks:
    head = ch.split("\n", 1)[0].strip()
    body = ch.split("\n", 1)[1] if "\n" in ch else ""
    if head.startswith("المجموعة"):
        group = head.split(":", 1)[-1].strip()
        continue
    m = re.match(r"^(\d\d) — (.+)$", head)
    if not m: continue
    rec = {"n": m.group(1), "ar": m.group(2).strip(), "group": group}
    lvl = re.search(r"^([A-E]\d(?:\s*[–-]\s*[A-E]\d)?)$", body, re.M)
    rec["level"] = lvl.group(1).strip() if lvl else ""
    # every "label: value" line in the source, in order, with the bullets that follow it
    fields, cur = [], None
    for l in body.split("\n"):
        if not l.strip() or l.strip() == rec["ar"]: continue
        mm = re.match(r"^([^:]{2,40}):\s*(.*)$", l.strip())
        if mm and not l.strip().startswith("*"):
            cur = {"label": mm.group(1).strip(), "value": mm.group(2).strip(), "bullets": []}
            fields.append(cur)
            continue
        if l.strip().startswith("* ") and cur is not None:
            cur["bullets"].append(l.strip()[2:].strip().rstrip("."))
    # some series write the duration inside the prerequisites line
    for f in fields:
        if "المدة:" in f["value"]:
            a, b = f["value"].split("المدة:", 1)
            f["value"] = a.strip().rstrip(".").strip()
            fields.insert(fields.index(f) + 1, {"label": "المدة", "value": b.strip(), "bullets": []})
            break
    rec["fields"] = fields
    for f in fields:
        if f["label"].startswith("المتطلبات"): rec["prereq"] = f["value"]
        elif f["label"].startswith("المدة"): rec["hours"] = f["value"]
        elif f["label"] == "الهدف": rec["goal"] = f["value"]
        elif f["label"].startswith("الكفاءة"): rec["competency"] = f["value"]
        elif f["label"].startswith("المشروعات"): rec["projects"] = f["value"] or " · ".join(f["bullets"])
        elif f["label"] == "الوحدات": rec["units"] = f["bullets"]
    rec.setdefault("units", []); rec.setdefault("projects", ""); rec.setdefault("goal", "")
    rec.setdefault("competency", ""); rec.setdefault("prereq", ""); rec.setdefault("hours", "")
    series.append(rec)
out["series"] = series
pre = section(r"### 5\\?\. خريطة المتطلبات السابقة بين السلاسل")
out["prereqIntro"] = next((l.strip() for l in pre.split("\n") if l.startswith("دي من أهم")), "")
path = []
pm = re.search(r"### المسار العلمي الأساسي\n(.*?)\n### مصفوفة", pre, re.S)
if pm:
    for m in re.finditer(r"^\* ([^\n]+)\n\n\s+([^\n]+)", pm.group(1), re.M):
        path.append({"label": m.group(1).strip(), "text": m.group(2).strip()})
out["prereqPath"] = path
mt = re.search(r"### مصفوفة المتطلبات الأساسية\n(.*?)(?:\n### |\Z)", pre, re.S)
prows = table_rows(mt.group(1)) if mt else []
out["prereqMatrix"] = [{"series": r[0], "reqs": r[1]} for r in prows[1:]]
out["prereqNote"] = next((l.strip() for l in pre.split("\n") if l.startswith("تنبيه")), "")
ov = section(r"### 6\\?\. توزيع الموضوعات المتداخلة ومنع التكرار")
orows = table_rows(ov)
out["overlap"] = [{"topic": r[0], "home": r[1], "also": r[2]} for r in orows[1:]]
out["overlapNote"] = next((l.strip() for l in ov.split("\n") if l.startswith("مثال")), "")
out["overlapRule"] = "Primary Home + Cross Reference"
pa = section(r"### 7\\?\. مسارات الطلاب داخل الأكاديمية")
prows = table_rows(pa)
out["paths"] = [{"name": r[0], "order": r[1]} for r in prows[1:]]
out["pathsIntro"] = next((l.strip() for l in pa.split("\n") if l.startswith("لن نفرض")), "")
tail = re.search(r"كل مسار سيكون له لاحقًا:\n(.*?)(?:\n###|\Z)", pa, re.S)
out["pathsLater"] = [l[2:].strip().rstrip(".") for l in (tail.group(1).split("\n") if tail else []) if l.startswith("* ")]
st = section(r"### 10\\?\. معيار اكتمال أي سلسلة")
out["standardIntro"] = next((l.strip() for l in st.split("\n") if l.startswith("لن نكتب")), "")
out["standardLead"] = next((l.strip() for l in st.split("\n") if l.startswith("قائمة المكونات")), "")
items = [l.strip() for l in st.split("\n") if l.strip() and not l.startswith(("#", "|", "قائمة", "0/24", "يمكنك", "إعادة"))]
out["standard"] = items[:24]
out["standardNote"] = next((l.strip() for l in st.split("\n") if l.startswith("يمكنك")), "")
js = "/* المنهج الأكاديمي كما وصل، بلا إضافة. مولَّد بـ tools/build-curriculum.py */\nwindow.CURRICULUM = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\n"
io.open("data/curriculum.js", "w", encoding="utf-8").write(js)
print(json.dumps({"series": len(series), "units": sum(len(s["units"]) for s in series), "levels": len(out["levels"]),
  "standard": len(out["standard"]), "paths": len(out["paths"]), "prereq": len(out["prereqMatrix"]),
  "overlap": len(out["overlap"]), "groups": sorted(set(s["group"] for s in series)),
  "layers": len(out["layers"]), "counts": [c["n"] for c in out["counts"]]}, ensure_ascii=False))
