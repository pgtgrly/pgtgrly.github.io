/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Trunks, moss and a spider's web with dew on it
import { random, sin, cos, TAU, mix, wash, oval } from '../paintbox.js';
import { blade, inks } from './leaves.js';

export function trunk(c, w, h, seed) {
  const r = random(seed),
    edge = (y, s) => w * (0.5 + s * (0.24 + 0.03 * sin(y * 0.021 + s) + 0.012 * sin(y * 0.09 + s * 2)));
  c.beginPath();
  for (let y = 0; y <= h; y += 8) c.lineTo(edge(y, -1), y);
  for (let y = h; y >= 0; y -= 8) c.lineTo(edge(y, 1), y);
  c.closePath();
  c.fillStyle = wash(c, w * 0.22, 0, w * 0.78, 0, '#6e5a52', '#8a705c', '#54404c');
  c.fill();
  c.save();
  c.clip();
  // bark in long scales
  for (let i = 0; i < 210; i++) {
    const x = w * mix(0.24, 0.76, r()),
      y = h * r(),
      long = mix(14, 52, r());
    c.strokeStyle = ['#4a3642', '#a88a6c', '#5d6b48'][i % 3];
    c.globalAlpha = 0.55;
    c.lineWidth = mix(0.8, 2.6, r());
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + (r() - 0.5) * 7, y + long / 2, x + (r() - 0.5) * 4, y + long);
    c.stroke();
  }
  // lichen
  for (let i = 0; i < 26; i++) {
    c.globalAlpha = 0.5;
    const x = w * mix(0.26, 0.74, r()),
      y = h * r();
    for (let k = 0; k < 7; k++)
      oval(
        c,
        x + (r() - 0.5) * 16,
        y + (r() - 0.5) * 20,
        1 + r() * 3.4,
        1 + r() * 2.6,
        r() < 0.6 ? '#8fb48a' : '#c9d79a',
      );
  }
  c.restore();
  c.globalAlpha = 1;
  // a climber with leaves
  const at = (t) => [w * (0.5 + 0.23 * sin(t * 9 + seed)), h * t];
  c.strokeStyle = '#6d7a3e';
  c.lineWidth = 3;
  c.beginPath();
  for (let i = 0; i <= 60; i++) c.lineTo(...at(i / 60));
  c.stroke();
  for (let i = 0; i < 17; i++) {
    const [x, y] = at((i + 0.5) / 17);
    c.save();
    c.translate(x, y);
    c.rotate((i % 2 ? 0.3 : 2.7) + (r() - 0.5) * 0.7);
    blade(c, mix(24, 38, r()), mix(15, 22, r()), { ink: inks(i % 4), seed: i, veins: 5 });
    c.restore();
  }
}

export function moss(c, w, h, seed) {
  const r = random(seed);
  c.beginPath();
  for (let x = 0; x <= w; x += 6) {
    const u = (x / w) * 2 - 1;
    c.lineTo(x, h * (0.92 - 0.62 * Math.sqrt(Math.max(0, 1 - u * u)) + 0.02 * sin(x * 0.12)));
  }
  c.lineTo(w, h);
  c.lineTo(0, h);
  c.fillStyle = wash(c, 0, h * 0.2, 0, h, '#5c7a3a', '#3b4a3c', '#33283c');
  c.fill();
  for (let i = 0; i < 700; i++) {
    const x = w * r(),
      u = (x / w) * 2 - 1,
      top = h * (0.92 - 0.62 * Math.sqrt(Math.max(0, 1 - u * u))),
      y = mix(top, h * 0.98, r() ** 1.6);
    c.strokeStyle = inks(i % 3)[1 + (i % 2)];
    c.globalAlpha = 0.75;
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + (r() - 0.5) * 5, y - mix(3, 9, r()));
    c.stroke();
  }
  c.globalAlpha = 1;
}

