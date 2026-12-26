/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bang: a ball of fire that swells, tears open into smoke and drifts off, with embers and grass thrown out of it.
import { P } from '../art/paints.js';
import { clamp, cloudy, ease, hash, mix } from '../art/sheet.js';

const LASTS = 1.9;
const SIZE = 42;
// four by four, so that a thing can thin out one pixel at a time
const THIN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const thin = (x, y) => (THIN[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

// how hot it is, from white down to soot
function paint(sheet, x, y, heat, side) {
  if (heat > 1.05) sheet.put(x, y, P.glow, 7);
  else if (heat > 0.78) sheet.put(x, y, P.lamp, 5 + (heat - 0.78) * 8);
  else if (heat > 0.46) sheet.put(x, y, P.tile, 3 + (heat - 0.46) * 11);
  else if (heat > 0.32) sheet.put(x, y, P.rose, 1.2 + (heat - 0.32) * 9);
  else sheet.put(x, y, P.dusk, 2.4 + side * 1.9 + heat * 2);
}

function ball(sheet, x, y, age) {
  const swell = 1 - (1 - clamp(age / 0.42)) ** 3;
  const R = mix(5, SIZE * 0.72, swell) + age * 7;
  const rise = age * age * 11;
  const gone = ease(clamp((age - 0.55) / (LASTS - 0.6)));
  const reach = Math.ceil(R * 1.35);
  for (let j = -reach; j <= reach; j++)
    for (let i = -reach; i <= reach; i++) {
      const d = Math.hypot(i, j > 0 ? j * 2.3 : j * 1.02); // the ground keeps the lower half flat
      if (d > R * 1.35) continue;
      const lump = cloudy(i / 8 + 40, j / 8 + 40 + age * 1.6, 5);
      const edge = R * (0.68 + lump * 0.62);
      const [u, v] = [Math.round(x + i), Math.round(y + j - rise)];
      if (d > edge || gone + (d / edge) * 0.35 * gone > thin(u, v) + lump * 0.25) continue;
      const deep = 1 - d / edge;
      const heat = deep * 0.95 + 0.75 - age * 1.25 + (lump - 0.5) * 0.5;
      paint(sheet, u, v, heat, clamp(0.5 - (i + j) / (R * 1.6)));
    }
}

const BITS = Array.from({ length: 46 }, (_, n) => ({
  a: -Math.PI * (0.04 + hash(n, 1) * 0.92),
  v: 70 + hash(n, 2) * 120,
  drag: 1.5 + hash(n, 3) * 1.6,
  leaf: hash(n, 4) > 0.55,
  life: 0.8 + hash(n, 5) * 1.05,
}));

export function blast(sheet, x, y, age) {
  if (age > LASTS) return;
  ball(sheet, x, y - 6, age);
  for (const b of BITS) {
    if (age > b.life) continue;
    for (let k = 0; k < (b.leaf ? 1 : 4); k++) {
      const t = age - k * 0.022;
      if (t < 0) continue;
      const far = (b.v / b.drag) * (1 - Math.exp(-b.drag * t));
      const [u, v] = [x + Math.cos(b.a) * far, y - 4 + Math.sin(b.a) * far + 34 * t * t];
      const cool = age / b.life;
      if (b.leaf)
        sheet.box(
          Math.round(u),
          Math.round(v),
          Math.sin(age * 13 + b.v) > 0 ? 2 : 1,
          1,
          P.grass,
          5.5 - cool * 2,
        );
      else sheet.put(u, v, cool < 0.3 ? P.glow : cool < 0.75 ? P.lamp : P.tile, 6.5 - k * 1.1 - cool * 2);
    }
  }
}
