/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, Fetch and the cat, as a watchmaker would make them: glaze between gold wires, and steel for the joints. Each is a
// handful of loose parts, so that they can reach, walk and lie down. A robot is 130 units high, a dog 96.
import { atan2, cos, sin, hypot, min, max, PI, clip } from './paintbox.js';

const GOLD = '#f0b85a',
  STEEL = '#a9bccb',
  DARK = '#15101f',
  GLOW = '#d8ffe0';
const block = (x, y, w, h, r) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
// a shape in glaze with a gold wire round it
function glaze(t, p, ink, up, wire = 1.5) {
  t.line(p, wire * 2, GOLD, min(1, up + 0.12), 0.9);
  t.fill(p, ink, up, -0.9);
}
const wash = (t, y, Y, ...inks) => {
  const g = t.ink.createLinearGradient(0, y, 0, Y);
  inks.forEach((c, i) => g.addColorStop(i / (inks.length - 1), c));
  return g;
};

export function makeBotch(book, fine) {
  const o = {},
    how = { fine, reach: 5, steep: 1.7, hollow: 5 };
  o.head = book.make(
    100,
    62,
    (t) => {
      for (const k of [-1, 1]) {
        t.disc(k * 38, 0, 10, '#c4581c', 0.4, -0.8, 12);
        t.disc(k * 42, 0, 6, STEEL, 0.55, 0.9, 8);
        t.disc(k * 44, 0, 2.6, GOLD, 0.8, 0.9, 3.4);
      }
      const shell = block(-37, -28, 74, 56, 18);
      glaze(t, shell, wash(t, -28, 28, '#ffa049', '#f47f22', '#d45f16'), 0.6);
      t.fill(shell, null, t.dome(0, -4, 52, 0.92, 0.45, -0.9));
      // the wires that hold the glaze, and lighter cells along the brow
      t.fill('M-24 -22Q0 -29 24 -22L21 -17Q0 -23 -21 -17Z', '#ffc97a', 0.86, -0.9);
      t.line('M-26 -21Q0 -30 26 -21M-22 -15.5Q0 -21 22 -15.5', 1.1, GOLD, 0.95, 0.9);
      t.fill(block(-28.5, -17, 57, 39, 9), GOLD, 0.95, 0.95);
      t.fill(block(-26, -14.5, 52, 34, 7), '#0c1220', 0.3, -1);
      t.fill('M-23 -12H8L-10 17H-23Z', '#1a2740', null);
      t.fill(block(-7, 22.6, 14, 2.4, 1), DARK, 0.4, 0.5);
    },
    how,
  );
  o.eye = book.make(
    10,
    22,
    (t) => {
      t.fill(block(-3.6, -9, 7.2, 18, 2.4), GLOW, 0.7, -0.5);
    },
    { fine, reach: 2 },
  );
  o.antenna = book.make(
    16,
    36,
    (t) => {
      t.line('M2 17Q0 6 -1 -7', 3, STEEL, 0.6, 0.9);
      glaze(t, block(-6, -16, 11, 11, 3.4), wash(t, -16, -5, '#ffc46e', '#ee7a20'), 0.7, 1);
    },
    how,
  );
  o.body = book.make(
    46,
    46,
    (t) => {
      t.fill(block(-8, -21, 16, 9, 2), STEEL, t.rod(-9, 0, 9, 0, 0.1, 0.7, 0.8));
      const b = block(-20, -15, 40, 33, 13);
      glaze(t, b, wash(t, -15, 18, '#ff9a42', '#e9701a', '#b84c12'), 0.6);
      t.fill(b, null, t.dome(-2, -2, 26, 0.95, 0.35, -0.9));
      t.disc(0, 2, 11.6, GOLD, 0.95, 0.95);
      t.disc(0, 2, 9.8, '#0f3f43', 0.45, -0.9);
      // a little keyhole that shines
      t.fill('M-2.1 3.4A4.2 4.2 0 1 1 2.1 3.4L3.6 9H-3.6Z', '#baf7cf', 0.6, -0.5);
    },
    how,
  );
  // a limb lies along x, and is stretched between two joints
  o.limb = book.make(
    30,
    12,
    (t) => {
      t.fill(block(-14, -4.6, 28, 9.2, 4.4), GOLD, t.rod(0, -5, 0, 5, 0.1, 0.8, 0.8));
      t.fill(
        block(-13, -3.7, 26, 7.4, 3.6),
        wash(t, -4, 4, '#ffa049', '#d45f16'),
        t.rod(0, -4, 0, 4, 0.3, 1, -0.9),
      );
    },
    { fine, reach: 1.5, steep: 1.9 },
  );
  o.joint = book.make(
    14,
    14,
    (t) => {
      t.disc(0, 0, 6, STEEL, t.dome(0, 0, 6, 1, 0.2, 0.9));
      t.disc(0, 0, 2, '#4c5d70', 0.5, 0.7);
    },
    { fine, reach: 1.6 },
  );
  o.hand = book.make(
    18,
    18,
    (t) => {
      t.disc(0, 0, 7.6, GOLD, 0.4, 0.9);
      t.disc(0, 0, 6.6, '#ffb964', t.dome(-1, -1, 8, 1, 0.3, -0.9));
      t.line('M1 -6Q-3 0 1 6', 1.2, '#a94f16', 0.35, -0.7);
    },
    { fine, reach: 2 },
  );
  o.foot = book.make(
    26,
    20,
    (t) => {
      t.fill(block(-5.5, -9, 11, 11, 3), '#b4531f', t.rod(-6, 0, 6, 0, 0.1, 0.7, -0.8));
      glaze(t, block(-10, -1, 20, 9, 4), wash(t, -1, 8, '#ff9a42', '#c9590f'), 0.7, 1);
      t.fill(block(-10.6, 5.8, 21.2, 3.4, 1.4), '#5a6f86', 0.6, 0.8);
    },
    { fine, reach: 2.4 },
  );
  return o;
}

