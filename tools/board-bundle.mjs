// The scoreboard's server as one file, and the old rules put away. Sends nothing anywhere.
//   node tools/board-bundle.mjs            server/out/hik-board.mjs, metadata.json (the first upload) and metadata-next.json (every later one)
//   node tools/board-bundle.mjs freeze     before a release that changes a rule: the rules as they are now, into server/rules/v<n>.mjs, with some walks that prove them
//   node tools/board-bundle.mjs check      do the rules here still end those walks in the same places? If not, RULES in src/core/shared.ts must go up
import { rolldown } from 'rolldown';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';

const at = path => fileURLToPath(new URL(`../${path}`, import.meta.url)), [what = 'bundle'] = process.argv.slice(2);
async function bundle(input, file, minify = true) {
  const b = await rolldown({ input: at(input), platform: 'neutral', logLevel: 'silent' });
  await b.write({ file: at(file), format: 'esm', minify, codeSplitting: false }); await b.close(); return readFileSync(at(file));
}
mkdirSync(at('server/out'), { recursive: true });

if (what === 'bundle') {
  const code = await bundle('server/cloudflare.ts', 'server/out/hik-board.mjs'), { default: worker, ...objects } = await import(pathToFileURL(at('server/out/hik-board.mjs')).href);
  const classes = ['NightObject', 'EverObject', 'ReplayObject']; if (typeof worker?.fetch !== 'function' || !classes.every(c => typeof objects[c] === 'function')) throw new Error('something is missing in the bundle');
  const same = { main_module: 'hik-board.mjs', compatibility_date: '2026-12-01', bindings: [['NIGHT', classes[0]], ['EVER', classes[1]], ['REPLAY', classes[2]]].map(([name, class_name]) => ({ type: 'durable_object_namespace', name, class_name })).concat([{ type: 'plain_text', name: 'PLAN', text: 'free' }]), keep_bindings: ['secret_text'] };
  writeFileSync(at('server/out/metadata.json'), `${JSON.stringify({ ...same, migrations: { new_tag: 'v1', new_sqlite_classes: classes } }, null, 2)}\n`);
  writeFileSync(at('server/out/metadata-next.json'), `${JSON.stringify(same, null, 2)}\n`);
  console.log(`server/out/hik-board.mjs: ${code.length} bytes, ${gzipSync(code).length} packed (the free plan allows 3 MB)`);
} else {
  const now = await bundle('src/core/referee.ts', 'server/out/referee.mjs').then(() => import(pathToFileURL(at('server/out/referee.mjs')).href)), n = now.RULES, golden = at(`server/rules/v${n}.json`);
  if (what === 'freeze') {
    const b = await rolldown({ input: 'entry', platform: 'neutral', logLevel: 'silent', plugins: [{ name: 'entry', resolveId: id => (id === 'entry' ? at('src/entry.ts') : null), load: id => (id === at('src/entry.ts') ? "export * from './core/shared'; export * from './core/bot';" : null) }] });
    await b.write({ file: at('server/out/players.mjs'), format: 'esm' }); await b.close();
    const { createShared, createBot, CLUMSY, PRACTISED } = await import(pathToFileURL(at('server/out/players.mjs')).href), walks = [];
    for (let i = 0; walks.length < 40; i++) { const g = createShared(20_900 + i), bot = createBot(g, i % 2 ? CLUMSY : PRACTISED, i + 1); while (!g.walk.ending && g.walk.steps < 72_000) { bot.play(); g.step(); g.drainEvents(); } if (g.walk.ending) walks.push({ night: g.walk.night, steps: g.walk.steps, touches: g.walk.touches, metres: g.walk.ending.metres }); }
    writeFileSync(golden, `${JSON.stringify(walks)}\n`); await bundle('src/core/referee.ts', `server/rules/v${n}.mjs`); console.log(`rules ${n} are put away, with ${walks.length} walks`);
  } else if (what === 'check') {
    if (!existsSync(golden)) { console.log(`rules ${n} have not been released yet: nothing to compare`); process.exit(0); }
    const wrong = JSON.parse(readFileSync(golden, 'utf8')).filter(w => now.startRerun(w.night, n, w.touches, w.steps).go(Infinity).metres !== w.metres).length;
    if (wrong) { console.error(`${wrong} walks end somewhere else than when rules ${n} were released: raise RULES in src/core/shared.ts, and put the old ones into server/rules.ts (server/README.md)`); process.exit(1); }
    console.log(`the rules are still number ${n}`);
  } else throw new Error(`what is ${what}?`);
}
