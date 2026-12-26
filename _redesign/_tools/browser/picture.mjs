/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Takes the picture that stands for a world where its address is shared: the first screen, 1200 by 630, as a small JPEG.
//
//   node picture.mjs '{"base": "http://…", "most": 300000, "worlds": [{"name": "cola", "to": "/…/og.jpg", "warm": 160}]}'
import process from 'node:process';
import { writeFileSync } from 'node:fs';
import { browser, held, ready } from './open.mjs';

const job = JSON.parse(process.argv[2]);
const say = (o) => console.log(JSON.stringify(o));
const b = await browser();

// the best quality that fits
async function small(page) {
  for (let quality = 90; ; quality -= 6) {
    const jpg = await page.screenshot({ type: 'jpeg', quality, timeout: 200000 });
    if (jpg.length <= job.most || quality < 50) return jpg;
  }
}

for (const { name, to, warm = 60, style = '', js, still } of job.worlds) {
  const context = await b.newContext({
    viewport: { width: 1200, height: 630 },
    timezoneId: 'Asia/Kolkata',
    reducedMotion: still ? 'reduce' : 'no-preference',
  });
  const page = await context.newPage();
  await page.goto(held(job.base, name, 0, warm), { timeout: 90000 });
  const ok = await ready(page, 300000);
  await page.addStyleTag({ content: `.exits, .skip { display: none !important } ${style}` });
  if (js) await page.evaluate(js);
  await page.waitForTimeout(1500);
  const jpg = await small(page);
  if (ok) writeFileSync(to, jpg);
  say({ name, ok, bytes: jpg.length });
  await context.close();
}
await b.close();
