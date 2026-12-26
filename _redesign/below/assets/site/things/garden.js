/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hanging garden: notes on strings, planters on chains, creepers, flowers that are lamps, and the ring of roots one looks through.
import { box, hook, ring, through, trace } from '../curve.js';

const { PI } = Math;

// a sheet of paper tied to whatever is above it. The words on it are the page's own
export const note = (w, h, seed = 1) => ({
  seed,
  box: [-w / 2 - 0.3, -h / 2 - 1.7, w / 2 + 0.3, h / 2 + 0.35],
  draw(p) {
    const [x, y] = [w / 2, h / 2];
    const lean = p.between(-0.05, 0.05);
    p.ink(
      through([
        [lean, -y + 0.05],
        [lean + p.between(-0.08, 0.08), -y - 0.8],
        [lean * 2, -y - 1.65],
      ]),
      0.03,
      { from: 1, till: 1, tone: 0.5, lit: 0.7 },
    );
    // torn edges, one corner that has rolled up
    const edge = (a, b, c, d) =>
      Array.from({ length: 13 }, (_, i) => [
        a + ((c - a) * i) / 13 + p.between(-0.018, 0.018),
        b + ((d - b) * i) / 13 + p.between(-0.018, 0.018),
      ]);
    const r = Math.min(0.26, h * 0.24);
    const sheet = [
      ...edge(-x, -y, x, -y),
      ...edge(x, -y, x, y - r),
      ...edge(x, y - r, x - r, y).slice(0, 4),
      ...edge(x - r, y, -x, y),
      ...edge(-x, y, -x, -y),
    ];
    p.at(0.05, 0.07, 0, () => p.blot(sheet, 0.03, { tone: 0.02, a: 0.55 }));
    p.solid(sheet, {
      tone: 0.98,
      foot: 0.86,
      lit: 0.6,
      glow: 0.14,
      shade: 0.12,
      deep: 0.03,
      rim: 0.4,
      line: 0.026,
      wet: 0.5,
    });
    p.solid(
      trace(x, y - r)
        .bend(x - r * 0.35, y - r * 0.95, x - r * 0.9, y - r * 0.8)
        .bend(x - r * 0.95, y - r * 0.3, x - r, y)
        .to(x, y - r).p,
      { tone: 0.72, foot: 0.55, lit: 0.6, glow: 0.05, deep: 0.02, line: 0.018 },
    );
    // the hole, its ring, and the knot
    p.dot(lean, -y + 0.09, 0.06, { tone: 0.5, lit: 0.8 }).dot(lean, -y + 0.09, 0.03);
    for (const k of [-1, 1])
      p.hook(lean, -y - 0.02, k > 0 ? -0.6 : PI + 0.6, 0.26, k, { w: 0.022, tone: 0.5, line: 0.008 });
  },
});

const leaf = (p, x, y, a, s, tone) =>
  p.at(x, y, a, () => {
    p.solid(
      trace(0, 0)
        .curve(0.1 * s, -0.28 * s, 0.4 * s, -0.24 * s, 0.62 * s, 0)
        .curve(0.4 * s, 0.2 * s, 0.12 * s, 0.24 * s, 0, 0).p,
      { tone, foot: tone * 0.8, lit: 0.7, deep: 0.03 * s, line: 0.016, wet: 0, shake: 0.004 },
    );
    p.ink(
      [
        [0.03, 0],
        [0.5 * s, -0.01],
      ],
      0.012,
      { a: 0.7 },
    );
  });
