/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The machines in the leaf: the skin with its two rows, the green stacks, the wheel that turns, the belt, the folk who work there.
import {
  TAU,
  bend,
  between,
  blend,
  dice,
  disc,
  down,
  eyes,
  figure,
  glow,
  line,
  oval,
  ring,
  slab,
  thin,
} from './draw.js';
import { LEAF as K } from './colours.js';
import { bar, linear, orb, radial, tube } from './finish.js';

export const STEEL = ['#4a6fd0', '#1c2c78', '#b6d2ff'];

/* ---- the skin of the cell: two rows of heads with their tails between them ---- */
export function skin(c, x0, x1, yAt, z, time) {
  const gap = 15 * z,
    r = 6.8 * z,
    deep = 17 * z;
  // it is one thick sheet, and the day comes through it
  c.beginPath();
  for (let x = x0; x <= x1 + gap; x += gap) c.lineTo(x, yAt(x) - deep);
  for (let x = x1 + gap; x >= x0; x -= gap) c.lineTo(x, yAt(x) + deep);
  c.fillStyle = '#bff06a';
  c.fill();
  for (const row of [-1, 1]) {
    c.strokeStyle = row < 0 ? '#5fc46a' : '#2fa877';
    c.lineWidth = 2.6 * z;
    c.lineCap = 'round';
    c.beginPath();
    for (let x = x0; x < x1; x += gap) {
      const y = yAt(x) + row * deep,
        s = Math.sin(time * 1.6 + x * 0.02) * 1.5 * z;
      for (const k of [-1, 1]) {
        c.moveTo(x + k * 2.6 * z, y);
        c.quadraticCurveTo(x + k * 4 * z + s, y - row * 6 * z, x + k * 2.4 * z, y - row * 13 * z);
      }
    }
    c.stroke();
  }
  for (const row of [-1, 1])
    for (let x = x0; x < x1; x += gap)
      orb(
        c,
        x,
        yAt(x) + row * deep,
        r,
        row < 0 ? ['#a6f08a', '#3fb573', '#f4ffd0'] : ['#3fd79a', '#128a78', '#c8ffd8'],
        {
          way: -1.7,
          rim: 0,
          shine: 0.7,
        },
      );
}

/* ---- a stack of green discs. `awake` is how much light it has just had, `far` how much air is in front of it ---- */
const AIR = '#3cc7a0';
export function stack(c, x, floor, wide, count, z, awake = 0, far = 0) {
  const high = 21 * z,
    haze = (k) => (far ? blend(k, AIR, far) : k);
  for (let i = 0; i < count; i++) {
    const y = floor - (i + 1) * high,
      w = wide * (1 - 0.05 * Math.sin((i / count) * Math.PI)) * (1 - 0.015 * i),
      lit = far ? 0 : awake * (0.4 + 0.6 * (i / count)),
      [top, side, low] = i % 2 ? ['#6fe27c', '#27b06c', '#0f7a62'] : ['#9cf07c', '#48cf6c', '#168a63'];
    slab(c, x - w / 2, y + 3 * z, w, high - 2 * z, high / 2, haze('#085a55'));
    slab(
      c,
      x - w / 2,
      y,
      w,
      high - 5 * z,
      high / 2,
      linear(
        c,
        x - w / 2,
        0,
        x + w / 2,
        0,
        [0, haze(side)],
        [0.24, haze(top)],
        [0.6, haze(side)],
        [1, haze(low)],
      ),
    );
    if (far > 0.5) continue;
    slab(c, x - w / 2 + 9 * z, y + 2 * z, w * 0.5, 2.8 * z, 1.4 * z, thin('#ffffff', far ? 0.25 : 0.6));
    if (far) continue;
    for (let k = 0; k < 4; k++)
      disc(c, x + w * (0.12 + k * 0.09), y + 8 * z, 2.5 * z, lit > 0.15 ? '#fffbd0' : thin('#0b6b57', 0.75));
    if (lit > 0.02) slab(c, x - w / 2, y, w, high - 5 * z, high / 2, thin('#fff27a', lit * 0.45));
  }
  return floor - count * high;
}

