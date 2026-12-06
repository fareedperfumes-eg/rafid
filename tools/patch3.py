import json

# 1) show every worked example in a chapter, not only the first
p = 'tools/build-specialty.py'
s = open(p).read()
start = s.index('def example_block(ch):')
end = s.index('def decision_block(')
new = '''def example_block(ch):
    exs = ch.get("worked_examples") or []
    if not exs:
        return None
    first = exs[0]
    given = " ".join((first.get("given") or "").split())
    steps = []
    for idx, e in enumerate(exs):
        if len(exs) > 1:
            steps.append({"h": L("\\u0645\\u062b\\u0627\\u0644 %d" % (idx + 1)),
                          "calc": [e.get("title_ar") or ""], "note": ""})
        for i, st in enumerate(e.get("steps_ar") or [], 1):
            head, sep, rest = st.partition("\\u2014")
            label = head.strip() if sep and len(head.strip()) <= 40 else ("\\u0627\\u0644\\u062e\\u0637\\u0648\\u0629 %d" % i)
            steps.append({"h": L(label), "calc": [st.strip()], "note": ""})
    verdict = (first.get("answer_ar") or "").strip()
    verdict = (verdict + " \\u00b7 " if verdict else "") + "\\u0627\\u0644\\u0645\\u0639\\u0637\\u064a\\u0627\\u062a \\u0648\\u0627\\u0644\\u062e\\u0637\\u0648\\u0627\\u062a \\u0648\\u0627\\u0644\\u062c\\u0648\\u0627\\u0628 \\u0645\\u0646\\u0642\\u0648\\u0644\\u0629 \\u0643\\u0645\\u0627 \\u0648\\u0631\\u062f\\u062a \\u0641\\u064a \\u0627\\u0644\\u0645\\u062c\\u0644\\u062f\\u060c \\u0628\\u0644\\u0627 \\u0625\\u0639\\u0627\\u062f\\u0629 \\u062d\\u0633\\u0627\\u0628 \\u0648\\u0644\\u0627 \\u062a\\u062f\\u0648\\u064a\\u0631."
    return {"title": L(first.get("title_ar") or ""),
            "lead": L(given),
            "given": [{"k": L("\\u0627\\u0644\\u0645\\u0639\\u0637\\u064a\\u0627\\u062a \\u0643\\u0645\\u0627 \\u0648\\u0631\\u062f\\u062a \\u0641\\u064a \\u0627\\u0644\\u0645\\u062c\\u0644\\u062f", "Given as printed in the volume"), "v": given}],
            "steps": steps,
            "verdict": L(verdict)}


'''
s = s[:start] + new + s[end:]
open(p, 'w').write(s)
print('multi-example ok')

d = json.load(open('/downloads/syllabus-water-science-hydraulics-84102990.json'))
c = [ch for v in d['volumes'] for ch in v['chapters'] if ch['n'] == 6][0]
for f in c['formulas']:
    print(f['name_ar'], '||', f['expr'][:60])
