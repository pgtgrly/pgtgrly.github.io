/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// For a short time only: walks the ruins on the live site and takes pictures on the way.
import { browser } from '../_redesign/_tools/browser/open.mjs';
const [level, size] = process.argv.slice(2), phone = size === 'phone';
const b = await browser();
const c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 } });
const page = await c.newPage(), bad = [], said = [], files = [];
page.on('response', (r) => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); if (/ruins\/.*\.(webp|bin)/.test(r.url())) files.push(r.status() + ' ' + r.url().split('ruins/')[1]); });
page.on('requestfailed', (r) => bad.push('failed ' + r.url()));
page.on('pageerror', (e) => said.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') said.push(m.text()); });
await page.goto(`https://pranavgarg.in/remix/worlds/ruins/?quality=${level}`, { waitUntil: 'commit' });
await new Promise((r) => setTimeout(r, 600));
await page.mouse.wheel(0, 900).catch(() => {});
const early = await page.evaluate(() => [scrollY, !!window.loading?.on]);
await page.screenshot({ path: `shots/${level}-${size}-loading.jpg`, type: 'jpeg', quality: 70 });
const opened = await page.waitForFunction(() => window.loading && !window.loading.on, null, { timeout: 90000 }).then(() => true, () => false);
const at = await page.evaluate(() => performance.getEntriesByName('opened').map((e) => Math.round(e.startTime)));
console.log('RUN', level, size, 'early scroll', JSON.stringify(early), 'opened', opened, at, 'files', files.join(', '));
const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
for (let n = 0; n <= 10; n++) {
  await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), (end * n) / 10);
  await new Promise((r) => setTimeout(r, 6000));
  await page.screenshot({ path: `shots/${level}-${size}-${String(n).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 70, timeout: 90000 });
}
console.log('  slow bad', JSON.stringify(bad), 'said', JSON.stringify(said), 'class', await page.evaluate(() => document.documentElement.className));
await b.close();
process.exit(0);
