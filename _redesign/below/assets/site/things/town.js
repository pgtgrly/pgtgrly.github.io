/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The town under the town: houses stacked out of rooms, arches, pipes, and the undersides of the cellars above.
// Every seed gives another one.
import { box, ring, through, trace } from '../curve.js';
import { lantern } from './iron.js';

const { PI } = Math;

const pane = (p, x, y, w, h, on, round) => {
  const shape = (g) =>
    round
      ? trace(x - w / 2 + g, y - g)
          .to(x - w / 2 + g, y - h + w / 2)
          .arc(x, y - h + w / 2, w / 2 - g, w / 2 - g, 180, 360)
          .to(x + w / 2 - g, y - g)
          .to(x - w / 2 + g, y - g).p
      : box(x - w / 2 + g, y - h + g, w - 2 * g, h - 2 * g);
  p.solid(shape(-0.03), { tone: 0.5, lit: 0.6, deep: 0.02, line: 0.018 });
  p.solid(shape(0.01), {
    tone: on ? 1 : 0.12,
    foot: on ? 0.8 : 0.2,
    glow: on ? 0.95 : 0,
    lit: 0.2,
    shade: on ? 0 : 0.4,
    rim: 0,
    line: 0.014,
  });
  p.ink(
    [
      [x, y],
      [x, y - h],
    ],
    0.018,
    { from: 1, till: 1 },
  );
  p.ink(
    [
      [x - w / 2, y - h * 0.52],
      [x + w / 2, y - h * 0.52],
    ],
    0.018,
    { from: 1, till: 1 },
  );
};
const bricks = (p, x, y, w, h, many) => {
  for (let i = 0; i < many; i++) {
    const [a, b] = [x + p.r() * w, y + p.r() * h];
    p.ink(
      trace(a, b + 0.07)
        .to(a, b)
        .to(a + p.between(0.1, 0.2), b).p,
      0.012,
      { a: 0.75 },
    );
  }
};

