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
  'wish.hat': ['Bring one of the cones. They never visit.', 'Tag en kegle med. De kommer aldrig på besøg.'],
  'wish.loud': ['One big one. So I know where you are.', 'Et ordentligt et. Så ved jeg, hvor du er.'],
  'wish.preben': ['Let Preben sleep. Twice.', 'Lad Preben sove. To gange.'],
  'wish.three': ['Three lids without the pavement.', 'Tre låg uden fortov.'],
  'wish.sandwich': ['30 cm. I\'ve made you a sandwich.', '30 cm. Jeg har smurt en mad.'],
  'wish.lamp': ['Frighten a lamp post. Only a little.', 'Gør en lygtepæl bange. Kun lidt.'],
  'wish.pate': ['Liver pâté. It\'s on the high shelf.', 'Leverpostej. Den står højt.'],
  'wish.near': ['Come home with your trousers in one piece. 10 cm is enough.', 'Pas på bukserne. 10 cm er nok.'],
  'wish.postcard': ['A picture of the hat\'s family.', 'Et billede af hattens familie.'],
  'wish.wave': ['Get the whole family going.', 'Få gang i hele familien.'],
  'wish.two': ['Two sandwiches in a row. Don\'t waste them.', 'To madder i træk. Spild dem ikke.'],
  'wish.quiet': ['Eight seconds without. Just to hear it.', 'Otte sekunder uden. Bare for at høre det.'],
  'wish.pencil': ['A new red pencil. The artist keeps borrowing mine.', 'En ny rød blyant. Tegneren låner altid min.'],
  'wish.hats3': ['We are four for breakfast. All with hats.', 'Vi bliver fire til morgenmad. Alle med hat.'],
  'wish.hammock': ['See if there is room next to Preben.', 'Se, om der er plads ved siden af Preben.'],
  'wish.far': ['Bread. From the good baker. She is quite far away.', 'Brød. Fra den gode bager. Det er lidt langt.'],
  'wish.bikes': ['Ring all the bells. From far away.', 'Ring med alle klokkerne. På afstand.'],
  'wish.alone': ['Leave him alone for once. He can do it himself.', 'Lad ham være i fred. Han kan godt selv.'],
  'wish.five': ['Five. Without the pavement. Show-off.', 'Fem. Uden fortov. Pralhals.'],
  'wish.eleven': ['11 cm. I will hold the door.', '11 cm. Jeg holder døren.'],
  'wish.light': ['A bulb. For the light outside.', 'En pære. Til lampen udenfor.'],
  'wish.justYou': ['Nothing else. Just you.', 'Ikke mere. Bare dig.'],
  'wish.neverMind': ['Never mind.', 'Glem det bare.'],
  thereYouAre: ['There you are.', 'Der er du jo.'],
  binOut: ['Someone has to put the bin out.', 'Skraldet skal jo ud.'],
  home: ['Home: {n}', 'Hjemme: {n}'],
} satisfies Record<string, readonly [en: string, da: string]>;
