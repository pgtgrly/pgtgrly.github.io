/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The row of shops: four ways to build one, and in its window whatever stands for the app. Also the steps that lead there.
import { box, ring, trace } from '../curve.js';
import { glyph } from './alphabet.js';
import { lantern } from './iron.js';

const { PI } = Math;
export const WINDOW = { y: 1.62, w: 2.3, h: 1.75 }; // the middle of the window from the foot of the shop, y up, and its size

const frame = (kind, g) => {
  const [x, y0, y1] = [WINDOW.w / 2 + g, -WINDOW.y + WINDOW.h / 2 + g, -WINDOW.y - WINDOW.h / 2 - g];
  if (kind === 0)
    return trace(-x, y0)
      .to(-x, y1 + 0.55)
      .arc(0, y1 + 0.55, x, 0.55, 180, 360)
      .to(x, y0)
      .to(-x, y0).p;
  if (kind === 1)
    return trace(-x + 0.3, y0)
      .to(-x, y0 - 0.3)
      .to(-x, y1 + 0.3)
      .to(-x + 0.3, y1)
      .to(x - 0.3, y1)
      .to(x, y1 + 0.3)
      .to(x, y0 - 0.3)
      .to(x - 0.3, y0)
      .to(-x + 0.3, y0).p;
  if (kind === 2) return ring(0, (y0 + y1) / 2, x, (y0 - y1) / 2 + 0.06);
  return trace(-x, y0)
    .to(-x * 0.94, y1)
    .bend(0, y1 - 0.4, x * 0.94, y1)
    .to(x, y0)
    .to(-x, y0).p;
};
// a penguin who lives in one of the games
const penguin = (p, x, y, s) =>
  p.at(
    x,
    y,
    0,
    () => {
      for (const k of [-1, 1])
        p.solid(ring(k * 0.13, -0.02, 0.1, 0.045), { tone: 0.66, lit: 0.6, deep: 0.01, line: 0.018, wet: 0 });
      p.solid(
        trace(-0.26, -0.05)
          .curve(-0.36, -0.5, -0.26, -0.86, 0, -0.88)
          .curve(0.26, -0.86, 0.36, -0.5, 0.26, -0.05)
          .to(-0.26, -0.05).p,
        { tone: 0.16, foot: 0.1, lit: 0.6, deep: 0.03, line: 0.022, wet: 0 },
      );
      p.solid(
        trace(-0.17, -0.08)
          .curve(-0.26, -0.4, -0.18, -0.68, 0, -0.62)
          .curve(0.18, -0.68, 0.26, -0.4, 0.17, -0.08)
          .to(-0.17, -0.08).p,
        { tone: 0.96, lit: 0.6, deep: 0.02, line: 0.014, wet: 0 },
      );
      for (const k of [-0.08, 0.08]) p.dot(k, -0.6, 0.03);
      p.solid(trace(-0.05, -0.55).to(0.05, -0.55).to(0, -0.47).to(-0.05, -0.55).p, {
        tone: 0.66,
        deep: 0.005,
        line: 0.012,
        wet: 0,
      });
    },
    s,
  );

