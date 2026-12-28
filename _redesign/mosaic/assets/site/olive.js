/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Floating rose petals and two overhanging branches.
import {
  sin,
  cos,
  PI,
  TAU,
  clip,
  min,
  max,
  oval,
  brush,
  line,
  bloom,
  wash,
  shadow,
  place,
  random,
} from './paintbox.js';
import { plate, lay } from './artisan.js';
import { gold, pale, night } from './stones.js';

// Leaves sit above the tile work, so their shadows and the reflections
// on their waxy skin do not travel with the deeper courses of stone.
function leaf(c, bent, light = 0) {
  const shape = 'M-1 0 C25 -19 39 -18 79 0 C53 13 25 22 -1 0 Z';
  const green = light
    ? ['#618336', '#b0c73d', '#9cac29', '#71912a']
    : ['#154c38', '#598738', '#598135', '#365622'];
  brush(c, shape, wash(c, 0, 0, 78, 6, ...green), '#162d26', 1);
  brush(c, 'M0 0 Q35 4 79 0 C53 13 25 22 0 0', '#1238347a');
  line(c, 'M3 -1 Q36 3 77 0', '#dec860ab', 1.3);
  for (let i = 0; i < 5; i++) {
    const x = 13 + i * 10;
    line(c, 'M' + x + ' .5 l14 -' + (8 - sin(i * 0.7)), '#eaf4ae42', 0.8);
  }
  if (bent) {
    oval(c, 46, -4.8, 3.7, 2.9, '#ecf8b244', 0, '#e6efae9d', 0.92);
    oval(c, 45, -6, 1.5, 0.9, '#ffffff');
  }
}

function spray(p, c) {
  c.save();
  shadow(c, 13, 14, 25, '#0a292aaa');
  line(c, 'M5 15 Q112 57 283 21', '#2c2d21', 8);
  line(c, 'M5 13 Q112 57 283 21', '#917236', 4);
  const r = random(403);
  for (let j = 0; j < 7; j++) {
    const x = 27 + j * 40,
      y = 15 + 20 * sin(j * 0.47);
    for (let k = 0; k < 2; k++) {
      const side = k ? 1 : -1;
      place(c, x, y, side * (0.56 + r() * 0.71) - (0.36 * j) / 7, 0.97 + r() * 0.6 - j * 0.068, () =>
        leaf(c, j % 3 === 2, j % 3 === 0 || k === 0),
      );
      if ((j + k) % 3 === 2) {
        oval(
          c,
          x + 10,
          y + 4 * k,
          19,
          13,
          bloom(c, x + 5, y - 1, 24, '#dfcab2', '#412e4c', '#151e26'),
          -0.42,
          night,
          1,
        );
        oval(c, x + 6, y - 3, 4.5, 1.5, '#ede4bc80', -0.42);
      }
    }
  }
  place(c, 256, 25, -0.17, 0.96, () => leaf(c, true, 1));
  c.restore();
}

function rosette(p, c) {
  for (let j = 0; j < 3; j++) {
    const n = 9 - j;
    for (let i = 0; i < n; i++) {
      const r = (TAU * i) / n + 1.34 * j;
      place(c, 0, 0, r, 1 - j * 0.23, () => {
        const red = wash(c, 0, 0, 0, -56, '#8a222b', '#cd3a38', '#f56448', '#ff9564');
        brush(c, 'M-4 0 C-48 -23 -21 -59 2 -51 C21 -55 35 -37 3 0 Z', red, '#9e2a2c', 1.2);
        line(c, 'M-5 -9 Q-22 -35 -6 -47', '#ffb37a80', 1.6);
      });
    }
  }
  oval(c, 0, 0, 9, 9, gold);
  for (let k = 0; k < 26; k++) {
    const d = 4 + p.r() * 9;
    oval(c, d * cos(k * 1.74), d * sin(k * 1.74), 1.8, 1.8, k % 4 ? pale : '#87412a');
  }
}

export function garland(rate) {
  return {
    olive: plate(-32, -145, 419, 343, rate, spray),
    rose: plate(-61, -61, 122, 122, rate, rosette),
    petal: plate(-20, -26, 38, 50, rate, (_, c) => {
      brush(
        c,
        'M-9 21Q-20 -17 -4 -20 Q17 -27 16 -4 Q10 18 -9 21',
        wash(c, -14, 14, 6, -15, '#ffd498', '#fb714c', '#b42e2d'),
        '#8c2a36',
        1.2,
      );
      line(c, 'M-8 16 Q-4 11 6 6', '#ffc183', 1.6);
    }),
  };
}
export function canopy(c, b, w, h, u, t) {
  const size = min(w, h);
  const k = min(1.6, max(0.7, size / 690));
  const still = clip(1 - u * 2);
  // The two overhanging boughs swing by their stems. On a small screen
  // keep clear of the links and of the title near the middle of the pool.
  const lift = still * min(0, h - w * 1.3) * 0.043;
  lay(c, b.olive, -14, h * 0.025 + lift - (1 - still) * 150 * k, 0.37 + 0.042 * sin(t * 0.61), k);
  lay(
    c,
    b.olive,
    w + 22,
    h * 0.96 - lift + (1 - still) * 156 * k,
    PI + 0.39 + 0.037 * cos(t * 0.58),
    k * 0.92,
  );
  const side = w / h < 1.14;
  for (let j = 0; j < 24; j++) {
    const edge = j % 2;
    const p = (0.0009 * t + j * 0.2391 + 2 - u * 0.94) % 1;
    const x = w * (edge ? 0.94 : 0.05) + k * (29 * sin(j * 1.79 + t * 0.17) + 12 * cos(j * 0.16 + t * 0.11));
    const y = p * (h + 144) - 70;
    const s = k * (0.36 + 0.32 * sin(j * 24.6) ** 2);
    const r = j * 17.42 + 0.134 * t;
    const object = j % 8 ? b.petal : b.rose;
    if (side && Math.abs(y - h * 0.47) < w * 0.34 && still > 0.4) continue;
    oval(c, x + 7 * s, y + 13 * s, (j % 8 ? 21 : 53) * s, (j % 8 ? 13 : 47) * s, '#001a2f4d', r);
    lay(c, object, x, y, r, s);
  }
}
