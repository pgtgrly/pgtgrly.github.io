/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The small ones, five kinds of them, each as long as 2 from the head to the tail. They hang in the cabinet as dull as old
// horn, and take colour when the lamp comes near.
//
//   const b = bugs(shop);
//   b.put(kind, place, { open, hue, dead, glow, t, fly, crawl, pin })
import {
  gather,
  grid,
  pod,
  ball,
  tube,
  at,
  on,
  roll,
  tilt,
  turn,
  scaled,
  SHELL,
  PAINT,
  METAL,
} from './forms.js';
import { sin, cos, PI, ease, max } from './paintbox.js';

const HORN = { dye: [0.12, 0.07, 0.07], gloss: 0.85, kind: PAINT };
export const KINDS = [
  { name: 'rose chafer', hue: 0.42, wide: 0.62, long: 1.22, high: 0.42, neck: 0.5, mark: (x, z) => 0.5 + 0.1 * sin(z * 5) },
  { name: 'jewel', hue: 0.5, wide: 0.46, long: 1.42, high: 0.36, neck: 0.4, tip: 0.55, mark: (x) => (Math.abs(x - 0.24) < 0.07 ? 0.95 : 0.5) },
  { name: 'tortoise', hue: 0.6, wide: 0.78, long: 1.34, high: 0.5, neck: 0.62, mark: (x, z) => 0.5 + 0.3 * max(0, sin(x * 9) * sin(z * 8)) },
  { name: 'stag', hue: 0.16, wide: 0.55, long: 1.1, high: 0.36, neck: 0.52, horns: 1, mark: () => 0.5 },
  { name: 'longhorn', hue: 0.72, wide: 0.42, long: 1.36, high: 0.34, neck: 0.34, feel: 1, mark: (x, z) => (sin(z * 9.5) > 0.2 ? 0.95 : 0.5) },
]; // prettier-ignore

