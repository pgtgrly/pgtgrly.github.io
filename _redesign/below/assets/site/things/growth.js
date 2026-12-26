/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What grows down here: roots, ferns, grass, moss, and the hanging garden.
import { box, hook, ring, through, trace } from '../curve.js';

const { PI } = Math;

// a root: it wanders, thins out, and ends in the curve
const root = (p, x, y, angle, long, w, depth, style) => {
  const pts = [[x, y]];
  const n = Math.max(3, Math.round(long / 0.55));
  let a = angle;
  for (let i = 0; i < n; i++) {
    a += p.between(-0.42, 0.42) + (PI / 2 - a) * 0.12;
    x += Math.cos(a) * (long / n);
    y += Math.sin(a) * (long / n);
    pts.push([x, y]);
  }
  const line = through(pts);
  const turn = p.pick([-1, 1]);
  const tail = hook(x, y, a, Math.max(0.35, w * 7), turn, { wind: 1.2, lean: 0.2 }).slice(1);
  const whole = [
    ...line.map(([u, v], i) => [u, v, 1 - (0.62 * i) / line.length]),
    ...tail.map(([u, v, k]) => [u, v, 0.38 * k]),
  ];
  if (depth > 0) {
    const kids = p.pick([1, 2, 2, 3]);
    for (let i = 0; i < kids; i++) {
      const at = Math.floor(line.length * p.between(0.18, 0.85));
      const [u, v] = line[at];
      root(
        p,
        u,
        v,
        a + p.between(0.4, 1.1) * p.pick([-1, 1]),
        long * p.between(0.3, 0.6),
        w * (1 - (0.6 * at) / line.length) * 0.6,
        depth - 1,
        style,
      );
    }
  }
  const { tone = 0.2, lit = 0.35 } = style;
  p.ink(p.shake(whole, 0.02), w + 0.035, { from: 1, till: 0.4 });
  p.ink(whole, w, { from: 1, till: 0.4, tone, lit });
  p.ink(
    whole.map(([u, v, k]) => [u + w * 0.22 * k, v - w * 0.1 * k, k]),
    w * 0.22,
    { from: 0.3, till: 0.1, tone: tone + 0.34, lit: 0.9, a: 0.8 },
  );
  p.blot(ring(...tail.at(-1).slice(0, 2), w * 0.24 + 0.012));
};
export const roots = (seed, { wide = 3.4, long = 4.4, many = 5, w = 0.2, tone = 0.2 } = {}) => ({
  seed,
  box: [-wide / 2 - 1.3, -0.35, wide / 2 + 1.3, long + 1.3],
  draw(p) {
    for (let i = 0; i < many; i++)
      root(
        p,
        -wide / 2 + ((i + p.between(0.2, 0.8)) * wide) / many,
        -0.5,
        PI / 2 + p.between(-0.3, 0.3),
        long * p.between(0.45, 0.95),
        w * p.between(0.6, 1.2),
        2,
        { tone },
      );
  },
});

export const fern = (seed, { many = 7, size = 1.9, tone = 0.3 } = {}) => ({
  seed,
  box: [-size * 0.95, -size * 0.98, size * 0.95, 0.15],
  draw(p) {
    for (let i = 0; i < many; i++) {
      const k = (i / (many - 1)) * 2 - 1 + p.between(-0.08, 0.08);
      const turn = k < 0 ? -1 : 1;
      const w = 0.045 * p.between(0.8, 1.3);
      const s = size * p.between(0.62, 1) * (1 - 0.25 * Math.abs(k));
      const line = hook(k * 0.12, 0.08, -PI / 2 + k * 0.85, s, turn, { wind: 1.25, lean: 0.12, tight: 3 });
      for (let j = Math.round(line.length * 0.16); j < line.length * 0.82; j += 5) {
        const [a, b] = [line[j], line[j + 1]];
        const d = Math.atan2(b[1] - a[1], b[0] - a[0]);
        const l = 0.24 * (1 - j / line.length) * p.between(0.7, 1.2) * (s / 1.6);
        for (const q of [-1, 1])
          p.ink(
            [
              [a[0], a[1]],
              [a[0] + Math.cos(d + q * 0.9) * l * 0.6, a[1] + Math.sin(d + q * 0.9) * l * 0.6],
              [a[0] + Math.cos(d + q * 0.55) * l, a[1] + Math.sin(d + q * 0.55) * l],
            ],
            0.05,
            { from: 0.5, till: 0.02, tone: tone * (q * turn > 0 ? 0.35 : 0.8), lit: 0.5 },
          );
      }
      p.hook(k * 0.12, 0.08, -PI / 2 + k * 0.85, s, turn, {
        w,
        wind: 1.25,
        lean: 0.12,
        tight: 3,
        tone,
        lit: 0.7,
        line: 0.012,
      });
    }
  },
});

