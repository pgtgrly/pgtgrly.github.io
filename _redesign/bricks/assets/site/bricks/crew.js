/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, Fetch and Fizz, out of bricks. Each of them is a few groups that turn about their joints; who moves them, and why, is in dog.js and studio.js.
import { clamp, mix } from '../kit/shape.js';
import {
  B11,
  B12,
  B22,
  BLACK,
  BLUE,
  BROWN,
  DARK,
  FRONT,
  GREY,
  H,
  IVORY,
  KIND,
  MINT,
  ORANGE,
  P11,
  P12,
  PL,
  R11,
  T11,
  T34,
  T85,
  TEAL,
  WHITE,
  YAW,
  fill,
  rbox,
} from './pieces.js';
import { board } from './builds/board.js';

// how far a point is from a stroke
const limb = (x, y, ax, ay, bx, by) => {
  const l = (bx - ax) ** 2 + (by - ay) ** 2,
    k = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l);
  return Math.hypot(x - ax - (bx - ax) * k, y - ay - (by - ay) * k);
};
// a wire: round studs along a bend
const wire = (o, pts, colour, g) => {
  for (const [x, y, z, a = 0] of pts)
    o.lay(R11, colour, [x, y, z], [0, 0, Math.sin(a / 2), Math.cos(a / 2)], g);
};

/* Botch as a helper, about as tall as a mug: he stands in the other builds with his coffee and watches what goes on */
export function botch(o, x, y, z, { yaw = 0, wave = 0 } = {}) {
  const root = o.group([x, y, z], (t, s, k) => {
      k.ry = yaw;
      k.y = Math.abs(Math.sin(t * 1.7)) * 0.12 + s.jump * 3;
    }),
    head = o.group(
      [x, y + 7, z],
      (t, s, k) => {
        k.rz = Math.sin(t * 0.8) * 0.05;
        k.ry = clamp(s.look[0] * 0.5 - yaw, -0.6, 0.6);
        k.rx = s.look[1] * 0.18;
      },
      root,
    ),
    arm = o.group(
      [x + 3, y + 5.6, z],
      (t, s, k) => (k.rz = 0.5 + wave + Math.sin(t * 7) * 0.22 * s.wave),
      root,
    ),
    cup = o.group(
      [x - 3, y + 5.4, z],
      (t, s, k) => (k.rz = Math.max(0, Math.sin(t * 0.45) - 0.86) * -2),
      root,
    );
  for (const s of [-1, 1]) o.put(B12, ORANGE, x + s * 1.7 - 0.5, y, z - 0.5, 1, root);
  fill(
    o,
    [x - 3, x + 3],
    [1, 5],
    [z - 2, z + 2],
    (X, Y, Z, l) => {
      if ((l === 1 || l === 4) && Math.abs(X - x) > 2) return 0;
      return Z > z + 1 && Math.abs(X - x) < 2 && l < 4 ? IVORY : ORANGE;
    },
    { base: y, g: root, seed: 21 },
  );
  fill(
    o,
    [x - 5, x + 5],
    [5, 11],
    [z - 3, z + 3],
    (X, Y, Z, l) => {
      const e = rbox(X, Y, x - 5, 5 * H, x + 5, 11 * H, 2.4);
      if (e > 0.2 || (Z < z - 2 && e > -0.9)) return 0;
      return Z > z + 2 && Math.abs(X - x) < 4 && l > 5 && l < 10 ? BLACK : ORANGE;
    },
    { base: y, g: head, seed: 22 },
  );
  o.lay(T85, BLACK, [x, y + 8 * H, z + 3 + PL / 2], FRONT, head, KIND.botch);
  for (const s of [-1, 1])
    o.lay(R11, IVORY, [x + s * 5.6, y + 8 * H, z], [0, 0, Math.SQRT1_2, Math.SQRT1_2], head);
  const top = y + 11 * H;
  wire(
    o,
    [
      [x - 1.5, top + 0.6, z],
      [x - 1.2, top + 1.7, z, -0.5],
    ],
    DARK,
    head,
  );
  o.lay(B11, ORANGE, [x - 0.4, top + 2.7, z], [0, 0, Math.sin(-0.35), Math.cos(-0.35)], head);
  for (let i = 0; i < 3; i++)
    o.lay(R11, ORANGE, [x + 3.6 + i * 1.15, y + 5.6, z], [0, 0, -Math.SQRT1_2, Math.SQRT1_2], arm);
  for (let i = 0; i < 2; i++)
    o.lay(R11, ORANGE, [x - 3.6 - i * 0.7, y + 5.2 - i * 0.9, z + i * 0.8], YAW[0], cup);
  mug(o, x - 4.6, y + 4.1, z + 2.6, cup, 1);
  return { root, head };
}
// a mug of coffee
function mug(o, x, y, z, g, r) {
  if (r > 1) {
    fill(
      o,
      [Math.round(x - r - 1), Math.round(x + r + 1)],
      [0, 5],
      [Math.round(z - r - 1), Math.round(z + r + 1)],
      (X, Y, Z, l) => {
        const d = Math.hypot(X - x, Z - z);
        return d > r ? 0 : l > 2 && d < r - 1 ? (l === 3 ? BROWN : 0) : WHITE;
      },
      { base: y, g, seed: 31 },
    );
    return;
  }
  o.lay(R11, WHITE, [x, y + 0.6, z], YAW[0], g);
  o.lay(R11, WHITE, [x, y + 1.8, z], YAW[0], g);
  o.lay(P11, BROWN, [x, y + 2.5, z], YAW[0], g);
}

