import json

p = 'tools/build-specialty.py'
s = open(p).read()
start = s.index('def example_block(ch):')
end = s.index('def decision_block(')
new = '''def example_block(ch):
    ex = ch.get("worked_examples") or []
    if not ex:
        return None
    e = ex[0]
    given = " ".join((e.get("given") or "").split())
    steps = []
    for i, st in enumerate(e.get("steps_ar") or [], 1):
        head, sep, rest = st.partition("\\u2014")
        label = head.strip() if sep and len(head.strip()) <= 40 else ("\\u0627\\u0644\\u062e\\u0637\\u0648\\u0629 %d" % i)
        steps.append({"h": L(label), "calc": [st.strip()], "note": ""})
    verdict = (e.get("answer_ar") or "").strip()
    verdict = (verdict + " \\u00b7 " if verdict else "") + "\\u0627\\u0644\\u0645\\u0639\\u0637\\u064a\\u0627\\u062a \\u0648\\u0627\\u0644\\u062e\\u0637\\u0648\\u0627\\u062a \\u0648\\u0627\\u0644\\u062c\\u0648\\u0627\\u0628 \\u0645\\u0646\\u0642\\u0648\\u0644\\u0629 \\u0643\\u0645\\u0627 \\u0648\\u0631\\u062f\\u062a \\u0641\\u064a \\u0627\\u0644\\u0645\\u062c\\u0644\\u062f\\u060c \\u0628\\u0644\\u0627 \\u0625\\u0639\\u0627\\u062f\\u0629 \\u062d\\u0633\\u0627\\u0628 \\u0648\\u0644\\u0627 \\u062a\\u062f\\u0648\\u064a\\u0631."
    return {"title": L(e.get("title_ar") or ""),
            "lead": L(given),
            "given": [{"k": L("\\u0627\\u0644\\u0645\\u0639\\u0637\\u064a\\u0627\\u062a \\u0643\\u0645\\u0627 \\u0648\\u0631\\u062f\\u062a \\u0641\\u064a \\u0627\\u0644\\u0645\\u062c\\u0644\\u062f", "Given as printed in the volume"), "v": given}],
            "steps": steps,
            "verdict": L(verdict)}


'''
s = s[:start] + new + s[end:]
open(p, 'w').write(s)
print('example block reshaped')

cfg = json.load(open('tools/cfg/ws.json'))
cfg['bundle'] = '/downloads/syllabus-water-science-hydraulics-84102990.json'
json.dump(cfg, open('tools/cfg/ws.json', 'w'), ensure_ascii=False)
print('ws bundle ->', cfg['bundle'])