// a creeper, straight down, with leaves to both sides and the curve at its end
export const creeper = (seed, long = 5) => ({
  seed,
  box: [-0.8, -0.2, 0.8, long + 0.7],
  draw(p) {
    const at = (y) => 0.13 * Math.sin(y * 1.7 + seed) + 0.06 * Math.sin(y * 4.1);
    const line = Array.from({ length: 60 }, (_, i) => [
      at((i * long) / 59),
      (i * long) / 59 - 0.15,
      1 - (0.6 * i) / 59,
    ]);
    p.ink(line, 0.055, { from: 1, till: 0.6, tone: 0.1, lit: 0.4 });
    p.hook(line.at(-1)[0], line.at(-1)[1], PI / 2, 0.7, p.pick([-1, 1]), { w: 0.03, tone: 0.2, line: 0.01 });
    let side = 1;
    for (let y = 0.2; y < long - 0.2; y += p.between(0.16, 0.34)) {
      side = p.r() < 0.8 ? -side : side;
      leaf(
        p,
        at(y),
        y,
        side > 0 ? p.between(0.1, 0.8) : PI - p.between(0.1, 0.8),
        p.between(0.45, 0.85) * (1.1 - (0.5 * y) / long),
        p.between(0.3, 0.6),
      );
    }
  },
});

// half a barrel on three chains, too full
export const planter = (seed) => ({
  seed,
  box: [-1.7, -3.3, 1.7, 1.9],
  draw(p) {
    for (const x of [-0.85, 0.85])
      p.ink(
        [
          [x, -0.05],
          [0, -3.2],
        ],
        0.035,
        { from: 1, till: 1, tone: 0.1, lit: 0.5 },
      );
    for (let i = 0; i < 8; i++) {
      const k = (i / 7) * 2 - 1;
      p.hook(k * 0.7, 0, -PI / 2 + k * 0.6, p.between(1, 2), k < 0 ? -1 : 1, {
        w: 0.05,
        tone: 0.32,
        wind: 1.2,
        lean: 0.12,
        line: 0.012,
      });
      leaf(p, k * 0.75, -0.1, -PI / 2 + k * 0.9, p.between(0.9, 1.5), p.between(0.34, 0.6));
    }
    p.solid(
      trace(-0.95, 0).bend(-0.9, 0.62, -0.45, 0.78).to(0.45, 0.78).bend(0.9, 0.62, 0.95, 0).to(-0.95, 0).p,
      { tone: 0.42, foot: 0.24, lit: 0.6, deep: 0.1, ticks: 1.2, line: 0.034 },
    );
    p.solid(box(-1.02, -0.06, 2.04, 0.14), { tone: 0.58, lit: 0.9, deep: 0.03, line: 0.022 });
    for (const x of [-0.6, -0.2, 0.55]) {
      const l = p.between(0.7, 1.5);
      p.ink(
        through([
          [x, 0.02],
          [x * 1.15, 0.3],
          [x * 1.1, l],
        ]),
        0.03,
        { tone: 0.1 },
      );
      for (let y = 0.3; y < l; y += 0.17)
        leaf(p, x * 1.12, y, p.pick([0.3, PI - 0.3]), 0.36, p.between(0.36, 0.6));
    }
  },
});

// a flower that lights up when somebody comes by with a lamp
export const bellflower = (seed, many = 3) => ({
  seed,
  box: [-1.5, -3, 1.5, 0.15],
  draw(p) {
    for (let i = 0; i < many; i++) {
      const k = many > 1 ? (i / (many - 1)) * 2 - 1 : 0.4;
      const turn = k < 0 ? -1 : 1;
      const line = p.hook(k * 0.15, 0.1, -PI / 2 + k * 0.35, p.between(1.9, 2.9), turn, {
        w: 0.05,
        wind: 0.62,
        lean: 0.16,
        tight: 2.4,
        tone: 0.3,
        line: 0.012,
        drop: 0,
      });
      const [x, y] = line.at(-1);
      const s = p.between(0.8, 1.15);
      p.at(x, y, 0, () => {
        const half = trace(0, 0)
          .bend(0.16 * s, 0.02, 0.17 * s, 0.2 * s)
          .bend(0.18 * s, 0.36 * s, 0.32 * s, 0.44 * s)
          .to(0.16 * s, 0.4 * s)
          .to(0, 0.48 * s).p;
        p.solid(half.concat(half.map(([a, b]) => [-a, b]).reverse()), {
          tone: 0.96,
          foot: 0.8,
          lit: 1,
          glow: 0.62,
          shade: 0.2,
          deep: 0.03,
          line: 0.02,
          wet: 0,
        });
        for (const a of [-0.07, 0.07])
          p.ink(
            [
              [a * 0.4 * s, 0.06 * s],
              [a * s, 0.4 * s],
            ],
            0.012,
            { tone: 0.4, a: 0.8 },
          );
        p.dot(0, 0.55 * s, 0.035, { tone: 1, glow: 1 });
      });
      leaf(p, k * 0.2, -0.1, -PI / 2 + k * 1.2, 1.1, 0.4);
    }
  },
});

