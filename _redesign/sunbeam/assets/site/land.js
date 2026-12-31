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
  slab,
  soft,
  thin,
  twinkle,
} from './draw.js';
import { LAND as K } from './colours.js';
import { NIGHTLY, bar, cloud, halo, linear, mist, orb, radial } from './finish.js';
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
  // only what can be seen, or what is in the strip that is being painted now
  const [high, low] = s.band ? s.band.map((y) => vy + (y - s.H / 2) / z) : [box.y0, box.y1],
    seen = (x, y, r) => x + r > box.x0 && x - r < box.x1 && y + r > high && y - r < low;
  if (box.y0 < 0 && high < 12) above(c, box, n, time, z, fire, seen);
  if (low > -30) ground(c, near, box, n);
  if (high < 20) {
    if (seen(PANE[0], -220, 260)) house(c, n, time, s, z);
    for (const [i, x] of [-560, -400, 40, 180].entries()) if (seen(x, -60, 150)) plant(near, x, i, n, time);
  }
  if (low > 0) under(near, box, time);
  if (seen(-150, -90, 190)) plant(near, -150, 7, n, time, true, z);
  if (seen(...POTATO, 130)) potato(near, ...POTATO, 1.5, time, 0, lit);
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

function above(c, { x0, x1, y0 }, n, time, z, fire, seen) {
  const sky = K.sky[0].map((k, i) => blend(k, K.sky[1][i], n));
  c.fillStyle = down(c, -620, 0, ...sky);
  c.fillRect(x0 - 5, y0 - 5, x1 - x0 + 10, 5 - y0 + 5);
  if (n > 0.2)
    for (let i = 0; i < 90; i++) {
      const x = between(i * 3, -1300, 1300),
        y = between(i * 7, -900, -190),
        on = n * (0.4 + 0.6 * Math.abs(Math.sin(time * between(i, 0.4, 1.6) + i)));
      if (!seen(x, y, 12)) continue;
      if (i % 11 === 0) twinkle(c, x, y, 7, thin('#fff3d0', on));
      else disc(c, x, y, between(i, 0.8, 2), thin('#fff3d0', on));
    }
  // the Sun, where the light came from, and later the Moon
  const sx = -360,
    sy = -430 + n * 520;
  if (n < 0.95) {
    halo(c, sx, sy, 56, 420 + Math.sin(time) * 12, '#fff3b8', 0.85, '#ffd28a');
    disc(c, sx, sy, 62, radial(c, sx, sy, 0, 62, [0, '#ffffff'], [0.65, '#fffce8'], [1, '#ffe9a0']));
    disc(fire, sx, sy, 60, '#ffe9b0');
  }
  if (n > 0.05) {
    const [mx, my] = [-300, -120 - n * 330];
    halo(c, mx, my, 44, 210, '#ffe6d0', 0.4 * n, '#c98bff');
    orb(c, mx, my, 46, ['#ffe9cf', '#c99ad0', '#ffffff'], { shine: 0 });
    for (const [a, b, r] of [
      [-0.3, 0.1, 0.2],
      [0.25, -0.35, 0.13],
      [0.2, 0.42, 0.16],
      [-0.1, -0.5, 0.09],
    ]) {
      disc(c, mx + a * 46, my + b * 46, r * 46, thin('#c08ac0', 0.5));
      disc(c, mx + (a + 0.03) * 46, my + (b + 0.04) * 46, r * 38, thin('#eec8c8', 0.7));
    }
  }
  for (let i = 0; i < 9; i++) {
    const x = ((((between(i * 5, 0, 2800) + time * between(i, 5, 11)) % 2800) + 2800) % 2800) - 1400,
      y = between(i * 9, -560, -240),
      w = between(i * 3, 80, 150);
    if (!seen(x, y, w * 1.2)) continue;
    cloud(c, x, y, w, i, { alpha: 1 - n, flat: 0.8 });
    cloud(c, x, y, w, i, { alpha: n * 0.8, flat: 0.8, tones: NIGHTLY });
  }
  const tone = (i) => blend(K.hills[0][i], K.hills[1][i], n);
  for (let i = 0; i < 4; i++) {
    const at = (x) =>
      -176 +
      i * 44 +
      Math.sin(x * (0.0031 + i * 0.0009) + i * 2.2) * (48 - i * 8) +
      Math.sin(x * 0.009 + i) * 9;
    c.fillStyle = linear(
      c,
      0,
      -240 + i * 44,
      0,
      -60 + i * 30,
      [0, blend(tone(i), n > 0.5 ? '#8a5ae0' : '#f4ffb0', 0.42)],
      [0.45, tone(i)],
      [1, blend(tone(i), n > 0.5 ? '#4a2a9a' : '#b8f0d8', 0.4)],
    );
    c.beginPath();
    c.moveTo(x0 - 10, 10);
    for (let x = x0 - 10; x < x1 + 30; x += Math.max(6, 20 / Math.max(1, z * 0.5))) c.lineTo(x, at(x));
    c.lineTo(x1 + 30, 10);
    if (seen((x0 + x1) / 2, -115, 130)) c.fill();
    if (i === 1)
      for (let k = 0; k < 5; k++) {
        const x = -900 + k * 420 + dice(k) * 80;
        if (seen(x, at(x) - 60, 80)) mill(c, x, at(x), n, time + k * 2, k);
      }
    if (i >= 1)
      for (let k = 0; k < 26; k++) {
        const x = between(k * 7 + i * 40, -1300, 1300),
          r = between(k + i, 9, 17) * (0.6 + i * 0.22),
          y = at(x);
        if (seen(x, y - r, r * 2)) tree(c, x, y, r, k, n);
      }
    if (i === 2)
      for (let k = 0; k < 7; k++) {
        const x = -1000 + k * 300 + dice(k * 3) * 120;
        if (seen(x, at(x) - 10, 42)) cottage(c, x, at(x) + 3, n, k, time);
      }
  }
}
const TREES = [
  ['#2fa866', '#12695c', '#b4f08a'],
  ['#46bd62', '#1c7f5a', '#dcff9a'],
  ['#6cce5c', '#2a9058', '#f4ffb0'],
];
function tree(c, x, y, r, k, n) {
  oval(c, x + r * 0.5, y + 1, r * 1.1, r * 0.2, thin('#0f4a5a', 0.28));
  slab(c, x - r * 0.1, y - r * 0.6, r * 0.2, r * 0.64, 1, blend('#7a4a44', '#1a1748', n));
  const tones = TREES[k % 3].map((t, i) => blend(t, ['#26508a', '#17205c', '#8a8af0'][i], n));
  if (k % 3 === 1) orb(c, x + r * 0.55, y - r * 0.85, r * 0.62, tones, { shine: 0, rim: 0 });
  orb(c, x, y - r * 1.2, r, tones, { shine: 0, rim: 0.5 });
}
function mill(c, x, y, n, time, k) {
  const white = linear(
    c,
    x - 4,
    0,
    x + 4,
    0,
    [0, blend('#ffffff', '#c0b4ff', n)],
    [1, blend('#c8c4ee', '#5a4ab0', n)],
  );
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
  const w = 30,
    warm = ['#ff7a5c', '#e2555a', '#ff9a4d'][k % 3];
  oval(c, x + 6, y, w * 0.8, 4, thin('#0f4a5a', 0.3));
  slab(
    c,
    x - w / 2,
    y - 20,
    w,
    22,
    2,
    linear(
      c,
      x - w / 2,
      0,
      x + w / 2,
      0,
      [0, blend('#fffaea', '#7a68c8', n)],
      [1, blend('#f0cfae', '#3a3088', n)],
    ),
  );
  c.fillStyle = linear(
    c,
    x - w / 2,
    y - 38,
    x + w / 2,
    y - 19,
    [0, blend(blend(warm, '#ffe0a8', 0.4), '#6a4ab8', n)],
    [1, blend(blend(warm, '#8a2a5a', 0.3), '#2a1c66', n)],
  );
  c.beginPath();
  c.moveTo(x - w * 0.66, y - 19);
  c.lineTo(x, y - 38);
  c.lineTo(x + w * 0.66, y - 19);
  c.fill();
  const on = n > 0.4 && (time * 0.1 + k) % 5 > 0.7;
  if (on) halo(c, x, y - 10, 4, 26, '#ffc860', 0.6, '#ff8a5c');
  slab(c, x - 4, y - 14, 8, 8, 1.5, on ? '#ffe99a' : blend('#5f8bd0', '#221a58', n));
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
  slab(
    c,
    px + 62,
    -318,
    30,
    80,
    4,
    linear(
      c,
      px + 62,
      0,
      px + 92,
      0,
      [0, blend('#e8955f', '#7a3a90', n)],
      [1, blend('#b5583f', '#3f1c62', n)],
    ),
  );
  slab(c, px + 57, -322, 40, 11, 4, blend('#c9704a', '#5a2a78', n));
  slab(c, px + 60, -321, 34, 3, 1.5, thin('#ffe6c0', 0.5));
  // the wall: light from the left, and a shade under the roof
  oval(c, px + 20, 1, 190, 9, thin('#0f3f5a', 0.3));
  slab(
    c,
    px - 128,
    -196,
    256,
    200,
    5,
    linear(c, px - 128, 0, px + 128, 0, [0, blend('#fffdf2', '#8a74d8', n)], [0.55, wall], [1, side]),
  );
  c.fillStyle = linear(c, 0, -190, 0, -150, [0, '#7a3a7a', 0.38], [1, '#7a3a7a', 0]);
  c.fillRect(px - 128, -190, 256, 42);
  slab(
    c,
    px + 84,
    -192,
    44,
    196,
    5,
    linear(c, px + 84, 0, px + 128, 0, [0, side], [1, blend(side, '#8a4a8a', 0.4)]),
  );
  // some of the plaster has come off, and there is brick under it
  for (let i = 0; i < 9; i++)
    slab(
      c,
      px + (i < 5 ? -120 + (i % 3) * 15 : 26 + (i % 2) * 15) + (Math.floor(i / 3) % 2) * 7,
      i < 5 ? -30 + Math.floor(i / 3) * 9 : -178 + Math.floor((i - 5) / 2) * 9,
      12,
      6,
      1.5,
      thin(blend('#d98a62', '#8a4a98', n), 0.55),
    );
  slab(
    c,
    px - 132,
    -8,
    264,
    12,
    3,
    linear(c, 0, -8, 0, 4, [0, blend('#d9b8a0', '#6a52b0', n)], [1, blend('#a8788a', '#2f2470', n)]),
  );
  // the roof, with its tiles
  const gable = new Path2D();
  gable.moveTo(px - 156, -186);
  gable.lineTo(px - 8, -304);
  gable.lineTo(px + 156, -186);
  gable.closePath();
  c.lineJoin = 'round';
  c.fillStyle = linear(
    c,
    px - 156,
    -300,
    px + 156,
    -188,
    [0, blend('#ffa07a', '#c058b0', n)],
    [0.45, roof],
    [1, blend('#c93a5c', '#4a1c60', n)],
  );
  c.fill(gable);
  c.save();
  c.clip(gable);
  for (let row = 0; row < 8; row++)
    for (let i = 0; i < 22; i++) {
      const tx = px - 156 + i * 15 + (row % 2) * 7.5,
        ty = -300 + row * 15;
      c.strokeStyle = thin(blend('#8a2450', '#2a0f50', n), 0.3);
      c.lineWidth = 1.6;
      c.beginPath();
      c.arc(tx, ty, 7.5, 0.1, Math.PI - 0.1);
      c.stroke();
    }
  c.restore();
  line(
    c,
    [
      [px - 158, -186],
      [px - 8, -305],
      [px + 158, -186],
    ],
    8,
    blend('#ffd0a8', '#d080d0', n),
  );
  line(
    c,
    [
      [px - 155, -183],
      [px - 8, -300],
      [px + 155, -183],
    ],
    2.5,
    thin(blend('#a83050', '#3a1458', n), 0.6),
  );
  if (n > 0.1) halo(c, px - 8, -232, 12, 60, '#ffcf6a', 0.6 * n, '#ff7aa0');
  disc(c, px - 8, -232, 16, blend('#fff3df', '#b06ac8', n));
  disc(
    c,
    px - 8,
    -232,
    11,
    radial(c, px - 12, -236, 0, 15, [0, blend('#e0f8ff', '#fffbe0', n)], [1, blend('#5fa8e0', '#ffc860', n)]),
  );
  // a door, a lamp, a bicycle
  slab(c, px + 62, -82, 52, 84, 7, blend('#fff0d8', '#7a5ac0', n));
  slab(
    c,
    px + 66,
    -78,
    44,
    80,
    6,
    linear(
      c,
      px + 66,
      -78,
      px + 110,
      0,
      [0, blend('#4fc0c0', '#3f7fb8', n)],
      [1, blend('#1a6a86', '#1a2f70', n)],
    ),
  );
  slab(
    c,
    px + 73,
    -70,
    30,
    24,
    4,
    linear(
      c,
      px + 73,
      -70,
      px + 103,
      -46,
      [0, blend('#d0f4ff', '#ffdf9a', n)],
      [1, blend('#6ab0e0', '#e08a5c', n)],
    ),
  );
  slab(c, px + 73, -38, 30, 30, 4, thin('#0a3f5a', 0.25));
  disc(c, px + 101, -40, 3.2, '#ffd257');
  slab(c, px - 112, -82, 48, 42, 6, blend('#fff8ea', '#8a6ad0', n));
  slab(
    c,
    px - 108,
    -78,
    40,
    34,
    4,
    linear(
      c,
      px - 108,
      -78,
      px - 68,
      -44,
      [0, blend('#d8f6ff', '#6a4ab8', n)],
      [0.5, blend('#8fd0f0', '#3a2a80', n)],
      [1, blend('#5fa4dc', '#241a5c', n)],
    ),
  );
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
  bar(c, px - 196, -58, 38, 22, 8, [
    blend('#ff9a4d', '#8a4a98', n),
    blend('#c9502f', '#3f2070', n),
    blend('#ffe0a8', '#d09af0', n),
  ]);
  slab(c, px - 189, -50, 15, 2.5, 1, thin('#5a1a40', 0.6));
}
function window_(c, n, time, s, z) {
  const [px, py] = PANE,
    w = PANE_W,
    h = w * 0.78;
  if (n > 0.05) halo(c, px, py, w * 0.5, w * 1.5, '#ffb060', 0.5 * n * clamp((9 - z) / 5), '#ff5a9a');
  slab(
    c,
    px - w / 2 - 8,
    py - h / 2 - 8,
    w + 16,
    h + 16,
    7,
    linear(
      c,
      px - w / 2,
      py - h / 2,
      px + w / 2,
      py + h / 2,
      [0, blend('#ffb880', '#b870c0', n)],
      [1, blend('#b5603f', '#5a2a78', n)],
    ),
  );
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
  bar(c, px - w / 2 - 14, py + h / 2 + 6, w + 28, 9, 4, [
    blend('#c9703f', '#7a3a90', n),
    blend('#8a3a3f', '#3a1a5c', n),
    blend('#ffd0a0', '#d08ad8', n),
  ]);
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
    orb(
      c,
      x + Math.sin(i * 2) * 2,
      py + h / 2 - 5,
      4.4,
      [
        ['#ff7aa2', '#c9306a', '#ffe0ea'],
        ['#ffd257', '#e0803a', '#fffbe0'],
        ['#f4eaff', '#b48ae0', '#ffffff'],
      ][i % 3],
      { shine: 0, rim: 0 },
    );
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
function plant(c, x, i, n, time, main = false, z = 1) {
  // there is a step between day and night, not a slide, so that a leaf is painted only a few times
  const late = Math.round(n * 6) / 6,
    [dark, mid, bright] = K.leaf[0].map((k, j) => blend(k, K.leaf[1][j], late)),
    [ink, shine] = [blend('#0f6a5c', '#101a58', late), blend('#eaff9a', '#8ad8c8', late)],
    LOOKS = [
      [bright, mid, shine],
      [mid, dark, bright],
      [dark, ink, mid],
    ],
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
    bend(c, [x, 2], mid_, top, main ? 7.5 : 6, ink);
    bend(c, [x - 1.2, 2], [mid_[0] - 1.2, mid_[1]], [top[0] - 1, top[1]], main ? 3.4 : 2.6, mid);
    for (let k = 0; k < 7; k++) {
      const f = 0.42 + (k / 7) * 0.62,
        px = (1 - f) ** 2 * x + 2 * f * (1 - f) * mid_[0] + f * f * top[0],
        py = (1 - f) ** 2 * 2 + 2 * f * (1 - f) * mid_[1] + f * f * top[1],
        way = Math.atan2(top[1] - mid_[1], top[0] - mid_[0]) + (k === 6 ? 0 : k % 2 ? 0.95 : -0.95);
      blade(c, px, py, way, main ? between(k + j * 7, 30, 40) : between(k + j * 7, 21, 29), LOOKS[k % 3]);
    }
    if (j % 2 === (main ? 1 : 0))
      flower(c, top[0] + (main ? 10 : 4), top[1] - (main ? 14 : 9), main ? 11 : 8);
  }
  // the one leaf that the light lands on, in front of all others
  if (main) blade(c, LEAFLET[0] + 34, LEAFLET[1] + 18, -2.66, 78, LOOKS[0], z);
}
const BLADE = new Map();
// one leaf, 100 long: two halves that catch the light differently, pale veins, and the small fields between them
function leaflet(c, [base, dark, bright]) {
  const w = 30,
    shape = new Path2D('M0 0C25 -40 75 -30 100 0C75 30 25 40 0 0Z'),
    low = new Path2D('M0 0C30 3 70 3 100 0C75 30 25 40 0 0Z');
  c.fillStyle = linear(c, 10, -w, 70, w, [0, bright], [0.5, base], [1, dark]);
  c.fill(shape);
  c.fillStyle = linear(
    c,
    0,
    0,
    10,
    w * 1.1,
    [0, blend(base, dark, 0.35)],
    [0.6, dark],
    [1, blend(dark, '#0a3a6a', 0.35)],
  );
  c.fill(low);
  c.save();
  c.clip(shape);
  // it is puffed up between the veins
  for (const d of [-1, 1])
    for (let k = 0; k < 6; k++) {
      const at = 13 + k * 14.5;
      mist(c, at + 13, d * 13, 13, 7, d < 0 ? '#f8ffb0' : bright, d < 0 ? 0.5 : 0.34, d * 0.6);
    }
  for (let k = 0; k < 420; k++) {
    const [a, b] = [dice(k * 3) * 100, (dice(k * 7) - 0.5) * 62];
    disc(c, a, b, between(k, 0.5, 1.15), thin(b < 0 ? '#ffffff' : bright, 0.13));
  }
  c.restore();
  const vein = (from, mid, to, a, b, colour) => {
    c.fillStyle = colour;
    const [nx, ny] = [-(to[1] - from[1]), to[0] - from[0]],
      far = Math.hypot(nx, ny) || 1,
      off = ([x, y], k) => [x + (nx / far) * k, y + (ny / far) * k];
    c.beginPath();
    c.moveTo(...off(from, a));
    c.quadraticCurveTo(...off(mid, (a + b) / 2), ...off(to, b));
    c.lineTo(...off(to, -b));
    c.quadraticCurveTo(...off(mid, -(a + b) / 2), ...off(from, -a));
    c.fill();
  };
  for (const [dy, colour, fat] of [
    [0.7, thin(blend(dark, '#0a3a6a', 0.3), 0.55), 1.25],
    [0, blend(bright, '#faffd0', 0.5), 1],
  ]) {
    for (const d of [-1, 1])
      for (let k = 0; k < 6; k++) {
        const at = 11 + k * 14.5,
          tall = [15, 21, 21, 18, 13, 7][k];
        vein([at, dy], [at + 7, d * tall * 0.42 + dy], [at + 15, d * tall + dy], 0.75 * fat, 0.12, colour);
      }
    vein([-3, dy], [50, dy], [97, dy], 1.5 * fat, 0.2, colour);
  }
}
function blade(c, x, y, way, long, tones, big = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(way);
  c.scale(long / 100, (long / 100) * (Math.cos(way) < 0 ? -1 : 1)); // the light half is up
  if (big > 4) leaflet(c, tones);
  else {
    const key = tones.join();
    if (!BLADE.has(key)) {
      if (BLADE.size > 40) BLADE.clear();
      const sheet = document.createElement('canvas');
      [sheet.width, sheet.height] = [330, 204];
      const q = sheet.getContext('2d');
      q.scale(3, 3);
      q.translate(5, 34);
      leaflet(q, tones);
      BLADE.set(key, sheet);
    }
    c.drawImage(BLADE.get(key), -5, -34, 110, 68);
  }
  c.restore();
}
function flower(c, x, y, r) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU - 1.57;
    orb(
      c,
      x + Math.cos(a) * r * 0.62,
      y + Math.sin(a) * r * 0.62,
      r * 0.52,
      ['#f3dcff', '#b98af0', '#ffffff'],
      {
        shine: 0,
        rim: 0,
        back: '#d9a0f0',
      },
    );
  }
  orb(c, x, y, r * 0.42, ['#ffc23d', '#e8752f', '#fff6b0'], { shine: 0, rim: 0 });
}

