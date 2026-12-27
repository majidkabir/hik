// The words for the hundred further things: all there in three languages, short enough, spelt as the rest of the game, and each language written for itself.
import { beforeAll, describe, expect, it } from 'vitest';
import { glyph, learn } from '../src/art/lettering';
import { isPersian } from '../src/art/persian';
import { FURTHER as EN } from '../src/content/further.en';
import { FURTHER as DA } from '../src/content/further.da';
import { FURTHER as FA } from '../src/content/further.fa';
import { TEXT_KEYS, translate } from '../src/content/strings';

// The ids of /briefs/things-100.md, in the order of the street
const IDS = ('cat sprinkler skateboard pigeons dog mattress football puddle cyclist yawn hose parrot cement newspaper '
  + 'otherway gate pram trolley crossing seesaw flowers sofa lead watchman squeak mower letterbox leaves kite cure '
  + 'underpass trampoline alarm boom beachball bags scaffold balloons duckling bucket blower stairs photo geese scooters '
  + 'pairs paperboy steam swing garage gnomes otherhik fog bus drone bubble band castle carpet feather plank revolving fountain springs walkway '
  + 'wedding crystal sweeper drawbridge snail torch yesterday moles drum wind roofs followers icecream skates film '
  + 'marathon arcade zebra neon musician gum owl cold scarecrow queue '
  + 'statue lampsabed moon hand eraser desk everything preben joggerwalks house').split(' ');
// Landmarks and nights: something is written on the pavement when he gets there
const SEEN = ['otherway', 'underpass', 'pairs', 'wedding', 'marathon', 'statue', 'lampsabed', 'moon', 'hand', 'eraser', 'desk', 'everything', 'preben', 'joggerwalks', 'house'];
const MAX = { name: 24, excuse: 60, note: 60, seen: 40 };

type Thing = { name: string; excuses: string[]; note: string; seen?: string };
const LANGS = { en: EN, da: DA, fa: FA } as const;
type Lang = keyof typeof LANGS;
/** Every line of a language, with where it stands. */
function lines(lang: Lang): { at: string; kind: keyof typeof MAX; text: string }[] {
  return Object.entries(LANGS[lang] as Record<string, Thing>).flatMap(([id, t]) => [
    { at: `${lang} ${id} name`, kind: 'name' as const, text: t.name },
    ...t.excuses.map((text, i) => ({ at: `${lang} ${id} excuse ${i + 1}`, kind: 'excuse' as const, text })),
    { at: `${lang} ${id} note`, kind: 'note' as const, text: t.note },
    ...(t.seen === undefined ? [] : [{ at: `${lang} ${id} seen`, kind: 'seen' as const, text: t.seen }]),
  ]);
}
const each = (run: (lang: Lang) => void): void => { for (const lang of Object.keys(LANGS) as Lang[]) run(lang); };
const length = (text: string): number => [...text.replace(/\u200c/g, '')].length; // a half space takes no room

beforeAll(() => learn('fa'));

describe('the hundred further things', () => {
  it('are a hundred, each with its own id', () => { expect(IDS).toHaveLength(100); expect(new Set(IDS).size).toBe(100); });
  it('are all there in English, Danish and Persian, and nothing else is', () => each(lang => expect(Object.keys(LANGS[lang]).sort(), lang).toEqual([...IDS].sort())));
  it('have a name, exactly three excuses and a note each', () => each(lang => {
    for (const id of IDS) {
      const t = (LANGS[lang] as Record<string, Thing>)[id]!;
      expect(Object.keys(t).sort(), `${lang} ${id}`).toEqual(SEEN.includes(id) ? ['excuses', 'name', 'note', 'seen'] : ['excuses', 'name', 'note']);
      expect(t.excuses, `${lang} ${id}`).toHaveLength(3);
    }
  }));
  it('have a line for the pavement at the landmarks and the nights, and only there', () => each(lang => {
    for (const id of IDS) expect(typeof (LANGS[lang] as Record<string, Thing>)[id]!.seen, `${lang} ${id}`).toBe(SEEN.includes(id) ? 'string' : 'undefined');
  }));
  it('are never empty, never padded, and never over their length', () => each(lang => {
    for (const { at, kind, text } of lines(lang)) {
      expect(text.trim().length, at).toBeGreaterThan(0);
      expect(text, at).toBe(text.trim()); expect(text, at).not.toMatch(/ {2}|\n|\t/);
      expect(length(text), `${at}: ${text}`).toBeLessThanOrEqual(MAX[kind]);
    }
  }));
  it('are called something of one to three words, without a full stop', () => each(lang => {
    for (const { at, kind, text } of lines(lang)) if (kind === 'name') { expect(text.split(' ').length, `${at}: ${text}`).toBeLessThanOrEqual(3); expect(text, at).not.toMatch(/[.!?؟]$/); }
  }));
  it('end like a sentence everywhere else', () => each(lang => {
    for (const { at, kind, text } of lines(lang)) if (kind !== 'name') expect(text, at).toMatch(/[.?؟]$/);
  }));
});

