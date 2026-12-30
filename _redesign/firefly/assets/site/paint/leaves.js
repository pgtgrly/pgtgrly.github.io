/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Leaves, grass, ferns and palms, flat and in the colours they have by day. The light makes them round (cut.js), so nothing
// here has a shadow of its own but the fold along the middle. Each lies along x from its stem at 0, 0, or stands up from it.
import { random, sin, cos, PI, TAU, mix, max, wash, oval } from '../paintbox.js';

export const GREENS = [
  ['#2c7d46', '#5fb04c', '#c6e27a'],
  ['#1f7a66', '#3fae7c', '#a9e2a4'],
  ['#4d8a35', '#8fc24a', '#e3ee95'],
  ['#2a6b55', '#4f9a63', '#bfd98a'],
  ['#1d6b6e', '#3b9c94', '#9fdccb'],
];
const PLUM = ['#8a4168', '#b8607f', '#ffb0b8'];

// one half of a blade from its foot to its tip, as a list of points: `f` is how wide it is along the way
function side(c, long, f, bow, sign, from = 0, to = 1, n = 22) {
  for (let i = 0; i <= n; i++) {
    const t = mix(from, to, i / n);
    c.lineTo(t * long, bow(t) + sign * f(t));
  }
}

// A long leaf with a fold down the middle and slanted veins
export function blade(
  c,
  long,
  wide,
  { ink = GREENS[0], seed = 1, bow = 0.06, wave = 0.03, veins = 11, stem = 0.09, point = 1.6, torn = 0 } = {},
) {
  const r = random(seed),
    p1 = r() * 6,
    p2 = r() * 6,
    lean = (t) => sin(t * PI) * bow * long;
  const f = (t) =>
    t < stem
      ? 0
      : (wide / 2) *
        sin(PI * ((t - stem) / (1 - stem)) ** 0.78) ** 0.86 *
        (1 - ((t - stem) / (1 - stem)) ** 5 * 0.4) ** point;
  const f1 = (t) => f(t) * (1 + wave * sin(t * 31 + p1) + wave * sin(t * 13 + p2)),
    f2 = (t) => f(t) * (1 + wave * sin(t * 27 + p2) - wave * sin(t * 17 + p1));
  c.lineWidth = Math.max(1.6, wide * 0.05);
  c.strokeStyle = ink[1];
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(stem * long, lean(stem));
  c.stroke();
  for (const [g, sign, a, b] of [
    [f1, -1, ink[1], ink[0]],
    [f2, 1, ink[0], ink[0]],
  ]) {
    c.beginPath();
    c.moveTo(stem * long, lean(stem));
    side(c, long, g, lean, sign, stem);
    side(c, long, () => 0, lean, 1, 1, stem);
    c.closePath();
    c.fillStyle = wash(c, 0, sign * wide * 0.5, long * 0.2, 0, a, b);
    c.fill();
    // veins, lighter, each a bent line towards the tip
    c.strokeStyle = ink[2];
    c.globalAlpha = 0.42;
    c.lineWidth = Math.max(0.7, wide * 0.016);
    c.beginPath();
    for (let i = 1; i < veins; i++) {
      const t = mix(stem, 0.94, i / veins),
        u = Math.min(0.995, t + 0.1 + 0.05 * (1 - t)),
        w = g(u) * 0.93;
      c.moveTo(t * long, lean(t));
      c.quadraticCurveTo(mix(t, u, 0.55) * long, lean(t) + sign * w * 0.72, u * long, lean(u) + sign * w);
    }
    c.stroke();
    c.globalAlpha = 1;
  }
  c.strokeStyle = ink[2];
  c.lineWidth = Math.max(1.1, wide * 0.035);
  c.beginPath();
  c.moveTo(stem * long, lean(stem));
  side(c, long, () => 0, lean, 1, stem, 0.985);
  c.stroke();
  if (torn) {
    // a banana leaf is torn by the first storm
    c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < torn; i++) {
      const t = mix(0.22, 0.9, (i + r() * 0.7) / torn),
        s = r() < 0.5 ? -1 : 1,
        u = t + 0.05,
        w = f(u) * 1.2;
      c.beginPath();
      c.moveTo((t + 0.015) * long, lean(t) + s * f(t) * mix(0.12, 0.5, r()));
      c.lineTo(u * long, lean(u) + s * w);
      c.lineTo((u + 0.012 + r() * 0.022) * long, lean(u) + s * w);
      c.fill();
    }
    c.globalCompositeOperation = 'source-over';
  }
}