// roots that have grown into a ring, big enough to walk through
export const rootRing = (seed, rx = 5, ry = 4.4) => ({
  seed,
  box: [-rx - 2.2, -ry - 2, rx + 2.2, ry + 2],
  draw(p) {
    for (let j = 0; j < 5; j++) {
      const [a0, off] = [p.r() * 6.28, p.between(-0.35, 0.35)];
      const pts = Array.from({ length: 40 }, (_, i) => {
        const a = a0 + (i / 39) * PI * 1.75;
        const k = 1 + (off + 0.14 * Math.sin(a * 3 + j * 2)) / rx;
        return [Math.cos(a) * rx * k, Math.sin(a) * ry * k, 1 - 0.55 * Math.abs(i / 19.5 - 1)];
      });
      const line = through(pts).map(([x, y], i, l) => [x, y, 1 - 0.6 * Math.abs((2 * i) / l.length - 1)]);
      const w = p.between(0.2, 0.42);
      p.ink(line, w + 0.05, { from: 0.4, till: 0.4 });
      p.ink(line, w, { from: 0.4, till: 0.4, tone: 0.22, lit: 0.4 });
      p.ink(
        line.map(([x, y, k]) => [x + w * 0.14, y - w * 0.2, k]),
        w * 0.24,
        { from: 0.2, till: 0.2, tone: 0.55, lit: 0.9, a: 0.8 },
      );
      for (let i = 0; i < 7; i++) {
        const [x, y] = p.pick(line);
        const out = Math.atan2(y, x);
        p.hook(x, y, out + p.between(-0.9, 0.9), p.between(0.7, 1.7), p.pick([-1, 1]), {
          w: 0.06,
          tone: 0.2,
          wind: 1.15,
          line: 0.016,
        });
      }
    }
  },
});

// one board of a bridge, and the ropes it hangs by
export const plank = (seed) => ({
  seed,
  box: [-1.3, -2.2, 1.3, 0.55],
  draw(p) {
    for (const x of [-1.05, 1.05]) {
      p.ink(
        [
          [x, 0.02],
          [x * 0.97, -2.15],
        ],
        0.045,
        { from: 1, till: 1, tone: 0.4, lit: 0.7 },
      );
      p.ink(ring(x, 0.05, 0.09, 0.12), 0.04, { from: 1, till: 1, tone: 0.4, lit: 0.7 });
    }
    p.solid(trace(-1.2, 0.06).to(-1.06, -0.14).to(1.08, -0.12).to(1.2, 0.08).to(-1.2, 0.06).p, {
      tone: 0.78,
      foot: 0.64,
      lit: 1,
      shade: 0,
      line: 0.024,
    });
    p.solid(box(-1.2, 0.06, 2.4, 0.17), { tone: 0.42, lit: 0.6, deep: 0.03, line: 0.026 });
    for (let i = 0; i < 3; i++)
      p.ink(
        [
          [p.between(-1, 0), -0.05 + i * 0.03],
          [p.between(0.2, 1), -0.04 + i * 0.03],
        ],
        0.01,
        { a: 0.6 },
      );
    if (p.r() < 0.6)
      p.hook(p.between(-0.8, 0.8), 0.22, PI / 2, p.between(0.4, 0.7), p.pick([-1, 1]), {
        w: 0.03,
        tone: 0.2,
        line: 0.01,
      });
  },
});

