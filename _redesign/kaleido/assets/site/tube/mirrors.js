/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the mirrors stand: so many round the middle, close in or far out, so that the words of a stop fit between them.
// A wall is [nx, ny, d]: which way it faces, and how far off it is.
import { band, word } from '../page.js';
import { widthOf } from '../cap/letters.js';
import { TAU } from '../tools.js';

const UP = -TAU / 4;
const regular = (n, R, from) =>
  Array.from({ length: n }, (_, k) => {
    const a = from + (k / n) * TAU;
    return [Math.cos(a), Math.sin(a), R];
  });
const box = (a, b) => [
  [1, 0, a],
  [-1, 0, a],
  [0, 1, b],
  [0, -1, b],
];
const [S, C] = [Math.sin(0.5), Math.cos(0.5)];

// the open tray pushes the picture to the right, where there is room beside it
export const sideways = (w) => {
  w.mx = w.mid + (w.phone || band ? 0 : Math.round(150 * w.open));
};

// how many there are at a stop, unless the visitor has picked
export const mirrorsAt = (w, i) =>
  w.picked >= 0 ? w.picked : w.aim ? 6 : +(w.secs[i]?.dataset.mirrors ?? 4);

function onBand({ W, H }) {
  if (!word) return regular(6, Math.min(H * 0.43, W * 0.3), 0);
  const b = H * 0.4;
  return box(Math.min(W * 0.47, widthOf(word) * b * 0.68 + 34), b);
}
// a phone on its side
function low({ W, H }, n, i) {
  const [a, b] = [W * (i === 2 ? 0.46 : 0.41), H * 0.43];
  if (n === 0) return regular(8, H * 0.47, 0);
  if (n === 4) return box(a, b);
  if (n === 3)
    return [
      [0, -1, b],
      [C, S, a * 0.94],
      [-C, S, a * 0.94],
      [0, 1, b * 1.25],
    ];
  return [[0, 1, b], [0, -1, b], ...[C, -C].flatMap((x) => [S, -S].map((y) => [x, y, a]))];
}
function tall({ W, H }, n, i) {
  const a = W * 0.468,
    b = H * ({ 0: 0.226, 2: 0.372, 5: 0.2 }[i] ?? 0.285);
  if (n === 0) return regular(8, W * 0.46, 0);
  if (n === 3) return regular(3, W * 0.455, UP);
  if (n === 4) return box(a, b);
  const sides = [
    [1, 0, a],
    [-1, 0, a],
  ];
  if (n === 5) return [...sides, [0, -1, b], [S, C, b * 1.05], [-S, C, b * 1.05]];
  if (n === 6) return [...sides, ...[S, -S].flatMap((x) => [C, -C].map((y) => [x, y, b * 1.02]))];
  const [k, d] = [Math.SQRT1_2, (a + b) * Math.SQRT1_2 - W * 0.07];
  return [...box(a, b), ...[k, -k].flatMap((x) => [k, -k].map((y) => [x, y, d]))];
}
function wide({ W, H }, n, i) {
  const h = Math.min(H, W * 0.66);
  if (n === 0) return regular(8, h * (i === 5 ? 0.27 : 0.36), 0);
  if (n === 3) return regular(3, h * (i === 1 ? 0.235 : 0.27), UP);
  if (n === 4 && i === 2) return box(Math.min(W * 0.41, h * 0.64), h * 0.305);
  if (n === 4) return i ? regular(4, h * 0.33, 0) : box(Math.min(W * 0.37, h * 0.6), h * 0.35);
  return regular(n, h * ({ 5: 0.335, 6: 0.39 }[n] ?? 0.35), n % 2 ? UP : n === 8 ? TAU / 16 : 0);
}

// { walls, round }: with no flat mirrors at all, `round` is the size of the one round one
export function mirrors(w, i, n = mirrorsAt(w, i)) {
  if (band) return { walls: onBand(w), round: 0 };
  let walls = (w.short ? low : w.phone ? tall : wide)(w, n, i);
  let round = n ? 0 : walls[0][2];
  if (w.aim) {
    const k = w.phone ? 0.62 : 0.54;
    walls = walls.map(([x, y, d]) => [x, y, d * k]);
    round *= k;
  }
  return { walls, round };
}
// half the width and half the height of the room between them, and its area
export function extent(walls) {
  const round = walls.map(([x, y, d]) => ({ a: Math.atan2(y, x), x, y, d })).sort((p, q) => p.a - q.a);
  const points = round.map((p, i) => {
    const q = round[(i + 1) % round.length],
      D = p.x * q.y - p.y * q.x;
    return [(p.d * q.y - q.d * p.y) / D, (p.x * q.d - q.x * p.d) / D];
  });
  let [a, b, area] = [0, 0, 0];
  points.forEach(([x, y], i) => {
    const [u, v] = points[(i + 1) % points.length];
    a = Math.max(a, Math.abs(x));
    b = Math.max(b, Math.abs(y));
    area += (x * v - y * u) / 2;
  });
  return [a, b, Math.abs(area)];
}
// how far to turn the tube until the picture stands right again
export function notch(w) {
  const n = mirrorsAt(w, w.cur);
  if (n === 0) return TAU;
  if (w.phone && n !== 3) return TAU / 2;
  return n === 4 && (w.cur === 0 || w.cur === 2) ? TAU / 2 : TAU / n; // these two rooms are oblong
}

// The way the light goes, worked out for one point of the window: where in the cap is the thing that is seen there?
// Returns [x, y, sx, sy], with sx and sy telling whether left and right, up and down, have changed places on the way.
export function seenAt(w, X, Y) {
  const { M0 } = w,
    [x, y] = [X - w.mx, Y - w.my];
  if (!M0) return [x, y, 1, 1];
  const [c, s] = [Math.cos(w.phi), Math.sin(w.phi)],
    from = [x * c + y * s, -x * s + y * c];
  let [dx, dy] = from,
    [px, py] = [0, 0],
    left = 1;
  for (let k = 0; k < 15 && w.open < 0.5; k++) {
    let near = left,
      n = null;
    if (M0.round) {
      const A = dx * dx + dy * dy,
        B = px * dx + py * dy,
        D = px * px + py * py - M0.round ** 2,
        u = (-B + Math.sqrt(Math.max(0, B * B - A * D))) / Math.max(A, 1e-9);
      if (u < near) {
        near = u;
        n = [(px + dx * u) / M0.round, (py + dy * u) / M0.round];
      }
    } else
      for (const [nx, ny, d] of M0.walls) {
        const to = dx * nx + dy * ny,
          u = (d - px * nx - py * ny) / to;
        if (to > 1e-6 && u < near && u > 1e-6) {
          near = u;
          n = [nx, ny];
        }
      }
    px += dx * near;
    py += dy * near;
    left -= near;
    if (!n) break;
    const back = 2 * (dx * n[0] + dy * n[1]);
    dx -= back * n[0];
    dy -= back * n[1];
  }
  if (w.open >= 0.5) [px, py] = from;
  return [px * c - py * s, px * s + py * c, Math.sign(dx * from[0] || 1), Math.sign(dy * from[1] || 1)];
}
