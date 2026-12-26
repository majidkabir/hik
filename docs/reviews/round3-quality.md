# Round 3, quality: the stranger, the three readers, the engineer

26 December 2026, on version 1.2.3 (`a5ab5e1`). Headless Chromium through playwright, 390 x 844 at 3x, touch. About 400 pictures looked at, 60 of them enlarged. No phone, no thumb, no ear. Nothing in the repo was changed; scripts, pictures and numbers are in `/tmp/rev-qa`. `npm test` was not run by me.

The machine was shared: load 1.5 to 4.9 on 2 cores. Where that matters I give the quiet run.

## Scores

| # | Aspect | Score | Evidence |
|---|---|---|---|
| 1 | First minute of a stranger | **7** | First picture after 0.2 s, he misses his own house at 3.5 s, the thumb is drawn at 10 s, and an untouched phone plays the door jokes for ever. But the reward for falling can be thrown away by his own thumb in 0.5 s, the x and o are never explained, and after the first door no help comes back. |
| 2 | The second visit | **5.5** | The same title and the same scripted miss for eight seconds, always "100 cm from the door"; only the house's note is new. His record, her list and his poster are not shown until he has fallen once. |
| 3 | English words | **8.5** | One dry voice from the first excuse to the last poster; about 600 lines and I would cut none. Faults are small: two sentences on the fall page that contradict each other, three statistics nobody can read, two Danish turns of phrase. |
| 4 | Danish words | **8.5** | Real idiom, not English in Danish clothes ("Han skulle bare lige.", "Er 'lige på trapperne'. Hvilke trapper?"). Four lines read wrong the first time ("Hvis navn?", "Anden har været her", "Vi drikker den sort nu", "Vi går i møde"). |
| 5 | Persian words | **7.5** | The writing is an 8.5 (taarof, ماست, صف; my lint found no wrong half space, digit or letter in 600 lines). The lettering pulls it down: the walking ۲ reads as ۷ on the button he shares, and four more places where letters and lines collide. Plus «اعلامیه», «دیگه نیست», «خونه نیست». |
| 6 | Speed on a slow phone | **6** | At full speed: 59.5 pictures a second, 2.2 ms of script each. Four times slower: 10.5 to 12.5 ms of script, 8 to 14 % of pictures over 16.7 ms, and the first 2.5 s are one long stutter. The sharpness it learns is forgotten at every launch. What a phone's graphics chip does with it, nobody here knows. |
| 7 | Robustness | **9** | 12 hostile or old saves, 4 ways of refusing sound, 22 times away and back, 8 screen sizes: no error, no lost record, no stuck finger or sound. Three cosmetic leftovers. |
| 8 | Accessibility | **6** | Every button has a name and is at least 44 px, the fall is read aloud, the space bar is a finger, calm follows the system, ink on paper is 9.8:1 or better. But nothing helps a hand that cannot hold precisely, pages are not closed off from what is behind them, and the way back scrolls out of reach on the fridge. |
| 9 | Settings and control | **6.5** | Sound, music, vibration, calm, three languages, all at once and all kept. Missing: an easier hand, a way to see the thumb lesson again, starting afresh. Music says "On" while sound is off. |
| 10 | Overall trust | **8** | No console error in any run, one hand in every page, saves that cannot be broken, no request to anywhere but its own folder (19 of 19). It feels finished to an English or Danish reader on a recent phone. Less so in Persian at button size, and unknown on a slow phone. |

## The three things most likely to make a stranger delete it on the first day

**1. A clumsy hand gets help once, and then never again.** The thumb is only drawn until he has passed the first door (`teach()` in `src/core/first.ts:33` returns unless `run.first`), there is no easier setting, and holding for the right length is the only thing one can do. My thumb touched at random, so it proves little, but it is what a child or a bus ride looks like: in 40 s it fell three times running over a bin in English (save: `street.falls = bin x 3`) and its second and third walks lasted 27 m and 12 m. `story-2.md` already says a quarter of the clumsy player's later walks end within 10 s, the brief asks for 30 to 120, and the owner says "some parts are very hard".

