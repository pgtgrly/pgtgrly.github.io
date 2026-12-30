/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// For a short time only: is the live page the one that was checked, and does the view move on with the scroll?
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { browser } from '../_redesign/_tools/browser/open.mjs';
const [near, level, size] = process.argv.slice(2), LIVE = 'https://pranavgarg.in', phone = size === 'phone';
const all = execFileSync('git', ['ls-files', 'remix/worlds/ruins'], { encoding: 'utf8' }).trim().split('\n').filter((f) => !f.endsWith('.html')), other = [];
await Promise.all(all.map(async (f) => {
  const r = await fetch(`${LIVE}/${f}?n=${Date.now()}`), a = Buffer.from(await r.arrayBuffer());
  if (!r.ok || !a.equals(readFileSync(f))) other.push(r.status + ' ' + f);
}));
console.log('RUN files', all.length, 'not the same', JSON.stringify(other));
const b = await browser();
const walk = async (site) => {
  const c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 } });
  const page = await c.newPage(), shots = [];
  await page.goto(`${site}/remix/worlds/ruins/?quality=${level}`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.loading && !window.loading.on, null, { timeout: 90000 });
  await page.addStyleTag({ content: 'header, main, footer, nav, body > p, body > a { opacity: 0 !important }' });
  for (let n = 0; n <= 10; n++) {
    await page.evaluate((k) => scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * k, behavior: 'instant' }), n / 10);
    await new Promise((r) => setTimeout(r, 4500));
    shots.push((await page.screenshot({ type: 'jpeg', quality: 80, timeout: 90000 })).toString('base64'));
  }
  await c.close();
  return shots;
};
const a = await walk(LIVE), z = await walk(near), blank = await b.newPage();
const off = (p, q) => blank.evaluate(async (two) => {
  const px = await Promise.all(two.map(async (s) => {
    const i = new Image(); i.src = 'data:image/jpeg;base64,' + s; await i.decode();
    const c = Object.assign(document.createElement('canvas'), { width: 48, height: 48 }), g = c.getContext('2d');
    g.drawImage(i, 0, 0, 48, 48); return g.getImageData(0, 0, 48, 48).data;
  }));
  let d = 0; for (let k = 0; k < px[0].length; k++) d += Math.abs(px[0][k] - px[1][k]);
  return Math.round((d / 48 / 48 / 3) * 10) / 10;
}, [p, q]);
const same = [], on = [];
for (let n = 0; n <= 10; n++) { same.push(await off(a[n], z[n])); if (n) on.push(await off(a[n], a[n - 1])); }
console.log('RUN', level, size, 'live against the build, of 255:', same.join(' '), '| live, stop to stop:', on.join(' '));
await b.close();
process.exit(0);
