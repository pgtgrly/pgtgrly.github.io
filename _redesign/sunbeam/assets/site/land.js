/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A garden on Earth, cut open so that the ground shows. One picture, seen from far, from near, by day and at night:
// a leaf that the light lands on, a potato it is kept in, and a window where somebody is up late.
import {
  TAU,
  bend,
  between,
  blend,
  clamp,
  dice,
  disc,
  down,
  eyes,
  glow,
  line,
  lump,
  oval,
  shaded,
  slab,
  soft,
  thin,
  twinkle,
} from './draw.js';
import { LAND as K } from './colours.js';
import { room } from './room.js';
import { LIT, blended } from './moods.js';

// places in the picture: 0, 0 is the grass in the middle
export const LEAFLET = [-172, -118]; // the leaf that the light lands on
export const POTATO = [-150, 176];
export const PANE = [392, -128]; // the middle of the window
export const PANE_W = 92;

// `view` says what is in the middle of the window, and how many px a unit is. `n` is how late it is: 0 day, 1 night
export function land(c, s, view, n, time, lit = 0) {
  const [vx, vy, z] = view,
    { near, fire } = s,
    sheets = new Set([c, near, fire]);
  for (const q of sheets) {
    q.save();
    q.translate(s.W / 2, s.H / 2);
    q.scale(z, z);
    q.translate(-vx, -vy);
  }
  const box = { x0: vx - s.W / 2 / z, x1: vx + s.W / 2 / z, y0: vy - s.H / 2 / z, y1: vy + s.H / 2 / z };
  if (box.y0 < 0) above(c, box, n, time, z, fire);
  ground(c, near, box, n);
  if (box.y0 < 20) {
    house(c, n, time, s, z);
    for (const [i, x] of [-560, -400, 40, 180].entries()) plant(near, x, i, n, time);
  }
  under(near, box, time);
  plant(near, -150, 7, n, time, true);
  potato(near, ...POTATO, 1.5, time, 0, lit);
  if (n > 0.3) {
    // the window is what is awake
    const [px, py] = PANE;
    slab(
      fire,
      px - PANE_W / 2,
      py - PANE_W * 0.39,
      PANE_W,
      PANE_W * 0.78,
      3,
      thin('#b8703c', n * clamp((9 - z) / 4)),
    );
    disc(fire, px - 8, -232, 11, thin('#ffd98a', n));
  }
  if (lit > 0) disc(fire, ...POTATO, 40, thin('#a8702c', lit));
  for (const q of sheets) q.restore();
  const put = (x, y) => [s.W / 2 + (x - vx) * z, s.H / 2 + (y - vy) * z];
  // by day the Sun, at night the window. In the ground there is only what is in the potato
  s.mood = blended(blended(LIT.day, LIT.night, n), LIT.ground, lit);
  s.hearth =
    n < 0.5
      ? [...put(-360, -430 + n * 520), 1.1 * (1 - n * 2) * (1 - lit), 80 * z]
      : [...put(PANE[0], PANE[1]), (n * 2 - 1) * 0.8 * (1 - lit), 46 * z];
  if (lit > 0) s.lamp = [...put(...POTATO), 1.25 * lit, 62 * z];
}

