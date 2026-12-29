/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The city cut in brass. Each prospect has its own plate, printed once
// at the resolution of the window. Only water, birds and lights move.
import {
  TAU,
  PI,
  sin,
  cos,
  min,
  max,
  random,
  place,
  wash,
  bloom,
  oval,
  line,
  brush,
  spray,
} from './paintbox.js';
import { font } from './faces.js';
import words from './words.js';

const ink = '#231723',
  ochre = '#a44f31',
  light = '#ffd486',
  pine = '#13424a',
  rim = '#fba858';
export function block(c, x, y, w, h, fill) {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
}
const dome = 'M-38 0Q-47 -22 -27 -32Q-7 -42 0 -54Q7 -42 27 -32Q47 -22 38 0Z';
const pike = 'M-4 0L-1 -13L0 -36L1 -13L4 0Z';
function lantern(c, x, y, k, ink, gilt) {
  place(c, x, y, 0, k, () => {
    block(c, -31, -2, 62, 200, ink);
    brush(c, dome, ink);
    brush(c, 'M0 -53Q-9 -38 -27 -27Q-38 -18 -30 -5H-21Q-28 -23 -11 -33Z', gilt);
    block(c, -42, -4, 84, 4, gilt);
    block(c, -37, 1, 74, 4, ink);
    block(c, -37, 6, 72, 1.5, gilt);
    place(c, 0, -48, 0, 1, () => brush(c, pike, ink));
    oval(c, 0, -58, 3, 3, gilt);
    for (let j = -2; j < 3; j++) block(c, j * 11 - 2.5, 17, 5, 16, gilt);
  });
}

