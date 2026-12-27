# Words for the hundred further things

`src/content/further.en.ts`, `further.da.ts`, `further.fa.ts`: one `FURTHER` each, keyed by the ids of the hundred things (500 m and beyond). `tests/further-words.test.ts` holds them to what stands here. The older words are in `strings.ts`; their rules (STORY section 11, PERSIAN.md) hold here too.

## What a thing has

| Field | Who says it | Rule |
|---|---|---|
| `name` | the pavement, the fridge | One to three words, no full stop, at most 24 letters |
| `excuses` | Hik, after "Sorry I'm late." | Exactly three, first person, at most 60 letters. He blames the thing, or is polite to it. He never says he fell |
| `note` | the house or the artist | One dry line about the thing, at most 60 letters. About him it says "he"; only at `house` does the house say "I" |
| `seen` | the artist, on the pavement | Only the 15 landmarks and nights, at most 40 letters. Says what is there, as the "Tonight" lines do |

Some things never end a walk (snail, scarecrow, parrot, football, red carpet, mattress, photographer) and others only change his hiccups (yawn, owl, shopping bags, gum, cold corner). Their three lines are written so that they work both alone and after "Sorry I'm late.", because he may fall over something else while they last.

## Choices to keep

- **Three passes, not three columns.** Each language was written by itself. Where the idea is in the thing, the three agree (the garage: somebody is sitting on the remote). Where a language has a saying, the saying is the joke and the others have something else. Do not translate these across.
- **A saying taken at its word** is the best line a thing can have. Danish: pyt (the puddle), stå på slangen, bide i græsset, hatten i postkassen, gå planken ud, på spanden, på gyngende grund, elefant i en glasbutik, broen var oppe, tak for sidst, flyttet hjemmefra. Persian: از چاله به چاه, پشت سرم آب ریختن, کلاه‌برداری, به در گفتم دیوار بشنوه, اومدم ثواب کنم کباب شدم, صبر اومد, تاب نیاورد, ساز مخالف, طبل بزرگ زیر پای چپ, باد آورده را باد می‌برد, ماه‌پیشونی, خونه‌به‌دوش, رفته خونه‌ی باباش.
- **Nobody explains.** If a line needs its second half to be understood, cut the second half.
- **Callbacks, not repeats.** The marathon answers the jogger ("on purpose", «کسی هم دنبالشون نبود»), the torch looks for the cat of thing 1, number 9 owns the flower bed and gets the leaves, the parcel is for number 7 and nobody was in. A line that only says an old joke again is taken out.
- **Only the jogger has an exclamation mark.** The parrot has it because it has her word, in quotation marks ("Morning!", "Godmorgen!"; Persian has no quotation marks in the drawn hand, so صبح بخیر! stands bare).
- **Nothing about drink, drunk or sober.** The torch asks him to "walk normally", never to look sober. Words left out for their second meaning: English nightcap and tight; Danish fuld, stiv, en lille en, en fjer på (the feather has lånte fjer instead), dåser in her bags (they hold kartofler), graven for the trench; Persian عرق, شنگول, کریستال and شیشه for the shop (it is a بلورفروشی with لیوان), علف (چمن), گل (باغچه, لاله).
- **The baby, the children and the animals are safe in every line.** When he fails by them it is he who sits down: the duckling "stayed on", the scooters "went round me", the baby only looked. No idiom in which an animal is hit, shot or eaten (so no "skyde papegøjen", no Mortens gås).
- **The shoe.** STORY says the missing shoe is never mentioned. The squeaky shoe and the spring shoes are called shoes and nothing is counted. One Danish line winks at it (hoppeborg: "Det havde jeg halvt gjort"); if the owner minds, that is the line to take out.

## Persian

All of PERSIAN.md, and:

- **در** never begins a name or a sentence before a noun: it reads as "in". The gate is «دری که نمی‌شنوه», the revolving door «دری که می‌چرخه», the garage door a «کرکره‌ی پارکینگ», and the neighbour's note begins «خونه‌ش» and not «در خونه‌ش».
- Bare verbs that can be read another way are given their object or changed: نگاهی بهم **انداخت**, not کرد; همراهی کردم, not منم کردم; با کله **انداختم**; the artist «نقاشی می‌کنه», because «می‌کشه» is also smoking; «از پشت سرم», never «از پشت» alone; nothing is said of what the hose does but that it moved.
- «رد شدن» only with از بغل, از بالای, از زیر: the owner has stumbled over it before.
- «فوت» for the leaf blower was left out (it is also dying); he is «قاطی برگ‌ها».
- Two sentences at most, no quotation marks, Persian digits (ساعت ۹, پلاک ۷, سال ۷۳). In notes he is «این» or «همین», as somebody at home would point at him.
- Preben is هوشنگ‌خان; he «اومد بدرقه‌م», because that is what a neighbour of his age does.

## Unsure, for the owner

- Danish «Tænk på syv skaldede mænd» (the neighbour's cure): an old household cure for hiccups; does a Dane of today know it at once?
- Persian «فالوورهام زیاد شده بودن» (followers): modern Tehran, and the only loan word of its kind in the game.
- Persian «هلی‌شات» for the drone, «اسکوتر» for the scooters, «دمنده‌ی برگ» for the leaf blower: said that way, or is there a better word at home?
- Persian «طبل بزرگ زیر پای چپ»: everybody who has marched knows it. Does everybody else?
- English "Like the police, but wet" (puddle) and "It was mostly tins" (her bags): British; fine for an American?
- The names are untested in the drawings: 24 letters is a guess at what a fridge magnet holds.
