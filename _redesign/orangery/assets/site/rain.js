/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last rain collects in beads against a pointed glasshouse window.

import {
  TAU,
  sin,
  cos,
  abs,
  min,
  max,
  ease,
  random,
  place,
  wash,
  bloom,
  brush,
  line,
  oval,
} from './paintbox.js';
import { cream, drop, spot, hoop, print, box, dash, pool, scattering } from './palette.js';

const bay =
  'M-401 274 V-35 Q-399 -165 -279 -211 Q-145 -242 0 -357 Q145 -242 279 -211 Q399 -165 401 -35 V274 Z';
const rim = '#0a2925';
const brass = '#e3ab49';
function wings(c) {
  // Windows in diminishing bays on either side of the glass pavilion.
  for (let i = 0; i < 9; i++) {
    const k = 1 - i * 0.041;
    const x = 126 + 34 * i;
    place(c, x, 83 - i * 5, 0, k, () => {
      box(c, -6, -36, 52, 154, 0, '#122e26', rim, 3);
      box(
        c,
        -2,
        -33,
        47,
        108,
        0,
        wash(c, 8, -36, 13, 102, '#ffb145', '#fff28d', '#f38618', '#b8471c'),
        rim,
        4,
      );
      dash(c, 20, -39, 20, 101, rim, 3.2);
      for (let j = 0; j < 3; j++) dash(c, -1, j * 27 - 3, 45, j * 27 - 3, rim, 3.8);
      line(c, 'M0 -37 Q16 -61 39 -39', rim, 10);
      brush(c, 'M-17 -39 L30 -91 L56 -33 Z', '#225045', rim, 4);
      line(c, 'M-11 -43 L27 -87 L52 -37', '#d47c37', 2.84);
      dash(c, 32, -85, 32, -107, rim, 3);
      spot(c, 32, -111, 4.6, brass, rim, 1.63);
      if (i % 2) spot(c, 16, 53, 55, bloom(c, 16, 53, 55, '#ffcb61b6', '#ffd56a00'));
    });
  }
}
function dome(c) {
  brush(
    c,
    'M-138 116 V-13 C-133 -57 -59 -101 -47 -149 H47 C59 -101 133 -57 138 -13 V116 Z',
    wash(c, -88, -141, 132, -1, '#d37234', '#f6ca66', '#fff39b', '#efa63b', '#8d431f'),
    rim,
    7,
  );
  for (let i = -5; i <= 5; i++) {
    const x = 26.5 * i,
      X = 8.53 * i;
    line(
      c,
      'M' + x + ' 130 V-13 C' + x * 0.99 + ' -58 ' + X * 1.32 + ' -99 ' + X + ' -148',
      rim,
      i % 2 === 0 ? 5.7 : 2.8,
    );
  }
  for (let j = 0; j < 3; j++) {
    const z = j * 26,
      w = 67 + 27 * j;
    line(c, 'M-' + w + ' ' + (z - 100) + ' q ' + w + ' 12 ' + 2 * w + ' 0', rim, 4.24);
  }
  for (const y of [-15, 4, 39, 77, 94]) dash(c, -138, y, 138, y, rim, y === -15 ? 13 : 5);
  dash(c, -146, -17, 146, -17, '#d19c44', 2.63);
  brush(c, 'M-39 116 V41 Q0 -21 39 41 V116 Z', '#f4d269', rim, 7);
  dash(c, 0, 15, 0, 119, rim, 4);
  dash(c, -40, 48, 40, 48, rim, 5);
  box(c, -45, -169, 90, 27, 3, '#fbe36f', rim, 6);
  for (let j = -2; j <= 2; j++) dash(c, j * 17, -166, j * 17, -139, rim, 4);
  brush(c, 'M-54 -170 Q-9 -182 -2 -222 Q8 -178 56 -170 Z', '#21564a', rim, 6);
  line(c, 'M-34 -175 Q-10 -184 -2 -215', '#f17a32', 3.3);
  dash(c, 0, -206, 0, -235, rim, 4);
  hoop(c, 0, -234, 8.5);
}
function dusk(c, window) {
  c.save();
  c.clip(window);
  c.fillStyle = wash(c, 0, -324, 0, 173, '#092d3b', '#204f5a', '#f47952', '#ffc060', '#ffd981');
  c.fillRect(-430, -385, 860, 696);
  spot(c, -212, -79, 163, bloom(c, -212, -79, 163, '#ffe085', '#ffc65cc7', '#f78e4e00'));
  spot(c, -212, -79, 66, '#fff6b3');
  const r = random(983);
  for (let j = 0; j < 55; j++) {
    const x = r() * 850 - 425,
      y = r() * 85 - 112;
    oval(c, x, y, 17 + r() * 97, 1.7 + r() * 7.2, j % 4 ? '#ffd78a75' : '#ef6a326b', 0.023);
  }
  for (let j = 0; j < 186; j++)
    spot(c, r() * 814 - 407, r() * 220 - 369, 0.62 + r() * 1.88, j % 3 ? '#ffffffaf' : '#ffeca6');
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    for (let i = 0; i < 31; i++) {
      oval(c, 171 + i * 7, r() * 44 + 75, 10 + r() * 44, 51 + r() * 116, i % 3 ? '#122b2abc' : '#304735af');
    }
    wings(c);
    c.restore();
  }
  place(c, 0, 31, 0, 1, () => dome(c));
  c.fillStyle = wash(c, 0, 110, 0, 284, '#1c3525', '#071e21', '#283a21');
  c.fillRect(-409, 115, 818, 183);
  brush(
    c,
    'M-34 121 L-225 290 H263 L33 121 Z',
    wash(c, 0, 121, 0, 292, '#f3aa48', '#86491f', '#432a1d'),
    rim,
    4,
  );
  for (let j = 0; j < 41; j++) {
    const z = r(),
      x = (r() - 0.5) * (50 + 323 * z);
    dash(
      c,
      x,
      123 + 154 * z,
      x + r() * 36 + 3,
      124 + 154 * z,
      j % 2 ? '#e4903775' : '#ffe082a5',
      1 + r() * 4,
    );
  }
  for (const d of [-1, 1])
    for (let j = 0; j < 4; j++) {
      const k = 23 * Math.pow(1.66, j);
      const x = (43 + 2 * k) * d,
        y = 113 + k * 1.34;
      pool(c, x, y, k * 0.5, '#080d06b1');
      dash(c, x, y, x, y - k * 1.07, rim, k * 0.081);
      spot(
        c,
        x,
        y - k * 1.23,
        k * 0.73,
        bloom(c, x, y - k * 1.23, k * 0.73, '#ffef9eee', '#feb83768', '#ff974100'),
      );
      spot(c, x, y - k * 1.23, k * 0.147, '#ffe083', '#2f211d', k * 0.022);
      spot(c, x, y - k * 1.26, k * 0.091, cream);
    }
  scattering(c, 22881, 23314, 827, 686, 0.082);
  c.restore();
}
function iron(c, window, plant) {
  line(c, window, rim, 49);
  line(c, window, wash(c, -401, -257, 400, 262, '#5d9058', '#2d6447', '#0d3727', '#3a5f36'), 40);
  line(c, window, '#bb8c37', 22);
  line(c, window, rim, 15);
  line(c, window, '#164531', 9);
  c.save();
  c.clip(window);
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    for (const [q, w] of [
      ['M-20 -374 Q117 -141 422 -121', 13],
      ['M203 -292 C185 -191 342 -144 259 -108 C196 -85 173 -155 206 -157 C236 -157 233 -126 220 -131', 7],
      ['M377 -179 C240 -134 244 -32 426 -27', 11],
    ]) {
      line(c, q, rim, w + 5);
      line(c, q, '#2d6344', w);
      line(c, q, '#dfa43e', 1.8);
    }
    c.restore();
  }
  c.restore();
  for (const d of [-1, 1]) {
    for (const y of [-101, 0, 105, 215]) hoop(c, d * 401, y, 8);
    place(c, d * 393, 248, 0, 1, () => {
      c.scale(d, 1);
      for (let j = 0; j < 9; j++) {
        const x = -68 * abs(cos(j * 2.73));
        plant.leaf(c, x, 0, -3.28 + j * 0.52, 128 + 51 * sin(j * 1.53), j);
      }
      plant.fruit(c, -18, -29, 76, 0, 0.25);
      plant.leaf(c, 1, -92, -2.88, 129, 4);
      plant.flower(c, -56, -4, 34, 0.22, 1);
      drop(c, -114, -112, 7.27);
      drop(c, -139, -120, 4.86);
    });
  }
  box(
    c,
    -441,
    273,
    882,
    47,
    9,
    wash(c, -11, 273, -8, 320, '#ecac54', '#70390e', '#5a2b08', '#ae6627'),
    '#381911',
    5.34,
  );
  dash(c, -421, 283, 425, 283, brass, 3.61);
  for (const d of [-1, 1]) hoop(c, 411 * d, 295, 10);
  hoop(c, 0, 298, 35);
  plant.flower(c, 0, 298, 31, 0.69);
}
function glass(c, range) {
  const r = random(972377);
  for (let j = 0; j < range; j++) {
    const x = r() * 790 - 395,
      y = r() * 653 - 365;
    const q = 1.7 + r() ** 3 * 10.4;
    drop(c, x, y, q);
    if (j % 4 === 1) drop(c, x + q * 0.83, y - 2.1 * q, q * 0.37);
  }
}
export function rain(plant) {
  const window = new Path2D(bay);
  const evening = print(838, 684, (c) => {
    c.translate(0, 40);
    dusk(c, window);
  });
  const frame = print(1057, 800, (c) => iron(c, window, plant));
  const mist = print(
    821,
    731,
    (c) => {
      c.fillStyle = wash(c, -319, -176, 371, 321, '#b1d4cfbd', '#a1c3c6a6', '#1c686f86', '#578c8793');
      c.fillRect(-411, -364, 822, 733);
      brush(c, 'M-143 -353 L117 -352 L-174 302 H-392Z', '#f8ffce26');
      brush(c, 'M145 -343 L174 -344 L-98 290 H-134Z', '#f8ffce23');
      scattering(c, 611, 24139, 830, 696, 0.18);
      glass(c, 287);
    },
    0.795,
  );
  const bead = print(36, 36, (c) => drop(c, 0, 0, 13));
  let opened = -20,
    count = 0,
    touchX = 0,
    touchY = 0;
  return {
    press(s, x, y) {
      // The glass clears where the finger met the pane. A tap on the
      // label or outside the ironwork starts in the centre of the view.
      const inside = abs(x) < 384 && abs(y) < 282;
      touchX = inside ? x : 0;
      touchY = inside ? y : 0;
      opened = s.t;
      count++;
    },
    draw(s) {
      const { c } = s,
        t = s.calm ? 0 : s.t,
        dt = s.t - opened;
      const clear = s.calm ? count % 2 : ease(dt / 0.813);
      const frost = s.calm ? count % 2 : 1 - ease((dt - 4.2) / 3.57);
      const u = clear * frost;
      evening(c, 0, -40);
      c.save();
      c.clip(window);
      const x = -187 + 178 * frost + touchX * frost * (1 - clear);
      const y = -27 - 20 * frost + touchY * frost * (1 - clear);
      const radius = 97 + 379 * u;
      c.save();
      c.beginPath();
      c.rect(-410, -364, 820, 730);
      c.moveTo(x + radius, y);
      c.arc(x, y, radius, 0, TAU);
      c.clip('evenodd');
      mist(c);
      c.restore();
      for (let j = 0; j < 64; j++) {
        const z = (j * 0.813) % 1;
        const X = z * 791 - 395 + 1.3 * sin(3 * t + j * 1.7);
        const Y = 673 * ((j * 0.6023 + t * (0.135 + 0.172 * ((j * 0.36) % 1))) % 1) - 367;
        if ((X - x) * (X - x) + (Y - y) * (Y - y) < radius * radius) continue;
        const k = 0.17 + 0.48 * ((j * 0.729) % 1);
        dash(c, X, Y, X, Y - (47 + 88 * k), '#fff8ce49', k * 4.26);
        place(c, X, Y, 0.08, k, () => bead(c));
      }
      for (let j = 0; j < 42; j++) {
        const a = j * 2.3762 + 0.029 * sin(t + j);
        const X = x + (radius + 5) * cos(a),
          Y = y + (radius + 5) * sin(a) + max(0, sin(a)) * 8.3 * (1 + sin(4 * t + j));
        if (abs(X) > 404 || Y < -390 || Y > 279) continue;
        const k = min(0.87, max(0.12, 0.42 + 0.18 * sin(3 * t + j) + 0.21 * cos(j * 0.7)));
        place(c, X, Y, 0, k, () => bead(c));
      }
      c.restore();
      frame(c);
    },
  };
}
