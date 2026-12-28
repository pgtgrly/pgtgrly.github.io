/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The workshop from the inside: a wall full of tools, the stove with something in it that doesn't belong there, tiles on a string.
import { box, ring, through, trace } from '../curve.js';
import { glyph } from './alphabet.js';
import { lantern } from './iron.js';

const { PI } = Math;

const jar = (p, x, y, s, tone, glow = 0) => {
  p.solid(
    trace(x - 0.13 * s, y)
      .to(x - 0.15 * s, y - 0.26 * s)
      .bend(x - 0.14 * s, y - 0.34 * s, x - 0.08 * s, y - 0.35 * s)
      .to(x + 0.08 * s, y - 0.35 * s)
      .bend(x + 0.14 * s, y - 0.34 * s, x + 0.15 * s, y - 0.26 * s)
      .to(x + 0.13 * s, y)
      .to(x - 0.13 * s, y).p,
    { tone, foot: tone * 0.7, lit: 0.8, glow, deep: 0.02, line: 0.018, wet: 0 },
  );
  p.solid(box(x - 0.09 * s, y - 0.42 * s, 0.18 * s, 0.08 * s), {
    tone: 0.5,
    lit: 0.8,
    deep: 0.01,
    line: 0.014,
    wet: 0,
  });
};
const TOOLS = [
  (p) =>
    p.ink(
      [
        [0, 0],
        [0, 0.5],
      ],
      0.06,
      { from: 1, till: 1, tone: 0.5, lit: 0.8 },
    ) && p.solid(box(-0.15, -0.07, 0.3, 0.12), { tone: 0.4, lit: 0.9, deep: 0.02, line: 0.016 }),
  (p) =>
    p.ink(
      [
        [0, 0.12],
        [0, 0.55],
      ],
      0.05,
      { from: 1, till: 1, tone: 0.35, lit: 0.9 },
    ) &&
    p.ink(trace(-0.09, -0.06).arc(0, 0, 0.1, 0.1, 210, -30).p, 0.05, {
      from: 1,
      till: 1,
      tone: 0.35,
      lit: 0.9,
    }),
  (p) =>
    p.solid(trace(-0.05, 0).to(0.05, 0).to(0.18, 0.55).to(-0.18, 0.55).to(-0.05, 0).p, {
      tone: 0.6,
      lit: 0.9,
      deep: 0.02,
      line: 0.016,
    }),
  (p) =>
    p.ink(ring(0, 0.16, 0.15), 0.04, { from: 1, till: 1, tone: 0.4, lit: 0.8 }) &&
    p.ink(
      [
        [0, 0.3],
        [0, 0.6],
      ],
      0.05,
      { from: 1, till: 1, tone: 0.5, lit: 0.8 },
    ),
];

