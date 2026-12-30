/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two ways in: a card that gives no 3D (when does the page open?), and a link to a place in the page (does it arrive?).
import fs from 'node:fs';
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true };
const wait = (ms) => new Promise((go) => setTimeout(go, ms));
const opened = (page, ms) => page.waitForFunction(() => document.documentElement && document.body && !document.documentElement.hasAttribute('data-loading') && document.readyState !== 'loading', null, { timeout: ms, polling: 100 });
export default async function ({ b, site, name, out }) {
  const said = { name };
  let context = await b.newContext(PHONE);
  try {
    const page = await context.newPage();
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, ...more) { return /webgl/.test(kind) ? null : get.call(this, kind, ...more); };
    });
    const t = Date.now();
    await page.goto(`${site}/remix/worlds/${name}/`, { waitUntil: 'commit' });
    await wait(300);
    try { await opened(page, 26000); said.none = Date.now() - t; } catch (e) { said.none = -1; }
    said.cls = await page.evaluate(() => document.documentElement.className);
  } catch (e) { said.noneError = String(e).slice(0, 200); } finally { await context.close().catch(() => {}); }
  context = await b.newContext(PHONE);
  try {
    const page = await context.newPage();
    await page.goto(`${site}/remix/worlds/${name}/`, { waitUntil: 'commit' });
    await wait(300);
    await opened(page, 90000);
    await wait(500);
    said.ids = await page.evaluate(() => [...document.querySelectorAll('main [id], main[id]')].filter((e) => e.getClientRects().length).map((e) => [e.id, Math.round(e.getBoundingClientRect().top + scrollY)]).filter(([, y]) => y > innerHeight * 1.5));
    const id = said.ids.at(-1)?.[0];
    if (id) {
      await page.goto('about:blank');
      await page.goto(`${site}/remix/worlds/${name}/#${id}`, { waitUntil: 'commit' });
      await wait(300);
      await opened(page, 90000);
      await wait(1500);
      said.at = await page.evaluate((i) => [i, Math.round(scrollY), Math.round(document.getElementById(i).getBoundingClientRect().top), document.documentElement.scrollHeight], id);
    }
  } catch (e) { said.linkError = String(e).slice(0, 200); } finally { await context.close().catch(() => {}); }
  fs.writeFileSync(`${out}/${name}.json`, JSON.stringify(said));
}
