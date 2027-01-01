// A scoreboard for the tests, with a few people on it: npx esbuild watch/test/board.ts --bundle --platform=node --format=esm --outfile=/tmp/board.mjs && node /tmp/board.mjs 8787
import { createLocal, listen } from '../../server/node';
const local = createLocal({ secret: 'only for the tests of the watch, and for nothing else', alarms: true });
await listen(local, Number(process.argv[2] ?? 8787)); console.log('open');
