/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// node walk.mjs <world> <folder>: pictures of the running page, the opening and twelve places down a phone, six on a computer
import process from 'node:process';
import { browser, UP } from './open.mjs';

const [name, to] = process.argv.slice(2);
const b = await browser();
const began = Date.now();
for (const [size, w, h, places] of [
  ['phone', 390, 844, 12],
  ['desktop', 1280, 800, 7],
  ['side', 844, 390, 8],
]) {
  const context = await b.newContext({
    viewport: { width: w, height: h },
    isMobile: size !== 'desktop',
    hasTouch: size !== 'desktop',
  });
  await context.route(
    (u) => u.hostname !== 'localhost' && /^http/.test(u.protocol),
    (r) => r.abort(),
  );
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log(size, 'error', e.message.slice(0, 300)));
  page.on('console', (m) => /error|warn/.test(m.type()) && !/GPU stall|ReadPixels|swiftshader|GL Driver/i.test(m.text()) && console.log(size, m.type(), m.text().slice(0, 300)));
  const shot = async (n) => {
    const t = Date.now();
    await page.screenshot({ path: `${to}/${size}-${n}.jpg`, type: 'jpeg', quality: 62, timeout: 90000 }).catch((e) => console.log(size, n, e.message.split('\n')[0]));
    console.log(size, n, 'at', ((t - began) / 1000).toFixed(1), 'took', Date.now() - t);
  };
  await page.goto(`http://localhost:8123/remix/worlds/${name}/`, { waitUntil: 'commit' });
  await page.waitForTimeout(700);
  await shot('0-first');
  await page
    .waitForFunction((s) => new RegExp(s).test(document.documentElement.className), UP.source, { timeout: 90000 })
    .catch(() => console.log(size, 'never up'));
  console.log(size, 'up at', ((Date.now() - began) / 1000).toFixed(1), await page.evaluate(() => document.documentElement.className));
  for (const k of ['a', 'b', 'c']) {
    await shot('0-' + k);
    await page.waitForTimeout(700);
  }
  await page.waitForTimeout(size === 'side' ? 1500 : 6000);
  for (let i = 0; i < places; i++) {
    await page.evaluate((p) => {
      const r = document.scrollingElement;
      scrollTo({ top: (r.scrollHeight - r.clientHeight) * p, behavior: 'instant' });
    }, i / (places - 1));
    await page.waitForTimeout(size === 'side' ? 1500 : 3000);
    await shot(`p${String(i).padStart(2, '0')}`);
  }
  await context.close();
}
await b.close();