export const house = (seed) => ({
  seed,
  box: [-2.3, -6.6, 2.3, 0.6],
  draw(p) {
    let y = 0.5;
    let w = p.between(1.9, 2.7);
    let x = 0;
    const floors = p.pick([3, 4, 4]);
    for (let f = 0; f < floors; f++) {
      const h = p.between(0.95, 1.35);
      const lean = p.between(-0.035, 0.035);
      const tone = p.between(0.36, 0.56);
      const [cx, base, wide] = [x, y, w];
      p.at(cx, base, lean, () => {
        const kind = p.pick(['wall', 'wall', 'chest', 'barrel']);
        const body =
          kind === 'barrel'
            ? trace(-wide / 2 + 0.1, 0)
                .bend(-wide / 2 - 0.14, -h / 2, -wide / 2 + 0.1, -h)
                .to(wide / 2 - 0.1, -h)
                .bend(wide / 2 + 0.14, -h / 2, wide / 2 - 0.1, 0)
                .to(-wide / 2 + 0.1, 0).p
            : box(-wide / 2, -h, wide, h);
        p.solid(body, { tone, foot: tone * 0.6, lit: 0.4, ticks: 1.3, deep: 0.13, line: 0.034 });
        if (kind === 'wall') bricks(p, -wide / 2 + 0.05, -h + 0.05, wide - 0.25, h - 0.15, 9);
        if (kind === 'chest')
          for (const k of [0.33, 0.66])
            p.ink(
              [
                [-wide / 2, -h * k],
                [wide / 2, -h * k],
              ],
              0.018,
              { from: 1, till: 1 },
            );
        if (kind === 'barrel')
          for (const k of [0.16, 0.84])
            p.ink(
              through([
                [-wide / 2, -h * k],
                [0, -h * k + 0.06],
                [wide / 2, -h * k],
              ]),
              0.03,
            );
        const n = Math.max(1, Math.round(wide / 0.95));
        for (let i = 0; i < n; i++)
          if (p.r() < 0.85)
            pane(p, -wide / 2 + ((i + 0.5) * wide) / n, -h * 0.24, 0.32, h * 0.52, p.r() < 0.42, p.r() < 0.5);
        p.solid(box(-wide / 2 - 0.1, -h - 0.05, wide + 0.2, 0.1), {
          tone: tone + 0.2,
          lit: 0.8,
          deep: 0.03,
          line: 0.02,
        });
        if (p.r() < 0.6) {
          const k = p.pick([-1, 1]);
          p.hook((k * wide) / 2, -h * 0.2, k > 0 ? -0.2 : PI + 0.2, 0.95, k > 0 ? -1 : 1, {
            w: 0.055,
            tone: 0.3,
            wind: 1,
          });
          p.solid(box(k > 0 ? wide / 2 : -wide / 2 - 0.5, -h * 0.3, 0.5, 0.07), {
            tone: 0.5,
            lit: 0.8,
            deep: 0.02,
            line: 0.018,
          });
        }
      });
      y -= h;
      x += p.between(-0.22, 0.22);
      w *= p.between(0.72, 0.95);
    }
    const kind = p.pick(['lid', 'gable', 'umbrella']);
    if (kind === 'gable') {
      p.solid(
        trace(x - w / 2 - 0.28, y)
          .bend(x - w * 0.2, y - 0.3, x - 0.05, y - 1.25)
          .to(x + 0.05, y - 1.25)
          .bend(x + w * 0.2, y - 0.3, x + w / 2 + 0.28, y)
          .to(x - w / 2 - 0.28, y).p,
        { tone: 0.4, foot: 0.24, lit: 0.7, ticks: 1.5, deep: 0.16, line: 0.036 },
      );
      for (const k of [0.25, 0.5, 0.75])
        p.ink(
          through([
            [x - (w / 2) * (1 - k) - 0.1, y - k * 0.75],
            [x, y - k * 0.75 + 0.08],
            [x + (w / 2) * (1 - k) + 0.1, y - k * 0.75],
          ]),
          0.014,
          { a: 0.8 },
        );
      p.hook(x, y - 1.2, -PI / 2, 0.85, 1, { w: 0.05, tone: 0.3 });
    } else if (kind === 'umbrella') {
      const r = w / 2 + 0.45;
      const t = trace(x - r, y - 0.05).curve(x - r * 0.9, y - 1, x + r * 0.9, y - 1, x + r, y - 0.05);
      for (let i = 3; i >= -4; i--) t.bend(x + ((i + 0.5) / 4) * r, y - 0.22, x + (i / 4) * r, y - 0.05);
      p.solid(t.p, { tone: 0.44, foot: 0.28, lit: 0.7, ticks: 1, deep: 0.14, line: 0.034 });
      for (const k of [-0.5, 0, 0.5])
        p.ink(trace(x, y - 0.78).bend(x + k * r * 1.1, y - 0.62, x + k * r, y - 0.06).p, 0.018);
      p.ink(
        [
          [x, y - 0.76],
          [x, y - 1.15],
        ],
        0.045,
        { from: 1, till: 0.4 },
      );
    } else {
      const k = p.pick([-1, 1]);
      p.solid(
        trace(x - k * (w / 2 + 0.25), y)
          .curve(x - k * w * 0.3, y - 0.7, x + k * w * 0.05, y - 1, x + k * w * 0.25, y - 0.9)
          .curve(x + k * w * 0.5, y - 0.8, x + k * w * 0.4, y - 0.2, x + k * (w / 2 + 0.3), y)
          .to(x - k * (w / 2 + 0.25), y).p,
        { tone: 0.42, foot: 0.26, lit: 0.8, ticks: 1.3, deep: 0.15, line: 0.036 },
      );
    }
    const c = x + p.pick([-1, 1]) * w * 0.3;
    p.solid(box(c - 0.1, y - 1.1, 0.2, 0.7), { tone: 0.4, lit: 0.5, line: 0.022 });
    p.solid(box(c - 0.14, y - 1.18, 0.28, 0.1), { tone: 0.5, lit: 0.8, deep: 0.02, line: 0.02 });
  },
});

