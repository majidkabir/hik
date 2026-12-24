// What do the posters say? Plays real walks with the test bot and prints their posters as text, to be read by somebody.
//   node tools/lost-check.mjs [en|da|fa] [how many]          posters to read
//   node tools/lost-check.mjs all                            only the checks: every line can happen, fits on the paper, and none comes too often
import { rolldown } from 'rolldown';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)), dir = mkdtempSync(join(tmpdir(), 'hik-'));
await (await rolldown({ input: 'entry', platform: 'node', plugins: [{ name: 'entry', resolveId: id => (id === 'entry' ? join(dir, 'entry.ts') : null), load: id => (id === join(dir, 'entry.ts') ? ['tools/lost-walk', 'src/content/lost', 'src/content/tonight', 'src/art/lettering', 'src/app/moments'].map(n => `export * from ${JSON.stringify(root + n)};`).join('\n') : null) }] })).write({ dir });
const c = await import(pathToFileURL(join(dir, 'entry.js')).href);
await c.learnPersian(); rmSync(dir, { recursive: true });

const what = process.argv[2] ?? 'en', many = +process.argv[3] || 100, langs = what === 'all' ? ['en', 'da', 'fa'] : [what];
const numbers = (w, s) => c.numbersOf(w.told, s.view.house?.keyCm && Math.round(s.view.house.keyCm));
const walks = []; for (let seed = 1; walks.length < (what === 'all' ? 600 : many); seed++) { const w = c.walk(seed); if (w) walks.push(w); }
const problems = [];
for (const lang of langs) {
  const L = c.LOST[lang], used = new Map(), last = []; let least = 99;
  for (const w of walks) {
    const s = c.pickShot(w.shots, w.told.seed), said = c.choose(lang, w.told, s.id, new Set(last)), n = numbers(w, s), text = said.map((t, i) => (i === 3 ? L.if : '') + c.fill(lang, t, n));
    last.push(...said); while (last.length > 20) last.shift();
    for (const t of new Set(said)) used.set(t, (used.get(t) ?? 0) + 1);
    text.forEach((t, i) => { if (/\{|undefined|NaN/.test(t)) problems.push(`${lang}: ${t}`); if (i > 3) return; const size = Math.min(18, 18 * 286 / c.measureText(t, 18, { weight: 0.125 }).width); least = Math.min(least, size); if (size < 14.6) problems.push(`${lang}: too long (${size.toFixed(1)}): ${t}`); });
    if (what !== 'all') console.log(`${text.slice(0, 3).join('\n')}\n  ${text[3]}${text[4] ? `     (${text[4]})` : ''}\n      ${w.told.far} m, ${w.told.by}, picture ${s.id}${w.told.tonight ? `, ${w.told.tonight}` : ''}\n`);
  }
  const all = ['first', 'middle', 'found', 'notes', 'whole'].map(k => [k, c.linesOf(L[k]).map(l => l.text)]);
  for (const [k, list] of all) { const never = list.filter(t => !used.has(k === 'middle' || k === 'whole' ? t.split(' / ')[0] : t)); console.log(`${lang} ${k}: ${list.length} lines${what === 'all' && never.length ? `, ${never.length} not seen in ${walks.length} walks: ${never.join(' | ')}` : ''}`); }
  const often = [...used].sort((a, b) => b[1] - a[1]).slice(0, 6); console.log(`${lang} most often: ${often.map(([t, n]) => `${(100 * n / walks.length).toFixed(0)}% ${t}`).join(' | ')}; smallest writing ${least.toFixed(1)}`);
}
if (problems.length) { console.log([...new Set(problems)].join('\n')); process.exitCode = 1; }
