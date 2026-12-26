/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the tram stop is made of: lamp posts, platforms, roofs, boards, the tram itself, wires and what people left behind.
// Every thing is { box: [left, top, right, foot], draw(pen) }, in units of the place, y down, standing on y = 0.
import { box, hook, ring, through, trace } from '../curve.js';

const { PI } = Math;
const mirror = (pts) => pts.map(([x, y, k]) => [-x, y, k]);

// the light at the end of a curve
export const lantern = (p, x, y, s = 1) =>
  p.at(
    x,
    y,
    0,
    () => {
      p.ink(
        [
          [0, -0.02],
          [0, 0.12],
        ],
        0.035,
        { from: 1, till: 1 },
      );
      p.solid(
        trace(-0.05, 0.1)
          .bend(-0.06, 0.2, -0.24, 0.27)
          .to(0.24, 0.27)
          .bend(0.06, 0.2, 0.05, 0.1)
          .to(-0.05, 0.1).p,
        { tone: 0.42, lit: 0.8, deep: 0.04 },
      );
      const glass = trace(-0.2, 0.28)
        .bend(-0.25, 0.5, -0.12, 0.68)
        .to(0.12, 0.68)
        .bend(0.25, 0.5, 0.2, 0.28)
        .to(-0.2, 0.28).p;
      p.solid(glass, { tone: 1, foot: 0.86, glow: 1, shade: 0, rim: 0, line: 0.024 });
      for (const k of [-0.09, 0.08])
        p.ink(
          through([
            [k * 0.9, 0.28],
            [k * 1.35, 0.48],
            [k * 0.7, 0.68],
          ]),
          0.013,
          { from: 0.8, till: 0.8 },
        );
      p.solid(trace(-0.14, 0.67).to(0.14, 0.67).to(0.09, 0.75).to(-0.09, 0.75).to(-0.14, 0.67).p, {
        tone: 0.35,
        lit: 0.7,
        deep: 0.02,
      });
      p.blot(ring(0, 0.8, 0.045), 0.012);
    },
    s,
  );

const ARM = [0, -4.1, -PI / 2 - 0.12, 3.1, 1];
const BENT = { wind: 0.62, lean: 0.3, tight: 2, thin: 0.5 };
const tip = hook(...ARM, BENT).at(-1);
export const lamppost = {
  lantern: [tip[0], -tip[1] - 0.55], // where its light is, from its foot, y up
  box: [-1.15, -6.4, 1.9, 0.2],
  draw(p) {
    p.hook(0.02, -3.7, -PI * 0.62, 1.35, -1, { w: 0.08, tone: 0.34, wind: 1.3, thorn: 0.8 });
    const arm = p.hook(...ARM, { w: 0.13, tone: 0.36, ...BENT, drop: 0.7, thorn: 1 });
    p.solid(
      trace(-0.095, -0.7)
        .bend(-0.05, -2.4, -0.055, -4.2)
        .to(0.055, -4.2)
        .bend(0.05, -2.4, 0.095, -0.7)
        .to(-0.095, -0.7).p,
      { tone: 0.4, foot: 0.24, lit: 0.6, deep: 0.05, rim: 0.8 },
    );
    for (const [y, w, h] of [
      [-4.24, 0.11, 0.09],
      [-4.08, 0.085, 0.06],
      [-2.5, 0.1, 0.07],
      [-2.38, 0.075, 0.05],
      [-0.86, 0.16, 0.08],
    ])
      p.solid(box(-w, y, w * 2, h), { tone: 0.46, lit: 0.7, deep: 0.03, line: 0.018 });
    p.solid(
      trace(-0.12, -0.78)
        .bend(-0.13, -0.42, -0.34, -0.2)
        .to(-0.36, 0.02)
        .to(0.36, 0.02)
        .to(0.34, -0.2)
        .bend(0.13, -0.42, 0.12, -0.78)
        .to(-0.12, -0.78).p,
      { tone: 0.4, foot: 0.2, lit: 0.6, ticks: 1.4 },
    );
    p.ink(trace(-0.33, -0.17).to(0.33, -0.17).p, 0.016);
    // a root has found it
    p.ink(
      through([
        [-0.5, 0.12],
        [-0.3, -0.16],
        [0.1, -0.5],
        [0.12, -0.9],
        [-0.1, -1.25],
        [-0.08, -1.6],
        [0.09, -1.95],
      ]).map(([x, y], i, l) => [x, y, 1 - (0.75 * i) / l.length]),
      0.085,
      { tone: 0.02, till: 0.1 },
    );
    p.hook(0.1, -1.05, -0.5, 0.5, -1, { w: 0.03, line: 0.008, tone: 0.1, lit: 0.2 });
    const [x, y] = arm.at(-1);
    lantern(p, x, y, 1.12);
  },
};

