// What she would like. The list on the fridge: what it says, what kind of thing it is, and what has to be fetched from where. When a wish comes true is in src/core/wishes.ts.
import type { FetchId, PlaceId, WishId } from '../contract';

/** Two of the same kind do not hang there together if it can be helped. */
export type WishKind = 'door' | 'lid' | 'fetch' | 'quiet' | 'street';
/** `high`: from a lid, or with nearly all he has. `place`: only there. `from`: metres. `last`: behind the last thing before a door. */
export interface Fetch { id: FetchId; high?: true; place?: PlaceId; from?: number; last?: true }
export interface Wish { id: Exclude<WishId, 'justYou'>; kind: WishKind; fetch?: Fetch }

/** In this order. The first three are always the first three, and the hardest are last, because the list is over before it is empty. */
export const WISHES: readonly Wish[] = [
  { id: 'lid', kind: 'lid' },
  { id: 'closer', kind: 'door' },
  { id: 'milk', kind: 'fetch', fetch: { id: 'milk' } },
  { id: 'hat', kind: 'street' },
  { id: 'loud', kind: 'quiet' },
  { id: 'preben', kind: 'quiet' },
  { id: 'three', kind: 'lid' },
  { id: 'sandwich', kind: 'door' },
  { id: 'lamp', kind: 'street' },
  { id: 'dance', kind: 'street' },
  { id: 'pate', kind: 'fetch', fetch: { id: 'pate', high: true } },
  { id: 'near', kind: 'street' },
  { id: 'postcard', kind: 'fetch', fetch: { id: 'postcard', place: 3 } },
  { id: 'wave', kind: 'street' },
  { id: 'two', kind: 'door' },
  { id: 'quiet', kind: 'quiet' },
  { id: 'pencil', kind: 'fetch', fetch: { id: 'pencil', high: true, place: 4 } },
  { id: 'hats3', kind: 'street' },
  { id: 'hammock', kind: 'lid' },
  { id: 'nothing', kind: 'street' },
  { id: 'far', kind: 'fetch', fetch: { id: 'bread', from: 350 } },
  { id: 'bikes', kind: 'street' },
  { id: 'alone', kind: 'quiet' },
  { id: 'five', kind: 'lid' },
  { id: 'eleven', kind: 'door' },
  { id: 'light', kind: 'fetch', fetch: { id: 'bulb', high: true, last: true } },
];
export const wishOf = (id: WishId): Wish | undefined => WISHES.find(w => w.id === id);
export const isWish = (id: unknown): id is Wish['id'] => WISHES.some(w => w.id === id);

