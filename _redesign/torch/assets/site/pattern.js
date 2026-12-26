/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every painter in the tomb knew by heart: borders, the ring round a name, columns of words, stars on the ceiling, sand on the floor.
import { Wall, PAINT } from './wall.js';
import { SIGNS, WORDS } from './signs.js';

export const dice = (seed) => {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
};
const LINE = 0.006; // the thinnest cut

/* the dark band a wall stands on, and three lines over it. y: how high it comes */
export function dado(w, high = 0.34, x0 = 0, x1 = w.w) {
  const c = w.dye;
  c.fillStyle = PAINT.black;
  c.fillRect(x0, 0, x1 - x0, high);
  for (const [y, h, k] of [
    [0, 0.035, PAINT.yellow],
    [0.045, 0.05, PAINT.red],
    [0.105, 0.02, PAINT.white],
  ]) {
    c.fillStyle = k;
    c.fillRect(x0, high + y, x1 - x0, h);
  }
  w.cut.fillStyle = '#00f';
  for (const y of [-0.005, 0.035, 0.098, 0.128]) w.cut.fillRect(x0, high + y, x1 - x0, LINE);
}
/* the red lines somebody snapped on the wall with a string, to get the squares right, and never washed off */
export function squares(w, x0, y0, x1, y1, step = 0.215, strength = 0.5) {
  const r = dice(77);
  const c = w.dye;
  c.save();
  c.fillStyle = PAINT.red;
  c.globalAlpha = strength;
  for (let x = x0; x < x1; x += step) c.fillRect(x + (r() - 0.5) * 0.004, y0, 0.005, y1 - y0);
  for (let y = y0; y < y1; y += step) c.fillRect(x0, y, x1 - x0, 0.005);
  c.restore();
}
/* columns of plain words between blue lines, from the top down */
export function columns(w, x0, x1, y0, y1, q = 0.17, from = 0) {
  const words = Object.values(WORDS);
  const step = q * 1.44;
  let k = from;
  for (let x = x0, i = 0; x + step <= x1 + 0.001; x += step, i++) {
    w.both((d, on) => {
      d.fillStyle = on === 'dye' ? PAINT.blue : '#00f';
      d.fillRect(x - step * 0.14, y0, 0.008, y1 - y0);
    });
    for (let y = y1 - q * 1.1; y > y0;) {
      const n = (k * 5 + i * 3) % words.length;
      const word = words[n];
      w.word = n + 1;
      k++;
      if (y - q * word.length < y0 - q * 0.6) break;
      for (const st of word) {
        w.stack(st, x, y, q);
        y -= q * 1.13;
      }
    }
  }
}
export const wide = (sign, h) => (SIGNS[sign].w * h) / 100;

/* a border of coloured blocks, each between two thin lines */
export function blocks(w, x0, x1, y, h) {
  const tone = [PAINT.blue, PAINT.yellow, PAINT.green, PAINT.red];
  const c = w.dye;
  c.fillStyle = PAINT.white;
  c.fillRect(x0, y, x1 - x0, h);
  let i = 0;
  for (let x = x0; x < x1; x += h * 1.55) {
    c.fillStyle = PAINT.black;
    c.fillRect(x, y, h * 0.08, h);
    c.fillRect(x + h * 0.2, y, h * 0.08, h);
    c.fillStyle = tone[i++ % 4];
    c.fillRect(x + h * 0.36, y + h * 0.05, h * 1.05, h * 0.9);
  }
  w.cut.fillStyle = '#00f';
  for (const a of [y - h * 0.06, y + h]) w.cut.fillRect(x0, a, x1 - x0, 0.006);
}
/* the row of tied reeds that ends a wall at the top */
export function reeds(w, x0, x1, y, h) {
  const n = Math.round((x1 - x0) / (h * 0.5));
  const q = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const m = x0 + (i + 0.5) * q;
    const c = w.dye;
    const body = (f) => {
      f.beginPath();
      f.moveTo(m - q * 0.3, y);
      f.bezierCurveTo(m - q * 0.42, y + h * 0.2, m - q * 0.3, y + h * 0.42, m - q * 0.13, y + h * 0.5);
      f.bezierCurveTo(m - q * 0.2, y + h * 0.7, m - q * 0.34, y + h * 0.86, m - q * 0.4, y + h);
      f.lineTo(m + q * 0.4, y + h);
      f.bezierCurveTo(m + q * 0.34, y + h * 0.86, m + q * 0.2, y + h * 0.7, m + q * 0.13, y + h * 0.5);
      f.bezierCurveTo(m + q * 0.3, y + h * 0.42, m + q * 0.42, y + h * 0.2, m + q * 0.3, y);
      f.fill();
    };
    c.fillStyle = [PAINT.green, PAINT.blue, PAINT.red][i % 3];
    body(c);
    w.cut.fillStyle = '#0f0';
    body(w.cut);
    c.fillStyle = PAINT.yellow;
    c.fillRect(m - q * 0.17, y + h * 0.46, q * 0.34, h * 0.08);
    c.beginPath();
    c.arc(m, y + h * 0.2, q * 0.14, 0, 7);
    c.fill();
    c.fillStyle = PAINT.red;
    c.beginPath();
    c.arc(m, y + h * 0.2, q * 0.07, 0, 7);
    c.fill();
  }
}
/* the ring of rope that goes round a name, with its knot at the end */
export function ring(w, x, y, long, h, squares) {
  const t = h * 0.055;
  const line = (c, r, lw) => {
    c.lineWidth = lw;
    c.beginPath();
    c.roundRect(x + t + r, y + t + r, long - 2 * t - 2 * r, h - 2 * t - 2 * r, (h - 2 * t - 2 * r) / 2);
    c.stroke();
  };
  w.both((c, on) => {
    c.strokeStyle = on === 'dye' ? PAINT.yellow : '#0f0';
    c.fillStyle = c.strokeStyle;
    line(c, 0, t * 2);
    c.fillRect(x + long - t * 0.4, y + h * 0.06, t * 2, h * 0.88);
    if (on === 'dye') {
      c.strokeStyle = PAINT.red;
      line(c, 0, t * 0.35);
    }
  });
  const q = h * 0.62;
  const step = (long - h * 0.42) / squares.length;
  w.squares(squares, x + h * 0.19 + (step - q) / 2, y + (h - q) / 2, q, step);
}

