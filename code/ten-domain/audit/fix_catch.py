import re

# 1. tocaudit: a missing source is "not checked", not "zero entries"
p = '/tmp/audit/tocaudit.py'
s = open(p, encoding='utf-8').read()
old = """try:
    expected = len(re.findall(r'<li class="l[12]"', open(src, encoding='utf-8').read()))
except OSError:
    expected = 0"""
new = """try:
    expected = len(re.findall(r'<li class="l[12]"', open(src, encoding='utf-8').read()))
except OSError as e:
    # a missing source must never read as "nothing to check"
    print('[%s] could not read %s (%s): the TOC count is unchecked' % (tag, src, e))
    sys.exit(2)"""
assert old in s
open(p, 'w', encoding='utf-8').write(s.replace(old, new, 1))
print('tocaudit: missing source stops the build')

# 2. gen_coverage: record unread files instead of defaulting to empty
p = '/tmp/audit/gen_coverage.py'
s = open(p, encoding='utf-8').read()
old = """def jl(p, d=None):
    try:
        return json.load(open(p, encoding='utf-8'))
    except Exception:
        return d if d is not None else {}"""
new = """UNREAD = []


def jl(p, d=None):
    try:
        return json.load(open(p, encoding='utf-8'))
    except Exception as e:
        UNREAD.append('%s (%s)' % (p, type(e).__name__))
        return d if d is not None else {}"""
assert old in s
s = s.replace(old, new, 1)
old2 = """    json.dump(rows, open('/tmp/build/%s/coverage.json' % v, 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    print(v, len(rows), 'rows')"""
new2 = """    if UNREAD:
        rows.append({'name': 'ملفات فحص لم تُقرأ', 'saw': 0, 'expected': len(UNREAD),
                     'note': '; '.join(UNREAD), 'verdict': 'لم أستطع القراءة: الأرقام أعلاه ناقصة'})
    json.dump(rows, open('/tmp/build/%s/coverage.json' % v, 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    print(v, len(rows), 'rows', ('| UNREAD %d' % len(UNREAD)) if UNREAD else '')
    UNREAD.clear()"""
assert old2 in s
open(p, 'w', encoding='utf-8').write(s.replace(old2, new2, 1))
print('gen_coverage: unread files are counted')

# 3. coverage_json: count could-not-check separately from blind
p = '/tmp/audit/coverage_json.py'
s = open(p, encoding='utf-8').read()
old3 = """def count(spec, v):
    if 'json' in spec:
        d = json.load(open(spec['json'].replace('{v}', v), encoding='utf-8'))
        return d.get(spec['field'], 0)"""
new3 = """UNREAD = []


def count(spec, v):
    if 'json' in spec:
        path = spec['json'].replace('{v}', v)
        try:
            d = json.load(open(path, encoding='utf-8'))
        except Exception as e:
            UNREAD.append(path)
            return None
        return d.get(spec['field'], 0)"""
assert old3 in s
s = s.replace(old3, new3, 1)
old4 = """        saw = count(chk['saw'], v)
        exp = count(chk['expected'], v)"""
new4 = """        saw = count(chk['saw'], v)
        exp = count(chk['expected'], v)
        if saw is None or exp is None:
            print('%-24s %-4s %7s %8s  %-18s could not read its json'
                  % (chk['name'], v, '?', '?', chk.get('tool', '')))
            blind += 1
            continue"""
assert old4 in s
s = s.replace(old4, new4, 1)
open(p, 'w', encoding='utf-8').write(s)
print('coverage_json: unread json is a failure, not a zero')
