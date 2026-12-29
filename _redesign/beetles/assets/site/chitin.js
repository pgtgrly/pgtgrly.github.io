/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A scarab's hard forewing. The ridges run down to the tip, the interference colours follow the slope.
import {
  paper,
  wash,
  bloom,
  brush,
  line,
  oval,
  clip,
  mix,
  random,
  sin,
  cos,
  min,
  max,
  TAU,
} from './paintbox.js';

export const metals = {
  jade: [
    '301429',
    '823443',
    'dc8543',
    'ffda72',
    'aede45',
    '32da79',
    '04c7ad',
    '117a92',
    '173f7c',
    '331552',
    '100e25',
  ],
  ruby: [
    '191b2d',
    '175358',
    '1bb598',
    'e4e956',
    'ffba42',
    'ff7235',
    'e02033',
    '991540',
    '74155f',
    '331359',
    '130d26',
  ],
  lapis: [
    '30123c',
    '224857',
    '12ab93',
    '82ffbc',
    '4ce4fc',
    '439bf3',
    '534ed8',
    '672aaf',
    '73105c',
    '30194d',
    '0c0b21',
  ],
  honey: [
    '252328',
    '1b5a41',
    '51b646',
    'cce179',
    'ffec99',
    'fcc447',
    'f88d25',
    'a53e27',
    '72213f',
    '3f1b39',
    '170f21',
  ],
  pool: [
    '131429',
    '531363',
    'a45ade',
    '8ee0fb',
    '9bffe4',
    '27e8f2',
    '0dade2',
    '1460a5',
    '273575',
    '25134e',
    '0d1423',
  ],
};
export const dark = '#100e1e',
  gilt = '#eab871',
  light = '#fff3bd';
export const gold = (c, x, y, X, Y) =>
  wash(c, x, y, X, Y, '#663621', '#f1b75c', '#fff4c3', '#ac6b33', '#592a20', '#c98d51', '#ffe497', '#853624');
export const low = document.documentElement.hasAttribute('data-low-power');
// A whole drawer can be sampled at a lower density than a joint or
// an engraved eye. Keep the close-up specimens a little oversampled.
export function piece(x, y, w, h, paint, d = 2) {
  const side = max(w, h);
  const cap = side > 672 ? 0.72 : side > 396 ? 0.87 : 1.22;
  return paintAt(x, y, w, h, paint, low ? min(d, cap) : d);
}
function paintAt(x, y, w, h, paint, d) {
  const image = paper(
    w,
    h,
    (c) => {
      c.translate(-x, -y);
      paint(c);
    },
    d,
  );
  return (c) => c.drawImage(image, x, y, w, h);
}
export function curved(c, x, y, w, h, shade, rotate = 0) {
  const fill = bloom(c, x - w * 0.3, y - h * 0.46, max(w, h) * 1.45, light, shade, '#0f1931', dark);
  oval(c, x, y, w, h, fill, rotate, '#180f1b', 1.1);
  oval(c, x - w * 0.29, y - h * 0.45, w * 0.28, h * 0.23, '#fffef994', rotate);
}
export function flecks(c, x, y, w, h, seed, n) {
  const r = random(seed);
  for (let j = 0; j < n; j += 24) {
    const a = new Path2D();
    for (let i = j; i < min(n, j + 24); i++) {
      const X = x + r() * w,
        Y = y + r() * h,
        q = 0.23 + r() * 0.74;
      a.moveTo(X + q, Y);
      a.arc(X, Y, q, 0, TAU);
    }
    c.save();
    c.translate(0.37, 1.1);
    c.fillStyle = '#f7ffba93';
    c.fill(a);
    c.translate(-0.37, -1.1);
    c.fillStyle = '#100f32a6';
    c.fill(a);
    c.restore();
  }
}
const LIMIT = 207,
  D = low ? 1 : 2,
  W = 102,
  H = 217;
// A shoulder almost square at the hinge, rounding to a point at the end of the seam.
const width = (v) =>
  94 * Math.sqrt(max(0, 1 - ((v - 0.295) / 0.705) ** 2)) * (1 - 0.32 * (1 - clip(v * 6)) ** 5);
const edge = new Path2D();
edge.moveTo(0.7, -49);
edge.quadraticCurveTo(24, -58, width(0), -53);
for (let j = 1; j < LIMIT; j++) edge.lineTo(width(j / LIMIT), j - 53);
edge.quadraticCurveTo(2, 156, 1, 151);
edge.bezierCurveTo(-0.1, 121, 0.4, 5, 0.7, -49);
edge.closePath();

function colours(name) {
  const keys = metals[name].map((k) => parseInt(k, 16));
  const table = new Uint8Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const f = (i / 256) * (keys.length - 1),
      j = Math.floor(f),
      k = f - j;
    for (let ch = 0; ch < 3; ch++) {
      const shift = 16 - 8 * ch;
      table[i * 3 + ch] = mix((keys[j] >> shift) & 255, (keys[j + 1] >> shift) & 255, k);
    }
  }
  return table;
}