// where the elbow is, when the shoulder and the hand are given
function bend(x, y, X, Y, long, way) {
  const d = min(hypot(X - x, Y - y), long * 2 - 0.01),
    a = atan2(Y - y, X - x),
    k = Math.acos(clip(d / 2 / long)) * way;
  return [x + cos(a + k) * long, y + sin(a + k) * long];
}
const span = (b, sheet, x, y, X, Y, over, o) =>
  b.sheet(sheet, (x + X) / 2, (y + Y) / 2, {
    turn: atan2(Y - y, X - x),
    wide: (hypot(X - x, Y - y) + over) / sheet.w,
    ...o,
  });

// Feet at x, y. `left` and `right` are where his hands are, from his feet, in his own units. `lean` tips him, `look` moves his
// eyes, `shut` closes them, `squash` makes him duck
export function botch(b, o, x, y, size, pose = {}) {
  const {
    lean = 0,
    look = [0, 0],
    shut = 0,
    squash = 0,
    left = [-26, -24],
    right = [26, -24],
    tilt = 0,
    glad = 0,
    flip = 1,
    step = 0,
    wag = 0,
  } = pose;
  const m = b.m;
  b.m = shift(m, x, y, size * flip, size);
  const c = cos(lean),
    s = sin(lean),
    at = (px, py) => [px * c - py * s, px * s + py * c + squash];
  const shade = { far: 5, soft: 1.8, alpha: 0.6 };
  b.fog(0, 0, 66, 14, { soft: 9, round: 7, alpha: 0.7 });
  b.sheet(o.foot, -10 - step, -9, { shade });
  b.sheet(o.foot, 11 + step, -9 - max(0, sin(step)) * 2, { shade });
  const [bx, by] = at(0, -29),
    arms = [
      [at(-18, -36), left, 1],
      [at(18, -36), right, -1],
    ];
  b.sheet(o.body, bx, by, { turn: lean, shade });
  const [hx, hy] = at(2 * lean, -73);
  const [ax, ay] = at(-22, -106);
  b.sheet(o.antenna, ax, ay, { turn: lean + tilt + wag });
  b.sheet(o.head, hx, hy, { turn: lean + tilt, shade });
  const cc = cos(lean + tilt),
    ss = sin(lean + tilt);
  for (const k of [-1, 1]) {
    const ex = k * 11.5 + look[0] * 6,
      ey = 1.5 + look[1] * 5;
    const wx = hx + ex * cc - ey * ss,
      wy = hy + ex * ss + ey * cc;
    b.glow(wx, wy, 26, 34, { ink: [0.4, 0.9, 0.6], alpha: 0.3 });
    if (glad) {
      const q = 5;
      span(b, o.eye, wx - q, wy + 2.5, wx, wy - 3.4, 3, { high: 0.17, glow: 1 });
      span(b, o.eye, wx, wy - 3.4, wx + q, wy + 2.5, 3, { high: 0.17, glow: 1 });
    } else
      b.sheet(o.eye, wx, wy, { turn: lean + tilt, high: max(0.12, 1 - shut), wide: 1 + shut * 0.5, glow: 1 });
  }
  for (const [[sx, sy], hand, way] of arms) {
    const [X, Y] = hand,
      [ex, ey] = bend(sx, sy, X, Y, 15, way);
    span(b, o.limb, sx, sy, ex, ey, 7, { shade: { far: 3, soft: 1.2, alpha: 0.5 } });
    span(b, o.limb, ex, ey, X, Y, 6, { shade: { far: 3, soft: 1.2, alpha: 0.5 } });
    b.sheet(o.joint, ex, ey);
    b.sheet(o.joint, sx, sy);
    b.sheet(o.hand, X, Y);
  }
  b.m = m;
}
// a twisted cord from one place to another, that hangs down by `slack` in its middle
export const makeCord = (book, fine) =>
  book.make(
    40,
    7,
    (t) => {
      t.fill('M-20 -2.4H20V2.4H-20Z', '#c98a4e', t.rod(0, -3, 0, 3, 0.1, 0.8, -0.5));
      for (let x = -22; x < 22; x += 4) t.line(`M${x} 2.4L${x + 3.4} -2.4`, 1, '#7a4326', 0.3, -0.4);
    },
    { fine: fine * 1.2, reach: 1.2 },
  );
