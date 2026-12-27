// What is written under a record that somebody sends (docs/V12.md B). The number and the caption are the set-up, always the same; one line under it is the joke, so no line says the number again.
// Each language for itself. `[300-599] text`: only for a record of so many metres. `{both}`: there and back. A comparison is only there from where it is true; tests/record.test.ts has the real numbers.
import type { Lang } from '../contract';
import { createRandom } from '../core/random';
import { persianDigits } from './strings';

/** caption: goes on from the number. dare: to whoever gets it. share: goes along with the picture, before the link. */
export interface RecordWords { caption: string; dare: string; share: string; lines: string }

const EN: RecordWords = {
  caption: 'metres past his own front door', dare: 'Miss it by more.', share: 'I went {n} m past my own front door. Miss it by more:',
  lines: `
[1-1] He could have leaned.
[7-7] He lives at number 7. He may have misread it.
[100-100] Exactly. He can't have meant that.
[1000-1000] Exactly. Somebody measured. It wasn't him.
[1-49] He waved as he went by.
[1-49] He can still smell his dinner.
[1-49] It was a short evening and a wide door.
[1-49] He is blaming the door.
[1-49] The doormat got as far as WEL.
[1-49] He can see it from here. He is looking the other way.
[1-49] The door was open. He said thank you.
[50-149] Dinner was warm when he went past.
[50-149] The house has gone out to look for him.
[50-149] He has said goodnight to all the bins.
[50-149] The next house looks just the same. He missed that too.
[50-149] He said the place looked familiar.
[101-149] The 100 metres is an Olympic event. They stop.
[106-299] A football pitch is 105 m. He didn't score.
[150-299] It was four steps. He has taken a few extra.
[150-299] He has asked a lamp post the way. It is thinking.
[150-299] The house came after him. He missed it again.
[150-299] He rang the bell. It was on a bicycle.
[150-299] He did it in one go. Nobody had asked.
[270-599] Longer than the Titanic. Same steering.
[331-599] The Eiffel Tower is 330 m. It has never missed a door.
[300-599] The house has moved three times to help.
[300-599] The door was open. It is still open.
[300-599] A letter would have got there first.
[300-599] They have another word for kerb out there.
[300-599] His hat wanted to turn back.
[401-799] A lap is 400 m. You are meant to end up where you began.
[600-999] It would be cheaper to post him.
[600-999] His dinner is breakfast now.
[600-999] The house has had to ask the way.
[600-999] He has a favourite lamp post now.
[600-999] That was not a short cut.
[600-999] It is already tomorrow there.
[829-9999] The tallest building in the world is 828 m. It stayed put.
[1000-99999] After a kilometre it counts as moving house.
[1000-99999] He is getting an accent.
[1000-99999] The people there think he is from there.
[1000-99999] He had the key in his hand for all of it.
[1000-99999] He has been put on the map. As a tree.
[1000-9999] Four digits. None of them has been this far from home.
[1610-99999] That is a mile. Nobody asked for a mile.
[20-99999] There and back is {both} m. He has done there.
[] The door was open.
[] He says it was the house that moved.
[] There was a light on, and a number, and a mat.
[] He only wanted to go to bed.
[] It would have been harder on purpose.
`,
};

