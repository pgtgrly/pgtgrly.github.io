/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How dark everything on the page is, painted first, then shaded in with a pencil.
import { clamp } from './kit/shape.js';
import { RED, BLUE, GOLD, GREEN, ORANGE, SKY } from './pen.js';

const { max, hypot } = Math;

export function shading({ tall, art, z, PX, E, letters, top, mid, base }) {
  // paint how dark everything is, then let the pencil shade it
  const K = tall ? 34 : 26,
    B = [PX[0], base - 1.4, PX[1], top + 1.2],
    cv = document.createElement('canvas');
  cv.width = (B[2] - B[0]) * K;
  cv.height = (B[3] - B[1]) * K;
  const x = cv.getContext('2d', { willReadFrequently: true }),
    sx = (a) => (a - B[0]) * K,
    sy = (b) => (B[3] - b) * K,
    trace = (ps, dx = 0, dy = 0) => {
      x.beginPath();
      for (const p of ps) {
        p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](sx(a + dx), sy(b + dy)));
        x.closePath();
      }
    };
  x.fillStyle = '#000';
  x.fillRect(0, 0, cv.width, cv.height); // r: shade of the sides, g: shade of the faces, b: which letter
  for (const l of letters) {
    const n = 26;
    for (let i = n; i > 0; i--) {
      const k = i / n;
      trace(l.p, E[0] * k, E[1] * k);
      x.fillStyle = `rgb(${i === n ? 0 : 0},0,0)`;
    } // sides, one edge at a time so each has its own light
    for (const p of l.p)
      p.forEach((a, i) => {
        const b = p[(i + 1) % p.length],
          nx = b[1] - a[1],
          ny = a[0] - b[0],
          m = hypot(nx, ny);
        if (nx * E[0] + ny * E[1] <= 0) return;
        const lit = clamp(0.98 - 0.42 * max(0, -ny / m) + 0.0 * nx);
        x.fillStyle = `rgb(${Math.round(255 * lit)},0,${20 + l.i * 20})`;
        x.beginPath();
        x.moveTo(sx(a[0]), sy(a[1]));
        x.lineTo(sx(b[0]), sy(b[1]));
        x.lineTo(sx(b[0] + E[0]), sy(b[1] + E[1]));
        x.lineTo(sx(a[0] + E[0]), sy(a[1] + E[1]));
        x.fill();
      });
  }
  for (const l of letters) {
    trace(l.p);
    const g = x.createLinearGradient(0, sy(l.y + l.h), 0, sy(l.y));
    g.addColorStop(0, `rgb(0,10,${20 + l.i * 20})`);
    g.addColorStop(1, `rgb(0,110,${20 + l.i * 20})`);
    x.fillStyle = g;
    x.fill('evenodd');
  }
  const px = x.getImageData(0, 0, cv.width, cv.height).data,
    look = (a, b, k) => {
      const i = Math.floor(sx(a)),
        j = Math.floor(sy(b));
      return i < 0 || j < 0 || i >= cv.width || j >= cv.height ? 0 : px[(j * cv.width + i) * 4 + k] / 255;
    },
    bnd = (l) => [l.x - 0.1, l.y - 0.7, l.x + l.w + 0.8, l.y + l.h + 0.1];
  const hue = [RED, BLUE, GOLD, GREEN, ORANGE, SKY, BLUE, RED, GREEN, GOLD];
  const a0 = art(z, 1); // first the thin construction lines, then the outlines, then the shade
  for (const [u, v] of tall
    ? [
        [top, 0.3],
        [2.9, 0.3],
        [mid, 0.3],
        [base, 0.5],
      ]
    : [
        [top, 0.6],
        [0.85, 0.6],
        [mid, 0.6],
        [base, 1],
      ])
    for (const k of [0, 0.06])
      a0.rule(PX[0] + 1.3 + v * k * 9, u + k * (v > 0.9 ? 0 : 1), PX[1] - 0.5 - k * 9, u + k * 0.6, {
        w: 0.028,
        press: 0.5,
        wob: 0.04,
      });
  for (const l of letters)
    for (const k of [0, l.w])
      if (l.i % 3 !== 1 || k)
        a0.rule(l.x + k, l.y - 0.5, l.x + k + 0.02, l.y + l.h + 0.55, { w: 0.024, press: 0.42 });
  return { look, bnd, hue };
}
