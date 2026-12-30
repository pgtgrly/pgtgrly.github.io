/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the first seconds after the opening look like, and three stops further down: does a walk behind the loader leave a trace?
import fs from 'node:fs';
import { real } from './real.mjs';
import { execFileSync } from 'node:child_process';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export default async function ({ b, site, name, job, out }) {
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await context.newPage(), says = [], shots = [];
  page.on('pageerror', (e) => says.push('error ' + e.message.slice(0, 200)));
  page.on('console', (m) => m.type() === 'error' && says.push(m.text().slice(0, 200)));
  const shot = async (k) => { const p = `/tmp/${name}-${k}.jpg`; await page.screenshot({ path: p, type: 'jpeg', quality: 80, timeout: 40000 }).then(() => shots.push(p), () => says.push('no picture ' + k)); };
  try {
    await real(page, job);
    const t0 = Date.now();
    await page.goto(`${site}/remix/worlds/${name}/${job.ask ?? ''}`, { waitUntil: 'commit' });
    await page.waitForFunction(() => (window.loading ? !loading.on && document.getElementById('first-view').hidden : /\b(lit|live|ready|inked|painted|driving|filmed|deep|drawn)\b/.test(document.documentElement.className)), null, { timeout: job.longest ? job.longest + 60000 : 90000, polling: 50 }).catch(() => says.push('never opened'));
    const opened = Date.now() - t0;
    await shot(0); await wait(700); await shot(1); await wait(1500); await shot(2); await wait(3000); await shot(3);
    const y0 = await page.evaluate(() => scrollY);
    for (const at of [0.22, 0.5, 0.8]) {
      await page.evaluate((k) => scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * k, behavior: 'instant' }), at);
      await wait(500); await shot('a' + at); await wait(2500); await shot('b' + at);
    }
    fs.writeFileSync(`${out}/${name}.after.json`, JSON.stringify({ name, opened, y0, says: [...new Set(says)], cls: await page.evaluate(() => document.documentElement.className) }));
    if (shots.length) execFileSync('ffmpeg', ['-y', '-v', 'error', ...shots.flatMap((p) => ['-i', p]), '-filter_complex', shots.map((_, i) => `[${i}]scale=200:432[s${i}]`).join(';') + ';' + shots.map((_, i) => `[s${i}]`).join('') + `hstack=inputs=${shots.length}`, '-q:v', '4', `${out}/${name}.jpg`]);
  } finally { await context.close().catch(() => {}); }
}