const DA: RecordWords = {
  caption: 'meter forbi sin egen hoveddør', dare: 'Ram længere forbi.', share: 'Jeg gik {n} m forbi min egen hoveddør. Ram længere forbi:',
  lines: `
[1-1] Han kunne bare have lænet sig.
[7-7] Han bor i nummer 7. Det kan man jo misforstå.
[100-100] På meteren. Det var ikke med vilje.
[1000-1000] På meteren. Nogen må have talt.
[1-49] Han skulle bare lige.
[1-49] Han vinkede, da han gik forbi.
[1-49] Han kan stadig lugte aftensmaden.
[1-49] Dørmåtten nåede kun at sige VEL.
[1-49] Naboen troede, det var med vilje.
[1-49] Det var tæt på. Det er det ikke mere.
[1-49] Døren nåede at sige pænt goddag.
[50-149] Han har sagt godnat til alle skraldespandene.
[50-149] Huset er gået ud for at lede.
[50-149] Aftensmaden var varm, da han kom forbi.
[50-149] Han siger, han tog den lange vej hjem. Lang var den.
[50-149] Han var hurtigt hjemme. Og hurtigt videre.
[101-149] 100 meter er en disciplin. Man plejer at stoppe.
[106-299] En fodboldbane er 105 m. Han scorede ikke.
[150-299] Et smut er længere, end man tror.
[150-299] Det hedder en omvej, når man kommer frem.
[150-299] Han spurgte en lygtepæl om vej. Den pegede ned.
[150-299] Huset kom efter ham. Det ramte han også forbi.
[150-299] Der er fire skridt fra lågen. Han tog nogle flere.
[220-599] Op gennem Rundetårn er der godt 200 m. Det ender da et sted.
[300-599] Døren står stadig åben. Det trækker.
[300-599] Derude hedder rundstykker noget andet.
[300-599] Pizzabuddet finder det ellers hver gang.
[300-599] Huset har flyttet sig tre gange for at hjælpe.
[300-599] Hatten ville gerne have vendt om.
[331-599] Eiffeltårnet er 330 m. Det er aldrig gået forkert.
[401-799] En omgang på stadion er 400 m. Så er man tilbage.
[600-999] Det er billigere at sende ham som pakke.
[600-999] Hans aftensmad er blevet morgenmad.
[600-999] Nu har huset også spurgt om vej.
[600-999] Han har fået en yndlingslygtepæl.
[600-999] Det var ikke en smutvej.
[600-999] Derude er det allerede i morgen.
[829-9999] Verdens højeste hus er 828 m. Det blev stående.
[1000-99999] Efter en kilometer tæller det som at flytte.
[1000-99999] Han er begyndt at tale dialekt.
[1000-99999] De lokale tror, han er derfra.
[1000-99999] Folk tager bussen så langt.
[1000-99999] Han havde nøglen i hånden hele vejen.
[1101-9999] Strøget er 1,1 km. Der er da butikker.
[1000-9999] Fire cifre. Ingen af dem har været så langt hjemmefra.
[20-99999] Frem og tilbage er {both} m. Han har klaret frem.
[] Døren var åben.
[] Han siger, det var huset, der gik.
[] Der var lys. Der var nummer på. Der var en måtte.
[] Han ville egentlig bare i seng.
[] Det havde været sværere med vilje.
`,
};

