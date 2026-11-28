// Lullock — take the three entry screenshots with playwright-core and the
// extracted Chrome. Serves game/ first (run `node serve.ts` in this directory),
// then renders each deterministic ?shot= state and saves a JPEG.
// Usage: node shots.mjs
import { chromium } from '/home/hatch/workspace/makefun/.shot/node_modules/playwright-core/index.mjs';
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const shots = [
  { name: '1-start.jpg', query: '?shot=start&seed=1' },
  { name: '2-play.jpg', query: '?shot=play&seed=1' },
  { name: '3-end.jpg', query: '?shot=end&seed=1' },
];

const browser = await chromium.launch({
  executablePath: '/home/hatch/workspace/makefun/chrome-extract/chrome-linux64/chrome',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
const failedRequests = [];
page.on('pageerror', (err) => errors.push(String(err)));
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(msg.text());
});
page.on('requestfailed', (req) => failedRequests.push(req.url()));
page.on('request', (req) => {
  if (!req.url().startsWith('http://localhost:8080')) failedRequests.push(`external: ${req.url()}`);
});

for (const shot of shots) {
  await page.goto(`http://localhost:8080/${shot.query}`, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: join(here, 'screenshots', shot.name), type: 'jpeg', quality: 82 });
  console.log(`shot ${shot.name} saved`);
}

console.log(`page errors: ${errors.length}`, errors);
console.log(`failed/external requests: ${failedRequests.length}`, failedRequests);
await browser.close();