// `mark`: the outline that stands for the app, on a square of 100 by 100. `word`: letters for tiles, or nothing. `guest`: somebody who lives in it
export const shop = (i, mark = '', word = '', guest = '', motion = '') => ({
  seed: 40 + i * 7,
  box: [-2.35, -6.4, 2.35, 0.3],
  draw(p) {
    const kind = i % 4;
    const w = 1.62;
    const high = [4.1, 3.7, 4.3, 3.9][kind];
    p.solid(box(-w, -high, 2 * w, high + 0.1), {
      tone: [0.5, 0.42, 0.46, 0.54][kind],
      foot: 0.3,
      lit: 0.6,
      deep: 0.12,
      line: 0.044,
      ticks: 1,
    });
    // the roof
    if (kind === 0)
      p.solid(
        trace(-w - 0.4, -high + 0.02)
          .curve(-w * 0.6, -high - 0.4, -0.5, -high - 1.7, 0, -high - 1.75)
          .curve(0.5, -high - 1.7, w * 0.6, -high - 0.4, w + 0.4, -high + 0.02)
          .to(-w - 0.4, -high + 0.02).p,
        { tone: 0.38, foot: 0.24, lit: 0.8, deep: 0.16, line: 0.044, ticks: 1.4 },
      );
    if (kind === 1) {
      const t = trace(-w - 0.45, -high)
        .bend(-w * 0.5, -high - 1.45, 0, -high - 1.45)
        .bend(w * 0.5, -high - 1.45, w + 0.45, -high);
      for (let k = 3; k >= -4; k--)
        t.bend(((k + 0.5) / 4) * (w + 0.45), -high - 0.24, (k / 4) * (w + 0.45), -high);
      p.solid(t.p, { tone: 0.4, foot: 0.26, lit: 0.8, deep: 0.14, line: 0.044 });
      for (const k of [-0.5, 0, 0.5])
        p.ink(trace(0, -high - 1.44).bend(k * 2.6, -high - 0.9, k * (w + 0.45), -high).p, 0.022);
    }
    if (kind === 2)
      for (let k = 0; k < 4; k++)
        p.solid(box(-w * (1 - k * 0.24), -high - 0.38 * (k + 1), 2 * w * (1 - k * 0.24), 0.4), {
          tone: 0.44,
          foot: 0.32,
          lit: 0.8,
          deep: 0.05,
          line: 0.036,
        });
    if (kind === 3)
      p.solid(
        trace(-w - 0.35, -high)
          .curve(-w * 0.4, -high - 0.55, w * 0.1, -high - 1.5, w * 0.6, -high - 1.35)
          .curve(w * 1.05, -high - 1.2, w * 0.9, -high - 0.35, w + 0.4, -high)
          .to(-w - 0.35, -high).p,
        { tone: 0.4, foot: 0.26, lit: 0.9, deep: 0.16, line: 0.044, ticks: 1.2 },
      );
    p.hook(kind === 3 ? w * 0.6 : 0, -high - [1.7, 1.42, 1.5, 1.3][kind], -PI / 2, 1, i % 2 ? 1 : -1, {
      w: 0.07,
      tone: 0.4,
      wind: 1.2,
    });
    p.solid(box(-w - 0.16, -high - 0.02, 2 * w + 0.32, 0.17), {
      tone: 0.62,
      lit: 0.9,
      deep: 0.03,
      line: 0.028,
    });
    // the window: light, a shelf, and the thing itself hung up in the middle
    p.solid(frame(kind, 0.15), { tone: 0.5, foot: 0.32, lit: 0.8, deep: 0.05, line: 0.036 });
    p.solid(frame(kind, 0), {
      tone: 0.96,
      foot: 0.8,
      glow: 0.62,
      shade: 0,
      rim: 0,
      line: 0.028,
      inside: () => {
        const low = -WINDOW.y + WINDOW.h / 2;
        p.wash(0, -WINDOW.y - 0.3, 1.5, 1.1, { tone: 1, glow: 0.9, a: 0.9 });
        p.solid(box(-1.4, low - 0.2, 2.8, 0.3), { tone: 0.4, lit: 0.7, glow: 0.1, deep: 0.02, line: 0.024 });
        if (mark) {
          const s = word ? 1.12 : 1.49;
          if (!word) display(p, motion);
          for (const k of [-0.25, 0.25])
            p.ink(
              [
                [k, -WINDOW.y - WINDOW.h / 2 - 0.4],
                [k * 1.2, -WINDOW.y - 0.3],
              ],
              0.026,
              { from: 1, till: 1 },
            );
          const path = new Path2D(mark);
          const put = (dx, dy, how) => {
            p.c.save();
            p.c.translate(dx - s / 2, -WINDOW.y - 0.1 + dy - s / 2);
            p.c.scale(s / 100, s / 100);
            how();
            p.c.restore();
          };
          put(0.05, 0.05, () => {
            p.c.fillStyle = p.paint(0.4, 0.3, 0.2, 0.5);
            p.c.fill(path, 'evenodd');
          });
          put(0, 0, () => {
            p.c.fillStyle = p.paint(0.12, 0.49);
            p.c.fill(path, 'evenodd');
            p.c.lineWidth = 2.4;
            p.c.lineJoin = 'round';
            p.c.strokeStyle = p.paint(0);
            p.c.stroke(path);
          });
        }
        [...word].slice(0, 7).forEach((ch, k, all) => {
          const x = (k - (all.length - 1) / 2) * 0.34 - (guest ? 0.24 : 0);
          p.at(x, low - 0.36, p.between(-0.1, 0.1), () => {
            p.solid(box(-0.15, -0.16, 0.3, 0.32), {
              tone: 1,
              foot: 0.9,
              lit: 0.8,
              glow: 0.2,
              shade: 0.2,
              deep: 0.02,
              line: 0.018,
              wet: 0,
            });
            p.at(
              0,
              0.11,
              0,
              () =>
                glyph(ch)
                  .parts()
                  .forEach((q) => p.blot(q, 0.02, { tone: 0.06 })),
              0.056,
            );
          });
        });
        if (guest === 'fizz') penguin(p, 1.0, low - 0.18, 0.75);
      },
    });
    for (const k of kind === 2 ? [0] : [-0.42, 0.42])
      p.ink(
        [
          [k * WINDOW.w * 0.98, -WINDOW.y - WINDOW.h / 2 - (kind === 1 ? 0 : 0.2)],
          [k * WINDOW.w * 0.98, -WINDOW.y - WINDOW.h / 2 + 0.38],
        ],
        0.028,
        { from: 1, till: 1 },
      );
    // the awning, and a lamp to each side
    const y = -WINDOW.y - WINDOW.h / 2 - 0.62;
    if (kind !== 2) {
      const n = 7;
      for (let k = 0; k < n; k++) {
        const [a, b] = [-1.35 + (k * 2.7) / n, -1.35 + ((k + 1) * 2.7) / n];
        p.solid(
          trace(a * 0.9, y)
            .to(b * 0.9, y)
            .to(b, y + 0.42)
            .bend((a + b) / 2, y + 0.66, a, y + 0.42)
            .to(a * 0.9, y).p,
          { tone: k % 2 ? 0.9 : 0.36, foot: k % 2 ? 0.7 : 0.22, lit: 0.8, deep: 0.02, line: 0.022, wet: 0.4 },
        );
      }
    }
    for (const k of [-1, 1]) {
      p.hook(k * (w - 0.05), -2.7, k > 0 ? -0.5 : PI + 0.5, 0.85, k, {
        w: 0.05,
        tone: 0.36,
        wind: 0.75,
        tight: 2,
      });
      lantern(p, k * (w + 0.36), -2.62, 0.78);
    }
    p.solid(box(-w - 0.12, -0.42, 2 * w + 0.24, 0.5), {
      tone: 0.4,
      foot: 0.26,
      lit: 0.6,
      deep: 0.05,
      ticks: 1.2,
    });
  },
});