// drops in a row, hanging from an edge
const fringe = (p, x0, x1, y, step = 0.3, long = 0.26, tone = 0.4) => {
  const n = Math.max(1, Math.round((x1 - x0) / step));
  const s = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    if (p.r() < 0.07) continue; // one or two have gone
    const x = x0 + (i + 0.5) * s;
    const l = long * (i % 2 ? 0.8 : 1.12);
    p.solid(
      trace(x - s * 0.5, y)
        .curve(x - s * 0.46, y + l * 0.55, x - s * 0.1, y + l * 0.45, x, y + l)
        .curve(x + s * 0.1, y + l * 0.45, x + s * 0.46, y + l * 0.55, x + s * 0.5, y)
        .to(x - s * 0.5, y).p,
      { tone, foot: tone * 0.6, lit: 0.5, deep: 0.035, line: 0.018, shake: 0.004 },
    );
    p.blot(ring(x, y + l + 0.012, 0.024), 0.01);
  }
};
// the ornament: the curve twice, back to back
const pair = (p, x, y, s, up = true, style = {}) => {
  for (const k of [1, -1])
    p.hook(x, y, -PI / 2 + k * (up ? 0.9 : 2.2), s, k * (up ? 1 : -1), {
      w: 0.05 * s * 1.6,
      wind: 1.25,
      line: 0.014,
      tone: 0.5,
      lit: 0.8,
      ...style,
    });
};

// things that fell, piled up until they hold
const pile = (p, y, till, wide) => {
  while (y < till) {
    const kind = p.pick(['trunk', 'leg', 'books', 'drum', 'leg']);
    const w = wide * p.between(0.75, 1.1);
    const dx = p.between(-0.05, 0.05);
    if (kind === 'leg') {
      const h = 0.95;
      const half = trace(w * 0.36, y)
        .bend(w * 0.4, y + 0.1, w * 0.2, y + 0.16)
        .bend(w * 0.5, y + 0.36, w * 0.3, y + 0.58)
        .bend(w * 0.12, y + 0.74, w * 0.22, y + 0.82)
        .to(w * 0.36, y + h).p;
      p.solid(
        half.concat(mirror(half).reverse()).map(([a, b]) => [a + dx, b]),
        { tone: 0.4, foot: 0.3, lit: 0.4, ticks: 1.2, deep: 0.08 },
      );
      p.ink(trace(dx - w * 0.2, y + 0.17).to(dx + w * 0.2, y + 0.17).p, 0.014);
      p.ink(trace(dx - w * 0.21, y + 0.81).to(dx + w * 0.21, y + 0.81).p, 0.014);
      y += h;
    } else if (kind === 'trunk') {
      const h = p.between(0.42, 0.6);
      p.solid(box(dx - w / 2, y, w, h), { tone: 0.44, foot: 0.3, lit: 0.4, ticks: 1 });
      for (const k of [-0.32, 0.32])
        p.solid(box(dx + k * w - 0.04, y, 0.08, h), { tone: 0.26, lit: 0.4, deep: 0.02, line: 0.014 });
      p.solid(box(dx - 0.06, y + h * 0.4, 0.12, 0.1), { tone: 0.7, lit: 0.9, deep: 0.02, line: 0.014 });
      y += h;
    } else if (kind === 'drum') {
      p.solid(
        trace(dx - w * 0.46, y)
          .bend(dx - w * 0.54, y + 0.3, dx - w * 0.46, y + 0.6)
          .to(dx + w * 0.46, y + 0.6)
          .bend(dx + w * 0.54, y + 0.3, dx + w * 0.46, y)
          .to(dx - w * 0.46, y).p,
        { tone: 0.38, foot: 0.26, lit: 0.4, ticks: 1 },
      );
      for (const k of [0.12, 0.48])
        p.ink(
          through([
            [dx - w * 0.49, y + k],
            [dx, y + k + 0.03],
            [dx + w * 0.49, y + k],
          ]),
          0.02,
        );
      y += 0.6;
    } else
      for (let i = 0; i < 3; i++) {
        const h = p.between(0.1, 0.17);
        const b = w * p.between(0.7, 0.95);
        p.solid(box(dx - b / 2 + p.between(-0.05, 0.05), y, b, h), {
          tone: p.between(0.3, 0.6),
          lit: 0.4,
          deep: 0.03,
          line: 0.018,
        });
        y += h;
      }
  }
};

