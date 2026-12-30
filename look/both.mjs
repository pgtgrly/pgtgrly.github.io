/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Before and after on one machine: the live site and the new one in turn, on the same slow line, at phone size.
import { real } from './real.mjs';
export default async function ({ b, site, name, job }) {
  const times = { live: [], now: [] };
  for (let i = 0; i < (job.times ?? 2); i++)
    for (const [k, at] of [['live', 'https://pranavgarg.in'], ['now', site]]) {
      const context = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: job.dots ?? 2, isMobile: true, hasTouch: true });
      const page = await context.newPage();
      try {
        await real(page, job);
        const cdp = await context.newCDPSession(page);
        await cdp.send('Network.enable');
        if (job.kbit) await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: job.kbit * 125, uploadThroughput: 94000 });
        await page.goto(`${at}/remix/worlds/${name}/`, { waitUntil: 'commit' });
        await page.waitForFunction(() => performance.getEntriesByName('opened').length, null, { timeout: (job.longest ?? 20000) + 40000, polling: 200 }).catch(() => {});
        times[k].push(await page.evaluate(() => Math.round(performance.getEntriesByName('opened')[0]?.startTime ?? -1)));
      } finally { await context.close().catch(() => {}); }
      console.log('BOTH ' + JSON.stringify({ name, ...times }));
    }
}