function above(c, { x0, x1, y0 }, n, time, z, fire) {
  const sky = K.sky[0].map((k, i) => blend(k, K.sky[1][i], n));
  c.fillStyle = down(c, -620, 0, ...sky);
  c.fillRect(x0 - 5, y0 - 5, x1 - x0 + 10, 5 - y0 + 5);
  if (n > 0.2)
    for (let i = 0; i < 90; i++) {
      const x = between(i * 3, -1300, 1300),
        y = between(i * 7, -900, -190),
        on = n * (0.4 + 0.6 * Math.abs(Math.sin(time * between(i, 0.4, 1.6) + i)));
      if (i % 11 === 0) twinkle(c, x, y, 7, thin('#fff3d0', on));
      else disc(c, x, y, between(i, 0.8, 2), thin('#fff3d0', on));
    }
  // the Sun, where the light came from, and later the Moon
  const sx = -360,
    sy = -430 + n * 520;
  if (n < 0.95) {
    for (let i = 4; i > 0; i--) disc(c, sx, sy, 62 + i * 34 + Math.sin(time + i) * 3, thin('#fff1b0', 0.17));
    disc(c, sx, sy, 62, '#fff6cf');
    disc(c, sx, sy, 50, '#ffffff');
    disc(fire, sx, sy, 60, '#ffe9b0');
  }
  if (n > 0.05) shaded(c, -300, -120 - n * 330, 46, '#fff3d6', '#d9c1d6', null);
  const cloud = blend('#ffffff', '#4a3a96', n);
  for (let i = 0; i < 9; i++) {
    const x = ((((between(i * 5, 0, 2800) + time * between(i, 5, 11)) % 2800) + 2800) % 2800) - 1400,
      y = between(i * 9, -560, -240),
      w = between(i * 3, 60, 120);
    c.fillStyle = thin(cloud, 0.88);
    c.beginPath();
    c.roundRect(x - w, y - w * 0.13, w * 2, w * 0.28, w * 0.14);
    c.roundRect(x - w * 0.55, y - w * 0.36, w * 0.8, w * 0.44, w * 0.22);
    c.roundRect(x - w * 0.05, y - w * 0.25, w * 0.7, w * 0.36, w * 0.18);
    c.fill();
  }
  const tone = (i) => blend(K.hills[0][i], K.hills[1][i], n);
  for (let i = 0; i < 4; i++) {
    const at = (x) =>
      -176 +
      i * 44 +
      Math.sin(x * (0.0031 + i * 0.0009) + i * 2.2) * (48 - i * 8) +
      Math.sin(x * 0.009 + i) * 9;
    c.fillStyle = tone(i);
    c.beginPath();
    c.moveTo(x0 - 10, 10);
    for (let x = x0 - 10; x < x1 + 30; x += Math.max(6, 20 / Math.max(1, z * 0.5))) c.lineTo(x, at(x));
    c.lineTo(x1 + 30, 10);
    c.fill();
    if (i === 1)
      for (let k = 0; k < 5; k++)
        mill(c, -900 + k * 420 + dice(k) * 80, at(-900 + k * 420 + dice(k) * 80), n, time + k * 2, k);
    if (i >= 1)
      for (let k = 0; k < 26; k++) {
        const x = between(k * 7 + i * 40, -1300, 1300),
          r = between(k + i, 9, 17) * (0.6 + i * 0.22),
          y = at(x);
        slab(c, x - r * 0.1, y - r * 0.6, r * 0.2, r, 1, blend('#7a4a44', '#1a1748', n));
        disc(c, x, y - r * 1.2, r, blend(['#2f9a5a', '#3fae62', '#57c25f'][k % 3], '#1c3a66', n));
        disc(c, x - r * 0.25, y - r * 1.45, r * 0.5, thin('#ffffff', 0.16 * (1 - n * 0.6)));
      }
    if (i === 2)
      for (let k = 0; k < 7; k++)
        cottage(
          c,
          -1000 + k * 300 + dice(k * 3) * 120,
          at(-1000 + k * 300 + dice(k * 3) * 120) + 3,
          n,
          k,
          time,
        );
  }
}
function mill(c, x, y, n, time, k) {
  const white = blend('#ffffff', '#8f86d8', n);
  line(
    c,
    [
      [x, y + 4],
      [x, y - 86],
    ],
    4,
    white,
  );
  for (let i = 0; i < 3; i++) {
    const a = time * 0.9 + (i / 3) * TAU + k;
    line(
      c,
      [
        [x, y - 86],
        [x + Math.cos(a) * 36, y - 86 + Math.sin(a) * 36],
      ],
      4.4,
      white,
    );
  }
  disc(c, x, y - 86, 4.6, white);
}
function cottage(c, x, y, n, k, time) {
  const w = 30;
  slab(c, x - w / 2, y - 20, w, 22, 2, blend('#fff0cf', '#4a3f94', n));
  c.fillStyle = blend(['#ff7a5c', '#e2555a', '#ff9a4d'][k % 3], '#33246e', n);
  c.beginPath();
  c.moveTo(x - w * 0.66, y - 19);
  c.lineTo(x, y - 38);
  c.lineTo(x + w * 0.66, y - 19);
  c.fill();
  const on = n > 0.4 && (time * 0.1 + k) % 5 > 0.7;
  slab(c, x - 4, y - 14, 8, 8, 1.5, on ? '#ffdf7a' : blend('#5f8bd0', '#221a58', n));
}