/* ---- the ground, and who lives in it ---- */
function ground(c, near, { x0, x1, y1 }, n) {
  if (y1 < -5) return;
  const deep = Math.max(y1 + 10, 700);
  K.soil.forEach((colour, i) => {
    const y = [0, 74, 236, 420, 590][i],
      at = (x) => (i ? y + Math.sin(x * 0.011 + i * 3) * 13 + Math.sin(x * 0.027 + i) * 6 : 4),
      edge = (dy) => {
        c.beginPath();
        c.moveTo(x0 - 10, deep);
        for (let x = x0 - 10; x < x1 + 30; x += 24) c.lineTo(x, at(x) + dy);
        c.lineTo(x1 + 30, deep);
        c.fill();
      };
    // each layer has a lit upper edge, and gets darker towards the next
    c.fillStyle = blend(colour, '#ffb080', 0.32);
    edge(0);
    c.fillStyle = linear(
      c,
      0,
      y,
      0,
      y + 190,
      [0, blend(colour, '#ff9a6a', 0.16)],
      [0.5, colour],
      [1, blend(colour, '#2a1050', 0.3)],
    );
    edge(i ? 4 : 0);
  });
  for (let i = 0; i < 260; i++) {
    const [x, y] = [between(i * 3, -1100, 1100), 26 + dice(i * 7) ** 1.3 * 660];
    if (x > x0 && x < x1)
      disc(c, x, y, between(i * 5, 1, 3.4), thin(i % 3 ? '#ffb88a' : '#2a1040', between(i, 0.12, 0.34)));
  }
  // light gets a little way down
  c.fillStyle = linear(c, 0, 0, 0, 150, [0, blend('#ffc070', '#7a4ad0', n), 0.4], [1, '#ffc070', 0]);
  c.fillRect(x0 - 10, 4, x1 - x0 + 20, 146);
  const grass = blend(K.grass[0], K.grass[1], n),
    shade = blend('#1c8a5a', '#123a58', n),
    shine = blend('#d8ff8a', '#5fb0a8', n);
  for (const [dy, colour] of [
    [4, shade],
    [0, linear(near, 0, -6, 0, 26, [0, shine], [0.3, grass], [1, blend(grass, shade, 0.6)])],
  ]) {
    slab(near, x0 - 20, -5, x1 - x0 + 40, 22, 4, colour);
    for (let x = Math.floor(x0 / 26) * 26; x < x1 + 26; x += 26)
      disc(near, x, 14 + dy, between(x, 9, 15), colour);
  }
  near.fillStyle = grass;
  near.beginPath();
  for (let i = Math.floor(x0 / 9); i < x1 / 9 + 1; i++) {
    const x = i * 9 + dice(i) * 6,
      high = between(i * 3, 6, 15),
      lean = between(i * 7, -5, 5);
    near.moveTo(x - 2.2, -3);
    near.quadraticCurveTo(x, -high * 0.5, x + lean, -3 - high);
    near.quadraticCurveTo(x + 1.8, -high * 0.5, x + 2.4, -3);
  }
  near.fill();
}
const STONES = [
  ['#c9958a', '#6a3a62', '#ffe0c8'],
  ['#9a7488', '#4a2a5c', '#e8c0d0'],
  ['#7d5a90', '#35205c', '#c8a0e0'],
];
function under(c, { x0, x1, y1 }, time) {
  if (y1 < 20) return;
  for (let i = 0; i < 90; i++) {
    const x = between(i * 3, -1100, 1100),
      y = between(i * 5, 40, 690),
      r = between(i * 7, 4, 15);
    if (x < x0 - 20 || x > x1 + 20 || Math.hypot(x - POTATO[0], y - POTATO[1]) < 110) continue;
    const [base, dark, bright] = STONES[i % 3];
    c.fillStyle = radial(c, x - r * 0.4, y - r * 0.5, 0, r * 1.7, [0, bright], [0.4, base], [1, dark]);
    soft(c, lump(x, y, r, i, { wild: 0.22, n: 7 }));
    c.fill();
    oval(c, x - r * 0.3, y - r * 0.4, r * 0.34, r * 0.14, thin('#ffffff', 0.4), -0.4);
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
        3.6,
        '#a8705a',
      );
    }
    for (let i = 0; i < 6; i++) {
      const a = 0.45 + (i / 5) * 2.25,
        long = between(i + k * 9, 70, 145);
      bend(
        c,
        [px, 3],
        [px + Math.cos(a) * long * 0.7, 29 + long * 0.35],
        [px + Math.cos(a) * long * 0.92, 18 + Math.sin(a) * long * 0.92],
        1.6,
        '#ffd9a8',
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
  bar(c, -640, 498, 1500, 26, 13, ['#5f82d0', '#2f3590', '#cfe2ff']);
  for (let x = -560; x < 860; x += 170) bar(c, x, 492, 16, 38, 5, ['#5672c0', '#2a2a80', '#b8d0ff']);
}
function worm(c, x, y, time, d) {
  const n = 15,
    at = (i) => [x + d * (i * 6.4 + Math.sin(time * 1.6) * 5), y + Math.sin(i * 0.75 + time * 2.6) * 7];
  const all = Array.from({ length: n }, (_, i) => at(i));
  for (const [wide, dy, colour] of [
    [14, 1, '#b03a72'],
    [12, -0.6, '#ff8f9a'],
    [3.4, -3.6, '#ffd8d0'],
  ])
    line(
      c,
      all.map(([a, b]) => [a, b + dy]),
      wide,
      colour,
    );
  line(c, [at(5), at(6), at(7)], 13, '#e9687f');
  line(
    c,
    [5, 6, 7].map((i) => [at(i)[0], at(i)[1] - 3.4]),
    3,
    '#ffb0b0',
  );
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
  oval(c, 446, 174, 34, 19, linear(c, 0, 155, 0, 193, [0, '#2a1040'], [1, '#6a3450']));
  oval(c, 404, 296, 40, 22, linear(c, 0, 274, 0, 318, [0, '#2a1040'], [1, '#6a3450']));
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
  orb(c, x, y, r, ['#d8ac94', '#7a4a78', '#ffe8d0'], { shine: 0 });
  c.strokeStyle = '#84557a';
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
  const warm = (colour, k) => blend(colour, '#ffe08a', lit * k);
  soft(c, shape);
  c.fillStyle = radial(
    c,
    -16,
    -16,
    0,
    74,
    [0, warm(bright, 0.4)],
    [0.3, warm(base, 0.55)],
    [0.68, warm(dark, 0.3)],
    [1, warm('#7a3a5c', 0.3)],
  );
  c.fill();
  oval(c, -23, -19, 12, 4.6, thin('#fffbe6', 0.75), -0.5);
  oval(c, -36, -9, 3, 2.2, thin('#fffbe6', 0.6), -0.9);
  for (const [a, b] of [
    [26, 8],
    [-6, 21],
    [14, -20],
    [-32, 8],
    [33, -8],
    [10, 24],
  ]) {
    oval(c, a + 0.6, b + 1.2, 4.2, 2.2, thin('#fff0c0', 0.5), 0.3);
    oval(c, a, b, 4, 2, warm('#a8603f', 0.2), 0.3);
  }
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
