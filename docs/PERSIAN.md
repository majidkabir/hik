# Hik in Persian

Written for itself, not translated. Texts: third column in `src/content/strings.ts` and `src/content/wishes.ts`. To change one, change it there; `tests/app.test.ts` checks that nothing is missing, and the letters, digits and half spaces.

## Choices

| What | Persian | Why |
|---|---|---|
| Name, and the sound | **هیک** | Read backwards it is **کیه**: "who is it?", what one says when somebody rings. So a hiccup that slips out (KIH) says کیه, and the house says it too |
| Preben | **هوشنگ‌خان** (on the box: هوشنگ) | The kind neighbour of that age, and one good word to stretch. He sends his regards and puts the tea on |
| "m too far" | **{n} متر زیادی** | Short, and works at the end: ۰ متر زیادی |
| "cm from the door" | **{n} سانت تا در** | As people say it |
| Traffic cone | **کله‌قندی** | What people call it, and also the word for a pointed hat |
| Sandwich, liver pâté | **لقمه**, **کتلت** | "برات لقمه گرفتم" is the whole house in three words. The drawing (something brown with a green sprig, in a tin) passes for cutlets |
| Kerb | **جدول** | Also a crossword |
| Lid | **در** | Also a door, and he has been looking for one all evening |
| Stretched words | سطل، چراغ، جدول، رخت، هوشنگ | One short word each |
| BOO | پخ | |

**Voices.** Hik: short, spoken, sorry (ببخشید دیر شد). The house: spoken but tidy, a patient spouse (بی‌زحمت پادری رو پس بیار). The artist: notes to himself (پیاده‌رو یادم نره). The jogger has the only exclamation mark. The privacy page alone is in written Persian, because it is a promise.

**Spelling.** رو، تو، یه، هم as spoken; می‌ and ها with a half space; کوچه‌ی and not کوچهٔ, so that the drawn letters need no marks. Digits in a text are Persian; `translate()` turns the numbers it fills in.

**Left out on purpose.** یاالله for the bicycles (right joke, but he walks on what is written there); می‌کنن for digging and a line ending in "به من داد" (both can be read as something else).

## The five I am proudest of

1. بالاخره در رو پیدا کردم. مال سطل بود. (fell over a bin)
2. رفتم تو جدول. خونه‌مون توش نبود. (tripped over a kerb: a crossword has خونه too)
3. دو بار زنگ زدی. تا گفتم کیه، رفته بودی. (the house, after the high door)
4. امشب از راست به چپ می‌ره. مثل آدم. (the evening he walks the other way)
5. هیچی نمی‌خواد. خودت بیا. (the last thing on her list)

Also only in Persian: پلاک ۸ هم هنوز نرسیده خونه. That is the evening of the other Hik, upside down on the far side: his ۷ hangs upside down and reads ۸.

## The five I am unsure about

| Now | Doubt | Instead |
|---|---|---|
| {n} متر زیادی | Too short to be understood the first time? | {n} متر رد کردی / {n} متر اون‌ورتر |
| رسیدن بخیر. ("There you are.") | Warm, but the most important line in the game. Perhaps simpler | اومدی. / بالاخره اومدی. |
| هوشنگ‌خان | A matter of taste | جناب سرهنگ / آقا منوچهر |
| یه لحظه، بریم (Pause, Carry on) | Playful where one looks for a button | مکث، ادامه |
| لای ملافه‌ی مردم گیر کردم. فکر بد نکن. | A little cheeky, as in English | لای ملافه‌ی مردم گیر کردم. هنوز خیسه. |

## Words inside the drawings

They live in `SAYS` in `src/art/persian.ts`: هیک, کیه, the snoring. Three wishes for them:

- The street sign ("Hickvej"): کوچه هیچ. Then it is spelt wrong, as in the other languages, and it is Nothing Street. کوچهٔ هیک is spelt right, so the joke is gone. If there is an ezafe anywhere, ه‌ی as in the texts.
- The baby laughs هه rather than ها.
- The ۷ on the house on the far side must stay upside down, or ۸ is not there.

## Review

24 December 2026. Every line read as Persian first and as a translation second; every line looked at at 18 px and all but a few at 24 and 44 px. The screens on 390x844 and 360x640 in a browser, not on a phone.

