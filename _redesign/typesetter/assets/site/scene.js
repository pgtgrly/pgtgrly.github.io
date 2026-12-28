/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Walk through the shop. Feed tall sheets past a stationary press or stack them above one another on a phone.
import { journey } from './journey.js';
import { whenVisible, whenIdle } from './visible.js';
import { min, place } from './paintbox.js';
import { wheels } from './iron.js';
import { room } from './shop.js';
import { news } from './poster.js';
import { proof } from './proof.js';
import { cases } from './casting.js';
import { foundry } from './foundry.js';
import { cabinet } from './case.js';
import { composing } from './wheel.js';
import { cards } from './cards.js';

await Promise.all([
  document.fonts.load('184px "Alfa Slab One"'),
  document.fonts.load('700 20px "News Cycle"'),
]);
await whenVisible();
const shop = room(),
  wheel = wheels(),
  stock = news();
let sorts;
const tray = () => (sorts ??= cases());
const hardware = [
  () => proof(stock, wheel),
  () => foundry(wheel, tray),
  () => cabinet(wheel, tray),
  () => composing(wheel, tray),
  () => cards(stock, wheel),
];
const fittings = [];
const get = (i) => (fittings[i] ??= hardware[i]());
const sizes = [null, [798, 587], [836, 643], [843, 673], [870, 688]];
const sounds = ['ink', 'tighten', 'sort', 'wind', 'post'];
function work(s, i) {
  get(i).tap(s);
  document.dispatchEvent(new CustomEvent('noise', { detail: sounds[i] }));
}
function draw(s) {
  shop.base(s);
  if (s.scroll < s.H * 1.2) get(0).draw(s);
  for (let i = 1; i < s.frames.length; i++) {
    const b = s.frame(i);
    const [w, h] = sizes[i],
      k = min(b.w / w, b.h / h);
    const single = b.w > s.W * 0.7;
    const travel = b.top > s.scroll ? b.top - s.scroll : min(0, b.end - s.scroll);
    const y = single ? b.y + b.top - s.scroll : min(s.H * 0.5, b.y) + travel;
    if (y + k * h * 0.64 < 0 || y - k * h * 0.64 > s.H) continue;
    place(s.c, b.x, y, 0, k, () => get(i).draw(s));
  }
  shop.finish(s);
}
const page = journey({
  draw,
  size: shop.fit,
  // Cast one tool ahead. Delay the alternate print until the reader settles.
  prepare(s, next) {
    get(next);
    if (next === 1)
      whenIdle(() => {
        if (s.i === 0) get(0).prepare();
      });
  },
  pixels: 2120000,
  tap: (s, x, y, i) => work(s, i),
  change: (s, d) => fittings[1]?.change(s, d),
});
document.querySelector('[data-lock]')?.addEventListener('click', () => page?.act((s) => work(s, 1)));
