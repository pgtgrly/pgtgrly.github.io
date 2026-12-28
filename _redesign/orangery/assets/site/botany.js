/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Leaf veins, citrus flowers and stippled fruit painted on small reusable sheets.

import {
  sin,
  cos,
  TAU,
  PI,
  max,
  min,
  random,
  wash,
  bloom,
  paper,
  place,
  line,
  oval,
  brush,
} from './paintbox.js';
import { pine, cream, paperWhite, peel, ink, dash, spot, drop, print, seedHead } from './palette.js';

const pigments = [
  ['#09291f', '#144e28', '#548433', '#8faa4a', '#b9da68'],
  ['#122d1f', '#32662b', '#70923a', '#c9b84a', '#ede58a'],
  ['#072d2b', '#0d4436', '#2e7050', '#5c9657', '#a4c886'],
  ['#091e20', '#093a2e', '#18583a', '#386c3f', '#80a256'],
  ['#153a21', '#38702d', '#87a83c', '#bcce58', '#ebe789'],
  ['#0f3834', '#1a5c40', '#3e8138', '#7ba95a', '#c5d776'],
];
function blade(c, j) {
  const r = random(228231 + j * 473);
  const [deep, dark, mid, pale, light] = pigments[j];
  const y = 14 * r() - 7,
    deepness = 18 * r() + 19,
    tip = 31 * r() - 20;
  const midrib = (z) => tip * z + y * 4 * z * (1 - z);
  const flat = (z, d) => {
    const y = Math.pow(max(0, sin(PI * (z - 0.058 * sin(z * PI)))), 0.86);
    return y * 0.45 * deepness * (d < 0 ? 0.92 : 0.69) * (1 + 0.045 * sin(6 * PI * z + j * 1.34));
  };
  const edge = (z, d) => midrib(z) + d * flat(z, d) * 2.16;
  const outline = new Path2D();
  for (let d of [-1, 1]) {
    for (let i = 0; i <= 57; i++) {
      const z = d < 0 ? i / 57 : 1 - i / 57;
      outline.lineTo(176 * z, edge(z, d) + (r() - 0.5) * 1.18);
    }
  }
  outline.closePath();
  brush(c, outline, wash(c, 12, -27, 166, 19, deep, dark, mid, mid, pale), deep, 2.2);
  c.save();
  c.clip(outline);
  const top = new Path2D();
  top.moveTo(-5, -66);
  top.lineTo(-5, 0);
  top.quadraticCurveTo(88, y * 2 + 0.5 * tip, 176, tip);
  top.lineTo(181, -63);
  top.closePath();
  brush(c, top, wash(c, 20, -29, 164, 18, dark, pale, mid, light, pale));
  const shine = bloom(c, 106, midrib(0.51) - 7, 81, '#fff59b65', '#fff59b1c', '#9ec25600');
  spot(c, 106, midrib(0.51) - 8, 84, shine);
  for (let d of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      const z = (i + 0.22 + r() * 0.52) / 12.8;
      const u = z + min(0.316, 1 - z) * (0.51 + 0.43 * r());
      const x1 = z * 176,
        x2 = u * 176;
      const y1 = midrib(z),
        y2 = edge(u, d);
      const v = new Path2D();
      v.moveTo(x1, y1);
      const x = x1 + 0.53 * (x2 - x1),
        y = y2 + (y1 - y2) * 0.6 + d * (4 - 12 * r());
      v.quadraticCurveTo(x, y, x2, y2);
      line(c, v, deep + '73', 1.16);
      c.save();
      c.translate(0, -0.82);
      line(c, v, light + 'a3', 0.71);
      c.restore();
      for (let l = 1; l < 5; l++) {
        const h = l / 5;
        const px = x1 * (1 - h) ** 2 + x * 2 * h * (1 - h) + x2 * h * h;
        const py = y1 * (1 - h) ** 2 + y * 2 * h * (1 - h) + y2 * h * h;
        dash(c, px, py, px + 2 + r() * 9, py + d * (4 + r() * 8), l % 2 ? deep + '51' : light + '69', 0.67);
      }
    }
  }
  for (let l = 0; l < 1120; l++) {
    const x = r() * 178,
      t = x / 178;
    const y = midrib(t) + (r() - 0.5) * 74;
    c.fillStyle = l % 4 ? deep + '1f' : cream + '4b';
    c.fillRect(x, y, 0.53 + 1.23 * r(), 0.5 + r());
  }
  c.translate(0, 1.89);
  line(c, outline, light + 'a9', 2.37);
  c.restore();
  const rib = new Path2D();
  rib.moveTo(-13, -1);
  rib.quadraticCurveTo(79, y * 2 + tip * 0.5, 174, tip);
  line(c, rib, deep, 3.14);
  line(c, rib, wash(c, -12, -9, 170, 4, pale, light, '#dce59da0'), 1.98);
  dash(c, -12, 0, 12, midrib(0.068), dark, 3.02);
  if (j === 2 || j === 4) drop(c, 76, midrib(0.43) + 10, 6.1);
}
function petal(c, bent) {
  const p = 'M0 1Q-11 -19 -16 -35C-23 -54 -13 -72 6 -69C29 -67 29 -37 19 -25Q8 -11 0 1Z';
  brush(
    c,
    p,
    wash(c, -21, -37, 26, -21, '#bb9566', '#fbf3cc', '#fffefa', '#fff9d7', '#d9b37a'),
    '#b98e54',
    1.84,
  );
  c.save();
  c.clip(new Path2D(p));
  for (let j = -3; j <= 3; j++) {
    const x = j * 4;
    const q = new Path2D();
    q.moveTo(0, 1);
    q.quadraticCurveTo(x, bent ? -35 : -24, x + bent * 4, -61);
    line(c, q, '#b9955377', 0.78);
  }
  c.restore();
  line(c, 'M-16 -38Q-16 -65 4 -64', paperWhite, 3.3);
}
function flower(c, j) {
  const r = random(3948 + j);
  const h = 1 - j * 0.21;
  for (let i = 0; i < 5; i++) {
    place(c, 0, 0, (i * TAU) / 5 + 0.15 * r(), 0.815 + 0.18 * r(), () => {
      c.scale(h, 1);
      petal(c, i % 2);
    });
  }
  spot(c, 0, 0, 29, bloom(c, 0, 0, 29, '#d58916b8', '#d6830b4c', '#cb690700'));
  for (let i = 0; i < 18; i++) {
    const a = (i * TAU) / 18 + 0.14 * r(),
      l = r() * 18 + 14;
    const x = l * cos(a),
      y = l * sin(a);
    dash(c, 0, 0, x, y, '#b97512', 2.13);
    oval(c, x, y, 4.6, 3.37, '#ffb01f', a, peel, 1.27);
    spot(c, x - 1.4, y - 1.6, 1.5, cream);
  }
  seedHead(c, 0, 0, 14);
}
// A softly lobed, backlit mandarin. Skin pores and pith follow the curved
// surface. Each kind is painted once at the largest size used by the canopy.
function mandarin(c, n, lemon, seed) {
  const data = c.createImageData(n, n),
    px = data.data;
  const mid = n * 0.5,
    r = mid - 6;
  const rand = random(seed);
  const hi = lemon ? [255, 242, 108] : [255, 198, 49];
  const body = lemon ? [239, 172, 14] : [241, 91, 11];
  const deep = lemon ? [169, 90, 17] : [151, 48, 11];
  // Compute the row lighting and peel offsets once, then shade the
  // exposed part of each row. Both varieties keep the same light.
  const lemonScale = r * (lemon ? 1 : 0.923);
  for (let j = 0; j < n; j++) {
    const y = (j - mid + 0.5) / lemonScale;
    const yy = y * y;
    const edge = 1 - yy;
    if (edge < -0.085) continue;
    const limit = r * Math.sqrt(edge + 0.085);
    const y31 = y * 31,
      sy = sin(y31);
    const shade = absY(y) * 0.068;
    const r1 = 28 / (1.27 - yy * 0.57),
      r2 = sin(y * 6);
    const end = min(n, Math.ceil(mid + limit));
    for (let i = max(0, Math.floor(mid - limit)); i < end; i++) {
      const x = (i - mid + 0.5) / r;
      const xx = x * x;
      const wriggle = 0.0046 * sin(x * 52 + sy) + 0.0036 * sin(y31 + 0.63 * sin(13 * x));
      const d = edge - xx - shade * (1 - min(1, 6 * xx)) + wriggle;
      if (d < 0) continue;
      const z = Math.sqrt(d);
      const front = -0.44 * x - 0.64 * y + 0.64 * z;
      const gloss = max(0, -0.27 * x - 0.36 * y + 0.889 * z);
      const ridge = 0.012 * sin(x * r1 + r2) + 0.015 * cos(y * 22 - 4 * x);
      const dimples = rand();
      const m =
        (18 * rand() + 14 * rand() - 16 + (dimples < 0.046 ? -44 : dimples > 0.91 ? 27 : 0)) *
        min(1, z * 0.64 + 0.44);
      const two = gloss * gloss,
        four = two * two,
        eight = four * four;
      const sixteen = eight * eight;
      const sh =
        sixteen * four * two * gloss * 43 +
        sixteen * sixteen * sixteen * sixteen * sixteen * eight * gloss * 117;
      const a = min(1, max(0, 0.31 + front * 0.69 + ridge + 0.024 * sin(x * 9)));
      const rim = (1 - z) ** 2;
      const t = (j * n + i) * 4;
      for (let k = 0; k < 3; k++) {
        const p = body[k] + a * (hi[k] - body[k]);
        const tone = p + (deep[k] - p) * max(0, 0.62 - front * 1.26);
        px[t + k] = tone + m + sh + (k > 0 ? 54 : 31) * rim;
      }
      px[t + 3] = 255 * min(1, d * r * 0.44);
    }
  }
  c.putImageData(data, 0, 0);
}
const absY = (y) => (y < 0 ? y * y : 0.32 * y * y);
function cap(c) {
  for (let j = 0; j < 6; j++) {
    place(c, 0, 0, (j * TAU) / 6, 0.77 + 0.22 * cos(1.9 * j), () => {
      brush(
        c,
        'M-6 1Q-12 -13 2 -31Q10 -11 6 2Z',
        wash(c, -4, -5, 7, -19, pine, '#618330', '#bdb948'),
        ink,
        1.6,
      );
    });
  }
  spot(c, 0, 0, 8, '#694115', pine, 2);
  dash(c, -1, -3, 4, -24, pine, 8.2);
  dash(c, -1, -3, 4, -24, '#9b9937', 3.1);
}
export function botany() {
  const leaves = pigments.map((_, j) =>
    paper(
      198,
      138,
      (c) => {
        c.translate(16, 69);
        blade(c, j);
      },
      1.11,
    ),
  );
  const flowers = [0, 1, 2].map((j) => print(152, 152, (c) => flower(c, j)));
  const n = 246;
  const fruits = [];
  const rind = (j) => (fruits[j] ??= paper(n, n, (c) => mandarin(c, n, j, 63254 + j)));
  const sepal = print(76, 76, cap);
  return {
    leaf(c, x, y, a, l, j = 0, wide = 1) {
      const k = l / 176;
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.drawImage(leaves[j % leaves.length], -16 * k, -69 * k * wide, 198 * k, 138 * k * wide);
      c.restore();
    },
    flower(c, x, y, r, a = 0, j = 0) {
      place(c, x, y, a, r / 65, () => flowers[j % 3](c));
    },
    fruit(c, x, y, r, j = 0, a = 0, down = false) {
      const lemon = j % 4 === 3;
      c.save();
      c.translate(x, y);
      if (lemon) c.scale(0.87, 1.08);
      const k = r * 1.046;
      c.drawImage(rind(lemon ? 1 : 0), -k, -k, 2 * k, 2 * k);
      c.rotate(a);
      c.scale(r / 100, r / 100);
      if (!down) sepal(c, -2, lemon ? -86 : -82);
      else spot(c, 2, 76, 5.78, peel, cream, 2);
      c.restore();
    },
  };
}
