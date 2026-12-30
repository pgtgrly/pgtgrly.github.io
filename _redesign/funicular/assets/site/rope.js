/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The rope, from one car up over the wheel and down to the other. When it goes tight a wave runs along it. Far away it is drawn
// thicker than it is, like the lines on a map, and so is the track, with the place where the cars pass.
import { loose } from './loose.js';
import { along, beside, LONG } from './rail.js';
import { hypot, max, min, mix, sin, PI } from './paintbox.js';

const SPANS = 56,
  RUNGS = 46,
  NORMAL = [0, 0.8, 0.6];

export function rope(gl) {
  const out = loose(gl, SPANS * 6 + RUNGS * 2),
    p = [0, 0, 0],
    q = [0, 0, 0];
  // a band that always shows its broad side to the eye
  function band(from, to, eye, thick, at) {
    let a = null,
      b = null;
    for (let i = 0; i <= SPANS; i++) {
      const s = i / SPANS,
        next = min(1, s + 0.01);
      at(mix(from, to, s), s, p);
      at(mix(from, to, next) + (s > 0.985 ? 0.5 : 0), next, q);
      const f = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
        v = [eye[0] - p[0], eye[1] - p[1], eye[2] - p[2]],
        c = [f[1] * v[2] - f[2] * v[1], f[2] * v[0] - f[0] * v[2], f[0] * v[1] - f[1] * v[0]],
        k = thick / (hypot(c[0], c[1], c[2]) || 1);
      const l = [p[0] - c[0] * k, p[1] - c[1] * k, p[2] - c[2] * k],
        r = [p[0] + c[0] * k, p[1] + c[1] * k, p[2] + c[2] * k];
      if (a) out.quad(a, b, r, l, NORMAL);
      a = l;
      b = r;
    }
  }
  return {
    // `cars`: how far up each is. `big`: how much larger than life the line is. `pull`: 0 slack, 1 tight.
    // `wave`: { at, high } a wave on its way down, `at` in shares of the rope
    write(cars, eye, { big = 1, pull = 1, wave = null, far = 1 }) {
      out.start();
      if (big > 1.02) {
        const wide = 0.72 * big;
        out.ink(0xdfe6e4, { gloss: 0.8 });
        for (const side of [0, 1])
          for (const s of [-1, 1])
            band(-2, LONG + 1, eye, 0.07 * big, (d, _, p) => {
              const o = along(d),
                x = s * wide + beside(d, side, far);
              p[0] = o.x + o.r[0] * x;
              p[1] = o.y + 0.25 * big;
              p[2] = o.z + o.r[2] * x;
            });
        out.ink(0x7a5038);
        for (const side of [0, 1])
          for (let i = 0; i < RUNGS; i++) {
            const d = ((i + 0.5) / RUNGS) * LONG,
              o = along(d),
              off = beside(d, side, far),
              w = wide * 1.5,
              h = min(0.24 * big, 1.05),
              up = 0.14 * big;
            if (side && off < 0.2) continue;
            const at = (x, z) => [
              o.x + o.r[0] * (x + off) + o.f[0] * z,
              o.y + up + o.f[1] * z,
              o.z + o.r[2] * (x + off) + o.f[2] * z,
            ];
            out.quad(at(-w, -h), at(w, -h), at(w, h), at(-w, h), [0, 0.7, 0.7]);
          }
      }
      const thick = max(0.055, 0.05 * big ** 1.05);
      // on a map the rope is a bright line, close by it is dark steel
      out.ink(big > 1.3 ? 0xffe2a0 : 0x1d2c35, { gloss: 0.5, glow: big > 1.3 ? 0.5 : 0 });
      cars.forEach((from, side) => {
        const off = side ? 0.2 : -0.2,
          long = LONG + 3 - from;
        band(from, LONG + 3, eye, thick, (d, s, p) => {
          const o = along(min(d, LONG + 3)),
            x = beside(d, side, far) + off * big;
          let y = 0.16 + 0.34 * big - (1 - pull) * 0.34 * big * sin(PI * 9 * s) ** 2;
          if (wave && wave.high > 0.001) {
            const w = (s - 1 + wave.at) * 9;
            y += wave.high * big * sin(w * 5) * Math.exp(-w * w) * min(1, (long * s) / 4);
          }
          p[0] = o.x + o.r[0] * x;
          p[1] = o.y + y;
          p[2] = o.z + o.r[2] * x;
        });
      });
      out.send();
    },
    get piece() {
      return out.piece;
    },
  };
}
