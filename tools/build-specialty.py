#!/usr/bin/env python3
"""Build Rafid chapter topics from a syllabus bundle.

Real content only: chapter titles, glossary terms, formula expressions and
their notes, worked examples and figure captions all come from the bundle
verbatim. Question items are built from that material; a worked example is
never turned into a question with its answer attached.
"""
import json, sys, hashlib, os


BIDI = dict.fromkeys(map(ord, "\u200e\u200f\u202a\u202b\u202c\u202d\u202e\u2066\u2067\u2068\u2069"))


def clean(v):
    if isinstance(v, str):
        return v.translate(BIDI)
    if isinstance(v, list):
        return [clean(x) for x in v]
    if isinstance(v, dict):
        return {k: clean(x) for k, x in v.items()}
    return v


def L(ar, en=""):
    return {"ar": ar, "en": en}


def rng(seed):
    state = {"s": int(hashlib.sha256(seed.encode()).hexdigest()[:8], 16)}

    def nxt(n):
        state["s"] = (state["s"] * 1103515245 + 12345) & 0x7FFFFFFF
        return state["s"] % max(1, n)
    return nxt


def clip(s, n):
    s = " ".join((s or "").split())
    return s if len(s) <= n else s[:n].rstrip(" ،.") + "…"


def build_items(ch, sib, nxt):
    items = []
    terms = [t for t in (ch.get("concepts") or []) if t]
    forms = ch.get("formulas") or []
    figs = ch.get("figures") or []
    sib_terms = [t for s in sib for t in (s.get("concepts") or []) if t and t not in terms]
    sib_forms = [f for s in sib for f in (s.get("formulas") or []) if f.get("expr")]
    sib_figs = [f for s in sib for f in (s.get("figures") or []) if f.get("what_it_shows_ar")]
    sib_titles = [s["title_ar"] for s in sib]

    term_stems = [
        "أي العبارات التالية تخص فصل «%s»؟",
        "أي مما يلي يرد في فصل «%s»؟",
        "أي العبارات تجدها في فصل «%s» دون غيره؟",
        "أي مما يلي من مادة فصل «%s»؟",
    ]
    for ti, t in enumerate(terms):
        opts = [t]
        for _ in range(12):
            if len(opts) >= 3 or not sib_terms:
                break
            c = sib_terms[nxt(len(sib_terms))]
            if c not in opts:
                opts.append(c)
        nxt(len(opts))
        stem = term_stems[ti % len(term_stems)] % ch["title_ar"]
        items.append({"kind": "term-in-chapter", "q": L(stem),
                      "options": [L(o) for o in opts], "answer": 0, "tag": "concept",
                      "explain": L("«%s» من مصطلحات هذا الفصل في المجلد." % t)})

    for t in terms:
        if not sib_titles:
            break
        opts = [ch["title_ar"]]
        for s in sib_titles:
            if s not in opts:
                opts.append(s)
            if len(opts) == 3:
                break
        nxt(len(opts))
        items.append({"kind": "term-to-chapter", "q": L("المصطلح «%s» يرد في أي فصل؟" % t),
                      "options": [L(o) for o in opts], "answer": 0, "tag": "concept",
                      "explain": L("«%s» من مصطلحات هذا الفصل في المجلد." % t)})

    for f in forms:
        note = f.get("note_ar") or ""
        expr = f.get("expr") or ""
        if expr:
            opts = [expr]
            for g in sib_forms:
                if g["expr"] != expr and g["expr"] not in opts:
                    opts.append(g["expr"])
                if len(opts) == 3:
                    break
            nxt(len(opts))
            items.append({"kind": "formula-match", "q": L("أي تعبير يطابق %s؟" % f["name_ar"]),
                          "options": [L(o) for o in opts], "answer": 0, "tag": "calc",
                          "explain": L("%s كما وردت في المجلد. %s" % (f["name_ar"], clip(note, 180)))})
        if note:
            opts = [clip(note, 110)]
            for g in sib_forms:
                gn = clip(g.get("note_ar") or "", 110)
                if gn and gn not in opts:
                    opts.append(gn)
                if len(opts) == 3:
                    break
            if len(opts) >= 2:
                nxt(len(opts))
                items.append({"kind": "formula-note", "q": L("ماذا يقول الشرح المكتوب تحت %s؟" % f["name_ar"]),
                              "options": [L(o) for o in opts], "answer": 0, "tag": "concept",
                              "explain": L("الشرح منقول كما ورد تحت المعادلة في المجلد.")})

    for fg in figs:
        cap = fg.get("caption_ar") or ""
        what = fg.get("what_it_shows_ar") or ""
        if cap and what:
            opts = [clip(what, 110)]
            for g in sib_figs:
                gw = clip(g.get("what_it_shows_ar") or "", 110)
                if gw and gw not in opts:
                    opts.append(gw)
                if len(opts) == 3:
                    break
            nxt(len(opts))
            items.append({"kind": "figure-what", "q": L("ما الذي توضحه اللوحة «%s»؟" % clip(cap, 80)),
                          "options": [L(o) for o in opts], "answer": 0, "tag": "field",
                          "explain": L("الوصف كما ورد تحت الشكل في المجلد.")})
        if cap and sib_titles:
            opts = [ch["title_ar"]]
            for t in sib_titles:
                if t not in opts:
                    opts.append(t)
                if len(opts) == 3:
                    break
            nxt(len(opts))
            items.append({"q": L("لوحة «%s» ترد في أي فصل؟" % clip(cap, 70)),
                          "options": [L(o) for o in opts], "answer": 0, "tag": "concept",
                          "explain": L("الشكل مطبوع في هذا الفصل من المجلد.")})
    for e in (ch.get("worked_examples") or []):
        ttl = e.get("title_ar") or ""
        if not ttl or not sib_titles:
            continue
        opts = [ch["title_ar"]]
        for s2 in sib_titles:
            if s2 not in opts:
                opts.append(s2)
            if len(opts) == 3:
                break
        nxt(len(opts))
        items.append({"kind": "example-chapter", "q": L("المثال المحلول «%s» يرد في أي فصل؟" % clip(ttl, 70)),
                      "options": [L(o) for o in opts], "answer": 0, "tag": "field",
                      "explain": L("المثال مطبوع في هذا الفصل من المجلد، ونصه في المستوى الثاني.")})
    return items


