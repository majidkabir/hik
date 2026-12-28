// After the first deployment: can Cloudflare's free plan walk a long walk again in one go? Asks the owner's door to do it and says how long it took. Shows nobody anything, keeps nothing.
//   BOARD_ADMIN=... node tools/board-measure.mjs https://hik-board.majidkabir.workers.dev
import { rolldown } from 'rolldown';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const [address] = process.argv.slice(2), secret = process.env.BOARD_ADMIN; if (!address || !secret) { console.error('BOARD_ADMIN=... node tools/board-measure.mjs <address>'); process.exit(1); }
const root = fileURLToPath(new URL('..', import.meta.url)), dir = mkdtempSync(join(tmpdir(), 'hik-measure-')), entry = join(root, 'server/entry.ts');
const b = await rolldown({ input: 'entry', platform: 'node', logLevel: 'silent', plugins: [{ name: 'entry', resolveId: id => (id === 'entry' ? entry : null), load: id => (id === entry ? ['shared', 'bot'].map(f => `export * from ${JSON.stringify(join(root, 'src/core', f))};`).join('\n') : null) }] });
await b.write({ file: join(dir, 'm.mjs'), format: 'esm' }); await b.close(); const m = await import(pathToFileURL(join(dir, 'm.mjs')).href); rmSync(dir, { recursive: true });
const night = m.nightOf(Date.now()), once = async (what, data) => (await fetch(`${address}/v1/admin`, { method: 'POST', body: JSON.stringify({ secret, night: `${night}.${m.RULES}`, what, data }) })).json();
async function ask(what, data) { for (let i = 0; ; i++) { const a = await once(what, data); if (a.error !== 'sign' || i > 15) return a; await new Promise(r => setTimeout(r, 5000)); } } // a new key takes a moment to get everywhere
for (const seconds of [60, 250, 600]) { // the perfect player walks so far, and then takes his thumb away
  const g = m.createShared(night), bot = m.createBot(g, m.PERFECT, 1); while (!g.walk.ending) { if (g.walk.steps < seconds * 120) bot.play(); else if (g.run.finger) g.release(); g.step(); g.drainEvents(); }
  const { ms, slice, result, error } = await ask('measure', { touches: g.walk.touches, steps: g.walk.steps });
  if (error || !result?.ok || result.ending.metres !== g.walk.ending.metres) process.exitCode = 1; // so that a job that asks turns red
  console.log(`${(g.walk.steps / 120).toFixed(0)} s: ${error ?? `${ms} ms there and back, in pieces of at most ${slice} steps, ${result?.ok ? (result.ending.metres === g.walk.ending.metres ? 'the same last digit' : 'ANOTHER RESULT') : `NOT DONE (${JSON.stringify(result)})`}`}`);
}
console.log('state', await ask('state', {}));