// The leaf of the taro: a heart as large as an umbrella. 0, 0 is where the stem holds it, and the tip points along x
export function heart(c, R, { ink = GREENS[1], vein = '#cdeea0', seed = 3, dew = 0 } = {}) {
  const r = random(seed);
  const at = (a) => {
    // the outline round the stem: a tip in front, two round lobes behind with a cleft
    const k = Math.abs(a) / PI,
      tip = 1.02 * Math.exp(-((k / 0.2) ** 2)) + 0.86,
      lobe = 1 - 0.62 * Math.exp(-(((1 - k) / 0.075) ** 1.6)),
      w = 1 + 0.012 * sin(a * 11 + seed) + 0.012 * sin(a * 19);
    return R * 0.62 * tip * lobe * w * (0.94 + 0.1 * sin(k * PI));
  };
  const outline = (k = 1) => {
    c.beginPath();
    for (let i = 0; i <= 90; i++) {
      const a = -PI + (i / 90) * TAU,
        q = at(a) * k;
      c.lineTo(cos(a) * q, sin(a) * q);
    }
    c.closePath();
  };
  outline();
  c.fillStyle = wash(c, -R * 0.6, -R * 0.7, R * 0.9, R * 0.6, ink[1], ink[0], ink[0]);
  c.fill();
  c.save();
  outline();
  c.clip();
  // the fields between the veins stand up a little, each lighter on its upper side
  const ribs = [0, 0.42, 0.86, 1.36, 1.92, 2.56];
  for (const s of [-1, 1])
    for (let i = 0; i < ribs.length; i++) {
      const a = s * ribs[i],
        b = s * (ribs[i + 1] ?? 3.05),
        m = (a + b) / 2;
      c.beginPath();
      c.moveTo(cos(m) * R * 0.08, sin(m) * R * 0.08);
      c.quadraticCurveTo(
        cos(a + 0.05 * s) * R * 0.6,
        sin(a + 0.05 * s) * R * 0.6,
        cos(a + 0.03 * s) * at(a) * 0.95,
        sin(a + 0.03 * s) * at(a) * 0.95,
      );
      c.quadraticCurveTo(
        cos(m) * at(m),
        sin(m) * at(m),
        cos(b - 0.03 * s) * at(b) * 0.95,
        sin(b - 0.03 * s) * at(b) * 0.95,
      );
      c.quadraticCurveTo(
        cos(b - 0.05 * s) * R * 0.6,
        sin(b - 0.05 * s) * R * 0.6,
        cos(m) * R * 0.08,
        sin(m) * R * 0.08,
      );
      c.fillStyle = ink[1];
      c.globalAlpha = 0.34 + 0.2 * r();
      c.fill();
    }
  c.globalAlpha = 1;
  c.strokeStyle = vein;
  for (const s of [-1, 1])
    for (let i = 0; i < ribs.length; i++) {
      const a = s * ribs[i];
      if (s < 0 && !i) continue;
      c.globalAlpha = 0.85;
      c.lineWidth = R * (i ? 0.014 : 0.022);
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(
        cos(a * 1.05) * at(a) * 0.5,
        sin(a * 1.05) * at(a) * 0.5,
        cos(a) * at(a) * 0.97,
        sin(a) * at(a) * 0.97,
      );
      c.stroke();
      // small ones off each side
      c.globalAlpha = 0.4;
      c.lineWidth = R * 0.006;
      c.beginPath();
      for (let k = 2; k < 8; k++) {
        const q = (at(a) * k) / 8.4;
        for (const w of [-1, 1]) {
          c.moveTo(cos(a) * q, sin(a) * q);
          c.quadraticCurveTo(
            cos(a + 0.08 * w) * q * 1.12,
            sin(a + 0.08 * w) * q * 1.12,
            cos(a + 0.19 * w) * q * 1.22,
            sin(a + 0.19 * w) * q * 1.22,
          );
        }
      }
      c.stroke();
    }
  c.globalAlpha = 1;
  c.restore();
  c.strokeStyle = ink[2];
  c.globalAlpha = 0.5;
  c.lineWidth = R * 0.008;
  outline(0.995);
  c.stroke();
  c.globalAlpha = 1;
  for (let i = 0; i < dew; i++) {
    const a = r() * TAU,
      q = at(a) * mix(0.2, 0.85, r());
    drop(c, cos(a) * q, sin(a) * q, R * mix(0.012, 0.04, r() ** 2));
  }
}

export function drop(c, x, y, r) {
  oval(c, x, y, r, r * 0.94, '#8fd6c6aa');
  oval(c, x, y + r * 0.35, r * 0.7, r * 0.5, '#d9ffe9aa');
  oval(c, x - r * 0.35, y - r * 0.38, r * 0.3, r * 0.24, '#ffffff', -0.6);
}