// the wall at the back, `w` by `h`, its foot at y = 0. `way`: [x, y, r] of the round hole that leads out
export const room = (w = 13, h = 7.4, way = null) => ({
  seed: 12,
  box: [-w / 2 - 0.4, -h - 1.5, w / 2 + 0.4, 0.4],
  draw(p) {
    const x0 = -w / 2;
    p.solid(
      trace(x0, 0.2)
        .to(x0, -h)
        .bend(0, -h - 1.4, w / 2, -h)
        .to(w / 2, 0.2)
        .to(x0, 0.2).p,
      {
        tone: 0.42,
        foot: 0.3,
        lit: 0.6,
        deep: 0.2,
        line: 0.05,
        inside: () => {
          for (let x = x0 + 0.5; x < w / 2; x += 0.62)
            p.ink(
              [
                [x, 0.2],
                [x + p.between(-0.02, 0.02), -h - 1],
              ],
              0.016,
              { from: 1, till: 1, a: 0.55 },
            );
          for (let i = 0; i < 60; i++) {
            const [x, y] = [p.between(x0, w / 2), -p.between(0, h)];
            p.ink(
              [
                [x, y],
                [x + 0.02, y - p.between(0.2, 0.7)],
              ],
              0.012,
              { a: 0.4 },
            );
          }
        },
      },
    );
    p.solid(box(x0, -1.5, w, 0.12), { tone: 0.56, lit: 0.9, deep: 0.03, line: 0.022 });
    // the round window
    const [wx, wy, r] = [w * 0.1, -h * 0.66, 1.15];
    p.solid(ring(wx, wy, r + 0.17), { tone: 0.5, lit: 0.8, deep: 0.05, line: 0.034 });
    p.solid(ring(wx, wy, r), { tone: 0.98, foot: 0.74, glow: 0.75, shade: 0, rim: 0, line: 0.026 });
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 4 + 0.39;
      p.ink(
        [
          [wx + Math.cos(a) * r, wy + Math.sin(a) * r],
          [wx - Math.cos(a) * r, wy - Math.sin(a) * r],
        ],
        0.045,
        { from: 1, till: 1 },
      );
    }
    p.ink(ring(wx, wy, r * 0.42), 0.04, { from: 1, till: 1 });
    // shelves, and what has been put on them since
    for (const [x, y, long] of [
      [x0 + w * 0.2, -h * 0.76, w * 0.26],
      [x0 + w * 0.2, -h * 0.55, w * 0.26],
      [w * 0.34, -h * 0.62, w * 0.2],
      [w * 0.34, -h * 0.42, w * 0.2],
    ]) {
      for (const k of [-0.42, 0.42])
        p.hook(x + k * long, y + 0.62, -PI / 2, 0.75, k > 0 ? -1 : 1, { w: 0.05, tone: 0.34, wind: 0.8 });
      for (let a = x - long / 2 + 0.2; a < x + long / 2 - 0.15;) {
        const kind = p.pick(['jar', 'jar', 'books', 'box', 'lamp', 'gap']);
        if (kind === 'jar') jar(p, a, y, p.between(0.8, 1.25), p.between(0.5, 0.9), p.r() < 0.3 ? 0.5 : 0);
        if (kind === 'books')
          for (let i = 0; i < 3; i++) {
            const t = p.between(0.3, 0.75);
            p.solid(box(a - 0.12 + i * 0.1, y - p.between(0.36, 0.52), 0.09, 0.5), {
              tone: t,
              foot: t,
              lit: 0.7,
              deep: 0.01,
              line: 0.014,
              wet: 0,
            });
          }
        if (kind === 'box')
          p.solid(box(a - 0.16, y - 0.28, 0.34, 0.28), { tone: 0.46, lit: 0.7, deep: 0.03, line: 0.018 });
        if (kind === 'lamp') lantern(p, a, y - 0.78, 0.9);
        a += p.between(0.36, 0.52);
      }
      p.solid(box(x - long / 2, y, long, 0.1), { tone: 0.6, lit: 0.9, deep: 0.03, line: 0.022 });
    }
    // tools, each on its nail
    for (let i = 0; i < 7; i++) {
      const [x, y] = [-w * 0.13 + i * 0.36, -h * 0.4 + 0.06 * (i % 2)];
      p.dot(x, y - 0.06, 0.03);
      p.at(x, y, p.between(-0.1, 0.1), () => p.pick(TOOLS)(p));
    }
    // a clock that has stopped
    p.solid(ring(-w * 0.09, -h * 0.72, 0.42), { tone: 0.5, lit: 0.8, deep: 0.03 });
    p.solid(ring(-w * 0.09, -h * 0.72, 0.33), { tone: 0.92, lit: 0.8, shade: 0.2, line: 0.018 });
    p.ink(
      [
        [-w * 0.09, -h * 0.72],
        [-w * 0.09 + 0.02, -h * 0.72 - 0.25],
      ],
      0.03,
      { from: 1, till: 0.3 },
    ).ink(
      [
        [-w * 0.09, -h * 0.72],
        [-w * 0.09 + 0.17, -h * 0.72 + 0.06],
      ],
      0.036,
      { from: 1, till: 0.3 },
    );
    if (!way) return;
    const [hx, hy, hr] = way;
    p.solid(ring(hx, hy, hr + 0.3), { tone: 0.5, foot: 0.34, lit: 0.8, deep: 0.08, line: 0.044, ticks: 1 });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 2 * PI;
      p.ink(
        [
          [hx + Math.cos(a) * hr, hy + Math.sin(a) * hr],
          [hx + Math.cos(a) * (hr + 0.29), hy + Math.sin(a) * (hr + 0.29)],
        ],
        0.022,
        { from: 1, till: 1 },
      );
    }
    p.c.save();
    p.c.globalCompositeOperation = 'destination-out';
    p.blot(ring(hx, hy, hr), 0);
    p.c.restore();
    p.ink(ring(hx, hy, hr), 0.05, { from: 1, till: 1 });
    for (const [a, k] of [
      [-0.7, 1],
      [-2.4, -1],
    ])
      p.hook(hx + Math.cos(a) * (hr + 0.24), hy + Math.sin(a) * (hr + 0.24), a + 0.4 * k, 0.9, k, {
        w: 0.07,
        tone: 0.42,
        wind: 1.1,
      });
  },
});