// each thread hangs a little, and carries a row of drops
export function web(c, R, seed) {
  const r = random(seed),
    n = 13,
    spokes = Array.from({ length: n }, (_, i) => [(i / n) * TAU + (r() - 0.5) * 0.24, R * mix(0.78, 1, r())]);
  c.strokeStyle = '#cfe2ff';
  c.lineWidth = 0.6;
  c.globalAlpha = 0.55;
  c.beginPath();
  for (const [a, q] of spokes) {
    c.moveTo(0, 0);
    c.lineTo(cos(a) * q, sin(a) * q);
  }
  c.stroke();
  for (let k = 1; k < 9; k++)
    for (let i = 0; i < n; i++) {
      const [a, p] = spokes[i],
        [b, q] = spokes[(i + 1) % n],
        u = (k + i / n) / 9.4,
        from = [cos(a) * p * u, sin(a) * p * u],
        to = [cos(b) * q * u, sin(b) * q * u],
        mid = [((from[0] + to[0]) / 2) * 0.9, ((from[1] + to[1]) / 2) * 0.9 + 1.4];
      c.globalAlpha = 0.5;
      c.beginPath();
      c.moveTo(...from);
      c.quadraticCurveTo(...mid, ...to);
      c.stroke();
      c.globalAlpha = 1;
      const many = 1 + Math.round(u * 4);
      for (let j = 0; j < many; j++) {
        const t = (j + 0.5) / many,
          x = (1 - t) ** 2 * from[0] + 2 * t * (1 - t) * mid[0] + t * t * to[0],
          y = (1 - t) ** 2 * from[1] + 2 * t * (1 - t) * mid[1] + t * t * to[1];
        if (r() < 0.82) oval(c, x, y, mix(0.8, 1.7, r()), mix(0.8, 1.7, r()), '#eafcff');
      }
    }
}

// bark as wide as a window, dark enough to write on. It goes on above and below
export function bark(c, w, h, seed) {
  const r = random(seed),
    soft = (x) => Math.min(1, Math.min(x, w - x) / (w * 0.05));
  c.fillStyle = wash(c, 0, 0, w, 0, 'rgba(60,42,60,0)', '#5a4452', '#6b5358', '#5c4650', 'rgba(56,40,60,0)');
  c.beginPath();
  for (let x = 0; x <= w; x += 7) c.lineTo(x, 6 + 7 * sin(x * 0.05) + 4 * sin(x * 0.17));
  for (let x = w; x >= 0; x -= 7) c.lineTo(x, h - 6 + 7 * sin(x * 0.043) + 4 * sin(x * 0.19));
  c.fill();
  for (let i = 0; i < 330; i++) {
    const x = w * r(),
      y = mix(4, h - 60, r()),
      long = mix(24, 88, r());
    c.strokeStyle = ['#38293c', '#86685c', '#46364a', '#5f6748'][i % 4];
    c.globalAlpha = 0.5 * soft(x);
    c.lineWidth = mix(1, 4.6, r() ** 2);
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(
      x + (r() - 0.5) * 12,
      y + long * 0.3,
      x + (r() - 0.5) * 12,
      y + long * 0.7,
      x + (r() - 0.5) * 6,
      Math.min(h - 4, y + long),
    );
    c.stroke();
  }
  // knots, lichen, and moss in the furrows
  for (const [x, y, k] of [
    [0.2, 0.34, 1],
    [0.79, 0.66, 0.8],
  ])
    // prettier-ignore
    for (let i = 5; i > 0; i--) {
      c.globalAlpha = 0.6;
      c.strokeStyle = i % 2 ? '#38293c' : '#86685c';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(w * x, h * y, i * 4 * k, i * 7.4 * k, 0.1, 0, TAU);
      c.stroke();
    }
  for (let i = 0; i < 40; i++) {
    const x = w * mix(0.05, 0.95, r()),
      y = h * mix(0.08, 0.92, r()),
      ink = r() < 0.6 ? '#7ea386' : '#b9c78a';
    c.globalAlpha = 0.45;
    for (let k = 0; k < 9; k++)
      oval(c, x + (r() - 0.5) * 22, y + (r() - 0.5) * 16, 1 + r() * 3.6, 0.8 + r() * 2.6, ink);
  }
  c.globalAlpha = 1;
}
