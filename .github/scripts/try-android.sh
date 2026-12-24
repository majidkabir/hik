#!/usr/bin/env bash
# Installs the APK, starts it, plays for about a minute, and checks that it draws, that it never leaves the screen
# or restarts by itself, and that the back button pauses it. The machine is slow, so it waits instead of guessing.
set -eu
app=com.majidkabir.hik
mkdir -p emulator
fail() { echo "::error::$1"; shot 9-failed || true; adb logcat -d > emulator/log.txt; exit 1; }
shot() { adb exec-out screencap -p > "emulator/$1.png"; }
in_front() { adb shell dumpsys activity activities | grep -E "(top|m)ResumedActivity" | grep -q "$app"; }
pid() { adb shell pidof "$app" || true; }
# A page that has not loaded is one flat colour and packs down to almost nothing.
drawn() { [ "$(stat -c %s "emulator/$1.png")" -gt 150000 ]; }
# How much of the picture changed, in percent. In a pause only small things move.
changed() { python3 - "emulator/$1.png" "emulator/$2.png" <<'P'
import sys
from PIL import Image, ImageChops
a, b = (Image.open(f).convert('RGB').resize((270, 600)) for f in sys.argv[1:3])
d = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v > 24 else 0)
print(round(100 * d.histogram()[255] / (270 * 600)))
P
}

python3 -c 'import PIL' 2>/dev/null || pip install -q --break-system-packages pillow
adb shell settings put secure immersive_mode_confirmations confirmed # Android's own first-time note
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
for _ in $(seq 30); do # until the phone has finished starting
  load=$(adb shell cat /proc/loadavg | cut -d. -f1); [ "$load" -lt 4 ] && break; sleep 5
done
echo "load ${load:-?}"
adb logcat -c
adb shell am start -W -n "$app/.MainActivity"
for i in $(seq 30); do shot 1-start; drawn 1-start && break; sleep 2; done
drawn 1-start || fail "The screen is still empty after a minute"
echo "drawn after about $((i * 2)) s"
started=$(pid)

for i in $(seq 25); do # held hiccups, short and long
  adb shell input swipe 500 1600 500 1600 $((200 + i % 5 * 250)); sleep 1
  in_front || fail "The game left the screen while it was played (hiccup $i)"
  [ $((i % 8)) = 0 ] && shot "2-played-$i"
done

paused=
for _ in 1 2 3 4; do # after a fall there is nothing to pause, and back leaves the game. Then once more
  adb shell input tap 500 1600; sleep 1.2
  adb shell input keyevent KEYCODE_BACK; sleep 2
  if in_front; then shot 3-back; sleep 2; shot 4-back-later; moved=$(changed 3-back 4-back-later); echo "moved $moved%"
    [ "$moved" -lt 8 ] && { paused=yes; break; }
  else adb shell am start -W -n "$app/.MainActivity"; sleep 3; fi
done
[ -n "$paused" ] || fail "Back did not pause the game"

adb logcat -d > emulator/log.txt
[ "$(pid)" = "$started" ] || fail "The game stopped or started again by itself"
if grep -E "net::ERR_|FATAL EXCEPTION|Uncaught|Renderer process.*crash" emulator/log.txt; then fail "See emulator/log.txt"; fi
