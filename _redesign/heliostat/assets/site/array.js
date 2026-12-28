/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A steel gantry with an independent pivot through every letter.
import { nameRows } from './words.js';
import { sin, PI, abs, ease, min, max, clip } from './paintbox.js';
import { letter } from './alphabet.js';
import { mount, place, stay } from './rig.js';
import { bronze, shadow, steel, ceramic, ember, flare, beam } from './valley.js';

const spacing = 0.85;
function support(d, p, x, top, bottom) {
  const mid = (top + bottom) / 2;
  for (const j of [-1, 1]) {
    place(d.bar, p, shadow, x + j * 0.063, mid, -0.37, 0.066, top - bottom, 0.21);
    place(d.bar, p, bronze, x + j * 0.063 - 0.021, mid, -0.245, 0.012, top - bottom, 0.011);
  }
  for (let y = top - 0.18; y > bottom; y -= 0.15) place(d.bar, p, steel, x, y, -0.226, 0.19, 0.022, 0.04);
  place(d.bar, p, steel, x, bottom, -0.34, 0.382, 0.18, 0.37);
  place(d.bar, p, ceramic, x, bottom + 0.079, -0.34, 0.378, 0.027, 0.386);
  for (let i = -1; i <= 1; i++)
    place(d.bar, p, bronze, x + i * 0.097, bottom, -0.147, 0.037, 0.103, 0.018, 0, 0, -0.38);
  place(d.bar, p, shadow, x, bottom - 0.121, -0.34, 0.58, 0.111, 0.54);
}
function rail(d, p, width, n) {
  const l = width / 2;
  for (const j of [-1, 1]) {
    place(d.bar, p, shadow, 0, 0.065 * j, -0.338, width, 0.045, 0.117);
    place(d.bar, p, j > 0 ? ceramic : bronze, 0, 0.065 * j + 0.005, -0.26, width, 0.018, 0.021);
    place(d.peg, p, steel, j * l, 0, -0.312, 0.13, 0.13, 0.22, 0, 0, 0, 4);
    place(d.peg, p, ember, j * l, 0, -0.186, 0.082, 0.082, 0.051, 0, 0, 0, 2);
    flare(d, p, j * l, 0, -0.124, 0.38, 0xff672c, 0.7, 0);
  }
  const m = n * 4;
  for (let i = 0; i < m; i++) {
    const x = (i / m - 0.5) * width,
      h = i % 2 ? -0.054 : 0.054;
    stay(d.peg, p, steel, x, h, -0.29, x + width / m, -h, -0.29, 0.022);
  }
}

export function gantry(d) {
  const key = new Map([...new Set(nameRows.join(''))].map((code) => [code, d.solid(letter(code), 4)]));
  let when = -10,
    target = 0,
    turned = false;
  function tap(s, x) {
    target = x;
    when = s.t;
    turned = !turned;
  }
  function draw(s, f, top) {
    const stacked = f.w < f.h * 1.57;
    const words = stacked ? nameRows : [nameRows.join(' ')];
    const most = max(...words.map((x) => x.length));
    const k = min((f.w * 0.877) / (most * spacing), f.h * (stacked ? 0.286 : 0.343));
    const pitch = -0.065 + 0.018 * sin(0.48 * s.t),
      pan = 0.078 * sin(s.t * 0.37 + 0.52);
    const rack = mount(null, f.x - s.W / 2, s.H / 2 - top + -f.h * 0.013, 0, k, pitch, pan, -0.019);
    const bottom = -max(stacked ? 1.74 : 1.13, (f.h * 0.239 + s.H * 0.073) / k);
    const width = most * spacing + 0.23;
    for (const j of [-1, 1]) {
      support(d, rack, j * width * 0.332, stacked ? 0.64 : 0.036, bottom);
      place(
        d.glow,
        rack,
        0x170d22,
        j * width * 0.332 - 0.23,
        bottom - 0.173,
        -0.44,
        1.32,
        0.168,
        0.01,
        0,
        0,
        0.05,
        11,
        0.83,
      );
    }
    for (let row = 0; row < words.length; row++) {
      const text = words[row];
      const y = stacked ? 0.622 - 1.244 * row : 0;
      const block = mount(rack, 0, y);
      rail(d, block, text.length * spacing + 0.23, text.length);
      for (let j = 0; j < text.length; j++) {
        const shape = key.get(text[j]);
        if (!shape) continue;
        const x = (j - (text.length - 1) / 2) * spacing;
        const t = s.t - when - 0.69 * abs((target - f.x - k * x) / f.w) - 0.115 * row;
        const r = s.calm ? 0 : ease(t / 1.19);
        const flash = s.calm ? (turned ? 0.44 : 0) : sin(PI * r);
        const tilt = -0.115 + 0.046 * sin(s.t * 0.62 + x) + 2 * PI * r;
        const p = mount(block, x, 0, 0, 1, tilt, 0.065 * sin(x * 0.71 + s.t * 0.57));
        const light = clip((sin(s.t * 0.96 + x * 0.99 + row) - 0.926) * 14);
        place(d.peg, block, bronze, x, 0, -0.185, 0.22, 0.22, 0.28, 0, 0, 0, 4);
        place(shape, p, turned ? 0xffcf82 : 0xfffcf4, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1 + flash * 0.61);
        if (light > 0.01 || flash > 0.12) {
          const u = abs(x) > 0.6 ? 0.275 : -0.27;
          flare(d, p, u, row ? 0.24 : 0.41, 0.126, 0.74 + flash, 0xffe7b8, 0.78 * light + flash);
        }
        if (flash > 0.012) beam(d, block, 0xffc469, x, 0, x + 1.5, 3.92, 0.032, 0.39, 0.68 * flash);
      }
    }
    return s.calm ? (turned ? 0.6 : -2) : s.t - when;
  }
  return { tap, draw };
}
