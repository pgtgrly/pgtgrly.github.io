/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ground the mould lives on: a net of points shaken out of line, and for every tube between two of them how wide it is.
import { rng, clamp } from '../../kit/shape.js';

export const NEVER = 1e9;
// a point owns the tubes to four of its eight neighbours; the other four belong to them
export const NEAR = [
  [1, 0],
  [0, 1],
  [1, 1],
  [-1, 1],
];

export function grid(W, H, g, seed) {
  const cols = Math.ceil(W / g) + 1,
    rows = Math.ceil(H / g) + 1,
    N = cols * rows,
    roll = rng(seed),
    point = () => new Float32Array(N),
    tube = () => new Float32Array(N * 4);
  const m = {
    g,
    cols,
    rows,
    N,
    t: 0,
    turn: 0,
    food: [],
    front: [], // the points at its edge, that may still spread
    hx: point(), // where a point belongs
    hy: point(),
    x: point(), // where it has been pulled to
    y: point(),
    wet: point().fill(NEVER), // since when it is alive
    kin: new Uint8Array(N), // whose it is: 0 the yellow one, 1 the red one
    shut: new Uint8Array(N), // words and salt
    bare: new Uint8Array(N), // ground it can cross but has no wish to
    quick: point(),
    want: [point(), point()], // how good it smells here, to either of them
    D: tube(), // how wide
    Q: tube(), // how much runs through, and which way
    L: tube(), // how long
    sore: tube(), // cut, and not to heal before then
    strong: tube(), // always wanted at least this wide
    tie: new Uint8Array(N * 4), // one of the few that hold the body together
    pin: new Uint8Array(N),
    held: new Uint8Array(N),
    ends: new Int32Array(N * 4),
  };
  for (let j = 0, n = 0; j < rows; j++)
    for (let i = 0; i < cols; i++, n++) {
      m.hx[n] = m.x[n] = (i + (roll() - 0.5) * 0.72) * g;
      m.hy[n] = m.y[n] = (j + (roll() - 0.5) * 0.72) * g;
      m.quick[n] = 0.55 + roll() * 0.9;
    }
  for (let n = 0; n < N; n++)
    for (let k = 0; k < 4; k++) {
      const i = (n % cols) + NEAR[k][0],
        j = ((n / cols) | 0) + NEAR[k][1],
        o = i < 0 || i >= cols || j >= rows ? -1 : j * cols + i;
      m.ends[n * 4 + k] = o;
      if (o >= 0) m.L[n * 4 + k] = Math.hypot(m.hx[o] - m.hx[n], m.hy[o] - m.hy[n]) / g;
    }
  return m;
}

// the points round a point
export const round = ({ cols, rows }, n) => {
  const out = [],
    i = n % cols,
    j = (n / cols) | 0;
  for (let b = -1; b < 2; b++)
    for (let a = -1; a < 2; a++)
      if ((a || b) && i + a >= 0 && i + a < cols && j + b >= 0 && j + b < rows) out.push(n + a + b * cols);
  return out;
};
// the four tubes that come in from the other side: f(tube, the point it comes from)
export const incoming = ({ cols, rows, ends }, n, f) => {
  for (let k = 0; k < 4; k++) {
    const i = (n % cols) - NEAR[k][0],
      j = ((n / cols) | 0) - NEAR[k][1];
    if (i < 0 || i >= cols || j < 0 || j >= rows) continue;
    const o = j * cols + i;
    if (ends[o * 4 + k] === n) f(o * 4 + k, o);
  }
};
export const nearest = ({ cols, rows, g }, x, y) =>
  clamp(Math.round(x / g), 0, cols - 1) + cols * clamp(Math.round(y / g), 0, rows - 1);
// the nearest point that is not shut, or -1
export const free = ({ cols, rows, g, hx, hy, shut }, x, y) => {
  let best = -1,
    near = 1e9;
  const i0 = Math.round(x / g),
    j0 = Math.round(y / g);
  for (let j = j0 - 3; j <= j0 + 3; j++)
    for (let i = i0 - 3; i <= i0 + 3; i++) {
      if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
      const n = j * cols + i,
        q = (hx[n] - x) ** 2 + (hy[n] - y) ** 2;
      if (!shut[n] && q < near) {
        near = q;
        best = n;
      }
    }
  return best;
};
