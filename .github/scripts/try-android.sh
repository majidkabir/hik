#!/usr/bin/env bash
# Installs the debug APK, starts it, plays for a moment, and checks that it drew something, that the back button
# pauses it, and that it is still alive.
set -eu
app=com.majidkabir.hik
mkdir -p emulator
fail() { echo "::error::$1"; adb logcat -d > emulator/log.txt; exit 1; }
shot() { adb exec-out screencap -p > "emulator/$1.png"; }
in_front() { adb shell dumpsys activity activities | grep -E "(top|m)ResumedActivity" | grep -q "$app"; }

# The clock in the status bar must not count as the game moving.
adb shell settings put global sysui_demo_allowed 1
adb shell am broadcast -a com.android.systemui.demo -e command enter >/dev/null
adb shell am broadcast -a com.android.systemui.demo -e command clock -e hhmm 2307 >/dev/null
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb logcat -c
adb shell am start -W -n "$app/.MainActivity"
sleep 1; shot 1-start
sleep 8; shot 2-running
# A page that never loaded is one flat colour and packs down to almost nothing.
[ "$(stat -c %s emulator/2-running.png)" -gt 60000 ] || fail "The screen is empty"

for _ in 1 2 3; do adb shell input swipe 500 1600 500 1600 700; sleep 1; done   # three held hiccups
shot 3-played

# Back must pause: the game stays in front and the picture stands still. The tap first, in case he has fallen
# (after a fall there is nothing to pause, and back leaves the app).
adb shell input tap 500 1600; sleep 0.8
adb shell input keyevent KEYCODE_BACK; sleep 1.5
in_front || fail "Back closed the game instead of pausing it"
shot 4-back; sleep 2; shot 5-back-later
cmp -s emulator/4-back.png emulator/5-back-later.png || fail "The picture still moves after back, so it did not pause"

adb logcat -d > emulator/log.txt
adb shell pidof "$app" || fail "The game is not running any more"
if grep -E "net::ERR_|FATAL EXCEPTION|Uncaught" emulator/log.txt; then fail "See emulator/log.txt"; fi
