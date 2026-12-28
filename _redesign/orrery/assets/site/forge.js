/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Turned metal, inset jewels and fine engine-turned lines on the finished parts.
import {
  sin,
  cos,
  TAU,
  min,
  max,
  hypot,
  atan2,
  paper,
  oval,
  brush,
  line,
  place,
  wash,
  bloom,
  random,
} from './paintbox.js';

export const shade = '#160e0c',
  shadow = '#000615',
  velvet = '#101c33',
  night = '#071126',
  azure = '#31557a',
  ivory = '#ffeeaf',
  bone = '#fff9d9',
  amber = '#e49a41',
  bronze = '#8c5022';
export const gold = [
  '#391908',
  '#b26a2c',
  '#fbc869',
  '#fff6bf',
  '#d79337',
  '#8a4818',
  '#ffce68',
  '#99572a',
  '#341b0e',
];
export const rose = [
  '#391517',
  '#984936',
  '#fb9963',
  '#ffddac',
  '#ba4e2f',
  '#581e1a',
  '#ea7443',
  '#8e371c',
  '#431a11',
];
export const silver = [
  '#102033',
  '#447488',
  '#86b8c7',
  '#effff2',
  '#87a7b0',
  '#254562',
  '#a9d2d9',
  '#688999',
  '#192b43',
];
export const garnet = ['#fff294', '#fc5851', '#b6172e', '#670f2a', '#220e28'];
export const lake = ['#d9fff4', '#38d9b5', '#047c87', '#063650', '#150e1e'];
export const pearl = ['#fffdfa', '#f0ecce', '#ecbb77', '#a5783b', '#4a2b1f'];

