/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The big shapes that make it a deep place: the sides of the shaft, the roofs far below, lamps on a string.
// They were piled up out of the same fallen things as everything else, but one only sees that at their edges.
import { box, ring, through, trace } from '../curve.js';
import { lantern } from './iron.js';

const { PI } = Math;

// what grass and ferns in front of a stop stand on: a thin piece of broken ground, with roots under it
export const lip = (seed) => ({
  seed,
  box: [-3, -0.3, 3, 1.9],
  draw(p) {
    const top = Array.from({ length: 26 }, (_, i) => [
      -2.7 + i * 0.216,
      0.02 + 0.07 * p.soft(i * 0.8 + seed) + (i % 7 === 3 ? 0.06 : 0) + 0.12 * Math.abs(i / 12.5 - 1) ** 4,
    ]);
    for (let i = 0; i < 9; i++)
      p.hook(p.between(-2.2, 2.2), 0.4, PI / 2 + p.between(-0.6, 0.6), p.between(0.6, 1.3), p.pick([-1, 1]), {
        w: 0.06,
        tone: 0.2,
        wind: 1.1,
      });
    const t = trace(...top[0]);
    for (const q of top.slice(1)) t.to(...q);
    t.bend(2.5, 0.3, 2.1, 0.44)
      .to(1.9, 0.62)
      .bend(1.1, 0.5, 0.7, 0.72)
      .bend(0.1, 0.9, -0.5, 0.66)
      .to(-0.9, 0.74)
      .bend(-1.7, 0.62, -2, 0.42)
      .bend(-2.5, 0.3, ...top[0]);
    p.solid(t.p, { tone: 0.3, foot: 0.2, lit: 0.5, deep: 0.14, ticks: 1.3, line: 0.044 });
    for (let i = 0; i < 9; i++)
      p.ink(
        trace(p.between(-1.9, 1.4), p.between(0.2, 0.5)).by(p.between(0.2, 0.7), p.between(-0.04, 0.04)).p,
        0.022,
        { a: 0.6 },
      );
  },
});

// what holds the roots and creepers that hang in front of a stop: a few long strands from somewhere above
export const liana = (seed) => ({
  seed,
  box: [-1.3, -10, 1.3, 0.5],
  draw(p) {
    for (let i = 0; i < 4; i++) {
      const x = -0.9 + i * 0.6 + p.between(-0.15, 0.15);
      const line = Array.from({ length: 24 }, (_, k) => [
        x + 0.16 * p.soft(k * 0.35 + i * 9 + seed),
        0.3 - k * 0.45,
      ]);
      p.ink(through(line), p.between(0.05, 0.11), { from: 1, till: 1, tone: 0.16, lit: 0.4 });
      for (let k = 0; k < 4; k++)
        p.hook(...line[3 + k * 5], PI / 2 + p.between(-0.9, 0.9), p.between(0.3, 0.6), p.pick([-1, 1]), {
          w: 0.035,
          tone: 0.18,
          wind: 1.1,
          line: 0.01,
        });
    }
  },
});