// a platform, `w` wide. It stands on whatever there was
export const deck = (w, { deep = 4.6, leg = 0.85, at = 0 } = {}) => ({
  box: [-w / 2 - 0.25, -0.35, w / 2 + 0.25, deep + 0.2],
  draw(p) {
    const h = w / 2;
    pile(p, 0.5, deep, leg);
    for (const k of [1, -1])
      p.hook(at + k * leg * 0.42, 1.75, k > 0 ? -0.85 : PI + 0.85, Math.min(2.6, h * 0.95), -k, {
        w: 0.13,
        wind: 0.92,
        tone: 0.26,
        lit: 0.35,
        thorn: 1,
        lean: 0.3,
      });
    fringe(p, -h + 0.06, h - 0.06, 0.52, 0.31, 0.27, 0.36);
    p.solid(box(-h, 0.1, w, 0.44), {
      tone: 0.4,
      foot: 0.26,
      lit: 0.5,
      deep: 0.05,
      inside: () => {
        const n = Math.round(w / 0.66);
        for (let i = 0; i < n; i++) {
          const x = -h + ((i + 0.5) * w) / n;
          pair(p, x, 0.47, 0.42, true, { tone: 0.55, lit: 0.7, w: 0.03, line: 0.01 });
          p.ink(trace(x + w / n / 2, 0.14).to(x + w / n / 2, 0.52).p, 0.014, { a: 0.8 });
        }
      },
    });
    p.solid(box(-h - 0.07, 0.05, w + 0.14, 0.1), { tone: 0.66, foot: 0.5, lit: 0.9, deep: 0.03 });
    const top = trace(-h - 0.05, 0.06)
      .to(-h + 0.22, -0.17)
      .to(h - 0.22, -0.17)
      .to(h + 0.05, 0.06)
      .to(-h - 0.05, 0.06).p;
    p.solid(top, { tone: 0.82, foot: 0.7, lit: 1, shade: 0, line: 0.022 });
    for (let x = -h + 0.3; x < h - 0.2; x += p.between(0.28, 0.6))
      p.ink(
        [
          [x * 0.985, -0.16],
          [x, 0.05],
        ],
        0.012,
        { a: 0.7 },
      );
    p.ink(trace(-h + 0.1, -0.05).to(h - 0.1, -0.05).p, 0.01, { a: 0.55 });
  },
});

