/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Staghorns, rosettes, tube sponges and a shelter for juvenile fish.
// Taller colonies follow the two sides of a gully.
import { random, sin, cos, min, max, mix, clip, oval, wash, brush, bloom, place, TAU } from './paintbox.js';
import { tile, bubbles, glint, pulse } from './tide.js';
import { colony, plates, seaFan } from './staghorn.js';
import { swim } from './fish.js';

function rock(c) {
  const r = random(67361);
  const block = wash(c, 0, -96, 0, 40, '#1f9e98', '#096f73', '#123354', '#061536');
  oval(c, 0, 16, 168, 96, block);
  for (let j = 0; j < 63; j++) {
    const x = r() * 244 - 122,
      y = (x * x) / 390 - 49 + r() * 78;
    oval(
      c,
      x,
      y,
      28 + r() * 37,
      24 + r() * 26,
      bloom(c, x - 14, y - 21, 63, '#147882', '#0d596b', '#09315c', '#07193d'),
      r(),
    );
  }
  for (let j = 0; j < 38; j++) {
    place(c, r() * 249 - 123, -37 + r() * 67, (r() - 0.5) * 0.73, 0.6 + r() * 0.81, () => {
      for (let k = 0; k < 5; k++) {
        const a = k * 1.76;
        oval(c, cos(a) * 7, sin(a) * 8, 6, 12, j % 2 ? '#123773' : '#264680', a);
        oval(c, cos(a) * 6, sin(a) * 6, 4, 7, '#996aa9', a);
        oval(c, cos(a) * 6, sin(a) * 6, 2, 4, '#ffb5a2', a);
      }
    });
  }
}
function tubes(c) {
  const r = random(844);
  for (let j = 0; j < 9; j++) {
    const x = 95 * cos(j * 2.37),
      y = -97 + r() * 91;
    const a = (0.49 * x) / 95;
    place(c, x, y, a, 0.5 + r() * 0.84, () => {
      const curve = 'M-17 -61L19 -61Q11 -1 21 76L-24 73Q-10 20 -17 -61Z';
      brush(
        c,
        curve,
        wash(c, -19, -30, 22, -27, '#235289', '#8769ce', '#935cc5', '#3c468b', '#083461'),
        '#462961',
        1.9,
      );
      for (let m = 0; m < 13; m++) oval(c, r() * 21 - 11, r() * 94 - 54, 1.5, 3.1, '#ffb9b27e');
      oval(c, 0, -61, 19, 10, wash(c, 5, -73, -4, -48, '#142056', '#692c76', '#ce51a2'), 0, '#ff9da5', 4.1);
      oval(c, -4, -55, 10, 1.8, '#fff1bb');
    });
  }
}
const stone = tile(-191, -104, 382, 228, rock, 1.37),
  pipes = tile(-191, -214, 382, 349, tubes, 1.19);
