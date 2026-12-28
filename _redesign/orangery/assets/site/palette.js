/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Glazes and brushwork for the plants, the ironwork and the painted ceramic pots.

import {
  TAU,
  cos,
  sin,
  hypot,
  place,
  oval,
  wash,
  bloom,
  brush,
  line,
  random,
  min,
  max,
  paper,
} from './paintbox.js';

export const cream = '#fff8de',
  paperWhite = '#fffff1',
  orange = '#f47915',
  saffron = '#faa922',
  peel = '#9d3e0a',
  ink = '#16392f',
  pine = '#0d392a',
  moss = '#365626',
  bark = '#5d361f',
  bottle = '#134537',
  shade = '#213121',
  night = '#182c29',
  rust = '#94401f';
export const spot = (c, x, y, r, p, edge, w) => oval(c, x, y, r, r, p, 0, edge, w);
// Each specimen is painted at the scale of its own bay. Keep the small
// shared leaves and petals in a separate stock. On rotation a sheet is
// re-used and resized only when its illustration comes back into view.
export const portrait = (s) => s.W < 555 || s.H * 9 >= s.W * 10 || (s.W < 780 && s.H * 10 >= s.W * 9);
const stock = [1, 1, 1, 1, 1, 1];
const lean = navigator.deviceMemory <= 2;
let bay = 5;
export function select(i) {
  bay = i;
}
export function fit(i, d) {
  const scale =
    d < 0.43
      ? 0.52
      : d < 0.56
        ? 0.67
        : d < 0.7
          ? 0.79
          : d < 0.806
            ? 0.867
            : d < 0.97
              ? 1.015
              : d < 1.08
                ? 1.13
                : 1.31;
  stock[i] = lean ? min(scale, 0.96) : scale;
}
export function print(w, h, fn, k = 1, parts = 1) {
  const owner = bay;
  const tile = document.createElement('canvas');
  const ctx = tile.getContext('2d', { willReadFrequently: true });
  let scale, pitch;
  const expose = () => {
    scale = min(k, stock[owner]);
    pitch = Math.ceil(w * scale);
    const height = Math.ceil(h * scale);
    if (tile.width !== parts * pitch || tile.height !== height) {
      tile.width = pitch * parts;
      tile.height = height;
    } else {
      ctx.resetTransform();
      ctx.clearRect(0, 0, tile.width, tile.height);
    }
    ctx.lineJoin = ctx.lineCap = 'round';
    for (let i = 0; i < parts; i++) {
      ctx.setTransform(pitch / w, 0, 0, height / h, pitch * (0.5 + i), height * 0.5);
      ctx.save();
      fn(ctx, i);
      ctx.restore();
    }
  };
  expose();
  return (c, x = 0, y = 0, i = 0, changed = false) => {
    if (changed || scale !== min(k, stock[owner])) expose();
    c.drawImage(tile, pitch * i, 0, pitch, tile.height, x - w * 0.5, y - h * 0.5, w, h);
  };
}
export function dash(c, x, y, X, Y, colour, w = 1) {
  c.strokeStyle = colour;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(X, Y);
  c.stroke();
}
export function box(c, x, y, w, h, r, paint, stroke, weight = 1) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = paint;
  c.fill();
  if (stroke) {
    c.lineWidth = weight;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
export function pool(c, x, y, r, ink = '#212a22a2', k = 0.28) {
  place(c, x, y, 0, 1, () => {
    c.scale(1, k);
    spot(c, 0, 0, r, bloom(c, 0, 0, r, ink, ink.slice(0, 7) + '47', ink.slice(0, 7) + '00'));
  });
}
export function pencil(c, shape, fill, stroke, w = 2.05) {
  brush(c, shape, fill, stroke, w);
}
let glass;
function droplet(c) {
  c.translate(16, 18);
  oval(c, 0.8, 2.1, 12, 15, '#1427236a');
  oval(
    c,
    0,
    0,
    12,
    14,
    wash(c, -7, -18, 6, 13, '#11362991', '#3a885742', '#affcdb77', '#dcffe9be'),
    0,
    '#18463877',
    0.9,
  );
  oval(c, -4.54, -6.91, 4.8, 2.32, '#fffef0ed', -0.63);
  oval(c, 4.8, 8.1, 3.63, 1.64, '#f5fffad8', -0.55);
}
export function drop(c, x, y, r, a = 0.18) {
  const tile = (glass ??= paper(32, 38, droplet, 1.5));
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const k = r / 13;
  c.drawImage(tile, -16 * k, -18 * k, 32 * k, 38 * k);
  c.restore();
}
export function hoop(c, x, y, r, fill) {
  spot(c, x, y + 1.8, r + 1.7, shade);
  spot(c, x, y, r, fill ?? wash(c, x - r, y - r, x + r, y + r, '#f6b85f', '#fce7a5', '#c38538', '#76421a'));
  spot(c, x - r * 0.32, y - r * 0.36, r * 0.29, '#fff0af');
  spot(c, x, y, r * 0.78, null, '#99521d', r * 0.082);
}
// A translucent grain of both light and dark flecks. Print one small
// square of stipple for all five bays instead of laying down tens of
// thousands of individual semi-transparent marks on every large sheet.
let grain;
const pitch = 216;
function stipple(c) {
  const randomise = random(48784);
  for (const colour of ['#100808', '#fbfff0']) {
    c.fillStyle = colour;
    for (let j = 0; j < 850; j++) {
      c.fillRect(
        randomise() * pitch,
        randomise() * pitch,
        0.42 + randomise() * 1.94,
        0.47 + randomise() * 1.62,
      );
    }
  }
}
export function scattering(c, seed, n, w, h, intensity = 0.044) {
  const sheet = (grain ??= paper(pitch, pitch, stipple));
  const x = seed % pitch,
    y = (seed * 29) % pitch;
  c.save();
  c.globalAlpha *= min(1, (intensity * n * pitch * pitch) / (1700 * w * h));
  c.translate(x, y);
  c.fillStyle = c.createPattern(sheet, 'repeat');
  c.fillRect(-w * 0.5 - x, -h * 0.5 - y, w, h);
  c.restore();
}
export function shoot(c, coords, size, green = false) {
  const [x, y, u, v, X, Y] = coords;
  const length = hypot(X - x, Y - y);
  const n = max(7, Math.ceil(length / 24));
  const dark = green ? '#345523' : '#472612';
  const tone = green ? '#92a543' : '#97562f';
  const highlights = green ? '#c9d783' : '#e3ad72';
  const path = new Path2D();
  for (let side of [-1, 1]) {
    for (let j = 0; j <= n; j++) {
      const z = side === -1 ? j / n : 1 - j / n,
        b = 1 - z;
      const dx = b * (u - x) + z * (X - u),
        dy = b * (v - y) + z * (Y - v);
      const d = hypot(dx, dy) || 1;
      const r = (size * side * (1 - z * 0.83) * (0.52 + 0.06 * sin(20 * z + size))) / d;
      path.lineTo(
        x * b * b + 2 * u * b * z + X * z * z - dy * r,
        y * b * b + 2 * v * b * z + Y * z * z + dx * r,
      );
    }
  }
  path.closePath();
  brush(c, path, tone, dark, max(1.62, size * 0.076));
  c.save();
  c.clip(path);
  c.translate(0.074 * size, 0.19 * size);
  line(c, path, dark, size * 0.38);
  c.translate(-0.184 * size, -0.27 * size);
  line(c, path, highlights, min(2.74, size * 0.163));
  c.restore();
}
export function seedHead(c, x, y, r) {
  for (let j = 0; j < 23; j++) {
    const a = (TAU * j) / 23;
    const L = r * (0.51 + 0.31 * sin(j * 17));
    spot(c, x + L * cos(a), y + L * sin(a), r * 0.22, j % 2 ? '#e9791a' : '#f2ad3f', peel, r * 0.035);
  }
  spot(c, x, y, r * 0.33, cream, peel, r * 0.13);
}
