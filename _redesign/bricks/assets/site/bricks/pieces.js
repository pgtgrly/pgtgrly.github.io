/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pieces: every shape and colour there is in the box, and the ways to put them together.
import { rng } from '../kit/shape.js';

export const H = 1.2,
  PL = 0.4,
  COLS = 36,
  ROWS = 16; // the height of a brick and of a plate, when a stud is 1 wide; and the board of little tiles that turn over
//                     long, deep, high, what is on top
export const TYPES = [
  [4, 2, H, 1],
  [4, 1, H, 1],
  [2, 2, H, 1],
  [2, 1, H, 1],
  [1, 1, H, 1],
  [4, 2, PL, 1],
  [2, 1, PL, 1],
  [1, 1, PL, 1],
  [1, 1, PL, 0],
  [2, 2, PL, 0],
  [1, 1, H, 2],
  [2, 2, PL, 3],
  [4, 3, PL, 0],
  [8, 5, PL, 0],
];
export const [B24, B14, B22, B12, B11, P24, P12, P11, T11, T22, R11, R22, T34, T85] = TYPES.keys();
export const PAINT = [
  '#000000',
  '#cf1f14',
  '#f6c414',
  '#0c5bc4',
  '#2f9c44',
  '#f3f2ec',
  '#191a1e',
  '#ff6a1c',
  '#aab2b8',
  '#5d656c',
  '#dfc894',
  '#6d4124',
  '#8ed3f4',
  '#a9cf38',
  '#f7a3c4',
  '#bfe6ff',
  '#ffe27a',
  '#ff9a3c',
  '#ff4a3c',
  '#f4f0e6',
  '#176d68',
  '#b9f2d2',
];
export const [
  NONE,
  RED,
  YELLOW,
  BLUE,
  GREEN,
  WHITE,
  BLACK,
  ORANGE,
  GREY,
  DARK,
  TAN,
  BROWN,
  ICE,
  LIME,
  PINK,
  GLASS,
  BULB,
  FLAME,
  RUBY,
  IVORY,
  TEAL,
  MINT,
] = PAINT.keys();
// how a piece is drawn: see plastic.js. The two screens are Botch's and Fetch's
export const KIND = { plain: 0, clear: 1, bulb: 2, turn: 3, face: 4, botch: 5, fetch: 6 };

export const HALF = Math.SQRT1_2;
export const YAW = [
  [0, 0, 0, 1],
  [0, HALF, 0, HALF],
  [0, 1, 0, 0],
  [0, -HALF, 0, HALF],
];
export const qy = (a) => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
// a piece that lies on its back, so that its top looks at you; and one on its side
export const FRONT = [HALF, 0, 0, HALF];
export const SIDE = [0, 0, HALF, HALF];
// The destination can be either of the inputs. Inside the frame loop that
// keeps one quaternion per brick out of the garbage collector.
export function mulq(a, b, out = [0, 0, 0, 1]) {
  const x = a[0],
    y = a[1],
    z = a[2],
    w = a[3],
    X = b[0],
    Y = b[1],
    Z = b[2],
    W = b[3];
  out[0] = w * X + x * W + y * Z - z * Y;
  out[1] = w * Y - x * Z + y * W + z * X;
  out[2] = w * Z + x * Y - y * X + z * W;
  out[3] = w * W - x * X - y * Y - z * Z;
  return out;
}

