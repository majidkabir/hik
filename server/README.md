# Tonight's street: the server

Every night (from 12:00 UTC) there is one street for everybody. A phone sends the touches of a walk, never a score. This server walks the walk again with the game's own rules (`src/core`) and finds the metres itself. Only walks that it has walked again are ever shown to anybody.

It runs as one Cloudflare Worker with SQLite-backed Durable Objects. The same code runs in Node with `node:sqlite` (`node.ts`): in the tests, in the load test, and on a machine of our own one day. No packages.

| File | What |
|---|---|
| `door.ts` | the Worker: form, signature, ticket, clock, rate limits, lists kept for some seconds. It writes nothing down; tickets are sealed and carried by the phone |
| `night.ts` | one object per night and rules version: who lies where |
| `ever.ts` | one object: the week, ever, and what the day has cost |
| `pages.ts`, `order.ts` | everybody in a few big rows, because the free plan counts every row that is read; everybody in order |
| `replay.ts` | a few objects that walk walks again, in slices |
| `src/core/shared.ts`, `tape.ts`, `hands.ts` | the street of a night, the recording, the look at the thumb |
| `src/app/board-wire.ts`, `board.ts` | what phone and server say to each other; the phone's side |
| `attest.ts` | Apple's App Attest. Written and tested with a made-up Apple. **Not switched on** |

## Putting it up

1. `node tools/board-bundle.mjs` writes `server/out/hik-board.mjs`, `metadata.json` (first upload, with the migration) and `metadata-next.json` (every later one).
2. Upload it, and switch on its workers.dev address:
   ```
   API=https://api.cloudflare.com/client/v4/accounts/$ACCOUNT/workers/scripts/hik-board
   curl -X PUT "$API" -H "Authorization: Bearer $TOKEN" -F 'metadata=@server/out/metadata.json;type=application/json' -F 'hik-board.mjs=@server/out/hik-board.mjs;type=application/javascript+module'
   curl -X POST "$API/subdomain" -H "Authorization: Bearer $TOKEN" -H 'content-type: application/json' -d '{"enabled":true}'
   ```
   Later uploads: the same with `metadata-next.json`. It keeps the secrets, and has no migration, because the objects are there already.
3. Two secrets, never in the repository, each set with `PUT $API/secrets` and `{"name":"...","text":"...","type":"secret_text"}`:
   - `BOARD_SECRET`: `openssl rand -base64 48`. It seals the tickets. Without it the server answers 503 to everything. Changing it only makes the tickets of that moment useless.
   - `BOARD_ADMIN`: `openssl rand -base64 33`. It opens the owner's door, and the measuring needs it. Without it there is no such door.
4. `curl https://hik-board.majidkabir.workers.dev/health`
5. **Measure:** `BOARD_ADMIN=... node tools/board-measure.mjs https://hik-board.majidkabir.workers.dev`. It says whether a long walk can be walked again in one go. The line for 600 s must say `the same last digit`. If Cloudflare stops a slice, the server tries again with slices an eighth as long; `SLICE` (steps, a plain variable) sets where it begins.

`PLAN` is `free` or `paid`. On `free` the server uses at most half of the account's daily allowances, because other Workers share them: from 70% of that half it asks phones to ask less, from 90% it says "no board tonight" until 00:00 UTC. `REPLAYS`: how many objects walk walks again (4).

## What it can carry, and what it costs

Worked out from a day of ten walks for each player, of which three are better than the one before (only those are sent), four lists and one look at the neighbours: about 17 requests, 7 questions to objects, 10 written rows.

- **Free, half of the allowances:** about 2,600 players a day. Requests to Workers run out first. The whole account would carry about 5,300.
- **Paid, 100,000 players a day:** about $25 a month: $5 for the plan, $12 for 51 million requests, $3 for 22 million questions to objects, $2 for their time.

These are sums, with Cloudflare's prices as they were given to us in December 2026, and not a bill. `node tools/board-load.mjs [players] [minutes] [lying]` plays the evening peak (four times the average) of so many players a day against this code in Node.

## The owner's door

`POST /v1/admin` with `{"secret": "...", "night": "<night>.<rules>", "what": "...", "data": {}}`; `/health` says the number of tonight. `held` lists suspicious walks with their reasons, `let` `{"id"}` shows one, `drop` `{"id"}` takes somebody off that night, `state` says how it is. `"night": "ever"` knows only `state`.

## When a rule changes

`RULES` in `src/core/shared.ts` is the number of the rules. Phones with different numbers have different streets.
1. When a version is released: `node tools/board-bundle.mjs freeze`, and commit `server/rules/v<n>.mjs` and `.json`.
2. CI then runs `check`: do those walks still end at the same last digit? If not, raise `RULES`, and add the old one in `server/rules.ts`: `import * as v1 from './rules/v1.mjs'` and `[v1.RULES]: v1`.
3. Upload the server **before** the app is released.

## What is kept

A made-up number for each phone (a hash of its public key), the number of its name, and its best walk of each of the last 9 nights and ever. No name, no e-mail, no place. An address is hashed with the day and the secret, in memory only, for the minute in which it is counted. "Forget me" deletes everything. Cloudflare itself sees addresses, as every host does. Cloudflare can restore an object to any moment of the last 30 days (point-in-time recovery; check that the plan in use has it), so there is no backup of our own; what is forgotten can still be in there for that long.

## Nobody can cheat, and where that ends

`tests/server/attacks.test.ts` tries 46 ways. What is **not** fully stopped:
- A robot that plays as unsteadily as a person, in real time. The limits in `hands.ts` were measured on simulated thumbs only, and have to be measured again on the first real nights.
- A copy of somebody's walk with a trembling thumb is only looked for among the first ten.
- Several walks at once with one key, of which only the best is sent: the server hears only of walks that are sent. Several keys give the same.
- Slow motion within the patience for bad networks: 15 seconds and 3% of the walk, and 60 more if the phone says that it paused.
- Somebody who only wants to do harm can use up the free plan's daily requests with an ordinary script. Then there is no board until midnight UTC, and the account's other Workers stop as well.

## App Attest, one day

`checkAttestation` and `checkAssertion` need Apple's App Attestation Root CA (DER, from Apple's page of private certificate authorities), the team id and a native plugin in the app. The door would ask for an attestation once, give back a sealed slip that says so, and refuse tickets to iPhones without one. Android and the browser have nothing like it, so they would need a rule of their own. First try it on a real phone: until now it has only seen a made-up Apple.