// a flat stone to step on. Every third one has moss
export const flag = (seed) => ({
  seed,
  box: [-1.15, -0.4, 1.15, 0.95],
  draw(p) {
    p.solid(
      trace(-0.98, 0.04).to(-0.7, 0.55).curve(-0.4, 0.92, 0.3, 0.88, 0.62, 0.6).to(0.98, 0.04).to(-0.98, 0.04)
        .p,
      { tone: 0.36, foot: 0.16, lit: 0.5, deep: 0.08, ticks: 1.3 },
    );
    p.solid(trace(-1.02, 0.05).to(-0.78, -0.2).to(0.72, -0.22).to(1.03, 0.04).to(-1.02, 0.05).p, {
      tone: 0.8,
      foot: 0.64,
      lit: 1,
      shade: 0,
      line: 0.026,
      shake: 0.02,
    });
    for (let i = 0; i < 4; i++)
      p.ink(
        [
          [p.between(-0.7, 0.4), p.between(-0.15, 0)],
          [p.between(-0.3, 0.8), p.between(-0.15, 0)],
        ],
        0.01,
        { a: 0.5 },
      );
    for (let i = 0; i < 6; i++)
      p.ink(trace(p.between(-0.9, 0.9), 0.06).by(p.between(-0.1, 0.1), -p.between(0.15, 0.34)).p, 0.03, {
        from: 0.8,
        till: 0.05,
        tone: 0.2,
        lit: 0.5,
      });
  },
});

