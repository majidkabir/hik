#!/usr/bin/env bash
# Installs the debug APK, starts it, plays for a moment and checks that it drew something and is still alive.
set -eu
mkdir -p emulator
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb logcat -c
adb shell am start -W -n com.majidkabir.hik/.MainActivity
sleep 1; adb exec-out screencap -p > emulator/1-start.png
sleep 8; adb exec-out screencap -p > emulator/2-running.png
for _ in 1 2 3; do adb shell input swipe 500 1600 500 1600 700; sleep 1; done   # three held hiccups
adb exec-out screencap -p > emulator/3-played.png
adb shell input keyevent KEYCODE_BACK
sleep 1; adb exec-out screencap -p > emulator/4-back-is-pause.png
adb logcat -d > emulator/log.txt
adb shell pidof com.majidkabir.hik || { echo "::error::The game is not running any more"; exit 1; }
if grep -E "net::ERR_|FATAL EXCEPTION|Uncaught" emulator/log.txt; then echo "::error::See emulator/log.txt"; exit 1; fi
# A page that never loaded is one flat colour and packs down to almost nothing.
[ "$(stat -c %s emulator/2-running.png)" -gt 60000 ] || { echo "::error::The screen is empty"; exit 1; }