// what the next street up looks like from underneath
export const cellars = (seed, w = 15) => ({
  seed,
  box: [-w / 2 - 0.1, -1.6, w / 2 + 0.1, 3.9],
  draw(p) {
    const t = trace(-w / 2, -1.5).to(w / 2, -1.5);
    const back = [];
    let x = w / 2;
    let y = p.between(0.3, 1);
    t.to(x, y);
    while (x > -w / 2 + 0.6) {
      const kind = p.pick(['vault', 'steps', 'room', 'stub', 'vault']);
      if (kind === 'vault') {
        const r = p.between(0.7, 1.25);
        t.to(x, y + 0.45);
        t.to(x - 0.22, y + 0.45);
        t.arc(x - 0.22 - r, y + 0.45, r, r * 1.1, 0, -180);
        back.push([x - 0.22 - r, y + 0.45, r]);
        x -= 2 * r + 0.22;
      } else if (kind === 'steps')
        for (let i = 0; i < 4; i++) {
          x -= 0.24;
          t.to(x, t.last[1]);
          y = Math.max(0, y + p.between(-0.3, 0.24));
          t.to(x, y);
        }
      else if (kind === 'room') {
        const h = p.between(0.7, 1.7);
        t.to(x, y + h).to(x - 1.25, y + h);
        back.push([x - 0.62, y + h - 0.22, 0]);
        x -= 1.25;
        t.to(x, y);
      } else {
        t.to(x - 0.2, y)
          .to(x - 0.2, y + 1)
          .to(x - 0.28, y + 1)
          .to(x - 0.28, y + 1.15)
          .to(x - 0.72, y + 1.15)
          .to(x - 0.72, y + 1)
          .to(x - 0.64, y + 1)
          .to(x - 0.64, y);
        x -= 0.9;
      }
      t.to(x, y);
    }
    t.to(-w / 2, y).to(-w / 2, -1.5);
    p.solid(t.p, {
      tone: 0.24,
      foot: 0.4,
      lit: 0.25,
      rim: 0.12,
      shade: 0.35,
      deep: 0.16,
      ticks: 1.2,
      line: 0.04,
    });
    bricks(p, -w / 2 + 0.3, -1.3, w - 0.8, 1.6, 46);
    for (const [a, b, r] of back)
      if (r) {
        p.ink(trace(a + r + 0.12, b).arc(a, b, r + 0.12, r * 1.1 + 0.12, 0, -180).p, 0.02);
        if (p.r() < 0.6) {
          p.ink(
            [
              [a, b - r * 1.1],
              [a, b - 0.1],
            ],
            0.025,
            { from: 1, till: 1 },
          );
          lantern(p, a, b - 0.15, 0.7);
        }
      } else pane(p, a, b, 0.42, 0.5, p.r() < 0.7, true);
  },
});

export const arches = (seed) => ({
  seed,
  box: [-6.2, -0.7, 6.2, 6.2],
  draw(p) {
    const t = trace(-6, 0).to(5.1, 0).to(4.9, 0.35).to(5.25, 0.5).to(4.7, 0.9).to(4.86, 1.3).to(4.45, 1.5);
    for (const x of [3.05, -0.55, -4.15])
      t.to(x + 1.35, 1.9)
        .arc(x, 1.9, 1.35, 1.25, 0, -180)
        .to(x - 1.35, 6)
        .to(x - 2.25, 6);
    t.to(-6.4, 6).to(-6, 0);
    // the last arch has lost its pier
    p.solid(t.p, { tone: 0.44, foot: 0.3, lit: 0.6, ticks: 1.5, deep: 0.16, line: 0.04 });
    p.solid(box(-6.1, -0.16, 11.3, 0.2), { tone: 0.62, lit: 0.9, deep: 0.04, line: 0.026 });
    bricks(p, -5.8, 0.15, 10.4, 0.5, 34);
    for (const x of [3.05, -0.55, -4.15])
      for (let i = 0; i <= 12; i++) {
        const a = PI + (i / 12) * PI;
        p.ink(
          [
            [x + Math.cos(a) * 1.38, 1.9 + Math.sin(a) * 1.28],
            [x + Math.cos(a) * 1.62, 1.9 + Math.sin(a) * 1.52],
          ],
          0.018,
          { from: 1, till: 0.6 },
        );
      }
    for (const x of [-4, -2.35, 1.25, 2.9])
      p.hook(x, -0.1, -PI / 2, p.between(0.5, 0.8), p.pick([-1, 1]), { w: 0.04, tone: 0.3 });
  },
});

