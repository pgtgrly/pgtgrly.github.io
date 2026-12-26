/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letters as houses: outlines, bricks, windows.
import { mix } from './kit/shape.js';
import { TONE } from './pen.js';

const { sin, max } = Math;

export function houses({ art, z, E, letters, look, bnd, hue }) {
  const a1 = art(z, 2);
  a1.speed = 160;
  a1.clock = -0.8;
  for (const l of letters) {
    a1.clock = -0.8 + l.i * 0.11;
    for (const p of l.p) {
      a1.poly(p, { w: 0.085, press: 1.25, wob: 0.035, over: 0.1 });
      a1.poly(p, { w: 0.05, press: 0.7, wob: 0.06, over: 0.16 });
    }
    for (const p of l.p)
      p.forEach((a, i) => {
        const b = p[(i + 1) % p.length],
          nx = b[1] - a[1],
          ny = a[0] - b[0],
          pr = p[(i + p.length - 1) % p.length],
          mx = a[1] - pr[1],
          my = pr[0] - a[0],
          v0 = nx * E[0] + ny * E[1] > 0,
          v1 = mx * E[0] + my * E[1] > 0;
        const clear = (u, v) => look(u, v, 1) < 0.02;
        if (v0 || v1) {
          const e = [a[0] + E[0], a[1] + E[1]];
          if (clear(a[0] + E[0] * 0.5, a[1] + E[1] * 0.5))
            a1.rule(
              a[0],
              a[1],
              clear(...e) ? e[0] : a[0] + E[0] * 0.55,
              clear(...e) ? e[1] : a[1] + E[1] * 0.55,
              { w: 0.055, press: 1 },
            );
        }
        if (v0) {
          const n = 14;
          let run = null;
          for (let q = 0; q <= n; q++) {
            const t = q / n,
              u = mix(a[0], b[0], t) + E[0],
              v = mix(a[1], b[1], t) + E[1],
              ok = clear(u, v) && q < n;
            if (ok && !run) run = [u, v];
            if (!ok && run) {
              a1.rule(...run, u, v, { w: 0.055, press: 1 });
              run = null;
            }
          }
        }
      });
  }
  const a2 = art(z, 3);
  a2.speed = 260;
  a2.boil = 1;
  for (const l of letters) {
    a2.clock = 0.15 + l.i * 0.22;
    const b = bnd(l),
      side = (k) => (u, v) => {
        const s = look(u, v, 0);
        return s > k ? s : 0;
      };
    a2.hatch(b, side(0.3), { angle: 0.84, gap: 0.062, w: 0.062, step: 0.05 });
    a2.hatch(b, side(0.8), { angle: 2.25, gap: 0.082, w: 0.055, step: 0.05 });
    a2.hatch(b, side(0.9), { angle: 1.5, gap: 0.12, w: 0.05, step: 0.05 });
    a2.hatch(
      b,
      (u, v) => {
        const g = look(u, v, 1),
          n = 0.75 + 0.5 * sin(u * 1.7 + v * 0.9 + l.i);
        return g > 0.02 ? max(0, g * 1.25 * n - 0.16) : 0;
      },
      { angle: 1.05, gap: 0.11, w: 0.05, min: 0.07, bow: 0.02 },
    );
    a2.hatch(
      b,
      (u, v) => {
        const g = look(u, v, 1);
        return g > 0.37 ? g * 0.7 : 0;
      },
      { angle: 0.55, gap: 0.13, w: 0.045, min: 0.05 },
    );
    a2.hatch(b, (u, v) => (look(u, v, 1) > 0.02 ? 0.35 : 0), {
      angle: 0.9,
      gap: 0.3,
      w: 0.44,
      kind: TONE,
      ink: hue[l.i],
      jitter: 0.2,
      step: 0.12,
    });
  }
}