/* Botch at his own size, as tall as all the letters: his face is the board of little tiles */
export const BIG = { head: 26.4, neck: 15.6 };
export function bigBotch(o, cx, { wrong = false } = {}) {
  // a white block to stand on
  fill(
    o,
    [cx - 15, cx + 15],
    [0, 3],
    [-8, 7],
    (x, y, z, l) => (rbox(x, z, cx - 15, -8, cx + 15, 7, 4) > 0 ? 0 : l === 1 ? BLUE : WHITE),
    {
      seed: 11,
    },
  );
  for (const s of [-1, 1])
    fill(
      o,
      [cx + s * 5 - 4, cx + s * 5 + 4],
      [3, 5],
      [-3, 7],
      (x, y, z, l) =>
        rbox(x, z, cx + s * 5 - 4, -3, cx + s * 5 + 4, 7, 2.6) > (l === 4 ? -0.8 : 0) ? 0 : ORANGE,
      { seed: 12 },
    );
  fill(
    o,
    [cx - 11, cx + 11],
    [5, 14],
    [-7, 8],
    (x, y, z) => {
      const X = (x - cx) / 10.4,
        Y = (y - 10.4) / 7.4,
        Z = z / 7.2;
      if (X * X + Y * Y * 0.8 + Z * Z > 1) return 0;
      return z > 3 && Math.hypot(x - cx, (y - 10) * 1.1) < 5.2 ? IVORY : ORANGE;
    },
    { seed: 13 },
  );
  // the head
  const head = o.group([cx, BIG.head, 0], (t, s, k) => {
    if (s.head) {
      k.to = s.head.p;
      k.q4 = s.head.q;
      return;
    }
    k.rz = Math.sin(t * 0.9) * 0.022 + (wrong ? Math.PI : 0) + s.no * Math.sin(t * 19) * 0.05;
    k.ry = s.look[0] * 0.13;
    k.rx = s.look[1] * 0.06;
    k.y = Math.abs(Math.sin(t * 1.8)) * 0.25 + s.jump * 2.4;
  });
  fill(
    o,
    [cx - 21, cx + 21],
    [13, 31],
    [-8, 6],
    (x, y, z) => {
      const back = clamp((-1 - z) / 7),
        inset = 5.5 * (1 - Math.sqrt(1 - back * back * 0.96)),
        e = rbox(x, y, cx - 21 + inset, 15.6 + inset, cx + 21 - inset, 37.2 - inset, 7);
      if (e > 0.1) return 0;
      return z > 5 && Math.abs(x - cx) < 18 && Math.abs(y - BIG.head) < 8.4 ? BLACK : ORANGE;
    },
    { g: head, seed: 14 },
  );
  board(o, cx - 18, BIG.head - 8, 6 + PL / 2, { g: head });
  for (const s of [-1, 1])
    fill(
      o,
      s < 0 ? [cx - 23, cx - 21] : [cx + 21, cx + 23],
      [17, 27],
      [-6, 5],
      (x, y, z) => {
        const d = Math.hypot(y - BIG.head, z + 0.5);
        return d > 5.2 ? 0 : d < 2.6 && Math.abs(x - cx) > 22 ? GREY : IVORY;
      },
      { g: head, seed: 15 },
    );
  // the arm that holds his build up, and the arm with the mug
  const arm = o.group([cx + 10, 12, 0], (t, s, k) => {
      k.rz = Math.sin(t * 1.3) * 0.02 + s.lit * Math.sin(t * 37) * 0.012;
      k.y = s.jump * 1.4;
    }),
    cup = o.group([cx - 10, 12, 0], (t, s, k) => {
      k.rz = Math.max(0, Math.sin(t * 0.5) - 0.8) * -0.7;
    });
  fill(
    o,
    [cx + 8, cx + 37],
    [8, 13],
    [-3, 3],
    (x, y, z, l) => {
      const e = Math.hypot(limb(x, y, cx + 9, 12, cx + 32, 13), z);
      if (l === 12) return Math.hypot(x - cx - 33, z) < 3.2 ? ORANGE : 0;
      return e < 2.3 ? ORANGE : 0;
    },
    { g: arm, seed: 16 },
  );
  fill(
    o,
    [cx - 22, cx - 8],
    [5, 13],
    [-2, 7],
    (x, y, z) =>
      Math.hypot(limb(x, y, cx - 9, 12, cx - 17, 9), z - mix(0, 3, clamp((cx - 9 - x) / 8))) < 2.1
        ? ORANGE
        : 0,
    { g: cup, seed: 17 },
  );
  mug(o, cx - 20, 6, 4, cup, 2.9);
  return { head, arm };
}
// what stands on his head: the bent antenna, with its square tip. dir -1 hangs it under something
export function antenna(o, x, y, z, g) {
  const a = o.group(
      [x, y, z],
      (t, s, k) => (k.rz = Math.sin(t * 2.3) * 0.05 + s.jump * 0.3 * Math.sin(t * 24)),
      g,
    ),
    bend = [0, 0, 0, -0.35, -0.75, -1.05];
  let X = x,
    Y = y;
  for (const b of bend) {
    o.lay(
      R11,
      DARK,
      [X - Math.sin(b) * 0.6, Y + Math.cos(b) * 0.6, z],
      [0, 0, Math.sin(b / 2), Math.cos(b / 2)],
      a,
    );
    X -= Math.sin(b) * 1.15;
    Y += Math.cos(b) * 1.15;
  }
  const q = [0, 0, Math.sin(-0.42), Math.cos(-0.42)];
  for (const d of [0, 1]) o.lay(B22, ORANGE, [X + 0.85 + d * 0.9, Y + 0.55 + d * 0.8, z], q, a);
}