// A build: a list of places for bricks
export class Build {
  constructor() {
    this.s = [];
    this.groups = [null];
    this.box = [-32, 32, 0, 44, -10, 10];
  }
  // one brick with its low corner at x, y, z. r: quarter turns
  put(t, c, x, y, z, r = 0, g = 0, k) {
    const [w, d, h] = TYPES[t],
      a = r % 2 ? d : w,
      b = r % 2 ? w : d;
    this.s.push({
      t,
      c,
      x: x + a / 2,
      y: y + h / 2,
      z: z + b / 2,
      q: YAW[r % 4],
      g,
      k: k ?? (c >= GLASS && c <= RUBY ? (c === BULB ? KIND.bulb : KIND.clear) : 0),
    });
  }
  // one piece with its middle at a point, turned any way
  lay(t, c, [x, y, z], q = YAW[0], g = 0, k = 0) {
    this.s.push({ t, c, x, y, z, q, g, k });
  }
  // something that moves by itself: move(time, state, o) sets o.x o.y o.z and the turns o.rx o.ry o.rz about its foot.
  // It can hang on another group, the way a hand hangs on an arm
  group(at, move, on = 0) {
    this.groups.push({ at, move, on });
    return this.groups.length - 1;
  }
}
/* fill a shape with bricks the way a person would: long ones first, every other layer the other way round, nothing where nobody can look */
export function fill(
  out,
  [x0, x1],
  [y0, y1],
  [z0, z1],
  f,
  { base = 0, g = 0, big = 4, seed = 1, odd = 0, cut = 0.12 } = {},
) {
  const X = x1 - x0,
    Y = y1 - y0,
    Z = z1 - z0,
    A = new Uint8Array(X * Y * Z),
    r = rng(seed * 977 + 3),
    id = (x, y, z) => (y * Z + z) * X + x,
    get = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= X || y >= Y || z >= Z ? 0 : A[id(x, y, z)]);
  for (let y = 0; y < Y; y++)
    for (let z = 0; z < Z; z++)
      for (let x = 0; x < X; x++)
        A[id(x, y, z)] = f(x0 + x + 0.5, (y0 + y + 0.5) * H, z0 + z + 0.5, y0 + y) || 0;
  const done = new Uint8Array(A.length),
    SZ = [
      [4, 2, B24],
      [4, 1, B14],
      [2, 2, B22],
      [2, 1, B12],
      [1, 1, B11],
    ].filter((s) => s[0] <= big);
  for (let y = 0; y < Y; y++) {
    const turn = y & 1;
    for (let m = 0; m < (turn ? X : Z); m++)
      for (let l = 0; l < (turn ? Z : X); l++) {
        const x = turn ? m : l,
          z = turn ? l : m,
          c = A[id(x, y, z)];
        if (!c || done[id(x, y, z)]) continue;
        if (
          get(x - 1, y, z) &&
          get(x + 1, y, z) &&
          get(x, y, z - 1) &&
          get(x, y, z + 1) &&
          get(x, y + 1, z) &&
          (get(x, y - 1, z) || !y)
        )
          continue;
        const start = !(turn ? get(x, y, z - 1) : get(x - 1, y, z)),
          short = (start && (y >> 1) & 1) || r() < cut;
        for (const [L, D, t] of SZ) {
          if (short && L > 2) continue;
          let ok = true;
          for (let a = 0; a < L && ok; a++)
            for (let b = 0; b < D && ok; b++) {
              const p = turn ? x + b : x + a,
                q = turn ? z + a : z + b;
              ok = get(p, y, q) === c && !done[id(p, y, q)];
            }
          if (!ok) continue;
          for (let a = 0; a < L; a++)
            for (let b = 0; b < D; b++) done[id(turn ? x + b : x + a, y, turn ? z + a : z + b)] = 1;
          out.put(
            t,
            odd && r() < odd ? [RED, YELLOW, BLUE, GREEN, WHITE, ORANGE][Math.floor(r() * 6)] : c,
            x0 + x,
            base + (y0 + y) * H,
            z0 + z,
            turn,
            g,
          );
          break;
        }
      }
  }
}
export const slab = (out, x, y, z, w, d, c, g = 0) =>
  fill(out, [x, x + w], [0, 1], [z, z + d], () => c, { base: y, g });

// how far a point is outside a box with round corners
export const rbox = (x, y, x0, y0, x1, y1, r) => {
  const a = Math.abs(x - (x0 + x1) / 2) - (x1 - x0) / 2 + r,
    b = Math.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2 + r;
  return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r;
};