// the left side of the shaft, `high` tall from its foot at y = 0. Its edge wanders round x = 0; to the left it goes on. Flip it for the right side
export const cliff = (seed, { high = 13, reach = 1.7, back = 5, lights = 0.4 } = {}) => ({
  seed,
  box: [-back, -high - 0.2, reach + 2.2, 0.3],
  draw(p) {
    const t = trace(-back - 0.2, 0.2).to(p.between(-0.3, 0.5), 0.2);
    const [ledges, holes, thorns] = [[], [], []];
    let [x, y] = t.last;
    while (y > -high) {
      const kind = p.pick(['ledge', 'wall', 'bulge', 'beam', 'ledge', 'crate']);
      const out = Math.sin(y * 0.55 + seed) * reach * 0.6 + p.between(-0.4, 0.4);
      if (kind === 'ledge') {
        const w = p.between(0.5, 1.3);
        t.bend(x + 0.1, y - 0.5, x + w, y - 0.62).to(x + w + 0.08, y - 0.8);
        ledges.push([x + w * 0.35, y - 0.8, w]);
        t.to(out - 0.1, y - 0.82);
        y -= 0.82;
      } else if (kind === 'bulge') {
        t.curve(x + 0.5, y - 0.2, x + 0.6, y - 0.9, out, y - 1.2);
        y -= 1.2;
      } else if (kind === 'beam') {
        t.to(x, y - 0.3)
          .to(x + 0.9, y - 0.34)
          .to(x + 0.92, y - 0.56)
          .to(x - 0.05, y - 0.58);
        thorns.push([x + 0.8, y - 0.36]);
        t.to(out, y - 1);
        y -= 1;
      } else if (kind === 'crate') {
        const [w, h] = [p.between(0.4, 0.8), p.between(0.5, 0.9)];
        t.to(x + w, y - 0.04)
          .to(x + w + 0.05, y - h)
          .to(x - 0.05, y - h - 0.05);
        ledges.push([x + w * 0.4, y - h, w * 0.7]);
        y -= h + 0.05;
      } else {
        const h = p.between(0.9, 1.7);
        t.to(out, y - h);
        holes.push([Math.min(x, out) - p.between(0.6, 0.9), y - h * 0.3]);
        y -= h;
      }
      [x, y] = t.last;
    }
    t.to(-back - 0.2, y).to(-back - 0.2, 0.2);
    for (const [a, b] of thorns)
      p.hook(a, b, PI / 2, p.between(0.7, 1.3), p.pick([-1, 1]), { w: 0.07, tone: 0.2, wind: 1.1 });
    p.solid(t.p, {
      tone: 0.3,
      foot: 0.24,
      lit: 0.45,
      deep: 0.17,
      shade: 0.4,
      ticks: 1.5,
      line: 0.044,
      shake: 0.03,
      rim: 0.55,
    });
    // inside, only hints: a beam, a few stones, a window somebody lit
    for (let i = 0; i < 34; i++) {
      const [a, b] = [-(p.r() ** 1.6) * back * 0.8 - 0.3, -p.r() * high];
      p.ink(
        trace(a - p.between(0.15, 0.4), b)
          .to(a, b)
          .to(a, b + p.between(0.1, 0.24)).p,
        0.022,
        { a: 0.55 },
      );
    }
    for (const [a, b] of holes) {
      const on = p.r() < lights;
      const arch = (g) =>
        trace(a - 0.22 + g, b - g)
          .to(a - 0.22 + g, b - 0.5)
          .arc(a, b - 0.5, 0.22 - g, 0.22 - g, 180, 360)
          .to(a + 0.22 - g, b - g)
          .to(a - 0.22 + g, b - g).p;
      p.solid(arch(-0.05), { tone: 0.42, lit: 0.6, deep: 0.03, line: 0.02 });
      p.solid(arch(0), {
        tone: on ? 1 : 0.08,
        foot: on ? 0.8 : 0.16,
        glow: on ? 0.95 : 0,
        shade: 0,
        rim: 0,
        line: 0.016,
      });
      p.ink(
        [
          [a, b],
          [a, b - 0.7],
        ],
        0.02,
        { from: 1, till: 1 },
      );
      p.ink(
        [
          [a - 0.2, b - 0.4],
          [a + 0.2, b - 0.4],
        ],
        0.02,
        { from: 1, till: 1 },
      );
    }
    for (const [a, b, w] of ledges)
      for (let i = 0; i < 9 * w; i++) {
        const u = a + p.between(-0.6, 0.6) * w;
        const h = p.between(0.12, 0.5);
        if (i % 5 === 2)
          p.hook(u, b + 0.05, -PI / 2 + p.between(-0.3, 0.3), h * 2, p.pick([-1, 1]), {
            w: 0.035,
            wind: 1.1,
            tone: 0.3,
            line: 0.01,
          });
        else
          p.ink(trace(u, b + 0.08).bend(u, b - h * 0.6, u + p.between(-0.3, 0.3), b - h).p, 0.05, {
            from: 0.8,
            till: 0.05,
            tone: p.pick([0, 0.24]),
            lit: 0.4,
          });
      }
  },
});