/* Fetch: ivory and teal, one ear down. His place and his pose come from dog.js, as `s.dog` */
export function fetch(o) {
  const root = o.group([0, 0, 0], (t, s, k) => {
      const d = s.dog;
      k.x = d.x;
      k.y = d.y;
      k.z = d.z;
      k.ry = d.ry;
      k.rx = -d.sit * 0.42 + d.bow * 0.3;
    }),
    leg = (x, z, n) => {
      const g = o.group(
        [x, 2.8, z],
        (t, s, k) => {
          const d = s.dog,
            back = n > 1;
          k.rx =
            Math.sin(d.step * 2 + (n % 3 === 0 ? 0 : Math.PI)) * 0.75 * d.pace +
            (back ? -1.15 * d.sit : 0.42 * d.sit) +
            (back ? -0.3 * d.bow : -1.2 * d.bow);
          if (back) k.y = d.sit * -0.5;
        },
        root,
      );
      o.put(B11, IVORY, x - 0.5, 1.2, z - 0.5, 0, g);
      o.put(B11, TEAL, x - 0.5, 0, z - 0.5, 0, g);
    };
  leg(-1.4, 2.3, 0);
  leg(1.4, 2.3, 1);
  leg(-1.4, -3.4, 2);
  leg(1.4, -3.4, 3);
  fill(
    o,
    [-2, 2],
    [2, 5],
    [-5, 3],
    (x, y, z, l) => (l === 4 && Math.abs(x) > 1 && z < -4 ? 0 : l > 2 && z > -3 && z < 0 ? TEAL : IVORY),
    { g: root, seed: 41 },
  );
  // the pad on his hip: a plus of five tiles
  for (const [a, b] of [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ])
    for (const s of [-1, 1])
      o.lay(
        T11,
        a || b ? MINT : ORANGE,
        [s * 2.1, 4.1 + b * 0.62, -1.6 + a * 0.62],
        [0, 0, -s * Math.SQRT1_2, Math.SQRT1_2],
        root,
      );
  for (let i = 0; i < 2; i++) o.put(P12, ORANGE, -1 + i, 6, 1, 1, root);
  const neck = o.group([0, 6.4, 1.6], () => {}, root),
    head = o.group(
      [0, 6.4, 1.6],
      (t, s, k) => {
        const d = s.dog;
        if (s.swap && d.headAt) {
          k.to = d.headAt.p;
          k.q4 = d.headAt.q;
          k.free = true;
          return;
        }
        k.ry = d.hy;
        k.rx = d.hx + d.sit * 0.42 - d.bow * 0.3;
        k.rz = d.tilt;
        k.y = d.sit * 0.4;
      },
      root,
    );
  fill(
    o,
    [-3, 3],
    [0, 4],
    [-1, 5],
    (x, y, z, l) => (l === 3 && (Math.abs(x) > 2 || z < 0) ? 0 : z < 0 && Math.abs(x) > 2 ? 0 : IVORY),
    { base: 6.4, g: head, seed: 42 },
  );
  o.lay(T34, BLACK, [0, 6.4 + 2.35, 5 + PL / 2], FRONT, head, KIND.fetch);
  // one ear up, one ear down
  const ear = o.group([3.4, 10.4, 2], (t, s, k) => (k.rz = s.dog.ear + Math.sin(t * 3) * 0.04), head);
  for (let i = 0; i < 3; i++) o.lay(B12, TEAL, [3.5, 10.2 - i * 1.2, 2], YAW[1], ear);
  o.put(B12, TEAL, -2.6, 6.4 + 4.8, 1, 1, head);
  o.put(P11, TEAL, -2.6, 6.4 + 6, 1.5, 0, head);
  o.put(R11, DARK, 0.3, 6.4 + 4.8, 1, 0, head);
  o.put(B11, ORANGE, 0.3, 6.4 + 6, 1, 0, head);
  // a tail like bent wire
  const tail = o.group(
    [0, 5.6, -4.8],
    (t, s, k) => {
      k.ry = Math.sin(t * 15) * 0.65 * s.dog.wag;
      k.rx = -0.2 + s.dog.sit * 0.4;
    },
    root,
  );
  for (const [y, z, a] of [
    [5.9, -5.4, -1.1],
    [6.6, -6.2, -0.5],
    [7.7, -6.5, 0],
    [8.8, -6.3, 0.3],
  ])
    o.lay(R11, y > 8 ? IVORY : TEAL, [0, y, z], [Math.sin(a / 2), 0, 0, Math.cos(a / 2)], tail);
  o.neck = neck;
  o.head = head;
}