**Decided**
- **سانت** stays. Nobody says سانتی‌متر to a door.
- **متر زیادی** stays. "Two metres too many" is what زیادی means, and the line under it (تا خونه ۶۸ متر مونده بود) explains it the first time.
- **رسیدن بخیر** stays, and is now the best answer in the game: it is what one says to somebody back from a long journey, and it comes right after his ببخشید دیر شد. "بالاخره اومدی" would be a complaint. Written بخیر in one word, as in صبح بخیر!; before, the two were spelt differently.
- **یه لحظه / بریم** stay. The button itself is a picture, so nobody has to find the word.

**Lines changed**

| Key | Was | Is | Why |
|---|---|---|---|
| `fall.bikes.1` | فقط دستم خورد به یه دوچرخه. | به یه دوچرخه خوردم. بقیه خودشون افتادن. | The joke was missing: six fell |
| `wish.near` | لازم نیست این‌قدر بپری. ۱۰ سانت بالاتر بسه. | این‌قدر بالا نپر. با ۱۰ سانت هم رد می‌شی. | Higher than what? |
| `miss.overRoof` | همونی که چراغش روشن بود. | من همونم که چراغش روشن بود. | Who had the light on was open |
| `miss.houseHasIt` | قاب‌ها همه کجه. | قاب‌ها همه کج شدن. | Grammar, and it happened to them |
| `fall.cone.2` | به یه کله‌قندی … | به کله‌قندی … | برداشت stands alone on its line |
| `fall.words` | باورم نشد. | فقط باورم نشد. | Rhythm |
| `wish.loud` | بدونم کجایی. | که بدونم کجایی. | So that |
| `wish.wave` | فک‌وفامیل کلاه | فک‌وفامیل کلاهت | As in `wish.postcard` |
| `shoved` | من اون‌ور وایمیسم. | می‌رم اون‌ور وایمیسم. | It has to walk there first |

Also دو تا and آدم‌بزرگه in the listing, and one sentence on the privacy page.

**Letters changed**
- Dots of neighbours no longer run together (پیدا, پایین, بیدار, نتونستم): they make room, and the second pair goes a step further out. On the canvas in `apart()`, in the font with letters of its own.
- رو is one word again: و stands closer to ر. The space after ا and after a number is a little wider (تا لقمه, ۲۱۲ متر).
- The word that is a bin: the pen was so fat that the س was a block. Thinner; the same for چراغ.
- The support pages have their Persian headings in his hand.

**Looked at and right:** the red x as the second dot under هیک; stops, numbers and units in order; the ۷ on the far side hangs and reads ۸; the mirrored evening; nothing cut off on 360x640; چراغ on its narrow sign reads from the top down.

| Language | Humour | Lettering | Layout |
|---|---|---|---|
| 9 | 9 | 8.5 | 9 |

Lettering is not a 9 because فقط still has three dots in one row, as in much handwriting, and چراغ on its side takes a second look.

