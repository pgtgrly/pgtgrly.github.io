/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way down through the air, in one go: straight down on a quilt of fields, and at the last moment level, low over the
// ground, towards one garden. Everything here has a place in metres: x to the right, y up, z away from us.
import { TAU, between, blend, clamp, dice, disc, down, ease, mix, step, thin } from './draw.js';
import { LAND } from './colours.js';

export const HIGH = 42000; // metres above the garden when it begins
const LOW = 9; // and when it is over
const PLOTS = ['#5fc45a', '#2f9f5a', '#8fd45e', '#1f8a5a', '#46b56a', '#e3c24e', '#2aa67a', '#b7dc5c'];
const DEEP = 7; // how many sizes of field there are, each four times as wide as the one before
const LEAST = 6; // metres: the smallest
const AROUND = 8; // fields to each side of the garden

const same = (...n) => dice(n.reduce((sum, v, i) => sum + v * [1, 57.3, 211.7][i], 3.1));
const tones = new Map();
// a field has nearly the colour of the bigger one that it is a part of
function tone(j, i, k) {
  const key = `${j} ${i} ${k}`;
  if (!tones.has(key))
    tones.set(
      key,
      j >= DEEP - 1
        ? PLOTS[Math.floor(same(j, i, k) * 5)]
        : blend(
            tone(j + 1, Math.floor(i / 4), Math.floor(k / 4)),
            PLOTS[Math.floor(same(j * 9, i, k) * PLOTS.length)],
            0.2 + 0.4 * same(j * 5, i, k),
          ),
    );
  return tones.get(key);
}
const corner = (j, i, k) => {
  const long = LEAST * 4 ** j,
    x = (i - 0.5 + 0.5 * (same(j, i, k) - 0.5)) * long,
    z = (k - 0.5 + 0.5 * (same(j + 20, i, k) - 0.5)) * long;
  return [x * 0.94 - z * 0.34, 0, x * 0.34 + z * 0.94]; // nobody's fields lie square to where you come from
};

const HOUSES = Array.from({ length: 16 }, (_, i) => [
  between(i * 3, -1, 1) * 150,
  between(i * 7, 0.1, 1) * 260 + 24,
  i,
]);
const CLOUDS = Array.from({ length: 46 }, (_, i) => {
  const y = 240 * 90 ** dice(i * 3.3),
    far = y * between(i * 7, 0.06, 0.85),
    a = dice(i * 5) * TAU;
  return [Math.cos(a) * far, y, Math.sin(a) * far, y * between(i * 11, 0.05, 0.13), i];
}).sort((a, b) => a[1] - b[1]);

