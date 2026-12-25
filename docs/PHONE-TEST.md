# Phone test: 15 minutes

Hik plays by himself while you read some numbers. You need your Mac, an iPhone (the older the better) and, if you can, a mid-range Android phone. Run both at the same time.

## Before you start

1. Mac, in Terminal (needs Node 24):
   ```sh
   git clone https://github.com/majidkabir/hik.git ~/hik-test
   cd ~/hik-test && npm ci && npm run build && npx vite preview --host
   ```
   It prints a **Network** address, such as `http://192.168.1.20:4173/`. Leave Terminal open. If the Mac asks about incoming connections: **Allow**.
2. Phones: same Wi-Fi as the Mac, charger out, battery over 50 %, Low Power Mode off.
3. The screen must stay on. iPhone: Settings → Display & Brightness → Auto-Lock → **Never**. Android: Settings → Display → Screen timeout → the longest.

## The test

| Minute | Do |
|---|---|
| 0 | iPhone: Safari. Android: Chrome. Open the address with `?bot=1&fps=1` behind it: `http://192.168.1.20:4173/?bot=1&fps=1`. Tap once for the sound. If Hik ends up sitting down, tap again. |
| 2 | Take a **screenshot**. Write down the battery %. |
| 2 to 12 | Leave it running. Look now and then, most of all when the street changes colour: does it stop or jerk? |
| 12 | **Screenshot**. Battery %. Feel the back: cool, warm or hot? |
| 12 to 14 | iPhone: Settings → Battery → **Low Power Mode on**. Both phones: open the address with only `?fps=1` and play yourself. Fall three times. **Screenshot**. Is the drawing blurred? Does he hiccup the moment you let go? |
| 14 | Low Power Mode off, Auto-Lock back. In Terminal: Ctrl + C. |

## Did it pass?

Top left on each screenshot is a line like `gap 16.7 / 17.4 / 33.1`.

| Number | Minutes 2 and 12 | iPhone in Low Power Mode |
|---|---|---|
| First | at most 23 | at most 34 |
| Second | at most 1.5 × the first | at most 1.5 × the first |
| Third | at most 50 | does not matter |

It passes if all of these are right, you saw no stops, the phone is not hot, and nothing is blurred. Stops of almost half a second or more are not in the numbers, so trust your eyes.

## Send back

The screenshots, and for each phone: the model, battery % at 2 and 12 minutes, cool/warm/hot, where it stopped or jerked, blurred or not, and whether the hiccup comes at once.

On the iPhone this tests Safari, which draws the same way as the app. Once Hik is in TestFlight, play it there for five minutes too.

## The LOST poster (version 1.1), five minutes, once on an iPhone and once on Android

1. Fall. A small poster comes up on the left. Tap anywhere else: a new walk begins, as before.
2. Fall again, tap the poster, tap the name. The keyboard comes; the name stays above it, a red caret blinks, and every letter is written on the poster as you type. The first letter takes the place of the last name. Try a Persian name on an English poster, and an emoji.
3. **Send it**: the share sheet, with the picture. Send it to yourself in WhatsApp and in Messages. Is the text with the link there too? (Some apps take only the picture.)
4. Close the share sheet without sending: nothing happens, and nothing is lost.
5. iPhone: **Save Image** in the share sheet. It asks once, in the language of the phone, and does not crash.
6. After the keyboard has gone the street is as big as before.
