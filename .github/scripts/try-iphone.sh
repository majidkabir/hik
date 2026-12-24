#!/usr/bin/env bash
# Starts Hik on a simulated iPhone and takes a picture every few seconds. He hiccups by himself, so a picture that never
# changes means that the game stands still. Nothing here can touch the screen; that was tried on the Android emulator.
set -eu
id=com.majidkabir.hik; mkdir -p iphone
app=$(find build/Build/Products -name App.app -maxdepth 3 | head -1)
phone=$(xcrun simctl list devices available -j | python3 -c '
import json, re, sys
found = json.load(sys.stdin)["devices"]
all = [(r, d) for r, ds in found.items() if ".iOS-" in r for d in ds if d["name"].startswith("iPhone")]
plain = [x for x in all if re.search(r"\.iOS-[\d-]+$", x[0])] or all # there are also odd ones, like iOS-iPhone19-...
all = sorted(plain, key=lambda x: ([int(n) for n in re.findall(r"\d+", x[0].split(".iOS-")[1])], "Pro" in x[1]["name"]))
print({r: len(ds) for r, ds in found.items()}, file=sys.stderr)
print(all[-1][1]["udid"]); print(all[-1][0], all[-1][1]["name"], file=sys.stderr)')
xcrun simctl boot "$phone"; xcrun simctl bootstatus "$phone" -b >/dev/null
xcrun simctl install "$phone" "$app"
run() { # name, language
  pid=$(xcrun simctl launch "$phone" "$id" -AppleLanguages "($2)" -AppleLocale "$3" | awk '{print $2}'); echo "$1 pid $pid"
  for i in 1 2 3 4 5 6; do sleep 3; xcrun simctl io "$phone" screenshot "iphone/$1-$i.png" >/dev/null 2>&1; done
  ps -p "$pid" >/dev/null || { echo "::error::$1: the game is not running any more"; failed=1; }
  a=$(shasum "iphone/$1-2.png" | cut -d' ' -f1); b=$(shasum "iphone/$1-3.png" | cut -d' ' -f1)
  [ "$a" != "$b" ] || { echo "::error::$1: the picture stands still"; failed=1; }
  [ "$(stat -f %z "iphone/$1-2.png")" -gt 150000 ] || { echo "::error::$1: the screen is empty"; failed=1; }
  xcrun simctl terminate "$phone" "$id"; sleep 1
}
failed=
run en en en_GB; run da da da_DK; run fa fa fa_IR
for f in iphone/*.png; do sips -Z 1200 "$f" >/dev/null; done
crashes=$(find ~/Library/Logs/DiagnosticReports -name 'App*.ips' 2>/dev/null | wc -l | tr -d ' '); [ "$crashes" = 0 ] || { echo "::error::$crashes crash reports"; failed=1; }
[ -z "$failed" ]
