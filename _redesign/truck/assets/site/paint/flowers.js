/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Mirrors, gems, leaves, roses, lotuses, and a loose filling of them.
import {
  TAU,
  K,
  W,
  RED,
  ORG,
  YEL,
  LEM,
  GRN,
  LIM,
  MAG,
  mix,
  c,
  r,
  tone,
  blend,
  at,
  P,
  fill,
  line,
  disc,
  down,
  glow,
  solid,
  dab,
  arcdab,
} from './board.js';

/* mirrors, studs, gems */
export function mirror(x, y, R, rim = YEL) {
  disc(x, y, R * 1.34, K);
  disc(x, y, R * 1.24, rim);
  disc(x, y, R * 1.02, K);
  c.fillStyle = glow(x - R * 0.3, y - R * 0.4, R * 1.5, [0, '#ffffff'], [0.4, '#dfe7ee'], [1, '#93a3b4']);
  c.beginPath();
  c.arc(x, y, R * 0.94, 0, TAU);
  c.fill();
  const p = new Path2D();
  p.arc(x, y, R * 1.24, 0, TAU);
  solid(p, 170, 70, 0);
  const q = new Path2D();
  q.arc(x, y, R * 0.94, 0, TAU);
  solid(q, 120, 12, 255);
}
export function gem(x, y, R, col) {
  disc(x, y, R * 1.2, K);
  c.fillStyle = glow(
    x - R * 0.3,
    y - R * 0.35,
    R * 1.3,
    [0, tone(col, 0.7)],
    [0.45, col],
    [1, tone(col, -0.5)],
  );
  c.beginPath();
  c.arc(x, y, R, 0, TAU);
  c.fill();
  disc(x - R * 0.32, y - R * 0.36, R * 0.22, '#fff');
  const p = new Path2D();
  p.arc(x, y, R, 0, TAU);
  solid(p, 200, 20, 0);
}