// All specimens share the same corrugations. Keep one tiny relief map, then tint each species just once.
let relief;
function carve() {
  const count = W * H * D * D;
  const hue = new Uint8Array(count),
    luma = new Uint8Array(count),
    shine = new Uint8Array(count);
  const r = random(6185);
  for (let j = 0; j < H * D; j++) {
    const v = clip((j / D - 6) / LIMIT);
    const R = max(1, width(v));
    const y = (v - 0.34) * 1.45;
    const shoulder = y - 0.19 * (1 - clip(v * 6)) ** 2;
    const fall = 0.97 - 0.47 * max(0, y),
      bend = 0.26 * sin(v * 27);
    for (let i = 3 * D; i < W * D; i++) {
      const x = i / D - 3;
      if (x > R + 1) break;
      const u = x / R,
        n = j * W * D + i;
      const a = TAU * (u * 10.2 + 0.15 * v + 0.18 * cos(v * 3.7 + u));
      const ridge = sin(a),
        flute = sin(a * 2 - 0.4);
      const grain = r() - 0.5;
      const nx = u * 0.95 + 0.038 * ridge + 0.014 * flute + 0.025 * grain;
      const ny = shoulder + 0.02 * grain;
      const roll = nx * nx * fall + ny * ny;
      const stream = 0.018 * sin(x * 4 - u * 7 + bend) + 0.013 * ridge;
      hue[n] = 255 * clip(0.681 - 0.581 * roll + 0.095 * sin(v * 5.3 + u * 1.5) + stream);
      const arc = (nx - 0.315 + ny * 0.45) ** 2,
        high = (ny + 0.25) ** 2;
      const gleam = 1 / (1 + 6 * arc + 14 * high);
      const rim = (nx - 0.72 - 0.11 * ny) ** 2;
      const scrape = (x - 3.25) ** 2;
      const bead = sin(v * TAU * 38 + u * 14);
      const groove = (0.5 - 0.5 * cos(a)) ** 2;
      const recess = (groove * groove) ** 2 * groove;
      const pores = 1 - recess * (0.28 + 0.49 * max(0, bead));
      const brightness =
        (0.44 + 0.38 * (1 - v) + 0.51 * gleam + 0.11 * ridge + 0.043 * flute + grain * 0.28) * pores;
      luma[n] = min(255, max(0, brightness * 153));
      const dust = r() ** 2,
        fleck = (dust * dust) ** 2;
      shine[n] = min(
        255,
        193 / (1 + arc * 54 + high * 390) ** 2 +
          87 * (gleam * gleam) ** 2 +
          93 / (1 + rim * 900 + (ny - 0.13) ** 2 * 12) +
          98 / (1 + scrape * 2 + v * v * 4) +
          (fleck * fleck) ** 2 * dust * 88,
      );
    }
  }
  return { hue, luma, shine };
}
function shell(name) {
  const table = colours(name),
    { hue, luma, shine } = (relief ??= carve());
  // putImageData writes physical pixels. Use the relief map's exact
  // dimensions here, including its one-to-one compact version.
  return paintAt(
    -3,
    -59,
    W,
    H,
    (c) => {
      const data = c.createImageData(W * D, H * D),
        px = data.data;
      for (let i = 0; i < hue.length; i++) {
        const q = i * 4,
          at = hue[i] * 3,
          amt = luma[i] / 153;
        px[q] = table[at] * amt + shine[i];
        px[q + 1] = table[at + 1] * amt + shine[i];
        px[q + 2] = table[at + 2] * amt + shine[i] * 1.1;
        px[q + 3] = 255;
      }
      c.putImageData(data, 0, 0);
      c.globalCompositeOperation = 'destination-in';
      c.fill(edge);
      c.globalCompositeOperation = 'source-over';
      line(c, edge, dark, 3.2);
      line(c, edge, gold(c, 20, -60, 66, 160), 1.1);
      c.save();
      c.clip(edge);
      flecks(c, 2, -55, 93, LIMIT, 195, 568);
      line(c, 'M4 -49Q29 -56 60 -50Q74 -47 81 -31', '#ffffcfcd', 1.5);
      line(c, 'M2 -43Q2 77 2 137', '#fee2a6b8', 1.25);
      for (let j = 0; j < 37; j++) {
        const v = 0.054 + j * 0.024,
          x = width(v) - 3.6,
          y = LIMIT * v - 53;
        oval(c, x, y, 0.88, 1.38, j % 4 === 0 ? light : '#1e0b1aac', v * 0.6);
      }
      c.restore();
    },
    D,
  );
}
const stock = {};
const tints = Object.keys(metals).length;
let count = 0;
export function cases(name) {
  if (!stock[name]) {
    stock[name] = shell(name);
    // Once every enamel is fired the mould can be discarded.
    if (++count === tints) relief = null;
  }
  return stock[name];
}
export function sheen(c, t, strength) {
  const y = 16 + 82 * sin(t * 0.86);
  c.save();
  c.clip(edge);
  c.globalAlpha *= strength;
  c.fillStyle = wash(
    c,
    3,
    y - 48,
    72,
    y + 37,
    '#ffac9600',
    '#faf69e39',
    '#dbffff60',
    '#82e0ee32',
    '#4fffb000',
  );
  c.fillRect(0, -56, 96, 212);
  c.restore();
}
export function enamel(c, path, name, x, y, r) {
  const cols = metals[name];
  const wrap = new Path2D(path);
  brush(c, wrap, dark, '#0b0914', 4.4);
  line(c, wrap, gold(c, x - r, y - r, x + r, y + r), 2);
  c.save();
  c.clip(wrap);
  c.translate(x, y);
  c.scale(1, 0.68);
  c.fillStyle = bloom(
    c,
    -r * 0.18,
    -r * 0.49,
    r * 1.6,
    ...[4, 5, 6, 7, 8, 9, 2, 3, 0].map((k) => '#' + cols[k]),
  );
  c.fillRect(-r * 2, -r * 2, r * 4, r * 4);
  c.fillStyle = bloom(c, -r * 0.24, -r * 0.42, r * 0.84, '#ffffd4dc', '#d0ffd753', '#99ffff00');
  c.fillRect(-r * 2, -r * 2, r * 4, r * 4);
  flecks(c, -r, -r, r * 2, r * 2, 89173, Math.floor(r * r * 0.24));
  c.restore();
}