**2. On a slow phone the first walk of every visit is the worst one.** Drawing starts at the sharpest setting (x 2.5, a canvas of 975 x 2110) and is only judged between two walks (`quality.ts`, `judge()` from `between()`); the result is not saved. On a 60 Hz screen it can never fall back to every second picture (`SLOWEST = 23`, `quality.ts:32`), so the only remedy arrives after the first fall, and is gone at the next launch. Measured four times slower: 3.0 to 3.3 s of long tasks in the first 2.6 s, worst 0.46 to 0.48 s; then 8 to 14 % of pictures need more script than 16.7 ms. Nobody has run `PHONE-TEST.md` on an old phone (`qa-2.md`, "Not done").

**3. His own thumb throws the punch line away.** A touch in the first half second of a fall is remembered and starts the next walk at 0.5 s (`game.ts:87` and `:102`, `FALL.lock`, `tuning.ts:166`). That is the touch of somebody who tried to jump a moment too late, which is how most falls happen. In the Persian film the only fall of the first minute is in no picture at all (one a second); in the English film the first fall is in one picture. The excuse is the best writing in the game and the reason to fall gladly.

## A. The first minute

Three films with an empty save (`/tmp/rev-qa/first/<locale>/sheet-*.png`), 40 pictures untouched, 41 clumsy, 24 of the second visit. The films ran on the dev server; the times of the first picture are from the built game.