// a roof that used to be the lid of a grand piano
export const canopy = (w = 4.4, high = 3) => ({
  box: [-w / 2 - 0.5, -high - 1.25, w / 2 + 0.75, 0.1],
  draw(p) {
    const h = w / 2;
    for (const k of [-1, 1]) {
      const x = k * h * 0.74;
      p.solid(box(x - 0.05, -high + 0.1, 0.1, high - 0.1), { tone: 0.38, foot: 0.25, lit: 0.6, deep: 0.035 });
      for (const y of [-0.5, -high + 0.9])
        p.solid(box(x - 0.09, y, 0.18, 0.08), { tone: 0.5, lit: 0.7, deep: 0.03, line: 0.016 });
      p.solid(
        trace(x - 0.08, -0.42)
          .to(x - 0.17, 0)
          .to(x + 0.17, 0)
          .to(x + 0.08, -0.42)
          .to(x - 0.08, -0.42).p,
        { tone: 0.34, lit: 0.5, deep: 0.04 },
      );
      for (const s of [-1, 1])
        p.hook(x + s * 0.04, -high + 0.95, -PI / 2 + s * 0.12, 1.15, s, {
          w: 0.06,
          wind: 0.95,
          tone: 0.4,
          thorn: s === k ? 0 : 0.9,
          lean: 0.2,
        });
    }
    fringe(p, -h * 0.98, h * 1.02, -high + 0.02, 0.27, 0.24, 0.42);
    const roof = trace(-h - 0.18, -high + 0.04)
      .to(-h - 0.24, -high - 0.2)
      .curve(-h * 0.5, -high - 0.62, h * 0.1, -high - 1.02, h * 0.5, -high - 0.94)
      .curve(h * 0.86, -high - 0.86, h * 0.72, -high - 0.3, h + 0.34, -high - 0.24)
      .to(h + 0.32, -high + 0.04)
      .to(-h - 0.18, -high + 0.04).p;
    p.solid(roof, { tone: 0.5, foot: 0.26, lit: 0.8, shade: 0.4, deep: 0.16, ticks: 1.3, line: 0.034 });
    p.ink(
      trace(-h - 0.05, -high - 0.2)
        .curve(-h * 0.5, -high - 0.5, h * 0.1, -high - 0.88, h * 0.47, -high - 0.8)
        .curve(h * 0.76, -high - 0.72, h * 0.68, -high - 0.22, h + 0.2, -high - 0.16).p,
      0.016,
      { tone: 0.9, lit: 0.9, a: 0.8 },
    );
    p.solid(box(-h - 0.24, -high - 0.02, w + 0.62, 0.13), { tone: 0.56, foot: 0.4, lit: 0.8, deep: 0.03 });
    p.hook(h * 0.5, -high - 0.96, -PI / 2 + 0.3, 0.62, -1, { w: 0.05, wind: 1.2, tone: 0.45 });
  },
});