/* flowers */
export function leaf(x, y, a, l, col = GRN, fat = 0.3) {
  at(x, y, l, a, () => {
    const p = P(`M0 0C${0.25} ${-fat} ${0.7} ${-fat * 0.9} 1 0C.7 ${fat * 0.9} .25 ${fat} 0 0Z`);
    c.fillStyle = K;
    line(p, K, 0.07);
    fill(p, tone(col, -0.45));
    fill(P(`M0 0C.25 ${-fat} .7 ${-fat * 0.9} 1 0C.7 ${-fat * 0.12} .3 ${-fat * 0.1} 0 0Z`), col);
    for (let i = 0; i < 5; i++) {
      const t = 0.16 + i * 0.15;
      dab(t, -0.01, t + 0.17, -fat * 0.72 * Math.sin(Math.PI * (t + 0.12)), 0.022, 0.02, tone(col, 0.5));
      dab(t, 0.015, t + 0.15, fat * 0.62 * Math.sin(Math.PI * (t + 0.12)), 0.018, -0.02, tone(col, 0.12));
    }
    line('M0 0Q.5 -.04 .97 0', LEM, 0.025);
  });
}
export function rose(x, y, R, col = RED, leaves = 4, a0 = r() * TAU) {
  for (let i = 0; i < leaves; i++)
    leaf(x, y, a0 + (i / leaves) * TAU + 0.35, R * 1.75, i % 2 ? GRN : '#17904a', 0.27);
  const hi = blend(col, '#ffffff', 0.82),
    lt = blend(col, '#ffd9e2', 0.5),
    dk = tone(col, -0.55);
  disc(x, y, R * 1.05, K);
  disc(x, y, R, dk);
  for (const [k, n, w] of [
    [1, 5, 0.5],
    [0.74, 5, 0.4],
    [0.5, 4, 0.3],
    [0.28, 3, 0.2],
  ])
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * TAU + k * 5,
        s = (TAU / n) * 0.62;
      arcdab(x, y, R * k, a - s, a + s, R * w, dk);
      arcdab(x, y, R * k * 0.98, a - s * 0.94, a + s * 0.94, R * w * 0.82, col);
      arcdab(x, y, R * k * 0.97, a - s * 0.8, a + s * 0.7, R * w * 0.45, lt);
      arcdab(x, y, R * k * 0.955, a - s * 0.55, a + s * 0.5, R * w * 0.17, hi);
    }
  disc(x, y, R * 0.09, YEL);
}
export function daisy(x, y, R, col = W, mid = YEL, n = 10) {
  disc(x, y, R * 0.98, K);
  for (let i = 0; i < n; i++)
    at(x, y, R, (i / n) * TAU, () => {
      const p = P('M0 0C.2 -.26 .82 -.3 1 0C.82 .3 .2 .26 0 0Z');
      fill(p, tone(col, -0.35));
      line(p, K, 0.05);
      dab(0.12, 0, 0.98, 0, 0.19, 0, col);
      dab(0.4, -0.03, 0.95, -0.02, 0.06, 0, '#fff');
    });
  gem(x, y, R * 0.24, mid);
}
export function lotus(x, y, s, col = MAG) {
  at(x, y, s, 0, () => {
    const pet = (a, l, w, k) =>
      at(0, 0, 1, a, () => {
        const p = P(
          `M0 .06C${-w} ${-l * 0.22} ${-w * 0.85} ${-l * 0.74} 0 ${-l}C${w * 0.85} ${-l * 0.74} ${w} ${-l * 0.22} 0 .06Z`,
        );
        line(p, K, 0.055);
        c.fillStyle = down(-l, l, [0, col], [0.35, blend(col, '#ffffff', 0.35)], [1, '#fff1e6']);
        c.fill(p);
        for (const q of [-0.55, -0.28, 0, 0.28, 0.55])
          dab(
            q * w * 0.5,
            -l * 0.12,
            q * w * 0.35,
            -l * (0.86 - Math.abs(q) * 0.3),
            w * 0.055,
            q * w * 0.28,
            k,
          );
        solid(p, 130, 50, 0);
      });
    for (const q of [-1, 1]) {
      leaf(q * 0.12, 0.05, q > 0 ? -0.12 : Math.PI + 0.12, 1.25, GRN, 0.2);
      leaf(q * 0.1, 0.08, q > 0 ? 0.2 : Math.PI - 0.2, 0.95, LIM, 0.2);
    }
    for (const a of [1.28, 0.96, 0.62, 0.3])
      for (const q of [-1, 1]) pet(a * q, 0.95 + (1.28 - a) * 0.12, 0.27, blend(col, '#ffffff', 0.7));
    pet(0, 1.1, 0.3, '#ffffff');
    for (const a of [0.72, 0.36]) for (const q of [-1, 1]) pet(a * q, 0.64, 0.2, '#ffffff');
    pet(0, 0.7, 0.2, '#ffffff');
  });
}
export function spray(x, y, a, l, cols = [RED, YEL], bend = 0.5) {
  // a stem with leaves and buds
  at(x, y, l, a, () => {
    line(`M0 0Q.5 ${-bend} 1 ${-bend * 0.2}`, K, 0.06);
    line(`M0 0Q.5 ${-bend} 1 ${-bend * 0.2}`, LIM, 0.028);
    for (let i = 1; i < 8; i++) {
      const t = i / 8,
        u = 1 - t,
        px = 2 * u * t * 0.5 + t * t,
        py = -2 * u * t * bend - t * t * bend * 0.2,
        q = i % 2 ? 1 : -1;
      leaf(px, py, q * 0.95 - (t - 0.5) * 0.8, 0.26 * (1.1 - t * 0.5), i % 3 ? GRN : LIM, 0.32);
    }
    daisy(1, -bend * 0.2, 0.15, cols[0], cols[1], 7);
  });
}
// a loose filling of roses and sprigs, keeping out of the places in "keep" ([x, y, w, h])
export function garden(x, y, w, h, keep = [], { size = 60, cols = [RED, MAG, ORG, W], n = 60 } = {}) {
  const got = [],
    clear = (X, Y, R) =>
      X - R > x &&
      X + R < x + w &&
      Y - R > y &&
      Y + R < y + h &&
      keep.every(
        ([a, b, q, e]) => Math.hypot(Math.max(a - X, 0, X - a - q), Math.max(b - Y, 0, Y - b - e)) > R,
      ) &&
      got.every(([a, b, R2]) => Math.hypot(a - X, b - Y) > R + R2);
  for (let i = 0; i < n * 40 && got.length < n; i++) {
    const R = size * mix(1, 0.32, Math.min(1, i / (n * 26))),
      X = x + r() * w,
      Y = y + r() * h;
    if (clear(X, Y, R * 1.12)) got.push([X, Y, R]);
  }
  for (const [X, Y, R] of got) {
    const a = r() * TAU,
      k = r();
    if (R > size * 0.55) rose(X, Y, R * 0.74, cols[Math.floor(r() * cols.length)], 5, a);
    else if (k > 0.4) daisy(X, Y, R * 0.8, cols[Math.floor(r() * cols.length)], YEL, 8);
    else for (let i = 0; i < 3; i++) leaf(X, Y, a + i * 2.1, R, i % 2 ? LIM : GRN, 0.34);
  }
  return got;
}