// a thick root to walk down on, from the top left to the foot on the right. `way(t)` is where one stands on it, y up
export const slope = (w = 6, drop = 5) => {
  const y = (x) => drop * (0.5 - 0.5 * Math.cos((x / w) * PI)) + 0.12 * Math.sin(x * 2.1);
  return {
    way: (t) => [t * w, -y(t * w)],
    seed: 21,
    box: [-0.8, -0.8, w + 0.8, drop + 1.7],
    draw(p) {
      const line = Array.from({ length: 90 }, (_, i) => [(i * w) / 89, y((i * w) / 89) + 0.2]);
      for (let i = 0; i < 9; i++) {
        const [x, b] = p.pick(line);
        p.hook(x, b + 0.1, PI / 2 + p.between(-0.7, 0.7), p.between(0.7, 1.6), p.pick([-1, 1]), {
          w: 0.07,
          tone: 0.2,
          wind: 1.15,
          line: 0.018,
        });
      }
      p.ink(line, 0.5, { from: 0.7, till: 0.7 });
      p.ink(line, 0.42, { from: 0.7, till: 0.7, tone: 0.34, lit: 0.6 });
      p.ink(
        line.map(([a, b]) => [a, b - 0.13]),
        0.12,
        { from: 0.5, till: 0.5, tone: 0.75, lit: 1 },
      );
      for (let i = 3; i < 88; i += 4)
        p.ink(
          [
            [line[i][0], line[i][1] - 0.16],
            [line[i][0] + 0.1, line[i][1] + p.between(0, 0.14)],
          ],
          0.014,
          { a: 0.7 },
        );
      const end = line.at(-1);
      p.ink(hook(end[0], end[1], 0.3, 1.2, -1, { wind: 1.1 }), 0.16, { from: 1, till: 0.4, tone: 0.1 });
    },
  };
};

// a bough as wide as a road, flat enough on top to walk on
export const bough = (w = 8) => ({
  seed: 33,
  box: [-w / 2 - 0.9, -0.5, w / 2 + 1.5, 2.6],
  draw(p) {
    const h = w / 2;
    for (let i = 0; i < 9; i++)
      p.hook(
        p.between(-0.9, 0.85) * h,
        0.5,
        PI / 2 + p.between(-0.5, 0.5),
        p.between(0.9, 2.2),
        p.pick([-1, 1]),
        { w: 0.09, tone: 0.2, wind: 1.1, line: 0.02, thorn: p.r() < 0.4 ? 0.8 : 0 },
      );
    p.hook(h * 0.8, 0.12, 0.25, 2.2, 1, { w: 0.3, tone: 0.32, wind: 1.05, thorn: 0.8 });
    const top = Array.from({ length: 60 }, (_, i) => [
      -h - 0.7 + (i * (w + 0.7)) / 59,
      0.02 + 0.03 * p.soft(i * 0.7) + (i > 52 ? (i - 52) * 0.02 : 0),
    ]);
    const low = Array.from({ length: 60 }, (_, i) => [
      h - (i * (w + 0.7)) / 59,
      0.36 + 0.3 * Math.sin((i / 59) * PI) + 0.1 * p.soft(i * 0.5 + 40) + i * 0.004,
    ]);
    p.solid([...top, ...low, top[0]], {
      tone: 0.44,
      foot: 0.16,
      lit: 0.7,
      deep: 0.12,
      ticks: 1.3,
      line: 0.038,
      inside: () => {
        for (let i = 0; i < 16; i++) {
          const x = p.between(-h, h * 0.8);
          p.ink(trace(x, p.between(0.12, 0.5)).by(p.between(0.5, 1.4), p.between(-0.05, 0.05)).p, 0.02, {
            a: 0.6,
          });
        }
      },
    });
    // the way along it has been worn smooth
    p.solid(
      [
        ...top.slice(2, 54).map(([x, y]) => [x, y - 0.02]),
        ...top
          .slice(2, 54)
          .reverse()
          .map(([x, y]) => [x + 0.05, y + 0.13]),
      ],
      { tone: 0.8, foot: 0.62, lit: 1, shade: 0, line: 0.018, wet: 0 },
    );
  },
});