**Only the owner can answer**
1. هوشنگ‌خان: is there a real neighbour, uncle or family name that would be funnier at home?
2. فکر بد نکن (in somebody's sheets): fine for his mother to read?
3. هنوز ۹ نشده: the bins go out at nine in Tehran. Does he want a joke that Iranians abroad may have forgotten?
4. کله‌قندی for the cone: does he say that, or مخروط?
5. ۲۱۲ متر زیادی: did he understand it on his first fall, without thinking?

## The LOST poster (version 1.1)

`src/content/lost.fa.ts`. Here the house says من, not ما: one patient person who has kept the tea warm. Most of it exists only in Persian.

- **اگه پیداش کردین:** is what the owner laughed at, so it is there wherever the line can still be read; the few that are too long get **پیداش کردین؟**, which is the same as in a conversation (`redLine()` in `src/app/lost.ts`).
- Built on what people really say: گفت سر کوچه‌م. نگفت کدوم کوچه / گفت تو راهم. راست هم می‌گفت / تعارف کردم، نموند / گفتن خودمونیه / رفته شیر بخره. تا الان ماست شده.
- Not {n} متر زیادی in every line: that is the score in the game, and somebody who gets this in WhatsApp has never seen it. {n} متر اون‌ورتر, {n} متر خونه رو رد کرده, or no number.
- Two meanings: یکی بهش گفت صبح بخیر. بهش برخورد (he ran into her, and took offence). از ۴۳۴ متر اون‌ورتر سر در آورد (a door that somebody drew). سر مردم کلاه نمی‌ذاره. سر خودش می‌ذاره. ۴ تا (hats; and he cheats nobody). یه زنگ بزنین (beside six bicycles).
- Left out on purpose: بکنین for digging, and a poster that breaks off at زنـ.
- Taken out: خود گاو زودتر می‌رسید and بار اولش نیست. Both can be read as something about the friend.

## Showing off (version 1.2)

`src/content/record.ts`. The button is **پز بده**, the dare **تو بیشتر جلو بزن، ببینم.** ("let me see you"), and the back of the flag **باشه.** The number goes before «متر از خونه‌ی خودش جلو زده», so the lines are what somebody at home says next.

- Only in Persian: تعارف کردیم بیاد تو. گفت مزاحم نمی‌شم / گفت سر کوچه‌م. ته کوچه بود / در هنوز بازه. سوز میاد / این دیگه پیاده‌روی نیست. اسباب‌کشیه / این همه راه رفته، یه سوغاتی هم نگرفته.
- خونه‌ش پلاک ۷ بود, with the figure: پلاکش هفته can be read as a week.
- Unsure: پز بده on a button (or یه پُزی بده), and کد پستیش هم عوض شده. No Iranian but the owner has read them.

## Dots that hang low (1.2.2)

Majid read the button as «یز بده». The word was right, but the torn edge of the button cut off the third dot of پ. Every piece of paper with Persian on it needs about half a letter of room below the line; look at پ, چ and ی in a picture of the real button, not only in the text.

The caption used to be «متر از در خونه‌ش رد شده». Majid stumbled over it: it can also mean that he went in through the door. «از خونه‌ش دور شده» is clear but loses the joke, that he was on his way home and overshot. **جلو زده** keeps both: he has overtaken his own house.

## Words (version 1.3)

After the third strict review (26 December 2026). Every Persian line was read once more for a second meaning, for written words in a spoken mouth, and for one word in two spellings. Where an older section above names a line that is changed here, this section is the one that holds.

**The sheet is an آگهی, never an اعلامیه.** On a wall, with a name and a picture, اعلامیه is a death notice. آگهی is what one puts up (آگهی زدن, as in دیوار): «آگهی گم‌شده», «آخرین بار رو همین آگهی دیده شده», «این آگهی رو یواش نوشتم», «این آگهی چهار ثانیه طول کشید», «یه آگهی نو زدم». The word still stands in the shop texts, the privacy page and the iPhone permission text (`store/listing.fa.md`, `store/site/privacy.html`, `docs/PRIVACY.md`, `ios/.../fa.lproj/InfoPlist.strings`); they were not this writer's to change.

**Nothing on the poster may sound like a death.** The name on it is a real friend. «دیگه نیست» became «خوابش پرید»; «آخرین حرفش:» became «آخرین خبرش:» (the last we heard, not last words).

**Under the score.** «{n} متر زیادی» stays. The line under it was «تا خونه {n} متر مونده بود», and the two contradicted each other: too far, and not there yet? Now **«خونه {n} متر دیگه باز می‌رسید»**: the house arrives again, as a bus does (اتوبوس پنج دقیقه دیگه می‌رسه). باز and not دوباره, because with دوباره and a number of three figures it no longer fits on one row. If the owner stumbles: «{n} متر دیگه باز می‌رسید خونه».

**Spelling, decided**
- **وایسادن.** The stem is one word and has no ت: وایسا، وایسم، وایسه، وایسین، وایساده (not وایستاده). When می comes into it, the half space goes before می: **وای‌میسم، وای‌میسن**. Joined, it is a row of five teeth that nobody can read in this hand.
- **خانوم**, as it is said: خانوم اردکه, اون خانومه.
- **از رو** with what follows, and **از روم / از رومون** with a person. Not از روی.
- **هوشنگ‌خان never takes the short «ه» of "is".** «هوشنگ‌خانه» reads as a house, like کتاب‌خانه. Turn the sentence round: «هوشنگ‌خان اونه که ریش داره», «این یکی صاحب داره. هوشنگ‌خان.»
- **دست زدن** is to clap and to touch. For clapping, always with براش.
- **در** at the start of a sentence, before a noun, reads as "in": «در سطل بود» is "he was in the bin". The lid joke stays where مال سطل carries it.

**Lines changed**

| Where | Was | Is | Why |
|---|---|---|---|
| `homeWas` | تا خونه {n} متر مونده بود | خونه {n} متر دیگه باز می‌رسید | See above |
| `bestChain` | رو هوا: {n} تا | پشت هم رو هوا: {n} تا | On the fridge nobody knew what was in the air. In the street «{n} تا رو هوا» stays: he has just done it |
| `missedCount`, `missedCountOne` | {n} بار تا دم در | {n} بار تا دم در اومده | A verb, like «{n} بار رسیده خونه» beside it |
| `makePoster` | اعلامیه‌ی گم‌شده | آگهی گم‌شده | |
| `shoved` | وایمیسم | وای‌میسم | |
| `curedEnd` | نه. نیومد. | نه. بند نیومد. | Alone it said "no, he did not come" |
| `miss.overRoof` | از روی من رد شدی. | از روم رد شدی. | As it is said |
| `fall.bikes.2` | باید در می‌زدم | باید زنگ می‌زدم | Bicycles have a bell. It also means: should have rung first |
| `nearly.duckling` | خانم اردکه | خانوم اردکه | |
| `wish.two` | دو تا لقمه پشت هم. دور سرت نچرخونشون. | ۳۰ سانت، دو بار پشت هم. لقمه رو دور سرت نچرخون. | It did not say what to do. The saying is kept, in the form people know |
| `wish.alone` | یه بار ولش کن. خودش بلده. | ۲۰ متر بدون اون انگشته بیا. خودت بلدی. | On a list with هوشنگ‌خان, ولش کن was about him; and it sat beside «هیچی، ولش کن». Now she talks to him, as everywhere on the list, about that finger |
| record, 1000 | کی وایستاده شمرده؟ | کی وایساده شمرده؟ | |
| record, 50 to 149 | گفت سر کوچه‌م. ته کوچه بود. | گفت تو ترافیکم. پیاده بود. | Told twice. The poster keeps «نگفت کدوم کوچه» |
| record, 101 to 149 | وایمیسن | وای‌میسن | |
| record, 150 to 299 | گفت یه دوری می‌زنم. هنوز داره می‌زنه. | کوچه‌ی خودمون تموم شد. رفت تو کوچه‌ی مردم. | Told twice; the poster keeps «زد». کوچه‌ی خودمون is the name of the first place |
| record, 150 to 299 | از اونم رد شد. | از بغل اونم رد شد. | "Went through it too", the kind the owner caught |
| record, 436 to 999 | وایستاده | وایساده | |
| record, four digits | خودشون هم خسته شدن. | رقم‌ها هم پادرد گرفتن. | Who? And the digits in the picture have feet |
| poster, share | همین اعلامیه | همین آگهی | |
| poster, shopping | به راهش ادامه داد | راهش رو کشید رفت | Written Persian |
| poster, said | آخرین حرفش: | آخرین خبرش: | Last words |
| poster, bin | بالاخره یه در پیدا کرد. / مال سطل بود. | به یه سطل تکیه داد. / سطل چرخ داشت. | Told twice; his own excuse keeps the door. It answers «اونی که چرخ نداره مال ماست» |
| poster, lamp | کمک نشد. | کمکی نکرد. | Not Persian |
| poster, hammock | دیگه نیست. | خوابش پرید. | "He is no more" |
| poster, ducklings | اردک‌ها جاخالی دادن. | جوجه‌ها هنوز دارن تعریف می‌کنن. | Told twice; «جاخالی دادن. خانوادگی این‌کاره‌ن.» is his |
| poster, jogger | کسی هم دنبالش نبود. | منتظرن افسر بیاد کروکی بکشه. | Told twice; his excuse keeps it. And in this street everything is drawn |
| poster, bed | این مال هوشنگ‌خانه. | این یکی صاحب داره. هوشنگ‌خان. | خانه |
| poster, friend | اون که ریش داره هوشنگ‌خانه. | هوشنگ‌خان اونه که ریش داره. | خانه |
| poster, record | باید دست بزنم یا نه | باید براش دست بزنم یا نه | Clap, not touch |
| poster, the house is out | خونه نیست. | خونه سر جاش نیست. | After «خودش خونه‌ست» it said he was not at home |
| poster, hush; hurry; second night | اعلامیه | آگهی | |
| poster, horse | روش خط خورده بود، … / روش به ما بود | خط خورده بود، … / روش به ما بود | Two different روش running. The second is the joke |

**Looked at and left.** «{n} تا رو هوا» in the street. «شام گرم بود که رد شد» (nobody reads the dinner as failing). «سکسکه‌ش رو داد به من و رفت» (it has its object). من and ما on one poster: that is how a household talks. «اون هم» beside «اونم»: both are said.

**Unsure, for the owner**
1. «خونه {n} متر دیگه باز می‌رسید»: clear the first time?
2. «منتظرن افسر بیاد کروکی بکشه»: does somebody who has been away for years still laugh at کروکی?
3. «۲۰ متر بدون اون انگشته بیا»: is «اون انگشته» his own thumb to him at once?
4. «آخرین خبرش:» or simply «گفت خونه رو دارم می‌بینم.»
5. «گفت تو ترافیکم. پیاده بود.»

**Still to do, not words.** «یه لحظه» is also what a screen reader calls the pause button; it should say «مکث», and that needs a key of its own in `src/app/screens.ts`.

## What round 3 taught (1.3)

- **The walking ۲ was a Y.** Two strokes of the same height that meet halfway down are a ۷ on a stick, and «۲۲۷» read «۷۷۷» on the button he sends. A ۲ is a tall upright stem with a short, shallow hook that ends below the top of the stem (`crew.ts`; `tests/persian.test.ts` lays it on ۷, ۳ and ۴). Look at a new figure at 40 px beside its neighbours, in every mood.
- **A line under Persian goes under its tails.** An underline 6 px down runs through ی, ص and ر and reads as crossed out, and the browser breaks it into dashes round them: `text-underline-offset: .52em; text-decoration-skip-ink: none` (the chosen language, Privacy).
- **Bold lines and headings need a line and a half.** «یه لحظه» gets `padding-bottom: .2em` so that half a letter of paper lies under its dots, and never two lines: 50 px on a short or narrow phone, 60 px otherwise. The privacy text has `line-height: 1.62`.
- **On the poster a Persian line is written smaller and further apart** (15.6 at a pitch of 20 for three lines, 17 for the red one), and begins 2.5 lower, so that hats do not reach the dashed line under the name and tails do not reach the next line. Fat letters in a row need air too: the Danish SAVNET gets `spread: 3` and staggers less, or N and E are one blob.
- **The newcomer comes from the right.** The unit «متر» stands at the left of the number; a new tens figure that runs in from the left runs through it and stands on the wrong side of it for a moment. He runs in from the right edge and jumps over the others (`crew-walk.ts`).
- **After a fall the score stands on the pavement, not on the kerb**, with room under the line for the tails of «زیادی» (`crewSpot(…, fell, words)`): on a phone without a home bar they ran into the torn edge.

## Chalk of his own (1.3)

Where he sat down last time, and the best of this sitting. Keys `lastLine`, `sittingLine` and `last…` / `sitting…` in `strings.ts`.

- Beside the outline: **اینجا نشسته بودی**, in the same tense as the record line (تا اینجا اومده بودی).
- After a fall: **۹ متر عقب‌تر از دفعه‌ی قبل** and **۳ متر جلوتر از دفعه‌ی قبل**. Behind and ahead, as جلو زده in the record picture. Not رد شدی: Majid has stumbled over رد شدن before, it can also be read as going in through it.
- In his own outline to the metre: **همون‌جای دفعه‌ی قبل**.
- The line of the sitting: **رکورد این نشست**, as in تو یه نشست, and it sits beside نشسته بودی. Level with it: **پابه‌پای رکورد این نشست**, which is a walking word.

**Unsure:** این نشست. It is exact (since the game was opened), and a little like a meeting. رکورد این سری is more spoken and can be read as this one go. رکورد امروز is what one would say, and is not true for whoever opens the game twice in a day. No Iranian has read these eight lines.


**«این دور», not «این نشست».** The line for the best walk since the app was opened is «رکورد این دور»: نشست is a meeting with minutes, دور is a round of a game.

## Tonight's street

`src/content/sleepers.ts`. کوچه‌ی امشب، این هفته، تا حالا. No Iranian has read any of it.

- **Names** are a thing and how it is, joined by nothing: عموی یه نفر با یه لنگه کفش. The second half always begins with a preposition or is an adverb, so there is no ezafe between them that would have to be written.
- **Left out on purpose:** در پشتی (at the beginning of a line it reads as "in"), زیر پتو (with somebody's aunt), کلاه عوضی, شست پا, یه دسته (a mourning procession), بربری without نون, دم رفتن (about to die), کوتوله.
- الکی is the word for made-up, for the name and for the number: یه اسم الکی, یه شماره‌ی الکی.
- Passing somebody is از … جلو زدی, never رد شدی.
- **Unsure:** نفر ۴۶ شدی for a place; دوقلوی سوم and ماه زاپاس as names; آینده‌ش روشنه for the last one at the gate.
