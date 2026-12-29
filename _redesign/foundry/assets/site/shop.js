/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Iron, mill scale, the amber of a hot billet. The long edges catch light
// from above, and the returns pick it up from the furnace underneath.
import {
  atan2,
  cos,
  sin,
  min,
  TAU,
  place,
  oval,
  wash,
  paper,
  line,
  brush,
  bloom,
  random,
  spray,
} from './paintbox.js';
export const coal = '#101419',
  coke = '#222227',
  slab = '#343842',
  steel = '#626e78',
  cold = '#b2c9d2',
  arc = '#f5fcf7',
  brass = '#ffb345',
  orange = '#ff651b',
  coals = '#82210f',
  flame = '#fff1a0';
export const nickel = (c, x, y, dx, dy) =>
  wash(c, x, y, x + dx, y + dy, slab, cold, arc, '#7c827e', '#354050', '#879093', '#ffae61');
export const copper = (c, x, y, dx, dy) =>
  wash(c, x, y, x + dx, y + dy, '#782920', '#c6622a', '#ffbf67', '#ffe3a7', '#d78a39', '#752627', '#ff6f24');
export const iron = (c, x, y, dx, dy) =>
  wash(c, x, y, x + dx, y + dy, '#8a9ba6', '#444f5a', slab, '#212c37', '#17202e', coke, '#8f422a');
export const brasswork = (c, x, y, dx, dy) =>
  wash(c, x, y, x + dx, y + dy, '#c9511b', '#ffa629', '#ffd385', '#d56318');
