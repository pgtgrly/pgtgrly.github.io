/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The same light falls on a sequence of objects in the lacquer workshop.
import { journey } from './journey.js';
import { paced } from './surface.js';
import { kiln } from './kiln.js';
import { tea } from './tea.js';
import { dish } from './dish.js';
import { vase } from './vase.js';
import { bell } from './bell.js';
import { mould } from './mould.js';
import { box } from './box.js';
import { min, ease, abs } from './paintbox.js';

async function exhibit() {
  const [d] = await Promise.all([kiln(), document.fonts.load('700 136px "BIZ UDPMincho"').catch(() => {})]);
  if (!d) return;
  const plate = dish(d);
  let jar, bowl, flowers, chime, tools;
  const utensils = () => (tools ??= mould(d));
  const studio = () => (jar ??= box(d, utensils()));
  const stops = [
    { open: () => plate, w: 0.445, h: 0.463 },
    { open: () => (bowl ??= tea(d)), w: 0.397, h: 0.417 },
    { open: studio, w: 0.484, h: 0.45 },
    { open: () => (flowers ??= vase(d)), w: 0.287, h: 0.289 },
    { open: () => (chime ??= bell(d, utensils())), w: 0.323, h: 0.301 },
  ];
  const s = journey({
    topInset: 56,
    gl: d.gl,
    size: d.size,
    pixels: 1870000,
    density: 1.8,
    prepare(s, next) {
      stops[next]?.open();
    },
    draw: paced(d.gl, (s) => {
      d.begin(s);
      for (let i = 0; i < stops.length; i++) {
        if (abs(s.u - i) >= 1) continue;
        const f = s.frame(i);
        const { open, w, h } = stops[i];
        const y = !i || s.narrow ? f.top + f.y - s.scroll : s.H * (0.5 + (i - s.u) * 0.99);
        open().draw(s, f.x, y, min(f.w * w, f.h * h), ease(s.u));
      }
    }),
    tap(s, x, y, i) {
      if (i === 0) plate.mend(s, x, y);
      else if (i === 2) studio().lift(s);
      else stops[i]?.open().tap(s, x, y);
    },
    change(s, sign) {
      jar?.change(s, sign);
    },
  });
  if (s) document.querySelector('[data-lid]').addEventListener('click', () => s.act(() => studio().lift(s)));
}
await exhibit().catch((error) => console.info('The pottery could not be drawn.', error));