// an enamel board in an iron frame, hung on two chains. The words on it are the page's own
export const board = (w, h, chain = 1.2) => ({
  box: [-w / 2 - 0.55, -h / 2 - chain - 0.15, w / 2 + 0.55, h / 2 + 0.6],
  draw(p) {
    const [x, y] = [w / 2, h / 2];
    for (const k of [-0.62, 0.62])
      for (let i = 0; i * 0.115 < chain; i++) {
        const a = -y - 0.12 - i * 0.115;
        if (i % 2)
          p.ink(
            [
              [k * x, a + 0.065],
              [k * x, a - 0.065],
            ],
            0.03,
            { from: 1, till: 1, tone: 0.1, lit: 0.3 },
          );
        else p.ink(ring(k * x, a, 0.032, 0.068), 0.02, { from: 1, till: 1, tone: 0.1, lit: 0.3 });
      }
    for (const k of [1, -1]) {
      p.hook(k * 0.05, -y - 0.08, -PI / 2 + k * 0.95, Math.min(1.5, w * 0.36), k, {
        w: 0.075,
        wind: 1.2,
        thorn: 0.9,
        tone: 0.36,
      });
      p.hook(k * (x - 0.02), y - 0.1, k > 0 ? 0.35 : PI - 0.35, 0.85, k, { w: 0.06, wind: 1.15, tone: 0.34 });
    }
    p.solid(
      trace(-0.16, -y - 0.02)
        .bend(-0.13, -y - 0.3, 0, -y - 0.42)
        .bend(0.13, -y - 0.3, 0.16, -y - 0.02)
        .to(-0.16, -y - 0.02).p,
      { tone: 0.42, lit: 0.7, deep: 0.04 },
    );
    const c = 0.16;
    const plate = (g) =>
      trace(-x + c - g, -y - g)
        .to(x - c + g, -y - g)
        .bend(x - c + g, -y + c - g, x + g, -y + c - g)
        .to(x + g, y - c + g)
        .bend(x - c + g, y - c + g, x - c + g, y + g)
        .to(-x + c - g, y + g)
        .bend(-x + c - g, y - c + g, -x - g, y - c + g)
        .to(-x - g, -y + c - g)
        .bend(-x + c - g, -y + c - g, -x + c - g, -y - g).p;
    p.solid(plate(0.085), { tone: 0.38, foot: 0.24, lit: 0.8, deep: 0.03, line: 0.034 });
    p.solid(plate(0), {
      tone: 0.97,
      foot: 0.9,
      lit: 0.55,
      glow: 0.12,
      shade: 0.12,
      deep: -0.05,
      rim: 0,
      line: 0.02,
    });
    p.ink(plate(-0.055), 0.01, { from: 1, till: 1, tone: 0.2, a: 0.75 });
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      p.dot(a * (x - 0.03), b * (y - 0.03), 0.034).dot(
        a * (x - 0.03) + 0.006,
        b * (y - 0.03) - 0.008,
        0.016,
        { tone: 0.8, lit: 1 },
      );
      // where the enamel has come off
      if (p.r() < 0.6) {
        const [u, v] = [a * (x - p.between(0.1, 0.5)), b * (y - 0.015)];
        p.blot(
          through(
            Array.from({ length: 6 }, (_, i) => [
              u + Math.cos(i) * p.between(0.03, 0.09),
              v + Math.sin(i) * p.between(0.012, 0.03),
            ]),
            true,
          ),
          0,
          { tone: 0.28, lit: 0.3 },
        );
      }
    }
  },
});