def interleave(items, n):
    """Pick n items rotating through the question kinds, so a paper never shows
    the same prompt pattern twice in a row and a six-question quiz covers as many
    kinds as the chapter supports."""
    buckets, order = {}, []
    for it in items:
        k = it.get("kind") or "concept"
        if k not in buckets:
            buckets[k] = []
            order.append(k)
        buckets[k].append(it)
    out, idx = [], 0
    while len(out) < n and any(buckets[k] for k in order):
        k = order[idx % len(order)]
        idx += 1
        if buckets[k]:
            out.append(buckets[k].pop(0))
    j = 0
    while len(out) < n and items:
        out.append(items[j % len(items)])
        j += 1
    return out


def term_map(ch):
    terms = [t for t in (ch.get("concepts") or []) if t]
    branches = []
    for i in range(0, len(terms), 3):
        group = terms[i:i + 3]
        branches.append({"label": L(group[0]), "children": [L(g) for g in group[1:]]})
    if not branches:
        branches = [{"label": L(ch["title_ar"]), "children": []}]
    return {"root": L(ch["title_ar"]), "branches": branches}


def lesson_blocks(ch, want):
    b = []
    forms = ch.get("formulas") or []
    figs = ch.get("figures") or []
    terms = [t for t in (ch.get("concepts") or []) if t]
    if want == "terms" and terms:
        b.append({"t": "h", "ar": "مصطلحات الفصل", "en": "The chapter's terms"})
        b.append({"t": "ul", "items": [L("<strong>%s</strong>" % t, t) for t in terms]})
    if want == "formulas" and forms:
        b.append({"t": "h", "ar": "معادلات الفصل", "en": "The chapter's equations"})
        for f in forms:
            b.append({"t": "formula", "lines": [f.get("expr") or ""],
                      "cap": L("%s — %s" % (f["name_ar"], f.get("note_ar") or ""), f["name_ar"]),
                      "noteKind": f.get("note_source") or "volume"})
    if want == "figures" and figs:
        b.append({"t": "h", "ar": "لوحات الفصل", "en": "The chapter's plates"})
        for fg in figs:
            b.append({"t": "callout", "kind": "note", "title": L("لوحة من المجلد", "Plate from the volume"),
                      "ar": "%s — %s. الرسم في المجلد المطبوع؛ هذه الصفحة لا تعيد رسمه." % (
                          clip(fg.get("caption_ar"), 120), clip(fg.get("what_it_shows_ar"), 220)),
                      "en": "A plate from the volume; this page does not redraw it."})
    return b