// `k` is how much of the way is behind us. Gives where the Sun is on the screen, and how many metres are in the window
export function dive(c, s, k) {
  const { W, H, near, time } = s,
    F = Math.max(H * 0.95, W * 0.6),
    far = HIGH * (LOW / HIGH) ** (ease(clamp(k * 1.04)) * 0.35 + clamp(k * 1.02) * 0.65),
    tilt = mix(TAU / 4, 0.055, ease(clamp((k - 0.42) / 0.5))),
    [sin, cos] = [Math.sin(tilt), Math.cos(tilt)],
    cam = [0, far * sin, -far * cos];
  // to the screen: [x, y, how many px a metre is there], or null when it is behind us
  const see = ([x, y, z]) => {
    const [dy, dz] = [y - cam[1], z - cam[2]],
      deep = dz * cos - dy * sin;
    if (deep < far * 0.03) return null;
    const px = F / deep;
    return [W / 2 + x * px, H / 2 - (dy * cos + dz * sin) * px, px];
  };
  const shape = (q, points, colour) => {
    const all = points.map(see);
    if (all.includes(null)) return;
    q.fillStyle = colour;
    q.beginPath();
    for (const [x, y] of all) q.lineTo(x, y);
    q.fill();
  };
  const level = H / 2 - F * Math.tan(Math.min(tilt, 1.5)), // where the ground ends and the sky begins
    sun = [W * 0.33, level - H * 0.26];
  c.fillStyle = '#4fbf60';
  c.fillRect(0, 0, W, H);

  /* fields */
  const across = F / far;
  for (let j = DEEP - 1; j >= 0; j--) {
    const long = LEAST * 4 ** j,
      px = long * across,
      seen = step(9, 26, px);
    if (!seen || px > 2600) continue;
    c.globalAlpha = seen;
    for (let kk = AROUND; kk >= -AROUND; kk--)
      for (let i = -AROUND; i <= AROUND; i++) {
        const q = [corner(j, i, kk), corner(j, i + 1, kk), corner(j, i + 1, kk + 1), corner(j, i, kk + 1)],
          p = q.map(see);
        if (p.includes(null)) continue;
        const [x0, x1, y0, y1] = [
          Math.min(...p.map((v) => v[0])),
          Math.max(...p.map((v) => v[0])),
          Math.min(...p.map((v) => v[1])),
          Math.max(...p.map((v) => v[1])),
        ];
        if (x1 < 0 || x0 > W || y1 < 0 || y0 > H || y1 - y0 < 0.4) continue;
        const colour = tone(j, i, kk),
          mx = (p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4,
          my = (p[0][1] + p[1][1] + p[2][1] + p[3][1]) / 4,
          tight = px > 40 ? 0.965 : 1; // a hedge between two
        c.fillStyle = colour;
        c.beginPath();
        for (const [x, y] of p) c.lineTo(mx + (x - mx) * tight, my + (y - my) * tight);
        c.fill();
        const what = same(j + 40, i, kk);
        if (what < 0.36 && x1 - x0 > 46 && y1 - y0 > 5) {
          // rows of whatever grows there
          c.strokeStyle = thin(what < 0.18 ? '#2a8a4c' : '#fff6b0', 0.34);
          c.lineWidth = Math.max(0.8, (x1 - x0) * 0.016);
          c.beginPath();
          for (let n = 1; n < 8; n++) {
            const f = n / 8;
            c.moveTo(mix(p[0][0], p[1][0], f), mix(p[0][1], p[1][1], f));
            c.lineTo(mix(p[3][0], p[2][0], f), mix(p[3][1], p[2][1], f));
          }
          c.stroke();
        } else if (what > 0.86 && x1 - x0 > 16 && px < 700) wood(c, see, q, long, i * 31 + kk);
      }
  }
  c.globalAlpha = 1;

  /* a river, a road */
  strip(
    c,
    see,
    (t) => [(t - 0.5) * 60000, Math.sin(t * 9) * 1100 + Math.sin(t * 31) * 300 + 1900],
    90,
    '#4fb0f2',
  );
  strip(
    c,
    see,
    (t) => [Math.sin(t * 7 + 1) * 900 + Math.sin(t * 40) * 60 - 700 * t, (t - 0.35) * 24000],
    12,
    '#fff0cf',
  );
  /* the village that the garden belongs to */
  if (far < 5200)
    for (const [x, z, i] of [...HOUSES].sort((a, b) => b[1] - a[1]))
      house(near, shape, x, z, i, step(5200, 2600, far));

  /* the sky, once we look up */
  if (level > -H * 0.35) {
    c.fillStyle = down(c, level - H * 0.8, level, ...LAND.sky[0]);
    c.fillRect(0, 0, W, Math.max(0, level));
    for (let i = 0; i < 3; i++) {
      c.fillStyle = LAND.hills[0][i];
      c.beginPath();
      c.moveTo(0, level + 3);
      for (let x = 0; x <= W + 20; x += 20)
        c.lineTo(
          x,
          level + 3 - (0.6 + Math.sin(x * 0.004 * (1 + i * 0.3) + i * 2 + 1) * 0.4) * H * (0.1 - i * 0.026),
        );
      c.lineTo(W + 20, level + 3);
      c.fill();
    }
    disc(c, ...sun, H * 0.07, '#fff6cf');
    disc(c, ...sun, H * 0.055, '#ffffff');
    disc(s.fire, ...sun, H * 0.07, '#ffe9b0');
  }

  /* clouds, from the lowest up: we come through all of them */
  for (const [x, y, z, r, i] of CLOUDS) {
    const at = see([x + time * 3, y, z]);
    if (!at || y > cam[1]) continue;
    const size = r * at[2],
      close = clamp((cam[1] - y) / y / 0.25); // it is around us, and then it is gone
    if (size < 3 || at[0] < -size * 3 || at[0] > W + size * 3 || at[1] < -size * 2 || at[1] > H + size * 2)
      continue;
    const shade = see([x + time * 3 + y * 0.3, 0, z - y * 0.12]);
    if (shade && size < 400) puff(c, shade[0], shade[1], r * shade[2], i, thin('#1c5a5a', 0.2 * close), sin);
    puff(near, at[0], at[1], size, i, thin('#ffffff', 0.93 * close), 1);
  }
  return { sun, open: 0.6 * step(-H * 0.3, H * 0.25, level), across: W / across };
}

function puff(c, x, y, size, i, colour, flat) {
  c.fillStyle = colour;
  c.beginPath();
  for (let n = 0; n < 6; n++) {
    const a = (n / 6) * TAU + i,
      r = size * between(n + i * 7, 0.42, 0.8),
      [px, py] = [x + Math.cos(a) * size * 0.95, y + Math.sin(a) * size * 0.4 * flat];
    c.moveTo(px + r, py);
    c.ellipse(px, py, r, r * Math.max(0.3, flat * 0.85), 0, 0, TAU);
  }
  c.fill();
}
function wood(c, see, q, long, seed) {
  for (let n = 0; n < 7; n++) {
    const [f, g] = [between(n * 3 + seed, 0.12, 0.88), between(n * 5 + seed, 0.12, 0.88)],
      at = see([
        mix(mix(q[0][0], q[1][0], f), mix(q[3][0], q[2][0], f), g),
        long * 0.1,
        mix(mix(q[0][2], q[1][2], f), mix(q[3][2], q[2][2], f), g),
      ]);
    if (!at) continue;
    const r = long * between(n + seed, 0.09, 0.17) * at[2];
    disc(c, at[0] + r * 0.3, at[1] + r * 0.34, r, thin('#14604a', 0.55));
    disc(c, at[0], at[1], r, '#2a9a5a');
    disc(c, at[0] - r * 0.2, at[1] - r * 0.24, r * 0.7, '#43b968');
  }
}
// something long that lies on the ground, never thinner than it can be seen from up here
function strip(c, see, way, wide, colour) {
  const [left, right] = [[], []];
  for (let i = 0; i <= 120; i++) {
    const [x, z] = way(i / 120),
      [u, v] = way((i + 0.5) / 120),
      mid = see([x, 0, z]);
    if (!mid) continue;
    const half = Math.max(wide, 2 / mid[2]) / 2 / Math.hypot(u - x, v - z),
      [a, b] = [
        see([x - (v - z) * half, 0, z + (u - x) * half]),
        see([x + (v - z) * half, 0, z - (u - x) * half]),
      ];
    if (!a || !b) continue;
    left.push(a);
    right.unshift(b);
  }
  c.fillStyle = colour;
  c.beginPath();
  for (const [x, y] of [...left, ...right]) c.lineTo(x, y);
  c.fill();
}
function house(c, shape, x, z, i, seen) {
  const w = 5 + dice(i) * 3,
    d = 7,
    h = 5,
    roof = ['#ff6f5e', '#e2555a', '#ff9a4d'][i % 3];
  c.globalAlpha = seen;
  shape(
    c,
    [
      [x - w, 0, z],
      [x + w, 0, z],
      [x + w, h, z],
      [x - w, h, z],
    ],
    '#fff0d8',
  );
  shape(
    c,
    [
      [x - w - 1, h - 0.4, z - 1],
      [x + w + 1, h - 0.4, z - 1],
      [x + w * 0.8, h + 5, z + d],
      [x - w * 0.8, h + 5, z + d],
    ],
    roof,
  );
  shape(
    c,
    [
      [x - w - 1, h - 0.4, z + d * 2],
      [x + w + 1, h - 0.4, z + d * 2],
      [x + w * 0.8, h + 5, z + d],
      [x - w * 0.8, h + 5, z + d],
    ],
    '#b5364f',
  );
  shape(
    c,
    [
      [x - 1, 0, z - 0.1],
      [x + 1, 0, z - 0.1],
      [x + 1, 3, z - 0.1],
      [x - 1, 3, z - 0.1],
    ],
    '#2f8f9a',
  );
  c.globalAlpha = 1;
}

// the last thing before the garden: grass, from below the window to above it, right in front of us
export function grass(c, s, k) {
  if (k <= 0 || k >= 1) return;
  const n = 34;
  c.save();
  c.globalAlpha = 1 - step(0.56, 0.86, k); // its lower end is never seen
  for (let layer = 0; layer < 3; layer++) {
    c.fillStyle = ['#1f7f4a', '#15683f', '#0d4f36'][layer];
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const x = ((i + dice(i + layer * 50) - 0.3) / n) * s.W * 1.1 - s.W * 0.05,
        wide = (s.W / n) * between(i * 3 + layer, 1.4, 2.6),
        high = s.H * between(i * 7 + layer * 9, 0.7, 1.25),
        foot = s.H * (2.2 - k * 3.4 + layer * 0.14),
        lean = between(i * 5 + layer, -0.5, 0.5) * wide * 2 + Math.sin(s.time * 6 + i) * 6;
      c.moveTo(x - wide, foot + s.H * 0.6);
      c.quadraticCurveTo(x - wide * 0.6, foot - high * 0.4, x + lean, foot - high);
      c.quadraticCurveTo(x + wide * 0.8, foot - high * 0.4, x + wide, foot + s.H * 0.6);
    }
    c.fill();
  }
  c.restore();
}
