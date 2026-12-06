#!/usr/bin/env python3
"""Wire generated specialty topics into the site: curriculum file, Q_TAGS, script tags."""
import json, os, re, sys

ROOT = "/downloads/platform"
SPECS = [
    # key, manifest, track id, track title ar, new track?
    ("ws", "tools/cfg/ws.manifest.json", "water-science", "علوم المياه والهيدروليكا", True),
    ("floods", "tools/cfg/floods.manifest.json", "floods", "الفيضانات ومياه الأمطار", False),
    ("desal", "tools/cfg/desal.manifest.json", "desalination", "التحلية", False),
    ("wt", "tools/cfg/wt.manifest.json", "drinking-water", "معالجة مياه الشرب", False),
    ("gw", "tools/cfg/gw.manifest.json", "groundwater", "المياه الجوفية", False),
]
VOL_TITLES = {
    "desal": {1: "المجلد الأول: الأساسيات والكيمياء والتكنولوجيات",
              2: "المجلد الثاني: هندسة التناضح العكسي وتصميم المحطات",
              3: "المجلد الثالث: التشغيل والصيانة والتحكم",
              4: "المجلد الرابع: التطبيقات الصناعية والقاموس الهندسي"},
    "wt": {1: "المجلد الأول: جودة المياه والمصادر",
           2: "المجلد الثاني: المعالجة التقليدية للمياه السطحية",
           3: "المجلد الثالث: التطهير وكيمياء المياه والملوثات"},
    "ws": {1: "المجلد G0: الأساس المشترك"},
    "gw": {1: "المجلد الأول: علوم الأرض والهيدروجيولوجيا",
           2: "المجلد الثاني: الاستكشاف والجيوفيزياء والتحقيقات الحقلية"},
    "floods": {1: "المجلد الأول: الهيدرولوجيا والأرصاد وأساسيات الفيضانات"},
}

def load(key, path):
    d = json.load(open(os.path.join(ROOT, path)))
    return d["topics"], d.get("skipped", [])

