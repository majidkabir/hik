// node tools/site-build.mjs: writes store/site/site.js. The names and the metres come from the game, so the page cannot say anything else than the street does.
import { build } from 'vite'; import { readFileSync, rmSync, writeFileSync } from 'node:fs';
const run = async (entry, formats, define = {}) => { const r = await build({ configFile: false, publicDir: false, logLevel: 'error', define, build: { write: false, target: 'es2022', minify: formats[0] === 'iife', lib: { entry, formats, name: 'site' } } }); return (Array.isArray(r) ? r[0] : r).output[0].code; };
const load = async (code) => { const at = 'tools/site-things.tmp.ts'; writeFileSync(at, code); try { return await import(`data:text/javascript;base64,${Buffer.from(await run(at, ['es'])).toString('base64')}`); } finally { rmSync(at); } };
const { FRESH, FRESH_IDS, en, da, fa, RULES } = await load(`export { FRESH, FRESH_IDS } from '../src/core/tuning'; export { RULES } from '../src/core/shared'; export { FURTHER as en } from '../src/content/further.en'; export { FURTHER as da } from '../src/content/further.da'; export { FURTHER as fa } from '../src/content/further.fa';`);
const things = FRESH_IDS.map(id => [id, FRESH[id].from, en[id].name, da[id].name, fa[id].name]).sort((a, b) => a[1] - b[1]);
for (const [id] of things) readFileSync(`store/site/street/${id}.webp`); // every one of them has had its picture taken
writeFileSync('store/site/site.js', await run('tools/site.ts', ['iife'], { THINGS: JSON.stringify(things), RULES_NOW: String(RULES) }));
console.log(`${things.length} things, ${readFileSync('store/site/site.js').length} bytes`);