// an old tram. It came down here with its lights on
export const tram = {
  box: [-3.7, -4.2, 3.7, 1.35],
  draw(p) {
    for (const k of [-1.25, 1.25]) {
      p.hook(k, -2.6, -PI / 2, 1.9, k > 0 ? 1 : -1, { w: 0.13, wind: 0.7, tone: 0.3, lean: 0.35, thorn: 1 });
      p.solid(ring(k + (k > 0 ? 0.33 : -0.33), -3.78, 0.13), { tone: 0.4, lit: 0.7, deep: 0.03 });
    }
    // what it runs on, and the piece of rail that came along
    p.solid(box(-2.3, 0, 4.6, 0.26), { tone: 0.16, foot: 0.1, lit: 0.3 });
    for (const k of [-1.75, -0.95, 0.95, 1.75]) {
      p.solid(ring(k, 0.42, 0.32), { tone: 0.26, foot: 0.18, lit: 0.5, deep: 0.06 });
      p.solid(ring(k, 0.42, 0.2), { tone: 0.12, lit: 0.3, deep: 0.03, line: 0.016 });
      p.blot(ring(k, 0.42, 0.06), 0, { tone: 0.5, lit: 0.6 });
    }
    for (const k of [-1.35, 1.35])
      p.solid(
        trace(k - 0.75, 0.2)
          .bend(k, 0.62, k + 0.75, 0.2)
          .to(k + 0.7, 0.1)
          .to(k - 0.7, 0.1)
          .to(k - 0.75, 0.2).p,
        { tone: 0.24, lit: 0.4, deep: 0.03 },
      );
    p.ink(
      through([
        [-2.9, 0.98],
        [-1.4, 0.77],
        [0.3, 0.76],
        [2, 0.79],
        [2.7, 0.93],
        [3.2, 1.24],
      ]),
      0.1,
      { tone: 0.1, from: 0.6, till: 0.6 },
    );
    for (const k of [-1, 1])
      p.hook(k * 2.45, 0.02, k > 0 ? 0.2 : PI - 0.2, 1.15, k, { w: 0.09, wind: 0.9, tone: 0.3 });
    const half = trace(0, 0.06)
      .to(2.75, 0.06)
      .bend(3.06, 0, 3.1, -0.5)
      .bend(3.12, -1.4, 2.8, -2.12)
      .to(0, -2.12).p;
    p.solid(half.concat(mirror(half).reverse()), {
      tone: 0.52,
      foot: 0.3,
      lit: 0.7,
      shade: 0.4,
      deep: 0.1,
      line: 0.04,
      ticks: 1.2,
    });
    p.solid(trace(-3.08, -0.98).to(3.08, -0.98).to(3.09, -0.84).to(-3.09, -0.84).to(-3.08, -0.98).p, {
      tone: 0.78,
      lit: 0.9,
      shade: 0,
      line: 0.02,
    });
    for (let i = 0; i < 6; i++) {
      const x = -2.08 + i * 0.83;
      const arch = (g) =>
        trace(x - 0.31 + g, -1.08 - g)
          .to(x - 0.31 + g, -1.72)
          .arc(x, -1.72, 0.31 - g, 0.25 - g, 180, 360)
          .to(x + 0.31 - g, -1.08 - g)
          .to(x - 0.31 + g, -1.08 - g).p;
      p.solid(arch(0), { tone: 0.3, lit: 0.6, deep: 0.03, line: 0.022 });
      p.solid(arch(0.05), { tone: 0.98, foot: 0.8, glow: 0.92, shade: 0, rim: 0, line: 0.018 });
      p.ink(
        [
          [x - 0.27, -1.68],
          [x + 0.27, -1.68],
        ],
        0.016,
        { from: 1, till: 1 },
      );
      p.ink(
        [
          [x, -1.12],
          [x, -1.67],
        ],
        0.012,
        { from: 1, till: 1 },
      );
      if (i === 1 || i === 4)
        p.blot(
          trace(x - 0.26, -1.68)
            .bend(x - 0.1, -1.4, x - 0.2, -1.12)
            .to(x - 0.27, -1.12)
            .to(x - 0.26, -1.68).p,
          0,
          { tone: 0.4, a: 0.6, glow: 0.3 },
        );
      if (i < 5) pair(p, x + 0.415, -0.12, 0.55, true, { tone: 0.62, lit: 0.8, w: 0.038 });
    }
    for (const k of [-1, 1]) {
      p.solid(ring(k * 2.82, -0.56, 0.17), { tone: 0.44, lit: 0.8, deep: 0.03 });
      p.blot(ring(k * 2.82, -0.56, 0.115), 0.01, { tone: 1, glow: k > 0 ? 1 : 0.15 });
      p.solid(
        trace(k * 2.62, -1.08)
          .to(k * 2.62, -1.88)
          .to(k * 2.84, -1.86)
          .bend(k * 2.98, -1.4, k * 2.97, -1.08)
          .to(k * 2.62, -1.08).p,
        { tone: 0.95, glow: 0.7, shade: 0, rim: 0, line: 0.024 },
      );
    }
    const roof = trace(0, -2.02).to(2.98, -2.02).bend(3.05, -2.2, 2.6, -2.42).to(0, -2.46).p;
    p.solid(roof.concat(mirror(roof).reverse()), {
      tone: 0.44,
      foot: 0.3,
      lit: 0.8,
      deep: 0.07,
      line: 0.034,
    });
    const top = trace(0, -2.4).to(2, -2.4).to(1.92, -2.66).bend(1.9, -2.8, 1.6, -2.82).to(0, -2.85).p;
    p.solid(top.concat(mirror(top).reverse()), { tone: 0.5, foot: 0.34, lit: 0.9, deep: 0.05, line: 0.03 });
    for (let i = 0; i < 9; i++)
      p.solid(box(-1.66 + i * 0.38, -2.65, 0.26, 0.13), {
        tone: 0.9,
        glow: 0.45,
        shade: 0,
        rim: 0,
        line: 0.014,
      });
  },
};

