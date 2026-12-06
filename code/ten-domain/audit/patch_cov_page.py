import re

COV_BLOCK = '''
H2("%(hid)s","%(num)s","جدول التغطية: كم شاهد كل فاحص، والمتوقع من المصدر")
P("الجدول التالي هو الفرق بين «دققنا كل حاجة» و«دققنا 124 تعبيراً و46 مصدراً و155 بند فهرس». كل صف يقول كم شيئاً شاهد الفاحص فعلاً، وكم كان المتوقع أن يجد، ومن أين جاء رقم المتوقع بطريقة عدّ مختلفة. وإذا شاهد الفاحص صفراً والمتوقع أكبر من صفر، فالحكم مكتوب صراحة أنه عمى لا سلامة.")
_COV = load('/tmp/build/%(vol)s/coverage.json', [])
if _COV:
    T(["ما فُحص", "شاف", "المتوقع", "إزاي اتحسب المتوقع", "الحكم"],
      [[r['name'], str(r['saw']), str(r['expected']), r['note'], r['verdict']] for r in _COV],
      w=["30%%","8%%","9%%","33%%","20%%"])
else:
    P("ملف التغطية غير موجود في هذا البناء، فالجدول لا يُعرض. وهذا نفسه نقص يُقال ولا يُخفى.")
'''

for vol, hid, num in (('ir', 'c5-4', '5.4'), ('cl', 'c5-4', '5.4'), ('dm', 'c5-4', '5.4'),
                      ('g0', 'c17-7', '17.7')):
    p = '/tmp/build/%s/ch%s.py' % (vol, '5' if vol != 'g0' else '17')
    s = open(p, encoding='utf-8').read()
    if 'coverage.json' in s:
        print(vol, 'already')
        continue
    block = COV_BLOCK % {'hid': hid, 'num': num, 'vol': vol}
    anchor = 'CALLOUT("warn","الحد الباقي"'
    i = s.find(anchor)
    if i < 0:
        s = s + block
    else:
        s = s[:i] + block + '\n' + s[i:]
    open(p, 'w', encoding='utf-8').write(s)
    print(vol, 'coverage section added')

# isolate formulas that are pure Latin inside the audit page's law column
for vol in ('ir', 'cl', 'dm'):
    p = '/tmp/build/%s/ch5.py' % vol
    s = open(p, encoding='utf-8').read()
    old = "[r.get('eid', ''), r.get('law', ''), _src(r.get('src', '')), r.get('inputs', '')[:110],"
    new = "[r.get('eid', ''), _law(r.get('law', '')), _src(r.get('src', '')), r.get('inputs', '')[:110],"
    if old in s and '_law(' not in s.split('T(')[0]:
        s = s.replace(old, new, 1)
        helper = ('\ndef _law(t):\n'
                  '    import re as _re\n'
                  '    if t and not _re.search(r"[\\u0621-\\u064A]", t):\n'
                  '        return \'<span dir="ltr">%s</span>\' % t\n'
                  '    return t\n')
        j = s.index('H2("c5"')
        s = s[:j] + helper.lstrip('\n') + '\n' + s[j:]
        open(p, 'w', encoding='utf-8').write(s)
        print(vol, 'law column isolated')
    else:
        print(vol, 'law column untouched')
