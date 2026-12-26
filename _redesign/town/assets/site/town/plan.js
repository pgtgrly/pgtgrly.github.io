/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The plan of the town: where the roads, the blocks and the ten letters go, and what is painted over the shops.
import { rng, T } from './make.js';
import { write, ink } from '../kit/strokes.js';

export const F = 3.1;
export const ROAD = 8.6;
export const WORDS = [
  'Filter Coffee',
  'Tailor',
  'Books',
  'Cycle Repair',
  'Bakery',
  'Dosa Corner',
  'Sweets',
  'Flowers',
  'Tiffin Room',
  'Chai',
  'Fresh Juice',
  'Medicals',
  'Photo Studio',
  'Hardware',
  'Saloon',
  'Music School',
  'Stationery',
  'Old Paper Mart',
  'Keys',
  'Umbrellas',
  'Carrom Club',
  'Electricals',
  'Provisions',
  'Opticals',
  'Sarees',
  'Mangoes',
  'Tender Coconut',
  'Watch Repair',
  'Kites',
  'Ice Cream',
  'Typing',
  'Idli Vada',
];
const INKS = [
  ['#f3c21c', '#7a1410'],
  ['#0f5c8f', '#fff3d8'],
  ['#b3261e', '#ffe9b0'],
  ['#f6efdc', '#16406b'],
  ['#1c6b3c', '#ffe37a'],
  ['#fff', '#c21f1f'],
  ['#1a1a1c', '#ffcf33'],
  ['#e8641b', '#fff'],
  ['#6c1f55', '#ffd9ec'],
  ['#0d8078', '#fffbe6'],
];
export function signs() {
  // hand-painted shop boards, four across and eight down
  const c = document.createElement('canvas'),
    w = 512,
    h = 128;
  c.width = w * 4;
  c.height = h * 8;
  const x = c.getContext('2d'),
    r = rng(12);
  WORDS.forEach((s, i) => {
    const X = (i % 4) * w,
      Y = (i >> 2) * h,
      [bg, fg] = INKS[(i * 7) % INKS.length];
    x.fillStyle = bg;
    x.fillRect(X, Y, w, h);
    x.strokeStyle = fg;
    x.lineWidth = 5;
    x.strokeRect(X + 8, Y + 8, w - 16, h - 16);
    const t = write(s, { gap: 0.3 }),
      k = Math.min((w - 70) / t.box.w, 62);
    if (i % 3 === 0) {
      x.save();
      x.strokeStyle = 'rgba(0,0,0,.35)';
      ink(x, t, X + w / 2 + 4, Y + h / 2 + 4, k, 60, 13);
      x.restore();
    }
    x.strokeStyle = fg;
    ink(x, t, X + w / 2, Y + h / 2, k, 60, i % 4 === 1 ? 9 : 12);
    for (let j = 0; j < 260; j++) {
      x.fillStyle = `rgba(${r() < 0.5 ? '60,45,30' : '230,225,210'},${r() * 0.13})`;
      x.fillRect(X + r() * w, Y + r() * h, r() * 26, r() * 3 + 1);
    }
  });
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.NoColorSpace;
  t.anisotropy = 8;
  return t;
}
export function layout(narrow) {
  const [W, H, t, gap] = narrow ? [15.4, 29, 4.5, 2.6] : [18, 22, 4.5, 3.2],
    name = 6 * W + 5 * gap,
    hw = name / 2 + 4,
    A1 = -3.5,
    A0 = A1 - H - 5.5,
    B0 = A1 + ROAD,
    B1 = B0 + H + 5.4,
    D = 44,
    L = { W, H, t, gap, name, hw, A0, A1, B0, B1, narrow, cols: {}, rows: {} };
  L.x = [
    [-hw - 2 * ROAD - 96, -hw - 2 * ROAD - 48],
    [-hw - ROAD - 48, -hw - ROAD],
    [-hw, hw],
    [hw + ROAD, hw + ROAD + 48],
    [hw + 2 * ROAD + 48, hw + 2 * ROAD + 96],
  ];
  L.z = [
    [A0 - 3 * ROAD - 3 * D, A0 - 3 * ROAD - 2 * D],
    [A0 - 2 * ROAD - 2 * D, A0 - 2 * ROAD - D],
    [A0 - ROAD - D, A0 - ROAD],
    [A0, A1],
    [B0, B1],
    [B1 + ROAD, B1 + ROAD + D],
    [B1 + 2 * ROAD + D, B1 + 2 * ROAD + 2 * D],
    [B1 + 3 * ROAD + 2 * D, B1 + 3 * ROAD + 3 * D],
  ];
  L.end = [L.x[0][0] - ROAD, L.x[4][1] + ROAD, L.z[0][0] - ROAD, L.z[7][1] + ROAD];
  return L;
}