// a step of the stair: the keyboard of a piano, lid up
export const keys = {
  box: [-1.45, -0.35, 1.45, 1.5],
  draw(p) {
    for (const k of [-1, 1])
      p.hook(k * 1.05, 0.42, PI / 2 - k * 0.1, 1.15, -k, { w: 0.13, wind: 0.85, tone: 0.28, lit: 0.4 });
    p.solid(trace(-1.2, 0.4).to(1.2, 0.4).to(1.06, 0.74).bend(0, 0.9, -1.06, 0.74).to(-1.2, 0.4).p, {
      tone: 0.24,
      foot: 0.12,
      lit: 0.3,
      ticks: 1,
    });
    p.solid(box(-1.26, 0.06, 2.52, 0.38), { tone: 0.3, lit: 0.5, deep: 0.04 });
    const n = 15;
    for (let i = 0; i < n; i++) {
      if (i === 5 || i === 12) continue; // lost on the way down
      const x = -1.12 + (i * 2.24) / n;
      const d = p.r() < 0.18 ? 0.05 : 0;
      p.solid(box(x + 0.006, 0.08 + d, 2.24 / n - 0.012, 0.28), {
        tone: 0.98,
        foot: 0.86,
        lit: 1,
        shade: 0.3,
        deep: 0.02,
        line: 0.012,
        shake: 0.003,
      });
    }
    for (let i = 0; i < n - 1; i++)
      if (![2, 6, 9, 13].includes(i))
        p.solid(box(-1.12 + ((i + 1) * 2.24) / n - 0.045, 0.06, 0.09, 0.17), {
          tone: 0.05,
          lit: 0.6,
          shade: 0,
          line: 0.01,
        });
    const top = trace(-1.36, 0.08).to(-1.12, -0.2).to(1.12, -0.2).to(1.36, 0.08).to(-1.36, 0.08).p;
    p.solid(top, { tone: 0.7, foot: 0.52, lit: 1, shade: 0, line: 0.028 });
    p.ink(trace(-1.2, 0).to(1.2, 0).p, 0.012, { a: 0.5 });
  },
};

// `w` units of wire, sagging, with the odd drop of water on it
export const wire = (w = 9, sag = 0.9) => ({
  box: [-w / 2 - 0.1, -0.15, w / 2 + 0.1, sag + 0.4],
  draw(p) {
    for (const [d, t] of [
      [0, 0.035],
      [0.13, 0.022],
    ]) {
      const y = (x) => d * (0.4 + Math.cos((x / w) * PI)) + sag * (1 - ((2 * x) / w) ** 2);
      p.ink(
        Array.from({ length: 90 }, (_, i) => [-w / 2 + (i * w) / 89, y(-w / 2 + (i * w) / 89)]),
        t,
        { from: 1, till: 1, tone: 0.06, lit: 0.4 },
      );
      if (d) continue;
      for (let i = 0; i < 5; i++) {
        const x = p.between(-0.44, 0.44) * w;
        p.blot(ring(x, y(x) + 0.05, 0.02, 0.045), 0, { tone: 0.9, lit: 1 });
      }
    }
  },
});