// the floor of the workshop, seen a little from above, open to the shaft in front
export const boards = (w = 12) => ({
  seed: 8,
  box: [-w / 2 - 0.3, -0.75, w / 2 + 0.3, 2.6],
  draw(p) {
    const h = w / 2;
    for (const k of [-0.7, 0, 0.7])
      for (const s of [-1, 1])
        p.hook(k * h, 1.4, s > 0 ? -0.7 : PI + 0.7, 1.7, -s, { w: 0.13, tone: 0.28, wind: 0.9, thorn: 0.8 });
    p.solid(box(-h, 0.1, w, 0.5), { tone: 0.42, foot: 0.26, lit: 0.6, deep: 0.05, ticks: 0.8 });
    for (let x = -h + 0.5; x < h; x += 1.1)
      p.solid(box(x, 0.3, 0.34, 0.34), { tone: 0.5, foot: 0.3, lit: 0.6, deep: 0.05, line: 0.022 });
    p.solid(
      trace(-h - 0.08, 0.12)
        .to(-h + 0.5, -0.6)
        .to(h - 0.5, -0.6)
        .to(h + 0.08, 0.12)
        .to(-h - 0.08, 0.12).p,
      { tone: 0.76, foot: 0.6, lit: 1, shade: 0, line: 0.028 },
    );
    for (let i = -12; i <= 12; i++)
      p.ink(
        [
          [(i / 12) * (h - 0.5), -0.59],
          [(i / 12) * h, 0.11],
        ],
        0.014,
        { from: 1, till: 1, a: 0.65 },
      );
    for (let i = 0; i < 16; i++) {
      const k = p.between(-0.9, 0.9);
      const t = p.r();
      p.ink(
        [
          [k * (h - 0.5 * t) - 0.12, 0.05 - t * 0.6],
          [k * (h - 0.5 * t) + 0.14, 0.05 - t * 0.6],
        ],
        0.012,
        { a: 0.6 },
      );
    }
  },
});

