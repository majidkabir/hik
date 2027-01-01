// The game for the watch in one file: node watch/build.mjs <out.js>. The sounds are brought along, so what makes them stays at home (watch/src/baked.ts).
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
const here = f => fileURLToPath(new URL(f, import.meta.url));
await build({ entryPoints: [here('src/main.ts')], bundle: true, minify: true, format: 'iife', target: 'es2022', outfile: process.argv[2], logLevel: 'warning', metafile: !!process.env.SIZES,
  plugins: [{ name: 'baked', setup: b => b.onResolve({ filter: /\/bake$/ }, () => ({ path: here('src/baked.ts') })) },
    { name: 'pages', setup: b => b.onResolve({ filter: /^\.\/street$/ }, a => (/app[\\/]tonight\.ts$/.test(a.importer) ? { path: here('src/nopages.ts') } : undefined)) }] }).then(r => { if (r.metafile) for (const [f, { bytesInOutput: n }] of Object.entries(Object.values(r.metafile.outputs)[0].inputs).sort((a, b) => b[1].bytesInOutput - a[1].bytesInOutput).slice(0, 30)) console.log(n, f); });