export function cord(b, sheet, x, y, X, Y, slack = 0) {
  const n = 6;
  let px = x,
    py = y;
  for (let i = 1; i <= n; i++) {
    const k = i / n,
      qx = x + (X - x) * k,
      qy = y + (Y - y) * k + slack * 4 * k * (1 - k);
    span(b, sheet, px, py, qx, qy, 0.6, { shade: { far: 5, soft: 1.6, alpha: 0.5 } });
    px = qx;
    py = qy;
  }
}
export function shift(m, x, y, kx, ky = kx) {
  const o = m.slice();
  for (const r of [0, 4, 8]) {
    o[r + 3] = m[r] * x + m[r + 1] * y + m[r + 3];
    o[r] = m[r] * kx;
    o[r + 1] = m[r + 1] * ky;
  }
  return o;
}

export function makeFetch(book, fine) {
  const o = {},
    how = { fine, reach: 4, steep: 1.7, hollow: 4 };
  o.body = book.make(
    72,
    40,
    (t) => {
      const b = 'M-32 -4C-32 -16 -20 -17 -4 -16C12 -15 31 -18 32 -5C33 8 24 14 8 13C-6 12 -32 16 -32 -4Z';
      glaze(t, b, wash(t, -17, 14, '#2f8a86', '#1c5f66', '#0e3947'), 0.55);
      t.fill(b, null, t.dome(0, -4, 40, 0.95, 0.2, -0.9));
      const back =
        'M-32 -5C-32 -17 -20 -17 -4 -16C12 -15 30 -18 32 -6C20 -1 6 -5 -6 -4C-18 -3 -26 -1 -32 -5Z';
      glaze(t, back, wash(t, -17, 0, '#fffbe9', '#e6dcc0'), 0.8, 1);
      t.line('M-21 -3V13M14 -4V12', 1, GOLD, 0.85, 0.9);
      t.disc(-3, 5, 3.6, GOLD, 0.95, 0.95);
      t.disc(-3, 5, 2.2, '#c1123c', 0.8, -1);
    },
    how,
  );
  o.head = book.make(
    60,
    44,
    (t) => {
      // the snout looks to the right
      glaze(t, block(4, 1, 24, 13, 5.5), wash(t, 1, 14, '#fffbe9', '#cfc3a2'), 0.6, 1);
      t.fill(block(6, 11, 20, 4, 2), '#1c5f66', 0.4, -0.8);
      const p = block(-22, -17, 36, 32, 10);
      glaze(t, p, wash(t, -17, 15, '#fffdf2', '#eee4c9', '#c9bd9b'), 0.7);
      t.fill(p, null, t.dome(-4, -4, 27, 0.98, 0.4, -0.9));
      t.fill(block(-11, -11, 25, 16, 4.6), GOLD, 0.98, 0.95);
      t.fill(block(-9.4, -9.4, 21.8, 12.8, 3.4), '#0c1220', 0.4, -1);
      t.disc(27, 2.4, 4, '#20303c', t.dome(27, 2, 4, 1, 0.5, -1), undefined, 3.4);
    },
    how,
  );
  o.eye = book.make(8, 12, (t) => t.fill(block(-2, -4.6, 4, 9.2, 1.4), GLOW, 0.7, -0.5), {
    fine: fine * 1.4,
    reach: 1,
  });
  o.ear = book.make(
    18,
    32,
    (t) => {
      const p = 'M-5 -13C3 -15 7 -8 6 2C6 11 3 14 -1 14C-7 13 -7 2 -7 -6Z';
      glaze(t, p, wash(t, -14, 14, '#3aa39a', '#1d6a6e'), 0.7, 1);
      t.disc(-1, -9, 2, GOLD, 1, 0.95);
    },
    how,
  );
  o.leg = book.make(
    12,
    30,
    (t) => {
      t.fill(block(-3.6, -14, 7.2, 28, 3.4), GOLD, t.rod(-4, 0, 4, 0, 0.1, 0.8, 0.8));
      t.fill(block(-2.9, -13.4, 5.8, 26.8, 2.9), '#efe6cc', t.rod(-3, 0, 3, 0, 0.3, 1, -0.9));
    },
    { fine, reach: 1.4 },
  );
  o.paw = book.make(
    18,
    12,
    (t) => {
      glaze(t, block(-6, -3.6, 13.5, 8, 3.8), wash(t, -4, 4, '#fffbe9', '#d9cda9'), 0.7, 1);
      t.line('M3 0V3.4M6 0V3', 0.8, '#7c6f58', 0.4, -0.5);
    },
    { fine, reach: 2 },
  );
  o.neck = book.make(
    18,
    26,
    (t) => {
      t.fill(block(-6.5, -12, 13, 24, 6), '#1c5f66', t.rod(-7, 0, 7, 0, 0.1, 0.8, -0.9));
      t.fill(block(-8, 1, 16, 6, 2.6), '#f2851f', t.rod(-8, 0, 8, 0, 0.3, 1, -0.9));
      t.disc(4, 5.4, 2.8, GOLD, 1, 0.95);
    },
    { fine, reach: 2 },
  );
  o.tail = book.make(
    16,
    12,
    (t) => t.fill(block(-7, -2.4, 14, 4.8, 2.3), '#3fb08c', t.rod(0, -3, 0, 3, 0.2, 1, -0.9)),
    { fine, reach: 1.2 },
  );
  o.tip = book.make(12, 12, (t) => t.disc(0, 0, 4.6, '#c8ffe0', t.dome(0, 0, 5, 1, 0.3, -0.9)), {
    fine,
    reach: 1.4,
  });
  return o;
}

