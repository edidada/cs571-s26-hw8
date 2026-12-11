#!/usr/bin/env bash
set -euo pipefail
# Keep the disposable emulator stable: Play Store updates restart shared services.
adb shell pm disable-user --user 0 com.android.vending
adb shell am force-stop com.android.vending
# The original entry is exported before this temporary validation entry is used.
node -e "const fs=require('fs');const p=JSON.parse(fs.readFileSync('package.json'));p.main='validation/entry.js';fs.writeFileSync('package.json',JSON.stringify(p));"
export EXPO_PUBLIC_CS571_BADGER_ID=fixture-only
export CI=1
npx expo start --go --localhost --port 8081 > output/android/metro.log 2>&1 &
metro_pid=$!
trap 'kill "$metro_pid" 2>/dev/null || true; adb logcat -d > output/android/logcat.txt; git checkout -- package.json' EXIT
for attempt in {1..90}; do
  if curl --fail --silent http://127.0.0.1:8081/status | grep -q packager-status:running; then break; fi
  sleep 2
done
curl --fail --silent http://127.0.0.1:8081/status | grep -q packager-status:running
adb shell wm size 540x960
adb shell wm density 240
adb install /tmp/expo-go.apk
adb shell cmd package resolve-activity --brief -a android.intent.action.VIEW -d https://example.com > output/android/browser-handler.txt
cat output/android/browser-handler.txt
adb reverse tcp:8081 tcp:8081
adb shell am start -a android.intent.action.VIEW -d exp://127.0.0.1:8081
adb shell screenrecord --time-limit 180 /sdcard/hw8-demo.mp4 &
record_pid=$!
python validation/android.py 2>&1 | tee output/android/checks.log
wait "$record_pid" || true
adb logcat -d > output/android/logcat.txt
python validation/check-events.py
adb pull /sdcard/hw8-demo.mp4 output/android/hw8-demo.mp4