| Question | Answer |
|---|---|
| Until something moves | First picture after 0.19 to 0.22 s (0.62 to 0.65 s four times slower), and he is already walking in it. Before it: plain cream, no mark. At 2.5 s a red "133 cm" counts down beside him. |
| Until he knows what to do | 10.0 s: a thumb, a dotted line, an arrow up, before the first bin; again at 12, 15.5 and 16.5 to 19 s. Before that nothing asks him to touch; if he does, the cheeks answer at once. "Hold longer, fly higher" is in the dotted line only, and in no word outside the screen reader's label. |
| Until the first laugh | 3.5 s: his own hiccup throws him over his own house, which watches him go. 4.5 s for a reader: "You went over me. I was the one with the light on." Inside the brief's five seconds in all three languages. |
| Somebody who cannot read | Gets: a pink man with a cone walks, a house with a face is missed, a thumb makes him jump, numbers on legs grow, a red ring and an arrow show what felled him. Does not get: why he jumps by himself, what the x and the o are, anything the house says, "too far", her list, "Show off". |
| If he does nothing | It plays itself, and well: every 20 s he misses the house in a new way, things say "Sorry. I'll stand over there." and step aside, the thumb is shown each time, the number climbs to about 50 and begins again. Filmed for 92 s; it never ends, never falls, and saves nothing but the first miss. |
| Frozen? | No such moment in the pictures. Two to watch on a phone: the cream page before the first picture, and a fall that is left alone for more than six seconds (the code halves the pictures and only his z's move; not filmed beyond 6 s). The word "Again" with a thumb comes once in a lifetime, after the first fall. |

**The second visit** (`sheet-c*.png`, and `idle/old-sheet.png` with 12 walks behind him). The first eight seconds are the first visit again: title, own hiccup, over the house, "100 cm from the door", in every language and every time. New are the note from the house (the next of twelve) and, once he has four walks behind him, the line of the evening at about 8 s ("Somebody put the bins out early.") with its colours. Nothing says that it knows him: no record, no list, no poster, until the first fall, which then shows all three at once.

Two more things from the pictures:

- The page after a fall grows to seven things by the third fall (excuse, how far home was, the number, her list of three, "Show off" with the record, the LOST poster, fridge and gear), and the biggest of them, 176 x 112 px, is for sending. It lets touches through at first, which is right. But a stranger is asked to show off 27 m.
- "27 m too far" stands over "Home was 33 m away". Both are true and together they read as a mistake until one knows that the house comes round again. See the word faults.

## B. Words

Read: `strings.ts`, `wishes.ts`, `record.ts`, `lost.en.ts`, `lost.da.ts`, `lost.fa.ts`, the words in `src/art/persian.ts`, and all of them on the pages where they stand (fall, pause, settings, privacy, fridge, poster, record) in three languages.

### Persian: the next ten, worst first

| # | Place | What is wrong | Better |
|---|---|---|---|
| 1 | `src/art/crew.ts:65` (figure ۲ of the walking number) | It is a Y with two equal arms. On the button after a fall and on the record picture «۲۲۷» reads «۷۷۷» and «۲۱۲» reads «۷۱۷»; only the legs tell them apart (`misc/fa-boast-all.png`, `digits/all.png`). In the text font ۲ is right. This is the number he sends to his friends. | Keep the stem as the tallest stroke and make the second stroke a short hook to the right that ends above half height, about `10,62 21,45 33,50 37,63`. Check ۲ beside ۷ at 40 px. |
| 2 | `strings.ts:41`, `lost.fa.ts:5`, `:248`, `:262`, `:273` | «اعلامیه» on a wall, with a name and a picture, is a death notice; «اعلامیه‌ی نو زدم» about a friend is darker than meant. The owner will know at once whether I am right. | «آگهی»: «آگهی گم‌شده»، «آخرین بار رو همین آگهی دیده شده»، «این آگهی رو یواش نوشتم»، «آگهی نو زدم» |
| 3 | `lost.fa.ts:233` | «خودش خونه‌ست. دم در وایساده. / خونه نیست.» The second line reads "he is not at home", straight after "he is at home". | «خودش خونه‌ست. دم در وایساده. / خونه سر جاش نیست.» |
| 4 | `lost.fa.ts:88` | «هوشنگ‌خان خواب بود. دیگه نیست.» reads "he is no more". | «هوشنگ‌خان خواب بود. دیگه خواب نیست.» |
| 5 | `lost.fa.ts:80` | «کمک نشد.» is not Persian. | «کمکی نشد.» |
| 6 | `strings.ts:65`, `record.ts:130`, `:143`, `:157`, `lost.fa.ts:102`, `:233` | One verb in four spellings: وایمیسم، وایمیسن، وایستاده، وایساده. `PERSIAN.md` asks for می‌ with a half space. | «وای‌میسم»، «وای‌میسن»، and «وایساده» everywhere |
| 7 | `lost.fa.ts:22` | «خریدها رو داد و به راهش ادامه داد.» The second half is written Persian in a spoken mouth. | «خریدها رو داد و راهش رو کشید رفت.» |
| 8 | `record.ts:146` | «خونه اومد جلوش. از اونم رد شد.» A cousin of the sentence the owner caught: it can be "went through it too". | «خونه اومد جلوش. از بغل اونم رد شد.» |
| 9 | `strings.ts:99` | «نه. نیومد.» comes seconds after «بند اومد.» has gone, and alone it says "no, he did not come". | «نه. بند نیومد.» |
| 10 | `record.ts:171`, `lost.fa.ts:268` | «چهار رقمی شد. خودشون هم خسته شدن.»: who? And two different «روش» in two lines running («روش خط خورده بود» / «روش به ما بود»). | «چهار رقمی شد. رقم‌ها هم خسته شدن.» and «صورتش به ما بود و دور می‌شد.» |

Persian lettering and layout, all seen enlarged:

- `src/art/ui.css:132`: `[dir='rtl'] .carry-on h1 { font-size: 60px }` beats the rules for small phones in lines 73 and 99. At 320 x 568 «یه لحظه» breaks into two lines and «یه» is cut by the top of the screen (top of the heading at −31 px, `misc/fa-pause-320.png`).
- The same heading at 360 to 430: the two dots of ی end 6 to 10 px above the pink button and the two boxes already overlap by 1 to 3 px. It reads «یه» today. Half a letter of room, as `PERSIAN.md` asks, is not there.
- `ui.css:47` and `:60`: underlines 6 px under the line run through the letters. Under the chosen «فارسی» the red line is two loose dashes; «حریم خصوصی» looks struck out (`tourhd/fa-IR-390/crop-settings.png`).
- The poster: the dashed line under the name runs through the tops of the first line of text whenever there are three lines and the red one (`tourhd/fa-IR-390/lost-lines.png`); lines one and two touch.
- A new tens figure walks in from the left and stands for a second on the wrong side: «۱ … متر ۰» (`first/fa-IR/a14.jpg`). It should come from the right.
- `strings.ts:21`: «یه لحظه» is also the name a screen reader gives the pause button. For the label: «مکث».

Smaller: «خانم اردکه» (`strings.ts:179`) but «خانومه» (`wishes.ts:53`); «از روی من» (`strings.ts:112`) but «از رو» everywhere else, and «از روم رد شدی» is what one says; «{n} بار تا دم در» (`strings.ts:16`) has no verb beside «{n} بار رسیده خونه»; the bicycles (`strings.ts:136`) would rather hear «باید زنگ می‌زدم» than «باید در می‌زدم». Told twice: «گفت سر کوچه‌م…» (`record.ts:138`, `lost.fa.ts:24`), «گفت یه دوری می‌زنم…» (`record.ts:145`, `lost.fa.ts:31`), «کسی هم دنبالش نبود» (`strings.ts:149`, `lost.fa.ts:113`), «در رو پیدا کرد. مال سطل بود» (`strings.ts:129`, `lost.fa.ts:74`). The house says من in one line and ما in the next on the same poster (`lost.fa.ts:119` to `:123`); that is how a household talks, leave it.

### English

| # | Place | What is wrong | Better |
|---|---|---|---|
| 1 | `strings.ts:8` with `:13` | "27 m too far" over "Home was 33 m away": too far, and not there yet? The same in Danish and Persian. | "Home was coming round again in 33 m." / "Huset kom forbi igen om {n} m." / «{n} متر دیگه خونه دوباره می‌رسید.» |
| 2 | `strings.ts:136` | "The bicycles say I should have coughed." Nobody coughs at a bicycle; the bell is right there. Danish the same. | "The bicycles say I should have rung." |
| 3 | `strings.ts:74` | "The hat has a birthday." is Danish. | "It's the hat's birthday." |
| 4 | `wishes.ts:74`, `strings.ts:15`, `:14` | "Home: 1" and "Without the pavement: 4" on the fridge, "3 without the pavement" in the street: statistics without a noun. | "Got home once" / "Got home {n} times"; "Lids in a row: {n}"; "{n} lids, no pavement" |
| 5 | `wishes.ts:66` | "Leave him alone for once. He can do it himself." On a list that names Preben twice, "him" is Preben. It means: do not touch. All three languages. | "Thumb off for a while. He can walk by himself." |
| 6 | `strings.ts:91` | "You woke 3." Three what? Danish the same; Persian has it right. | "You woke {n} of them." |
| 7 | `wishes.ts:58` | "Two sandwiches in a row. Don't waste them." does not say what to do. | "30 cm, twice running. I've made two." |
| 8 | `record.ts:56` | "Four digits. They have never been this far from home." Who are they? | "Four digits. None of them has been this far from home." |
| 9 | `strings.ts:131`, `:179`, `lost.en.ts:184`, `:207` | "wanted a word" four times. | Keep the lamp post and the duck; the birds "have a complaint", the ducks "have questions" (as in Danish) |
| 10 | `strings.ts:168`, `lost.en.ts:108` | "They ducked." twice. | Keep the first |

### Danish

| # | Place | What is wrong | Better |
|---|---|---|---|
| 1 | `strings.ts:40` | "Hvis navn?" reads "if name?" before it reads "whose name?". | "Hvem er væk?" |
| 2 | `strings.ts:179` | "Anden har været her." At the start of a sentence: the other one. | "Andemor har været her. Hun vil gerne tale med dig." |
| 3 | `lost.da.ts:12` | "Skulle hente mælk. Vi drikker den sort nu.": "den" is the milk. | "Vi drikker kaffen sort nu." |
| 4 | `lost.da.ts:279` | "begynd at gå. Vi går i møde." lacks its object. | "Vi går jer i møde." |
| 5 | `strings.ts:136` | "…at jeg skulle have hostet." See English 2. | "…at jeg skulle have ringet med klokken." |
| 6 | `wishes.ts:74`, `strings.ts:15` | "Hjemme: 1", "Uden at røre fortovet: 4". | "Kommet hjem: {n} gange"; "Låg i træk: {n}" |
| 7 | `strings.ts:91` | "Du vækkede 3." | "Du vækkede {n} af dem." |
| 8 | `lost.da.ts:99` | "vejkegle" here, "kegle" in six other places. | "kegle" |
| 9 | `lost.da.ts:86` | "Gik ind i nogens vasketøj." | "Gik ind i naboens vasketøj." |
| 10 | `record.ts:74`, `lost.da.ts:24` | "skulle bare lige" twice; it is the best Danish joke there is, and should be said once. | Keep the record; the poster already has "Ville bare lige se på vejarbejdet." |

Also `wishes.ts:66` "Lad ham nu være." (Preben again) and `strings.ts:13` (English 1).

### Ten lines per language that nobody may touch

**English.** "You went over me. I was the one with the light on." · "We have met. I'm your house." · "The pavement isn't finished. I am." · "I am roadworks now." · "Someone is out running. On purpose." · "I can read. I just didn't believe it." · "Longer than the Titanic. Same steering." · "One shoe, one sock, no plan." · "Came into contact with exercise. / It was over quickly." · "40 degrees. Do not spin."

**Danish.** "Jeg faldt i snak med en skraldespand." · "Jeg kom til at vække Preben. Jeg skulle hilse." · "Der er en, der er ude at løbe. Helt frivilligt." · "Der var ikke noget fortov der. Jeg nænnede ikke at sige det." · "Skraldet skal jo ud." · "Han skulle bare lige." · "Døren står stadig åben. Det trækker." · "Er 'lige på trapperne'. Hvilke trapper?" · "Nogen sagde godmorgen. / Det var der ikke stemning for." · "Derude hedder rundstykker noget andet."

**Persian.** «بالاخره در رو پیدا کردم. مال سطل بود.» · «دو بار زنگ زدی. تا گفتم کیه، رفته بودی.» · «به کله‌قندی سکسکه تعارف کردم. برداشت.» · «کلاهم فامیلش رو دید. خداحافظی‌شون طول کشید.» · «یکی اینجا رو مرتب کرده. هیچی پیدا نمی‌شه.» · «هیچی نمی‌خواد. خودت بیا.» · «رفته شیر بخره. تا الان ماست شده.» · «تعارف کردیم بیاد تو. گفت مزاحم نمی‌شم.» · «رفته تو صف اردک‌ها. / نمی‌دونه صف چیه. وایساده.» · «گفتیم بپیچ راست. پرسید راست کی؟»

## C. Under the bonnet

**Size.** `npm run build` in a copy: 1,188,390 bytes in 46 files (limit 3 MB). The start asks for 14 files, 266 kB; Persian one more, 271 kB.

**Start, three cold starts each, quiet machine.**

| | first picture | can take a touch | a touch right after the first picture is heard after | long tasks in the first 2.6 s |
|---|---|---|---|---|
| English, full speed | 0.19 to 0.20 s | 0.12 s | 0.16 to 0.20 s | 0.17 to 0.29 s |
| English, 4 x slower | 0.62 to 0.65 s | 0.29 to 0.30 s | 0.46 to 0.54 s | 3.3 s, worst 0.48 s |
| Persian, full speed | 0.19 to 0.22 s | 0.12 to 0.14 s | 0.15 to 0.17 s | 0.15 to 0.26 s |
| Persian, 4 x slower | 0.63 to 0.65 s | 0.31 to 0.33 s | 0.46 to 0.52 s | 3.0 to 3.2 s, worst 0.47 s |

The hold is measured from the time of the touch itself (`loop.advance(at)`), so a late picture does not shorten it. That is right and must stay.

**Pictures while the bot walks from 390 m** (`?bot=1&dist=390&seed=5`). Headless Chromium paints the canvas without a graphics chip, so the time between pictures here says nothing about a phone. The script time does.

| CPU | sharpness | script per picture: middle / 95 % / worst | over 16.7 ms | over 33.4 ms | pictures a second here |
|---|---|---|---|---|---|
| full | x 2 | 2.2 / 3.9 / 9.7 ms | 0 % | 0 % | 59.5 (0.8 % of gaps over 20 ms, worst 33 ms) |
| 4 x slower | x 2 | 10.5 / 19.6 / 44.9 ms | 8.2 % | 1.1 % | 12.7 |
| 4 x slower | x 2.5 | 12.5 / 21.2 / 45.4 ms | 13.6 % | 1.3 % | 7.7 |
| 4 x slower, busy machine | x 2.5 | 17.9 / 43.8 / 84.4 ms | 54 % | 12 % | 6.5 |

The game's own counter gives 365 ms for its worst picture four times slower (78 to 100 ms at full speed): the first one.

**Memory, ten minutes of the bot** (the frame clock run three times as fast, 200 s).

| Minute of play | JS heap | pictures kept | renderer in all | canvases made so far |
|---|---|---|---|---|
| 0.5 | 5.6 MB | 75, 54 MB | 255 MB | 139 |
| 3 | 8.2 MB | 98, 54 MB | 286 MB | 1048 |
| 6 | 8.4 MB | 97, 71 MB | 322 MB | 2077 |
| 10 | 9.3 MB | 104, 54 MB | 311 MB | 3929 |

Flat. About 390 canvases are made every minute and thrown away; `pen.ts:245` sets their size to 0 first, which is what an iPhone needs. 6,867 sound nodes made, 24 to 45 listeners, no error. A save after one clumsy minute is 3.3 to 6.1 kB, most of it the pictures of two posters; four posters at most.

**Away and back.** Tab hidden while walking: pause page, sound stopped. Shown again: still paused until a touch, and that touch already holds. Hidden with the finger down: paused, nothing stuck. Hidden after a fall: no pause page, sound stops and returns. Twenty times in two seconds: paused, no error.

**Turned.** The apps are fixed upright (iPhone only, `Info.plist`; `AndroidManifest.xml:34`). On the web a phone on its side gets a strip 219 px wide in the middle; the game can be played, but in the settings the heading and the switches are cut off. 280 to 1024 px wide: right.

**Calm asked for by the system.** The switch shows "On" and can be turned off. No error.

**Sound refused.** No `AudioContext`, one that throws, one whose `resume()` is refused, one that the system has closed: the game plays, the switches work, no error and no unanswered promise. A closed one is not replaced, so it stays silent until the next launch. When sound is refused the settings still say "On".

**Saves.** Cut off, `null`, version 99, every field of the wrong kind, the 1.0 and 1.1 saves from the tests, posters with nonsense in them, numbers with 16 figures, everything already done, a Persian name, storage that throws, storage that is not there: all open, play, fall and show the fridge. Old records are kept (212 stays 212). A name `<img onerror=…>` is written as letters. One blemish: `missed: 1e308` is believed and shown as "Missed home 1e+308 times" (`saves.ts:48`).

**Accessibility.**

- Names: the street is one button with the instruction as its name; every picture button has a name; switches say on or off; the record and the poster are read out in full; the fall is announced with excuse, number and list.
- Not closed off: while the fridge or the settings are open, the street and the buttons behind stay in the reader's list and in the tab order (`screens.ts`, `draw()`; no `inert`).
- Contrast: ink on every pavement sampled 11:1 to 15:1; the red measurement and the red x and o on lilac 3.4:1, which passes only because they are big.
- Touch sizes: nothing under 44 x 44 px.
- The fridge is 5,576 px long with a full save and its back arrow scrolls away with the page (`ui.css:30`); an iPhone has no other way back.
- A hand that cannot hold precisely: the space bar and a switch work as the finger, things step aside in the first walk, a thing that felled him twice running moves (`KINDER`). There is no setting that makes the hold easier.

## The next level, by gain for the player over work

| # | Change | What the player notices | How | How a program checks it | Size |
|---|---|---|---|---|---|
| 1 | The excuse outlives the thumb | He reads why he fell, also when he was already pressing. | A touch in the first 0.5 s no longer arms the restart (`game.ts:87`), or the excuse rides along as a slip for the first two seconds of the next walk (`ending.ts`, `ground.ts`). | `session.test.ts`: press 0.1 s after a fall; the excuse is in `view.texts` for at least 1.2 s. | half a day |
| 2 | The thumb comes back for what beat him twice | After two falls over the same thing he is shown where to press, once. | `first.ts:33`: also when `progress.memory.falls.n >= KINDER.twice` and the next thing is that one. | Core test: two falls by `bin`, then `view.thumb` is set before the first bin and gone after it. | half a day |
| 3 | Remember how sharp this phone can draw | The first walk of a visit is as smooth as the last one was. | Keep `level` in the save (`quality.ts`, `stage.ts`, `saves.ts`); judge at every door too; start one step down when `hardwareConcurrency <= 4`. | Unit test with slow frame times; `perf2.py` at 4 x: under 5 % of pictures over 16.7 ms in the first walk of a second launch. | a day |
| 4 | Persian at button size, and the thirty word faults | ۲۲۷ reads ۲۲۷; nothing cut, struck out or said twice. | `crew.ts:65`, `ui.css:47`, `:60`, `:132`, the poster's line; the tables above. | Draw ۲ and ۷ at 40 px and require less than 60 % overlap; `persian.test.ts`: heading at most 50 px under 700 px height; a picture test of the pause page at 320, 360 and 390. | a day |
| 5 | Pages that close properly | Back is always under the thumb; a screen reader stays on the page. | `position: sticky` for `.page > header`; `inert` on canvas and top bar while a page is open (`screens.ts`); music greyed while sound is off. | playwright: scroll 2000 px, header top is 0; tab order holds no button outside `.page`. | half a day |
| 6 | An easier hand | Somebody who keeps falling is offered "Easy thumb" once, and can turn it on himself. | New switch (`saves.ts`, `screens.ts`, three words); in `tuning.ts` and `step.ts` a wider landing and one free stumble a walk; records marked. | `fun-check` with the clumsy player: middle walk at least 30 s, waits under 25 %; fairness test unchanged with the switch off. | three days |
| 7 | The second visit knows him | Within three seconds something of his own: the flag at his record, her list at the door, last night's poster on the post. | `launch()` in `game.ts`, `art/index.ts`; from the third launch the scripted miss is shortened. | Core test: a launch with `best > 0` has a text of his record in the first 3 s. | two days |
| 8 | The fall page takes turns | One thing to read at a time; "Again" until he has done it five times. | `ending.ts:61` (thumb), `main.ts` `boast()` only for a new record or from the fridge, the list only when it has changed. | Count the boxes in the view of a fall: at most four. | two days |

## Plain bugs met

| # | What | Place |
|---|---|---|
| 1 | A touch within 0.5 s of a fall starts the next walk before the excuse can be read | `src/core/game.ts:87`, `:102`; `tuning.ts:166` |
| 2 | Persian ۲ of the walking number reads as ۷ | `src/art/crew.ts:65` |
| 3 | Persian pause heading at 320 x 568: two lines, the first cut by the top of the screen | `src/art/ui.css:132` against `:73`, `:99` |
| 4 | Underlines through Persian letters (chosen language, privacy) | `src/art/ui.css:47`, `:60` |
| 5 | Persian poster: dashed line through the first line of text | `src/art/poster.ts`, `src/app/lost.ts` |
| 6 | Fridge: the back arrow scrolls away (5,576 px) | `src/art/ui.css:30` |
| 7 | Open pages do not close off what is behind them for screen reader and keyboard | `src/app/screens.ts`, `draw()` |
| 8 | Sound off, music still "On"; sound refused by the system, still "On" | `src/app/screens.ts`, `settings()` |
| 9 | The sharpness learnt is lost at every launch | `src/app/quality.ts:26`, `stage.ts` |
| 10 | `1e308` in a save is shown as "1e+308 times" | `src/app/saves.ts:48` |
| 11 | Web, phone on its side: settings cut off at 219 px | `src/app/stage.ts`, `fit()` |
| 12 | A closed sound context is never replaced | `src/audio/index.ts:404` |
| 13 | Persian: a new tens figure enters from the wrong side | `src/art/crew.ts`, walk-in |

## Leave exactly as it is

- The first four seconds: the name on the pavement, his own hiccup over his own house, the house's answer.
- What an untouched phone does. It is the best advertisement the game has.
- Holds timed from the touch, one finger at a time, the space bar as a finger.
- The reader of saves that trusts nothing, and the way old saves keep their record.
- Away and back: a pause, and the touch that ends it already holds.
- "Show off" letting touches through until it can be read.
- The three voices, each written for itself, and the thirty lines above.
- The poster and the record picture choosing their lines from what really happened.
- The checks for half spaces, digits and missing words: my own lint found nothing in 600 Persian lines.
- Canvases freed by hand, and no request to anywhere.

## What only a phone or an ear can settle

Whether x 2.5 holds 60 pictures a second on a four-year-old Android; whether the first two seconds stutter there; what a muted iPhone sounds like (nothing, and the game does not say so); whether the lock of half a second after a fall feels like a lost joke or like speed. `PHONE-TEST.md` answers the first two in fifteen minutes.
