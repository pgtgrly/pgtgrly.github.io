/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The brush. Everything on the dolls is laid in three coats: a dark one, the colour, and a light stroke where the brush was
// turned. Gold comes last. Light falls from the upper left, also on a painted petal.
import { sin, cos, PI, TAU, hypot, random, mix } from './paintbox.js';

export const GOLD = '#f2b233', // lacquer.js knows this colour, and lets it shine like leaf
  CREAM = '#fff0d2';

export function oval(c, x, y, rx, ry, ink, a = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, a, 0, TAU);
  c.fillStyle = ink;
  c.fill();
}
export const down = (c, y0, y1, ...inks) => {
  const g = c.createLinearGradient(0, y0, 0, y1);
  inks.forEach((ink, i) => g.addColorStop(i / (inks.length - 1), ink));
  return g;
};
export const glow = (c, x, y, r, ...inks) => {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  inks.forEach((ink, i) => g.addColorStop(i / (inks.length - 1), ink));
  return g;
};
const at = (p, t) => {
  const u = 1 - t;
  return p.length === 6
    ? [u * u * p[0] + 2 * u * t * p[2] + t * t * p[4], u * u * p[1] + 2 * u * t * p[3] + t * t * p[5]]
    : [0, 1].map(
        (k) => u ** 3 * p[k] + 3 * u * u * t * p[2 + k] + 3 * u * t * t * p[4 + k] + t ** 3 * p[6 + k],
      );
};
// one stroke that starts thin, swells and ends thin. `p` is a curve: six or eight numbers. `full` is where it is widest
export function stroke(c, p, w, ink, { full = 0.4, from = 0, to = 0 } = {}) {
  const n = 14,
    left = [],
    right = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      [x, y] = at(p, t),
      [a, b] = at(p, Math.min(1, t + 0.02)),
      [d, e] = at(p, Math.max(0, t - 0.02));
    const l = hypot(a - d, b - e) || 1,
      k =
        t < full
          ? mix(from, 1, sin((t / full) * PI * 0.5))
          : mix(to, 1, cos(((t - full) / (1 - full)) * PI * 0.5));
    const q = (w * k) / 2;
    left.push([x - ((b - e) / l) * q, y + ((a - d) / l) * q]);
    right.unshift([x + ((b - e) / l) * q, y - ((a - d) / l) * q]);
  }
  c.beginPath();
  for (const [x, y] of [...left, ...right]) c.lineTo(x, y);
  c.closePath();
  c.fillStyle = ink;
  c.fill();
}
export function dots(c, n, where, r, ink) {
  c.fillStyle = ink;
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const [x, y, k = 1] = where(i, n);
    c.moveTo(x + r * k, y);
    c.arc(x, y, r * k, 0, TAU);
  }
  c.fill();
}
const turned = (c, x, y, a, k, f) => {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(k, k);
  f();
  c.restore();
};
export { turned as put };