// the leaves on top that catch the light: a flower of pads on a stalk, turned to where the light is
export function dish(c, x, y, z, turn, awake) {
  line(
    c,
    [
      [x, y + 4 * z],
      [x, y - 22 * z],
    ],
    8 * z,
    K.green[1],
  );
  c.save();
  c.translate(x, y - 26 * z);
  c.rotate(turn);
  for (const [i, colour] of [K.green[1], K.green[2], K.green[3]].entries())
    for (const side of i === 2 ? [0] : [-1, 1]) {
      c.save();
      c.rotate(side * (0.95 - i * 0.42));
      oval(c, 0, -26 * z, 12 * z, 25 * z, colour);
      oval(c, -3 * z, -32 * z, 3.6 * z, 10 * z, thin('#ffffff', 0.28));
      c.restore();
    }
  if (awake > 0.03) glow(c, 0, -24 * z, 14 * z, '#fff27a', { strength: 0.16 * awake, far: 3.4 });
  disc(c, 0, 0, 9 * z, K.brass[1]);
  disc(c, -2 * z, -2 * z, 3.4 * z, K.brass[2]);
  c.restore();
}

/* ---- the wheel in the wall. Every turn fills three little batteries ---- */
export function wheel(c, x, y, r, turn, z) {
  housing(c, x, y, r, z);
  rotor(c, x, y, r, turn);
  eyes(c, x, y, r * 0.05, r * 0.09, K.ink, turn * 0.5);
}
export function housing(c, x, y, r, z) {
  disc(c, x + r * 0.05, y + r * 0.1, r * 1.38, thin('#062a4a', 0.4));
  disc(c, x, y, r * 1.2, radial(c, x, y, 0, r * 1.2, [0, '#2a4aa8'], [0.7, '#152a6e'], [1, '#0c1a4c']));
  tube(c, x, y, r * 1.25, r * 0.17, STEEL);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    orb(
      c,
      x + Math.cos(a) * r * 1.25,
      y + Math.sin(a) * r * 1.25,
      r * 0.045,
      ['#ffd45e', '#b8661c', '#fff6c8'],
      {
        rim: 0,
        shine: 0,
      },
    );
  }
  ring(c, x, y, r * 1.12, 2 * z, thin('#9fc4ff', 0.25));
}
export function rotor(c, x, y, r, turn) {
  if (c.stamp) return figure(c, 'rotor', [2.16, 2.16], (q) => rotor(q, 0, 0, 1, 0), x, y, r, { turn });
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  for (let i = 0; i < 6; i++) {
    c.rotate(TAU / 6);
    const [base, dark, bright] =
      i % 2 ? ['#ff6f7a', '#b82a70', '#ffd0b8'] : ['#ffc83d', '#e07a24', '#fffac0'];
    oval(
      c,
      0,
      -r * 0.64,
      r * 0.27,
      r * 0.4,
      linear(c, -r * 0.27, 0, r * 0.27, 0, [0, bright], [0.35, base], [1, dark]),
    );
    oval(c, -r * 0.1, -r * 0.72, r * 0.045, r * 0.2, thin('#ffffff', 0.55), 0.12);
  }
  orb(c, 0, 0, r * 0.34, STEEL, { shine: 0 });
  disc(c, 0, 0, r * 0.2, '#dbe8ff');
  c.restore();
}
export function battery(c, x, y, z, full = 1, turn = 0) {
  if (c.stamp) return figure(c, 'battery', [24, 40, 0, -2], (q) => battery(q, 0, 0, 1), x, y, z, { turn });
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  bar(c, -9 * z, -14 * z, 18 * z, 28 * z, 6 * z, ['#2f4aa0', '#16235c', '#8fb0ee'], true);
  slab(c, -4 * z, -18 * z, 8 * z, 6 * z, 2 * z, K.steel[2]);
  bar(
    c,
    -6 * z,
    11 * z - 22 * z * full,
    12 * z,
    22 * z * full,
    4 * z,
    ['#c4f75c', '#5fbf3c', '#fbffd0'],
    true,
  );
  eyes(c, 0, -2 * z, 1.8 * z, 3.2 * z, K.ink, x * 0.01);
  c.restore();
}

