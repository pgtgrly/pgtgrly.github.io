/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pond beside the writing: lily pads and a lotus that stay, and fish that turn from the hand and come to a drop of ink.
import { GOLD, Sheet, TAU, clamp, ink, mix } from './paint.js';
import * as P from './pictures.js';
import { rng } from './brush.js';
import { page, pt } from './page.js';

const fish = Array.from({ length: 6 }, (_, i) => {
  const r = rng(i * 17 + 5);
  return {
    x: 0.55 + 0.4 * r(),
    y: 0.2 + 0.7 * r(),
    a: r() * TAU,
    v: 0.05,
    k: [1, 0, 3, 2, 1, 0][i],
    z: 0.8 + 0.45 * r(),
    w: r() * 9,
    trail: null,
    r,
  };
});
let food = null;
function pond(S, e) {
  const { W, H, tall } = page;
  const L = tall ? H * 0.155 : Math.min(W * 0.15, H * 0.235),
    home = tall ? [W * 0.5, H * 0.81, W * 0.4, H * 0.12] : [W * 0.755, H * 0.56, W * 0.19, H * 0.33],
    pack = Math.max(1, Math.round(e.dt / 0.035));
  fish.forEach((f, i) => {
    if (tall && i > 3) return;
    if (!f.trail || f.W !== W) {
      f.W = W;
      const a = (i / (tall ? 4 : 6)) * TAU;
      f.px = home[0] + Math.cos(a) * home[2] * 0.75;
      f.py = home[1] + Math.sin(a) * home[3] * 0.75;
      f.a = a + 1.9;
      f.trail = Array.from({ length: 26 }, (_, j) => [
        f.px - (Math.cos(f.a) * j * L * f.z) / 24,
        f.py - (Math.sin(f.a) * j * L * f.z) / 24,
      ]);
      f.v = 0;
    }
    const dt = e.dt / pack;
    for (let n = 0; n < pack; n++) {
      let tx = home[0] + Math.cos(e.t * 0.16 + i * 1.05) * home[2],
        ty = home[1] + Math.sin(e.t * 0.16 * (i % 2 ? 1.0 : 1.3) + i * 1.05) * home[3],
        sp = L * 0.34;
      if (food && food.t < 7) {
        tx = food.x + Math.cos(i * 1.3) * L * 0.3;
        ty = food.y + Math.sin(i * 1.3) * L * 0.3;
        sp = L * 0.8;
      }
      let turn = Math.atan2(ty - f.py, tx - f.px) - f.a;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      const d = pt.in && !food ? Math.hypot(pt.x - f.px, pt.y - f.py) : 1e9;
      if (d < L * 0.8) {
        let aw = Math.atan2(f.py - pt.y, f.px - pt.x) - f.a;
        aw = Math.atan2(Math.sin(aw), Math.cos(aw));
        turn = aw * 2.4;
        sp = L * 1.5;
      }
      f.v += (sp - f.v) * Math.min(1, dt * 2.2);
      f.a += clamp(turn, -1.5, 1.5) * dt * (0.7 + (f.v / L) * 0.9);
      f.w += dt * (3 + (f.v / L) * 11);
      const wa = f.a + Math.sin(f.w) * 0.2;
      f.px += Math.cos(wa) * f.v * dt;
      f.py += Math.sin(wa) * f.v * dt;
      const T = f.trail;
      T[0] = [f.px, f.py];
      const seg = (L * f.z) / 25;
      for (let j = 1; j < T.length; j++) {
        const a = T[j - 1],
          b = T[j],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        b[0] = a[0] + ((b[0] - a[0]) / l) * seg;
        b[1] = a[1] + ((b[1] - a[1]) / l) * seg;
      }
    }
    P.koi(
      S,
      f.trail.filter((_, j) => j % 3 === 0 || j === 25),
      L * f.z,
      { c: e.M.INK, red: i === 5 ? GOLD : e.M.sun, kind: f.k, wag: f.w - 2 },
    );
  });
  if (food && (food.t += e.dt) > 7) food = null;
}

function lotus(S, x, y, s, M) {
  for (const [k, n, l] of [
    [0.28, 7, 1.1],
    [0.42, 5, 0.8],
  ])
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + ((i - (n - 1) / 2) * 2.5) / n,
        b = [x + Math.cos(a) * s * l, y + Math.sin(a) * s * l * 0.9];
      S.stroke(
        [
          [x, y, 0.3],
          [mix(x, b[0], 0.55), mix(y, b[1], 0.5), 1],
          [b[0], b[1], 0.05],
        ],
        { w: s * 0.46, soft: -0.1, resist: 1, k: 1 },
      );
      S.stroke(
        [
          [x, y, 0.3],
          [mix(x, b[0], 0.55), mix(y, b[1], 0.5), 1],
          [b[0], b[1], 0.05],
        ],
        { w: s * 0.44, c: ink('#e0526e'), k, soft: -0.3 },
      );
    }
  S.stroke(
    [
      [x - s * 0.1, y - s * 0.05, 1],
      [x + s * 0.1, y - s * 0.05, 1],
    ],
    { w: s * 0.2, c: GOLD, dry: 0 },
  );
}

export const postsSheet = {
  spots: [
    [0.8, 0.5, 1],
    [0.66, 0.9, 0],
  ],
  build(M, S) {
    const { W, H, tall } = page;
    const a = new Sheet();
    for (const [x, y, r, t] of tall
      ? [
          [0.9, 0.7, 0.11, 2.2],
          [0.72, 0.76, 0.07, 0.4],
          [0.1, 0.955, 0.12, 5.4],
          [0.95, 0.955, 0.08, 3.4],
        ]
      : [
          [0.93, 0.2, 0.085, 2.4],
          [0.845, 0.115, 0.05, 0.4],
          [0.965, 0.37, 0.045, 3.4],
          [0.6, 0.955, 0.075, 5.4],
          [0.52, 0.9, 0.04, 4.2],
          [0.055, 0.93, 0.05, 5.9],
        ])
      P.pad(a, W * x, H * y, Math.max(W, H) * r * (tall ? 0.62 : 1), t, { k: 0.46 });
    if (!tall) lotus(a, W * 0.915, H * 0.185, H * 0.062, M);
    else lotus(a, W * 0.87, H * 0.69, W * 0.075, M);
    return [a, S];
  },
  live(S, e) {
    pond(S, e);
  },
  touch(x, y) {
    food = { x, y, t: 0 };
    return false; // the drop still falls
  },
};
