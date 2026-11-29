// Runs endpoints/postPrices in Telegram Serverless every 5 minutes.
// Usage: set TGCLOUD_TOKEN, then `node scheduler.js` (loop) or `node scheduler.js --once`.
import { execFile } from 'node:child_process';

const INTERVAL_MS = 5 * 60 * 1000;
const isWin = process.platform === 'win32';

if (!process.env.TGCLOUD_TOKEN) {
  console.error('TGCLOUD_TOKEN is not set');
  process.exit(1);
}

function post() {
  return new Promise((resolve) => {
    execFile(isWin ? 'npx.cmd' : 'npx', ['tgcloud', 'run', 'endpoints/postPrices'],
      { shell: isWin, timeout: 60_000 },
      (err, stdout, stderr) => {
        const time = new Date().toISOString();
        if (err) console.error(`[${time}] FAIL`, stderr || err.message);
        else console.log(`[${time}] posted`);
        resolve(!err);
      });
  });
}

if (process.argv.includes('--once')) {
  process.exit((await post()) ? 0 : 1);
}

// Align to 5-minute boundaries (00, 05, 10, ...).
async function loop() {
  await post();
  const wait = INTERVAL_MS - (Date.now() % INTERVAL_MS);
  setTimeout(loop, wait);
}
setTimeout(loop, INTERVAL_MS - (Date.now() % INTERVAL_MS));
console.log('scheduler started, first post at next 5-minute mark');