describe('each language for itself', () => {
  it('says nothing twice: no line stands at two things, or twice at one', () => each(lang => {
    const seen = new Map<string, string>();
    for (const { at, text } of lines(lang)) { expect(seen.get(text), `${at} = ${seen.get(text)}: ${text}`).toBeUndefined(); seen.set(text, at); }
  }));
  it('is not carried over: no English or Danish line stands unchanged in another language', () => {
    const all = (lang: Lang): Map<string, string> => new Map(lines(lang).map(l => [l.text, l.at]));
    const en = all('en'), da = all('da'), fa = all('fa');
    for (const [text, at] of en) { expect(da.get(text), `${at} = ${da.get(text)}: ${text}`).toBeUndefined(); expect(fa.get(text), at).toBeUndefined(); }
    for (const [text, at] of da) expect(fa.get(text), at).toBeUndefined();
  });
  it('does not repeat a line that the game already has', () => each(lang => {
    const wired = (key: string): boolean => { const t = (LANGS[lang] as Record<string, Thing>)[key.split('.')[1] ?? '']; return !!t && [t.name, t.note, ...t.excuses].includes(translate(lang, key)); }; // the game's own copy of these very lines, once a thing is built (worded() in strings.ts)
    const old = new Set(TEXT_KEYS.filter(key => !wired(key)).map(key => translate(lang, key)));
    for (const { at, text } of lines(lang)) expect(old.has(text), `${at}: ${text}`).toBe(false);
  }));
  it('leaves the only exclamation mark to the jogger, and to the parrot that learnt from her', () => each(lang => {
    const morning = { en: '"Morning!"', da: '"Godmorgen!"', fa: 'صبح بخیر!' }[lang];
    for (const { at, text } of lines(lang)) {
      const rest = text.split(morning).join('');
      expect(rest, `${at}: ${text}`).not.toContain('!');
      if (rest !== text) expect(at, text).toMatch(/ (parrot|joggerwalks) /);
    }
  }));
  it('never names drink, and nobody is drunk or sober', () => {
    const words: Record<Lang, RegExp> = {
      en: /\b(drunk|sober|drink\w*|drank|beer|wine|pub|bar|booze|tipsy|pint|whisky|hangover|nightcap|tight)\b/i,
      da: /\b(fuld\w*|ædru|drik\w*|drak|øl|øllet|vin|vinen|værtshus\w*|bodega\w*|snaps\w*|tømmermænd|stiv|bajer\w*|en lille en|fjer på|kæp i øret)\b/i,
      fa: /مست|هشیار|هوشیار|مشروب|عرق|شراب|آبجو|خمار|پیاله|پاتیل|شنگول|تلوتلو|میخونه/,
    };
    each(lang => { for (const { at, text } of lines(lang)) expect(text, at).not.toMatch(words[lang]); });
  });
  it('can be written in the hand of the game: no letter that nobody has drawn', () => each(lang => {
    for (const { at, text } of lines(lang)) for (const c of text) if (!/[ \u200c]/.test(c)) expect(isPersian(c) || !!glyph(c), `${at}: ${c} (${c.codePointAt(0)!.toString(16)})`).toBe(true);
  }));
});

describe('the Persian lines', () => {
  const fa = lines('fa');
  it('hold Persian letters, Persian digits and Persian stops only: no Latin digit, no Arabic ي or ك, no vowel marks', () => {
    for (const { at, text } of fa) {
      expect(text, at).not.toMatch(/[0-9٠-٩]/); expect(text, at).not.toMatch(/[يكىةۀؤأإ]/); expect(text, at).not.toMatch(/[A-Za-z]/);
      expect(text, `${at}: ${text}`).toMatch(/^[آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیئء۰-۹ \u200c.:،؟!]+$/);
    }
  });
  it('use the half space only where it joins two letters, and hold می, ها, تر and خان on to their word with it', () => {
    for (const { at, text } of fa) {
      expect(text, `${at}: ${text}`).not.toMatch(/^[\u200c ]|[\u200c ]$| {2}|[^\u0621-\u06cc]\u200c|\u200c[^\u0621-\u06cc]|[ادذرزژوآ]\u200c| [.:،؟!]|[.:،؟!][^ ]/);
      expect(text, `${at}: ${text}`).not.toMatch(/(^| )(ن?می|بی|ها|های|هام|تر|ترین|خان) /);
    }
  });
  it('are two sentences at most, because no more than two are stood under each other', () => {
    for (const { at, text } of fa) expect(text.match(/[.؟!](?= )/g)?.length ?? 0, `${at}: ${text}`).toBeLessThanOrEqual(1);
  });
  it('keep to the spellings of docs/PERSIAN.md', () => {
    for (const { at, text } of fa) {
      expect(text, at).not.toMatch(/وایستا|وایمیس|خانم|از روی |هوشنگ\u200cخانه|اعلامیه|کوچهٔ/);
      expect(text, `${at}: a line that begins with در and a noun reads as "in"`).not.toMatch(/^در (?!رو |هم |که )/);
    }
  });
  it('call Preben هوشنگ‌خان, and nothing else', () => {
    for (const id of IDS) { const said = [FA[id]!.name, ...FA[id]!.excuses, FA[id]!.note, FA[id]!.seen ?? ''].join(' '); if (/هوشنگ/.test(said)) expect(said.match(/هوشنگ(?!\u200cخان)/), id).toBeNull(); }
    expect(lines('en').filter(l => /Preben/.test(l.text)).length).toBeGreaterThan(0); expect(lines('da').filter(l => /Preben/.test(l.text)).length).toBeGreaterThan(0);
  });
});