function skyline(c, w, y, scale, r, pigment, sun, awake) {
  // Waking a few windows must not change the sequence of buildings.
  const windows = random(Math.round(1000 * scale));
  let x = -120 * scale;
  while (x < w + 120 * scale) {
    const a = scale * (38 + r() * 68),
      top = y - scale * (r() * 100 + 25);
    const side = a * (0.13 + 0.24 * r());
    block(c, x, top, a, 260 * scale, pigment);
    block(c, x, top, side, 180 * scale, sun);
    block(c, x - 3 * scale, top, a + 6 * scale, 4 * scale, sun);
    block(c, x, top + 5 * scale, a, 3 * scale, pigment);
    for (let i = 0; i < a / scale - 7; i += 11) {
      if (r() < 0.7) block(c, x + i * scale, top - 6 * scale, 7 * scale, 6 * scale, pigment);
      for (let j = 1; j < 6; j++) {
        if (r() > 0.55)
          block(
            c,
            x + (i + 4) * scale,
            top + j * 14 * scale,
            3.7 * scale,
            6 * scale,
            awake && windows() > 0.39 ? light : sun,
          );
      }
    }
    if (r() > 0.54) lantern(c, x + a * 0.54, top + 2, a / 110, pigment, sun);
    else if (r() > 0.72) {
      block(c, x, top - 77 * scale, 17 * scale, 82 * scale, pigment);
      block(c, x - 4 * scale, top - 65 * scale, 25 * scale, 4 * scale, sun);
      lantern(c, x + 9 * scale, top - 78 * scale, 0.31 * scale, pigment, sun);
    }
    x += a * 0.95;
  }
}
function arch(c, x, y, w, h) {
  // A row of pointed vaults with a continuous carved parapet.
  place(c, x, y, 0, w / 200, () => {
    const down = (h * 200) / w;
    block(c, -99, 0, 34, down, ink);
    block(c, 65, 0, 34, down, ink);
    block(c, -94, 0, 14, down, ochre);
    block(c, 66, 0, 6, down, rim);
    brush(c, 'M-101 -12V-174H101V0H62C62 -93 31 -108 0 -138C-31 -108 -62 -93 -62 0H-101Z', ink);
    line(c, 'M-70 0C-70 -90 -38 -121 0 -150C38 -121 70 -90 70 0', ochre, 11);
    line(c, 'M-62 0C-62 -93 -31 -108 0 -138C31 -108 62 -93 62 0', rim, 2);
    for (const side of [-1, 1]) {
      const xx = side * 81;
      block(c, xx - 21, -7, 42, 8, rim);
      block(c, xx - 24, 3, 48, 7, ink);
      block(c, xx - 19, 10, 38, 3, ochre);
      rosette(c, side * 62, -125, 21, 10, ochre);
    }
    block(c, -101, -174, 202, 4, rim);
    block(c, -101, -164, 202, 2, ochre);
    for (let i = 0; i < 10; i++) block(c, -98 + i * 20, -186, 14, 12, ink);
  });
}
export function rosette(c, x, y, r, n, colour) {
  oval(c, x, y, r, r, null, 0, colour, 1.5);
  oval(c, x, y, r * 0.23, r * 0.23, colour);
  const petals = new Path2D();
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n,
      dx = cos(a),
      dy = sin(a);
    petals.moveTo(x + dx * r * 0.16, y + dy * r * 0.16);
    const u = a + PI / n,
      v = a - PI / n;
    petals.lineTo(x + cos(u) * r * 0.55, y + sin(u) * r * 0.55);
    petals.lineTo(x + dx * r * 0.94, y + dy * r * 0.94);
    petals.lineTo(x + cos(v) * r * 0.55, y + sin(v) * r * 0.55);
    petals.closePath();
  }
  c.strokeStyle = colour;
  c.lineWidth = max(0.8, r * 0.024);
  c.stroke(petals);
}
function tower(c, x, y, s, top) {
  place(c, x, y, 0, s, () => {
    block(c, -55, -156, 110, 750, ink);
    block(c, -54, -160, 28, 750, ochre);
    block(c, -54, -157, 6, 750, rim);
    block(c, -40, -155, 3, 750, '#66332b');
    block(c, 24, -155, 7, 750, '#3a2126');
    for (const yy of [-169, -118, 67, 284]) {
      block(c, -62, yy, 124, 15, ink);
      block(c, -64, yy, 128, 3, rim);
      block(c, -58, yy + 8, 116, 3, ochre);
      for (let j = -52; j <= 52; j += 13) block(c, j, yy + 13, 7, 8, ink);
    }
    for (let j = -2; j <= 2; j++) {
      const xx = j * 17;
      block(c, xx - 4, -143, 9, 15, j === -2 ? ink : '#733633');
      if (j % 2 === 0) block(c, xx - 3, -142, 3, 14, light);
    }
    rosette(c, 3, -54, 24, 8, ochre);
    rosette(c, 3, 161, 31, 12, ochre);
    if (top) lantern(c, 0, -177, 1.13, ink, ochre);
    else for (let j = -54; j < 54; j += 24) block(c, j, -185, 17, 22, ink);
  });
}
function gate(c, w, h) {
  const x = w * 0.5,
    y = h * 0.65;
  const k = min(w / 676, h / 785);
  place(c, x, y, 0, k, () => {
    const down = (h - y) / k;
    for (const side of [-1, 1]) {
      const f = side > 0 ? 158 : -393;
      block(c, f, -252, 235, down + 255, ink);
      tower(c, side * 306, -238, 1.17, true);
      tower(c, side * 215, -92, 0.94, false);
      block(c, side * 160 - 9, -58, 18, down + 60, '#59322b');
      block(c, side * 148 - 3, -58, 5, down + 60, rim);
    }
    // The lintel and the archivolts are cut out of the same dark plate.
    brush(
      c,
      'M-250 0V-279L-207 -297V-318L0 -426L207 -318V-297L250 -279V0H146C145 -80 77 -117 0 -168C-77 -117 -145 -80 -146 0Z',
      ink,
    );
    for (const [d, col, t] of [
      [1.25, ochre, 24],
      [1.19, light, 3],
      [1.15, rim, 4],
      [1.02, '#ffecaf', 6],
      [0.99, '#fff5c8', 2],
    ])
      place(c, 0, 0, 0, d, () => line(c, 'M-146 0C-145 -80 -77 -117 0 -168C77 -117 145 -80 146 0', col, t));
    for (let j = -12; j <= 12; j++) {
      const xx = j * 15;
      const yy = -225 + j * j * 0.48;
      oval(c, xx, yy, 2.7, 2.7, rim);
    }
    for (const side of [-1, 1]) {
      rosette(c, side * 213, -104, 26, 12, rim);
      block(c, side * 172 - 27, -7, 54, 11, ochre);
      block(c, side * 172 - 30, -9, 60, 3, light);
    }
  });
}
function title(c, w, h) {
  // Sunlight catches the bevel on each stroke of the inlaid name.
  const rows = w < h * 0.91 ? words.name.split(/\s+/, 2) : [words.name];
  if (rows.length === 2) rows[1] = words.name.slice(rows[0].length).trim();
  const measure = font(100, 700);
  c.font = measure;
  const lines = rows.map((v) => v.toUpperCase());
  const width = max(...lines.map((v) => c.measureText(v).width), 1);
  const size = min(((w * 0.845) / width) * 100, h * (rows.length === 1 ? 0.162 : 0.112));
  const tall = rows.length * size * 0.94;
  const y = h * (rows.length === 1 ? 0.31 : 0.323),
    x = w / 2;
  const b = max((width * size) / 200 + size * 0.29, min(w * 0.443, h * 0.58));
  const t = tall * 0.5 + size * 0.23;
  place(c, x, y, 0, 1, () => {
    const m = size * 0.154;
    const p = new Path2D();
    p.moveTo(-b + m, -t);
    p.lineTo(b - m, -t);
    p.lineTo(b, -t + m);
    p.lineTo(b, t - m);
    p.lineTo(b - m, t);
    p.lineTo(-b + m, t);
    p.lineTo(-b, t - m);
    p.lineTo(-b, -t + m);
    p.closePath();
    c.fillStyle = wash(c, 0, -t, 0, t, '#28545a', '#143844', '#0a1e2b', '#133340');
    c.fill(p);
    for (const [n, col] of [
      [0.13, ink],
      [0.082, rim],
      [0.058, ochre],
      [0.018, light],
    ]) {
      c.lineWidth = size * n;
      c.strokeStyle = col;
      c.stroke(p);
    }
    c.save();
    c.clip(p);
    for (let j = -t; j < t; j += size * 0.113) {
      block(c, -b, j, b * 2, 0.7, '#ffe9b01a');
      for (let i = -b; i < b; i += size * 0.32)
        block(c, i + (Math.round((j * 10) / size) % 2) * size * 0.12, j, 0.5, size * 0.113, '#ffcb981a');
    }
    c.restore();
    const titleInk = wash(c, -b, -t, b, t, '#bf683c', '#ffe298', '#fff4b6', '#e7964d', '#fff6cb');
    c.font = font(size, 700);
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    lines.forEach((v, i) => {
      const base = (i - (lines.length - 1) / 2) * size * 0.93 + size * 0.328;
      for (const [shift, stroke, m] of [
        [0.045, ink, 0.079],
        [0.026, ochre, 0.048],
        [-0.007, '#fff1ba', 0.013],
      ]) {
        c.lineWidth = size * m;
        c.strokeStyle = stroke;
        c.strokeText(v, 0, base + size * shift);
      }
      c.fillStyle = titleInk;
      c.fillText(v, 0, base);
    });
    for (const f of [-1, 1]) {
      for (const side of [-1, 1])
        oval(c, side * (b - 0.23 * size), f * (t - 0.19 * size), size * 0.036, size * 0.036, rim);
      const yy = f * (t + size * 0.064);
      place(c, 0, yy, Math.PI * 0.25, size * 0.14, () => block(c, -1, -1, 2, 2, ink));
      rosette(c, 0, yy, size * 0.14, 8, rim);
    }
  });
}

