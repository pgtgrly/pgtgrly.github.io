/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A lotus opens from the outside in. Every rib and vein is drawn along the leaf.
import {
  TAU,
  cos,
  sin,
  PI,
  random,
  place,
  oval,
  line,
  brush,
  wash,
  bloom,
  shadow,
  spray,
} from './paintbox.js';
import { block } from './stock.js';

function bead(c, x, y, r) {
  oval(c, x + 1.4, y + 1.8, r * 1.12, r * 1.02, '#07352ec0');
  oval(
    c,
    x,
    y,
    r,
    r * 0.97,
    bloom(c, x - 1, y - r * 0.4, r * 1.37, '#213b329e', '#6ba454aa', '#f7ffe1eb'),
    0,
    '#b2dfabaf',
    0.56,
  );
  oval(c, x - r * 0.26, y - r * 0.48, r * 0.4, r * 0.18, '#f4ffe4', -0.66);
}
function leaf(c, seed, pal) {
  const r = random(seed),
    rim = new Path2D(),
    rays = 64;
  c.translate(116, 116);
  const [hi, base, low] = pal;
  const dist = (a) => 99 + 4 * sin(7 * a + 0.1) + 2 * sin(13 * a) + sin(40 * a);
  const x = (a) => dist(a) * cos(a);
  const y = (a) => dist(a) * sin(a);
  rim.moveTo(-8, 4);
  for (let i = 0; i <= 146; i++) {
    const a = 0.14 + (i / 146) * (TAU - 0.22);
    rim.lineTo(x(a), y(a));
  }
  rim.closePath();
  brush(c, rim, bloom(c, -27, -42, 146, hi, base, low), '#2e654d', 1.8);
  c.save();
  c.clip(rim);
  for (let i = 0; i < rays; i++) {
    const a = (i * TAU) / rays,
      main = i % 4 === 0,
      b = a + 0.112;
    c.fillStyle = i % 2 ? '#ffff9810' : '#00321f09';
    c.beginPath();
    c.moveTo(-8, 4);
    c.lineTo(x(a), y(a));
    c.lineTo(x(b), y(b));
    c.fill();
    const vein = new Path2D();
    vein.moveTo(-8, 4);
    vein.quadraticCurveTo(40 * cos(a + 0.16), 40 * sin(a + 0.16), x(a), y(a));
    line(c, vein, main ? '#d1d87094' : '#b6da7a74', main ? 1.1 : 0.5);
    if (main) {
      for (let j = 0; j < 6; j++) {
        const d = 35 + j * 10;
        const v = a + (j % 2 ? 0.17 : -0.15);
        const branch = new Path2D();
        branch.moveTo(d * cos(a + 0.04) - 2, d * sin(a + 0.04) + 1);
        branch.quadraticCurveTo((d + 16) * cos(v), (d + 16) * sin(v), (d + 22) * cos(v), (d + 22) * sin(v));
        line(c, branch, '#c3ed7a5c', 0.72);
      }
    }
  }
  spray(c, r, 320, -110, -110, 220, 220, '#102e2548', 1.25);
  spray(c, r, 440, -110, -110, 220, 220, '#f2ed9c42', 1.33);
  line(c, rim, wash(c, -54, -92, 82, 70, '#daa44d', '#cfc869', '#77813b', '#1a562e'), 4);
  for (let i = 0; i < 14; i++) bead(c, r() * 196 - 98, r() * 197 - 97, r() ** 2 * 6 + 0.66);
  c.restore();
  oval(c, -7, 4, 6, 5, '#c5c55b');
  bead(c, -8, 1, 5);
}
function flower(c) {
  c.translate(120, 120);
  const r = random(42);
  const petal = new Path2D('M0 6C-33 -17 -27 -54 -2 -99Q0 -105 4 -96Q44 -29 0 6Z');
  for (let tier = 0; tier < 4; tier++) {
    const count = 14 - tier;
    for (let i = 0; i < count; i++) {
      const a = (TAU * i) / count + 0.65 * tier + r() * 0.14;
      place(c, 0, 0, a, (1 - tier * 0.17) * (0.89 + 0.15 * r()), () => {
        const lip = tier < 2 ? '#ee5780' : '#f598ae';
        c.scale(0.88, 1);
        shadow(c, 7, 0, 4, '#50132e73');
        brush(c, petal, wash(c, 0, 0, -2, -103, '#e94a66', '#ff8792', '#fff1e0', lip), '#ffb5a0', 0.8);
        c.shadowColor = 'transparent';
        brush(c, 'M0 4Q25 -35 0 -100Q46 -32 0 4Z', '#b114484d');
        line(c, 'M-2 1Q-24 -54 0 -100', '#fffbe996', 1.5);
        for (let j = -3; j <= 3; j++) {
          const d = new Path2D();
          d.moveTo(0, -4);
          d.quadraticCurveTo(j * 10, -56, 0, -101 + r() * 8);
          line(c, d, '#fa486064', 0.5);
        }
      });
    }
  }
  for (let i = 0; i < 64; i++) {
    const a = (TAU * i) / 64,
      d = 11 + r() * 12;
    place(c, 0, 0, a, 1, () => {
      c.fillStyle = '#ffdb74';
      c.fillRect(0, 0, 1.25, d);
      oval(c, 0.36, d, 1.1, 2.65, i % 2 ? '#ffec99' : '#f79019');
    });
  }
  oval(c, 0, 0, 12, 11, bloom(c, -2, -3, 14, '#fff1a4', '#d98e16'));
  for (let i = 0; i < 10; i++)
    oval(c, 8 * cos((TAU * i) / 10), 8 * sin((TAU * i) / 10), 1.25, 1.25, '#b5391c');
  oval(c, 0, 0, 3, 3, '#ffc72a');
}
export function garden() {
  const leaves = [
    ['#b6c862', '#578c45', '#153f33'],
    ['#7eb38a', '#277665', '#083a3d'],
    ['#e6ce58', '#8ea340', '#205337'],
    ['#85b299', '#497d62', '#103f35'],
  ].map((pal, i) => block(232, 232, (c) => leaf(c, 12 + i, pal), 1.48));
  const lotus = block(240, 240, flower, 1.6);
  // Off the edges here, overhanging the next pool a little further down.
  const groups = [
    [0.022, 0.2, 1.46, 0],
    [0.025, 0.78, 1.3, 1],
    [0.991, 0.235, 1.58, 1],
    [0.93, 0.851, 1.24, 0],
    [0.415, 1.22, 1.6, 1],
    [0.82, 1.6, 1.2, 0],
    [0.16, 2.2, 1.33, 0],
    [0.55, 2.94, 1.46, 1],
  ];
  const clump = [
    [-0.36, -0.32, 1.25, 1],
    [0.39, -0.52, 0.73, 2],
    [-0.79, 0.4, 0.97, 0],
    [0.44, 0.13, 0.71, 3],
    [0.16, 0.56, 0.64, 1],
    [0.88, -0.33, 0.47, 0],
  ];
  const r = random(21),
    angles = clump.map(() => r() * TAU);
  function draw(s) {
    const { c, t, W, H, narrow } = s;
    const base = narrow ? W * 0.121 : Math.min(W * 0.066, H * 0.11);
    for (const [i, [fx, fy, k, hasFlower]] of groups.entries()) {
      let x = fx * W,
        y = fy * H - s.u * 0.55 * H;
      if (y < -base * 4) y += H * 3.1;
      if (y < -base * 4 || y > H + base * 4) continue;
      c.save();
      c.translate(x, y + 3.4 * cos(0.52 * t + i * 0.4));
      if (fx > 0.51) c.scale(-1, 1);
      c.rotate(0.7 * sin(i * 3.6) + 0.016 * cos(t + i));
      c.scale(k * base, k * base);
      for (const [j, [dx, dy, radius, q]] of clump.entries()) {
        const X = dx + dx * 0.37,
          Y = dy * 1.76;
        const a = angles[j] + i * 10.2 + sin(t * 0.32 + i + j) * 0.049;
        const pad = leaves[(q + i) % 4];
        oval(c, X + 0.04, Y + 0.12, 0.96 * radius, 0.89 * radius, '#001a23b8', a);
        place(c, X, Y, a, radius, () => c.drawImage(pad, -1, -1, 2, 2));
      }
      if (hasFlower) {
        oval(c, 0.47, 0.09, 0.61, 0.6, '#091e28b0');
        place(c, 0.46, 0, 0.68 * i + sin(t * 0.24) * 0.062, 1, () =>
          c.drawImage(lotus, -0.77, -0.77, 1.54, 1.54),
        );
      }
      c.restore();
    }
  }
  return { draw };
}

// A notched cherry blossom petal. The same brush makes the letters and their drifting margins.
export function petals() {
  const petal = new Path2D('M0 12C-4 8 -14 -2 -9 -10Q-5 -15 0 -10Q4 -16 9 -11Q16 -4 0 12Z');
  return ['#f05670', '#f78a81', '#f988ac', '#ffa8a6', '#ffd1a2', '#d93d57', '#fb969a', '#fff0c1'].map(
    (p, i) =>
      block(
        28,
        32,
        (c) => {
          c.translate(14, 16);
          c.rotate(PI * 0.12);
          brush(
            c,
            petal,
            wash(c, -7, -6, 4, 12, i % 4 ? '#fff7d7' : '#ffa88f', p, i % 2 ? '#de3f5d' : '#ffcaad'),
            '#ed766c',
            0.7,
          );
          line(c, 'M0 11Q1 -1 0 -7', '#ffeded99', 1);
        },
        1.5,
      ),
  );
}
