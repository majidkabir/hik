// How much does the scoreboard's server cost? The real code (server/), in a process of its own with node:sqlite, and phones that sign, walk in real time and send, at the evening peak of so many players a day.
//   node tools/board-load.mjs [players=25000] [minutes=5] [lying=100000]      lying: people who have a place already when it begins
// Everything on Cloudflare runs in several places; here it is one process and one thread, so the processor time is the sum of all of them.
import { rolldown } from 'rolldown';
import { fork } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)), WALKS = 10, PEAK = 4, READS = 4; // a day, of one player; times the average; lists that he fetches in a day
async function load(dir) {
  const files = ['server/node', 'server/pages', 'src/core/shared', 'src/core/bot', 'src/core/tape'], b = await rolldown({ input: 'entry', platform: 'node', logLevel: 'silent', plugins: [{ name: 'entry', resolveId: id => (id === 'entry' ? join(root, 'server/entry.ts') : null), load: id => (id === join(root, 'server/entry.ts') ? files.map(f => `export * from ${JSON.stringify(join(root, f))};`).join('\n') : null) }] });
  await b.write({ file: join(dir, 'board.mjs'), format: 'esm' }); await b.close(); return import(pathToFileURL(join(dir, 'board.mjs')).href);
}

if (process.argv[2] === 'serve') {
  const dir = process.argv[3], { createLocal, listen } = await import(pathToFileURL(join(dir, 'board.mjs')).href), server = await listen(createLocal({ secret: 'only for the load test, only for it', folder: join(dir, 'db'), alarms: true, settings: { requests: 0, objects: 0, rows: 0, reads: 0 } }), 0, '127.0.0.1', q => String(q.headers['x-phone'])); // every phone has an address of its own here
  process.send({ port: server.address().port }); let most = 0; setInterval(() => { most = Math.max(most, process.memoryUsage().rss); }, 500).unref();
  process.on('message', m => { if (m === 'how') { const { user, system } = process.cpuUsage(); process.send({ cpu: (user + system) / 1000, rss: Math.max(most, process.memoryUsage().rss) }); } else process.exit(0); });
} else {
  const [players = 25_000, minutes = 5, lying = 100_000] = process.argv.slice(2).map(Number), dir = mkdtempSync(join(tmpdir(), 'hik-load-')), { mkdirSync } = await import('node:fs'); mkdirSync(join(dir, 'db'));
  const m = await load(dir), night = m.nightOf(Date.now()), perSecond = players * WALKS / 86_400 * PEAK;
  console.log(`${players} players a day with ${WALKS} walks each: ${perSecond.toFixed(1)} walks a second at the peak. ${minutes} minutes of it, with ${lying} people lying there already`);
  // real walks of tonight, by simulated thumbs, as long as they happen to be, up to five minutes
  const walks = []; for (let i = 0; walks.length < 150; i++) { const g = m.createShared(night), bot = m.createBot(g, i % 2 ? m.CLUMSY : m.PRACTISED, i + 1); while (!g.walk.ending && g.walk.steps < 34_000) { bot.play(); g.step(); g.drainEvents(); } if (g.walk.ending) walks.push({ steps: g.walk.steps, touches: g.walk.touches, metres: g.walk.ending.metres }); }
  const mean = walks.reduce((n, w) => n + w.steps / 120, 0) / walks.length; console.log(`walks of ${mean.toFixed(0)} s on average, ${(walks.reduce((n, w) => n + w.touches.length, 0) / walks.length).toFixed(0)} letters of touches`);
  { // the people who are there already
    const seedling = m.createLocal({ secret: 'x'.repeat(32), folder: join(dir, 'db') }); await seedling.ask('night', `${night}.${m.RULES}`, 'list'); await seedling.ask('ever', 'ever', 'state'); seedling.close();
    const { createPages } = m, metres = i => 5 - 120 * Math.log(1 - (i + 0.5) / lying), kid = i => `seed${String(i).padStart(18, '0')}`, id = i => `s${String(i).padStart(11, '0')}`, person = i => ({ kid: kid(i), id: id(i), roll: 0, metres: metres(i), by: 'bin', at: 1 }), all = Array.from({ length: lying }, (_, i) => kid(i));
    for (const [file, sql, of] of [[`night.${night}.${m.RULES}`, 'INSERT INTO people (kid, steps, touches, changed) VALUES (?, 9000, ?, 0)', i => ({ ...person(i), print: '', nonce: '', busy: 0, held: 0, wrong: 0, out: false, changed: 0 })], ['ever.ever', 'INSERT INTO tapes VALUES (?, 9000, ?)', i => ({ ...person(i), night, rules: m.RULES, nights: { [`${night}.${m.RULES}`]: 50 }, out: 0, seen: Date.now() })]]) {
      const db = m.openSql(join(dir, 'db', `${file}.db`)); db.run('BEGIN'); for (let i = 0; i < lying; i++) db.run(sql, kid(i), walks[i % walks.length].touches); createPages(db, k => of(Number(k.slice(4)))).save(all); db.run('COMMIT'); db.close();
    }
  }
  const size = () => readdirSync(join(dir, 'db')).reduce((n, f) => n + statSync(join(dir, 'db', f)).size, 0), child = fork(fileURLToPath(import.meta.url), ['serve', dir]), next = () => new Promise(r => child.once('message', r)), { port } = await next(), how = async () => { const p = next(); child.send('how'); return p; };
  const url = `http://127.0.0.1:${port}`, took = {}, answers = {}; let requests = 0, open = 0;
  const call = async (what, path, body, who = `10.${requests >> 16 & 255}.${requests >> 8 & 255}.${requests & 255}`) => { const from = performance.now(); requests++; try { const r = await fetch(url + path, body === undefined ? { headers: { 'x-phone': who } } : { method: 'POST', body, headers: { 'x-phone': who } }), a = await r.json(); const k = `${what} ${a.error ?? a.state ?? 'good'}`; answers[k] = (answers[k] ?? 0) + 1; return a; } catch (e) { answers[`${what} failed`] = (answers[`${what} failed`] ?? 0) + 1; return {}; } finally { (took[what] ??= []).push(performance.now() - from); } };
  const KIND = { name: 'ECDSA', namedCurve: 'P-256' }, SIGN = { name: 'ECDSA', hash: 'SHA-256' };
  async function phone(w, sends) {
    open++; const pair = await crypto.subtle.generateKey(KIND, false, ['sign', 'verify']), key = Buffer.from(await crypto.subtle.exportKey('raw', pair.publicKey)).toString('base64url');
    const post = async (what, form) => { const json = JSON.stringify({ key, ...form }); return call(what, `/v1/${what}`, `${Buffer.from(await crypto.subtle.sign(SIGN, pair.privateKey, Buffer.from(`/v1/${what}\n${json}`))).toString('base64url')}.${json}`); };
    const { ticket } = await post('ticket', { night, rules: m.RULES }); await new Promise(r => setTimeout(r, w.steps / 120 * 1000));
    if (sends) await post('end', { ticket, steps: w.steps, touches: w.touches, marks: [], hint: w.metres, roll: 0 });
    open--;
  }
  await call('list', `/v1/list/tonight/${m.RULES}`); await call('list', '/v1/list/ever');
  const idle = await how(), before = size(), improving = Array.from({ length: WALKS }, (_, i) => 1 / (i + 1)).reduce((a, b) => a + b) / WALKS; // of ten walks in any order so many are the best so far
  let n = 0, sent = 0, walked = 0, read = 0; const start = performance.now(), end = start + minutes * 60_000; Object.keys(took).forEach(k => { delete took[k]; }); requests = 0;
  while (performance.now() < end) { await new Promise(r => setTimeout(r, 20)); const due = (performance.now() - start) / 1000 * perSecond; while (n < due) { const w = walks[Math.floor(Math.random() * walks.length)], sends = Math.random() < improving; if (sends) { sent++; walked += w.steps / 120; } n++; void phone(w, sends); } while (read < due * READS / WALKS) { read++; void call('list', ['/v1/list/week', '/v1/list/ever', `/v1/list/tonight/${m.RULES}`][read % 3]); } }
  const busy = await how(), seconds = (performance.now() - start) / 1000, cpu = busy.cpu - idle.cpu; // while it is at its fullest, and not while the last ones come in
  while (open) await new Promise(r => setTimeout(r, 200)); const last = await how();
  const p = (l, q) => l.sort((a, b) => a - b)[Math.floor(q * (l.length - 1))].toFixed(0), scale = 100_000 / players, all = last.cpu - idle.cpu;
  console.log(`${n} walks, ${sent} sent and walked again (${(walked / sent).toFixed(0)} s each), ${requests} requests; answers`, answers);
  for (const [k, l] of Object.entries(took)) console.log(`  ${k}: half of them in ${p(l, 0.5)} ms, 95 of 100 in ${p(l, 0.95)}, the slowest ${p(l, 1)}`);
  console.log(`processor: ${(cpu / seconds / 10).toFixed(0)}% of one while it ran; ${(all / n).toFixed(1)} ms for each walk, ${(all / sent).toFixed(0)} ms for each that is sent. Memory: ${(last.rss / 1e6).toFixed(0)} MB at most (${(idle.rss / 1e6).toFixed(0)} before). Disk: ${(before / 1e6).toFixed(0)} MB with ${lying} people`);
  console.log(`for 100,000 players a day: ${(all / n * 1e6 / 3.6e6).toFixed(1)} hours of one processor a day, ${(all / n * 100_000 * WALKS / 86_400 * PEAK / 1000).toFixed(2)} processors at the peak (times ${scale})`);
  child.kill(); rmSync(dir, { recursive: true });
}