// the stove. Its door is open, and one can see what is in there
export const STOVE = { mouth: [0, 1.02], r: 0.52 };
export const stove = {
  seed: 6,
  box: [-1.6, -6.4, 1.6, 0.25],
  draw(p) {
    p.solid(box(-0.2, -6.3, 0.4, 4), { tone: 0.34, foot: 0.28, lit: 0.6, deep: 0.07, line: 0.03 });
    for (const y of [-5.4, -4.2, -3])
      p.solid(box(-0.27, y, 0.54, 0.13), { tone: 0.46, lit: 0.8, deep: 0.03, line: 0.02 });
    for (const k of [-1, 1])
      p.hook(k * 0.62, -0.2, k > 0 ? 0.9 : PI - 0.9, 0.8, k, { w: 0.13, tone: 0.3, wind: 0.8 });
    const half = trace(0, -2.45)
      .to(0.62, -2.45)
      .bend(0.72, -2.2, 0.86, -1.9)
      .bend(1.16, -1.1, 0.9, -0.35)
      .to(0.78, -0.12)
      .to(0, -0.12).p;
    p.solid(half.concat(half.map(([x, y]) => [-x, y]).reverse()), {
      tone: 0.36,
      foot: 0.2,
      lit: 0.7,
      deep: 0.16,
      ticks: 1.2,
      line: 0.044,
    });
    p.solid(trace(-0.86, -2.4).to(-0.7, -2.6).to(0.7, -2.6).to(0.86, -2.4).to(-0.86, -2.4).p, {
      tone: 0.5,
      lit: 0.9,
      deep: 0.03,
      line: 0.028,
    });
    for (const k of [-1, 1])
      p.hook(k * 0.5, -1.98, k > 0 ? -0.2 : PI + 0.2, 0.42, k, { w: 0.04, tone: 0.5, line: 0.012 });
    const { mouth, r } = STOVE;
    p.solid(ring(0, -mouth[1], r + 0.12), { tone: 0.44, lit: 0.8, deep: 0.04, line: 0.03 });
    p.solid(ring(0, -mouth[1], r), { tone: 0.9, foot: 1, glow: 0.9, shade: 0, rim: 0, line: 0.026 });
    // flames, in the same curve
    for (const [x, s, k] of [
      [-0.3, 0.7, 1],
      [0.3, 0.75, -1],
      [-0.12, 0.5, -1],
      [0.16, 0.45, 1],
    ])
      p.hook(x, -mouth[1] + r * 0.82, -PI / 2, s, k, {
        w: 0.12,
        tone: 0.78,
        glow: 0.9,
        wind: 0.7,
        line: 0.012,
        drop: 0.4,
      });
    // the door
    p.at(-r - 0.14, -mouth[1], 0, () => {
      p.solid(ring(-0.24, 0, 0.24, r + 0.04), { tone: 0.38, lit: 0.8, deep: 0.05, line: 0.03 });
      p.hook(-0.38, 0.05, PI * 0.8, 0.32, 1, { w: 0.045, tone: 0.6, line: 0.012 });
    });
    p.solid(box(-0.62, -0.34, 1.24, 0.12), { tone: 0.5, lit: 0.9, deep: 0.02, line: 0.02 });
  },
};
// round, black, with a wick: the one thing nobody should put in there
export const bomb = (lit = 0) => ({
  box: [-0.6, -1, 0.9, 0.5],
  draw(p) {
    p.solid(ring(0, 0, 0.4), { tone: 0.24, foot: 0.08, lit: 0.8, deep: 0.1, line: 0.034, wet: 0 });
    p.blot(
      through(
        [
          [-0.2, -0.2],
          [-0.08, -0.29],
          [-0.12, -0.18],
          [-0.23, -0.1],
        ],
        true,
      ),
      0,
      { tone: 0.9, lit: 1 },
    );
    p.at(0.2, -0.36, 0.5, () =>
      p.solid(box(-0.11, -0.08, 0.22, 0.15), { tone: 0.4, lit: 0.9, deep: 0.02, line: 0.02 }),
    );
    const wick = p.hook(0.24, -0.43, -PI / 2 + 0.5, 0.62, 1, {
      w: 0.035,
      tone: 0.7,
      wind: 0.6,
      line: 0.01,
      drop: 0,
    });
    const [x, y] = wick.at(-1);
    if (lit)
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * 2 * PI + lit;
        const l = i % 2 ? 0.1 : 0.18;
        p.ink(
          [
            [x + Math.cos(a) * 0.05, y + Math.sin(a) * 0.05],
            [x + Math.cos(a) * l, y + Math.sin(a) * l],
          ],
          0.03,
          { from: 1, till: 0.1, tone: 1, glow: 1 },
        );
      }
  },
});
export const bellows = {
  box: [-1, -0.75, 1.3, 0.12],
  draw(p) {
    p.solid(
      trace(-0.75, -0.1)
        .bend(-0.8, -0.6, -0.1, -0.62)
        .to(0.5, -0.36)
        .to(0.5, -0.2)
        .to(-0.1, -0.02)
        .bend(-0.72, 0.02, -0.75, -0.1).p,
      { tone: 0.5, foot: 0.3, lit: 0.7, deep: 0.06, ticks: 1 },
    );
    for (const k of [0.2, 0.4, 0.6])
      p.ink(trace(-0.68 + k * 0.2, -0.12 - k * 0.6).to(0.44, -0.24 - k * 0.1).p, 0.018, { from: 1, till: 1 });
    p.solid(trace(0.48, -0.35).to(1.2, -0.29).to(1.2, -0.23).to(0.48, -0.2).to(0.48, -0.35).p, {
      tone: 0.4,
      lit: 0.9,
      deep: 0.02,
      line: 0.02,
    });
    p.hook(-0.72, -0.5, PI, 0.4, 1, { w: 0.05, tone: 0.5 });
  },
};
// one letter of the game, on a peg
export const tile = (ch, seed = 1) => ({
  seed,
  box: [-0.62, -0.95, 0.62, 0.72],
  draw(p) {
    p.ink(
      [
        [-0.3, -0.5],
        [0, -0.86],
        [0.3, -0.5],
      ],
      0.03,
      { from: 1, till: 1, tone: 0.4, lit: 0.7 },
    );
    p.at(0, 0, p.between(-0.04, 0.04), () => {
      p.solid(box(-0.5, -0.5, 1.04, 1.06), { tone: 0.44, lit: 0.6, deep: 0.02, line: 0.03 });
      p.solid(box(-0.5, -0.5, 1, 1), {
        tone: 1,
        foot: 0.88,
        lit: 0.8,
        glow: 0.2,
        shade: 0.16,
        deep: 0.04,
        line: 0.028,
      });
      p.at(
        0,
        0.36,
        0,
        () =>
          glyph(ch)
            .parts()
            .forEach((q) => p.blot(q, 0.02, { tone: 0.08 })),
        0.185,
      );
    });
  },
});
export const bench = {
  seed: 15,
  box: [-1.9, -2.2, 1.9, 0.15],
  draw(p) {
    for (const x of [-1.45, 1.3])
      p.solid(box(x, -0.95, 0.2, 0.98), { tone: 0.4, foot: 0.28, lit: 0.6, deep: 0.04 });
    p.ink(
      [
        [-1.35, -0.3],
        [1.4, -0.3],
      ],
      0.09,
      { from: 1, till: 1, tone: 0.3, lit: 0.5 },
    );
    p.solid(box(-1.7, -1.16, 3.4, 0.24), { tone: 0.6, foot: 0.42, lit: 0.9, deep: 0.04 });
    p.solid(box(-1.4, -1.5, 0.5, 0.34), { tone: 0.36, lit: 0.9, deep: 0.04 });
    p.ink(
      [
        [-1.5, -1.36],
        [-0.75, -1.36],
      ],
      0.05,
      { from: 1, till: 1, tone: 0.6, lit: 1 },
    );
    jar(p, -0.35, -1.16, 1.3, 0.8, 0.4);
    jar(p, 0.02, -1.16, 0.9, 0.5);
    p.at(0.6, -1.17, 0, () =>
      p.solid(trace(-0.3, 0).to(-0.26, -0.3).to(0.26, -0.3).to(0.3, 0).to(-0.3, 0).p, {
        tone: 0.5,
        lit: 0.8,
        deep: 0.03,
      }),
    );
    // a small lamp with a bent neck
    p.hook(1.3, -1.16, -PI / 2 - 0.15, 1.45, -1, {
      w: 0.06,
      tone: 0.4,
      wind: 0.6,
      lean: 0.25,
      tight: 2,
      drop: 0,
    });
  },
};
// soot: a cloud made of curls
export const puff = (seed) => ({
  seed,
  box: [-2.1, -2.1, 2.1, 2.1],
  draw(p) {
    for (let i = 0; i < 22; i++) {
      const [a, r] = [p.r() * 6.28, Math.sqrt(p.r()) * 1.15];
      p.solid(ring(Math.cos(a) * r, Math.sin(a) * r * 0.9, p.between(0.4, 0.75)), {
        tone: p.between(0.1, 0.26),
        foot: 0.04,
        lit: 0.6,
        deep: 0.1,
        shade: 0.5,
        line: 0.02,
        rim: 0.3,
      });
    }
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.28 + p.between(-0.2, 0.2);
      p.hook(Math.cos(a) * 1.1, Math.sin(a), a, p.between(0.7, 1.05), p.pick([-1, 1]), {
        w: 0.12,
        tone: 0.14,
        wind: 1.1,
      });
    }
  },
});
// A cut-glass roundel in a brass mount. Two smaller pieces catch the light
// at its sides, stamped with the movement of the same app.
export const pendant = (mark, motion, side) => ({
  seed: 31,
  box: [-0.8, -1.01, 0.8, 0.89],
  draw(p) {
    p.ink(
      [
        [0, -0.99],
        [0, -0.63],
      ],
      0.046,
      { from: 1, till: 1, lit: 0.74 },
    );
    const lip = { tone: 0.61, foot: 0.28, lit: 0.95, deep: 0.02, line: 0.033 };
    p.solid(ring(0, -0.68, 0.12), lip);
    p.dot(0, -0.68, 0.055);
    p.solid(ring(0.024, 0.045, 0.664), lip);
    p.solid(ring(0, 0, 0.65), { ...lip, tone: 0.9, foot: 0.4, glow: 0.22 });
    p.solid(ring(0, 0, 0.556), {
      tone: 0.95,
      foot: 0.58,
      lit: 1,
      glow: 1,
      shade: 0.28,
      line: 0.03,
      rim: 0.8,
    });
    for (let n = 0; n < 16; n++) {
      const a = (n * PI) / 8;
      p.dot(0.606 * Math.cos(a), 0.606 * Math.sin(a), 0.019, { tone: 1, lit: 0.91, glow: 0.82 });
    }
    if (mark && !side) {
      p.at(
        -0.423,
        -0.423,
        0,
        () => {
          p.c.fillStyle = p.paint(0.09, 0.24);
          p.c.fill(new Path2D(mark), 'evenodd');
        },
        0.00846,
      );
    } else if (motion === 'orbit') {
      p.at(0, 0, -0.64, () => {
        p.ink(ring(0, 0, 0.433, 0.19), 0.05, { from: 1, till: 1 });
        p.dot(0, 0, 0.215);
        p.dot(-0.33, 0.12, 0.108);
      });
    } else if (motion === 'pour') {
      p.solid(
        trace(0, -0.424)
          .to(0.205, -0.096)
          .to(0.228, 0.033)
          .to(0.154, 0.18)
          .to(0, 0.23)
          .to(-0.154, 0.18)
          .to(-0.228, 0.033)
          .to(-0.205, -0.096).p,
        { tone: 0.085, foot: 0.2, line: 0.038 },
      );
      p.ink(
        [
          [-0.25, 0.32],
          [0.25, 0.32],
        ],
        0.05,
        { from: 1, till: 1 },
      );
    } else {
      p.ink(
        [
          [-0.02, -0.42],
          [-0.31, 0.055],
          [0, 0.055],
          [-0.025, 0.416],
          [0.31, -0.1],
          [0.032, -0.1],
          [-0.02, -0.42],
        ],
        0.084,
        { from: 1, till: 1 },
      );
    }
    p.dot(-0.32, -0.288, 0.067, { tone: 1, lit: 1, glow: 1, a: 0.89 });
    p.dot(0, 0.742, 0.081, { tone: 0.72, lit: 0.92, glow: 0.58 });
  },
});