const FA: RecordWords = {
  caption: 'متر از خونه‌ی خودش جلو زده', dare: 'تو بیشتر جلو بزن، ببینم.', share: 'من {n} متر از خونه‌ی خودم جلو زدم. تو بیشتر جلو بزن، ببینم:',
  lines: `
[1-1] یه قدم برمی‌گشت، رسیده بود.
[7-7] خونه‌ش پلاک ۷ بود. فکر کرد یعنی ۷ متر اون‌ورتر.
[100-100] صد متر، نه یه وجب کمتر. خودش خبر نداره.
[1000-1000] هزار متر، نه یه وجب کمتر. کی وایساده شمرده؟
[1-49] سلام هم کرد. بعد رفت.
[1-49] تعارف کردیم بیاد تو. گفت مزاحم نمی‌شم.
[1-49] هنوز بوی شام به دماغش می‌خوره.
[1-49] گفت الان میام. ما هم باور کردیم.
[1-49] همسایه فکر کرد عمدیه.
[1-49] چراغ روشن بود. چشمش رو زد.
[46-149] برج آزادی ۴۵ متره. هیچ‌وقت هم گم نشده.
[50-149] گفت تو ترافیکم. پیاده بود.
[50-149] به همه‌ی سطل‌ها شب بخیر گفته.
[50-149] خونه رفته دنبالش.
[50-149] گفتیم بپیچ راست. پرسید راست کی؟
[50-149] شام گرم بود که رد شد.
[101-149] تو دوی صد متر، آخرش وای‌میسن.
[106-299] زمین فوتبال ۱۰۵ متره. گل هم نزد.
[150-299] کوچه‌ی خودمون تموم شد. رفت تو کوچه‌ی مردم.
[150-299] خونه اومد جلوش. از بغل اونم رد شد.
[150-299] تاکسی هم این‌قدر دور نمی‌زنه.
[150-299] از تیر چراغ آدرس پرسید. اونم سرش رو انداخت پایین.
[150-299] همیشه می‌گفت خونه‌مون سر راهه. راست می‌گفت.
[150-299] قرار بود چهار قدم راه باشه.
[300-599] در هنوز بازه. سوز میاد.
[300-599] خونه سه بار اومد جلوش. هر سه بار گفت ببخشید.
[300-599] چاییش سرد شد. یکی دیگه ریختیم.
[300-599] کسی مجبورش نکرد. همه‌ش کار خودشه.
[300-599] کلاهش می‌خواست برگرده.
[331-599] برج ایفل ۳۳۰ متره. از جلوی هیچ دری رد نشده.
[436-999] برج میلاد ۴۳۵ متره. اون سر جاش وایساده.
[600-999] با پست بفرستیمش ارزون‌تر درمیاد.
[600-999] شامش شد صبحونه.
[600-999] چایی سوم هم سرد شد.
[600-999] کد پستیش هم عوض شده.
[600-999] این دیگه میون‌بر نبود.
[600-999] حالا خونه داره آدرس می‌پرسه.
[829-9999] بلندترین برج دنیا ۸۲۸ متره. از جاش تکون نخورده.
[1000-99999] این دیگه پیاده‌روی نیست. اسباب‌کشیه.
[1000-99999] کم‌کم داره لهجه می‌گیره.
[1000-99999] این همه راه رفته، یه سوغاتی هم نگرفته.
[1000-99999] مردم این راه رو با اتوبوس می‌رن.
[1000-99999] اهل محل فکر می‌کنن بچه‌ی همون‌جاست.
[1000-9999] خیابون ولیعصر از اینم درازتره. هنوز جا داره.
[1000-9999] چهار رقمی شد. رقم‌ها هم پادرد گرفتن.
[20-99999] رفت و برگشتش {both} متره. رفتش رو رفته.
[] در باز بود.
[] می‌گه خونه جابه‌جا شده.
[] کلید هم دستش بود.
[] فقط می‌خواست بره بخوابه.
[] اگه عمدی بود، نمی‌تونست.
`,
};

export const RECORD: Record<Lang, RecordWords> = { en: EN, da: DA, fa: FA };
export const LINK = 'https://majidkabir.github.io/hik/play/';

export interface RecordLine { text: string; from: number; to: number }
export const MOST = 99999;
export const linesFor = (lang: Lang): RecordLine[] => RECORD[lang].lines.trim().split('\n').map(row => {
  const [, from = '', to = '', text = ''] = /^\[(?:(\d+)-(\d+))?\] (.+?)\s*$/.exec(row) ?? []; return { text, from: from ? +from : 1, to: to ? +to : MOST };
});
/** The narrower it is, the sooner it is said: what is only true of this record comes before what is always true. */
const weight = (l: RecordLine, n: number): number => (l.from === l.to ? 30 : l.to - l.from < 1000 ? 6 : n >= 600 && l.from >= 600 ? 6 : l.from > 1 ? 2.5 : 1.2);
/** All that can be said about this record, best first; always in the same order for the same number. `turn`: another one, until all have been. */
export function lineOf(lang: Lang, n: number, turn = 0): string {
  const all = linesFor(lang).filter(l => n >= l.from && n <= l.to).map((l, i) => ({ l, at: createRandom(n * 7919 + i * 104729)() ** (1 / weight(l, n)) })).sort((a, b) => b.at - a.at);
  return fillIn(lang, all[turn % all.length]!.l.text, n);
}
const inPersian = (lang: Lang, text: string): string => (lang === 'fa' ? persianDigits(text) : text);
export const fillIn = (lang: Lang, text: string, n: number): string => text.replace('{n}', () => inPersian(lang, String(n))).replace('{both}', () => inPersian(lang, String(n * 2)));
/** The one line and the link that go along with the picture. */
export const shareText = (lang: Lang, n: number): string => `${fillIn(lang, RECORD[lang].share, n)} ${LINK}?beat=${n}`;
/** What is said when somebody cannot see the picture. */
export const spoken = (lang: Lang, n: number, turn = 0): string => `${inPersian(lang, String(n))} ${RECORD[lang].caption}. ${lineOf(lang, n, turn)} ${RECORD[lang].dare}`;
