#!/usr/bin/env bash
# check-pin.sh — هل باني الرندر في الشجرة دي هو نفسه اللي الدفعة بتترندر بيه؟
#
# الاستخدام (من أي مكان، أي شجرة):
#   bash tools/video/gen/check-pin.sh
#   rc=0  كل الخمسة مطابقين
#   rc=1  فيه ملف ناقص أو مختلف (وبيقول أنهي واحد) — البصمات بس
#
# حلقة مش بتتبني من المحتوى (صفر مشهد / رفض الحارس) بتطلع تحذير بقايمة
# الحلقات ومش بتغيّر rc. عيب محتوى معروف مش بلوكر للخط.
#
# بيمسح __pycache__ و *.pyc قبل الفحص، عشان البايت كود المترجم ميتحسبش.
set -u
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/../../.." && pwd)"
PIN="$HERE/PIN"

if [ ! -f "$PIN" ]; then
  echo "check-pin: مفيش ملف القفل: $PIN"
  exit 1
fi

# ١) امسح البايت كود المترجم
find "$ROOT/tools/video" -name '__pycache__' -type d -prune -exec rm -rf {} + 2>/dev/null
find "$ROOT/tools/video" -name '*.pyc' -delete 2>/dev/null

# ٢) بصمة الملف = git blob sha1 (نفس اللي في PIN). لو مفيش git، نحسبها بإيدينا.
blob() {
  local p="$1"
  if command -v git >/dev/null 2>&1; then
    git hash-object "$p" 2>/dev/null && return 0
  fi
  { printf 'blob %s\0' "$(wc -c < "$p" | tr -d ' ')"; cat "$p"; } | sha1sum | cut -d' ' -f1
}

bad=0
n=0
while read -r f b; do
  case "$f" in ''|\#*|commit) continue;; esac
  n=$((n + 1))
  p="$ROOT/$f"
  if [ ! -f "$p" ]; then
    echo "MISSING  $f"
    bad=1
    continue
  fi
  got="$(blob "$p")"
  if [ "$got" = "$b" ]; then
    echo "OK       $f  ${got:0:16}"
  else
    echo "CHANGED  $f"
    echo "         المتوقع ${b:0:16}   الموجود ${got:0:16}"
    bad=1
  fi
done < "$PIN"

echo
if [ -d "$ROOT/.git" ] || git -C "$ROOT" rev-parse --git-dir >/dev/null 2>&1; then
  echo "HEAD: $(git -C "$ROOT" rev-parse --short HEAD 2>/dev/null)  ($(git -C "$ROOT" rev-parse --abbrev-ref HEAD 2>/dev/null))"
fi

# ٤) مقارنة *كل* ملف متتبَّع في tools/video بالكوميت المرجعي — مش ١٣ ملف بس.
#    البوابة اللي بتقيس ١٣ من ١٠٦ وبتقول PASS هي بوابة بتكدب. البسط والمقام بيتطبعوا دايمًا.
# المرجع = الهيد الحالي نفسه: السؤال «شجرتي مطابقة للكوميت اللي أنا واقف عليه؟»
# المرجع = الكوميت المكتوب في PIN (كوميت rafid)، مش هيد أي ريبو تاني.
PIN_COMMIT="$(awk '/^commit /{print $2; exit}' "$PIN")"
[ -z "$PIN_COMMIT" ] && PIN_COMMIT="$(git -C "$ROOT" rev-parse HEAD 2>/dev/null)"
if [ -z "$PIN_COMMIT" ]; then
  echo "FAIL — مش قادر أقرا الهيد، فمش قادر أطابق الشجرة."
  exit 1
fi
if ! git -C "$ROOT" cat-file -e "$PIN_COMMIT^{commit}" 2>/dev/null; then
  # مش عيب رندر: الريبو ده مش ريبو rafid، أو الكوميت لسه مش مسحوب.
  echo "cross-repo (informational): كوميت المرجع $PIN_COMMIT مش موجود في الريبو ده — مقارنة الشجرة اتجاهلت. الحكم على بصمات الـPIN بس."
  PIN_COMMIT=""
fi
tot=0; okc=0; difflist=""
skipped=0
if [ -n "$PIN_COMMIT" ]; then
while IFS= read -r rel; do
  case "$rel" in tools/video/gen/PIN|tools/video/gen/check-pin.sh) skipped=$((skipped + 1)); continue;; esac
  tot=$((tot + 1))
  want="$(git -C "$ROOT" rev-parse "$PIN_COMMIT:$rel" 2>/dev/null)"
  if [ ! -f "$ROOT/$rel" ]; then difflist="$difflist$rel (ناقص)"$'\n'; continue; fi
  got="$(blob "$ROOT/$rel")"
  if [ "$want" = "$got" ]; then okc=$((okc + 1)); else difflist="$difflist$rel"$'\n'; fi