const greens = [
  colony(109, 'rose'),
  colony(892, 'butter'),
  colony(1214, 'aqua'),
  colony(59, 'bone'),
  colony(568, 'grape'),
];
const tables = [plates(472, 'rose'), plates(353, 'butter')];
const nets = [seaFan(582, 'grape'), seaFan(58, 'rose')];
const KELP = 9;
function weeds(c, t, r) {
  for (let j = 0; j < KELP; j++) {
    const x = 104 * (r() - 0.5),
      y = r() * 20 - 10;
    const f = (r() - 0.5) * 101 + 12 * sin(t * 1.5 + j * 0.4);
    const h = 69 + r() * 75;
    const p = new Path2D();
    p.moveTo(x - 5, y);
    p.quadraticCurveTo(x + f, y - h * 0.42, x + f * 0.87, y - h);
    p.quadraticCurveTo(x + f + 7, y - h * 0.47, x + 5, y);
    brush(c, p, j % 2 ? '#38c0b5' : '#007d91', '#159b98', 1.36);
  }
}
function easy(c, x, y, k, fn, a = 0) {
  place(c, x, y, a, k, () => fn(c));
}
function edge(c, k, which) {
  easy(c, which ? 64 : 29, which ? -99 : -92, k * (which ? 0.87 : 0.82), nets[+which], which ? 0.11 : -0.14);
  easy(c, 88, -52, k * 0.82, greens[2], 0.35);
  easy(c, 14, -44, k * 0.95, greens[+which], -0.18);
  easy(c, -13, -6, k, stone);
  easy(c, which ? 62 : 92, which ? -12 : 11, k * 0.79, tables[+which], 0.11);
  easy(c, 12, 9, k * 0.84, pipes);
  easy(c, 104, 58, k * 0.95, stone);

  easy(c, 136, 62, k * 0.85, greens[+!which], -0.24);
  easy(c, 54, 81, k * 0.76, greens[+which + 2], 0.24);
  easy(c, 190, 113, k * 0.77, tables[+!which], 0.17);
  easy(c, -18, 114, 0.94 * k, greens[+which + 3], -0.43);
  easy(c, 110, 182, k * 1.23, stone);
}
export function ledge(c, t, w, deep = 0.97) {
  const n = max(2, Math.ceil(w / 205));
  const r = random(4728);
  for (let j = 0; j < n; j++) {
    const x = ((j - (n - 1) * 0.5) * w) / n,
      y = 37 - r() * 54;
    const k = 0.56 + deep * r() * 0.48;
    oval(c, x, y + 47, 62, 57, bloom(c, x, y - 6, 65, '#258f86', '#0e5667', '#102d4b'));
    easy(c, x, y, k, greens[(j + 2) % 5], (r() - 0.5) * 0.58);
    easy(c, x, y + 57, 0.96, stone);
    if (j % 2) easy(c, x - 36, y + 70, k, tables[j % 3 ? 0 : 1]);
    else easy(c, x + 44, y + 75, k * 0.76, pipes);
    easy(c, x + 54, y + 113, k * 1.1, greens[(j + 4) % 5], (r() - 0.5) * 0.6);
  }
}
function shoals(s, y, h, bud) {
  const { c, t, W } = s;
  const side = W < h;
  const cycle = t * 0.44;
  const k = min(W * 0.00081, h * 0.00104);
  const d = (side ? 0.068 : 0.043) * W;
  const fish = (x, dy, dir, size, phase, what) => {
    const a = cycle + phase;
    // A school shies away from a sprouting branch. Nearby fish feel
    // it first, then a ripple travels through the younger ones.
    const near = bud && !s.calm ? x - bud.x : 0;
    const startle =
      bud && !s.calm
        ? pulse((t - bud.start - 0.17 - 0.35 * Math.abs(near)) / 0.89) * clip(1.12 - Math.abs(near) * 1.8)
        : 0;
    const px = x * W + cos(a) * d + (near < 0 ? -1 : 1) * h * 0.074 * startle,
      py = y + dy * h - sin(a) * h * 0.031 - h * 0.063 * startle;
    place(c, px, py, dir * (0.143 * sin(a * 1.79) + 0.25 * startle), k * size, () => {
      c.scale(dir, 1);
      swim(c, t + phase + 0.43 * startle, what, 0.77 + 0.18 * sin(a * 3) + 0.2 * startle);
    });
  };
  fish(side ? 0.777 : 0.832, side ? 0.057 : 0.038, 1, side ? 1.18 : 0.96, 1.2, 'angel');
  fish(0.56, side ? 0.13 : 0.208, 1, 0.63, 0.8, 'clown');
  fish(side ? 0.33 : 0.223, side ? 0.074 : 0.089, -1, side ? 1.55 : 1.07, 2.21, 'clown');
  if (!side) fish(0.108, -0.112, -1, 0.61, 3.48, 'tang');
}
const MAX_GROWTH = 7;
export function nursery() {
  const stems = [];
  let shade = 0,
    old;
  const foreground = document.createElement('canvas');
  const plate = foreground.getContext('2d', { willReadFrequently: true });
  // The ledge itself is rock. Keep one full-width impression, and move the fronds separately.
  function floor(s, base, k, offset) {
    const { c, W, t } = s,
      // Small changes in browser chrome should not churn the reef.
      wide = W / k,
      width = wide <= 1250.001 ? Math.ceil(wide - 0.001) : Math.ceil(wide / 64) * 64;
    if (width !== old) {
      old = width;
      const density = s.low
        ? min(1, Math.sqrt(405000 / (width * 550)))
        : min(1.51, Math.sqrt(1050000 / (width * 550)));
      const x = Math.ceil(width * density),
        y = Math.ceil(550 * density);
      if (foreground.width !== x) foreground.width = x;
      if (foreground.height !== y) foreground.height = y;
      plate.setTransform(x / width, 0, 0, y / 550, x / 2, (y * 355) / 550);
      plate.lineCap = plate.lineJoin = 'round';
      plate.clearRect(-width * 0.5, -355, width, 550);
      ledge(plate, t, width);
      for (let d = 0; d < 2; d++) {
        place(plate, (d - 0.5) * width, -offset, 0, 1, () => {
          plate.scale(d ? -1 : 1, 1);
          edge(plate, 1, d);
        });
      }
    }
    c.drawImage(foreground, (W - width * k) * 0.5, base - 355 * k, width * k, 550 * k);
    for (let d = 0; d < 2; d++) {
      place(c, d * W, base - offset * k, 0, k, () => {
        c.scale(d ? -1 : 1, 1);
        place(c, 151, 75, 0.35, 0.68, () => weeds(c, t, random(d ? 78 : 784)));
      });
    }
  }
  return {
    grow(s, x, y) {
      if (stems.length >= MAX_GROWTH) stems.shift();
      // Look near the tap for bare rock. Repeated taps in the same place,
      // including the caption key, give each branch room to grow.
      const px = clip(x / s.W);
      let where = px;
      const gap = min(0.12, 151 / s.W);
      for (let i = 1; i <= 2 * MAX_GROWTH; i++) {
        if (stems.every((b) => Math.abs(b.x - where) >= gap * 0.9)) break;
        const u = px + Math.ceil(i / 2) * gap * (i % 2 ? 1 : -1);
        if (u >= 0 && u <= 1) where = u;
      }
      const v = shade++;
      stems.push({
        start: s.t,
        x: where,
        y: y / s.H,
        source: px,
        shade: v % greens.length,
        span: 1.31 + 0.27 * sin(v * 5.4),
        lean: 0.21 * cos(v * 2.3),
      });
    },
    draw(s, horizon, foot) {
      const { c, W, t } = s;
      if (foot < -12 || horizon > s.H) return;
      const compact = W < s.H * 0.92;
      const k = min(W / (compact ? 552 : 1250), s.H / 754);
      const offset = compact ? 46 : 33;
      const base = foot - (compact ? 52 : 81) * k;
      floor(s, base, k, offset);
      for (const b of stems) {
        const x = mix(29, W - 29, b.x),
          age = s.calm ? 1 : clip((t - b.start) / 1.07);
        if (age < 1) {
          const v = clip(age * 1.52);
          const y = mix(b.y * s.H, base - 29 * k, v * v);
          const seed = mix(b.source * W, x, v);
          glint(c, seed, y, 49 * k, 1 - v);
          for (let j = 0; j < 8; j++) {
            const a = (j * TAU) / 8 + v * 0.67;
            const v1 = 12 + v * 72;
            oval(c, seed + cos(a) * v1, y + sin(a) * v1, 3.6 * (1 - v), 4.1 * (1 - v), '#feffc2');
          }
        }
        place(c, x, base + 49 * k, b.lean + 0.092 * sin(t * 0.39 + x), k * b.span, () => {
          greens[b.shade](c, age);
          if (age < 1) {
            bubbles(c, 0, -44, t, 6);
            glint(c, 5, -115 * age, 35, pulse(age));
          }
        });
      }
      const mid = foot - (compact ? 245 : 265) * k;
      shoals(s, mid, min(s.H, (compact ? 560 : 715) * k), stems[stems.length - 1]);
      for (let i = 0; i < 2; i++) {
        place(c, W * (i ? 0.91 : 0.17), base - 66 * k, 0, k, () => bubbles(c, 0, 0, t + i, 5, 266));
      }
    },
  };
}