// a broad petal, 1 long and as wide, with a dent at its tip
function petal(c, [dark, ink, light, pale], broad = 1, dent = 0.1) {
  const shape = (k, dy) => {
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-0.62 * broad * k, -0.25 + dy, -0.6 * broad * k, -1.02 * k, -0.14 * broad, -1.0 * k + dy);
    c.quadraticCurveTo(0, (-1 + dent) * k, 0.14 * broad, -1.0 * k + dy);
    c.bezierCurveTo(0.6 * broad * k, -1.02 * k, 0.62 * broad * k, -0.25 + dy, 0, 0);
  };
  shape(1.07, 0);
  c.fillStyle = dark;
  c.fill();
  shape(0.95, 0);
  const g = c.createLinearGradient(-0.35, -1, 0.3, 0);
  g.addColorStop(0, light);
  g.addColorStop(0.45, ink);
  g.addColorStop(1, dark);
  c.fillStyle = g;
  c.fill();
  // the turned brush
  stroke(c, [-0.3 * broad, -0.42, -0.42 * broad, -0.86, -0.06 * broad, -0.88], 0.13, pale, { full: 0.6 });
  stroke(c, [-0.02, -0.2, -0.13 * broad, -0.5, -0.06 * broad, -0.7], 0.035, pale, { full: 0.5 });
  stroke(c, [0.05, -0.2, 0.2 * broad, -0.46, 0.2 * broad, -0.68], 0.035, dark, { full: 0.5 });
}
// a flower seen from the front: two rings of petals and a heart of dots
export function bloom(c, x, y, r, a, inks, heart = [GOLD, '#7a2412'], n = 7) {
  turned(c, x, y, a, r, () => {
    for (let i = 0; i < n; i++) {
      petal(c, inks, (6.4 / n) * 0.98);
      c.rotate(TAU / n);
    }
    c.rotate(PI / n);
    for (let i = 0; i < n; i++) {
      c.save();
      c.scale(0.6, 0.6);
      petal(c, inks, (6.4 / n) * 0.8, 0.16);
      c.restore();
      c.rotate(TAU / n);
    }
    oval(c, 0, 0, 0.25, 0.25, heart[1]);
    dots(c, 9, (i) => [cos((i / 9) * TAU) * 0.185, sin((i / 9) * TAU) * 0.185], 0.036, heart[0]);
    oval(c, 0, 0, 0.115, 0.115, heart[0]);
  });
}
// round and full, as a peony: petals folded over one another from the side
export function peony(c, x, y, r, a, inks) {
  const [dark, ink, light, pale] = inks;
  turned(c, x, y, a, r, () => {
    for (let i = 0; i < 8; i++) {
      petal(c, inks, 1.02, 0.14);
      c.rotate(TAU / 8);
    }
    oval(c, 0, 0.02, 0.66, 0.62, dark);
    oval(c, 0, 0, 0.62, 0.58, glow(c, -0.16, -0.2, 0.86, light, ink, dark));
    for (const [k, w, dy] of [
      [0.56, 0.12, 0.05],
      [0.42, 0.11, 0.02],
      [0.28, 0.1, 0],
    ]) {
      // prettier-ignore
      stroke(c, [-k, -0.05 + dy, -k * 0.86, k * 0.98 + dy, 0, k * 0.8 + dy, k, -0.1 + dy].slice(0, 8), w, dark, { full: 0.5 });
      stroke(
        c,
        [-k, -0.1 + dy, -k * 0.86, k * 0.86 + dy, 0, k * 0.72 + dy, k * 0.98, -0.16 + dy],
        w * 0.62,
        pale,
        { full: 0.42 },
      );
    }
    oval(c, 0, -0.18, 0.2, 0.15, dark);
    dots(c, 5, (i) => [(i - 2) * 0.07, -0.2 + 0.03 * ((i % 2) - 0.5)], 0.03, GOLD);
  });
}
// 1 long, from its stem upwards
export function leaf(c, x, y, r, a, [dark, ink, light, pale], vein = pale) {
  turned(c, x, y, a, r, () => {
    const half = (s, col) => {
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(s * 0.44, -0.16, s * 0.42, -0.66, 0.06, -1);
      c.quadraticCurveTo(-0.02, -0.5, 0, 0);
      c.fillStyle = col;
      c.fill();
    };
    c.save();
    c.scale(1.08, 1.05);
    half(1, dark);
    half(-1, dark);
    c.restore();
    half(1, ink);
    half(-1, light);
    for (let i = 0; i < 4; i++) {
      const t = -0.2 - i * 0.18,
        w = 0.24 - i * 0.045;
      stroke(c, [0.01, t, w * 0.5, t - 0.06, w, t - 0.17], 0.03, vein, { full: 0.2 });
      stroke(c, [0.01, t, -w * 0.5, t - 0.06, -w, t - 0.17], 0.03, vein, { full: 0.2 });
    }
    stroke(c, [0, 0.06, -0.02, -0.5, 0.05, -0.93], 0.045, vein, { full: 0.2 });
  });
}
export function berry(c, x, y, r, [dark, ink, light, pale]) {
  oval(c, x, y, r * 1.12, r * 1.12, dark);
  oval(c, x, y, r, r, glow(c, x - r * 0.35, y - r * 0.4, r * 1.5, light, ink, dark));
  oval(c, x - r * 0.36, y - r * 0.4, r * 0.26, r * 0.18, pale, -0.7);
}
export function bud(c, x, y, r, a, inks, green) {
  turned(c, x, y, a, r, () => {
    for (const s of [-0.5, 0.5, 0]) {
      c.save();
      c.rotate(s);
      c.scale(0.86, 0.95);
      petal(c, inks, 0.7);
      c.restore();
    }
    for (const s of [-1, 1])
      stroke(c, [0, 0.06, s * 0.42, -0.06, s * 0.36, -0.52], 0.2, green[1], { full: 0.45 });
    stroke(c, [0, 0.1, 0.02, -0.2, 0, -0.42], 0.16, green[2], { full: 0.4 });
  });
}
// a stem that curls up at its end, with little leaves on its back
export function scroll(c, x, y, r, a, ink, turns = 1) {
  turned(c, x, y, a, r, () => {
    c.scale(turns, 1);
    stroke(c, [0, 0, 0.05, -0.6, 0.55, -0.98, 0.82, -0.62], 0.075, ink, { full: 0.35, to: 0.3 });
    stroke(c, [0.82, -0.62, 0.92, -0.32, 0.5, -0.3, 0.58, -0.56], 0.055, ink, {
      full: 0.1,
      from: 0.7,
      to: 1,
    });
    oval(c, 0.58, -0.56, 0.055, 0.055, ink);
    stroke(c, [0.1, -0.42, -0.2, -0.5, -0.16, -0.82], 0.12, ink, { full: 0.5 });
    stroke(c, [0.36, -0.78, 0.2, -0.98, 0.34, -1.16], 0.1, ink, { full: 0.5 });
  });
}
// a line right across, w px to both sides
export function band(c, w, y, thick, ink) {
  c.fillStyle = ink;
  c.fillRect(-w, y - thick / 2, 2 * w, thick);
}
export function beads(c, w, y, r, each, ink, pale) {
  const n = Math.round((2 * w) / each);
  dots(c, n, (i) => [-w + ((i + 0.5) / n) * 2 * w, y], r, ink);
  if (pale) dots(c, n, (i) => [-w + ((i + 0.5) / n) * 2 * w - r * 0.3, y - r * 0.3], r * 0.34, pale);
}
export function scallops(c, w, y, r, inks, way = 1) {
  const n = Math.round((2 * w) / (r * 2)),
    k = w / n;
  for (const [i, ink] of inks.entries()) {
    c.fillStyle = ink;
    c.beginPath();
    for (let j = 0; j < n; j++) {
      const x = -w + (2 * j + 1) * k,
        q = k * (1 - i * 0.28);
      c.moveTo(x + q, y);
      c.ellipse(x, y, q, q * 1.15, 0, 0, PI, way < 0);
    }
    c.fill();
  }
}
// twisted cord, w to both sides
export function cord(c, w, y, thick, dark, ink, pale) {
  band(c, w, y, thick * 1.25, dark);
  const n = Math.round((2 * w) / (thick * 0.95));
  for (let i = 0; i < n; i++) {
    const x = -w + ((i + 0.5) / n) * 2 * w;
    oval(c, x, y, thick * 0.66, thick * 0.36, ink, -0.7);
    oval(c, x - thick * 0.1, y - thick * 0.13, thick * 0.4, thick * 0.1, pale, -0.7);
  }
}
// brush marks that are only seen when the light runs over them
export function marks(c, w, y0, y1, ink, n, seed = 3) {
  const dice = random(seed);
  c.save();
  c.globalAlpha = 0.1;
  for (let i = 0; i < n; i++) {
    const x = (dice() * 2 - 1) * w,
      y = mix(y0, y1, dice()),
      l = 20 + 60 * dice();
    stroke(c, [x, y, x + l * 0.5, y + 3 * dice(), x + l, y], 1 + 2 * dice(), ink);
  }
  c.restore();
}
