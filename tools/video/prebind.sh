#!/bin/sh
# prebind.sh <ep> [...] — بوابة إلزامية قبل ربط أي فيديو بحلقة.
# بترفض الربط لو مفيش html للرندر، أو لو الفحص ٨ فشل (نص بره الإطار، عزل مكسور،
# أو مشهد بعمود شمال فاضي). الفحص على اللي اترسم فعلًا، مش على النص المكتوب.
cd "$(dirname "$0")/../.." || exit 1
bad=0
for ep in "$@"; do
  if [ ! -f "tools/video/videos/$ep.html" ]; then
    echo "✗ $ep: مفيش tools/video/videos/$ep.html — مفيش رندر يتقاس، فالربط مرفوض"
    bad=$((bad+1)); continue
  fi
  if NODE_PATH="$PWD/node_modules" node tools/video/qa-render.js "$ep" >/tmp/prebind-$ep.log 2>&1; then
    echo "✓ $ep: الفحص ٨ عدّى — الربط مسموح"
  else
    echo "✗ $ep: الفحص ٨ فشل — الربط مرفوض"; grep '✗' /tmp/prebind-$ep.log | head -3; bad=$((bad+1))
  fi
done
[ "$bad" -eq 0 ] || { echo "الربط مرفوض: $bad حلقة مش عدّت البوابة"; exit 1; }