// roofs behind roofs, from far above
export const skyline = (seed, w = 14) => ({
  seed,
  box: [-w / 2 - 0.2, -4.2, w / 2 + 0.2, 2.4],
  draw(p) {
    for (const [row, tone] of [
      [0, 0.5],
      [1, 0.36],
    ]) {
      const base = row * 0.8;
      const lit = [];
      let x = w / 2;
      const t = trace(-w / 2, 2.3)
        .to(w / 2, 2.3)
        .to(w / 2, base);
      while (x > -w / 2 + 0.9) {
        const b = p.between(0.7, 1.5);
        const h = p.between(0.3, 1.5) * (1 - Math.abs(x / w) * 0.7);
        const kind = p.pick(['gable', 'dome', 'lid', 'stack', 'gable']);
        t.to(x, base - h);
        if (kind === 'gable')
          t.to(x + 0.1, base - h)
            .bend(x - b * 0.4, base - h - 0.2, x - b / 2, base - h - b * 0.95)
            .bend(x - b * 0.6, base - h - 0.2, x - b - 0.1, base - h);
        else if (kind === 'dome') t.arc(x - b / 2, base - h, b / 2, b * 0.55, 0, -180);
        else if (kind === 'lid')
          t.curve(x - b * 0.1, base - h - 0.7, x - b * 0.6, base - h - 0.8, x - b, base - h);
        else
          t.to(x - b * 0.3, base - h)
            .to(x - b * 0.3, base - h - 0.7)
            .to(x - b * 0.5, base - h - 0.7)
            .to(x - b * 0.5, base - h)
            .to(x - b, base - h);
        if (h > 0.6) lit.push([x - b * p.between(0.3, 0.7), base - h * 0.4]);
        x -= b;
        t.to(x, base - h).to(x, base - p.between(0, 0.3));
      }
      t.to(-w / 2, base).to(-w / 2, 2.3);
      p.solid(t.p, { tone, foot: tone * 0.7, lit: 0.4, ticks: 0.6, deep: 0.08, line: 0.032, rim: 0.8 });
      for (const [a, b] of lit)
        if (p.r() < 0.55)
          p.solid(box(a - 0.09, b - 0.14, 0.18, 0.28), {
            tone: 1,
            glow: 0.95,
            shade: 0,
            rim: 0,
            line: 0.018,
          });
    }
  },
});

// lanterns on a string from one side to the other
export const garland = (seed, w = 9, sag = 1.1) => ({
  seed,
  box: [-w / 2 - 0.1, -0.1, w / 2 + 0.1, sag + 1.1],
  draw(p) {
    const y = (x) => sag * (1 - ((2 * x) / w) ** 2);
    p.ink(
      Array.from({ length: 90 }, (_, i) => [-w / 2 + (i * w) / 89, y(-w / 2 + (i * w) / 89)]),
      0.034,
      { from: 1, till: 1, tone: 0.05 },
    );
    for (let i = 0; i < 6; i++) {
      const x = -w / 2 + ((i + 0.5 + p.between(-0.15, 0.15)) * w) / 6;
      if (i === 4) p.hook(x, y(x), PI / 2, 0.5, 1, { w: 0.03, line: 0.01, tone: 0.2 });
      else lantern(p, x, y(x), p.between(0.62, 0.85));
    }
  },
});

// a bridge that nearly made it across: two halves of a curve
export const span = (seed, w = 11) => ({
  seed,
  box: [-w / 2 - 0.2, -2.1, w / 2 + 0.2, 3.2],
  draw(p) {
    const y = (x) => -0.9 * Math.cos((x / w) * PI);
    const line = (a, b, d) =>
      Array.from({ length: 40 }, (_, i) => [a + ((b - a) * i) / 39, y(a + ((b - a) * i) / 39) + d]);
    for (const [a, b] of [
      [-w / 2, w * 0.13],
      [w * 0.21, w / 2],
    ]) {
      for (let x = a + 0.3; x < b - 0.1; x += 0.62) {
        p.ink(
          [
            [x, y(x)],
            [x, y(x) - 0.78],
          ],
          0.04,
          { from: 1, till: 1, tone: 0.1 },
        );
        if (Math.round(x * 10) % 3 === 0)
          p.hook(x, y(x) + 0.2, PI / 2 + p.between(-0.3, 0.3), p.between(0.6, 1.5), p.pick([-1, 1]), {
            w: 0.05,
            tone: 0.2,
          });
      }
      p.ink(line(a, b, -0.8), 0.06, { from: 1, till: 1, tone: 0.4, lit: 0.8 });
      p.solid([...line(a, b, 0), ...line(a, b, 0.3).reverse(), line(a, b, 0)[0]], {
        tone: 0.5,
        foot: 0.3,
        lit: 0.8,
        deep: 0.06,
        ticks: 1,
        line: 0.034,
      });
    }
    for (const [x, k] of [
      [w * 0.13, 1],
      [w * 0.21, -1],
    ])
      p.hook(x, y(x) + 0.15, k > 0 ? 0.4 : PI - 0.4, 1.6, k, { w: 0.11, tone: 0.3, wind: 1.2, thorn: 1 });
    for (const x of [-w * 0.36, w * 0.4]) {
      p.hook(x, y(x) + 0.25, x < 0 ? 0.5 : PI - 0.5, 2.3, x < 0 ? 1 : -1, {
        w: 0.13,
        tone: 0.28,
        wind: 0.8,
        lean: 0.35,
        thorn: 1,
      });
      p.blot(ring(x, y(x) + 0.25, 0.09), 0.02);
    }
  },
});
