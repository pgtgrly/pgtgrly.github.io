/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The exchange: cupboards as high as houses, every one full of small lit windows, and the cables between them.
import { box, ring, through, trace } from '../curve.js';

const { PI } = Math;

// `cols` by `rows` small windows in a frame. A few are dark
export const rack = (seed, cols = 20, rows = 44) => {
  const [cw, ch] = [0.17, 0.2];
  const [w, h] = [cols * cw + 0.5, rows * ch + 0.7];
  return {
    seed,
    box: [-w / 2 - 1, -h - 1.5, w / 2 + 1, 0.4],
    draw(p) {
      const x0 = -w / 2;
      for (const k of [-1, 1]) {
        p.hook((k * w) / 2, -h + 0.5, k > 0 ? -0.5 : PI + 0.5, 1.3, k, {
          w: 0.09,
          tone: 0.3,
          wind: 1.1,
          thorn: 0.8,
        });
        p.hook(k * w * 0.2, -h - 0.25, -PI / 2 + k * 0.5, 1.15, k, { w: 0.07, tone: 0.36, wind: 1.2 });
      }
      p.solid(box(x0, -h, w, h + 0.3), {
        tone: 0.34,
        foot: 0.22,
        lit: 0.45,
        deep: 0.14,
        line: 0.044,
        ticks: 0.8,
      });
      // four and more boards, each with its own number of columns lit
      const { c } = p;
      const every = 11;
      for (let r = 0; r < rows; r++) {
        const y = -h + 0.4 + r * ch;
        if (r % every === 0) {
          p.solid(box(x0 - 0.06, y - 0.17, w + 0.12, 0.1), {
            tone: 0.52,
            lit: 0.8,
            deep: 0.025,
            line: 0.02,
            wet: 0,
          });
          continue;
        }
        const busy = p.between(0.55, 0.95);
        for (let i = 0; i < cols; i++) {
          const x = x0 + 0.25 + i * cw;
          c.fillStyle = p.paint(0.02);
          c.fillRect(x + 0.012, y + 0.012, cw - 0.03, ch - 0.04);
          const on = p.r() < busy;
          const t = on ? p.pick([0.78, 0.9, 1, 1]) : 0.14;
          c.fillStyle = p.paint(t, 0.4, on ? t * 0.95 : 0);
          c.fillRect(x + 0.03, y + 0.032, cw - 0.066, ch - 0.082);
          if (on && p.r() < 0.16) {
            // somebody's blind is half down
            c.fillStyle = p.paint(0.42, 0.3, 0.3);
            c.fillRect(x + 0.03, y + 0.032, cw - 0.066, (ch - 0.08) * p.between(0.3, 0.7));
          }
        }
      }
      for (let i = 1; i < 4; i++)
        p.solid(box(x0 + (i * w) / 4 - 0.035, -h + 0.05, 0.07, h), {
          tone: 0.44,
          foot: 0.3,
          lit: 0.6,
          deep: 0.02,
          line: 0.016,
          wet: 0,
        });
      p.solid(
        trace(x0 - 0.2, -h + 0.12)
          .to(x0 - 0.12, -h - 0.16)
          .bend(0, -h - 0.62, w / 2 + 0.12, -h - 0.16)
          .to(w / 2 + 0.2, -h + 0.12)
          .to(x0 - 0.2, -h + 0.12).p,
        { tone: 0.5, foot: 0.36, lit: 0.8, deep: 0.07, line: 0.036, ticks: 1 },
      );
      // plugs left in, and their cords
      for (let i = 0; i < 5; i++) {
        const [a, b] = [p.between(-0.42, 0.42) * w, -h * p.between(0.15, 0.85)];
        const [d, e] = [a + p.between(-1.2, 1.2), b + p.between(0.5, 1.6)];
        const x1 = Math.max(x0 + 0.2, Math.min(w / 2 - 0.2, d));
        p.ink(
          through([
            [a, b],
            [(a + x1) / 2, Math.max(b, e) + 0.5],
            [x1, Math.min(-0.2, e)],
          ]),
          0.05,
          { from: 1, till: 1, tone: 0.05 },
        );
        for (const [u, v] of [
          [a, b],
          [x1, Math.min(-0.2, e)],
        ])
          p.solid(ring(u, v, 0.055), { tone: 0.8, lit: 1, deep: 0.01, line: 0.014 });
      }
    },
  };
};