def example_block(ch):
    exs = ch.get("worked_examples") or []
    if not exs:
        return None
    first = exs[0]
    given = " ".join((first.get("given") or "").split())
    steps = []
    for idx, e in enumerate(exs):
        if len(exs) > 1:
            steps.append({"h": L("\u0645\u062b\u0627\u0644 %d" % (idx + 1)),
                          "calc": [e.get("title_ar") or ""], "note": ""})
        for i, st in enumerate(e.get("steps_ar") or [], 1):
            head, sep, rest = st.partition("\u2014")
            label = head.strip() if sep and len(head.strip()) <= 40 else ("\u0627\u0644\u062e\u0637\u0648\u0629 %d" % i)
            steps.append({"h": L(label), "calc": [st.strip()], "note": ""})
    verdict = (first.get("answer_ar") or "").strip()
    verdict = (verdict + " \u00b7 " if verdict else "") + "\u0627\u0644\u0645\u0639\u0637\u064a\u0627\u062a \u0648\u0627\u0644\u062e\u0637\u0648\u0627\u062a \u0648\u0627\u0644\u062c\u0648\u0627\u0628 \u0645\u0646\u0642\u0648\u0644\u0629 \u0643\u0645\u0627 \u0648\u0631\u062f\u062a \u0641\u064a \u0627\u0644\u0645\u062c\u0644\u062f\u060c \u0628\u0644\u0627 \u0625\u0639\u0627\u062f\u0629 \u062d\u0633\u0627\u0628 \u0648\u0644\u0627 \u062a\u062f\u0648\u064a\u0631."
    return {"title": L(first.get("title_ar") or ""),
            "lead": L(given),
            "given": [{"k": L("\u0627\u0644\u0645\u0639\u0637\u064a\u0627\u062a \u0643\u0645\u0627 \u0648\u0631\u062f\u062a \u0641\u064a \u0627\u0644\u0645\u062c\u0644\u062f", "Given as printed in the volume"), "v": given}],
            "steps": steps,
            "verdict": L(verdict)}


def decision_block(ch, spec_title):
    forms = ch.get("formulas") or []
    figs = ch.get("figures") or []
    anchor = clip((forms[0].get("note_ar") if forms else "") or
                  (figs[0].get("what_it_shows_ar") if figs else "") or
                  "مصطلحات الفصل ومادته المطبوعة", 240)
    return {"title": L("قرار: موقف عملي في «%s»" % ch["title_ar"]),
            "scenario": L(
                "أنت المهندس المسؤول عن «%s» في مشروع من مشروعات %s. أمامك مادة الفصل: %d مصطلحًا، و%d معادلة، و%d مثالًا محلولًا، و%d لوحة. "
                "المطلوب قرار مكتوب لا حساب فقط. المادة المرجعية التي تبني عليها: %s" % (
                    ch["title_ar"], spec_title, len(ch.get("concepts") or []), len(forms),
                    len(ch.get("worked_examples") or []), len(figs), anchor)),
            "roles": [L("مهندس التصميم: يبني الحساب ويحدد المعادلة والوحدات."),
                      L("مهندس الموقع: يقيس ويسجل ما يجده على الأرض."),
                      L("مدير المشروع: يوازن الوقت والكلفة والمسؤولية."),
                      L("الجهة التنظيمية: تسأل عن الأساس المرجعي والحدود."),
                      L("المالك: يتحمل أثر القرار على التشغيل.")],
            "steps": [L("اكتب المعطيات التي بين يديك ومصدر كل واحدة، وافصل المقيس من المفترض."),
                      L("اختر المعادلة من الفصل واكتب حدودها بوحداتها قبل التعويض."),
                      L("اذكر ما لا تعرفه صراحة، ولا تملأ الفراغ برقم بلا مصدر."),
                      L("اعرض خيارين على الأقل مع أثر كل خيار على التشغيل والكلفة."),
                      L("اكتب القرار ومن يتحمله ومن يراجعه.")],
            "record": [L("المعطيات ووحداتها ومصدرها."),
                       L("المعادلة المستخدمة ورقمها في المجلد."),
                       L("الافتراضات وما بُني عليها."),
                       L("الخيار المختار وسببه والخيار المرفوض وسببه.")],
            "good": L("القرار الجيد يبدأ من المادة المطبوعة: يسمّي المعادلة ورقمها، ويكتب الوحدات، ويفصل المقيس من المفترض، ولا يقدم رقمًا لا يستطيع الدفاع عنه أمام الجهة التنظيمية.")}