// Paws at x, y, and he looks to the right. `walk` runs through his steps, `lie` puts him down, `nose` is how low he holds it
export function fetch(b, o, x, y, size, pose = {}) {
  const {
    walk = 0,
    stride = 0,
    lie = 0,
    nose = 0,
    wag = 0,
    look = [0, 0],
    shut = 0,
    flip = 1,
    scratch = 0,
    tint,
  } = pose;
  const m = b.m;
  b.m = shift(m, x, y, size * flip, size);
  const bob = Math.abs(sin(walk)) * 2.2 * stride,
    low = lie * 20,
    by = -40 + low - bob,
    shade = { far: 4, soft: 1.6, alpha: 0.55 };
  b.fog(0, 0, 96, 12, { soft: 8, round: 6, alpha: 0.65 });
  const leg = (lx, phase, far, front) => {
    const swing = sin(walk + phase) * 0.55 * stride,
      raise = max(0, cos(walk + phase)) * 5 * stride;
    const tx = lx,
      ty = by + 8;
    let fx = lx + sin(swing) * 26,
      fy = -4 - raise;
    if (front && scratch) {
      fx = lx + 20 + sin(scratch + phase) * 5;
      fy = -44 + cos(scratch + phase) * 12;
    }
    if (lie) {
      fx += (front ? 22 : 16) * lie;
      fy = -4;
    }
    const ink = far ? [0.55, 0.62, 0.62] : tint;
    span2(b, o.leg, tx, ty, fx, fy, 6, { tint: ink, shade: far ? undefined : shade });
    b.sheet(o.paw, fx + 1, fy + 0.4, { tint: ink });
  };
  // the tail: a wire that bends more towards its end
  let tx = -30,
    ty = by - 6,
    a = -2.2 + wag * 0.35 + lie * 0.7;
  const tail = [];
  for (let i = 0; i < 4; i++) {
    const X = tx + cos(a) * 9,
      Y = ty + sin(a) * 9;
    tail.push([tx, ty, X, Y]);
    tx = X;
    ty = Y;
    a += 0.22 + wag * 0.25;
  }
  for (const [p, q, X, Y] of tail) span(b, o.tail, p, q, X, Y, 5);
  b.sheet(o.tip, tx, ty);
  leg(-20, PI, true, false);
  leg(24, 0, true, true);
  b.sheet(o.body, 0, by, { shade, turn: scratch ? -0.12 : 0 });
  leg(-24, 0, false, false);
  leg(19, PI, false, true);
  const nx = 33,
    ny = by - 14 + nose * 12;
  span2(b, o.neck, 27, by - 3, nx + 3, ny - 6, 8);
  const hx = nx + 8 + nose * 5,
    hy = ny - 19 + nose * 14,
    ha = nose * 0.55 - lie * 0.06 + look[1] * 0.12;
  b.sheet(o.head, hx, hy, { turn: ha, shade });
  const c = cos(ha),
    s = sin(ha);
  for (const k of [-1, 1]) {
    const ex = 1.4 + k * 5 + look[0] * 2,
      ey = -3 + look[1] * 2,
      wx = hx + ex * c - ey * s,
      wy = hy + ex * s + ey * c;
    b.glow(wx, wy, 14, 18, { ink: [0.4, 0.9, 0.6], alpha: 0.3 });
    b.sheet(o.eye, wx, wy, { turn: ha, high: max(0.14, 1 - shut), wide: 1 + shut * 0.5, glow: 1 });
  }
  const ex = -17,
    ey = -3;
  b.sheet(o.ear, hx + ex * c - ey * s, hy + ex * s + ey * c, {
    turn: ha + 0.12 + wag * 0.05,
    shade: { far: 2, soft: 1, alpha: 0.5 },
  });
  b.m = m;
}
function span2(b, sheet, x, y, X, Y, over, o) {
  b.sheet(sheet, (x + X) / 2, (y + Y) / 2, {
    turn: atan2(Y - y, X - x) - PI / 2,
    high: (hypot(X - x, Y - y) + over) / sheet.h,
    ...o,
  });
}