// the edge of whatever is over our heads: a bent beam with drops along it and curls at its ends
export const overhang = (w = 20) => ({
  seed: 31,
  box: [-w / 2 - 0.2, -2.2, w / 2 + 0.2, 3.4],
  draw(p) {
    const h = w / 2;
    const y = (x) => 1.9 * Math.abs(x / h) ** 2.6 - 0.35;
    const edge = Array.from({ length: 120 }, (_, i) => [h - (i * w) / 119, y(h - (i * w) / 119)]);
    p.solid([[-h, -2.1], [h, -2.1], ...edge, [-h, -2.1]], { tone: 0.3, lit: 0.3, line: 0.05 });
    for (let i = 0; i < 34; i++) {
      const x = -h + ((i + 0.5) * w) / 34;
      p.at(x, y(x), 0, () =>
        p.solid(
          trace(-0.24, -0.05)
            .curve(-0.2, 0.3, -0.05, 0.22, 0, 0.5)
            .curve(0.05, 0.22, 0.2, 0.3, 0.24, -0.05)
            .to(-0.24, -0.05).p,
          { tone: 0.3, line: 0.02 },
        ),
      );
      p.dot(x, y(x) + 0.53, 0.05);
    }
    for (const k of [-1, 1])
      for (const [a, size] of [
        [0.8, 2.6],
        [0.62, 1.9],
        [0.42, 1.5],
      ])
        p.hook(k * h * a, y(h * a) - 0.1, PI / 2 + k * 0.5, size, k, {
          w: 0.14,
          wind: 1.15,
          thorn: 1,
          tone: 0.2,
        });
  },
});

export const railing = {
  box: [-2.3, -1.15, 2.3, 0.1],
  draw(p) {
    for (let i = 0; i < 5; i++) {
      const x = -1.84 + i * 0.92;
      pair(p, x, -0.12, 0.78, true, { w: 0.045, tone: 0.3 });
      p.ink(
        [
          [x, -0.1],
          [x, -0.92],
        ],
        0.03,
        { from: 1, till: 1, tone: 0.04 },
      );
      p.ink(
        [
          [x - 0.46, 0],
          [x - 0.46, -1.02],
        ],
        0.05,
        { from: 1, till: 1, tone: 0.04 },
      );
      p.blot(ring(x - 0.46, -1.06, 0.05), 0.01, { tone: 0.3, lit: 0.6 });
    }
    p.solid(box(-2.26, -0.95, 4.5, 0.06), { tone: 0.4, lit: 0.8, deep: 0.02, line: 0.016 });
    p.solid(box(-2.26, -0.13, 4.5, 0.05), { tone: 0.34, lit: 0.6, deep: 0.02, line: 0.016 });
  },
};

// somebody meant to come back for these
export const luggage = {
  box: [-1.15, -1.75, 1.2, 0.1],
  draw(p) {
    const bag = (x, y, w, h, turn, tone) =>
      p.at(x, y, turn, () => {
        p.solid(box(-w / 2, -h, w, h), { tone, foot: tone * 0.65, lit: 0.6, ticks: 1 });
        for (const k of [-0.3, 0.3])
          p.solid(box(k * w - 0.03, -h, 0.06, h), { tone: tone * 0.5, lit: 0.4, deep: 0.02, line: 0.012 });
        p.ink(
          trace(-0.1, -h)
            .bend(-0.1, -h - 0.1, 0, -h - 0.1)
            .bend(0.1, -h - 0.1, 0.1, -h).p,
          0.03,
          { from: 1, till: 1 },
        );
        p.solid(box(-0.05, -h * 0.62, 0.1, 0.07), { tone: 0.8, lit: 1, deep: 0.01, line: 0.012 });
      });
    bag(-0.3, 0, 1.25, 0.55, 0, 0.46);
    bag(-0.22, -0.55, 0.95, 0.42, -0.03, 0.62);
    bag(0.72, 0, 0.62, 0.78, 0.16, 0.36);
    p.solid(
      trace(-0.62, -0.98).bend(-0.6, -1.32, -0.28, -1.32).bend(0.04, -1.32, 0.06, -0.98).to(-0.62, -0.98).p,
      { tone: 0.7, lit: 0.8, foot: 0.5 },
    );
    p.solid(box(-0.72, -1.04, 0.88, 0.08), { tone: 0.6, lit: 0.9, deep: 0.02, line: 0.016 });
    p.hook(0.98, -0.02, -PI / 2 - 0.2, 1.5, 1, { w: 0.045, wind: 0.6, tone: 0.4, lean: 0.15 });
  },
};