/* ---- the house with the window ---- */
function house(c, n, time, s, z) {
  const [px] = PANE,
    wall = blend('#fff3df', '#5b4aa8', n),
    side = blend('#f2d5b5', '#46388f', n),
    roof = blend('#ff6f5e', '#8a2f78', n);
  // smoke
  for (let i = 0; i < 6; i++) {
    const k = (time * 0.13 + i / 6) % 1;
    disc(
      c,
      px + 78 + Math.sin(k * 7 + i) * 9 + k * 30,
      -318 - k * 120,
      8 + k * 17,
      thin(blend('#ffffff', '#8f86d8', n), 0.55 * (1 - k)),
    );
  }
  slab(c, px + 62, -318, 30, 80, 4, blend('#d9824f', '#5a2a78', n));
  slab(c, px + 57, -322, 40, 11, 4, blend('#b5613f', '#481f66', n));
  slab(c, px - 128, -196, 256, 200, 5, wall);
  slab(c, px + 84, -196, 44, 200, 5, side);
  c.fillStyle = roof;
  c.beginPath();
  c.moveTo(px - 156, -188);
  c.lineTo(px - 8, -304);
  c.lineTo(px + 156, -188);
  c.closePath();
  c.lineJoin = 'round';
  c.fill();
  c.fillStyle = blend('#dd4a55', '#6d2468', n);
  c.beginPath();
  c.moveTo(px + 72, -188);
  c.lineTo(px - 8, -304);
  c.lineTo(px + 156, -188);
  c.fill();
  disc(c, px - 8, -232, 15, blend('#fff3df', '#ffcf6a', n));
  disc(c, px - 8, -232, 10.5, blend('#7fc4ea', '#fff0a6', n));
  // a door, a lamp, a bicycle
  slab(c, px + 66, -78, 44, 80, 6, blend('#2f8f9a', '#1f4f78', n));
  disc(c, px + 101, -36, 3, '#ffd257');
  slab(c, px - 108, -78, 40, 34, 5, blend('#7fc4ea', '#2a1f66', n));
  line(
    c,
    [
      [px - 88, -78],
      [px - 88, -44],
    ],
    3,
    wall,
  );
  window_(c, n, time, s, z);
  bicycle(c, px + 172, -2, n);
  // a box for letters
  line(
    c,
    [
      [px - 176, 0],
      [px - 176, -38],
    ],
    5,
    '#7a4a44',
  );
  slab(c, px - 196, -58, 38, 22, 8, blend('#ff9a4d', '#8a4a78', n));
}
function window_(c, n, time, s, z) {
  const [px, py] = PANE,
    w = PANE_W,
    h = w * 0.78;
  slab(c, px - w / 2 - 8, py - h / 2 - 8, w + 16, h + 16, 7, blend('#d9824f', '#7a3f8a', n));
  c.save();
  c.beginPath();
  c.roundRect(px - w / 2, py - h / 2, w, h, 3);
  c.clip();
  room(c, px, py, w, n, time);
  c.restore();
  if (z < 7) {
    const fade = clamp((7 - z) / 3);
    c.globalAlpha = fade;
    line(
      c,
      [
        [px, py - h / 2],
        [px, py + h / 2],
      ],
      4,
      blend('#d9824f', '#7a3f8a', n),
    );
    c.globalAlpha = 1;
  }
  slab(c, px - w / 2 - 14, py + h / 2 + 6, w + 28, 9, 4, blend('#b5613f', '#5a2a78', n));
  c.globalAlpha = clamp((14 - z) / 6);
  for (let i = 0; i < 7; i++) {
    const x = px - w / 2 + 2 + i * 14.6;
    line(
      c,
      [
        [x, py + h / 2 + 7],
        [x + Math.sin(i * 2) * 2, py + h / 2 - 3],
      ],
      2.4,
      blend('#3fae62', '#1f6f68', n),
    );
    disc(c, x + Math.sin(i * 2) * 2, py + h / 2 - 5, 4, ['#ff7aa2', '#ffd257', '#ffffff'][i % 3]);
  }
  c.globalAlpha = 1;
}
function bicycle(c, x, y, n) {
  const ink = blend('#2f3f7a', '#1a1450', n);
  for (const k of [-24, 24]) {
    c.strokeStyle = ink;
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x + k, y - 15, 15, 0, TAU);
    c.stroke();
  }
  line(
    c,
    [
      [x - 24, y - 15],
      [x - 8, y - 38],
      [x + 16, y - 38],
      [x + 24, y - 15],
    ],
    3.4,
    '#ff5c66',
  );
  line(
    c,
    [
      [x - 8, y - 38],
      [x + 1, y - 14],
      [x + 16, y - 38],
    ],
    3.4,
    '#ff5c66',
  );
  line(
    c,
    [
      [x - 24, y - 15],
      [x + 1, y - 14],
    ],
    3.4,
    '#ff5c66',
  );
  line(
    c,
    [
      [x + 16, y - 38],
      [x + 14, y - 47],
      [x + 22, y - 49],
    ],
    3.4,
    ink,
  );
  line(
    c,
    [
      [x - 14, y - 42],
      [x - 3, y - 42],
    ],
    5,
    ink,
  );
}

