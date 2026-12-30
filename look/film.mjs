/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A visit on a slow line at phone size, as a film and as a strip of pictures.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export default async function ({ b, site, name, job, out }) {
  const size = job.size ?? { width: 390, height: 844 };
  const context = await b.newContext({ viewport: size, deviceScaleFactor: job.dense ?? 1, isMobile: !job.desk, hasTouch: !job.desk, reducedMotion: job.calm ? 'reduce' : 'no-preference' });
  const page = await context.newPage(), says = [];
  page.on('pageerror', (e) => says.push('error ' + e.message.slice(0, 200)));
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|swiftshader|WebGL-/i.test(m.text()) && says.push(m.text().slice(0, 200)));
  page.on('response', (r) => r.status() >= 400 && says.push(r.status() + ' ' + r.url()));
  const dir = `/tmp/film/${name}${job.tag ?? ''}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  try {
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    if (job.line !== 'fast') await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (job.kbit ?? 1600) * 125, uploadThroughput: 94000 });
    const frames = [];
    cdp.on('Page.screencastFrame', (f) => { const p = `${dir}/${String(frames.length).padStart(4, '0')}.jpg`; fs.writeFileSync(p, Buffer.from(f.data, 'base64')); frames.push([p, f.metadata.timestamp]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
    await page.goto('about:blank');
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, everyNthFrame: 1 });
    await page.goto(`${site}/remix/worlds/${name}/${job.ask ?? ''}`, { waitUntil: 'commit' });
    const zero = Date.now() / 1000;
    if (job.hold) { await wait(job.hold); } else await page.waitForFunction(() => !document.documentElement.hasAttribute('data-loading') && document.getElementById('first-view')?.hidden, null, { timeout: 60000, polling: 100 }).catch(() => says.push('never opened'));
    await wait(job.after ?? 2500);
    if (job.down) await page.evaluate(async () => { const end = document.documentElement.scrollHeight - innerHeight, t0 = performance.now(); await new Promise((go) => { const f = () => { const k = Math.min(1, (performance.now() - t0) / 6000); scrollTo({ top: Math.min(end, innerHeight * 4) * k, behavior: 'instant' }); k < 1 ? requestAnimationFrame(f) : go(); }; f(); }); });
    await cdp.send('Page.stopScreencast');
    const told = await page.evaluate(() => ({ opened: performance.getEntriesByName('opened')[0]?.startTime, cls: document.documentElement.className, y: scrollY }));
    const end = Date.now() / 1000, list = frames.filter((f) => f[1] >= zero - 0.3);
    if (list.length) {
      const at = (t) => list.findLast((f) => f[1] - zero <= t)?.[0] ?? list[0][0];
      const open = (told.opened ?? 0) / 1000, wants = job.times ?? [0.4, open * 0.3, open * 0.55, open * 0.8, open - 0.4, open - 0.05, open + 0.12, open + 0.25, open + 0.4, open + 2];
      fs.writeFileSync(`${out}/${name}.pics.json`, JSON.stringify({ name, says: [...new Set(says)], ...told, frames: list.length, wants }));
      execFileSync('ffmpeg', ['-y', '-v', 'error', ...wants.flatMap((t) => ['-i', at(t)]), '-filter_complex', wants.map((_, i) => `[${i}]scale=260:-2[s${i}]`).join(';') + ';' + wants.map((_, i) => `[s${i}]`).join('') + `hstack=inputs=${wants.length}`, '-q:v', '4', `${out}/${name}${job.tag ?? ''}.jpg`]);
      if (job.film) {
        fs.writeFileSync(`${dir}/list.txt`, list.map((f, i) => `file '${f[0]}'\nduration ${Math.max(0.001, (list[i + 1]?.[1] ?? end) - f[1]).toFixed(4)}`).join('\n') + `\nfile '${list.at(-1)[0]}'\n`);
        execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', `${dir}/list.txt`, '-vf', `scale=${size.width}:-2,fps=30,format=yuv420p`, '-c:v', 'libx264', '-crf', '22', '-preset', 'veryfast', `${out}/${name}${job.tag ?? ''}.mp4`]);
      }
    } else fs.writeFileSync(`${out}/${name}.pics.json`, JSON.stringify({ name, says, ...told, frames: 0 }));
  } finally { await context.close().catch(() => {}); }
}
