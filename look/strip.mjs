/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Beside the loader, where a scroll bar will come: which colour stands there, and which in the loader next to it?
import fs from 'node:fs';
export default async function ({ b, site, name, job, out }) {
  const context = await b.newContext({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 1 });
  const page = await context.newPage(), blank = await context.newPage();
  try {
    await page.route('**/*.js', async (r) => { await new Promise((go) => setTimeout(go, 6000)); r.continue().catch(() => {}); });
    await page.goto(`${site}/remix/worlds/${name}/`, { waitUntil: 'commit' });
    await page.waitForFunction(() => document.documentElement.hasAttribute('data-loading'), null, { timeout: 15000 });
    await new Promise((go) => setTimeout(go, 900));
    const wide = await page.evaluate(() => [innerWidth, document.getElementById("first-view").clientWidth, document.documentElement.style.backgroundColor]);
    const shot = await page.screenshot({ type: 'png', timeout: 40000 });
    const seen = await blank.evaluate(async ([data, x]) => {
      const m = await createImageBitmap(await (await fetch('data:image/png;base64,' + data)).blob()), c = new OffscreenCanvas(m.width, m.height).getContext('2d');
      c.drawImage(m, 0, 0);
      return [x + 4, x - 12].map((at) => [60, 250, 450, 660].map((y) => [...c.getImageData(at, y, 1, 1).data].slice(0, 3).join(',')));
    }, [shot.toString('base64'), wide[1]]);
    fs.writeFileSync(`${out}/${name}.json`, JSON.stringify({ name, wide, bar: seen[0], beside: seen[1] }));
    fs.writeFileSync(`${out}/${name}.png`, shot);
  } finally { await context.close().catch(() => {}); }
}
