// Every word in the game, English and Danish. The same tables as docs/STORY.md section 11; tests/app.test.ts compares them.
import type { Lang } from '../contract';
import { WISH_TEXT } from './wishes';

const TEXT = {
  // Screens
  title: ['Hik', 'Hik'],
  score: ['{n} m too far', '{n} m for langt'],
  best: ['Best: {n} m too far', 'Rekord: {n} m for langt'],
  newBest: ['Further than ever', 'Længere væk end nogensinde'],
  closest: ['Closest: {n} cm', 'Tættest på: {n} cm'],
  newClosest: ['Closer than ever', 'Tættere på end nogensinde'],
  homeWas: ['Home was {n} m away', 'Der var {n} m hjem'],
  noPavement: ['{n} without the pavement', '{n} uden at røre fortovet'],
  bestChain: ['Without the pavement: {n}', 'Uden at røre fortovet: {n}'],
  missedCount: ['Missed home {n} times', 'Næsten hjemme {n} gange'],
  missedCountOne: ['Missed home once', 'Næsten hjemme én gang'],
  night: ['Night {n}', 'Nat {n}'],
  recordLine: ['You got this far', 'Så langt nåede du'],
  again: ['Again', 'Igen'],
  pause: ['Pause', 'Pause'],
  resume: ['Carry on', 'Videre'],
  settings: ['Settings', 'Indstillinger'],
  sound: ['Sound', 'Lyd'],
  music: ['Music', 'Musik'],
  vibration: ['Vibration', 'Vibration'],
  calm: ['Calm motion', 'Rolige bevægelser'],
  language: ['Language', 'Sprog'],
  on: ['On', 'Til'],
  off: ['Off', 'Fra'],
  privacy: ['Privacy', 'Privatliv'],
  privacyText: ['Hik collects nothing about you. Your records stay on this phone.', 'Hik indsamler ingenting om dig. Dine rekorder bliver på telefonen.'],
  back: ['Back', 'Tilbage'],
  fridge: ['The fridge', 'Køleskabet'],
  fridgeCount: ['{n} of 41', '{n} af 41'],
  fridgeEmpty: ['Nothing yet. Go for a walk.', 'Ikke noget endnu. Gå en tur.'],
  a11yPlay: ['Touch and hold to hold the hiccup in. Let go to let it out.', 'Hold fingeren på skærmen for at holde hikket inde. Slip, så kommer det ud.'],

  // Places and things
  place1: ['Our street', 'Vores vej'],
  place2: ['Nearly our street', 'Næsten vores vej'],
  place3: ['The hat\'s family', 'Hattens familie'],
  place4: ['The margin', 'Margenen'],
  place5: ['Tomorrow', 'I morgen'],
  place5b: ['The day after tomorrow', 'I overmorgen'],
  wordBin: ['BIN', 'SKRALD'],
  wordLamp: ['LAMP', 'LYGTE'],
  wordKerb: ['KERB', 'KANT'],
  wordWashing: ['WASHING', 'VASKETØJ'],
  wordHammock: ['PREBEN', 'PREBEN'],
  noteUndrawn: ['remember pavement', 'husk fortov'],
  noteWho: ['who is this?', 'hvem er det her?'],
  noteList: ['milk, liver pâté, a new red pencil', 'mælk, leverpostej, en ny rød blyant'],
  shoved: ['Sorry. I\'ll stand over there.', 'Undskyld. Jeg stiller mig derover.'],
  joggerSays: ['Morning!', 'Godmorgen!'],
  doormat: ['WELCOME', 'VELKOMMEN'],

  // Tonight
  'tonight.bins': ['Somebody put the bins out early.', 'Nogen har sat skraldet ud for tidligt.'],
  'tonight.dark': ['Power cut. The lamp posts are sorry.', 'Strømmen er gået. Lygtepælene beklager.'],
  'tonight.family': ['Preben has family staying.', 'Preben har familien på besøg.'],
  'tonight.ducks': ['The ducks are moving house.', 'Ænderne flytter.'],
  'tonight.birthday': ['The hat has a birthday.', 'Hatten har fødselsdag.'],
  'tonight.hush': ['They\'ve only just gone to sleep.', 'De er lige faldet i søvn.'],
  'tonight.bed': ['The artist has gone to bed.', 'Tegneren er gået i seng.'],
  'tonight.glasses': ['He has found some glasses. Not his.', 'Han har fundet et par briller. De er ikke hans.'],
  'tonight.tidy': ['Somebody has tidied up.', 'Nogen har ryddet op.'],
  'tonight.hurry': ['The house is in a hurry.', 'Huset har travlt.'],
  'tonight.morning': ['It\'s morning already. Sorry.', 'Det er allerede morgen. Beklager.'],
  'tonight.laundry': ['Washing day. Everything.', 'Storvask. Det hele.'],
  'tonight.glasswater': ['Everybody has put a glass of water out.', 'Alle har stillet et glas vand ud.'],
  'tonight.digging': ['They are digging. They don\'t know why.', 'De graver. De ved ikke hvorfor.'],
  'tonight.other': ['There is one more out tonight.', 'Der er én til ude i aften.'],
  'tonight.snow': ['It has snowed. He has noticed.', 'Det har sneet. Det har han opdaget.'],
  'tonight.turned': ['He turned round. Don\'t ask.', 'Han vendte om. Spørg ikke.'],
  'tonight.moon': ['The moon came down to have a look.', 'Månen er kommet ned for at kigge.'],
  'tonight.swapped': ['Tonight the house is walking home.', 'I aften går huset hjem.'],
  'tonight.none': ['No hiccups tonight.', 'Ingen hikke i aften.'],
  nextDoor: ['Next door.', 'Inde ved siden af.'],
  woke: ['You woke {n}.', 'Du vækkede {n}.'],
  wokeNone: ['Nobody woke up.', 'Ingen vågnede.'],
  horse: ['It was a horse.', 'Det var en hest.'],

  // Pick-ups
  water: ['A glass of water. Thank you, whoever you are.', 'Et glas vand. Tak, hvem du end er.'],
  booSheet: ['BOO', 'BØH'],
  cured: ['They\'ve gone.', 'Det gik over.'],
  curedEnd: ['Oh. No.', 'Nå. Nej.'],
  sandwich: ['The house has made you a sandwich.', 'Huset har smurt en madpakke.'],
  sandwichUsed: ['Saved by liver pâté.', 'Reddet af leverpostej.'],

  // At the door
  fromDoor: ['{n} cm from the door', '{n} cm fra døren'],
  fromDoorM: ['{n} m from the door', '{n} m fra døren'],
  fromBed: ['{n} cm from the bed', '{n} cm fra sengen'],
  fromBird: ['{n} cm from the bird', '{n} cm fra fuglen'],
  fromTree: ['{n} cm from the wrong tree', '{n} cm fra det forkerte træ'],
  slipped: ['It slipped out. That doesn\'t count.', 'Det smuttede. Det tæller ikke.'],

  // Notes from the house
  'miss.overRoof': ['You went over me. I was the one with the light on.', 'Du røg lige hen over mig. Det var mig med lys i.'],
  'miss.spoon': ['That was a spoon.', 'Det var en ske.'],
  'miss.turnsRound': ['I turned to help. Then I couldn\'t stop.', 'Jeg vendte mig for at hjælpe. Så kunne jeg ikke stoppe.'],
  'miss.doormat': ['I would like the doormat back.', 'Jeg vil gerne have min dørmåtte tilbage.'],
  'miss.straightThrough': ['You were home. For 0.8 seconds.', 'Du var hjemme. I 0,8 sekunder.'],
  'miss.withThePost': ['You came with the post. And left with it.', 'Du kom med posten. Og gik med den igen.'],
  'miss.houseHasIt': ['Now I\'ve got them too. All the pictures are crooked.', 'Nu har jeg også fået hikke. Billederne hænger skævt.'],
  'miss.otherSide': ['I said stay there. So did you.', 'Jeg sagde: Bliv, hvor du er. Det sagde du også.'],
  'miss.birdBox': ['That was the bird box. They were asleep.', 'Det var fuglekassen. De sov.'],
  'miss.highDoor': ['You rang twice. I was on my way.', 'Du ringede på to gange. Jeg var på vej.'],
  'miss.goodEvening': ['We have met. I\'m your house.', 'Vi har mødt hinanden før. Jeg er dit hus.'],
  'miss.lace': ['Thank you for tying my shoe. To the lamp post.', 'Tak, fordi du bandt mit snørebånd. Til lygtepælen.'],

  // Excuses from Hik
  sorry: ['Sorry I\'m late.', 'Undskyld, det blev lidt sent.'],
  'fall.kerb.1': ['The kerb was higher than we agreed.', 'Kantstenen var højere, end vi havde aftalt.'],
  'fall.kerb.2': ['There was a step. There wasn\'t one yesterday.', 'Der var et trin. Det var der ikke i går.'],
  'fall.bin.1': ['I got talking to a bin.', 'Jeg faldt i snak med en skraldespand.'],
  'fall.bin.2': ['The bin was there first. It always is.', 'Skraldespanden var der først. Det er den altid.'],
  'fall.lamp.1': ['A lamp post wanted a word.', 'Der var en lygtepæl, der lige ville tale med mig.'],
  'fall.lamp.2': ['The lamp post bowed. I should have bowed too.', 'Lygtepælen bukkede. Det skulle jeg også have gjort.'],
  'fall.washing.1': ['I have found my trousers.', 'Jeg har fundet mine bukser.'],
  'fall.washing.2': ['I am in somebody\'s sheets. Not like that.', 'Jeg ligger i fremmede lagner. Altså dem på tørresnoren.'],
  'fall.bikes.1': ['I only touched one bicycle.', 'Jeg rørte kun ved den ene cykel.'],
  'fall.bikes.2': ['The bicycles say I should have coughed.', 'Cyklerne siger, at jeg skulle have hostet.'],
  'fall.hammock.1': ['I woke Preben. He sends his love.', 'Jeg kom til at vække Preben. Jeg skulle hilse.'],
  'fall.hammock.2': ['Preben is up now. It\'s quite cosy.', 'Nu er Preben også oppe. Det er meget hyggeligt.'],
  'fall.undrawn.1': ['The pavement isn\'t finished. I am.', 'Fortovet er ikke færdigt. Det er jeg.'],
  'fall.undrawn.2': ['I have fallen out of the drawing. It\'s quiet here.', 'Jeg er faldet ud af tegningen. Her er meget stille.'],
  'fall.cone.1': ['My hat ran into family. It took a while.', 'Min hat mødte noget familie. Det trak ud.'],
  'fall.cone.2': ['I gave my hiccups to a cone. It gave them back.', 'Jeg smittede en kegle. Den gav igen.'],
  'fall.barrier.1': ['The road is closed. I have checked.', 'Vejen er spærret. Jeg har tjekket.'],
  'fall.barrier.2': ['I am roadworks now.', 'Nu er jeg vejarbejde.'],
  'fall.crossout.1': ['I walked into a mistake.', 'Jeg gik ind i en fejl.'],
  'fall.crossout.2': ['I think it was a horse.', 'Jeg tror, det var en hest.'],
  'fall.ducks.1': ['The ducks had right of way.', 'Ænderne havde forkørselsret.'],
  'fall.ducks.2': ['I am number six in a row of ducks.', 'Jeg er nummer seks i en række ænder.'],
  'fall.jogger.1': ['Someone is out running. On purpose.', 'Der er en, der er ude at løbe. Helt frivilligt.'],
  'fall.jogger.2': ['It is morning. I would like to complain.', 'Det er blevet morgen. Det vil jeg gerne klage over.'],
  'fall.oneEye': ['There were two. I took the other one.', 'Der var to. Jeg tog den anden.'],
  'fall.dejaVu': ['I have been here before. I fell better then.', 'Her har jeg været før. Dengang faldt jeg pænere.'],
  'fall.words': ['I can read. I just didn\'t believe it.', 'Jeg kan godt læse. Jeg troede bare ikke på det.'],
  'fall.lean': ['It was the street that leaned on me.', 'Det var vejen, der lænede sig op ad mig.'],
  'fall.slipped': ['I tried to be polite. The hiccup didn\'t.', 'Jeg prøvede at være høflig. Det gjorde hikket ikke.'],

  ...WISH_TEXT,
} satisfies Record<string, readonly [en: string, da: string]>;

export type TextKey = keyof typeof TEXT;
export type Vars = Record<string, string | number>;
export const TEXT_KEYS = Object.keys(TEXT) as TextKey[];
export const isTextKey = (key: string): key is TextKey => key in TEXT;

/** Fills in {n} and the like. A key that does not exist comes back as it is, so a mistake shows. */
export function translate(lang: Lang, key: string, vars: Vars = {}): string {
  if (!isTextKey(key)) return key;
  return TEXT[key][lang === 'da' ? 1 : 0].replace(/\{(\w+)\}/g, (whole, name: string) => String(vars[name] ?? whole));
}
