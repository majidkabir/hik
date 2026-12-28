// Every word in the game: English, Danish, Persian. English and Danish are the tables of docs/STORY.md section 11; tests/app.test.ts compares them. Persian is written for itself: docs/PERSIAN.md says why it is what it is.
import type { Lang } from '../contract';
import { WISH_TEXT } from './wishes';
import { FURTHER as FAR_EN } from './further.en';
import { FURTHER as FAR_DA } from './further.da';
import { FURTHER as FAR_FA } from './further.fa';

const TEXT = {
  // Screens
  title: ['Hik', 'Hik', 'هیک'],
  score: ['{n} m too far', '{n} m for langt', '{n} متر زیادی'],
  best: ['Best: {n} m too far', 'Rekord: {n} m for langt', 'رکورد: {n} متر زیادی'],
  newBest: ['Further than ever', 'Længere væk end nogensinde', 'از همیشه دورتر'],
  closest: ['Closest: {n} cm', 'Tættest på: {n} cm', 'نزدیک‌ترین: {n} سانت'],
  newClosest: ['Closer than ever', 'Tættere på end nogensinde', 'از همیشه نزدیک‌تر'],
  homeWas: ['Home was due again in {n} m', 'Huset kom forbi igen om {n} m', 'خونه {n} متر دیگه باز می‌رسید'],
  noPavement: ['{n} lids, no pavement', '{n} låg uden at røre fortovet', '{n} تا رو هوا'],
  bestChain: ['Lids in a row: {n}', 'Låg i træk: {n}', 'پشت هم رو هوا: {n} تا'],
  missedCount: ['Missed home {n} times', 'Næsten hjemme {n} gange', '{n} بار تا دم در اومده'],
  missedCountOne: ['Missed home once', 'Næsten hjemme én gang', 'یه بار تا دم در اومده'],
  night: ['Night {n}', 'Nat {n}', 'شب {n}'],
  recordLine: ['You got this far', 'Så langt nåede du', 'تا اینجا اومده بودی'],
  // Chalk from his own walks (version 1.3): beside the outline where the last one ended, beside the line of this sitting, and what is said about the nearer one after a fall
  lastLine: ['You sat here', 'Her sad du sidst', 'اینجا نشسته بودی'],
  sittingLine: ['Best this sitting', 'Omgangens rekord', 'رکورد این دور'],
  lastShort: ['{n} m short of last time', '{n} m kortere end sidst', '{n} متر عقب‌تر از دفعه‌ی قبل'],
  lastPast: ['{n} m past last time', '{n} m længere end sidst', '{n} متر جلوتر از دفعه‌ی قبل'],
  lastSame: ['Same spot as last time', 'Samme sted som sidst', 'همون‌جای دفعه‌ی قبل'],
  sittingShort: ['{n} m short of this sitting\'s best', '{n} m fra omgangens rekord', '{n} متر عقب‌تر از رکورد این دور'],
  sittingPast: ['{n} m past this sitting\'s best', '{n} m forbi omgangens rekord', '{n} متر جلوتر از رکورد این دور'],
  sittingSame: ['Level with this sitting\'s best', 'Lige på omgangens rekord', 'پابه‌پای رکورد این دور'],
  again: ['Again', 'Igen', 'دوباره'],
  pause: ['Pause', 'Pause', 'یه لحظه'],
  resume: ['Carry on', 'Videre', 'بریم'],
  settings: ['Settings', 'Indstillinger', 'تنظیمات'],
  sound: ['Sound', 'Lyd', 'صدا'],
  music: ['Music', 'Musik', 'موسیقی'],
  vibration: ['Vibration', 'Vibration', 'لرزش'],
  calm: ['Calm motion', 'Rolige bevægelser', 'تکون کمتر'],
  language: ['Language', 'Sprog', 'زبان'],
  on: ['On', 'Til', 'روشن'],
  off: ['Off', 'Fra', 'خاموش'],
  privacy: ['Privacy', 'Privatliv', 'حریم خصوصی'],
  privacyText: ['Hik doesn\'t know who you are. Your records stay on this phone, unless you send one, or walk tonight\'s street: that gets your touches, a made-up name and a made-up number.', 'Hik ved ikke, hvem du er. Dine rekorder bliver på telefonen, medmindre du sender en eller går nattens vej: Den får dine tryk på skærmen, et opdigtet navn og et opdigtet nummer.', 'هیک نمی‌دونه کی هستی. رکوردهات توی همین گوشی می‌مونه، مگه این‌که خودت بفرستیش یا بری کوچه‌ی امشب: اونجا فقط لمس‌هات، یه اسم الکی و یه شماره‌ی الکی می‌ره.'],
  back: ['Back', 'Tilbage', 'برگشت'],
  fridge: ['The fridge', 'Køleskabet', 'یخچال'],
  fridgeCount: ['{n} of 46', '{n} af 46', '{n} از ۴۶'],
  fridgeEmpty: ['Nothing yet. Go for a walk.', 'Ikke noget endnu. Gå en tur.', 'هنوز هیچی. برو یه دوری بزن.'],
  lost: ['LOST', 'SAVNET', 'گم شده'],
  send: ['Send it', 'Send den', 'بفرستش'],
  otherWords: ['Another one', 'En anden', 'یه جور دیگه'],
  whoseName: ['Whose name?', 'Hvem er væk?', 'کی گم شده؟'],
  makePoster: ['Make a LOST poster', 'Lav et opslag: SAVNET', 'آگهی گم‌شده'],
  showOff: ['Show off', 'Pral lidt', 'پز بده'],
  bestWord: ['Best', 'Rekord', 'رکورد'],
  recordPicture: ['Your record, to send', 'Din rekord, lige til at sende', 'رکوردت، آماده‌ی فرستادن'],
  savedBoth: ['The picture is saved. The words are copied.', 'Billedet er gemt. Teksten er kopieret.', 'عکس ذخیره شد. متنش هم کپی شد.'],
  savedOnly: ['The picture is saved.', 'Billedet er gemt.', 'عکس ذخیره شد.'],
  flagBack: ['Fine.', 'Nå.', 'باشه.'],
  a11yPlay: ['Touch and hold to hold the hiccup in. Let go to let it out.', 'Hold fingeren på skærmen for at holde hikket inde. Slip, så kommer det ud.', 'انگشتت رو روی صفحه نگه دار تا سکسکه‌ش رو نگه داره. ول کن تا بیاد بیرون.'],

  // Places and things
  place1: ['Our street', 'Vores vej', 'کوچه‌ی خودمون'],
  place2: ['Nearly our street', 'Næsten vores vej', 'کوچه‌ی خودمون، انگار'],
  place3: ['The hat\'s family', 'Hattens familie', 'فک‌وفامیل کلاه'],
  place4: ['The margin', 'Margenen', 'حاشیه'],
  place5: ['Tomorrow', 'I morgen', 'فردا'],
  place5b: ['The day after tomorrow', 'I overmorgen', 'پس‌فردا'],
  wordBin: ['BIN', 'SKRALD', 'سطل'],
  wordLamp: ['LAMP', 'LYGTE', 'چراغ'],
  wordKerb: ['KERB', 'KANT', 'جدول'],
  wordWashing: ['WASHING', 'VASKETØJ', 'رخت'],
  wordHammock: ['PREBEN', 'PREBEN', 'هوشنگ'],
  noteUndrawn: ['remember pavement', 'husk fortov', 'پیاده‌رو یادم نره'],
  noteWho: ['who is this?', 'hvem er det her?', 'این کیه؟'],
  noteList: ['milk, liver pâté, a new red pencil', 'mælk, leverpostej, en ny rød blyant', 'شیر، گوشت چرخ‌کرده، یه مداد قرمز نو'],
  shoved: ['Sorry. I\'ll stand over there.', 'Undskyld. Jeg stiller mig derover.', 'ببخشید. می‌رم اون‌ور وای‌میسم.'],
  owlSays: ['Who?', 'Uhu.', 'هو هو.'], // band I
  greets: ['Evening, Hik.', 'Godaften, Hik.', 'شب بخیر هیک.'], // band I: the neighbours, to the scarecrow
  joggerSays: ['Morning!', 'Godmorgen!', 'صبح بخیر!'],
  doormat: ['WELCOME', 'VELKOMMEN', 'خوش آمدید'],

  // Tonight
  'tonight.bins': ['Somebody put the bins out early.', 'Nogen har sat skraldet ud for tidligt.', 'سطل‌ها رو زود گذاشتن بیرون. هنوز ۹ نشده.'],
  'tonight.dark': ['Power cut. The lamp posts are sorry.', 'Strømmen er gået. Lygtepælene beklager.', 'برق رفته. تیرهای چراغ شرمنده‌ن.'],
  'tonight.family': ['Preben has family staying.', 'Preben har familien på besøg.', 'هوشنگ‌خان مهمون داره. شب هم می‌مونن.'],
  'tonight.ducks': ['The ducks are moving house.', 'Ænderne flytter.', 'اردک‌ها اسباب‌کشی دارن.'],
  'tonight.birthday': ['It\'s the hat\'s birthday.', 'Hatten har fødselsdag.', 'امشب تولد کلاهشه.'],
  'tonight.hush': ['They\'ve only just gone to sleep.', 'De er lige faldet i søvn.', 'تازه خوابشون برده.'],
  'tonight.bed': ['The artist has gone to bed.', 'Tegneren er gået i seng.', 'نقاش رفته بخوابه. بقیه‌ش با خودتون.'],
  'tonight.glasses': ['He has found some glasses. Not his.', 'Han har fundet et par briller. De er ikke hans.', 'یه عینک پیدا کرده. مال خودش نیست.'],
  'tonight.tidy': ['Somebody has tidied up.', 'Nogen har ryddet op.', 'یکی اینجا رو مرتب کرده. هیچی پیدا نمی‌شه.'],
  'tonight.hurry': ['The house is in a hurry.', 'Huset har travlt.', 'امشب خونه عجله داره.'],
  'tonight.morning': ['It\'s morning already. Sorry.', 'Det er allerede morgen. Beklager.', 'صبح شد. ببخشید.'],
  'tonight.laundry': ['Washing day. Everything.', 'Storvask. Det hele.', 'خونه‌تکونیه. همه‌چی رو شستن.'],
  'tonight.glasswater': ['Everybody has put a glass of water out.', 'Alle har stillet et glas vand ud.', 'همه براش آب گذاشتن لب پنجره.'],
  'tonight.digging': ['They are digging. They don\'t know why.', 'De graver. De ved ikke hvorfor.', 'باز کوچه رو کندن. خودشون هم نمی‌دونن چرا.'],
  'tonight.other': ['There is one more out tonight.', 'Der er én til ude i aften.', 'پلاک ۸ هم هنوز نرسیده خونه.'],
  'tonight.snow': ['It has snowed. He has noticed.', 'Det har sneet. Det har han opdaget.', 'برف اومده. خودش هم فهمیده.'],
  'tonight.turned': ['He turned round. Don\'t ask.', 'Han vendte om. Spørg ikke.', 'امشب از راست به چپ می‌ره. مثل آدم.'],
  'tonight.moon': ['The moon came down to have a look.', 'Månen er kommet ned for at kigge.', 'ماه اومده پایین ببینه چه خبره.'],
  'tonight.swapped': ['Tonight the house is walking home.', 'I aften går huset hjem.', 'امشب خونه داره می‌ره خونه.'],
  'tonight.none': ['No hiccups tonight.', 'Ingen hikke i aften.', 'امشب سکسکه نداره.'],
  nextDoor: ['Next door.', 'Inde ved siden af.', 'بغلیه.'],
  woke: ['You woke {n} of them.', 'Du vækkede {n} af dem.', '{n} نفر رو بیدار کردی.'],
  wokeNone: ['Nobody woke up.', 'Ingen vågnede.', 'هیچ‌کس بیدار نشد.'],
  horse: ['It was a horse.', 'Det var en hest.', 'پس اسب بوده.'],

  // Pick-ups
  water: ['A glass of water. Thank you, whoever you are.', 'Et glas vand. Tak, hvem du end er.', 'یه لیوان آب. دستت درد نکنه، هرکی هستی.'],
  wordTake: ['TAKE', 'TAGNING', 'برداشت'], filmQuiet: ['Quiet on set.', 'Ro på settet.', 'سکوت. می‌گیریم.'], // band H, the film shoot: the word on the board, and what she says through her megaphone
  booSheet: ['BOO', 'BØH', 'پخ'],
  cured: ['They\'ve gone.', 'Det gik over.', 'بند اومد.'],
  curedEnd: ['Oh. No.', 'Nå. Nej.', 'نه. بند نیومد.'],
  sandwich: ['The house has made you a sandwich.', 'Huset har smurt en madpakke.', 'خونه برات لقمه گرفته.'],
  sandwichUsed: ['Saved by liver pâté.', 'Reddet af leverpostej.', 'کتلت به دادش رسید.'],

  // At the door
  fromDoor: ['{n} cm from the door', '{n} cm fra døren', '{n} سانت تا در'],
  fromDoorM: ['{n} m from the door', '{n} m fra døren', '{n} متر تا در'],
  fromBed: ['{n} cm from the bed', '{n} cm fra sengen', '{n} سانت تا تخت'],
  fromBird: ['{n} cm from the bird', '{n} cm fra fuglen', '{n} سانت تا پرنده'],
  fromTree: ['{n} cm from the wrong tree', '{n} cm fra det forkerte træ', '{n} سانت تا درخت اشتباهی'],
  slipped: ['It slipped out. That doesn\'t count.', 'Det smuttede. Det tæller ikke.', 'از دستش در رفت. قبول نیست.'],

  // Notes from the house
  'miss.overRoof': ['You went over me. I was the one with the light on.', 'Du røg lige hen over mig. Det var mig med lys i.', 'از روم رد شدی. من همونم که چراغش روشن بود.'],
  'miss.spoon': ['That was a spoon.', 'Det var en ske.', 'اون قاشق بود.'],
  'miss.turnsRound': ['I turned to help. Then I couldn\'t stop.', 'Jeg vendte mig for at hjælpe. Så kunne jeg ikke stoppe.', 'برگشتم کمکت کنم. دیگه نتونستم وایسم.'],
  'miss.doormat': ['I would like the doormat back.', 'Jeg vil gerne have min dørmåtte tilbage.', 'بی‌زحمت پادری رو پس بیار.'],
  'miss.straightThrough': ['You were home. For 0.8 seconds.', 'Du var hjemme. I 0,8 sekunder.', 'خونه بودی. هشت‌دهم ثانیه.'],
  'miss.withThePost': ['You came with the post. And left with it.', 'Du kom med posten. Og gik med den igen.', 'با نامه‌ها اومدی. با نامه‌ها هم رفتی.'],
  'miss.houseHasIt': ['Now I\'ve got them too. All the pictures are crooked.', 'Nu har jeg også fået hikke. Billederne hænger skævt.', 'حالا منم سکسکه دارم. قاب‌ها همه کج شدن.'],
  'miss.otherSide': ['I said stay there. So did you.', 'Jeg sagde: Bliv, hvor du er. Det sagde du også.', 'گفتم همون‌جا وایسا. تو هم گفتی.'],
  'miss.birdBox': ['That was the bird box. They were asleep.', 'Det var fuglekassen. De sov.', 'لونه‌ی پرنده‌ها بود. خواب بودن.'],
  'miss.highDoor': ['You rang twice. I was on my way.', 'Du ringede på to gange. Jeg var på vej.', 'دو بار زنگ زدی. تا گفتم کیه، رفته بودی.'],
  'miss.goodEvening': ['We have met. I\'m your house.', 'Vi har mødt hinanden før. Jeg er dit hus.', 'ما که آشناییم. من خونه‌تم.'],
  'miss.lace': ['Thank you for tying my shoe. To the lamp post.', 'Tak, fordi du bandt mit snørebånd. Til lygtepælen.', 'دستت درد نکنه، بند کفشم رو بستی. به تیر چراغ.'],

  // Excuses from Hik
  sorry: ['Sorry I\'m late.', 'Undskyld, det blev lidt sent.', 'ببخشید دیر شد.'],
  'fall.kerb.1': ['The kerb was higher than we agreed.', 'Kantstenen var højere, end vi havde aftalt.', 'جدول از قرارمون بلندتر بود.'],
  'fall.kerb.2': ['There was a step. There wasn\'t one yesterday.', 'Der var et trin. Det var der ikke i går.', 'رفتم تو جدول. خونه‌مون توش نبود.'],
  'fall.bin.1': ['I got talking to a bin.', 'Jeg faldt i snak med en skraldespand.', 'بالاخره در رو پیدا کردم. مال سطل بود.'],
  'fall.bin.2': ['The bin was there first. It always is.', 'Skraldespanden var der først. Det er den altid.', 'سطل زودتر رسیده بود. مثل همیشه.'],
  'fall.lamp.1': ['A lamp post wanted a word.', 'Der var en lygtepæl, der lige ville tale med mig.', 'یه تیر چراغ کارم داشت.'],
  'fall.lamp.2': ['The lamp post bowed. I should have bowed too.', 'Lygtepælen bukkede. Det skulle jeg også have gjort.', 'تیر چراغ تعظیم کرد. من جوابش رو ندادم.'],
  'fall.washing.1': ['I have found my trousers.', 'Jeg har fundet mine bukser.', 'شلوارم رو پیدا کردم.'],
  'fall.washing.2': ['I am in somebody\'s sheets. Not like that.', 'Jeg ligger i fremmede lagner. Altså dem på tørresnoren.', 'لای ملافه‌ی مردم گیر کردم. فکر بد نکن.'],
  'fall.bikes.1': ['I only touched one bicycle.', 'Jeg rørte kun ved den ene cykel.', 'به یه دوچرخه خوردم. بقیه خودشون افتادن.'],
  'fall.bikes.2': ['The bicycles say I should have rung first.', 'Cyklerne siger, at jeg skulle have ringet først.', 'دوچرخه‌ها می‌گن باید زنگ می‌زدم.'],
  'fall.hammock.1': ['I woke Preben. He sends his love.', 'Jeg kom til at vække Preben. Jeg skulle hilse.', 'هوشنگ‌خان رو بیدار کردم. سلام رسوند.'],
  'fall.hammock.2': ['Preben is up now. It\'s quite cosy.', 'Nu er Preben også oppe. Det er meget hyggeligt.', 'هوشنگ‌خان دیگه بیداره. چایی گذاشته.'],
  'fall.undrawn.1': ['The pavement isn\'t finished. I am.', 'Fortovet er ikke færdigt. Det er jeg.', 'پیاده‌رو تموم نشده. من تموم شدم.'],
  'fall.undrawn.2': ['I have fallen out of the drawing. It\'s quiet here.', 'Jeg er faldet ud af tegningen. Her er meget stille.', 'از نقاشی افتادم بیرون. اینجا چه ساکته.'],
  'fall.cone.1': ['My hat ran into family. It took a while.', 'Min hat mødte noget familie. Det trak ud.', 'کلاهم فامیلش رو دید. خداحافظی‌شون طول کشید.'],
  'fall.cone.2': ['I gave my hiccups to a cone. It gave them back.', 'Jeg smittede en kegle. Den gav igen.', 'به کله‌قندی سکسکه تعارف کردم. برداشت.'],
  'fall.barrier.1': ['The road is closed. I have checked.', 'Vejen er spærret. Jeg har tjekket.', 'راه بسته‌ست. امتحان کردم.'],
  'fall.barrier.2': ['I am roadworks now.', 'Nu er jeg vejarbejde.', 'کارگران مشغول کارند. منم وسطشون.'],
  'fall.crossout.1': ['I walked into a mistake.', 'Jeg gik ind i en fejl.', 'خوردم به یه اشتباه. این یکی مال من نبود.'],
  'fall.crossout.2': ['I think it was a horse.', 'Jeg tror, det var en hest.', 'فکر کنم اسب بود.'],
  'fall.ducks.1': ['The ducks had right of way.', 'Ænderne havde forkørselsret.', 'حق تقدم با اردک‌ها بود.'],
  'fall.ducks.2': ['I am number six in a row of ducks.', 'Jeg er nummer seks i en række ænder.', 'تو صف اردک‌هام. نفر شیشم.'],
  'fall.jogger.1': ['Someone is out running. On purpose.', 'Der er en, der er ude at løbe. Helt frivilligt.', 'یکی داشت می‌دوید. کسی هم دنبالش نبود.'],
  'fall.jogger.2': ['It is morning. I would like to complain.', 'Det er blevet morgen. Det vil jeg gerne klage over.', 'صبح شده. من شکایت دارم.'],
  // Version 1.4: what stands further out
  'fall.cat.1': ['I fell over a cat. It never even woke up.', 'Jeg faldt over en kat. Den vågnede ikke engang.', 'پام گیر کرد به یه گربه. بیدار هم نشد.'],
  'fall.cat.2': ['It is not our cat. It would like dinner anyway.', 'Det er ikke vores kat. Den vil gerne have mad alligevel.', 'گربه‌هه مال ما نیست. ولی منتظر شامه.'],
  'fall.sprinkler.1': ['The lawn is plastic. They water it anyway.', 'Græsset er af plastik. De vander det alligevel.', 'چمنش مصنوعیه. بازم آبش می‌دن.'],
  'fall.sprinkler.2': ['I slipped. The pavement had just been watered.', 'Jeg gled. Fortovet var lige blevet vandet.', 'لیز خوردم. داشتن پیاده‌رو رو آب می‌دادن.'],
  'fall.oneEye': ['There were two. I took the other one.', 'Der var to. Jeg tog den anden.', 'دو تا بود. قسمت من اون یکی شد.'],
  'fall.dejaVu': ['I have been here before. I fell better then.', 'Her har jeg været før. Dengang faldt jeg pænere.', 'اینجا رو بلدم. اون دفعه قشنگ‌تر افتادم.'],
  'fall.words': ['I can read. I just didn\'t believe it.', 'Jeg kan godt læse. Jeg troede bare ikke på det.', 'سواد دارم. فقط باورم نشد.'],
  'fall.lean': ['It was the street that leaned on me.', 'Det var vejen, der lænede sig op ad mig.', 'کوچه به من تکیه داد. من کاری نکردم.'],
  'fall.slipped': ['I tried to be polite. The hiccup didn\'t.', 'Jeg prøvede at være høflig. Det gjorde hikket ikke.', 'من رعایت کردم. سکسکه‌هه نه.'],

  // Version 1.4: what he says when he is off a skateboard again. Backwards; and when it has bowled over two or more
  'skate.back': ['I wanted to see where I had been.', 'Jeg ville lige se, hvor jeg kom fra.', 'می‌خواستم ببینم از کجا اومدم.'],
  'skate.strike': ['Strike. Nobody was looking.', 'Strike. Der var ingen, der kiggede.', 'همه‌ی سطل‌ها خوابیدن. کسی ندید.'],

  // and when his hat is back from the pigeons: because he jumped for it, or because they let it go
  'pigeons.back': ['My hat is back. It has opinions now.', 'Hatten er tilbage. Nu har den meninger.', 'کلاهم برگشت. حالا نظر هم می‌ده.'],
  'pigeons.gave': ['They brought it back. It was not their size.', 'De kom selv tilbage med den. Den passede dem ikke.', 'خودشون پسش آوردن. اندازه‌شون نبود.'],

  // and about the dog behind the fence: when its bark has set him off, and when he held it in
  'dog.small': ['The dog was smaller than the bark.', 'Hunden var mindre end sit bjæf.', 'خود سگه از صداش کوچیک‌تر بود.'],
  'dog.held': ['I was not startled. I was holding my breath anyway.', 'Jeg blev ikke forskrækket. Jeg holdt bare vejret.', 'من نترسیدم. فقط نفسم رو حبس کرده بودم.'],

  // Nearly: what he says when he is on his feet again
  duckSays: ['Quack.', 'Rap.', 'کواک.'],
  'phew.belly.1': ['That was the plan.', 'Det var meningen.', 'نقشه‌م همین بود.'],
  'phew.belly.2': ['There was no door in it.', 'Der var ingen dør i den.', 'هرچی گشتم در نداشت.'],
  'phew.belly.3': ['I was only having a lie-down.', 'Jeg lå bare lige og kiggede.', 'فقط یه لحظه دراز کشیدم.'],
  'phew.waltz.1': ['Same time tomorrow?', 'Samme tid i morgen?', 'فردا همین ساعت؟'],
  'phew.waltz.2': ['She led.', 'Hun førte.', 'من فقط آویزون بودم.'],
  'phew.waltz.3': ['I don\'t even run.', 'Jeg løber ellers aldrig.', 'من اصلا اهل ورزش نیستم.'],
  'phew.look.1': ['Don\'t tell me.', 'Nej, sig det ikke.', 'به روم نیار.'],
  'phew.look.2': ['It is quicker without a pavement.', 'Det går hurtigere uden fortov.', 'بدون پیاده‌رو زودتر می‌رسی.'],
  'phew.look.3': ['Was that a draught?', 'Trak det ikke lidt dernede?', 'یهو زیر پام خنک شد.'],
  'phew.duckling.1': ['They ducked. It runs in the family.', 'De dukkede sig. Det ligger til familien.', 'جاخالی دادن. خانوادگی این‌کاره‌ن.'],
  'phew.duckling.2': ['Counted them twice. Got two numbers.', 'Jeg talte dem to gange. Det gav to tal.', 'دو بار شمردمشون. دو جور شد.'],
  'phew.duckling.3': ['She didn\'t mean me.', 'Hun mente ikke mig.', 'با من نبود.'],
  'phew.ear.1': ['Bless you, said the lamp post.', 'Prosit, sagde lygtepælen.', 'تیر چراغ گفت عافیت باشه.'],
  'phew.ear.2': ['It is hard of hearing now.', 'Nu hører den dårligt på det øre.', 'حالا یه گوشش سنگینه.'],
  'phew.ear.3': ['It asked. I answered.', 'Den spurgte. Jeg svarede.', 'حالم رو پرسید. جواب دادم.'],

  // and what she has heard about it
  'nearly.belly': ['I hear you go over things on your stomach now. Mind the buttons.', 'Jeg hører, du går over ting på maven nu. Pas på knapperne.', 'شنیدم با شکم از رو همه‌چی رد می‌شی. مواظب دکمه‌هات باش.'],
  'nearly.waltz': ['You have been dancing. The whole street has been round to tell me.', 'Du har danset. Hele vejen har været forbi for at fortælle det.', 'شنیدم رقصیدی. کل کوچه اومدن گفتن.'],
  'nearly.look': ['There was no pavement there. I didn\'t like to say.', 'Der var ikke noget fortov der. Jeg nænnede ikke at sige det.', 'زیر پات خالی بود. نخواستم هولت کنم.'],
  'nearly.duckling': ['The duck has been here. She would like a word.', 'Andemor har været her. Hun vil gerne tale med dig.', 'خانوم اردکه اومده بود دم در. با تو کار داشت.'],
  'nearly.ear': ['The lamp post says you could just have waved.', 'Lygtepælen siger, at du bare kunne have vinket.', 'تیر چراغ می‌گه یه سلام خالی هم بس بود.'],

  // The same thing twice running: she has had a word with it
  'twice.bin': ['The bin has moved up a bit. It says there are no hard feelings.', 'Skraldespanden har rykket sig lidt. Den bærer ikke nag.', 'سطل یه کم رفته اون‌ورتر. می‌گه دلخور نیست.'],
  'twice.lamp': ['I have asked the lamp post to stand by itself for a while.', 'Jeg har bedt lygtepælen om at stå lidt for sig selv.', 'به تیر چراغ گفتم یه مدت تنها وایسه.'],
  'twice.washing': ['They have hung the washing where one can see it.', 'De har hængt vasketøjet, så man kan se det.', 'رخت‌ها رو یه جا پهن کردن که معلوم باشه.'],
  'twice.bikes': ['The bicycles have been told to expect you.', 'Cyklerne har fået besked om, at du kommer.', 'به دوچرخه‌ها گفتم داری میای.'],
  'twice.hammock': ['Preben has moved a little further down. He likes the quiet.', 'Preben er rykket lidt længere ned ad vejen. Han kan godt lide ro.', 'هوشنگ‌خان یه کم رفته پایین‌تر. می‌گه اونجا ساکت‌تره.'],
  'twice.undrawn': ['I have written to the artist about the hole. He says he knows.', 'Jeg har skrevet til tegneren om hullet. Han siger, at han ved det.', 'برای نقاش نوشتم که اونجا سوراخه. گفت می‌دونم.'],
  'twice.cone': ['The cones have been asked not to stand in a crowd.', 'Keglerne er blevet bedt om ikke at stå i klynge.', 'به کله‌قندی‌ها گفتم یه جا جمع نشن.'],
  'twice.barrier': ['They have put the sign up earlier. Somebody complained.', 'De har sat skiltet op tidligere. Der var en, der klagede.', 'تابلو رو جلوتر گذاشتن. انگار یکی شکایت کرده.'],
  'twice.crossout': ['The horse has been given a field of its own.', 'Hesten har fået sin egen mark.', 'به اسبه یه جای جدا دادن.'],
  'twice.ducks': ['The ducks go for their walk alone now. She insists.', 'Ænderne går tur for sig selv nu. Det vil hun have.', 'اردک‌ها دیگه تنها می‌رن گردش. مادرشون این‌جوری خواسته.'],
  'twice.jogger': ['She has promised to shout sooner.', 'Hun har lovet at råbe lidt før.', 'قول داده زودتر صدا کنه.'],
  'twice.sprinkler': ['They have promised to water the lawn, not you.', 'De har lovet at vande græsset og ikke dig.', 'قول دادن چمن رو آب بدن، نه تو رو.'],
  'twice.cat': ['I have asked the cat to sleep somewhere quieter.', 'Jeg har bedt katten om at sove et roligere sted.', 'به گربه گفتم یه جای خلوت‌تر بخوابه.'],

  ...WISH_TEXT,
} satisfies Record<string, readonly [en: string, da: string, fa: string]>;

