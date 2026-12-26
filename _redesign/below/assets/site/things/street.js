/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The rim: the last bit of street before the hole, the iron arch with the name on it, and the winch that lets people down.
import { box, hook, ring, through, trace } from '../curve.js';
import { glyph } from './alphabet.js';

const { PI } = Math;

// `w` of a street that ends in the air on its right: stones on top, then brick, earth, a pipe that leads nowhere
// `arches`: so many arches carry it, and one sees through under them
export const street = (seed, w = 8, deep = 5, arches = 0) => ({
  seed,
  box: [-w / 2 - 0.2, -0.5, w / 2 + 0.9, deep + 1.6],
  draw(p) {
    const h = w / 2;
    // the torn side of it
    const side = [
      [h, 0.12],
      [h - 0.1, 0.5],
      [h + 0.25, 0.62],
      [h + 0.1, 1.05],
      [h - 0.35, 1.2],
      [h - 0.2, 1.75],
      [h - 0.65, 2.1],
      [h - 0.5, 2.6],
      [h - 1.1, 3.1],
      [h - 1, 3.7],
      [h - 1.7, 4.3],
      [h - 1.6, deep],
    ];
    for (let i = 0; i < 6; i++) {
      const [x, y] = side[2 + i];
      p.hook(x - 0.1, y, 0.7 + p.between(-0.4, 0.5), p.between(0.7, 1.5), p.pick([-1, 1]), {
        w: 0.06,
        tone: 0.2,
        wind: 1.1,
        line: 0.014,
      });
    }
    p.solid(ring(h - 0.2, 1.42, 0.26, 0.24), { tone: 0.4, lit: 0.6, deep: 0.05 });
    p.solid(ring(h - 0.16, 1.42, 0.18, 0.165), { tone: 0.06, shade: 0, rim: 0, line: 0.018 });
    const body = trace(-h - 0.2, 0.1);
    for (const [x, y] of side) body.to(x, y);
    const span = (w - 1.7) / (arches || 1);
    for (let i = arches; i--;) {
      const [a, b] = [-h + i * span + 0.22, -h + (i + 1) * span - 0.22];
      body.to(b, deep).to(b, 1.75).curve(b, 0.72, a, 0.72, a, 1.75).to(a, deep);
    }
    body.to(-h - 0.2, deep).to(-h - 0.2, 0.1);
    p.solid(body.p, {
      tone: 0.4,
      foot: 0.2,
      lit: 0.5,
      deep: 0.12,
      ticks: 1.4,
      line: 0.036,
      inside: () => {
        // courses of brick, then earth with stones in it
        for (let y = 0.5; y < 2.1; y += 0.19) {
          p.ink(
            [
              [-h, y + p.between(-0.01, 0.01)],
              [h, y],
            ],
            0.012,
            { from: 1, till: 1, a: 0.75 },
          );
          for (let x = -h + ((y * 10) % 2 ? 0.2 : 0); x < h; x += 0.42)
            p.ink(
              [
                [x, y],
                [x, y + 0.19],
              ],
              0.012,
              { from: 1, till: 1, a: 0.7 },
            );
        }
        for (let i = 0; i < 26; i++)
          p.solid(
            ring(p.between(-h, h - 0.8), p.between(2.3, deep), p.between(0.08, 0.26), p.between(0.06, 0.17)),
            { tone: p.between(0.3, 0.55), lit: 0.4, deep: 0.03, line: 0.016 },
          );
      },
    });
    // the stones one walks on
    p.solid(
      trace(-h - 0.15, 0.14)
        .to(-h + 0.2, -0.24)
        .to(h - 0.3, -0.24)
        .to(h - 0.18, -0.1)
        .to(h + 0.08, 0.02)
        .to(h, 0.14)
        .to(-h - 0.15, 0.14).p,
      { tone: 0.8, foot: 0.62, lit: 1, shade: 0, line: 0.024 },
    );
    for (let row = 0; row < 3; row++) {
      const y = -0.17 + row * 0.1;
      const long = 0.26 + row * 0.05;
      for (let x = -h + 0.1 + (row % 2) * 0.14; x < h - 0.35; x += long)
        p.ink(
          trace(x, y + 0.045)
            .bend(x + long * 0.1, y - 0.05, x + long * 0.5, y - 0.05)
            .bend(x + long * 0.92, y - 0.05, x + long * 0.94, y + 0.04).p,
          0.014,
          { a: 0.65 },
        );
    }
    p.solid(box(-h - 0.2, 0.12, w + 0.18, 0.24), {
      tone: 0.62,
      foot: 0.44,
      lit: 0.8,
      deep: 0.04,
      line: 0.024,
    });
    for (let x = -h + p.between(0.3, 0.8); x < h - 0.2; x += p.between(0.8, 1.4))
      p.ink(
        [
          [x, 0.13],
          [x + 0.02, 0.36],
        ],
        0.016,
        { from: 1, till: 1 },
      );
    // two stones that are about to go
    p.at(h + 0.45, 0.35, 0.5, () =>
      p.solid(box(-0.17, -0.09, 0.32, 0.18), { tone: 0.6, foot: 0.4, lit: 0.8, deep: 0.03, line: 0.02 }),
    );
    p.at(h + 0.3, 2.3, -0.4, () =>
      p.solid(box(-0.13, -0.07, 0.25, 0.15), { tone: 0.5, lit: 0.6, deep: 0.03, line: 0.02 }),
    );
  },
});

