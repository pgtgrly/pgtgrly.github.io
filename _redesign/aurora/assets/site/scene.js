/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Follow the length of the fjord. A crossing carries the old
// landmark past the boat, while the next one comes out of the east.
import { journey } from './journey.js';
import { min, max, mix, abs, ease } from './paintbox.js';
import { state, greet, tick, tap } from './compass.js';
import { landscape, fit, view, horizon, highWater } from './fjord.js';
import { pod, sing } from './pod.js';
import { icebound, observe } from './stellar.js';
import { desk, write } from './journal.js';
import { headland, signal } from './beacon.js';

const stops = [
  {},
  { build: pod, centre: 115, height: 721 },
  { build: icebound, centre: 104, height: 769 },
  { build: desk, centre: 75, height: 703 },
  { build: headland, centre: 222, height: 824 },
];

function release(b, star) {
  if (!b || b === star) return;
  if (b instanceof HTMLCanvasElement) b.width = b.height = 1;
  else if (typeof b === 'object')
    for (const k of Object.keys(b)) if (!['current', 'stars', 'path'].includes(k)) release(b[k], star);
}

function detail(here, sharp, stars) {
  const d = min(1.19, max(0.57, Math.ceil(sharp * 8 - 0.33) / 8));
  if (!here.b || abs(d - here.d) > 0.27) {
    release(here.b, stars.star);
    here.b = here.build(d, stars.star);
    here.d = d;
  }
  return here.b;
}

function site(s, i) {
  const { x, y, w, h } = s.frame(i);
  if (!i) return { x, y, k: 1, i };
  const here = stops[i];
  const k = min(w / 1022, h / here.height);
  // Keep the waterline in view even as a tall column of text scrolls.
  return { x, y: min(y, s.H * 0.5) + k * here.centre, k, i };
}

function visit(s, stars, d, frame, slide, line) {
  const { x, y, k, i } = frame;
  if (!i || k <= 0) return;
  const xx = x + slide;
  if (xx + 701 * k < 0 || xx - 709 * k > s.W) return;
  const c = s.c;
  const b = detail(stops[i], k * s.sharp, stars);
  // Carry the shore with its changing waterline, including the first
  // crossing from the deep sky over the opening title.
  c.save();
  c.translate(xx, y + line - horizon(s, frame));
  c.scale(k, k);
  if (i === 1) sing(c, b, d.t, d.whale.leap);
  if (i === 2) observe(c, b, d.t, s.app, d.crew);
  if (i === 3) write(c, b, d.t, d.fox);
  if (i === 4) signal(c, b, d.t, d.port);
  c.restore();
}

function draw(s, b, d) {
  const { u, W, c } = s;
  const i = Math.floor(u),
    f = u - i;
  const here = site(s, i);
  const next = f ? site(s, i + 1) : here;
  // Walk along the water's edge on wide screens. Where the shore sits
  // above the words, meet the next inlet as it rises between sections.
  const portrait = !s.calm && s.frame(1).x < W * 0.55;
  const progress = portrait ? f + 0.73 * f * (1 - f) : f;
  const lift = portrait ? max(0, s.frame(next.i).top - s.scroll) * (f ? ease(f * 2.6) : 1) : 0;
  const line = min(s.H * highWater, mix(horizon(s, here), horizon(s, next), progress) + lift);
  c.lineJoin = c.lineCap = 'round';
  view(s, b, d, line);
  const shift = W * (s.narrow ? 1.25 : 1.073);
  visit(s, b.stars, d, here, -progress * shift, line);
  if (f) visit(s, b.stars, d, next, (1 - progress) * shift, line);
}

async function open() {
  await document.fonts?.load('400 92px "Tenor Sans"').catch(() => {});
  const d = state(),
    b = landscape();
  const s = journey({
    pixels: 2140000,
    fixed: true,
    topInset: 56,
    prepare: (q, next) => detail(stops[next], site(q, next).k * q.sharp, b.stars),
    settle: 2,
    size: (q) => fit(q, b),
    tick: (q, dt) => tick(d, q, dt),
    draw: (q) => draw(q, b, d),
    tap: (q, x, y, i) => tap(d, q, x, i),
    change: (q, dir) => greet(d, q, dir),
  });
  if (!s) return;
  for (const button of document.querySelectorAll('[data-light]')) {
    const i = s.frames.findIndex((r) => r.name === button.dataset.light);
    if (i < 0) continue;
    let side = -1;
    button.addEventListener('click', () => {
      if (i !== 0) side *= -1;
      const r = s.frame(i);
      s.act(() => tap(d, s, r.x + side * r.w * 0.17, i));
    });
  }
}
open();