export function fern(c, long, { ink = GREENS[0], pairs = 17, seed = 5, curl = 0.5 } = {}) {
  const r = random(seed);
  const at = (t) => [long * t * (1 - 0.16 * curl * t), curl * long * 0.34 * t * t],
    turn = (t) => Math.atan2(curl * 0.68 * t, 1 - 0.32 * curl * t);
  c.strokeStyle = ink[2];
  c.lineWidth = long * 0.014;
  c.beginPath();
  for (let i = 0; i <= 20; i++) c.lineTo(...at(i / 20));
  c.stroke();
  for (let i = 0; i < pairs; i++) {
    const t = mix(0.12, 0.985, i / (pairs - 1)),
      [x, y] = at(t),
      size = long * 0.29 * sin(PI * mix(0.2, 0.985, t ** 0.85)) ** 0.8;
    for (const s of [-1, 1]) {
      c.save();
      c.translate(x, y);
      c.rotate(turn(t) + s * mix(1.18, 0.55, t) + (r() - 0.5) * 0.1);
      const w = long * 0.034 * mix(1, 0.6, t);
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(size * 0.2, -w * 1.3, size * 0.7, -w * 0.8, size, w * 0.4);
      c.bezierCurveTo(size * 0.66, w * 0.6, size * 0.2, w * 1.1, 0, 0);
      c.fillStyle = s < 0 ? ink[1] : ink[0];
      c.fill();
      c.strokeStyle = ink[2];
      c.globalAlpha = 0.5;
      c.lineWidth = long * 0.004;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(size * 0.9, 0);
      c.stroke();
      c.globalAlpha = 1;
      c.restore();
    }
  }
}

// a twig with a leaf at every knot
export function sprig(
  c,
  long,
  { ink = GREENS[2], many = 7, seed = 9, size = 0.42, round = 0.42, berries = 0 } = {},
) {
  const r = random(seed),
    bow = (t) => -sin(t * 2.2) * long * 0.12;
  c.strokeStyle = '#7a5a3c';
  c.lineWidth = long * 0.018;
  c.beginPath();
  for (let i = 0; i <= 12; i++) c.lineTo((i / 12) * long * 0.8, bow(i / 12));
  c.stroke();
  for (let i = 0; i < many; i++) {
    const t = (i + 1) / many;
    c.save();
    c.translate(t * long * 0.8, bow(t));
    c.rotate(i === many - 1 ? -0.1 : (i % 2 ? 1 : -1) * mix(1.1, 0.62, t) + (r() - 0.5) * 0.3);
    const k = long * size * mix(0.75, 1, sin(t * PI)) * mix(0.85, 1.1, r());
    blade(c, k, k * round, { ink, seed: seed + i, veins: 7, bow: 0.05 * (i % 2 ? 1 : -1) });
    c.restore();
  }
  for (let i = 0; i < berries; i++) {
    const t = mix(0.3, 0.95, r());
    oval(c, t * long * 0.8 + (r() - 0.5) * 9, bow(t) + 6 + r() * 9, long * 0.018, long * 0.018, '#d9465f');
  }
}

// leaves of the bamboo, hanging in a fan
export function bamboo(c, long, { ink = GREENS[3], seed = 4 } = {}) {
  const r = random(seed);
  c.strokeStyle = '#8a9a4c';
  c.lineWidth = long * 0.014;
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(long * 0.3, -long * 0.05, long * 0.55, long * 0.1);
  c.stroke();
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    c.save();
    c.translate(long * mix(0.12, 0.55, t), long * (0.1 * t * t - 0.03 * sin(t * 3)));
    c.rotate(mix(1.5, 0.15, t) + (r() - 0.5) * 0.5);
    const k = long * mix(0.32, 0.48, r());
    blade(c, k, k * 0.13, { ink, seed: seed + i, veins: 4, bow: 0.08, point: 2.4 });
    c.restore();
  }
}

// Blades of grass that stand up from 0, 0
export function grass(c, high, { ink = GREENS[2], many = 11, seed = 6, spread = 0.5, ears = 0 } = {}) {
  const r = random(seed);
  for (let i = 0; i < many; i++) {
    const a = ((i + 0.5) / many - 0.5) * 2,
      h = high * mix(0.55, 1, r()) * (1 - 0.28 * a * a),
      x = a * high * spread * mix(0.7, 1.1, r()),
      w = high * mix(0.018, 0.034, r()),
      foot = a * high * 0.09,
      over = r() < 0.4 ? h * 0.16 : 0; // some hang over
    c.beginPath();
    c.moveTo(foot - w, 0);
    c.bezierCurveTo(
      foot - w * 0.6,
      -h * 0.5,
      foot + x * 0.45,
      -h * 0.95,
      foot + x + Math.sign(a) * over,
      -h + over,
    );
    c.bezierCurveTo(foot + x * 0.5 + w * 0.5, -h * 0.86, foot + w * 1.1, -h * 0.45, foot + w, 0);
    c.fillStyle = wash(c, 0, 0, 0, -h, ink[0], i % 3 ? ink[1] : ink[2]);
    c.fill();
    if (i < ears) {
      // an ear of rice, heavy
      const [ex, ey] = [foot + x + Math.sign(a) * over, -h + over];
      for (let k = 0; k < 9; k++)
        oval(
          c,
          ex + Math.sign(a || 1) * k * high * 0.016 + (k % 2 ? 3 : -2),
          ey + k * k * high * 0.0034,
          high * 0.017,
          high * 0.009,
          '#e6d27a',
          1.1 * Math.sign(a || 1),
        );
    }
  }
}