export function band(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
export function returnLip(c, x, y, w, h, a, b = coal, g = 3) {
  band(c, x, y, w, h, a);
  band(c, x, y + h - g, w, g, b);
  band(c, x, y, w, g, '#fffbdd97');
}
export function plate(c, x, y, w, h, fill, edge = coal, s = 5, b = 15) {
  c.beginPath();
  c.moveTo(x + b, y);
  c.lineTo(x + w - b, y);
  c.lineTo(x + w, y + b);
  c.lineTo(x + w, y + h - b);
  c.lineTo(x + w - b, y + h);
  c.lineTo(x + b, y + h);
  c.lineTo(x, y + h - b);
  c.lineTo(x, y + b);
  c.closePath();
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = s;
    c.stroke();
  }
}
function hex(c) {
  brush(c, 'M-10 0L-5-8.7H5L10 0 5 8.7H-5Z', iron(c, 0, -8, 0, 16), coal, 1.5);
  brush(c, 'M-10 0L-5-8.7H5L10 0 5-5H-5Z', cold);
  line(c, 'M-3 0H3', coal, 2.1);
}
export function bolt(c, x, y, r = 12) {
  oval(c, x, y + 3, r * 1.14, r * 1.11, coal);
  place(c, x, y, ((x + y) * 0.07) % 1, r / 12, () => hex(c));
}
export function studs(c, x, y, dx, dy, n = 5, r = 11) {
  for (let i = 0; i < n; i++) bolt(c, x + dx * i, y + dy * i, r);
}
export function strip(c, x, y, w, h, fill = brass, step = 43) {
  returnLip(c, x, y, w, h, coal);
  c.save();
  c.beginPath();
  c.rect(x, y + 2, w, h - 4);
  c.clip();
  c.fillStyle = fill;
  c.beginPath();
  for (let j = x - h; j < x + w; j += step) {
    c.moveTo(j, y + h);
    c.lineTo(j + h, y);
    c.lineTo(j + h + step / 2, y);
    c.lineTo(j + step / 2, y + h);
    c.closePath();
  }
  c.fill();
  c.restore();
}
export function lamp(c, x, y, r = 10, col = orange) {
  oval(c, x, y + 2, r * 1.41, r * 1.41, coal, 0, steel, 2);
  oval(c, x, y, r, r, col, 0, '#ffde87', 2);
  oval(c, x - r * 0.16, y - r * 0.31, r * 0.58, r * 0.33, arc);
}
export function halo(c, x, y, r, ink = '#ff761196') {
  band(c, x - r, y - r, r * 2, r * 2, bloom(c, x, y, r, ink, ink.slice(0, 7) + '00'));
}
export function grime(c, x, y, w, h, seed) {
  const rand = random(seed);
  const n = min(1890, w * h * 0.006);
  spray(c, rand, n, x, y, w, h, '#090f16a8', 2.7);
  spray(c, rand, n * 0.8, x, y, w, h, '#fdfbdf42', 1.74);
  c.strokeStyle = '#eed9bd45';
  c.lineWidth = 0.88;
  c.beginPath();
  for (let j = 0; j < n * 0.043; j++) {
    const x0 = x + rand() * w,
      y0 = y + rand() * h;
    c.moveTo(x0, y0);
    c.lineTo(min(x + w, x0 + 36 * rand()), min(y + h, y0 + rand() * 6));
  }
  c.stroke();
}
export function spoke(c, x, y, n, paint) {
  c.save();
  c.translate(x, y);
  for (let j = 0; j < n; j++) {
    paint(c, j);
    c.rotate(TAU / n);
  }
  c.restore();
}
export function teeth(c, x, y, r, n, h, fill) {
  c.fillStyle = fill;
  c.beginPath();
  for (let j = 0; j < n; j++) {
    for (let k = 0; k < 4; k++) {
      const a = (TAU * (j + k / 4)) / n;
      const len = r + (k === 1 || k === 2 ? h : 0);
      c.lineTo(x + cos(a) * len, y + sin(a) * len);
    }
  }
  c.closePath();
  c.fill();
  c.strokeStyle = coal;
  c.lineWidth = 4;
  c.stroke();
}
export function joint(c, x, y, r, col) {
  oval(c, x, y, r * 1.05, r * 1.05, coal);
  oval(c, x, y, r, r, col ?? nickel(c, x - r, y, r * 2, 0), 0, '#fbcea0', 2);
  oval(c, x, y, r * 0.74, r * 0.74, slab, 0, coal, 3);
  oval(c, x, y, r * 0.52, r * 0.52, iron(c, x - r * 0.52, y, r, 0), 0, cold, 3);
  bolt(c, x, y, r * 0.3);
}
export function strut(c, x1, y1, x2, y2, r = 18, coat) {
  const dx = x2 - x1,
    dy = y2 - y1;
  place(c, x1, y1, atan2(dy, dx), 1, () => {
    const w = Math.hypot(dx, dy);
    plate(c, -r, -r, w + 2 * r, 2 * r, coat ?? nickel(c, 0, -r, 0, 2 * r), coal, 3, r * 0.52);
    band(c, 0, -r * 0.58 - 1, w, 2, arc);
  });
}
export function scribes(c, x, y, d, n, ink = cold) {
  c.beginPath();
  for (let i = 0; i <= n; i++) {
    c.moveTo(x + i * d, y);
    c.lineTo(x + i * d, y + (i % 5 === 0 ? 19 : 9));
  }
  c.lineWidth = 2;
  c.strokeStyle = ink;
  c.stroke();
}
// Keep the sheets for at most one neighbouring mechanism on small hardware.
// Each static part can be hung on a real pin, or repeated along a chain.
export function make(builder, d, low) {
  const sheets = [];
  const stock = (w, h, art, pinX = w / 2, pinY = h / 2, grade = d) => {
    const canvas = paper(
      w,
      h,
      (c) => {
        c.translate(pinX, pinY);
        art(c);
      },
      grade,
    );
    sheets.push(canvas);
    return (c, x = 0, y = 0, a = 0, k = 1) => {
      c.save();
      c.translate(x, y);
      if (a) c.rotate(a);
      if (k !== 1) c.scale(k, k);
      c.drawImage(canvas, -pinX, -pinY, w, h);
      c.restore();
    };
  };
  stock.blank = (w, h) => {
    const atlas = paper(w, h, () => {}, d);
    sheets.push(atlas);
    return atlas;
  };
  const paint = builder(stock, low, d);
  return {
    d,
    paint,
    close() {
      for (const c of sheets) c.width = c.height = 0;
      sheets.length = 0;
    },
  };
}
// A hot particle arcs under gravity. Its last motion gives the streak
// direction, including the instant it comes down on the work bench.
export function sparker(low, seed, n = 64) {
  const r = random(seed);
  const bits = Array.from({ length: low ? n >> 1 : n }, () => ({
    u: r(),
    x: (r() - 0.5) * 2,
    y: 0.34 + r() * 0.81,
    s: 0.72 + r() * 0.47,
    size: 1.1 + r() * 4,
    hot: r(),
  }));
  return (c, x, y, t, force = 1, range = 90) => {
    for (const p of bits) {
      const u = (p.u + t * p.s * 1.51) % 1;
      const w = force * (1 - u * u) * p.size;
      if (w < 0.33) continue;
      const k = range * (0.26 + force * 0.74),
        vx = p.x * k,
        vy = -p.y * k * 2.92;
      const px = x + vx * u,
        py = y + (vy + k * 2.9 * u) * u;
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(px + 0.046 * vx, py + 0.046 * (vy + k * 5.8 * u));
      c.strokeStyle = u > 0.68 ? orange : p.hot > 0.5 ? flame : '#ffb025';
      c.lineWidth = w;
      c.stroke();
    }
  };
}