// the arcade's roof: iron and glass, most of the glass gone
export const arcade = (w = 15) => ({
  seed: 17,
  box: [-w / 2 - 0.3, -3.4, w / 2 + 0.3, 3.4],
  draw(p) {
    const h = w / 2;
    const y = (x, k = 0) => -2.6 + k + 3.6 * Math.abs(x / h) ** 2.4;
    const line = (k) => Array.from({ length: 90 }, (_, i) => [-h + (i * w) / 89, y(-h + (i * w) / 89, k)]);
    for (let i = 0; i <= 12; i++) {
      const x = -h + (i * w) / 12;
      if (i < 12 && p.r() < 0.45)
        p.blot(
          [
            [x, y(x)],
            [x + w / 12, y(x + w / 12)],
            [x + w / 12, y(x + w / 12, 0.75)],
            [x, y(x, 0.75)],
          ],
          0,
          { tone: 0.8, lit: 0.6, a: 0.28 },
        );
      p.ink(
        [
          [x, y(x)],
          [x, y(x, 0.78)],
        ],
        0.07,
        { from: 1, till: 1 },
      );
      if (i < 12)
        for (const k of [-1, 1])
          p.hook(x + w / 24, y(x + w / 24, 0.72), -PI / 2 + k * 0.9, 0.7, k, {
            w: 0.05,
            tone: 0.34,
            wind: 1.15,
            line: 0.014,
          });
    }
    for (const k of [0, 0.8])
      p.ink(line(k), 0.14, { from: 1, till: 1 }).ink(line(k), 0.08, {
        from: 1,
        till: 1,
        tone: 0.42,
        lit: 0.8,
      });
    for (const x of [-0.55, -0.2, 0.2, 0.55].map((k) => k * w * 0.8)) {
      p.ink(
        [
          [x, y(x, 0.8)],
          [x, y(x, 1.5)],
        ],
        0.03,
        { from: 1, till: 1 },
      );
      lantern(p, x, y(x, 1.45), 0.85);
    }
  },
});
// A pair of slatted shutters closes over the alphabet as it turns
// away. Its sign can then go straight back on show without repainting.
export const blind = (i) => ({
  seed: 54 + i,
  box: [-1.5, -2.75, 1.5, -0.45],
  draw(p) {
    p.solid(frame(i % 4, 0.04), {
      tone: 0.32,
      foot: 0.22,
      lit: 0.48,
      line: 0.04,
      inside: () => {
        for (let k = 0; k < 10; k++) {
          const y = -2.57 + 0.19 * k;
          p.solid(box(-1.36, y, 2.72, 0.17), { tone: 0.4, lit: 0.64, foot: 0.18, line: 0.02, deep: 0.02 });
        }
        p.ink(
          [
            [0, -2.63],
            [0, -0.66],
          ],
          0.045,
        );
        for (const x of [-0.12, 0.12]) p.dot(x, -1.55, 0.058, { tone: 1, lit: 0.85, glow: 0.27 });
      },
    });
  },
});

function display(p, motion) {
  const y = -WINDOW.y;
  const gold = { tone: 0.82, lit: 1, glow: 0.6 };
  if (motion === 'attract') {
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const a = 0.29 + i * 0.16;
        p.ink(
          trace(0.4 * sign, y - 0.5).curve(
            (0.8 + a) * sign,
            y - 0.94,
            1.02 * sign,
            y + 0.72,
            0.17 * sign,
            y + 0.68,
          ).p,
          0.019,
          { tone: 0.24, lit: 0.5 },
        );
        p.dot(0.95 * sign, y + 0.12 - i * 0.21, 0.045, gold);
      }
    }
  } else if (motion === 'orbit') {
    p.at(0, y, -0.31, () => {
      p.ink(ring(0, 0, 1.08, 0.32), 0.024, { tone: 0.26, lit: 0.28 });
      p.dot(-0.89, -0.18, 0.11, { tone: 0.2, lit: 0.3 });
      p.dot(-0.91, -0.22, 0.04, gold);
      for (const a of [-0.72, 0.79]) p.dot(a, 0.17, 0.067, gold);
    });
  } else {
    for (let k = 0; k < 3; ++k) {
      p.ink(
        Array.from({ length: 30 }, (_, i) => [
          (i - 15) / 11,
          y + 0.51 + 0.1 * k + Math.sin(i * 0.69 + k * 0.8) * 0.072,
        ]),
        0.028,
        { tone: 0.16, lit: 0.65 },
      );
    }
    for (const x of [-0.83, 0.6, -0.57, 0.87]) p.dot(x, y - 1 + Math.abs(x), 0.059, gold);
  }
}