/* Fizz, small, beside the letters of his own game */
export function fizz(o, x, z, { wrong = false } = {}) {
  const root = o.group([x, 0, z], (t, s, k) => {
      k.rz = Math.sin(t * 2.6) * 0.06;
      k.y = Math.abs(Math.sin(t * 2.6)) * 0.35 + s.jump * 3;
      k.ry = -0.2;
    }),
    head = o.group(
      [x, 4 * H, z],
      (t, s, k) => {
        if (wrong && s.neck) {
          k.to = s.neck.p;
          k.q4 = s.neck.q;
          k.free = true;
        } else k.ry = s.look[0] * 0.5;
      },
      root,
    );
  for (const s of [-1, 1]) o.put(P12, ORANGE, x + s * 1.4 - 0.5, 0, z + 0.4, 1, root);
  fill(
    o,
    [x - 3, x + 3],
    [0, 4],
    [z - 2, z + 2],
    (X, Y, Z, l) => {
      const a = Math.abs(X - x);
      if (a > 2) return l === 1 || l === 2 ? (Math.abs(Z - z) < 1 ? BLUE : 0) : 0;
      return Z > z + 1 && a < 1 && l < 3 ? WHITE : BLUE;
    },
    { base: PL, g: root, seed: 51 },
  );
  fill(
    o,
    [x - 2, x + 2],
    [0, 3],
    [z - 2, z + 2],
    (X, Y, Z, l) => (l === 1 && Z > z ? 0 : l === 2 && Math.abs(X - x) > 1 && Z < z - 1 ? 0 : BLUE),
    {
      base: 4 * H + PL,
      g: head,
      seed: 52,
    },
  );
  o.put(B22, WHITE, x - 1, 5 * H + PL, z, 0, head, KIND.face);
  for (const s of [-1.5, 1.5]) o.put(B12, BLUE, x + s - 0.5, 5 * H + PL, z, 1, head);
  o.put(P12, ORANGE, x - 1, 5 * H + PL + 0.1, z + 2, 0, head);
  // where his head sits, for whoever is wearing it
  return { head, seat: { p: [x, 4 * H + PL, z], q: YAW[0] } };
}
