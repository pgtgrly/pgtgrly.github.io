/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the time goes until a world opens: its own scripts, or the graphics card (which the processor plays here).
import fs from 'node:fs';
import { real } from './real.mjs';
export default async function ({ b, site, name, job, out }) {
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  try {
    await real(page, job);
    const cdp = await context.newCDPSession(page);
    await cdp.send('Profiler.enable');
    await cdp.send('Profiler.setSamplingInterval', { interval: 1000 });
    await page.goto('about:blank');
    await cdp.send('Profiler.start');
    await page.goto(`${site}/remix/worlds/${name}/`, { waitUntil: 'commit' });
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-loading') && performance.getEntriesByName('opened').length, null, { timeout: (job.longest ?? 20000) + 60000, polling: 100 }).catch(() => {});
    const { profile } = await cdp.send('Profiler.stop');
    const opened = await page.evaluate(() => Math.round(performance.getEntriesByName('opened')[0]?.startTime ?? -1));
    const by = new Map(profile.nodes.map((n) => [n.id, n])), self = new Map(), up = new Map();
    for (const n of profile.nodes) for (const c of n.children ?? []) up.set(c, n.id);
    profile.samples.forEach((id, i) => self.set(id, (self.get(id) ?? 0) + (profile.timeDeltas[i + 1] ?? 0) / 1000));
    const sum = { own: 0, native: 0, idle: 0, gc: 0, program: 0 }, own = {}, native = {};
    const where = (f) => `${f.functionName || '?'} ${f.url.split('/').slice(-2).join('/')}:${f.lineNumber + 1}`;
    for (const [id, ms] of self) {
      const f = by.get(id).callFrame;
      if (f.functionName === '(idle)') sum.idle += ms;
      else if (f.functionName === '(garbage collector)') sum.gc += ms;
      else if (f.functionName === '(program)' || f.functionName === '(root)') sum.program += ms;
      else if (!f.url) { sum.native += ms; native[f.functionName] = (native[f.functionName] ?? 0) + ms; }
      else { sum.own += ms; own[where(f)] = (own[where(f)] ?? 0) + ms; }
    }
    const lines = {};
    for (const n of profile.nodes) if (n.callFrame.url) for (const t of n.positionTicks ?? []) { const k = `${n.callFrame.functionName || '?'} ${n.callFrame.url.split('/').slice(-1)[0]}:${t.line}`; lines[k] = (lines[k] ?? 0) + t.ticks; }
    const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => [k, Math.round(v)]);
    for (const k in sum) sum[k] = Math.round(sum[k]);
    fs.writeFileSync(`${out}/${name}.json`, JSON.stringify({ name, opened, sum, own: top(own, 14), native: top(native, 8), lines: top(lines, 16) }));
  } finally { await context.close().catch(() => {}); }
}