// The dial and each mechanism have their own working scale. A handful
// of stock sizes keep the small wheels sharp on a phone without stamping
// the full desktop-sized case for every part. A turn of the phone reuses
// each plate, changing the engraving only when it next comes into sight.
const grade = [1, 1, 1, 1, 1];
let current = 0;
const lightStock = navigator.deviceMemory <= 2;
export function tool(i) {
  current = i;
}
export function fit(i, scale) {
  const target =
    scale < 0.445 ? 0.525 : scale < 0.61 ? 0.735 : scale < 0.79 ? 0.91 : scale < 0.985 ? 1.085 : 1.265;
  grade[i] = lightStock ? min(target, 0.91) : target;
}
// A tall case may have all its brasswork at the bottom. Cut a shorter
// sheet around that detail, keeping the instrument's original pivot.
export function sheet(w, h, draw, limit = 1, cells = 1, offsetY = 0) {
  const tile = document.createElement('canvas');
  const c = tile.getContext('2d', { willReadFrequently: true });
  const station = current;
  let density;
  function engrave() {
    density = min(grade[station], limit);
    const width = Math.ceil(w * density);
    const height = Math.ceil(h * density);
    if (tile.width !== width * cells || tile.height !== height) {
      tile.width = width * cells;
      tile.height = height;
    } else {
      c.resetTransform();
      c.clearRect(0, 0, tile.width, tile.height);
    }
    c.lineJoin = c.lineCap = 'round';
    for (let i = 0; i < cells; i++) {
      c.setTransform(width / w, 0, 0, height / h, width * (i + 0.5), height * (0.5 - offsetY / h));
      c.save();
      draw(c, i);
      c.restore();
    }
  }
  engrave();
  return (ctx, at = 0, changed = false) => {
    if (changed || density !== min(grade[station], limit)) engrave();
    const width = tile.width / cells;
    ctx.drawImage(tile, at * width, 0, width, tile.height, -w * 0.5, offsetY - h * 0.5, w, h);
  };
}
export const sphere = (c, x, y, r, fill, edge, thick) => oval(c, x, y, r, r, fill, 0, edge, thick);
export function dash(c, x, y, X, Y, ink, w = 1) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(X, Y);
  c.strokeStyle = ink;
  c.lineWidth = w;
  c.stroke();
}
export function plate(c, x, y, w, h, r, fill, edge, thick = 1.9) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = thick;
    c.stroke();
  }
}
export const alloy = (c, x, y, X, Y, p = gold) => wash(c, x, y, X, Y, ...p);
export function turn(c, x, y, p = gold, a = -2.63) {
  if (!c.createConicGradient) return alloy(c, x - 140, y - 108, x + 188, y + 159, p);
  const g = c.createConicGradient(a, x, y);
  const keys = [2, 3, 4, 3, 2, 6, 8, 1, 0, 3, 5, 3, 1, 2, 4, 6, 7, 5, 2, 1, 2];
  for (let j = 0; j < keys.length; j++) g.addColorStop(j / (keys.length - 1), p[keys[j]]);
  return g;
}
export function rim(c, x, y, r, w, p = gold) {
  if (w < 0.1 || r <= 0) return;
  const h = w * 0.5;
  sphere(c, x, y + max(1.8, h * 0.26), r, null, shade, w + max(1, h * 0.28));
  sphere(c, x, y, r, null, turn(c, x, y, p), w);
  sphere(c, x, y, r + h * 0.77, null, p[3], min(1.38, 0.15 * w));
  sphere(c, x, y, r - h * 0.69, null, p[1], min(1.59, 0.23 * w));
  if (w >= 12) sphere(c, x, y, r - h * 0.43, null, p[3], 1.2);
}
// The same tiny screws and bearings appear on every wheel. Cut the
// three metals once. A fixed scale keeps their bevels crisp when they
// spin, without building gradients for each rivet on every frame.
const metals = [gold, rose, silver];
let screws;
export function bolt(c, x, y, r, a = 0, p = gold) {
  screws ??= paper(144, 48, (g) => {
    for (const [i, finish] of metals.entries()) {
      place(g, 24 + 48 * i, 24, 0, 1.52, () => {
        sphere(g, 1, 2, 11.7, shadow);
        sphere(g, 0, 0, 11, wash(g, -3, -11, 4, 12, finish[3], finish[2], finish[4], finish[0]), shade, 1.5);
        sphere(g, 0, 0, 8.7, null, finish[3], 1.12);
        dash(g, -7, 0, 7, 0, finish[0], 3.1);
        dash(g, -7, 1.78, 7, 1.78, finish[3], 0.92);
      });
    }
  });
  const ix = metals.indexOf(p);
  place(c, x, y, a, r / 16.72, () => c.drawImage(screws, 48 * ix, 0, 48, 48, -24, -24, 48, 48));
}
export function gem(c, x, y, r, p = garnet) {
  const light = bloom(c, x - r * 0.31, y - r * 0.42, r * 1.48, ...p);
  sphere(c, x, y, r + 2, shade);
  sphere(c, x, y, r, light);
  oval(c, x - 0.34 * r, y - 0.42 * r, 0.29 * r, 0.15 * r, bone, -0.57);
  oval(c, x + 0.28 * r, y + 0.42 * r, 0.12 * r, 0.057 * r, p[1], -0.67);
  sphere(c, x, y, 0.938 * r, null, '#ffe47b70', min(1.65, r * 0.081));
}
const stones = [lake, garnet, pearl];
function bearing(c, x, y, r, p, metal) {
  rim(c, x, y, r * 1.07, r * 0.44, metal);
  gem(c, x, y, r * 0.87, p);
}
function settings(radius, size) {
  return paper(size * 3, size * 3, (g) => {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        place(g, (i + 0.5) * size, (j + 0.5) * size, 0, size / (3.3 * radius), () =>
          bearing(g, 0, 0, radius, stones[i], metals[j]),
        );
      }
    }
  });
}
let small, large;
export function lens(c, x, y, r, p = lake, metal = gold) {
  if (r > 30) return bearing(c, x, y, r, p, metal);
  const page = r <= 12 ? (small ??= settings(8, 42)) : (large ??= settings(17, 82));
  const w = page.width / 3,
    d = r * 3.3;
  c.drawImage(page, stones.indexOf(p) * w, metals.indexOf(metal) * w, w, w, x - d / 2, y - d / 2, d, d);
}
const star = new Path2D();
for (let i = 0; i < 16; i++) {
  const a = (i * TAU) / 16,
    d = i % 2 ? 0.112 : i % 4 ? 0.52 : 1;
  star.lineTo(d * cos(a), d * sin(a));
}
star.closePath();
export function light(c, x, y, r, col = ivory, k = 1) {
  c.save();
  c.translate(x, y);
  c.scale(r, k * r);
  brush(c, star, col);
  c.restore();
}
function glint(bright) {
  return paper(160, 160, (c) => {
    c.translate(80, 80);
    sphere(
      c,
      0,
      0,
      78,
      bloom(
        c,
        0,
        0,
        78,
        ...(bright ? ['#fff7bdc9', '#ecc96155', '#fbb53900'] : ['#dbffffd3', '#48efef44', '#0bffff00']),
      ),
    );
    light(c, 0, 0, 51, bright ? bone : '#edffff', 1.31);
  });
}
const halos = [];
export function sparkle(c, x, y, r, bright = true, a = 0) {
  if (r < 0.02) return;
  const j = bright ? 1 : 0;
  const halo = (halos[j] ??= glint(bright));
  place(c, x, y, a, r / 51, () => c.drawImage(halo, -80, -80));
}
export function rosette(c, x, y, r, cycles, radial, depth, colour, w = 1, wedges = false) {
  const edges = cycles * (depth < 30 || grade[current] < 0.81 ? 16 : 20);
  const p = new Path2D();
  let start = true;
  for (let j = 0; j <= edges; j++) {
    const a = (j * TAU) / edges;
    const d = r + depth * cos(a * cycles);
    const t = a + radial * sin(a * cycles);
    if (wedges && Math.abs(sin(t)) > 0.41) {
      start = true;
      continue;
    }
    if (start) p.moveTo(x + d * cos(t), y + d * sin(t));
    else p.lineTo(x + d * cos(t), y + d * sin(t));
    start = false;
  }
  line(c, p, colour, w);
}
export function graduations(r, step, n, tallEvery) {
  const all = new Path2D();
  for (let j = 0; j < n; j++) {
    const a = (j * TAU) / n;
    const h = j % tallEvery ? step * 0.61 : step;
    all.moveTo(r * cos(a), r * sin(a));
    all.lineTo((r + h) * cos(a), (r + h) * sin(a));
  }
  return all;
}
export function marks(c, r, step, n, tallEvery, colour = ivory, stroke = 1.42) {
  line(c, graduations(r, step, n, tallEvery), colour, stroke);
}
export function arm(c, x, y, X, Y, w, p = gold) {
  const len = hypot(X - x, Y - y);
  place(c, x, y, atan2(Y - y, X - x), 1, () => {
    plate(
      c,
      -w * 0.39,
      -w * 0.5,
      len + 0.78 * w,
      w,
      w * 0.46,
      alloy(c, 0, -w * 0.5, 0, w * 0.5, p),
      shade,
      2.3,
    );
    if (w > 17) {
      dash(c, w, -w * 0.03, len - w, -w * 0.03, p[0], w * 0.34);
      dash(c, w, w * 0.076, len - w, w * 0.076, p[3], 0.98);
    }
    dash(c, 0, -0.319 * w, len, -0.319 * w, p[3], min(1.24, w * 0.1));
  });
}
export function striation(c, r, seed, count) {
  const rand = random(seed);
  const arcs = Array.from({ length: 8 }, () => new Path2D());
  for (let i = 0; i < count; i++) {
    const a = rand() * TAU,
      radius = r * Math.sqrt(rand()),
      end = a + 0.06 + 0.88 * rand();
    const arc = arcs[(i % 2) * 4 + Math.floor(rand() * 4)];
    arc.moveTo(radius * cos(a), radius * sin(a));
    arc.arc(0, 0, radius, a, end);
  }
  arcs.forEach((arc, j) => line(c, arc, j >= 4 ? '#0001161f' : '#fff6d026', 0.47 + (j % 4) * 0.2));
}