export function bugs(shop, fine) {
  const make = (build) => {
    const g = gather();
    build(g);
    return shop.build(g.done());
  };
  const nu = fine ? 9 : 6,
    nv = fine ? 13 : 9;
  const all = KINDS.map((k) => {
    const z0 = 1 - k.long,
      pow = k.tip ? 1.7 : 2.6;
    const wide = (s) => k.wide * (s < 0.4 ? 1 - 0.16 * ((0.4 - s) / 0.4) ** 2 : max(0, 1 - ((s - 0.4) / 0.6) ** pow) ** 0.55),
      high = (s) => k.high * (s < 0.4 ? 1 - 0.22 * ((0.4 - s) / 0.4) ** 2 : max(0, 1 - ((s - 0.4) / 0.6) ** 2.4) ** 0.5); // prettier-ignore
    const wings = [-1, 1].map((side) => make((g) =>
      g.put(
        grid(nu, nv, (u, v) => {
          const s = v ** 0.9 * 0.998,
            a = (u * PI) / 2 + (u === 1 ? 0.12 : 0);
          return [wide(s) * sin(a) + 0.006, high(s) * Math.max(-0.1, cos(a)) ** 0.85 - (u === 0 ? 0.02 : 0) || 0, z0 + s * k.long];
        }, { flip: true, skin: (u, v) => [u * 1.6, v * 3.2] }),
        scaled(side, 1, 1),
        { kind: SHELL, hue: k.hue, gloss: 0.95, more: 0.22, dye: (x, y, z) => [k.mark(x, z), 0.86, 0.5] },
      ),
    )); // prettier-ignore
    const body = make((g) => {
      const n = k.neck,
        a = z0 + 0.04,
        look = { kind: SHELL, hue: k.hue + 0.06, gloss: 0.95, more: 0.12 };
      g.put(pod(fine ? 16 : 11, fine ? 9 : 7, a - 0.42, a + 0.05, (v) => n * Math.sqrt(max(0, 1 - Math.abs(v * 2 - 1.15) ** 3)), (v) => k.high * 0.92 * Math.sqrt(max(0, 1 - (v * 2 - 1) ** 2)), () => 0.12), at(0, 0, 0), look); // prettier-ignore
      g.put(ball(1, fine ? 12 : 9, 7), on(at(0, 0.02, a - 0.46), scaled(n * 0.55, 0.16, 0.2)), {
        ...look,
        hue: k.hue + 0.14,
      });
      // the body under the cases
      g.put(pod(fine ? 14 : 9, 6, z0, 0.97, (v) => k.wide * 0.86 * Math.sqrt(max(0, 1 - (v * 2 - 1) ** 2)), (v) => k.high * 0.5 * Math.sqrt(max(0, 1 - (v * 2 - 1) ** 2)), () => 0.14), at(0, 0, 0), { kind: SHELL, hue: 0.14, gloss: 0.8 }); // prettier-ignore
      for (const s of [-1, 1]) {
        g.put(ball(0.07, 8, 6), at(s * n * 0.5, 0.06, a - 0.52), HORN);
        // six legs, drawn once: they are folded for the pin, and look right in the air as well
        for (const [z, dz, l] of [
          [a - 0.1, -0.42, 0.8],
          [a + 0.32, 0.12, 0.95],
          [a + 0.6, 0.62, 1.0],
        ]) {
          // prettier-ignore
          const x = s * k.wide;
          g.put(tube([[x * 0.6, -0.06, z], [x + s * 0.24 * l, 0.1, z + dz * 0.45], [x + s * 0.40 * l, -0.12, z + dz], [x + s * 0.52 * l, -0.16, z + dz * 1.5]], (v) => 0.052 - 0.026 * v, 5), at(0, 0, 0), HORN); // prettier-ignore
        }
        const far = k.feel ? 1.5 : 0.5,
          m = k.feel ? 9 : 5;
        g.put(tube(Array.from({ length: m }, (_, i) => { const t = i / (m - 1); return [s * (0.12 + far * 0.62 * sin(t * 1.9)), 0.06 + 0.1 * t, a - 0.58 - far * (k.feel ? 0.62 * sin(t * 2.6) : 0.6 * t)]; }), (v) => (k.feel ? 0.03 : 0.022 + 0.03 * ease((v - 0.6) / 0.3)), 5), at(0, 0, 0), HORN); // prettier-ignore
        if (k.horns)
          g.put(tube(Array.from({ length: 8 }, (_, i) => { const t = i / 7; return [s * (0.14 + 0.3 * sin(t * 2.6)), 0.03, a - 0.6 - 0.62 * t]; }), (v) => 0.07 * (1.05 - v), 6), at(0, 0, 0), { kind: SHELL, hue: k.hue + 0.5, gloss: 0.9 }); // prettier-ignore
      }
    });
    return { wings, body };
  });
  const pin = make((g) => {
    g.put(tube([[0, -0.4, 0], [0, 1.5, 0]], 0.018, 5), at(0, 0, 0), { kind: METAL, dye: [0.95, 0.9, 0.8], gloss: 0.9 }); // prettier-ignore
    g.put(ball(0.075, 10, 7), at(0, 1.52, 0), { kind: METAL, dye: [1, 0.78, 0.38], gloss: 0.85 });
  });
  return {
    pin,
    put(kind, m, { open = 0, hue = 0, dead = 0, glow = 0, left = 1, pin: stuck = false } = {}) {
      const { wings, body } = all[kind],
        own = [left, glow, hue, dead],
        z = 1 - KINDS[kind].long;
      shop.put(body, m, own);
      for (const s of [-1, 1])
        shop.put(wings[s > 0 ? 1 : 0], open > 0.01 ? on(m, at(s * 0.12, 0.1, z), turn(s * 1.0 * open), tilt(-0.5 * open), roll(-s * 0.55 * open), at(-s * 0.12, -0.1, -z)) : m, own); // prettier-ignore
      if (stuck) shop.put(pin, on(m, at(0.17, 0, z + 0.32)));
    },
    // the wings themselves are the same as those of the big one
    wings(m, how) {
      for (const s of [-1, 1]) shop.wing(on(m, at(s * 0.1, 0.14, -0.1), scaled(s * 0.17, 0.17, 0.17)), how);
    },
  };
}
