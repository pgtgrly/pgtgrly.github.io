/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a loader looks like on its way, without its world: the scripts are held back, so it takes a second a picture.
//
//   node loader-look.mjs <folder of a built site> <folder for the pictures> 390x844 0.1,0.4,0.7,0.98 <world>…
//
// Add "calm" in front of the size to see it as somebody who asked for less movement.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import process from 'node:process';
import { browser } from './open.mjs';

const TYPES = {
  html: 'text/html',
  css: 'text/css',
  svg: 'image/svg+xml',
  woff2: 'font/woff2',
  jpg: 'image/jpeg',
  png: 'image/png',
};
const AT_ONCE = 3,
  SETTLED = 900; // ms after which a drawing has reached the number that it was given

const args = process.argv.slice(2),
  calm = args.includes('calm');
const [site, out, size, marks, ...worlds] = args.filter((a) => a !== 'calm');
const [width, height] = size.split('x').map(Number);

const server = http.createServer((ask, answer) => {
  const to = decodeURIComponent(ask.url.split('?')[0]);
  const file = path.join(site, to.endsWith('/') ? `${to}index.html` : to);
  if (!fs.existsSync(file)) return answer.writeHead(404).end();
  answer.writeHead(200, { 'content-type': TYPES[file.split('.').pop()] ?? 'text/plain' });
  answer.end(fs.readFileSync(file));
});
await new Promise((go) => server.listen(0, go));
const home = `http://localhost:${server.address().port}`;
const isScript = (url) => /\.m?js$/.test(url.pathname) || url.origin !== home;

const b = await browser();
fs.mkdirSync(out, { recursive: true });

async function look(world) {
  const page = await b.newPage({
    viewport: { width, height },
    reducedMotion: calm ? 'reduce' : 'no-preference',
  });
  await page.route(isScript, (r) => r.fulfill({ contentType: 'text/javascript', body: '' }));
  await page.addInitScript(() => (window.setInterval = () => 0)); // nothing finds out that no scene will come
  await page.goto(`${home}/remix/worlds/${world}/`, { waitUntil: 'commit' });
  await page.waitForSelector('#first-view', { state: 'attached' });
  await page.waitForTimeout(500);
  for (const p of marks.split(',')) {
    await page.evaluate((p) => {
      const { style } = document.getElementById('first-view');
      style.setProperty('--pt', '200ms');
      style.setProperty('--p', p);
    }, p);
    await page.waitForTimeout(SETTLED);
    await page.screenshot({ path: `${out}/${world}-${p}.png` });
  }
  await page.close();
}

const left = [...worlds];
await Promise.all(
  Array.from({ length: AT_ONCE }, async () => {
    for (let w = left.shift(); w; w = left.shift())
      await look(w).catch((e) => console.log(`${w}: ${e.message.split('\n')[0]}`));
  }),
);
await b.close();
server.close();