done < <(git -C "$ROOT" ls-tree -r --name-only "$PIN_COMMIT" -- tools/video)
echo
echo "الشجرة مقابل $PIN_COMMIT: متطابق $okc/$tot  (البوابة نفسها مستثناة: $skipped ملف)"
if [ "$okc" -ne "$tot" ]; then
  echo "مختلف:"
  printf '%s' "$difflist" | sed 's/^/  - /'
  bad=1
fi
fi

if [ "$bad" -ne 0 ]; then
  echo "FAIL — الشجرة دي مش هي باني الدفعة. اسحب من render-consolidation قبل أي رندر."
  exit 1
fi
# ٣) الـhtml مخرَج بناء مش مصدر: أي checkout بيرجّعه قديم، فبنيناه من المولّد ده
if [ "${1:-}" != "--no-build" ]; then
  echo
  echo "بناء الـhtml من المولّد المقفول…"
  # القفل بيفشل على البصمات بس. حلقة مش بتتبني = عيب محتوى معروف،
  # بيتطبع تحذير بقايمة الحلقات ومش بيوقف الخط — عشان حلقة مش في نصيب حد
  # ما تقفلش الدفعة كلها. القرار بتاع صاحب البصمات، مش بتاع البناء.
  BUILD_OUT="$(bash "$HERE/build-all.sh" --quiet 2>&1)"; BUILD_RC=$?
  printf '%s\n' "$BUILD_OUT" | grep -E '✗|⚠|build-all:' || true
  if [ "$BUILD_RC" -eq 1 ]; then
    echo
    echo "⚠ تحذير — فيه حلقات مش بتتبني من المحتوى الحالي (الأسماء فوق)."
    echo "  مش بلوكر للخط. متـرندرش أي حلقة منهم لحد ما المحتوى يتصلّح."
  fi
  if [ "$BUILD_RC" -eq 2 ]; then
    echo
    echo "⚠ مفيش content/series في الشجرة دي — البناء ماتنفّذش، فمفيش مخرَج يتقاس."
    echo "FAIL — مفيش content/series في الشجرة: بوابة من غير محتوى مش بوابة."
    exit 1
  fi
fi

# ٤) كل رقم في numbers[] لازم يكون له id ثابت — الراسم بيشاور عليه
echo
echo "فحص معرّفات الأرقام…"
IDS_OUT="$(python3 "$HERE/add-number-ids.py" --check 2>&1)"; IDS_RC=$?
printf '%s\n' "$IDS_OUT" | grep -E 'add-number-ids:|FAIL|PASS|⚠' || true
if [ "$IDS_RC" -eq 1 ]; then
  echo
  echo "FAIL — فيه أرقام من غير id وفيه مشهد fig بيشاور عليها. شغّل: python3 tools/video/gen/add-number-ids.py"
  exit 1
fi

# ٥) الحاكم على خانة fig: المشهد بيشاور على أرقام موثّقة، ومفيش إشارة مكسورة
echo
echo "فحص خانة fig…"
FIG_OUT="$(python3 "$HERE/check-fig.py" 2>&1)"; FIG_RC=$?
printf '%s\n' "$FIG_OUT" | grep -E '✗|check-fig:|PASS — مفيش|FAIL|…' || true
if [ "$FIG_RC" -eq 1 ]; then
  echo
  echo "FAIL — فيه fig مرفوض (الأسماء فوق). الرسمة مش موثّقة، متدفعهاش."
  exit 1
fi
if [ "$FIG_RC" -eq 2 ]; then
  echo "⚠ مفيش content/series في الشجرة دي — فحص الـfig ماتنفّذش."
  echo "FAIL — مفيش content/series: فحص الـfig ماتنفّذش."
  exit 1
fi

# ٦) اعتماديات qa-render: فشل الاستيراد مش فحص فاشل
if command -v node >/dev/null 2>&1; then
  if ! node -e "require.resolve('puppeteer-core')" >/dev/null 2>&1; then
    echo
    echo "⚠ qa-render.js محتاج puppeteer-core. من غير NODE_PATH هيرمي"
    echo "  Cannot find module ويخرج بكود مش صفر — وده مش فحص، مش FAIL محتوى."
    echo "  شغّله: NODE_PATH=/tmp/vid/node_modules node tools/video/qa-render.js <ep>"
  fi
fi

echo "البناء الوحيد المعتمد: bash tools/video/gen/build-all.sh  (gen/autoscenes.py متحلّلة — بتكسر الـlayout)"
echo "PASS — بصمات القفل $n/$n مطابقة · الشجرة مقابل ${PIN_COMMIT:---}: $okc/$tot ملف."
exit 0