export function palm(c, high, { ink = GREENS[0], seed = 2, fronds = 13, lean = 0.12, trunk = 0.62 } = {}) {
  const r = random(seed),
    top = [lean * high, -high * trunk];
  c.strokeStyle = wash(c, 0, 0, 0, -high * trunk, '#4b4a52', '#8a7a68');
  c.lineWidth = high * 0.026;
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(lean * high * 0.1, -high * trunk * 0.6, ...top);
  c.stroke();
  for (let i = 0; i < fronds; i++) {
    const a = -PI * 0.5 + ((i + 0.5) / fronds - 0.5) * 4.4 + (r() - 0.5) * 0.2,
      long = high * mix(0.3, 0.42, r()),
      down = 0.32 + 0.25 * r();
    const at = (t) => [top[0] + cos(a) * long * t, top[1] + sin(a) * long * t + down * long * t * t];
    c.strokeStyle = i % 3 ? ink[1] : ink[0];
    c.lineWidth = high * 0.0105;
    c.beginPath();
    for (let k = 0; k <= 8; k++) c.lineTo(...at(k / 8));
    c.stroke();
    c.lineWidth = high * 0.0068;
    c.beginPath();
    for (let k = 1; k < 15; k++) {
      const t = k / 15,
        [x, y] = at(t),
        w = long * 0.27 * sin(PI * t ** 0.7) ** 0.7;
      for (const s of [-1, 1]) {
        const b = a + s * 0.75;
        c.moveTo(x, y);
        c.quadraticCurveTo(
          x + cos(b) * w * 0.6,
          y + sin(b) * w * 0.6,
          x + cos(b) * w * 0.9,
          y + sin(b) * w * 0.9 + w * 0.4,
        );
      }
    }
    c.stroke();
  }
}

// The head of a tree seen from across a valley: hundreds of dabs that hang like leaves, dark in the hollows between the
// lumps, the later the lighter and the higher
export function crown(c, x, y, R, r, ink, flat = 0.8) {
  const lumps = Array.from({ length: 8 }, (_, i) => {
    const a = -PI / 2 + (i / 8) * TAU + r() * 0.6,
      q = i ? mix(0.45, 0.62, r()) : 0;
    return [x + cos(a) * R * q, y + sin(a) * R * q * flat, R * mix(0.36, 0.56, r())];
  }).sort((a, b) => a[1] - b[1]);
  // where a dab is hardly larger than a dot, fewer and larger ones look the same
  const coarse = c.getTransform().a < 1.3,
    many = coarse ? [18, 13, 7] : [30, 22, 9],
    dab = max(1.3, R * 0.062) * (coarse ? 1.26 : 1);
  for (const [a, b, q] of lumps) {
    c.fillStyle = '#17394a';
    c.globalAlpha = 1;
    c.beginPath();
    c.ellipse(a, b + q * 0.1, q * 1.03, q * 0.95, 0, 0, TAU);
    c.fill();
    for (let pass = 0; pass < 3; pass++) {
      c.fillStyle = ink[pass];
      c.globalAlpha = [1, 0.92, 0.8][pass];
      c.beginPath();
      for (let i = 0; i < many[pass]; i++) {
        const w = r() * TAU,
          e = Math.sqrt(r()) * [1.08, 0.86, 0.6][pass],
          px = a + cos(w) * q * e,
          py = b + sin(w) * q * 0.9 * e - q * [0.08, 0.26, 0.44][pass],
          s = dab * mix(0.65, 1.3, r()),
          t = 0.5 * Math.sign(px - a) + (r() - 0.5) * 1.1;
        c.moveTo(px + cos(t) * s, py + sin(t) * s);
        c.ellipse(px, py, s, s * 0.46, t, 0, TAU);
      }
      c.fill();
    }
  }
  c.globalAlpha = 1;
}

export const inks = (i) => (i === 'plum' ? PLUM : GREENS[i % GREENS.length]);
