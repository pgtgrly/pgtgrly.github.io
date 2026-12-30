/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the loader leaves, on the live site and in the new version: what runs on it, and how much of it is left from moment to moment. Without the world's scripts.
export default async function ({ b, site, name, job }) {
  for (const [k, at] of [['live', 'https://pranavgarg.in'], ['now', site]]) {
    const context = await b.newContext({ viewport: job.desk ? { width: 1280, height: 800 } : { width: 390, height: 844 }, isMobile: !job.desk, hasTouch: !job.desk, reducedMotion: job.calm ? 'reduce' : 'no-preference' });
    const page = await context.newPage();
    try {
      await page.route((u) => /\.m?js$/.test(u.pathname), (r) => r.fulfill({ contentType: 'text/javascript', body: '' }));
      await page.addInitScript(() => (window.setInterval = () => 0));
      await page.goto(`${at}/remix/worlds/${name}/`, { waitUntil: 'commit' });
      await page.waitForSelector('#first-view .first-note button', { state: 'attached', timeout: 30000 });
      await page.waitForTimeout(1200);
      const r = await page.evaluate(async () => {
        const v = document.getElementById('first-view'), got = [];
        const before = [document.documentElement.hasAttribute('data-starting'), !!v.querySelector('.loader'), !!v.querySelector('.l-back')];
        v.querySelector('.first-note button').click();
        const t0 = performance.now(), run = v.getAnimations().map((a) => [a.animationName || a.transitionProperty, a.effect.getComputedTiming().endTime]);
        const parts = v.getAnimations({ subtree: true }).length;
        let gone;
        await new Promise((go) => { const f = () => { const t = Math.round(performance.now() - t0), c = getComputedStyle(v); if (v.hidden) { gone = t; return go(); } got.push([t, +(+c.opacity).toFixed(2), c.visibility[0]]); t > 2500 ? go() : requestAnimationFrame(f); }; f(); });
        return { before, run, parts, gone, got: got.filter((_, i) => i % 5 === 0) };
      });
      console.log('FADE ' + JSON.stringify({ name, k, ...r }));
    } catch (e) { console.log('FADE ' + JSON.stringify({ name, k, broke: e.message.split('\n')[0] })); } finally { await context.close().catch(() => {}); }
  }
}
