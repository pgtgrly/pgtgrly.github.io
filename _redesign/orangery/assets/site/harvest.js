/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A page of botanical studies, a packing case and a snail in the path of a rolling orange.

import {
  TAU,
  PI,
  min,
  max,
  sin,
  cos,
  ease,
  random,
  place,
  oval,
  wash,
  bloom,
  brush,
  line,
} from './paintbox.js';
import { cream, peel, bark, ink, pine, spot, box, hoop, print, dash, pool, scattering } from './palette.js';

function segment(c, a, b, j, rand) {
  const orange = j % 2 ? '#fa901b' : '#ec631c';
  c.beginPath();
  c.arc(0, 0, 88, a, b);
  c.arc(0, 0, 9, b, a, true);
  c.closePath();
  c.fillStyle = bloom(c, 0, 0, 89, '#ffca37', orange, '#e95217');
  c.fill();
  c.save();
  c.clip();
  for (let k = 0; k < 35; k++) {
    const r = 10 + rand() * 83;
    const t = a + (b - a) * rand();
    oval(
      c,
      r * cos(t),
      r * sin(t),
      3.2 + 9 * rand(),
      0.8 + 1.04 * rand(),
      k % 5 ? '#fff1a575' : '#8d420c52',
      t - 0.14 + 0.35 * rand(),
    );
  }
  c.restore();
  if (j % 3 === 0) {
    const t = (a + b) / 2;
    oval(c, 43 * cos(t), 43 * sin(t), 9, 4.2, cream, t + 0.13, peel, 1.5);
  }
}
function cross(c) {
  spot(c, 0, 0, 111, wash(c, 12, -109, -11, 110, '#faa426', '#eb6a11', '#b23b05'), bark, 3);
  spot(c, 0, 0, 101, '#ffedbc', '#fff7e3', 3);
  const rand = random(22902);
  for (let j = 0; j < 293; j++) {
    const a = j * 2.3911;
    const r = 101 + rand() * 9;
    spot(c, r * cos(a), r * sin(a), 0.42 + rand() * 1.26, j % 3 ? '#ef6111' : '#ffcf60');
  }
  for (let j = 0; j < 10; j++) {
    const a = (j * TAU) / 10;
    segment(c, a + 0.023, a + TAU / 10 - 0.015, j, rand);
  }
  spot(c, 0, 0, 8, cream, '#cd7d2e', 1);
}
function plate(c, plant) {
  box(c, -211, -229, 422, 459, 12, '#632e15', '#422815', 6);
  box(c, -204, -222, 407, 446, 10, '#a6552e', '#e49a49', 3);
  for (let j = 3; j >= 0; j--) {
    place(c, j - 3, j * 1.7 - 5, j * 0.015, 1, () => {
      box(
        c,
        -189,
        -216,
        378,
        428,
        4,
        wash(c, -211, 100, 132, 0, '#c19153', '#f9e9ba', cream, '#f1dca6'),
        '#b88747',
        2,
      );
    });
  }
  box(c, -166, -191, 334, 376, 1, '#fff6ce84', '#ab8048', 1.5);
  box(c, -159, -184, 320, 361, 1, '#fdf0c566', '#ba9b5f', 0.91);
  for (let j = 0; j < 6; j++) {
    hoop(c, -190, j * 69 - 173, 6.7);
    dash(c, -212, j * 69 - 177, -190, j * 69 - 173, '#442313', 6);
    dash(c, -212, j * 69 - 177, -190, j * 69 - 173, '#ecc078', 2.6);
  }
  c.fillStyle = ink;
  c.font = 'italic 720 30px "Playfair Display", Georgia';
  c.textAlign = 'center';
  c.fillText('Citrus', 9, -139);
  dash(c, -117, -122, 116, -122, '#be9058', 1.04);
  place(c, -20, -9, -0.35, 0.88, () => cross(c));
  plant.leaf(c, 61, 8, -1.37, 126, 1, 0.69);
  plant.leaf(c, 61, 8, -0.86, 107, 4, 0.71);
  plant.flower(c, 81, 25, 51, 0.67, 0);
  plant.flower(c, 112, 64, 21, -1, 2);
  for (let j = 0; j < 9; j++) {
    const x = -101 + j * 24;
    spot(
      c,
      x,
      122,
      7.22,
      ['#552d1d', '#8a411e', '#ca4a10', '#ec710d', '#eda315', '#fdc83f', '#c2b747', '#718534', pine][j],
      ink,
      0.8,
    );
  }
  dash(c, -108, 147, 103, 147, '#ad8555', 1);
  scattering(c, 412, 6532, 336, 381, 0.07);
}
function plank(c, y, w, t, r) {
  const x = -w / 2;
  box(c, x, y, w, t, 4, wash(c, x, y, x, y + t, '#fbce77', '#c38038', '#d89e50', '#a96232'), '#5f2b14', 3.5);
  c.save();
  c.beginPath();
  c.rect(x + 3, y + 2, w - 6, t - 4);
  c.clip();
  for (let j = 0; j < 23; j++) {
    const X = x + w * (r() - 0.1),
      Y = y + t * r(),
      L = 42 + r() * w * 0.48,
      d = 9 * (r() - 0.5);
    line(
      c,
      'M' + X + ' ' + Y + 'q ' + L / 3 + ' ' + d + ' ' + L + ' ' + (d + 2.4),
      j % 3 ? '#6c351378' : '#ffe09b88',
      r() * 2.84,
    );
  }
  c.restore();
  dash(c, x + 4, y + 3, w / 2 - 4, y + 3, '#ffe097', 2.82);
  for (const d of [-1, 1]) {
    const X = (w / 2 - 24) * d;
    for (const Y of [y + t * 0.26, y + t * 0.74]) {
      spot(c, X, Y, 5.2, '#503927', bark, 1);
      spot(c, X - 1, Y - 2, 2.42, '#cbbea0');
    }
  }
}
function crate(c, plant) {
  const r = random(35761);
  plank(c, -87, 458, 99, r);
  for (let j = 0; j < 14; j++) {
    const row = j < 5 ? 0 : j < 9 ? 1 : 2;
    const x = (row === 1 ? -153 : -175) + (row === 1 ? j - 5 : j % 9) * (row === 1 ? 104 : 86);
    const X = x + (r() - 0.5) * 30,
      y = -125 + row * 70 + r() * 31;
    const R = 54 + r() * 19;
    if (row === 0 || row === 2) plant.leaf(c, X, y - 12, -2.92 + r() * 2.63, R * 1.77, j);
    plant.fruit(c, X, y, R, j * 3, (r() - 0.5) * 2.28);
    if (j % 4 === 1) plant.leaf(c, X, y - R * 0.82, -3.1 + r() * 3, R * 1.56, j + 2);
  }
  for (const d of [-1, 1]) {
    const X = d * 199;
    box(
      c,
      X - 25,
      -21,
      51,
      224,
      5,
      wash(c, X - 25, 0, X + 25, 0, '#d6954a', '#78411f', '#653417'),
      bark,
      3.3,
    );
  }
  for (let j = 0; j < 3; j++) plank(c, j * 67 - 9, 473, 59, r);
  // A foxed greengrocer's label pasted across two slats.
  place(c, 0, 89, 0.038, 1, () => {
    oval(c, 3, 5, 130, 81, '#44220e8e');
    oval(c, 0, 0, 130, 81, cream, -0.02, '#954824', 3);
    oval(c, 0, 0, 119, 70, pine, 0, '#c89c4a', 3);
    for (let j = 0; j < 56; j++) {
      const a = (j * TAU) / 56;
      spot(c, 111 * cos(a), 63 * sin(a), 1.7, '#f5c551');
    }
    for (const d of [-1, 1]) {
      plant.leaf(c, d * 17, 12, d < 0 ? -2.85 : -0.36, 78, 1);
      plant.leaf(c, d * 14, 8, d < 0 ? -2.63 : -0.67, 55, 3);
    }
    place(c, 0, 0, 0, 0.419, () => cross(c));
  });
  plant.leaf(c, -131, -66, 2.7, 135, 5);
  plant.flower(c, -177, -47, 38, 0.84);
}
function shell(c) {
  const path = new Path2D();
  for (let j = 0; j < 185; j++) {
    const a = 0.091 * j - 5.571;
    const r = 2.4 * Math.exp(j * 0.018);
    path.lineTo(r * cos(a), r * sin(a));
  }
  spot(c, 0, 0, 63, bloom(c, -26, -28, 99, '#ffe68d', '#c86221', '#793717', '#462817'), bark, 3);
  c.save();
  c.beginPath();
  c.arc(0, 0, 62, 0, TAU);
  c.clip();
  for (let j = 0; j < 47; j++) {
    const a = (j * TAU) / 47;
    line(
      c,
      'M0 0 Q ' + 38 * cos(a - 0.25) + ' ' + 38 * sin(a - 0.25) + ' ' + 67 * cos(a) + ' ' + 67 * sin(a),
      j % 3 ? '#772c1276' : '#ffd09570',
      1.4,
    );
  }
  line(c, path, bark, 12);
  c.translate(-0.3, -3);
  line(c, path, '#f5b852', 5);
  oval(c, -32, -36, 16, 5.5, '#ffe496a6', -0.68);
  c.restore();
}
function mollusc(c, t, hide, snail) {
  const lean = sin(t * 1.26) * 0.09;
  const k = 1 - hide * 0.89;
  place(c, 27, 11, lean, 1, () => {
    c.scale(k, k);
    brush(
      c,
      'M-52 -8 Q-6 -6 27 -30 Q36 -73 68 -58 C102 -42 92 -22 77 -11 Q62 -2 50 8 Q32 17 -35 11 Z',
      wash(c, 12, -70, 24, 14, '#d2ce7a', '#aaa54a', '#736e26'),
      bark,
      3,
    );
    for (let j = 0; j < 2; j++) {
      const x = 44 + 27 * j,
        X = x + 17 * (j * 2 - 1) + sin(t * 2 + j) * 6,
        y = -87 - 11 * j + 7 * cos(t + j);
      dash(c, x, -48, X, y, bark, 8);
      dash(c, x, -48, X, y, '#ada855', 4);
      spot(c, X, y, 9, ink, bark, 1.28);
      spot(c, X - 3, y - 3, 2.89, cream);
    }
  });
  brush(c, 'M-126 14 Q-78 13 -41 -20 Q-8 -47 46 -11 Q66 16 34 22 Q-21 34 -126 21 Z', '#9e9846', bark, 3);
  dash(c, -88, 18, 25, 19, '#f1d58b', 3);
  place(c, -10, -44 + hide * 8, lean - hide * 0.19, 1, () => snail(c));
}
// The crate and the book rest on the back planks of the table.
// A line of nails follows each end rail to the near edge.
function worktop(c, r) {
  const slab = new Path2D('M-371 26H382L495 225H-495Z');
  brush(c, slab, wash(c, -154, 31, -34, 220, '#705128', '#9b642c', '#e0a65b', '#f2c776'), bark, 5);
  c.save();
  c.clip(slab);
  for (let j = 0; j < 38; j++) {
    const x = (r() - 0.5) * 922;
    dash(
      c,
      x,
      33 + j * 5.2,
      x + 44 + r() * 213,
      32 + j * 5.24,
      j % 3 ? '#642a1083' : '#ffdc94c4',
      0.65 + r() * 1.71,
    );
  }
  c.restore();
  for (let j = 1; j <= 3; j++) {
    const y = 35 + j * (29 + j * 5.44);
    const d = 371 + 0.581 * (y - 25);
    dash(c, -d, y, d, y, bark, 4);
    dash(c, -d, y + 4, d, y + 4, '#ffce80', 2.3);
    for (const p of [-1, 1]) hoop(c, p * (d - 20), y - 11, 4.2);
  }
  pool(c, -231, 159, 246, '#371505ce', 0.25);
  pool(c, 91, 119, 289, '#411a0fe8', 0.19);
  pool(c, 230, 206, 147, '#7d3b15c1', 0.33);
}
function seal(c) {
  oval(c, 0, 0, 29, 23, '#611d09a3', 0, '#b65517', 1.8);
  oval(c, -1, -2, 28, 22, cream, 0, bark, 2.7);
  oval(c, -1, -2, 24, 18, pine);
  brush(c, 'M-16 7Q-14 -15 11 -9Q10 10 -16 7Z', cream);
  dash(c, -13, 8, 6, -5, pine, 2.6);
  spot(c, 12, 3, 6, '#ffb62d', cream, 1);
}
function table(plant) {
  return print(1070, 823, (c) => {
    pool(c, 0, 327, 459, '#001615bf', 0.134);
    const r = random(8619);
    worktop(c, r);
    plank(c, 219, 995, 77, r);
    for (const d of [-1, 1]) {
      hoop(c, 415 * d, 258, 17);
      dash(c, 415 * d, 250, 415 * d, 266, bark, 2);
    }
    place(c, 143, -131, 0.173, 1.04, () => plate(c, plant));
    place(c, -227, -27, -0.047, 1, () => crate(c, plant));
    for (let j = 0; j < 5; j++) plant.leaf(c, -272, 210, 2.46 + j * 0.38, 161 - j * 13, 3 + j);
    plant.flower(c, -314, 236, 49, 0.33, 0);
    plant.flower(c, -365, 243, 25, 0.98, 1);
    for (let j = 0; j < 4; j++) plant.leaf(c, 252, 196, -0.25 + j * 0.36, 182 - j * 14, 5 + j);
    plant.fruit(c, 219, 164, 69, 3, 0.86);
  });
}
export function harvest(plant) {
  const sticker = print(71, 59, seal, 1.53);
  const bench = table(plant),
    snail = print(135, 137, shell, 1.18);
  let last = -25,
    count = 0,
    from = 0;
  const position = (s) => (s.calm ? count % 2 : from + ((count % 2) - from) * ease((s.t - last) / 1.24));
  return {
    press(s) {
      from = position(s);
      last = s.t;
      count++;
    },
    draw(s) {
      const { c } = s,
        t = s.calm ? 0 : s.t;
      bench(c);
      const u = position(s);
      const elapsed = s.t - last;
      const retreat = s.calm
        ? u
        : ease((u - 0.54) / 0.39) * (count % 2 ? 1 - ease((elapsed - 1.84) / 1.08) : 1);
      const surprise = s.calm ? 0 : ease((elapsed - 0.73) / 0.27) * (1 - ease((elapsed - 1.12) / 0.84));
      const bounce = Math.abs(sin(u * PI * 3)) * (1 - u);
      const x = -205 + 378 * u,
        y = 221 - 38 * bounce;
      const crawl = 12 * cos(t * 0.53) + 8 * sin(t * 0.27) + 17 * retreat;
      place(c, 327 + crawl, 259, 0, 1.063, () => {
        line(c, 'M-323 21 Q-213 32 -53 21', '#ffe8baa5', 4.4);
        for (let j = 0; j < 11; j++) {
          const v = 1 + cos(1.83 * t - j * 1.61);
          oval(c, -298 + 18 * j, 22 + 3 * sin(j * 0.229), 1.8 + 4 * v, 1 + 0.8 * v, '#fffbbeaf');
        }
        place(c, 4 * surprise, -11 * surprise, -0.05 * surprise, 1, () => mollusc(c, t, retreat, snail));
      });
      pool(c, x, 298, 127 - 31 * bounce, '#301902d4', 0.154);
      for (let j = 0; j < 5; j++) {
        const leaf = 1 + sin(t * 2.23 + j * 4.57);
        const lift = 0.11 * leaf + surprise * (j % 2 ? 0.39 : 1.02);
        plant.leaf(c, -220 + 66 * j, 286 - 34 * lift, -0.13 - lift, 35 + j * 3, j % 5, 0.89);
      }
      const a = 0.44 + u * (378 / 83);
      // A thin leaf flattens under the fruit and springs up on
      // the far side. Its tip never goes through the front plank.
      const angle = a - 1.28,
        upper = sin(angle) <= 0.14;
      const stemX = x + 62 * sin(a),
        stemY = y - 62 * cos(a);
      const press = min(1, max(0.08, (291 - stemY) / (21 + 107 * max(0, sin(angle)))));
      const leaf = () => {
        c.save();
        c.translate(stemX, stemY);
        c.scale(1, press);
        plant.leaf(c, 0, 0, angle, 107, 3);
        c.restore();
      };
      if (!upper) leaf();
      plant.fruit(c, x, y, 83, 0, a);
      if (upper) leaf();
      place(c, x, y, a - 0.65, 1, () => sticker(c, 31, 14));
      oval(c, x - 41, y - 42, 15, 5, '#fff9daa6', -0.72);
    },
  };
}
