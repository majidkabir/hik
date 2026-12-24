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
  { id: 'pate', kind: 'fetch', fetch: { id: 'pate', high: true } },
  { id: 'near', kind: 'street' },
  { id: 'postcard', kind: 'fetch', fetch: { id: 'postcard', place: 3 } },
  { id: 'wave', kind: 'street' },
  { id: 'two', kind: 'door' },
  { id: 'quiet', kind: 'quiet' },
  { id: 'pencil', kind: 'fetch', fetch: { id: 'pencil', high: true, place: 4 } },
  { id: 'hats3', kind: 'street' },
  { id: 'hammock', kind: 'lid' },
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
  'wish.lid': ['Say hello to a bin. From above.', 'Hils på en skraldespand. Ovenfra.'],
  'wish.closer': ['Come a bit closer. 60 cm is fine.', 'Kom lidt tættere på. 60 cm er fint.'],
  'wish.milk': ['Milk.', 'Mælk.'],
  'wish.hat': ['Bring one of the cones. They never visit.', 'Tag en af keglerne med. De kommer aldrig på besøg.'],
  'wish.loud': ['One really big hiccup. So I know where you are.', 'Et ordentligt hik. Så ved jeg, hvor du er.'],
  'wish.preben': ['Let Preben sleep. Twice.', 'Lad Preben sove. To gange.'],
  'wish.three': ['Three lids in a row. No touching the pavement.', 'Tre låg i træk. Uden at røre fortovet.'],
  'wish.sandwich': ['30 cm. I\'ve made you a sandwich.', '30 cm. Jeg har smurt en mad.'],
  'wish.lamp': ['Frighten a lamp post. Only a little.', 'Giv en lygtepæl et chok. Bare et lille et.'],
  'wish.pate': ['Liver pâté. It\'s on the high shelf.', 'Leverpostej. Den står højt.'],
  'wish.near': ['You needn\'t jump that high. 10 cm over is plenty.', 'Du behøver ikke hoppe så højt. 10 cm over er rigeligt.'],
  'wish.postcard': ['A picture of the hat\'s family.', 'Et billede af hattens familie.'],
  'wish.wave': ['Give the whole cone family the hiccups.', 'Giv hele keglefamilien hikke.'],
  'wish.two': ['Two sandwiches in a row. Don\'t waste them.', 'To madder i træk. Spild dem ikke.'],
  'wish.quiet': ['Eight seconds without a hiccup. Just to hear it.', 'Otte sekunder uden hik. Bare for at høre det.'],
  'wish.pencil': ['A new red pencil. The artist keeps borrowing mine.', 'En ny rød blyant. Tegneren låner altid min.'],
  'wish.hats3': ['We are four for breakfast. All with hats.', 'Vi bliver fire til morgenmad. Alle med hat.'],
  'wish.hammock': ['See if there is room next to Preben.', 'Se, om der er plads ved siden af Preben.'],
  'wish.far': ['Bread. From the good baker. She is quite far away.', 'Brød. Fra den gode bager. Det er et stykke vej.'],
  'wish.bikes': ['Ring all the bicycle bells. From far away.', 'Få alle cykelklokkerne til at ringe. På afstand.'],
  'wish.alone': ['Leave him alone for once. He can do it himself.', 'Lad ham nu være. Han kan godt selv.'],
  'wish.five': ['Five in a row. Show-off.', 'Fem i træk. Pralhals.'],
  'wish.eleven': ['11 cm. I will hold the door.', '11 cm. Jeg holder døren.'],
  'wish.light': ['A bulb. For the light outside.', 'En pære. Til lampen udenfor.'],
  'wish.justYou': ['Nothing else. Just you.', 'Ikke andet. Bare dig.'],
  'wish.neverMind': ['Never mind.', 'Glem det bare.'],
  thereYouAre: ['There you are.', 'Der er du jo.'],
  binOut: ['Someone has to put the bin out.', 'Skraldet skal jo ud.'],
  home: ['Home: {n}', 'Hjemme: {n}'],
} satisfies Record<string, readonly [en: string, da: string]>;
