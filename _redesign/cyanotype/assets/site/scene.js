/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The emulsion lies beneath the contact prints, water above them. A few hardy species grow on every page.
import { journey } from './journey.js';
import { whenIdle, whenVisible } from './visible.js';
import { min, place, sin, PI } from './paintbox.js';
import { stock } from './stock.js';
import { preserve } from './herbarium.js';
import { cover } from './cover.js';
import { studies } from './specimens.js';
import { press } from './press.js';
import { rinse } from './water.js';

await document.fonts.load('760 144px "Bodoni Moda"');
await whenVisible();
const paper = stock(),
  herbs = preserve(),
  light = rinse();
const rest = () => new Promise((r) => requestAnimationFrame(r));
await rest();
herbs.get('fern');
herbs.get('silver');
await rest();
const open = cover(herbs, paper),
  studio = press(herbs, paper.tint),
  study = studies(herbs);
function hit(s, x, y, i) {
  document.dispatchEvent(new CustomEvent('noise', { detail: ['water', 'snap', 'grain', 'open', 'puff'][i] }));
  if (!i) open.washOut(s, x, y);
  else if (i === 1) studio.expose(s);
  else study(i).tap(s);
  light.drop(s, x, y);
}
function arrange(s) {
  const { W, H, c } = s;
  const L = min(W, H);
  c.save();
  c.globalAlpha = Math.min(1, s.scroll / (H * 0.53));
  if (s.scroll > 0) {
    herbs.stamp(c, 'fern', 9, H + 17, L * 0.89, -0.14, 0.51);
    herbs.stamp(c, 'lace', W - 51, H + 88, L * 0.93, 0.04, 0.63);
    herbs.stamp(c, 'silver', W - 32, -59, L * 0.74, -PI + 0.3, 0.54);
    herbs.stamp(c, 'oat', W * 0.22, -16, L * 0.59, -PI + 0.91, 0.7);
  }
  c.restore();
  if (s.scroll < H * 1.18) {
    c.save();
    c.globalAlpha = Math.min(1, Math.max(0, (H * 1.13 - s.scroll) / (0.82 * H)));
    open.draw(s);
    c.restore();
  }
  for (let i = 1; i < s.frames.length; i++) {
    const b = s.frame(i),
      k = min(b.w / 801, b.h / 635);
    const dy = b.top > s.scroll ? b.top - s.scroll : Math.min(0, b.end - s.scroll);
    // On a long list the words pass beside the specimen. On a phone they pass below it.
    const y = b.w > W * 0.7 ? b.y + b.top - s.scroll : min(H * 0.5, b.y) + dy;
    if (y + 375 * k < 0 || y - 375 * k > H) continue;
    place(c, b.x, y, s.calm ? 0 : 0.007 * sin(s.t * 0.4 + i), k, () => {
      if (i === 1) studio.draw(s);
      else study(i).draw(s);
    });
  }
}
const tour = journey({
  pixels: 2240000,
  settle: 30,
  size: paper.fit,
  // Cut only the next plate once this one has settled in view.
  prepare(s, next) {
    if (next === 1) {
      studio.prepare();
      whenIdle(() => {
        if (s.i === 0) herbs.get('ginkgo');
      });
    } else study(next);
  },
  tap: hit,
  change(s, d) {
    studio.change(s, d);
    const v = s.frame(1);
    light.drop(s, v.x, v.y);
  },
  draw(s) {
    paper.base(s);
    arrange(s);
    light.draw(s);
    paper.grain(s);
  },
});
document.querySelector('[data-print]')?.addEventListener('click', () =>
  tour?.act((s) => {
    const b = s.frame(1);
    hit(s, b.x, b.y, 1);
  }),
);