// one window by itself, for the one that can't make up its mind
export const oneWindow = {
  box: [-0.75, -1.3, 0.75, 0.35],
  draw(p) {
    p.hook(-0.4, -0.15, PI - 0.3, 0.5, 1, { w: 0.04, tone: 0.4, line: 0.012 });
    p.hook(0.4, -0.15, 0.3, 0.5, -1, { w: 0.04, tone: 0.4, line: 0.012 });
    const shape = (g) =>
      trace(-0.4 + g, -g)
        .to(-0.4 + g, -0.7)
        .arc(0, -0.7, 0.4 - g, 0.4 - g, 180, 360)
        .to(0.4 - g, -g)
        .to(-0.4 + g, -g).p;
    p.solid(shape(-0.07), { tone: 0.5, foot: 0.34, lit: 0.8, deep: 0.03 });
    p.solid(shape(0.02), { tone: 1, foot: 0.84, glow: 1, shade: 0, rim: 0, line: 0.02 });
    p.ink(
      [
        [0, 0],
        [0, -1.08],
      ],
      0.03,
      { from: 1, till: 1 },
    ).ink(
      [
        [-0.38, -0.55],
        [0.38, -0.55],
      ],
      0.03,
      { from: 1, till: 1 },
    );
    p.solid(box(-0.5, 0.02, 1, 0.11), { tone: 0.62, lit: 0.9, deep: 0.03, line: 0.02 });
  },
};

// an iron walk along the cupboards
export const gantry = (w, { deep = 3, at = 0 } = {}) => ({
  box: [-w / 2 - 0.3, -0.35, w / 2 + 0.3, deep + 0.3],
  draw(p) {
    const h = w / 2;
    for (const k of [-1, 1]) {
      p.hook(at + k * 0.2, deep * 0.72, k > 0 ? -0.95 : PI + 0.95, Math.min(3.1, h), -k, {
        w: 0.13,
        wind: 0.85,
        tone: 0.28,
        lit: 0.4,
        thorn: 1,
        lean: 0.25,
      });
      p.solid(box(at + k * 0.28 - 0.06, 0.4, 0.12, deep), { tone: 0.32, foot: 0.2, lit: 0.5, deep: 0.03 });
    }
    for (let y = 0.9; y < deep; y += 0.7)
      p.ink(
        [
          [at - 0.26, y],
          [at + 0.26, y + 0.35],
          [at - 0.26, y + 0.7],
        ],
        0.045,
        { from: 1, till: 1, tone: 0.04 },
      );
    p.solid(
      trace(-h, 0.08)
        .to(h, 0.08)
        .to(h - 0.1, 0.3)
        .to(-h + 0.1, 0.3)
        .to(-h, 0.08).p,
      { tone: 0.42, foot: 0.28, lit: 0.7, deep: 0.04 },
    );
    const n = Math.round(w / 0.5);
    for (let i = 0; i < n; i++) {
      const x = -h + ((i + 0.5) * w) / n;
      for (const k of [-1, 1])
        p.hook(x, 0.34, PI / 2 - k * 0.9, 0.36, k, { w: 0.032, tone: 0.36, line: 0.01, wind: 1.1 });
    }
    p.solid(
      trace(-h - 0.05, 0.1)
        .to(-h + 0.22, -0.18)
        .to(h - 0.22, -0.18)
        .to(h + 0.05, 0.1)
        .to(-h - 0.05, 0.1).p,
      { tone: 0.8, foot: 0.68, lit: 1, shade: 0, line: 0.024 },
    );
    for (let x = -h + 0.16; x < h; x += 0.13)
      p.ink(
        [
          [x * 0.97, -0.17],
          [x, 0.09],
        ],
        0.014,
        { from: 1, till: 1, a: 0.6 },
      );
    for (const y of [-0.1, 0])
      p.ink(
        [
          [-h + 0.1, y],
          [h - 0.1, y],
        ],
        0.012,
        { from: 1, till: 1, a: 0.6 },
      );
  },
});