/* ---- a potato plant ---- */
function plant(c, x, i, n, time, main = false) {
  const [dark, mid, bright] = K.leaf[0].map((k, j) => blend(k, K.leaf[1][j], n)),
    sway = Math.sin(time * 0.9 + i) * 3;
  const stems = main
    ? [
        [-62, -104],
        [-22, -118],
        [28, -150],
        [70, -96],
        [6, -178],
      ]
    : [
        [-44, -72],
        [-4, -110],
        [42, -80],
      ];
  for (const [j, [tx, ty]] of stems.entries()) {
    const top = [x + tx + sway * (-ty / 120), ty],
      mid_ = [x + tx * 0.25, ty * 0.6];
    bend(c, [x, 2], mid_, top, main ? 7 : 5.5, dark);
    for (let k = 0; k < 7; k++) {
      const f = 0.42 + (k / 7) * 0.62,
        px = (1 - f) ** 2 * x + 2 * f * (1 - f) * mid_[0] + f * f * top[0],
        py = (1 - f) ** 2 * 2 + 2 * f * (1 - f) * mid_[1] + f * f * top[1],
        way = Math.atan2(top[1] - mid_[1], top[0] - mid_[0]) + (k === 6 ? 0 : k % 2 ? 0.95 : -0.95);
      blade(
        c,
        px,
        py,
        way,
        main ? between(k + j * 7, 30, 40) : between(k + j * 7, 21, 29),
        k % 3 === 0 ? bright : k % 3 === 1 ? mid : dark,
        thin(dark, 0.75),
      );
    }
    if (j % 2 === (main ? 1 : 0))
      flower(c, top[0] + (main ? 10 : 4), top[1] - (main ? 14 : 9), main ? 11 : 8);
  }
  // the one leaf that the light lands on, in front of all others
  if (main) blade(c, LEAFLET[0] + 34, LEAFLET[1] + 18, -2.66, 78, bright, thin(dark, 0.8));
}
function blade(c, x, y, way, long, colour, vein) {
  c.save();
  c.translate(x, y);
  c.rotate(way);
  const w = long * 0.3;
  c.fillStyle = colour;
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(long * 0.25, -w * 1.35, long * 0.75, -w, long, 0);
  c.bezierCurveTo(long * 0.75, w, long * 0.25, w * 1.35, 0, 0);
  c.fill();
  c.strokeStyle = vein;
  c.lineWidth = long * 0.035;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(long * 0.9, 0);
  for (const k of [0.25, 0.45, 0.65])
    for (const d of [-1, 1]) {
      c.moveTo(long * k, 0);
      c.lineTo(long * (k + 0.15), d * w * (0.72 - k * 0.35));
    }
  c.stroke();
  c.restore();
}
function flower(c, x, y, r) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU - 1.57;
    disc(c, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, '#f3dcff');
  }
  disc(c, x, y, r * 0.42, '#ffc23d');
}