export const pipes = (seed) => ({
  seed,
  box: [-1.3, -7, 1.3, 1],
  draw(p) {
    for (const [x, w, tone] of [
      [-0.55, 0.42, 0.36],
      [0.1, 0.26, 0.46],
      [0.68, 0.5, 0.4],
    ]) {
      p.solid(box(x - w / 2, -6.9, w, 7.8), {
        tone,
        foot: tone * 0.7,
        lit: 0.5,
        deep: 0.09 + w * 0.12,
        line: 0.03,
      });
      for (let y = -6.3 + p.r(); y < 0.8; y += p.between(1.1, 2)) {
        p.solid(box(x - w / 2 - 0.07, y, w + 0.14, 0.14), {
          tone: tone + 0.14,
          lit: 0.8,
          deep: 0.03,
          line: 0.022,
        });
        for (const k of [-0.7, 0, 0.7]) p.dot(x + (k * w) / 2, y + 0.07, 0.018);
      }
    }
    p.at(0.66, -2.6, 0.2, () => {
      p.solid(ring(0, 0, 0.36), {
        tone: 0.52,
        lit: 0.8,
        line: 0.03,
        inside: () => p.solid(ring(0, 0, 0.25), { tone: 0.2, shade: 0, line: 0.018, rim: 0 }),
      });
      for (let i = 0; i < 3; i++)
        p.ink(
          [
            [Math.cos((i * PI) / 3) * 0.3, Math.sin((i * PI) / 3) * 0.3],
            [-Math.cos((i * PI) / 3) * 0.3, -Math.sin((i * PI) / 3) * 0.3],
          ],
          0.05,
          { from: 1, till: 1 },
        );
    });
  },
});

// the workshop further down: a house with one round window and a warm light in it
export const workshop = {
  seed: 5,
  box: [-3.2, -5.4, 3.4, 0.6],
  draw(p) {
    p.solid(trace(-2.4, 0.5).to(-2.55, -2.1).to(2.45, -2.1).to(2.3, 0.5).to(-2.4, 0.5).p, {
      tone: 0.46,
      foot: 0.3,
      lit: 0.5,
      ticks: 1.2,
      deep: 0.16,
      line: 0.04,
    });
    p.solid(
      trace(-3, -2).curve(-2.2, -2.7, -1.4, -4.1, 0.3, -4.2).curve(2, -4.2, 1.7, -2.6, 3, -2).to(-3, -2).p,
      { tone: 0.42, foot: 0.24, lit: 0.8, ticks: 1.5, deep: 0.2, line: 0.044 },
    );
    p.solid(ring(0.2, -2.95, 0.62), { tone: 0.5, lit: 0.8, line: 0.03 });
    p.solid(ring(0.2, -2.95, 0.5), { tone: 1, foot: 0.85, glow: 1, shade: 0, rim: 0, line: 0.02 });
    p.ink(
      [
        [0.2, -3.45],
        [0.2, -2.45],
      ],
      0.03,
      { from: 1, till: 1 },
    ).ink(
      [
        [-0.3, -2.95],
        [0.7, -2.95],
      ],
      0.03,
      { from: 1, till: 1 },
    );
    for (const x of [-1.5, 1.4]) pane(p, x, -0.7, 0.6, 0.95, true, true);
    pane(p, 0, 0.45, 0.8, 1.55, true, true);
    p.solid(box(1.7, -4.5, 0.4, 1.7), { tone: 0.4, lit: 0.6, line: 0.03 });
    p.hook(1.9, -4.45, -PI / 2, 1.5, -1, { w: 0.09, tone: 0.5, wind: 1.1 });
    p.hook(-2.9, -2.02, PI + 0.4, 0.9, -1, { w: 0.07, tone: 0.3 });
  },
};
