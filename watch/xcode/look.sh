#!/bin/bash
# Starts the watch app in the simulator, lets the test player walk, and keeps pictures in watch-look/.
set -e; mkdir -p watch-look; xcrun simctl list runtimes | grep -i watch || { echo "::error::no watch simulator on this machine"; exit 1; }
RUNTIME=$(xcrun simctl list runtimes -j | python3 -c "import json,sys; print([r['identifier'] for r in json.load(sys.stdin)['runtimes'] if r['platform']=='watchOS' and r['isAvailable']][-1])")
xcrun simctl list devicetypes | grep -i watch | tail -12
for TYPE in "Apple Watch Series 11 (42mm)" "Apple Watch SE 3 (44mm)" "Apple Watch Series 10 (42mm)" "Apple Watch SE (44mm) (2nd generation)"; do ID=$(xcrun simctl create look "$TYPE" "$RUNTIME" 2>/dev/null) && break; done
echo "$TYPE $ID"; xcrun simctl boot "$ID"; xcrun simctl bootstatus "$ID" -b >/dev/null; APP=$(find build/Build/Products -name HikWatch.app -maxdepth 2 | head -1); xcrun simctl install "$ID" "$APP"
[ "$1" = taps ] && { echo "$ID" > watch-id; exit 0; }
for D in 0 620 2500; do
  xcrun simctl terminate "$ID" com.majidkabir.hik.watchkitapp 2>/dev/null || true
  SIMCTL_CHILD_HIK_BOT=1 SIMCTL_CHILD_HIK_DIST=$D xcrun simctl launch --stdout="$PWD/watch-look/log-$D.txt" --stderr="$PWD/watch-look/err-$D.txt" "$ID" com.majidkabir.hik.watchkitapp
  sleep 14; xcrun simctl io "$ID" screenshot "watch-look/$D-a.png"; sleep 5; xcrun simctl io "$ID" screenshot "watch-look/$D-b.png"
done
# He falls, twice: the sign and the small button have to be there, also with what was kept from the time before.
for N in 1 2; do
  xcrun simctl terminate "$ID" com.majidkabir.hik.watchkitapp 2>/dev/null || true
  SIMCTL_CHILD_HIK_BOT=1 SIMCTL_CHILD_HIK_SAYS=tired xcrun simctl launch --stdout="$PWD/watch-look/log-fall$N.txt" --stderr="$PWD/watch-look/err-fall$N.txt" "$ID" com.majidkabir.hik.watchkitapp
  sleep 22; xcrun simctl io "$ID" screenshot "watch-look/fall-$N.png"
done
for P in gate street settings settings-fa; do L=en; [ $P = settings-fa ] && L=fa; # the two pages of tonight's street. Nobody says "That's me", so nothing but the public list is asked for
  xcrun simctl terminate "$ID" com.majidkabir.hik.watchkitapp 2>/dev/null || true
  SIMCTL_CHILD_HIK_SAYS=${P%-fa} xcrun simctl launch "$ID" com.majidkabir.hik.watchkitapp -language $L; sleep 9; xcrun simctl io "$ID" screenshot "watch-look/page-$P.png"
done
xcrun simctl terminate "$ID" com.majidkabir.hik.watchkitapp 2>/dev/null || true
echo "$ID" > watch-id
cat watch-look/log-*.txt watch-look/err-*.txt | tail -30
