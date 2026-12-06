#!/bin/bash
# run.sh <steps.json> <url>
# Starts headless Chrome with a debugging port, drives the page with real mouse
# events, prints one JSON object, and kills the browser.
STEPS="$1"; URL="$2"
DIR="$(cd "$(dirname "$0")" && pwd)"
pkill -9 -f "remote-debugging-port=9222" 2>/dev/null
rm -rf /tmp/cdp-prof
google-chrome --headless=new --disable-gpu --no-sandbox --allow-file-access-from-files \
  --remote-debugging-port=9222 --user-data-dir=/tmp/cdp-prof --window-size=1280,1000 \
  about:blank > /tmp/chrome.log 2>&1 &
CH=$!
for i in $(seq 1 40); do curl -sf http://127.0.0.1:9222/json/version >/dev/null && break; sleep 0.25; done
node "$DIR/drive.mjs" --steps "$STEPS" --url "$URL"
RC=$?
kill -9 $CH 2>/dev/null; pkill -9 -f "remote-debugging-port=9222" 2>/dev/null
exit $RC