// one letter of the sign: enamel on iron, a bolt or two. `dim`: as it is when daylight is behind it
export const signLetter = (ch, seed = 1) => {
  const { w, parts } = glyph(ch);
  return {
    seed,
    box: [-w / 2 - 0.75, -4.9, w / 2 + 0.95, 0.75],
    draw(p) {
      const shapes = parts();
      const back = (dx, dy, grow, style) =>
        p.at(dx, dy, 0, () => shapes.forEach((q) => p.blot(q, grow, style)));
      back(0.16, 0.13, 0.2, { tone: 0.03 });
      back(0.09, 0.07, 0.17, { tone: 0.3, lit: 0.5 });
      back(0, 0, 0.17, { tone: 0.02 });
      shapes.forEach((q) => p.blot(q, 0.06, { tone: 0.92, lit: 0.7, glow: 0.3 }));
      p.c.save();
      p.c.globalCompositeOperation = 'source-atop';
      for (let i = 0; i < 26; i++) {
        const [x, y] = [p.between(-w / 2, w / 2), p.between(-4, 0)];
        p.ink(
          [
            [x, y],
            [x + p.between(0.3, 0.9), y + p.between(-0.2, 0.2)],
          ],
          p.between(0.06, 0.2),
          { tone: p.pick([0.8, 1, 0.98]), lit: 0.8, glow: 0.3, a: 0.4 },
        );
      }
      p.c.restore();
      shapes.forEach((q) => p.ink(q, 0.02, { from: 1, till: 1, tone: 0.3, a: 0.0 }));
      for (let i = 0; i < 3; i++) {
        const [x, y] = p.pick(p.pick(shapes));
        p.blot(
          through(
            Array.from({ length: 6 }, (_, k) => [
              x + Math.cos(k) * p.between(0.05, 0.13),
              y + Math.sin(k) * p.between(0.03, 0.09),
            ]),
            true,
          ),
          0,
          { tone: 0.32, lit: 0.4 },
        );
      }
    },
  };
};

// a bent girder from one side to the other, with the curve in every gap. It carries the sign
export const girder = (w = 13, high = 1.1) => ({
  seed: 9,
  box: [-w / 2 - 1.3, -high - 1.6, w / 2 + 1.3, 1.9],
  draw(p) {
    const h = w / 2;
    const y = (x) => -high * (1 - (x / h) ** 2);
    const line = (d) => Array.from({ length: 80 }, (_, i) => [-h + (i * w) / 79, y(-h + (i * w) / 79) + d]);
    const n = Math.round(w / 0.95);
    for (let i = 0; i < n; i++) {
      const x = -h + ((i + 0.5) * w) / n;
      for (const k of [-1, 1])
        p.hook(x, y(x) + 0.5, -PI / 2 + k * 0.85, 0.72, k, { w: 0.05, tone: 0.36, wind: 1.15, line: 0.013 });
      p.ink(
        [
          [x - w / n / 2, y(x - w / n / 2)],
          [x - w / n / 2, y(x - w / n / 2) + 0.52],
        ],
        0.06,
        { from: 1, till: 1, tone: 0.04 },
      );
    }
    for (const d of [0, 0.54])
      p.solid([...line(d - 0.06), ...line(d + 0.07).reverse(), line(d - 0.06)[0]], {
        tone: 0.46,
        foot: 0.32,
        lit: 0.8,
        deep: 0.03,
        line: 0.024,
        wet: 0,
      });
    for (const k of [-1, 1]) {
      p.hook(k * h * 0.98, 0.3, PI / 2 + k * 0.4, 1.9, k, { w: 0.12, tone: 0.32, wind: 1.1, thorn: 1 });
      p.hook(k * h * 0.9, -0.1, -PI / 2 + k * 0.3, 1.5, k, { w: 0.09, tone: 0.36, wind: 1.2 });
    }
    p.hook(-0.05, -high, -PI / 2 - 0.5, 1.3, -1, { w: 0.09, tone: 0.4, wind: 1.2 });
    p.hook(0.05, -high, -PI / 2 + 0.5, 1.3, 1, { w: 0.09, tone: 0.4, wind: 1.2 });
    p.solid(
      trace(-0.2, -high + 0.02)
        .bend(-0.14, -high - 0.36, 0, -high - 0.62)
        .bend(0.14, -high - 0.36, 0.2, -high + 0.02)
        .to(-0.2, -high + 0.02).p,
      { tone: 0.5, lit: 0.8, deep: 0.04 },
    );
  },
});