function arcade(c, w, h, k, y, job) {
  const step = min(w * 0.35, 280 * k),
    left = w * 0.5 - Math.ceil((w / step) * 0.6) * step;
  for (let x = left; x < w + step; x += step) arch(c, x, y + 70 * k, step, h - y);
  if (job) {
    // The iron conservatory in the old court.
    const r = min(w * 0.48, 480 * k);
    place(c, w * 0.44, y - r * 0.45, 0, r / 170, () => {
      c.beginPath();
      c.arc(0, 0, 170, PI, TAU);
      c.fillStyle = '#b6734140';
      c.fill();
      for (let j = 1; j < 7; j++) oval(c, 0, 0, j * 28.25, 2 + j * 27, null, 0, ink, j === 6 ? 6 : 2);
      for (let j = -10; j <= 10; j++) {
        place(c, 0, 0, (j * PI) / 20, 1, () => {
          block(c, -1, -171, 2, 169, ink);
          if (j < 10) oval(c, 10.9, -140, 8, 8, null, 0, ink, 1.9);
        });
      }
      block(c, -173, -1, 346, 8, ink);
      block(c, -173, 1, 346, 2, rim);
    });
  }
}
function trellis(c, x, y, k, r) {
  place(c, x, y, 0, k, () => {
    tower(c, -247, 98, 1.67, true);
    tower(c, 247, 98, 1.67, false);
    arch(c, 0, 212, 500, 420);
    for (let j = 0; j < 17; j++) {
      const leaves = new Path2D();
      const xx = (j % 2 ? 1 : -1) * (76 + r() * 159),
        yy = -86 - r() * 96;
      const len = 10 + 33 * r();
      let t = 0;
      for (let i = 0; i < len; i++) {
        const x = xx + 14 * sin(t + j * 4);
        const y = yy + i * 6;
        block(c, x, y, 2, 8, ink);
        const side = i % 2 ? 1 : -1;
        const a = x + side * 6;
        const u = 4 + r() * 6,
          v = 3 + r() * 2;
        leaves.moveTo(a + u * cos(0.37), y + u * sin(0.37 * side));
        leaves.ellipse(a, y, u, v, 0.37 * side, 0, TAU);
        t += 0.13;
      }
      c.fillStyle = j % 4 === 1 ? pine : ink;
      c.fill(leaves);
    }
  });
}
function cage(c, x, y, k, awake) {
  place(c, x, y, 0, k, () => {
    const edge = awake ? '#ce8e51' : '#984329';
    oval(c, 0, 0, 159, 159, '#190d2254', 0, ink, 20);
    oval(c, 0, 0, 157, 157, null, 0, light, 2);
    oval(c, 0, 0, 176, 176, null, 0, ink, 5);
    for (let i = 0; i < 32; i++)
      place(c, 0, 0, (i * TAU) / 32, 1, () => {
        block(c, -3, -188, 6, 37, edge);
        if (i % 4 === 0) {
          brush(c, 'M-8 -180L0 -215L8 -180L0 -169Z', ink, light, 1.7);
          oval(c, 0, -182, 4, 4, light);
        }
      });
    for (let i = 0; i < 4; i++) {
      oval(c, 0, 0, 145, max(12, i * 43), null, 0.51 * (i + 1), ink, 4);
      oval(c, 0, -1, 145, max(12, i * 43), null, 0.51 * (i + 1), edge, 1.8);
    }
    rosette(c, 0, 0, 115, 20, edge);
  });
}
function forge(c, x, y, k) {
  place(c, x, y, 0, k, () => {
    for (const side of [-1, 1]) {
      const xx = side * 184;
      block(c, xx - 12, -400, 24, 860, ink);
      block(c, xx - 11, -300, 3, 810, ochre);
      for (let j = -16; j < 10; j++) oval(c, xx, j * 20, 2.3, 2.3, rim);
      for (let j = 0; j < 25; j++) oval(c, side * 99, -90 - j * 11, j % 2 ? 1.8 : 5, 10, null, 0, ink, 3.2);
      rosette(c, side * 200, 24, 77, 11, ink);
      oval(c, side * 200, 24, 80, 80, null, 0, ink, 10);
    }
    for (let j = 0; j < 4; j++) {
      block(c, -240, -153 + j * 5, 480, 4, j % 2 ? ochre : ink);
      block(c, -300, 98 + j * 9, 600, 8, j % 2 ? ink : ochre);
    }
    for (let j = -6; j < 7; j++) {
      block(c, j * 35, 119, 22, 320, ink);
      block(c, j * 35, 120, 3, 320, ochre);
    }
    oval(c, 0, -6, 97, 97, ink, 0, ochre, 5);
    oval(c, 0, -6, 86, 86, null, 0, rim, 2);
    rosette(c, 0, -6, 82, 24, ochre);
    oval(c, 0, -6, 66, 66, pine, 0, light, 2);
    for (let i = 0; i < 16; i++) oval(c, 91 * cos((i * PI) / 8), -6 + 91 * sin((i * PI) / 8), 3, 3, light);
  });
}
function print(c, s, i, awake) {
  const { W: w, H: h } = s;
  const r = random(302 + i);
  const k = min(w / 540, h / 520);
  const [x, y, z] = s.places[i];
  const y0 = i === 0 ? h * 0.805 : s.upright ? h * 0.441 : h * 0.747;
  const [a, b, t] = [
    ['#25314a', '#d87645', '#fff39e'],
    ['#463351', '#e97457', '#ffd282'],
    ['#15384c', '#75abb4', '#fff0ba'],
    ['#3c3151', '#b75652', '#ffc37a'],
    ['#27162b', '#9b363a', '#ffab36'],
    ['#060e25', '#522544', '#ec7750'],
    ['#121433', '#524377', '#ee945c'],
  ][i];
  const sunX = i ? x + z * 105 : w * 0.75;
  const sunY = i ? y - z * 63 : h * 0.193;
  block(
    c,
    0,
    0,
    w,
    h,
    awake ? wash(c, 0, 0, 0, y0, '#090e28', '#163d57', '#2a9a92', '#f5a255') : wash(c, 0, 0, 0, y0, a, b, t),
  );
  const glow = min(w * 0.58, h * 0.45);
  block(c, 0, 0, w, y0, bloom(c, sunX, sunY, glow, '#fff1a8af', '#ffad5233', '#ffc86600'));
  for (let j = 0; j < 86; j++) {
    const xx = r() * w,
      yy = r() * y0;
    const length = (0.05 + r() * 0.33) * w;
    block(c, xx - length * 0.5, yy, length, k * (0.5 + r() * 1.6), j % 5 ? '#fff7c72a' : '#ffe0a861');
    if (i > 3) oval(c, r() * w, r() * y0, k, k, '#fff7d9af');
  }
  if (awake) {
    const stars = random(i + 66);
    for (let j = 0; j < 96; j++) {
      const xx = stars() * w,
        yy = stars() * y0 * 0.63,
        size = (0.3 + stars() * 1.6) * k;
      oval(c, xx, yy, size, size, '#fff7dacf');
      if (j % 9 === 0) block(c, xx - 0.5 * size, yy - size * 3, size, size * 6, light);
    }
  }
  const disk = min(k * 76, w * 0.175);
  oval(c, sunX, sunY, disk, disk, '#fff0b1');
  oval(c, sunX, sunY, disk * 1.11, disk * 1.11, null, 0, '#fff3b593', k);
  for (let m = 0; m < 3; m++) {
    let top = y0 - (1.65 - m * 0.43) * 100 * k;
    if (i !== 0) top = max(y0 * 0.56, top);
    const p = new Path2D();
    p.moveTo(0, y0);
    for (let j = 0; j <= 85; j++) {
      const height = (sin(j * 0.173 + m) + sin(j * 0.421 + m * 2) * 0.27 + r() * 0.42) * k * 36;
      p.lineTo((j * w) / 85, top + height);
    }
    p.lineTo(w, y0);
    p.closePath();
    c.fillStyle = m === 0 ? '#70273e49' : '#54304e63';
    c.fill(p);
  }
  c.save();
  c.beginPath();
  c.rect(0, 0, w, y0);
  c.clip();
  skyline(c, w, y0 - 70 * k, 0.72 * k, r, '#873e3799', '#f89961b0', awake);
  skyline(c, w, y0, 1.11 * k, r, '#452232', '#ab563a', awake);
  if (i !== 0) {
    const span = min(w * 0.33, h * 0.33);
    for (const side of [-1, 1])
      tower(c, x + span * 1.43 * side, y0 - 96 * k, (0.63 + r() * 0.61) * k, r() > 0.44);
  }
  if (!i) gate(c, w, h);
  if (i === 1 || i === 2) arcade(c, w, h, k, y0, i === 2);
  if (i === 3) trellis(c, x, y, z * 1.15, r);
  if (i === 4) forge(c, x, y, z);
  if (i === 5) cage(c, x, y, z, awake);
  if (i === 6) {
    for (let j = 0; j < 5; j++) {
      const kk = 1.12 - 0.13 * j;
      lantern(
        c,
        x + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 98 * z,
        y + j * 24 * z,
        z * kk * 2.4,
        ink,
        awake ? light : ochre,
      );
    }
    block(c, x - 240 * z, y + 124 * z, 480 * z, h, ink);
    for (let j = -6; j <= 6; j++) {
      const xx = x + 35 * z * j;
      block(c, xx - 11 * z, y + 126 * z, 22 * z, 66 * z, awake ? rim : '#603334');
      block(c, xx - 9 * z, y + 129 * z, 4 * z, 54 * z, awake ? light : '#b85633');
      oval(c, xx, y + 200 * z, 3 * z, 3 * z, light);
    }
    block(c, x - 250 * z, y + 92 * z, 500 * z, 25 * z, ochre);
  }
  c.restore();
  // Rip the skyline into long reflections below the landing.
  const depth = h - y0;
  const water = wash(c, 0, y0, 0, h, awake ? '#168476' : '#ad714a', '#1d5260', '#142b41', '#110e1c');
  block(c, 0, y0, w, depth, water);
  // A canvas-to-itself draw can make a copy of the entire skyline per
  // ripple. Take one smaller impression, then only move those few rows.
  const view = s.reflection;
  const reach = min(y0, 1 + depth * 0.87);
  const size = view.canvas;
  view.drawImage(
    c.canvas,
    0,
    (y0 - reach) * s.sharp,
    c.canvas.width,
    reach * s.sharp,
    0,
    0,
    size.width,
    size.height,
  );
  c.globalAlpha = 0.54;
  for (let d = 0; d < depth;) {
    const height = 1 + r() * k * (3 + (8 * d) / depth);
    const from = max(0, y0 - 1 - d * min(0.87, y0 / depth));
    c.drawImage(
      size,
      0,
      ((from - y0 + reach) * size.height) / reach,
      size.width,
      (min(height, y0 - from) * size.height) / reach,
      (r() - 0.5) * (8 + d * 0.28),
      y0 + d,
      w,
      height + 0.6,
    );
    d += height;
  }
  c.globalAlpha = 1;
  block(c, 0, y0, w, k * 2, light);
  for (let j = 0; j < 182; j++) {
    const d = r(),
      xx = r() * w;
    block(
      c,
      xx,
      y0 + d * depth,
      (3 + r() * 28) * (1 + d) * k,
      k * (0.26 + r()),
      j % 3 ? '#ffdd872b' : '#0a1e2b4d',
    );
  }
  if (i === 0) title(c, w, h);
  // Damage in the copper holds in the image as the water moves over it.
  spray(c, r, 1200, 0, 0, w, h, '#1508142b', 1.2 * k);
  spray(c, r, 850, 0, 0, w, h, '#f3d79829', 1.3 * k);
}