/* ---- the belt ---- */
export function belt(c, x0, x1, y, z, run) {
  bed(c, x0, x1, y, z);
  treads(c, x0, x1, y, z, run);
}
export function bed(c, x0, x1, y, z) {
  const h = 26 * z;
  for (let x = x0 + 70 * z; x < x1; x += 190 * z)
    bar(c, x - 12 * z, y + h * 0.6, 24 * z, 260 * z, 5 * z, ['#2a62a8', '#123a6e', '#7fc0f0'], true);
  slab(c, x0 - 20 * z, y + 8 * z, x1 - x0 + 40 * z, h, h / 2, thin('#04263c', 0.5));
  bar(c, x0 - 20 * z, y, x1 - x0 + 40 * z, h, h / 2, ['#33509f', '#141f58', '#9dbcff']);
  for (let x = x0 + 24 * z; x < x1; x += 58 * z) orb(c, x, y + 16 * z, 8 * z, STEEL, { shine: 0 });
}
export function treads(c, x0, x1, y, z, run) {
  const gap = 46 * z,
    from = ((run % gap) + gap) % gap;
  for (let x = x0 - gap + from; x < x1 + gap; x += gap)
    slab(c, x, y + 1.6 * z, 12 * z, 4.6 * z, 2.3 * z, '#7f9be2');
  for (let x = x0 + 24 * z; x < x1; x += 58 * z) {
    c.save();
    c.translate(x, y + 16 * z);
    c.rotate(run / (8 * z));
    slab(c, -1.4 * z, -6 * z, 2.8 * z, 12 * z, 1 * z, '#1a2752');
    c.restore();
  }
}
export function hexagon(c, x, y, r, colours = K.sugar, turn = 0) {
  if (c.stamp)
    return figure(
      c,
      'hexagon ' + colours,
      [2.3, 2.4, 0, 0.08],
      (q) => hexagon(q, 0, 0, 1, colours),
      x,
      y,
      r,
      { turn, keep: 40 },
    );
  const trace = (k, dy = 0) => {
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + turn;
      c.lineTo(x + Math.cos(a) * k, y + dy + Math.sin(a) * k);
    }
    c.closePath();
  };
  c.lineJoin = 'round';
  c.lineWidth = r * 0.34;
  trace(r * 0.83, r * 0.16);
  c.fillStyle = c.strokeStyle = colours[2];
  c.fill();
  c.stroke();
  trace(r * 0.83);
  c.fillStyle = c.strokeStyle =
    r > 6
      ? linear(
          c,
          x - r * 0.5,
          y - r,
          x + r * 0.5,
          y + r,
          [0, colours[0]],
          [0.35, colours[1]],
          [1, blend(colours[1], colours[2], 0.6)],
        )
      : colours[1];
  c.fill();
  c.stroke();
  trace(r * 0.5, -r * 0.08);
  c.fillStyle =
    r > 6
      ? linear(c, x, y - r * 0.6, x, y + r * 0.5, [0, '#ffffff', 0.95], [1, colours[0], 0.5])
      : colours[0];
  c.fill();
}

/* ---- the folk ---- */
const HATS = ['#ffd447', '#ff6b5e', '#ffffff', '#ffd447'];
export function worker(c, x, y, z, i, time, { holds = null, glad = 0, flip = false, keep = 0 } = {}) {
  if (c.stamp || keep) {
    // four steps are enough to walk
    const n = Math.floor(((time * 7 + i * 2) * 4) / TAU) % 4,
      up = glad ? Math.abs(Math.sin(time * 9 + i)) * 26 * z * glad : 0;
    return figure(
      c,
      `worker ${i} ${!!holds}`,
      [70, 92, 0, -34],
      (q, n) => worker(q, 0, 0, 1, i, ((n + 0.4) * TAU) / 28 - (i * 2) / 7 + TAU, { holds }),
      x,
      y - up,
      z,
      { flip, keep, pose: n, poses: 4 },
    );
  }
  const r = between(i, 13, 18) * z,
    tone = i % 3,
    base = ['#5fdc7c', '#38c9b0', '#b6e85a'][tone],
    dark = ['#28a765', '#1d9890', '#7fbf3c'][tone],
    walk = time * 7 + i * 2,
    hop = glad ? Math.abs(Math.sin(time * 9 + i)) * 26 * z * glad : Math.abs(Math.sin(walk)) * 3 * z;
  c.save();
  c.translate(x, y - hop);
  if (flip) c.scale(-1, 1);
  for (const side of [-1, 1])
    slab(
      c,
      side * r * 0.42 - r * 0.2 + Math.sin(walk + side) * r * 0.2,
      -r * 0.42,
      r * 0.44,
      r * 0.42,
      r * 0.2,
      dark,
    );
  orb(c, 0, -r * 1.3, r, [base, dark, '#f2ffd0'], { back: blend(dark, '#1f4fae', 0.4), shine: 0.7 });
  eyes(c, r * 0.28, -r * 1.36, r * 0.13, r * 0.26, K.ink, time + i * 1.7);
  const hat = HATS[i % 4];
  c.fillStyle = linear(
    c,
    -r * 0.5,
    -r * 2.4,
    r * 0.5,
    -r * 1.86,
    [0, '#ffffff'],
    [0.4, hat],
    [1, blend(hat, '#c04a5a', 0.4)],
  );
  c.beginPath();
  c.arc(0, -r * 1.86, r * 0.62, Math.PI, 0);
  c.fill();
  slab(c, -r * 0.72, -r * 1.94, r * 1.6, r * 0.17, r * 0.08, blend(hat, '#c04a5a', 0.18));
  if (holds) {
    for (const side of [-1, 1])
      line(
        c,
        [
          [side * r * 0.7, -r * 1.2],
          [side * r * 0.5, -r * 2.5],
        ],
        r * 0.22,
        dark,
      );
    holds(c, 0, -r * 3.05 + Math.sin(walk * 2) * 1.2 * z, r);
  }
  c.restore();
}
// one breath of air: a dark ball with two red ones
export const air = (c, x, y, r) => {
  disc(c, x - r * 0.72, y, r * 0.46, '#f0524f');
  disc(c, x + r * 0.72, y, r * 0.46, '#f0524f');
  disc(c, x, y, r * 0.52, '#23304f');
  disc(c, x - r * 0.15, y - r * 0.16, r * 0.14, '#7f93c9');
};