// a post with a long arm, and the wheel the rope runs over
const REACH = hook(0, -4.3, -PI / 2 + 0.05, 4.4, 1, { wind: 0.36, lean: 0.12, tight: 1.5, thin: 0.6 });
export const winch = {
  tip: [REACH.at(-1)[0], -REACH.at(-1)[1] - 0.3], // where the rope begins, from its foot, y up
  box: [-1.5, -7.6, 3.6, 0.3],
  draw(p) {
    p.hook(0, -4.3, -PI / 2 + 0.05, 4.4, 1, {
      w: 0.22,
      wind: 0.36,
      lean: 0.12,
      tight: 1.5,
      thin: 0.6,
      tone: 0.34,
      drop: 0.8,
      thorn: 0.8,
    });
    p.hook(0.05, -2.9, -0.95, 1.9, 1, { w: 0.1, wind: 0.8, tone: 0.3 });
    p.solid(box(-0.17, -4.5, 0.34, 4.5), { tone: 0.42, foot: 0.26, lit: 0.6, deep: 0.08, ticks: 1 });
    for (const y of [-4.4, -3, -1.6, -0.4])
      p.solid(box(-0.24, y, 0.48, 0.13), { tone: 0.5, lit: 0.8, deep: 0.03, line: 0.02 });
    p.solid(
      trace(-0.55, 0.05)
        .bend(-0.3, -0.12, -0.24, -0.7)
        .to(0.24, -0.7)
        .bend(0.3, -0.12, 0.55, 0.05)
        .to(-0.55, 0.05).p,
      { tone: 0.38, foot: 0.2, lit: 0.5 },
    );
    // the drum with the rope on it, and a crank
    p.solid(ring(0, -2.15, 0.46), { tone: 0.36, lit: 0.6, deep: 0.07 });
    for (let i = 0; i < 4; i++)
      p.ink(ring(0, -2.15, 0.38 - i * 0.07), 0.018, { from: 1, till: 1, tone: 0.75, lit: 0.8 });
    p.ink(
      through([
        [0, -2.15],
        [-0.42, -2.35],
        [-0.5, -2.32],
        [-0.52, -2.6],
      ]),
      0.07,
      { from: 1, till: 1 },
    );
    p.solid(ring(-0.52, -2.65, 0.09, 0.12), { tone: 0.7, lit: 0.9, deep: 0.02, line: 0.016 });
    const [x, y] = REACH.at(-1);
    p.solid(ring(x, y + 0.08, 0.27), { tone: 0.46, lit: 0.8, deep: 0.05 });
    p.solid(ring(x, y + 0.08, 0.07), { tone: 0.1, shade: 0, line: 0.012 });
  },
};
export const rope = (long, w = 0.05) => ({
  box: [-0.15, -long, 0.15, 0.1],
  draw(p) {
    p.ink(trace(0, 0.05).to(0, -long).p, w + 0.02, { from: 1, till: 1 });
    p.ink(trace(0, 0.05).to(0, -long).p, w * 0.6, { from: 1, till: 1, tone: 0.6, lit: 0.8 });
    for (let y = 0; y > -long; y -= 0.09)
      p.ink(
        [
          [-w / 2, y],
          [w / 2, y - 0.05],
        ],
        0.012,
        { from: 1, till: 1 },
      );
  },
});

