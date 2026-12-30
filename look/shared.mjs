/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// For a short time only: does a world look the same with the shared 3D code as it was before the ruins changed it?
import { readFileSync } from 'node:fs';
import { browser } from '../_redesign/_tools/browser/open.mjs';
const [near, world] = process.argv.slice(2), before = readFileSync(new URL('world-before.js', import.meta.url), 'utf8');
const b = await browser(), said = [];
const blank = await b.newPage();
let swapped = 0;
const off = (p, q) => blank.evaluate(async (two) => {
  const px = await Promise.all(two.map(async (s) => {
    const i = new Image(); i.src = 'data:image/jpeg;base64,' + s; await i.decode();
    const c = Object.assign(document.createElement('canvas'), { width: 96, height: 96 }), g = c.getContext('2d');
    g.drawImage(i, 0, 0, 96, 96); return g.getImageData(0, 0, 96, 96).data;
  }));
  let d = 0; for (let k = 0; k < px[0].length; k++) d += Math.abs(px[0][k] - px[1][k]);
  return Math.round((d / 96 / 96 / 3) * 100) / 100;
}, [p, q]);
const shot = async (u, phone, old) => {
  const c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 } });
  const page = await c.newPage();
  page.on('pageerror', (e) => said.push((old ? 'before ' : 'now ') + e));
  if (old) await page.route('**/parts/kit/world.js*', (r) => { swapped++; return r.fulfill({ contentType: 'text/javascript', body: before }); });
  await page.goto(`${near}/remix/worlds/${world}/?quality=full&u=${u}`, { waitUntil: 'commit' });
  await page.waitForFunction(() => document.documentElement.classList.contains('js') && !window.loading?.on, null, { timeout: 60000 }).catch(() => said.push('not ready ' + u));
  // only a picture that no longer changes says anything
  let p, n = 0;
  for (; n < 9; n++) {
    await new Promise((r) => setTimeout(r, 2500));
    const q = (await page.screenshot({ type: 'jpeg', quality: 90, timeout: 90000 })).toString('base64');
    const d = p ? await off(p, q) : 99;
    p = q;
    if (d < 0.05) break;
  }
  if (n === 9) said.push('keeps moving at ' + u);
  await c.close();
  return p;
};
const changed = [], noise = [], stops = [];
let last;
for (const [u, phone] of [[0, false], [1, false], [3, false], [0, true], [2, true]]) {
  const now = await shot(u, phone, false), old = await shot(u, phone, true), again = await shot(u, phone, false);
  changed.push(await off(now, old)); noise.push(await off(now, again)); if (last) stops.push(await off(now, last)); last = now;
}
console.log('RUN', world, 'now against before, of 255:', changed.join(' '), '| now against now:', noise.join(' '), '| place to place:', stops.join(' '), '| swapped', swapped, '| said', JSON.stringify([...new Set(said)]).slice(0, 300));
await b.close();
process.exit(0);