// The slowest worker in the building, and the building stands on them
export function sleeper(c, x, y, z, time) {
  const breathe = 1 + Math.sin(time * 0.9) * 0.018;
  if (c.stamp)
    return figure(c, 'sleeper', [290, 200, 6, -78], (q) => sleeper(q, 0, 0, 1, 4), x, y, z, {
      wide: 1 / breathe,
      tall: breathe,
    });
  c.save();
  c.translate(x, y);
  c.scale(1 / breathe, breathe);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI + Math.PI,
      px = Math.cos(a) * 78 * z,
      py = Math.sin(a) * 92 * z - 34 * z;
    orb(c, px, py, 41 * z, i % 2 ? ['#9a5cf0', '#5a2bb8', '#e0c4ff'] : ['#8748e0', '#4d22a4', '#d0acff'], {
      way: -2,
      rim: 0.5,
      shine: 0,
    });
  }
  bar(c, -116 * z, -98 * z, 232 * z, 98 * z, 44 * z, ['#8748e0', '#4d22a4', '#9a5cf0']);
  slab(
    c,
    -116 * z,
    -34 * z,
    232 * z,
    34 * z,
    17 * z,
    linear(c, -116 * z, 0, 116 * z, 0, [0, '#6a34c4'], [1, '#3f1a8c']),
  );
  oval(
    c,
    -6 * z,
    -78 * z,
    84 * z,
    62 * z,
    radial(c, -34 * z, -112 * z, 0, 120 * z, [0, '#d2a8ff'], [0.4, '#a368f5'], [1, '#7f42d8']),
  );
  oval(c, -34 * z, -112 * z, 22 * z, 9 * z, thin('#ffffff', 0.35), -0.4);
  // half asleep
  for (const side of [-1, 1]) {
    disc(c, side * 26 * z, -84 * z, 13 * z, '#ffffff');
    disc(c, side * 26 * z + 2 * z, -80 * z, 6 * z, '#2a0f57');
    c.fillStyle = '#8a4fe0';
    c.beginPath();
    c.arc(side * 26 * z, -84 * z, 14 * z, Math.PI * 0.98, Math.PI * 2.02);
    c.fill();
  }
  slab(c, -11 * z, -56 * z, 22 * z, 5 * z, 2.5 * z, '#5a2ba8');
  // one at a time
  const at = (time * 0.12) % 1,
    hx = 96 * z,
    hy = -60 * z - Math.sin(at * Math.PI) * 60 * z;
  bend(c, [84 * z, -48 * z], [124 * z, -40 * z], [hx + 14 * z, hy + 14 * z], 17 * z, '#7a3fd0');
  air(c, hx + 14 * z, hy - 4 * z, 15 * z);
  c.restore();
}

// what goes up: air that somebody else can breathe
export function bubbles(c, x0, x1, y0, y1, z, time, count) {
  for (let i = 0; i < count; i++) {
    const k = (time * between(i, 0.035, 0.09) + dice(i * 3)) % 1,
      x = between(i * 7, x0, x1) + Math.sin(time * 1.1 + i) * 12 * z,
      y = y1 + (y0 - y1) * k,
      r = between(i * 11, 4, 13) * z * (0.6 + 0.4 * k);
    disc(c, x, y, r, thin('#9ff5ea', 0.16));
    ring(c, x, y, r, 1.8 * z, thin('#c9fff4', 0.6));
    disc(c, x - r * 0.35, y - r * 0.35, r * 0.2, thin('#ffffff', 0.9));
  }
}
export const wash = (c, y0, y1) => down(c, y0, y1, '#4fd68c', '#17a58a', '#0d7486', '#0c4a78');