def build_topic(ch, cfg, sib, vol=1):
    tid = "%sv%d%02d" % (cfg["id_prefix"], vol, ch["n"])
    nxt = rng(tid)
    items = build_items(ch, sib, nxt)
    if not items:
        items = [{"q": L("ما موضوع فصل «%s»؟" % ch["title_ar"]),
                  "options": [L(ch["title_ar"])], "answer": 0, "tag": "concept",
                  "explain": L("عنوان الفصل من المجلد.")}]
    quiz = interleave(items, 6)
    exam_q = interleave(items[6:] + items, 10)
    interview = []
    for f in (ch.get("formulas") or [])[:3]:
        interview.append({"q": L("متى تستخدم %s، وما وحدة كل حد فيها؟" % f["name_ar"]),
                          "a": L(f.get("note_ar") or ""),
                          "hint": L("ابدأ بالوحدات قبل الأرقام.")})
    for fg in (ch.get("figures") or [])[:2]:
        interview.append({"q": L("ماذا تقرأ في اللوحة «%s» وما حدود الاستدلال منها؟" % clip(fg.get("caption_ar"), 70)),
                          "a": L(fg.get("what_it_shows_ar") or ""),
                          "hint": L("افصل ما تُظهره اللوحة عمّا تستنتجه أنت.")})
    terms_all = [t for t in (ch.get("concepts") or []) if t] or [ch["title_ar"]]
    k = 0
    while len(interview) < 5:
        t = terms_all[k % len(terms_all)]
        k += 1
        interview.append({"q": L("أين يظهر مصطلح «%s» في قرار عملي، وما الذي يتغير إذا أُهمل؟" % t),
                          "a": L("المصطلح من مصطلحات الفصل؛ اربطه بالمعادلات واللوحات المطبوعة في هذا الفصل قبل أن تستخدمه في قرار."),
                          "hint": L("ارجع إلى معادلات الفصل.")})
    bank = [{"tag": it.get("tag", "concept"), "q": it["q"], "a": it["explain"]} for it in items]
    j = 0
    while len(bank) < 14 and items:
        it = items[j % len(items)]
        j += 1
        bank.append({"tag": it.get("tag", "concept"),
                     "q": L("مراجعة: %s" % it["q"]["ar"]), "a": it["explain"]})
    for f in (ch.get("formulas") or []):
        bank.append({"tag": "calc", "q": L("ما حدود %s ووحداتها؟" % f["name_ar"]), "a": L(f.get("note_ar") or "")})
    for fg in (ch.get("figures") or []):
        bank.append({"tag": "field", "q": L("ماذا توضح لوحة «%s»؟" % clip(fg.get("caption_ar"), 70)),
                     "a": L(fg.get("what_it_shows_ar") or "")})
    first_note = (ch.get("formulas") or [{}])[0].get("note_ar") or ""
    first_fig = (ch.get("figures") or [{}])[0].get("what_it_shows_ar") or ""
    summary = first_note or first_fig or ("فصل من %s: %s" % (cfg["spec_title"], "، ".join(terms_all[:4])))
    t = {"id": tid, "track": cfg["track"],
         "title": L(ch["title_ar"], ch.get("title_en") or ""),
         "summary": L(clip(summary, 220)),
         "minutes": 30,
         "levels": [
             {"n": 1, "kind": "understand",
              "goal": L("تقرأ فصل «%s» من %s: مصطلحاته ومعادلاته ولوحاته، وتعرف ما يثبته وما لا يثبته." % (ch["title_ar"], cfg["spec_title"])),
              "lesson": {"intro": L(clip(first_note or first_fig or "هذا الفصل من المجلد المطبوع. الصفحة تعرض مادته كما هي: مصطلحات، ومعادلات بأرقامها، ولوحات بأوصافها.", 260)),
                         "blocks": lesson_blocks(ch, "terms") + lesson_blocks(ch, "formulas") + lesson_blocks(ch, "figures")},
              "map": term_map(ch), "quiz": quiz},
             {"n": 2, "kind": "apply",
              "goal": L("تشتغل على مادة الفصل: تعرف أي معادلة لأي غرض، وتقرأ المثال المحلول بخطواته، وتتحقق من الوحدات."),
              "lesson": {"intro": L("المستوى الثاني مادة الفصل نفسها في صيغة عمل: المعادلات، ثم المثال المحلول بخطواته كما طُبع."),
                         "blocks": lesson_blocks(ch, "formulas")},
              "example": example_block(ch),
              "exam": {"intro": L("أسئلة على مادة الفصل: معادلات، ولوحات، ومصطلحات. النجاح من ٧٠٪."),
                       "questions": exam_q}},
             {"n": 3, "kind": "decide",
              "goal": L("تستخدم مادة الفصل في قرار مكتوب: معطيات بوحداتها، ومعادلة برقمها، وخيارات وأثرها."),
              "lesson": {"intro": L("لا قرار بلا مادة مرجعية. هنا تُستخدم مادة الفصل نفسها في موقف عملي مكتوب."),
                         "blocks": lesson_blocks(ch, "figures")},
              "decision": decision_block(ch, cfg["spec_title"]),
              "interview": interview[:5]}],
         "counts": {"terms": len(terms_all), "formulas": len(ch.get("formulas") or []),
                    "examples": len(ch.get("worked_examples") or []), "figures": len(ch.get("figures") or [])},
         "bank": bank, "related": []}
    return t


