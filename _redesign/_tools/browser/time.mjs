/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Opens a window and lets the tour in tour.js go through the worlds. If a page hangs or crashes, it opens the next one.
//
//   node time.mjs '{"url": "http://localhost:4000/_tour/start", "phone": false, "headed": true}'
import process from 'node:process';
import { SIZES } from './open.mjs';

const { url, phone, headed } = JSON.parse(process.argv[2]);
const STUCK = 120000; // ms without news from a page
const { chromium } = await import('playwright');
const soft = [
  '--use-gl=angle',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
];
const b = await chromium.launch({
  headless: !headed,
  args: headed ? ['--window-size=1440,1000'] : process.platform === 'darwin' ? ['--use-angle=metal'] : soft,
});
const { width, height } = SIZES[phone ? 'phone' : 'laptop'];
const context = await b.newContext({
  viewport: { width, height },
  ...(phone ? { isMobile: true, hasTouch: true, deviceScaleFactor: 3 } : {}),
});

let news = Date.now();
async function open() {
  const page = await context.newPage();
  page.on('crash', () => open());
  page.on('request', () => (news = Date.now()));
  await page.goto(url).catch(() => {});
  return page;
}

let page = await open();
while (!/\/_tour\/end$/.test(page.url())) {
  await new Promise((go) => setTimeout(go, 500));
  const open_ = context.pages().at(-1);
  if (Date.now() - news > STUCK) {
    news = Date.now();
    const next = await open();
    open_.close().catch(() => {}); // a page that hangs may never answer
    page = next;
  } else page = open_ ?? (await open());
}
await b.close();
