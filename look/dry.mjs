/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The loader alone, from nothing to full in four seconds, and how it leaves.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
const here = path.dirname(new URL(import.meta.url).pathname), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const R = path.resolve('site/_redesign'), KIND = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
let base;
const server = http.createServer((q, a) => {
  const u = decodeURIComponent(q.url.split(/[?#]/)[0]); let at, body;
  if (u.startsWith('/w/')) { const [, , n, ...rest] = u.split('/'), f = rest.join('/'); at = f === 'site.css' ? `${R}/${n}/assets/site/site.css` : `${R}/${n}/${f}`; }
  else if (u === '/base.css') at = `${R}/_base/assets/site/base.css`; else if (u.startsWith('/behind/')) at = here + u; else at = path.resolve('dry') + u;
  try { body = fs.readFileSync(at); } catch { a.writeHead(404); return a.end(); }
  if (at.endsWith('site.css')) body = body.toString().replace(/\/assets\/site\/folio\.css/g, '/none.css').replaceAll('/assets/site/', `/w/${u.split('/')[2]}/assets/site/`);
  a.writeHead(200, { 'content-type': KIND[path.extname(at)] ?? 'text/plain' }); a.end(body);
});
await new Promise((go) => server.listen(0, '127.0.0.1', go)); base = 'http://127.0.0.1:' + server.address().port;
export default async function ({ b, name, job, out }) {
  const size = job.desk ? { width: 1280, height: 800 } : (job.size ?? { width: 390, height: 844 }), tag = job.tag ?? '';
  const context = await b.newContext({ viewport: size, deviceScaleFactor: job.dense ?? 1, isMobile: !job.desk, hasTouch: !job.desk, reducedMotion: job.calm ? 'reduce' : 'no-preference' });
  const page = await context.newPage(), says = [], dir = `/tmp/dry/${name}${tag}`;
  page.on('pageerror', (e) => says.push(e.message.slice(0, 200)));
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  try {
    const cdp = await context.newCDPSession(page), frames = [];
    cdp.on('Page.screencastFrame', (f) => { const p = `${dir}/${String(frames.length).padStart(4, '0')}.jpg`; fs.writeFileSync(p, Buffer.from(f.data, 'base64')); frames.push([p, f.metadata.timestamp]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
    await page.goto(`${base}/${name}.html`, { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready); await wait(500);
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 82, everyNthFrame: 1 });
    const LONG = job.long ?? 4000;
    const ran = await page.evaluate((ms) => { const v = document.getElementById('first-view'); v.style.setProperty('--pt', '0ms'); v.style.setProperty('--p', 0); v.offsetWidth; v.style.setProperty('--pt', ms + 'ms'); v.style.setProperty('--pe', 'linear'); v.style.setProperty('--p', 1); return Date.now() / 1000; }, LONG);
    const text = await page.evaluate(() => { const box = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; }; const v = document.getElementById('first-view'); return { sizes: [...v.querySelectorAll('.name-first > *, .first-note')].map(box), wide: v.scrollWidth, tall: v.scrollHeight, css: v.querySelectorAll('*').length }; });
    await wait(LONG + 250);
    await page.evaluate(() => document.querySelector('.first-note button').click());
    const opened = Date.now() / 1000;
    await wait(1500);
    const left = await page.evaluate(() => document.getElementById('first-view').hidden);
    await cdp.send('Page.stopScreencast');
    const at = (t) => (frames.findLast((f) => f[1] <= t) ?? frames[0])[0];
    const wants = job.few ? [ran + LONG * 0.00035, ran + LONG * 0.00075, opened + 0.2, opened + 0.45] : [ran + 0.05, ...[0.22, 0.45, 0.7, 0.97].map((k) => ran + (LONG / 1000) * k), opened + 0.1, opened + 0.25, opened + 0.42, opened + 0.62, opened + 1.4];
    execFileSync('ffmpeg', ['-y', '-v', 'error', ...wants.flatMap((t) => ['-i', at(t)]), '-filter_complex', wants.map((_, i) => `[${i}]scale=${job.wide ?? 220}:-2[s${i}]`).join(';') + ';' + wants.map((_, i) => `[s${i}]`).join('') + `hstack=inputs=${wants.length}`, '-q:v', '4', `${out}/${name}${tag}.jpg`]);
    if (job.film) {
      const end = opened + 1.4, list = frames.filter((f) => f[1] >= ran - 0.1);
      fs.writeFileSync(`${dir}/list.txt`, list.map((f, i) => `file '${f[0]}'\nduration ${Math.max(0.001, (list[i + 1]?.[1] ?? end) - f[1]).toFixed(4)}`).join('\n') + `\nfile '${list.at(-1)[0]}'\n`);
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', `${dir}/list.txt`, '-vf', `scale=${size.width}:-2,fps=30,format=yuv420p`, '-c:v', 'libx264', '-crf', '21', '-preset', 'veryfast', `${out}/${name}${tag}.mp4`]);
    }
    fs.writeFileSync(`${out}/${name}${tag}.dry.json`, JSON.stringify({ name, says, left, frames: frames.length, ...text }));
  } finally { await context.close().catch(() => {}); }
}