/** Part of the table in strings.ts. */
export const WISH_TEXT = {
  'wish.lid': ['Say hello to a bin. From above.', 'Hils på en skraldespand. Ovenfra.', 'به یه سطل سلام کن. از بالا.'],
  'wish.closer': ['Come a bit closer. 60 cm is fine.', 'Kom lidt tættere på. 60 cm er fint.', 'یه کم بیا نزدیک‌تر. ۶۰ سانت هم خوبه.'],
  'wish.milk': ['Milk.', 'Mælk.', 'شیر.'],
  'wish.hat': ['Bring one of the cones. They never visit.', 'Tag en af keglerne med. De kommer aldrig på besøg.', 'یکی از کله‌قندی‌ها رو بیار. هیچ‌وقت به ما سر نمی‌زنن.'],
  'wish.loud': ['One really big hiccup. So I know where you are.', 'Et ordentligt hik. Så ved jeg, hvor du er.', 'یه سکسکه‌ی حسابی. که بدونم کجایی.'],
  'wish.preben': ['Let Preben sleep. Twice.', 'Lad Preben sove. To gange.', 'بذار هوشنگ‌خان بخوابه. دو بار.'],
  'wish.three': ['Three lids in a row. No touching the pavement.', 'Tre låg i træk. Uden at røre fortovet.', 'سه تا سطل پشت هم. پات به زمین نرسه.'],
  'wish.sandwich': ['30 cm. I\'ve made you a sandwich.', '30 cm. Jeg har smurt en mad.', '۳۰ سانت. برات لقمه گرفتم.'],
  'wish.lamp': ['Frighten a lamp post. Only a little.', 'Giv en lygtepæl et chok. Bare et lille et.', 'یه تیر چراغ رو بترسون. فقط یه ذره.'],
  'wish.dance': ['Dance with the one who runs. Once round is enough.', 'Dans med hende, der løber. Én gang rundt er nok.', 'با اون خانومه که می‌دوه یه دور برقص.'],
  'wish.pate': ['Liver pâté. It\'s on the high shelf.', 'Leverpostej. Den står højt.', 'کتلت. گذاشتم اون بالا که نخوری.'],
  'wish.near': ['You needn\'t jump that high. 10 cm over is plenty.', 'Du behøver ikke hoppe så højt. 10 cm over er rigeligt.', 'این‌قدر بالا نپر. با ۱۰ سانت هم رد می‌شی.'],
  'wish.postcard': ['A picture of the hat\'s family.', 'Et billede af hattens familie.', 'یه عکس از فک‌وفامیل کلاهت.'],
  'wish.wave': ['Give the whole cone family the hiccups.', 'Giv hele keglefamilien hikke.', 'کل فک‌وفامیل کلاهت رو به سکسکه بنداز.'],
  'wish.two': ['30 cm, twice running. I\'ve made two.', '30 cm to gange i træk. Jeg har smurt to.', '۳۰ سانت، دو بار پشت هم. لقمه رو دور سرت نچرخون.'],
  'wish.quiet': ['Eight seconds without a hiccup. Just to hear it.', 'Otte sekunder uden hik. Bare for at høre det.', 'هشت ثانیه سکسکه نکن. ببینم چه صدایی داره.'],
  'wish.pencil': ['A new red pencil. The artist keeps borrowing mine.', 'En ny rød blyant. Tegneren låner altid min.', 'یه مداد قرمز نو. نقاش هی مال من رو کش می‌ره.'],
  'wish.hats3': ['We\'ll be four for breakfast. All with hats.', 'Vi bliver fire til morgenmad. Alle med hat.', 'صبحونه چهار نفریم. همه با کلاه.'],
  'wish.hammock': ['See if there is room next to Preben.', 'Se, om der er plads ved siden af Preben.', 'ببین ور دل هوشنگ‌خان جا هست یا نه.'],
  'wish.nothing': ['Walk across nothing. Just don\'t look down.', 'Gå hen over ingenting. Du må bare ikke kigge ned.', 'از رو هیچی رد شو. فقط پایین رو نگاه نکن.'],
  'wish.far': ['Bread. From the good baker. She is quite far away.', 'Brød. Fra den gode bager. Det er et stykke vej.', 'نون. از اون نونوایی خوبه که دوره.'],
  'wish.bikes': ['Ring all the bicycle bells. From far away.', 'Få alle cykelklokkerne til at ringe. På afstand.', 'زنگ همه‌ی دوچرخه‌ها رو بزن. از دور.'],
  'wish.alone': ['20 m without the thumb. You can walk by yourself.', '20 m uden tommelfingeren. Du kan godt selv.', '۲۰ متر بدون اون انگشته بیا. خودت بلدی.'],
  'wish.five': ['Five in a row. Show-off.', 'Fem i træk. Pralhals.', 'پنج تا پشت هم. حالا پز بده.'],
  'wish.eleven': ['11 cm. I will hold the door.', '11 cm. Jeg holder døren.', '۱۱ سانت. در رو نگه می‌دارم.'],
  'wish.light': ['A bulb. For the light outside.', 'En pære. Til lampen udenfor.', 'یه لامپ. واسه چراغ دم در.'],
  'wish.justYou': ['Nothing else. Just you.', 'Ikke andet. Bare dig.', 'هیچی نمی‌خواد. خودت بیا.'],
  'wish.neverMind': ['Never mind.', 'Glem det bare.', 'هیچی، ولش کن.'],
  thereYouAre: ['There you are.', 'Der er du jo.', 'رسیدن بخیر.'],
  binOut: ['Someone has to put the bin out.', 'Skraldet skal jo ud.', 'یکی باید آشغال‌ها رو بذاره دم در.'],
  home: ['Made it home: {n}', 'Nået helt hjem: {n}', '{n} بار رسیده خونه'],
} satisfies Record<string, readonly [en: string, da: string, fa: string]>;