/* ---- the ground, and who lives in it ---- */
function ground(c, near, { x0, x1, y1 }, n) {
  if (y1 < -5) return;
  const deep = Math.max(y1 + 10, 700);
  K.soil.forEach((colour, i) => {
    const y = [0, 74, 236, 420, 590][i];
    c.fillStyle = colour;
    c.beginPath();
    c.moveTo(x0 - 10, deep);
    for (let x = x0 - 10; x < x1 + 30; x += 24)
      c.lineTo(x, i ? y + Math.sin(x * 0.011 + i * 3) * 13 + Math.sin(x * 0.027 + i) * 6 : 4);
    c.lineTo(x1 + 30, deep);
    c.fill();
  });
  const grass = blend(K.grass[0], K.grass[1], n);
  slab(near, x0 - 20, -5, x1 - x0 + 40, 22, 4, grass);
  for (let x = Math.floor(x0 / 26) * 26; x < x1 + 26; x += 26) disc(near, x, 14, between(x, 9, 15), grass);
}
function under(c, { x0, x1, y1 }, time) {
  if (y1 < 20) return;
  for (let i = 0; i < 90; i++) {
    const x = between(i * 3, -1100, 1100),
      y = between(i * 5, 40, 690),
      r = between(i * 7, 4, 15);
    if (x < x0 - 20 || x > x1 + 20 || Math.hypot(x - POTATO[0], y - POTATO[1]) < 110) continue;
    c.fillStyle = ['#b98a78', '#8f6a74', '#6d4f6d'][i % 3];
    soft(c, lump(x, y, r, i, { wild: 0.22, n: 7 }));
    c.fill();
    oval(c, x - r * 0.25, y - r * 0.3, r * 0.4, r * 0.2, thin('#ffffff', 0.22), -0.4);
  }
  // roots, and what hangs on them
  for (const [k, px] of [-560, -400, -150, 40, 180].entries()) {
    for (let i = 0; i < 6; i++) {
      const a = 0.45 + (i / 5) * 2.25,
        long = between(i + k * 9, 70, 145);
      bend(
        c,
        [px, 4],
        [px + Math.cos(a) * long * 0.7, 30 + long * 0.35],
        [px + Math.cos(a) * long, 20 + Math.sin(a) * long],
        3.2,
        '#d9b08a',
      );
    }
    if (px !== -150)
      for (let i = 0; i < 3; i++)
        potato(
          c,
          px + (i - 1) * 46 + dice(k + i) * 14,
          92 + dice(k * 3 + i) * 52,
          0.62 + dice(k + i * 5) * 0.2,
          time,
          k * 4 + i + 1,
        );
  }
  potato(c, -236, 122, 0.8, time, 31);
  potato(c, -66, 118, 0.72, time, 32);
  worm(c, -330, 196, time, 1);
  worm(c, 60, 236, time + 3, -1);
  worm(c, -40, 330, time + 5, 1);
  ants(c, time);
  // things somebody lost, and things from before somebody
  c.save();
  c.translate(-262, 292);
  c.rotate(-0.4);
  slab(c, -26, -5, 52, 10, 5, '#fff0d6');
  for (const k of [-1, 1]) for (const d of [-1, 1]) disc(c, k * 27, d * 6, 8, '#fff0d6');
  c.restore();
  spiral(c, 58, 414, 40);
  slab(c, -640, 498, 1500, 26, 13, '#5f7fae');
  slab(c, -640, 500, 1500, 7, 3, '#8fb0dc');
  for (let x = -560; x < 860; x += 170) slab(c, x, 492, 16, 38, 5, '#4a6796');
}
function worm(c, x, y, time, d) {
  const n = 15,
    at = (i) => [x + d * (i * 6.4 + Math.sin(time * 1.6) * 5), y + Math.sin(i * 0.75 + time * 2.6) * 7];
  line(
    c,
    Array.from({ length: n }, (_, i) => at(i)),
    13,
    '#ff8f9a',
  );
  line(c, [at(5), at(6), at(7)], 13, '#e9687f');
  const [hx, hy] = at(n - 1);
  eyes(c, hx, hy - 2, 1.7, 2.8, '#4a1b46', time);
}
function ants(c, time) {
  c.strokeStyle = '#4c2638';
  c.lineWidth = 15;
  c.lineCap = c.lineJoin = 'round';
  const way = [
    [300, 6],
    [286, 60],
    [330, 104],
    [300, 156],
    [362, 190],
    [330, 246],
    [390, 286],
  ];
  c.beginPath();
  way.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p));
  c.moveTo(362, 190);
  c.lineTo(430, 176);
  c.stroke();
  oval(c, 446, 174, 34, 19, '#4c2638');
  oval(c, 404, 296, 40, 22, '#4c2638');
  for (let i = 0; i < 9; i++) disc(c, 384 + (i % 5) * 10, 304 - Math.floor(i / 5) * 9, 5, '#fff0d6');
  for (let i = 0; i < 8; i++) {
    const k = ((time * 0.05 + i / 8) % 1) * (way.length - 1),
      j = Math.floor(k),
      f = k - j,
      x = way[j][0] + (way[j + 1][0] - way[j][0]) * f,
      y = way[j][1] + (way[j + 1][1] - way[j][1]) * f;
    for (const d of [-4, 0, 4.4]) disc(c, x + d, y, d ? 2.6 : 2, '#ff9a5c');
  }
}
function spiral(c, x, y, r) {
  disc(c, x, y, r, '#c9a68f');
  c.strokeStyle = '#8f6a74';
  c.lineWidth = 5;
  c.beginPath();
  for (let i = 0; i < 70; i++)
    c.lineTo(x + Math.cos(i * 0.26) * (4 + i * 0.5), y + Math.sin(i * 0.26) * (4 + i * 0.5));
  c.stroke();
  for (let i = 0; i < 16; i++)
    line(
      c,
      [
        [x + Math.cos(i * 0.39) * r * 0.78, y + Math.sin(i * 0.39) * r * 0.78],
        [x + Math.cos(i * 0.39) * r * 0.94, y + Math.sin(i * 0.39) * r * 0.94],
      ],
      3,
      '#8f6a74',
    );
}
// `lit` is how much of the light is in it
export function potato(c, x, y, k, time, i = 0, lit = 0) {
  const [base, dark, bright] = K.potato,
    turn = i ? between(i, -0.6, 0.6) : -0.12 + Math.sin(time * 2) * 0.03 * lit,
    shape = lump(0, 0, 38, i + 3, { wild: 0.07, n: 10 }).map(([a, b]) => [a * 1.28, b * 0.92]);
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.rotate(turn);
  if (lit > 0)
    glow(c, 0, 0, 44, '#ffd24a', { steps: 4, strength: 0.15 * lit, far: 2.3 + 0.1 * Math.sin(time * 4) });
  c.fillStyle = dark;
  soft(c, shape);
  c.fill();
  c.save();
  soft(c, shape);
  c.clip();
  c.fillStyle = blend(base, '#ffe08a', lit * 0.6);
  soft(
    c,
    shape.map(([a, b]) => [a * 0.98 - 6, b * 0.96 - 6]),
  );
  c.fill();
  oval(c, -22, -16, 12, 6, bright, -0.5);
  for (const [a, b] of [
    [26, 8],
    [-6, 20],
    [14, -20],
    [-32, 8],
  ])
    oval(c, a, b, 4, 2, dark, 0.3);
  c.restore();
  if (i % 3 === 0) {
    eyes(c, 2, -2, i ? 3 : 4, i ? 7 : 9.5, '#5a2a2a', time + i);
    if (!i) {
      c.strokeStyle = '#5a2a2a';
      c.lineWidth = 2.6;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(2, 5, 5, 0.35, Math.PI - 0.35);
      c.stroke();
    }
  }
  c.restore();
}
