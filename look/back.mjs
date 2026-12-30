/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the way back leads, and whether a finger can scroll after the page has opened. For the branch and for master.
import fs from 'node:fs';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export default async function ({ b, site, name, out }) {
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage(), got = { name };
  const up = () => page.waitForFunction(() => /\b(lit|live|ready|inked|painted|driving|filmed|deep|drawn)\b/.test(document.documentElement.className) && !document.documentElement.hasAttribute('data-loading'), null, { timeout: 60000, polling: 50 }).catch(() => {});
  const where = () => page.evaluate(() => { const s = [...document.querySelectorAll('.stop, main > section, main > div > section, footer')], line = innerHeight / 3; const e = s.findIndex((x) => { const r = x.getBoundingClientRect(); return r.top <= line && r.bottom > line; }); return { y: Math.round(scrollY), tall: document.documentElement.scrollHeight, stop: e }; });
  const at = `${site}/remix/worlds/${name}/`;
  try {
    await page.goto(at, { waitUntil: 'commit' }); await up(); await wait(200);
    const cdp = await context.newCDPSession(page);
    const finger = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    got.finger = [];
    for (let i = 0; i < 4; i++) {
      const from = await page.evaluate(() => scrollY);
      await finger('touchStart', 195, 650); for (let k = 1; k <= 8; k++) { await finger('touchMove', 195, 650 - k * 40); await wait(16); } await finger('touchEnd');
      await wait(150); got.finger.push((await page.evaluate(() => scrollY)) - from);
      if (!i) got.style = await page.evaluate(() => { const c = getComputedStyle(document.body), h = getComputedStyle(document.documentElement), e = document.elementFromPoint(195, 650); return [c.overflow, c.touchAction, h.overflow, e?.tagName, e?.id, e?.className?.toString().slice(0, 30), e && getComputedStyle(e).touchAction]; });
    }
    await page.evaluate(() => scrollTo({ top: innerHeight * 3, behavior: 'instant' })); await wait(1200);
    got.before = await where();
    await page.goto(site + '/remix/plain/', { waitUntil: 'load' }); await wait(300);
    await page.goBack({ waitUntil: 'commit' }); await wait(300); got.early = await where(); await up(); await wait(1200);
    got.after = await where();
    const id = await page.evaluate(() => [...document.querySelectorAll('main section [id], main section[id], main [id]')].filter((e) => e.getBoundingClientRect().top + scrollY > innerHeight * 1.5).at(-1)?.id);
    if (id) { await page.goto('about:blank'); await page.goto(at + '#' + id, { waitUntil: 'commit' }); await up(); await wait(1200); got.hash = { id, ...(await where()), top: await page.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top), id) }; }
  } finally { fs.writeFileSync(`${out}/${name}.back.json`, JSON.stringify(got)); await context.close().catch(() => {}); }
}