export const grass = (seed, { wide = 3, high = 0.9, many = 60, tone = 0.24 } = {}) => ({
  seed,
  box: [-wide / 2 - 0.4, -high - 0.25, wide / 2 + 0.4, 0.25],
  draw(p) {
    for (let i = 0; i < many; i++) {
      const u = p.r() * 2 - 1;
      const x = (u * wide) / 2;
      const h = high * p.between(0.35, 1) * (1 - 0.55 * u * u);
      const lean = p.between(-0.28, 0.28) + u * 0.16;
      if (i % 9 === 4)
        p.hook(x, 0.1, -PI / 2 + lean, h * 1.5, lean > 0 ? 1 : -1, {
          w: 0.028,
          wind: 1.1,
          tone: tone + 0.12,
          lit: 0.6,
          line: 0.008,
        });
      else
        p.ink(
          trace(x, 0.14).bend(x + lean * h * 0.3, -h * 0.6, x + lean * h * 1.5, -h).p,
          p.between(0.035, 0.07),
          { from: 0.8, till: 0.02, tone: p.pick([0, 0, tone, tone + 0.2]), lit: 0.4 },
        );
    }
  },
});

// moss: soft round cushions that lean on each other, short pile, and here and there a stalk with a dot on it that lights when a lamp comes near
export const moss = (seed, { wide = 2.2, high = 0.5 } = {}) => ({
  seed,
  box: [-wide / 2 - 0.45, -high - 0.75, wide / 2 + 0.45, 0.45],
  draw(p) {
    const h = wide / 2;
    const n = Math.round(wide * 2.4);
    const cushions = Array.from({ length: n }, (_, i) => {
      const u = ((i + 0.5) / n) * 2 - 1;
      const r = p.between(0.26, 0.44) * (1.12 - 0.45 * u * u);
      return [
        u * (h - 0.2) + p.between(-0.06, 0.06),
        r * p.between(0.05, 0.4) - 0.02,
        r,
        high * p.between(0.62, 1.05) * (1.05 - 0.5 * u * u),
      ];
    }).sort((a, b) => b[3] - a[3]);
    const stalks = [];
    for (const [x, y, r, k] of cushions) {
      // the pile stands up all round: many short soft strokes instead of a line
      for (let i = 0; i < 90; i++) {
        const a = PI + (i / 89) * PI + p.between(-0.04, 0.04);
        const [ex, ey] = [x + Math.cos(a) * r, y + Math.sin(a) * k];
        p.ink(
          [
            [ex - Math.cos(a) * 0.05, ey - Math.sin(a) * 0.05],
            [ex + Math.cos(a) * p.between(0.02, 0.05), ey + Math.sin(a) * p.between(0.02, 0.05)],
          ],
          0.035,
          { from: 1, till: 0.2, tone: p.pick([0.05, 0.16, 0.24]), lit: 0.5 },
        );
      }
      const dome = trace(x - r, y + 0.02)
        .arc(x, y, r, k, 180, 360)
        .bend(x, y + 0.14, x - r, y + 0.02).p;
      p.solid(dome, {
        tone: 0.56,
        foot: 0.16,
        lit: 0.9,
        shade: 0.2,
        deep: 0.1,
        rim: 0,
        line: 0,
        shake: 0.01,
        inside: () => {
          for (let i = 0; i < 150; i++) {
            const [a, b] = [p.r() * 2 * PI, Math.sqrt(p.r())];
            const [u, v] = [Math.cos(a) * b, Math.sin(a) * b];
            const up = 0.5 - 0.5 * v + 0.18 * u;
            p.dot(x + u * r, y + v * k, p.between(0.012, 0.03), {
              tone: Math.max(0.05, 0.2 + 0.62 * up + p.between(-0.16, 0.12)),
              lit: 0.95,
              a: 0.55,
            });
          }
          p.wash(x + r * 0.2, y - k * 0.72, r * 0.8, k * 0.45, { tone: 0.85, lit: 1, a: 0.4 });
        },
      });
      for (let i = 0; i < 2; i++)
        if (p.r() < 0.75) stalks.push([x + p.between(-0.6, 0.6) * r, y - k * p.between(0.55, 0.9)]);
    }
    for (const [x, y] of stalks) {
      const [u, v] = [x + p.between(-0.08, 0.08), y - p.between(0.12, 0.34)];
      p.ink(trace(x, y).bend(x, v + 0.03, u, v).p, 0.018, { from: 1, till: 0.6, tone: 0.3, lit: 0.8 });
      p.dot(u, v, 0.036, { tone: 0.1 }).dot(u, v, 0.026, { tone: 1, lit: 1, glow: 1 });
      p.wash(u, v, 0.12, 0.12, { tone: 1, lit: 1, glow: 0.6, a: 0.5 });
    }
  },
});

