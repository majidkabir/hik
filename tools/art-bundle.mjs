// Loads a TypeScript file of src/art in Node, without a dev server.
import { rolldown } from 'rolldown';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
export async function load(...files) {
  const dir = mkdtempSync(join(tmpdir(), 'hik-art-')), out = [];
  for (const [i, input] of files.entries()) { const b = await rolldown({ input, logLevel: 'silent' }), file = join(dir, `m${i}.mjs`); await b.write({ file, format: 'esm', codeSplitting: false }); await b.close(); out.push(await import(pathToFileURL(file).href)); }
  return out;
}