// a copper tub on three ropes: the half that stands behind whoever is in it, and the half in front
const HANG = 2.5;
export const tub = {
  box: [-1.35, -HANG - 0.35, 1.35, 0.3],
  draw(p) {
    for (const x of [-1.05, 0, 1.05])
      p.ink(
        through([
          [x, -0.62 - (x ? 0 : 0.16)],
          [x * 0.35, -HANG * 0.75],
          [0, -HANG],
        ]),
        0.045,
        { from: 1, till: 1, tone: 0.4, lit: 0.6 },
      );
    p.solid(ring(0, -HANG - 0.05, 0.13), { tone: 0.5, lit: 0.8, deep: 0.03 });
    p.solid(ring(0, -HANG - 0.05, 0.06), { tone: 0.06, shade: 0, rim: 0, line: 0.012 });
    p.solid(ring(0, -0.6, 1.1, 0.2), { tone: 0.16, foot: 0.1, shade: 0, line: 0.028 });
  },
};
export const tubFront = {
  box: [-1.35, -0.8, 1.35, 0.3],
  draw(p) {
    p.solid(
      trace(-1.12, -0.6)
        .bend(0, -0.24, 1.12, -0.6)
        .curve(1.1, -0.1, 0.8, 0.16, 0, 0.18)
        .curve(-0.8, 0.16, -1.1, -0.1, -1.12, -0.6).p,
      { tone: 0.6, foot: 0.3, lit: 0.9, deep: 0.1, ticks: 1, line: 0.032 },
    );
    p.ink(trace(-1.13, -0.62).bend(0, -0.24, 1.13, -0.62).p, 0.08, { from: 1, till: 1 });
    p.ink(trace(-1.12, -0.63).bend(0, -0.25, 1.12, -0.63).p, 0.045, { from: 1, till: 1, tone: 0.95, lit: 1 });
    for (let i = 0; i < 9; i++)
      p.dot(-0.9 + i * 0.225, -0.32 + 0.12 * (1 - ((i - 4) / 4) ** 2), 0.022, { tone: 0.9, lit: 1 });
    for (const k of [-1, 1])
      p.hook(k * 0.3, 0.02, k > 0 ? -0.35 : PI + 0.35, 0.62, -k, { w: 0.04, tone: 0.42, line: 0.012 });
  },
};

// planks across the way, for all the good they do
export const barrier = {
  box: [-1.5, -1.3, 1.5, 0.1],
  draw(p) {
    for (const x of [-1.05, 1.05]) {
      p.ink(
        [
          [x - 0.25, 0.02],
          [x + 0.02, -1.15],
        ],
        0.09,
        { from: 1, till: 1, tone: 0.3, lit: 0.5 },
      );
      p.ink(
        [
          [x + 0.28, 0.02],
          [x, -1.15],
        ],
        0.09,
        { from: 1, till: 1, tone: 0.36, lit: 0.5 },
      );
    }
    p.at(0, -0.88, -0.03, () => {
      p.solid(box(-1.4, -0.14, 2.8, 0.28), {
        tone: 0.86,
        foot: 0.7,
        lit: 0.8,
        line: 0.026,
        inside: () => {
          for (let i = 0; i < 6; i++)
            p.blot(
              trace(-1.3 + i * 0.5, 0.16)
                .to(-1.1 + i * 0.5, 0.16)
                .to(-0.88 + i * 0.5, -0.16)
                .to(-1.08 + i * 0.5, -0.16)
                .to(-1.3 + i * 0.5, 0.16).p,
              0,
              { tone: 0.3, lit: 0.4 },
            );
        },
      });
    });
    p.at(0, -0.45, 0.04, () =>
      p.solid(box(-1.32, -0.09, 2.64, 0.18), { tone: 0.6, foot: 0.44, lit: 0.7, line: 0.024 }),
    );
  },
};

// what goes up and down past the boards: a few planks on two ropes, which are drawn by themselves (cars.js)
export const plate = {
  hold: 1.42, // where the ropes are, to each side
  box: [-1.7, -0.5, 1.7, 0.9],
  draw(p) {
    for (const x of [-1.42, 1.42]) {
      p.solid(ring(x, -0.12, 0.13), { tone: 0.5, lit: 0.9, deep: 0.02, line: 0.02 });
    }
    p.solid(trace(-1.55, 0.05).to(-1.4, -0.15).to(1.4, -0.15).to(1.55, 0.05).to(-1.55, 0.05).p, {
      tone: 0.82,
      foot: 0.68,
      lit: 1,
      shade: 0,
      line: 0.024,
    });
    p.solid(box(-1.55, 0.05, 3.1, 0.17), { tone: 0.44, lit: 0.7, deep: 0.03, line: 0.026 });
    for (const x of [-1, -0.5, 0, 0.5, 1])
      p.ink(
        [
          [x * 0.94, -0.14],
          [x, 0.05],
        ],
        0.014,
        { from: 1, till: 1 },
      );
    for (const k of [-1, 1]) p.hook(k * 1.1, 0.2, PI / 2 - k * 0.6, 0.7, k, { w: 0.05, tone: 0.34 });
  },
};
