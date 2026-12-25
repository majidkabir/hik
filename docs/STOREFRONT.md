# The shop window: App Store pictures for 1.2

The user: "everything that can help to get more download. It should come to search results, screenshots and pictures should be eye catching! Use very innovative ways for screenshots!"

## Hard rules (Apple)
- Every store picture must suit **age 4+**, whatever the app's own rating. So **no mug, no beer, no foam, nobody drunk**, anywhere: not in his hand, not on a poster, not cut off at an edge. He is a clumsy one with the hiccups. His hand is empty, waves, or holds the key or the milk.
- No web address, no price, no award, no other shop, no "download now". The high score picture has our address on it: leave it off.
- Screenshots show the game in use: real street, real characters, drawn by the game's own code (src/art), with the metres walking where it fits. The big letters belong to the game: his hiccups stand in the street as letters.
- No phone frames, no gradient, no marketing font. The caption is in the artist's own hand (lettering.ts).

## 1. The gallery: ten portrait screenshots, 1320 x 2868, one long street
Phones up to iOS 26 show the first three side by side in the search results, about 115 px wide each, with a gap between them.

**1, 2, 3 = H, I, K.** One gigantic letter in each, so that the search result reads HIK like a billboard, and one single event runs through all three from left to right, across the gaps: in H he holds it in (cheeks full, about to burst, squeezed into or behind the letter); in I it gets out (HIC, he is shot through the letter, the dot of the I flies off or is his head); in K he hits, hangs on or has broken the letter, and the house looks up from below, at the wrong side of him. Each picture must also be good alone. Each caption starts with its own giant letter: **H**old it in. **I**t gets out. **K**eep missing home. The caption is short and big, readable at 115 px wide.

**4 to 10 = the walk goes on**, and the gaps between the pictures are part of the joke. Things reach over from one to the next, so that the edge of the next one always makes you want to swipe.
- 4 Endless runner. The numbers run too: a big number of the crew walks over the gap into 5, the last figure late.
- 5 One thumb. No brakes: a near miss (on his stomach over the barrier, or the waltz with the jogger).
- 6 and 7 Do not wake Preben / No wifi. No ads. No noise, please: one hammock hangs across the gap, Preben's head in one, his feet and Hik's face in the other.
- 8 Send your score. Most lost wins: the crew as a huge record, Hik and them. A flag.
- 9 LOST. Last seen in picture 3: the poster fills the picture, nailed crooked; the picture on it is him in picture 3.
- 10 Nearly home. Back to picture 1: the house at last, he sails past the door and out of the right edge; an arrow, and at the right edge something that is the left edge of picture 1. Endless.

Improve on this where you have something funnier; keep HIK and the captions. Captions in ten languages: store/captions/gallery.json (they are keywords too: Apple reads the words in screenshots). Street writing in the pictures other than captions: none, or a language-free sign.

## 2. The search result on iOS 27: a video, 3:2, 2880 x 1920, 30 fps, 15 s, silent, seamless loop
Shown INSTEAD of the screenshots, small (about 360 pt wide), autoplay, muted. **The search result has the hiccups.** H I K stand in the street as huge letters, he is behind or on them, holds it in, cheeks grow, the letters bulge; HIC; the letters jump, one falls over, he goes out at the top of the frame and comes in again at the bottom or on the other side; the house walks through, looking for him, just after he has gone. The letters get up again as if nothing had happened. The loop closes without a jump. Good poster frame (HIK readable, him in it). Safe area of a still at 3840 x 2560: x 836 to 3004, y 765 to 1795: he and the letters' middle stay in it. No quick cuts.

## 3. The header on the product page on iOS 27: a video, 21:9, 3840 x 1646, 30 fps, 15 s, seamless loop
Safe area x 1097 to 2743, y 493 to 1154. The endless street; he and the house keep missing each other, in at one side and out at the other; calm, wide, one joke at a time. Quiet or no sound.
Also one still for each (search 3840 x 2560 JPG or PNG, header 3840 x 1646 PNG, no alpha) as a spare.

## 4. The app preview, 886 x 1920, 15 to 28 s
The game itself, version 1.2: the metres, a near miss, the high score. No mug. It goes on the special pages (custom product pages), not on the main one: there it would push the K out of the search result.

## Judge
At 115 px wide in a row of other people's games on a white and on a black background: does the eye stop? Does a stranger laugh, and know it is a game you hold and let go? Is there anything that looks like any other listing?

## 5. The words
`store/locales.json`; `node tools/words-check.mjs` checks limits, double search words and what must not be in them. In the other languages the first three captions are the same joke, not the same words: he holds his breath, not long enough, just past. The searches we expect to be found for (a guess, not a measurement):

| | |
|---|---|
| en-US, en-GB | endless runner, funny endless runner, no wifi, offline one hand, hiccups |
| en-AU | funny offline, endless runner no wifi, one thumb, silly cartoon, hiccups |
| en-CA | funny offline, endless runner, one hand, persian / farsi, فارسی |
| da | løbespil, sjovt uden wifi, offline, endless runner, hikke |
| de-DE | laufspiel, lustiges ohne wlan, offline ohne internet, endless runner, schluckauf |
| sv | löpspel, roligt utan wifi, utan internet, endless runner, hicka |
| no | løpespill, morsomt uten nett, uten wifi, endless runner, hikke |
| nl-NL | endless runner, grappige zonder wifi, offline, zonder internet, de hik |
| fr-FR | course infinie, drôle sans wifi, hors ligne, sans internet, hoquet |
| es-ES | carrera infinita, gracioso sin wifi, sin conexión, correr y saltar, hipo |
| es-MX | sin internet, carrera infinita, chistoso sin wifi, correr y saltar, hipo |
| it | corsa infinita, divertente senza wifi, senza internet, offline, singhiozzo |
| pt-BR | corrida infinita, sem internet, engraçado offline, sem wifi, soluço |
