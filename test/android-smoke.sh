#!/bin/bash
# Cài và mở APK trên máy ảo Android đang chạy, rồi kiểm tra trang bên trong: test/android-smoke.sh <file.apk>
set -eu
APP=vn.thugian.banthothantai
adb install -r "$1"
adb logcat -c
adb shell am start -W -n "$APP/.MainActivity"
sleep 8
adb forward tcp:9333 "localabstract:webview_devtools_remote_$(adb shell pidof $APP | tr -d '\r')"
status=0
(while sleep 5; do echo "$(date +%T) $(free -m | awk '/Mem/{print $7}')MB $(uptime | sed 's/.*average/tai/')"; done) & mon=$!
trap 'kill $mon' EXIT
node "$(dirname "$0")/android-smoke.js" || status=1
adb exec-out screencap -p > android-man-hinh.png
if adb logcat -d | grep -E "Renderer process .* crash|FATAL EXCEPTION.*|Process: $APP" ; then status=1; fi
exit $status