export type TextKey = keyof typeof TEXT;
export type Vars = Record<string, string | number>;
export const TEXT_KEYS = Object.keys(TEXT) as TextKey[];
/**
 * Version 1.5: the words of the hundred further things (further.en.ts, further.da.ts, further.fa.ts; docs/FURTHER-WORDS.md), by key:
 * `fall.<id>.1` to `.3` his excuses, `note.<id>` what the house or the artist says about it, `name.<id>` what it is called, `seen.<id>` what is written on the pavement at a landmark.
 * They are no part of TEXT_KEYS: tests/further-words.test.ts holds them to rules of their own.
 */
const FAR: Record<string, readonly [en: string, da: string, fa: string]> = {};
for (const id of Object.keys(FAR_EN)) {
  const t = [FAR_EN[id]!, FAR_DA[id]!, FAR_FA[id]!] as const, each = (f: (w: typeof t[0]) => string | undefined): readonly [string, string, string] => [f(t[0]) ?? '', f(t[1]) ?? '', f(t[2]) ?? ''];
  t[0].excuses.forEach((_, i) => { FAR[`fall.${id}.${i + 1}`] = each(w => w.excuses[i]); });
  FAR[`note.${id}`] = each(w => w.note); FAR[`name.${id}`] = each(w => w.name);
  if (t[0].seen) FAR[`seen.${id}`] = each(w => w.seen);
}
/** Is there a sentence with this key? Also those of the further things, which translate() knows and TEXT_KEYS does not list. */
export const isTextKey = (key: string): key is TextKey => key in TEXT || (Object.hasOwn(FAR, key) && !(key in TEXT));

const COLUMN: Record<Lang, 0 | 1 | 2> = { en: 0, da: 1, fa: 2 };
/** 212 as ۲۱۲, 0.8 as ۰٫۸. Whatever already is Persian stays as it is. */
export const persianDigits = (text: string): string => text.replace(/\d/g, d => String.fromCharCode(0x06f0 + Number(d))).replace(/(?<=[۰-۹])\.(?=[۰-۹])/g, '٫');

/** Fills in {n} and the like. A key that does not exist comes back as it is, so a mistake shows. */
export function translate(lang: Lang, key: string, vars: Vars = {}): string {
  if (!isTextKey(key)) return key;
  return (TEXT[key] ?? FAR[key]!)[COLUMN[lang]].replace(/\{(\w+)\}/g, (whole, name: string) => {
    const value = String(vars[name] ?? whole);
    return lang === 'fa' ? persianDigits(value) : value;
  });
}