/* the night, as they painted it. deep: how blue it still is */
export function stars(scale, long, wide) {
  const w = new Wall(long, wide, scale);
  const c = w.dye;
  c.fillStyle = '#1b3358';
  c.fillRect(0, 0, w.w, w.h);
  c.fillStyle = PAINT.yellow;
  for (let j = 0, y = 0.1; y < w.h; y += 0.19, j++)
    for (let x = 0.1 + (j % 2) * 0.12; x < w.w; x += 0.24) {
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 + 0.1;
        const r = i % 2 ? 0.014 : 0.07;
        c.lineTo(x + Math.sin(a) * r, y + Math.cos(a) * r);
      }
      c.fill();
      c.fillStyle = PAINT.red;
      c.fillRect(x - 0.008, y - 0.008, 0.016, 0.016);
      c.fillStyle = PAINT.yellow;
    }
  return w;
}
export const STARS = { seed: 12, kept: 1, soot: 0 };
/* flat stones under blown sand. walked: lines of boot prints, [how far across, where the first one is, how long a step], all going the way x goes */
export const BOOT =
  'M-4,1.500C-1,0.500 3,0.800 4,3C4.800,6 4,9 1,10C-2,10.800 -5,10 -6,7.500C-6.800,5 -6,2.500 -4,1.500ZM7,3C13,-0.500 22,-2 28.500,0.500C33,3.500 32.500,8.500 28.500,11C22,13.500 13,11.500 7,9.500Z';
export function sand(scale, long, wide, walked = []) {
  const w = new Wall(long, wide, scale);
  w.cut.fillStyle = '#00f';
  for (let x = 0.4; x < w.w; x += 1.15) w.cut.fillRect(x, 0, 0.012, w.h);
  for (const y of [0.9, 1.95, 2.8, 4.1, 5.2]) w.cut.fillRect(0, y, w.w, 0.012);
  const r = dice(9);
  const boot = new Path2D(BOOT);
  for (const [y, at, step] of walked)
    for (let i = 0, x = at; x < w.w - 0.3; i++, x += step * (0.94 + r() * 0.12)) {
      w.cut.save();
      w.cut.translate(x, w.h - y - (i % 2 ? 0.09 : -0.09) + (r() - 0.5) * 0.05);
      w.cut.rotate((i % 2 ? -0.13 : 0.13) + (r() - 0.5) * 0.12);
      w.cut.scale(0.0085, i % 2 ? 0.0085 : -0.0085);
      w.cut.fillStyle = '#0f0';
      w.cut.fill(boot);
      w.cut.restore();
    }
  return w;
}
export const SAND = { seed: 23, sand: 1, soot: 0 };
export const PLAIN = { seed: 5, kept: 0.6 };
export const plain = (scale, w, h) => new Wall(w, h, scale);