export function press(s) {
  const { W: w, H: h } = s;
  s.upright = w <= h || (w <= 660 && w <= h * 1.25);
  const y = s.upright ? h * 0.242 : h * 0.505;
  const x = s.upright ? w * 0.5 : w * 0.24;
  const k = s.upright ? min(w / 430, h / 1090) : min(w / 930, h / 565);
  s.places = Array.from({ length: 7 }, () => [x, y, k]);
  s.places[0] = [w * 0.5, h * 0.652, min(w / 750, h / 830)];
  s.reflection ??= document
    .createElement('canvas')
    .getContext('2d', { alpha: false, willReadFrequently: true });
  s.reflection.canvas.width = Math.ceil(w * s.sharp * 0.65);
  s.reflection.canvas.height = Math.ceil(h * s.sharp * 0.26);
  s.plates ??= [];
  for (const plate of s.plates) {
    if (!plate) continue;
    plate.i = -1;
    plate.c.canvas.width = plate.c.canvas.height = 1;
  }
}

// Adjacent views share a transition. The two slots cover every possible
// pair, including a quick jump to the other side of the city.
export function plate(s, i, awake) {
  const slot = i % 2;
  let plate = s.plates[slot];
  if (!plate) {
    const c = document.createElement('canvas').getContext('2d', { alpha: false, willReadFrequently: true });
    plate = s.plates[slot] = { c };
  }
  const { c } = plate;
  if (plate.i === i && plate.awake === awake) return c.canvas;
  if (plate.i == null || plate.i === -1) {
    c.canvas.width = Math.ceil(s.W * s.sharp);
    c.canvas.height = Math.ceil(s.H * s.sharp);
    c.scale(s.sharp, s.sharp);
    c.lineJoin = c.lineCap = 'round';
  }
  c.save();
  print(c, s, i, awake);
  c.restore();
  plate.i = i;
  plate.awake = awake;
  return c.canvas;
}
