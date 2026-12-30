/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every stop of a world as a photograph, on the live site and in the new version, on one machine. The two should be the same.
import { real } from './real.mjs';
export default async function ({ b, site, name, job, out }) {
  const shots = {};
  await Promise.all([['live', 'https://pranavgarg.in'], ['now', site]].map(async ([k, at]) => {
    const context = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const page = await context.newPage(), says = [];
    page.on('pageerror', (e) => says.push('error ' + e.message.slice(0, 200)));
    page.on('console', (m) => m.type() === 'error' && !/GPU stall|WebGL-/i.test(m.text()) && says.push(m.text().slice(0, 300)));
    try {
      await real(page, job);
      await page.goto(`${at}/remix/worlds/${name}/?u=0`, { waitUntil: 'commit' });
      await page.waitForFunction(() => document.title.endsWith(' ready') && window.photograph, null, { timeout: 100000, polling: 200 });
      const many = await page.evaluate(() => Math.min(9, document.querySelectorAll('main > section, main > article, [data-stop], .stop, .act').length || 6));
      for (let u = 0; u < Math.min(many, job.stops ?? 9); u++) {
        const r = await page.evaluate(async (v) => { try { return await window.photograph(v, 30); } catch (e) { return String(e); } }, u);
        if (r === false) break;
        await page.screenshot({ path: `${out}/${name}.${u}.${k}.jpg`, type: 'jpeg', quality: 72, timeout: 60000 }).catch((e) => says.push(`${u}: ${e.message.split('\n')[0]}`));
        shots[k] = u + 1;
      }
    } catch (e) { says.push('BROKE ' + e.message.split('\n')[0]); } finally { await context.close().catch(() => {}); }
    console.log('STOPS ' + JSON.stringify({ name, k, n: shots[k], says: [...new Set(says)] }));
  }));
}
