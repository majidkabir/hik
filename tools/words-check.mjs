// The words of the shop window: limits, double search words, and what Apple or we do not want in them. node tools/words-check.mjs
import { readFileSync } from 'node:fs';
const read = (f) => JSON.parse(readFileSync(new URL(`../store/${f}`, import.meta.url), 'utf8'));
const pages = read('locales.json'), gallery = read('captions/gallery.json'), LIMITS = { name: 30, subtitle: 30, keywords: 100, promotionalText: 170, description: 4000 };
const BANNED = new Set('game games app apps free best spil spiel spiele spel spill spelletje jeu jeux juego juegos gioco giochi jogo jogos gratis kostenlos gratuit'.split(' '));
const DRINK = /\b(beers?|drunk|tipsy|alcohol|øl|fuld|bier|betrunken|öl|full|bière|ivre|cerveza|borracho|birra|ubriaco|cerveja|bêbado)\b/iu;
const NAMES = [['doodle', 'jump'], ['silly', 'walk'], ['geometry', 'dash'], ['crossy', 'road'], ['temple', 'run'], ['subway'], ['flappy']]; // other games
const flat = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, ''), words = (s) => flat(s).match(/[\p{L}\d]+/gu) ?? [];
const one = (a, b) => a === b || [['', 's'], ['', 'es'], ['', 'e'], ['', 'er'], ['', 'en'], ['', 'n']].some(([x, y]) => a + x === b + y || b + x === a + y);
let bad = 0; const no = (...t) => { bad++; console.log('PROBLEM', ...t); };
for (const [at, p] of Object.entries(pages)) {
  for (const [k, max] of Object.entries(LIMITS)) if (!p[k] || [...p[k]].length > max) no(at, k, [...(p[k] ?? '')].length, 'of', max);
  const keys = p.keywords.split(','), shown = words(p.name + ' ' + p.subtitle), all = [...shown, ...keys.map(flat)];
  keys.forEach((k, i) => {
    if (/\s/.test(k) || !k) no(at, 'space or nothing in', `"${k}"`);
    if (BANNED.has(k)) no(at, 'not wanted:', k);
    for (const w of [...shown, ...keys.slice(0, i).map(flat)]) if (one(flat(k), w)) no(at, 'twice:', k, w);
  });
  for (const w of shown) if (BANNED.has(w)) no(at, 'not wanted:', w);
  for (const n of NAMES) if (n.every((w) => all.includes(w))) no(at, 'somebody else\'s name:', n.join(' '));
  const text = Object.values(p).join('\n'), rest = Object.values({ ...p, description: p.description.replace(/\n\n[^\n]*$/, '') }).join('\n'); if (DRINK.test(rest)) /* the last line says why it is 18+ */ no(at, 'drink'); if (/https?:|www\.|[€$£]/.test(text)) no(at, 'address or price');
  if (!gallery[p.pictures]) no(at, 'no captions');
  console.log(at.padEnd(6), Object.keys(LIMITS).map((k) => [...p[k]].length).join(' / ').padEnd(28), p.name, '|', p.subtitle);
}
for (const [at, c] of Object.entries(gallery)) {
  if (c.length !== 10 || c.slice(0, 3).map((s) => s[0]).join('') !== 'HIK') no(at, 'captions: ten, and the first three begin with H, I, K');
  if (c[8].split('\n').length !== 2) no(at, 'the poster needs two lines'); if (DRINK.test(c.join(' '))) no(at, 'drink');
}
process.exit(bad ? 1 : 0);