// a garden that hangs: a hoop on a rope, ferns growing up in it, and notes tied to the roots below
export const hoop = (seed) => ({
  seed,
  box: [-1.6, -3.9, 1.6, 3.5],
  draw(p) {
    p.ink(
      [
        [0, -3.8],
        [0, -1.2],
      ],
      0.035,
      { from: 1, till: 1 },
    );
    for (const k of [-1, 1])
      p.hook(k * 0.03, -1.16, -PI / 2 + k * 0.5, 0.9, k, { w: 0.05, tone: 0.34, wind: 1.2 });
    for (let i = 0; i < 7; i++) {
      const k = i / 3 - 1;
      p.hook(
        k * 0.62,
        Math.sqrt(1.1 - k * k * 0.42) - 0.1,
        -PI / 2 + k * 0.5,
        p.between(1, 1.9),
        k < 0 ? -1 : 1,
        { w: 0.06, tone: 0.36, wind: 1.2, lean: 0.15, thorn: 0.6 },
      );
    }
    p.solid(ring(0, 0, 1.2).concat(ring(0, 0, 1.07).reverse()), {
      tone: 0.4,
      lit: 0.8,
      shade: 0,
      line: 0.024,
      wet: 0,
    });
    for (let i = 0; i < 5; i++) {
      const a = PI * (0.18 + 0.16 * i);
      const [x, y] = [Math.cos(a) * 1.13, Math.sin(a) * 1.13];
      const end = p.between(1.7, 2.7);
      p.ink(
        through([
          [x, y],
          [x + p.between(-0.12, 0.12), (y + end) / 2],
          [x, end],
        ]),
        0.03,
        { till: 0.6, tone: 0.1 },
      );
      p.at(x, end, p.between(-0.25, 0.25), () => {
        p.solid(box(-0.15, 0, 0.3, 0.44), { tone: 0.95, foot: 0.8, lit: 1, deep: 0.03, line: 0.018, wet: 0 });
        for (const k of [0.12, 0.2, 0.28])
          p.ink(
            [
              [-0.1, k],
              [p.between(0, 0.1), k],
            ],
            0.012,
            { from: 1, till: 1, a: 0.6 },
          );
      });
    }
  },
});