// a dozen cables that hang from one side to the other, tied together now and then
export const cables = (seed, w = 12, sag = 2) => ({
  seed,
  box: [-w / 2 - 0.1, -0.7, w / 2 + 0.1, sag + 0.8],
  draw(p) {
    const lines = Array.from({ length: 9 }, () => [
      p.between(-0.5, 0.35),
      sag * p.between(0.75, 1.1),
      p.between(0.03, 0.075),
      p.between(-0.06, 0.06),
    ]);
    const at = ([d, s, , k], x) =>
      d * (0.35 + 0.65 * Math.abs((2 * x) / w)) + s * (1 - ((2 * x) / w - k) ** 2);
    for (const l of lines) {
      const pts = Array.from({ length: 80 }, (_, i) => [-w / 2 + (i * w) / 79, at(l, -w / 2 + (i * w) / 79)]);
      p.ink(pts, l[2], { from: 1, till: 1, tone: 0.05, lit: 0.3 });
      p.ink(
        pts.map(([x, y]) => [x, y - l[2] * 0.25]),
        l[2] * 0.2,
        { from: 1, till: 1, tone: 0.55, lit: 0.8, a: 0.7 },
      );
    }
    for (const x of [-0.3, -0.05, 0.24].map((k) => k * w)) {
      const ys = lines.map((l) => at(l, x));
      const [a, b] = [Math.min(...ys), Math.max(...ys)];
      p.solid(ring(x, (a + b) / 2, 0.07, (b - a) / 2 + 0.06), {
        tone: 0.6,
        lit: 0.8,
        deep: 0.02,
        line: 0.018,
      });
    }
  },
});

// where somebody used to sit and put people through
export const switchboard = {
  seed: 4,
  box: [-1.5, -2.7, 2.4, 0.15],
  draw(p) {
    p.solid(box(-1.2, -2.35, 2.3, 1.3), { tone: 0.44, foot: 0.3, lit: 0.6, ticks: 1 });
    p.hook(-1.1, -2.35, -PI / 2 - 0.3, 0.7, -1, { w: 0.05, tone: 0.4 });
    p.hook(1, -2.35, -PI / 2 + 0.3, 0.7, 1, { w: 0.05, tone: 0.4 });
    for (let r = 0; r < 5; r++)
      for (let i = 0; i < 12; i++) {
        const [x, y] = [-1.02 + i * 0.178, -2.17 + r * 0.17];
        const on = p.r() < 0.3;
        p.dot(x, y, 0.05).dot(x, y, 0.03, on ? { tone: 1, glow: 1 } : { tone: 0.3, lit: 0.8 });
      }
    for (let i = 0; i < 5; i++) {
      const [a, b] = [p.between(-0.9, 0.9), p.between(-0.9, 0.9)];
      p.ink(
        through([
          [a, -p.between(1.4, 2.1)],
          [(a + b) / 2, -0.62 + p.between(-0.2, 0.15)],
          [b, -0.98],
        ]),
        0.04,
        { from: 1, till: 1, tone: 0.06, lit: 0.4 },
      );
    }
    p.solid(trace(-1.35, -1.08).to(1.25, -1.08).to(1.4, -0.9).to(-1.5, -0.9).to(-1.35, -1.08).p, {
      tone: 0.72,
      foot: 0.6,
      lit: 1,
      shade: 0,
    });
    p.solid(box(-1.45, -0.92, 2.8, 0.2), { tone: 0.42, lit: 0.6, deep: 0.03 });
    for (const x of [-1.25, 1.05])
      p.solid(
        trace(x, -0.72)
          .to(x + 0.16, -0.72)
          .to(x + 0.11, 0.02)
          .to(x + 0.05, 0.02)
          .to(x, -0.72).p,
        { tone: 0.36, lit: 0.5, deep: 0.03 },
      );
    // the chair stands as it was left
    p.solid(ring(1.85, -0.78, 0.36, 0.09), { tone: 0.6, lit: 0.9, deep: 0.03 });
    p.ink(
      [
        [1.85, -0.72],
        [1.85, -0.2],
      ],
      0.07,
      { from: 1, till: 1, tone: 0.2 },
    );
    for (const k of [-1, 1]) p.hook(1.85, -0.24, k > 0 ? 0.3 : PI - 0.3, 0.5, -k, { w: 0.05, tone: 0.3 });
    p.hook(2.12, -0.8, -PI / 2 + 0.1, 1.2, -1, { w: 0.06, tone: 0.34, wind: 0.6 });
  },
};