def sha8(path):
    h = hashlib.sha256(open(path, "rb").read()).hexdigest()
    return h[:12]


def main():
    cfg = json.load(open(sys.argv[1]))
    bundle = clean(json.load(open(cfg["bundle"])))
    src_hash = sha8(cfg["bundle"])
    src_file = os.path.basename(cfg["bundle"])
    out_dir = cfg["out_dir"]
    os.makedirs(out_dir, exist_ok=True)
    chapters = []
    for v in bundle["volumes"]:
        for ch in v["chapters"]:
            chapters.append((v, ch))
    allch = [ch for _, ch in chapters]
    manifest = []
    skipped = []
    for v, ch in chapters:
        if not (ch.get("concepts") or ch.get("formulas") or ch.get("figures")):
            skipped.append({"volume": v["volume"], "n": ch["n"], "title": ch["title_ar"],
                            "reason": "no concepts, formulas or figures in the bundle"})
            continue
        sib = [c for c in allch if c is not ch]
        t = build_topic(ch, cfg, sib, v["volume"])
        t["volume"] = v["volume"]
        t["source"] = {"file": src_file, "hash": src_hash, "kind": "syllabus bundle"}
        path = os.path.join(out_dir, "topic-%s.js" % t["id"])
        with open(path, "w") as fh:
            fh.write("/* %s - %s, volume %s, chapter %s. Generated from %s */\n" % (
                cfg["spec_title"], ch["title_ar"], v["volume"], ch["n"], os.path.basename(cfg["bundle"])))
            fh.write("window.TOPIC_CONTENT = window.TOPIC_CONTENT || {};\n\n")
            fh.write("window.TOPIC_CONTENT[%s] = %s;\n" % (json.dumps(t["id"]), json.dumps(t, ensure_ascii=False, indent=1)))
        manifest.append({"id": t["id"], "volume": v["volume"], "n": ch["n"], "title": ch["title_ar"],
                         "source": src_file, "hash": src_hash,
                         "path": path, "quiz": len(t["levels"][0]["quiz"]),
                         "exam": len(t["levels"][1]["exam"]["questions"]),
                         "interview": len(t["levels"][2]["interview"]),
                         "bank": len(t["bank"]), "counts": t.get("counts", {})})
    json.dump({"bundle": src_file, "hash": src_hash, "built": __import__("datetime").date.today().isoformat(),
               "topics": manifest, "skipped": skipped}, open(cfg["manifest"], "w"), ensure_ascii=False, indent=1)
    print("built %d topics" % len(manifest))
    for m in manifest:
        print(" ", m["id"], "|", m["title"][:50], "| quiz", m["quiz"], "exam", m["exam"], "bank", m["bank"])


if __name__ == "__main__":
    main()
