// The real game code, bundled for the checks in this folder.
import { rolldown } from 'rolldown';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

export async function loadCore() {
  const core = join(fileURLToPath(new URL('..', import.meta.url)), 'src/core/'), dir = mkdtempSync(join(tmpdir(), 'hik-'));
  const names = ['tuning', 'physics', 'gaps', 'street', 'game', 'bot', 'pace', 'way', 'sizes', 'things', 'run', 'camera', 'random', 'evening', 'wishes', 'wisher', 'home', 'live'];
  const entry = join(dir, 'entry.ts');
  const bundle = await rolldown({ input: 'entry', platform: 'node', plugins: [{ name: 'entry', resolveId: id => (id === 'entry' ? entry : null), load: id => (id === entry ? [...names, '../content/tonight', '../content/wishes'].map(n => `export * from ${JSON.stringify(core + n)};`).join('\n') : null) }] });
  await bundle.write({ file: join(dir, 'core.mjs') });
  const c = await import(pathToFileURL(join(dir, 'core.mjs')).href);
  rmSync(dir, { recursive: true });
  return c;
}
