#!/usr/bin/env bash
# يبني html كل حلقة من المولّد المقفول، ويطبع عدد المشاهد لكل واحدة.
# الـhtml مخرَج بناء مش مصدر: أي checkout بيرجّعه، فلازم يتبني قبل الرندر.
#
# rc=1 لو:
#   · حلقة طلعت صفر مشهد
#   · حلقة ليها موديول رسم والـhtml مفيهوش markBB
#   · عدد المشاهد في الـhtml مش مطابق لعدد مشاهد الموديول
#
# الاستخدام: bash gen/build-all.sh [--quiet]
set -u
cd "$(dirname "$0")/.." || exit 2
python3 - "$@" <<'PY'
import glob, io, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

quiet = '--quiet' in sys.argv
root = os.path.abspath('../..')
eps = []
for p in sorted(glob.glob(os.path.join(root, 'content', 'series', '*', 'e*.json'))):
    ser = os.path.basename(os.path.dirname(p))
    ep = os.path.basename(p)[1:-5]
    eps.append((ser, ep))
if not eps:
    print('build-all: مفيش حلقات في content/series — مش هبني حاجة', file=sys.stderr)
    sys.exit(2)

def module_scenes(ser, ep):
    name = 'draw_%s_e%s' % (ser.replace('-', '_'), ep)
    path = os.path.join('gen', name + '.py')
    if not os.path.exists(path):
        return None
    try:
        sys.path.insert(0, os.path.abspath('gen'))
        mod = __import__(name)
        return len(getattr(mod, 'SCENES', []) or [])
    except Exception:
        return -1

def one(t):
    ser, ep = t
    r = subprocess.run([sys.executable, 'gen/build_ep.py', ser, ep],
                       capture_output=True, text=True)
    m = re.findall(r'(\d+) مشهد', r.stdout)
    n = int(m[-1]) if m else 0
    hp = os.path.join('videos', '%s-e%s.html' % (ser, ep))
    mb = 0
    if os.path.exists(hp):
        mb = io.open(hp, encoding='utf-8', errors='replace').read().count('markBB')
    return dict(ser=ser, ep=ep, rc=r.returncode, n=n, mb=mb,
                err=(r.stderr or r.stdout).strip().splitlines()[:2],
                mod=module_scenes(ser, ep))

with ThreadPoolExecutor(max_workers=8) as ex:
    rows = list(ex.map(one, eps))

bad = []
for r in rows:
    why = None
    if r['n'] == 0:
        why = 'صفر مشهد'
    elif r['mod'] and r['mb'] == 0:
        why = 'فيه موديول رسم والـhtml مفيهوش markBB'
    elif r['mod'] and r['mod'] > 0 and r['n'] != r['mod']:
        why = 'المشاهد في html %d والموديول %d' % (r['n'], r['mod'])
    if why:
        hp = os.path.join('videos', '%s-e%s.html' % (r['ser'], r['ep']))
        r['stale'] = os.path.exists(hp)
        bad.append((r, why))
    if not quiet:
        print('%-8s e%-3s %2d مشهد%s' % (r['ser'], r['ep'], r['n'],
              '' if not why else '   ✗ ' + why))

print('')
print('build-all: تغطية %d/%d حلقة اتبنت · %d فيها مشكلة' % (len(rows) - len(bad), len(rows), len(bad)))
for r, why in bad:
    print('  ✗ %s e%s — %s' % (r['ser'], r['ep'], why))
    if r.get('stale'):
        print('      ⚠ فيه html قديم متبقّي على الديسك — متـرندرش قبل ما الحلقة تتبني')
    for line in r['err']:
        if line:
            print('      %s' % line)
sys.exit(1 if bad else 0)
PY
