/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What moves on the page: a flag, chimney smoke, a small bomb somebody left lying about, birds.
import { RED, GOLD, ORANGE } from './pen.js';
const { sin, cos, max } = Math;

// q is how big things are: smaller on a phone
const flag = (m, t, [fx, fy], h, q) => {
  const W0 = 1.15 * q;
  const wave = (u, v) => [fx + u * W0, fy + h - 0.08 - v * 0.62 * q + 0.11 * sin(u * 5 - t * 6) * u];
  m.line(
    [0, 0.25, 0.5, 0.75, 1].map((u) => wave(u, 0)),
    { w: 0.06, ink: RED, seed: 5 },
  );
  m.line(
    [0, 0.25, 0.5, 0.75, 1].map((u) => wave(u, 1)),
    { w: 0.06, ink: RED, seed: 6 },
  );
  m.line([wave(1, 0), wave(0.78, 0.5), wave(1, 1)], { w: 0.06, ink: RED, seed: 7 });
  for (let i = 1; i < 7; i++)
    m.line([wave(i / 7.6, 0.08), wave(i / 7.6 - 0.05, 0.92)], {
      w: 0.11,
      ink: RED,
      press: 0.8,
      seed: 8 + i,
    });
};
const chimney = (m, t, x, y, q) => {
  for (let i = 0; i < 4; i++) {
    const k = (t * 0.16 + i / 4) % 1;
    m.ring(x + 0.5 * k + 0.18 * sin(k * 7 + i), y + 0.55 * q + k * 1.7 * q, (0.1 + 0.26 * k) * q, {
      w: 0.045,
      press: (1 - k) * 1.1,
      seed: 20 + i,
      n: 12,
      from: i * 2,
    });
  }
  for (const s of [-1, 1])
    m.line(
      [
        [x + s * 0.15 * q, y],
        [x + s * 0.15 * q, y + 0.42 * q],
      ],
      { w: 0.06, seed: 30 },
    );
  m.line(
    [
      [x - 0.22 * q, y + 0.42 * q],
      [x + 0.22 * q, y + 0.42 * q],
    ],
    { w: 0.08, seed: 31 },
  );
};
const bomb = (m, t, o, q) => {
  const R0 = 0.4 * q * o.k,
    by = o.y + R0;
  for (let i = 0; i < 7; i++) {
    const v = (i - 3) / 3.4,
      w = Math.sqrt(1 - v * v) * R0;
    m.line(
      [
        [o.x - w, by + v * R0],
        [o.x + w * (i === 5 ? 0.1 : 1), by + v * R0],
      ],
      { w: 0.15 * q * o.k, seed: 60 + i, press: 1.5, taper: 0.05 },
    );
  }
  m.line(
    [
      [o.x + 0.22 * q * o.k, by + R0 * 0.8],
      [o.x + 0.34 * q * o.k, by + R0 * 1.15],
    ],
    { w: 0.22 * q * o.k, seed: 68, press: 1.5, taper: 0 },
  );
  const f = o.s === 'lit' ? 1 - o.t / 2.1 : 1,
    tip = [
      [o.x + 0.34 * q, by + R0 * 1.2],
      [o.x + 0.46 * q, by + R0 * 1.75],
      [o.x + 0.74 * q, by + R0 * 1.8],
      [o.x + 0.86 * q, by + R0 * 1.35],
    ],
    n = 1 + Math.ceil(f * 3),
    cut = tip.slice(0, max(2, n));
  m.line(cut, { w: 0.05, seed: 69, press: 1.2, taper: 0 });
  if (o.s === 'lit') {
    const e = cut[cut.length - 1];
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + t * 9,
        l = (0.22 + 0.14 * sin(t * 47 + i * 2)) * q;
      m.line(
        [
          [e[0] + cos(a) * 0.07, e[1] + sin(a) * 0.07],
          [e[0] + cos(a) * l, e[1] + sin(a) * l],
        ],
        { w: 0.06, ink: i % 2 ? ORANGE : GOLD, press: 1.5, seed: 70 },
      );
    }
  }
};
const puff = (m, o, q) => {
  const k = o.t / 1.4;
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + 0.3,
      d = (0.4 + 1.5 * Math.sqrt(k)) * q;
    m.ring(o.x + cos(a) * d, o.y + 0.4 + sin(a) * d * 0.8 + k * 0.5, (0.3 + 0.35 * k) * q, {
      w: 0.06,
      press: (1 - k) * 1.3,
      seed: 80 + i,
      n: 12,
      from: i,
    });
  }
};
const birds = (m, t) => {
  for (let i = 0; i < 3; i++) {
    const u = 5.2 + i * 0.75 + 0.2 * sin(t * 0.4 + i),
      v = 7.35 + i * 0.22 + 0.1 * sin(t * 0.9 + i * 2),
      f = 0.13 * sin(t * 5 + i * 2);
    m.line(
      [
        [u - 0.28, v + 0.1 + f],
        [u - 0.12, v + 0.1 + f * 0.4],
        [u, v],
        [u + 0.12, v + 0.1 + f * 0.4],
        [u + 0.28, v + 0.1 + f],
      ],
      { w: 0.05, seed: 50 + i },
    );
  }
};

export function streetLife({ D, tall, z, top, R1 }) {
  const q = tall ? 0.72 : 1;
  return (m) => {
    const t = D.t,
      o = z.bomb;
    flag(m, t, z.flag, tall ? 1.5 : 1.35, q);
    chimney(m, t, R1.x + R1.w * 0.3, top, q);
    if (o.k > 0.02) bomb(m, t, o, q);
    if (o.s === 'off' && o.t < 1.4) puff(m, o, q);
    if (!tall) birds(m, t);
  };
}