// a bell on its bracket, with a cord to pull. There is one in every place, and each has a note of its own
export const bell = (size = 1) => ({
  box: [-0.95, -1.7, 0.75, 1.15],
  draw(p) {
    p.hook(-0.75, -0.2, -PI / 2 + 0.1, 1.9, 1, {
      w: 0.08,
      tone: 0.34,
      wind: 0.55,
      lean: 0.25,
      tight: 2,
      thorn: 0.8,
      drop: 0.7,
    });
    p.at(0.02, -0.98, 0, () => {
      p.ink(
        [
          [0, -0.1],
          [0, 0.06],
        ],
        0.05,
        { from: 1, till: 1 },
      );
      p.solid(ring(0, 0.62 * size, 0.07, 0.09), { tone: 0.3, lit: 0.6, deep: 0.02, line: 0.016 });
      const half = trace(0, 0)
        .bend(0.17, 0, 0.19, 0.2)
        .bend(0.22, 0.45, 0.36, 0.56)
        .to(0.36, 0.62)
        .to(0, 0.62)
        .p.map(([x, y]) => [x * size, y * size]);
      p.solid(half.concat(half.map(([x, y]) => [-x, y]).reverse()), {
        tone: 0.82,
        foot: 0.5,
        lit: 1,
        deep: 0.07,
        line: 0.028,
      });
      p.ink(
        [
          [-0.21 * size, 0.42 * size],
          [0.21 * size, 0.42 * size],
        ],
        0.02,
        { from: 1, till: 1, tone: 0.25 },
      );
      p.ink(
        through([
          [0, 0.68 * size],
          [0.03, 1.1],
          [-0.02, 1.65],
        ]),
        0.03,
        { from: 1, till: 1, tone: 0.5, lit: 0.8 },
      );
      p.solid(ring(-0.02, 1.76, 0.06, 0.12), { tone: 0.8, lit: 1, deep: 0.02, line: 0.016 });
    });
  },
});

export const ladder = (h = 5) => ({
  box: [-0.6, -h - 0.4, 0.6, 0.15],
  draw(p) {
    for (let y = -0.4; y > -h + 0.2; y -= 0.38)
      p.ink(
        [
          [-0.3, y],
          [0.3, y],
        ],
        0.05,
        { from: 1, till: 1, tone: 0.45, lit: 0.7 },
      );
    for (const k of [-1, 1]) {
      p.solid(box(k * 0.33 - 0.04, -h, 0.08, h - 0.1), {
        tone: 0.4,
        foot: 0.3,
        lit: 0.7,
        deep: 0.02,
        line: 0.02,
        wet: 0,
      });
      p.hook(k * 0.33, -h, -PI / 2, 0.55, k, { w: 0.05, tone: 0.4 });
      p.solid(ring(k * 0.33, -0.06, 0.09), { tone: 0.3, lit: 0.6, deep: 0.02, line: 0.018 });
    }
  },
});