def main():
    tracks_js = []
    topics_js = []
    qtags = {}
    script_files = []
    for key, mpath, track, title, is_new in SPECS:
        topics, skipped = load(key, mpath)
        vols = {}
        for t in topics:
            vols.setdefault(t["volume"], []).append(t)
        levels = []
        for vol in sorted(vols):
            ids = [t["id"] for t in vols[vol]]
            levels.append({"id": "%s-v%d" % (track, vol),
                           "title": {"ar": VOL_TITLES.get(key, {}).get(vol, "المجلد %d" % vol), "en": ""},
                           "topics": ids})
        if is_new:
            tracks_js.append({"id": track, "icon": "book",
                              "title": {"ar": title, "en": ""},
                              "short": {"ar": "الأساس المشترك لكل التخصصات", "en": ""},
                              "desc": {"ar": "المجلد الذي تبنى عليه بقية التخصصات: خصائص الماء، الوحدات، الهيدروستاتيكا، الطاقة والاستمرارية، والقياس.",
                                       "en": ""},
                              "levels": levels, "_new": True})
        else:
            tracks_js.append({"id": track, "_existing": True, "_levels": levels})
        for sk in skipped:
            topics_js.append({"id": "%sv%d-x" % (tracks_js[-1].get("id", track)[:3], sk["volume"]),
                              "track": track, "level": sk["volume"], "status": "outline", "min": 0,
                              "title": {"ar": sk["title"], "en": ""},
                              "summary": {"ar": "فصل من المجلد بلا مادة مستخرجة: لا معادلات ولا لوحات ولا مصطلحات في الحزمة. يُبنى عندما تتوفر مادته.",
                                          "en": ""},
                              "_outline": True})
        for t in topics:
            topics_js.append({"id": t["id"], "track": track, "level": t["volume"], "status": "built",
                              "counts": t.get("counts", {}),
                              "min": 30, "title": {"ar": t["title"], "en": ""},
                              "summary": {"ar": "فصل من المجلد: %s" % t["title"], "en": ""},
                              "_src": os.path.basename(t["path"])})
            script_files.append(os.path.basename(t["path"]))

    out = ["/* Generated curriculum: specialties loaded from the syllabus bundles.",
           "   Every title here is the volume's own chapter title. */", ""]
    out.append("(function(){")
    out.append("  var newTracks = %s;" % json.dumps([{k: v for k, v in t.items() if not k.startswith("_")} for t in tracks_js if t.get("_new")], ensure_ascii=False, indent=1))
    out.append("  newTracks.forEach(function(t){ window.TRACKS.unshift(t); });")
    for t in tracks_js:
        if t.get("_existing"):
            out.append("  var tr_%s = window.TRACKS.filter(function(x){return x.id===%s;})[0];" % (t["id"].replace("-", "_"), json.dumps(t["id"])))
            out.append("  if (tr_%s) { tr_%s.levels = tr_%s.levels.concat(%s); }" % (
                t["id"].replace("-", "_"), t["id"].replace("-", "_"), t["id"].replace("-", "_"),
                json.dumps(t["_levels"], ensure_ascii=False, indent=1)))
    out.append("  window.TOPICS.push.apply(window.TOPICS, %s);" % json.dumps(
        [{k: v for k, v in t.items() if not k.startswith("_")} for t in topics_js], ensure_ascii=False, indent=1))
    out.append("})();")
    open(os.path.join(ROOT, "data/curriculum-gen.js"), "w").write("\n".join(out) + "\n")

    # Q_TAGS: tags of the ten exam questions per topic
    manifest_by_id = {}
    for key, mpath, track, title, is_new in SPECS:
        topics, _ = load(key, mpath)
        for t in topics:
            manifest_by_id[t["id"]] = t
    tag_lines = []
    for tid in sorted(manifest_by_id):
        src = open(os.path.join(ROOT, "data", "topic-%s.js" % tid)).read()
        body = json.loads(src.split('"] = ', 1)[1].rstrip().rstrip(";"))
        tags = [q.get("tag", "concept") for q in body["levels"][1]["exam"]["questions"]][:10]
        while len(tags) < 10:
            tags.append("concept")
        tag_lines.append('    "%s": [%s]' % (tid, ", ".join('"%s"' % x for x in tags)))
    p = os.path.join(ROOT, "assets/js/pages-topic.js")
    s = open(p).read()
    start = s.index("var Q_TAGS = {")
    end = s.index("};", start)
    head = s[:start]
    tail = s[end:]
    block = "var Q_TAGS = {\n" + ",\n".join(tag_lines) + "\n  "
    open(p, "w").write(head + block + tail)

    # topic files are loaded on demand: strip the static tags from every page
    pages = [f for f in os.listdir(ROOT) if f.endswith(".html")]
    for pg in pages:
        path = os.path.join(ROOT, pg)
        html = open(path).read()
        stripped = re.sub(r'<script src="data/topic-[^"]+"></script>\n?', "", html)
        if stripped != html:
            open(path, "w").write(stripped)

    # compact search index, loaded only by the search page
    idx = []
    for tid, meta in manifest_by_id.items():
        src = open(os.path.join(ROOT, "data", "topic-%s.js" % tid)).read()
        body = json.loads(src.split('"] = ', 1)[1].rstrip().rstrip(";"))
        txt = [body["title"]["ar"], body["summary"]["ar"]]
        for lv in body["levels"]:
            if lv.get("goal"):
                txt.append(lv["goal"]["ar"])
            lesson = lv.get("lesson") or {}
            if lesson.get("intro"):
                txt.append(lesson["intro"]["ar"])
            for b in lesson.get("blocks") or []:
                if b.get("t") in ("ul", "ol"):
                    txt.extend(x["ar"] for x in b.get("items") or [])
                elif b.get("t") == "formula":
                    txt.extend(b.get("lines") or [])
                    if b.get("cap"):
                        txt.append(b["cap"]["ar"])
                elif b.get("ar"):
                    txt.append(b["ar"])
            for q in (lv.get("quiz") or []) + ((lv.get("exam") or {}).get("questions") or []):
                txt.append(q["q"]["ar"])
        idx.append({"id": tid, "track": meta.get("track", ""), "t": body["title"]["ar"],
                    "txt": " ".join(txt)})
    with open(os.path.join(ROOT, "data/search-index.js"), "w") as fh:
        fh.write("/* Generated search index: one line per chapter, text only. */\n")
        fh.write("window.SEARCH_INDEX = " + json.dumps(idx, ensure_ascii=False) + ";\n")

    sp = os.path.join(ROOT, "search.html")
    sh = open(sp).read()
    if "data/search-index.js" not in sh:
        sh = sh.replace("</body>", '<script src="data/search-index.js"></script>\n</body>', 1)
        open(sp, "w").write(sh)

    print("tracks:", len(tracks_js), "topics:", len(topics_js), "index rows:", len(idx))

if __name__ == "__main__":
    main()
