/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hall round the wall and the works behind it: frame, floor, brick, the great clock, a gallery to walk on, cables, lamps and gears.
// One list of triangles, built once for each layout.
import { rng } from '../kit/shape.js';
import { C } from '../wall/paint.js';
import { Parts, STUFF as S } from './parts.js';

const TAU = Math.PI * 2;
const BACK = -31; // how far back the brick is
const FAR = 170;
const CABLES = [C.ink, C.coral, C.butter, C.ivory, C.ink, C.mint, C.cobalt];

/* grid: the wall. door: where a hole can open in it, { x, y, r }. deck: how high the gallery lies */
export function hall({ grid, door, deck }) {
  const { W, H, MX, MY, ch, tall } = grid;
  const p = new Parts();
  const it = {
    p,
    door,
    deck,
    tall,
    step: tall ? 9 : 11, // from one upright to the next
    x0: -MX,
    x1: W + MX,
    y0: -MY * ch,
    y1: (H + MY) * ch,
    random: rng(23),
    lamps: [],
  };
  it.floor = Math.min(it.y0 - 2.2, deck - 9);
  it.end = it.x0 - 27; // where the clock hangs
  it.uprights = [];
  const first = door.x + it.step / 2;
  for (let x = first - it.step * Math.floor((first - it.x0 - 1.5) / it.step); x < it.x1 - 1; x += it.step)
    it.uprights.push(x);
  frame(it);
  room(it);
  clock(it);
  gallery(it);
  rails(it, grid);
  uprights(it);
  gears(it);
  clutter(it);
  return { corners: p.corners, lamps: it.lamps, x0: it.x0, x1: it.x1, floor: it.floor, end: it.end, deck };
}

function frame({ p, x0, x1, y0, y1, floor }) {
  p.box(x0 - 2.2, floor, -4.2, x0, y1 + 2.4, 1.1, S.enamel);
  p.box(x1, floor, -4.2, x1 + 2.2, y1 + 2.4, 1.1, S.enamel);
  p.box(x0, y1, -4.2, x1, y1 + 2.4, 1.1, S.enamel);
  p.box(x0, floor, -4.2, x1, y0, 1.3, S.enamel);
  for (const [a, b, c, d] of [
    [x0 - 0.22, y0, x0, y1],
    [x1, y0, x1 + 0.22, y1],
    [x0 - 0.22, y1, x1 + 0.22, y1 + 0.22],
    [x0 - 0.22, y0 - 0.22, x1 + 0.22, y0],
  ])
    p.box(a, b, 1.1, c, d, 1.55, S.brass);
}

function room({ p, x0, x1, y1, floor, end }) {
  const top = y1 + 90;
  const low = floor - 4;
  p.box(x0 - 90, floor - 0.4, BACK, x1 + 112, floor, FAR, S.tiles);
  p.quad(
    [x1 + 112, floor, BACK],
    [x0 - 90, floor, BACK],
    [x0 - 90, top, BACK],
    [x1 + 112, top, BACK],
    [0, 0, 1],
    S.brick,
  );
  p.quad(
    [x0 - 260, low, FAR],
    [x1 + 260, low, FAR],
    [x1 + 260, top, FAR],
    [x0 - 260, top, FAR],
    [0, 0, -1],
    S.windows,
  );
  for (const [x, s] of [
    [end - 34, 1],
    [x1 + 110, -1],
  ])
    p.quad([x, low, 2], [x, low, FAR], [x, top, FAR], [x, top, 2], [s, 0, 0], S.windows);
  p.quad(
    [end - 34, floor, 2],
    [end - 0.5, floor, 2],
    [end - 0.5, top, 2],
    [end - 34, top, 2],
    [0, 0, 1],
    S.brick,
  );
  for (let x = x0 - 30; x < x1 + 30; x += 17) {
    p.box(x, y1 + 9, BACK, x + 0.7, y1 + 9.7, 70, S.steel);
    p.box(x, y1 + 13, BACK, x + 0.7, y1 + 13.7, 70, S.steel);
  }
  for (const x of [x0 - 26, x1 + 24]) p.box(x, floor, BACK, x + 3.4, y1 + 26, BACK + 3, S.brick);
  for (let x = x0 - 40; x < x1 + 40; x += 13) p.box(x, floor, BACK, x + 1.6, y1 + 26, BACK + 0.7, S.brick);
}

/* the end of the works: brick, and in it a clock as big as a house */
function clock({ p, y1, floor, end, deck, tall }) {
  const [mid, high, r] = tall ? [-8.6, deck + 20.5, 4.8] : [-15.5, deck + 27, 13]; // on a phone all of it fits above the wheel
  const x = end - 0.5;
  const [low, top, back, front] = [floor, y1 + 26, BACK, 2];
  const round = (a) => [mid + Math.cos(a) * r * 1.04, high + Math.sin(a) * r * 1.04];
  const edge = (a) => {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const k = Math.min(
      Math.abs(c) < 1e-6 ? 1e9 : (c > 0 ? front - mid : mid - back) / Math.abs(c),
      Math.abs(s) < 1e-6 ? 1e9 : (s > 0 ? top - high : high - low) / Math.abs(s),
    );
    return [mid + c * k, high + s * k];
  };
  const corners = [
    [top, front],
    [top, back],
    [low, back],
    [low, front],
  ].map(([y, z]) => (Math.atan2(y - high, z - mid) + TAU) % TAU);
  const angles = [...Array.from({ length: 40 }, (_, i) => (i / 40) * TAU), ...corners].sort((a, b) => a - b);
  angles.forEach((a, i) => {
    const b = angles[i + 1] ?? TAU + angles[0];
    const at = ([z, y], in_ = 0) => [x - in_, y, z];
    const [ra, rb] = [round(a), round(b)];
    p.quad(at(ra), at(edge(a)), at(edge(b)), at(rb), [1, 0, 0], S.brick);
    p.quad(at(ra), at(rb), at(rb, 1.6), at(ra, 1.6), [0, -Math.sin(a), -Math.cos(a)], S.brass);
  });
  const g = r * 1.05;
  p.quad(
    [x - 1.5, high - g, mid - g],
    [x - 1.5, high + g, mid - g],
    [x - 1.5, high + g, mid + g],
    [x - 1.5, high - g, mid + g],
    [1, 0, 0],
    S.clock,
    mid,
    [x - 1.5 - r, high, 0], // so the shader finds how large it is in the first number
  );
}

/* iron planks to walk on, with a rail that stops where the wall can open */
function gallery({ p, x1, end, deck, door }) {
  const far = x1 + 40;
  for (let x = end; x < far; x += 1.5) p.box(x, deck - 0.3, -28, x + 1.28, deck, -8.4, S.steel);
  p.box(end, deck - 1.4, -28.3, far, deck + 0.1, -28, S.enamel);
  p.box(end, deck - 1.4, -8.4, far, deck + 0.1, -8.1, S.enamel);
  const bar = (a, b, y, z) =>
    p.tube(
      [
        [a, y, z],
        [b, y, z],
      ],
      0.17,
      S.paint,
      C.butter,
      7,
    );
  for (let x = end + 4; x < far; x += 9.5)
    for (const z of [-27.8, -8.6]) {
      if (z > -9 && Math.abs(x - door.x) < door.r + 2) continue;
      p.tube(
        [
          [x, deck, z],
          [x, deck + 4.6, z],
        ],
        0.16,
        S.paint,
        C.butter,
        6,
      );
    }
  for (const h of [2.3, 4.6]) {
    bar(end, far, deck + h, -27.8);
    bar(end, door.x - door.r - 2, deck + h, -8.6);
    bar(door.x + door.r + 2, far, deck + h, -8.6);
  }
}

/* what the modules slide on, cut away round the door */
function rails({ p, x0, x1, door }, { H, MY, ch }) {
  for (let r = -MY; r < H + MY; r += 3) {
    const y = (H - r) * ch;
    const half = Math.sqrt(Math.max(0, (door.r + 0.6) ** 2 - (y - door.y) ** 2));
    const spans = half
      ? [
          [x0, door.x - half],
          [door.x + half, x1],
        ]
      : [[x0, x1]];
    for (const [a, b] of spans) p.box(a, y - 0.16, -2.5, b, y + 0.16, -2.12, S.steel);
  }
}

/* girders, with a box of switches on each and cables hung from one to the next */
function uprights(it) {
  const { p, uprights: xs, floor, deck, door, random, step, tall } = it;
  xs.forEach((x, k) => {
    girder(it, x);
    if (k < xs.length - 1) cables(it, x);
    if (Math.abs(x - door.x) > step * 0.6 && (k % 2 || tall)) lamp(it, x, k);
    const y = deck + 1 + random() * 9;
    if (Math.abs(x - door.x) < door.r + 0.9) return;
    p.box(x - 0.9, y, -4.9, x + 0.9, y + 2.6, -3.98, S.enamel);
    p.box(x - 0.9, y + 2.25, -4.94, x + 0.9, y + 2.6, -4.9, S.brass);
    for (let i = 0; i < 4; i++)
      p.box(x - 0.6 + i * 0.36, y + 1.6, -4.97, x - 0.42 + i * 0.36, y + 1.78, -4.9, S.light, random() * 6);
    for (const s of [-0.5, -0.2, 0.1, 0.4])
      p.tube(
        [
          [x + s, y, -4.5],
          [x + s, y - 1.5, -4.35],
          [x + s * 0.8, floor, -4.25],
        ],
        0.1,
        S.paint,
        CABLES[Math.floor(random() * 4)],
      );
  });
}
/* one girder. Where the hole in the wall is, it stops above and goes on below */
function girder({ p, y1, floor, door }, x) {
  const half = Math.sqrt(Math.max(0, (door.r + 0.6) ** 2 - (x - door.x) ** 2));
  const spans = half
    ? [
        [floor, door.y - half],
        [door.y + half, y1],
      ]
    : [[floor, y1]];
  for (const [a, b] of spans) {
    p.box(x - 0.14, a, -3.8, x + 0.14, b, -2.5, S.steel);
    p.box(x - 0.55, a, -3.98, x + 0.55, b, -3.8, S.steel);
    p.box(x - 0.55, a, -2.62, x + 0.55, b, -2.45, S.steel);
  }
}
function cables({ p, y1, floor, deck, door, random, step, tall }, x) {
  for (let j = 0; j < 6; j++) {
    let y = floor + 6 + (j * (y1 - floor - 6)) / 6 + random() * 3;
    if (tall && y < deck + 20) continue; // the dog's head is in front of these
    const sag = 0.8 + random() * 2.2;
    if (Math.abs(x + step / 2 - door.x) < door.r && Math.abs(y - door.y) < door.r)
      y = door.y + (y > door.y ? 1 : -1) * (door.r + 2.5);
    const n = 2 + Math.floor(random() * 3);
    for (let q = 0; q < n; q++) {
      const paint = CABLES[Math.floor(random() * 7)];
      const low = sag * (0.75 + random() * 0.5) * 4;
      const z = -4.05 - random() * 0.5;
      const points = Array.from({ length: 13 }, (_, i) => {
        const t = i / 12;
        return [x + t * step, y + q * 0.16 - low * t * (1 - t), z - Math.sin(t * Math.PI) * 0.4];
      });
      p.tube(points, 0.075 + random() * 0.06, S.paint, paint);
    }
  }
}
/* a lamp on an arm. k: which bulb, so that they don't all flicker as one */
function lamp({ p, deck, lamps }, x, k) {
  const y = deck + 13.5;
  const z = -7.6;
  p.tube(
    [
      [x, y + 3.2, -3.9],
      [x, y + 3.5, -5.6],
      [x, y + 2.7, z],
      [x, y + 1.3, z],
    ],
    0.13,
    S.steel,
  );
  shade(p, x, y, z, k);
  lamps.push([x, y - 1.2, z]);
}
export function shade(p, x, y, z, k) {
  const down = (list) => list.map((h) => [x, y + h, z]);
  p.tube(down([1.5, 1, 0.15, -0.1]), (t) => [0.25, 0.5, 1.45, 1.55][Math.round(t * 3)], S.shade, 0, 14);
  p.tube(
    down([0.75, 0.5, 0.15, -0.2, -0.32]),
    (t) => [0.12, 0.34, 0.46, 0.32, 0.02][Math.round(t * 4)],
    S.bulb,
    k,
    10,
  );
}

/* trains of wheels between the girders */
function gears({ p, uprights: xs, step, door, deck }) {
  for (let k = 0; k < xs.length - 1; k++) {
    const x = xs[k] + step * 0.5;
    if (Math.abs(x - door.x) < door.r) continue;
    const y = deck - 5 + ((k * 7) % 5) * 7.2;
    const r = 1.9 + (k % 3) * 0.55;
    const speed = (k % 2 ? 1 : -1) * 0.5;
    const n = Math.round(r * 9);
    const [r2, n2, a] = [r * 0.62, Math.round(n * 0.62), 0.7 + k];
    const far = (r + r2) * 0.985;
    p.gear(x, y, -4.7, r, n, 0.5, speed);
    p.gear(x + Math.cos(a) * far, y + Math.sin(a) * far, -4.7, r2, n2, 0.5, (-speed * n) / n2, Math.PI / n2);
    p.tube(
      [
        [x, y, -2.4],
        [x, y, -5.6],
      ],
      0.26,
      S.steel,
      0,
      8,
    );
    if (k % 2) p.gear(x, y, -5.5, r * 0.42, Math.round(n * 0.42), 0.35, speed);
  }
}

/* pipes along the brick, a ladder, crates */
function clutter({ p, uprights: xs, x1, end, floor, deck }) {
  for (const [y, r, c] of [
    [deck + 11, 0.55, C.mint],
    [deck + 13, 0.38, C.ivory],
    [deck - 6, 0.7, C.bottle],
  ])
    p.tube(
      [
        [end, y, BACK + 1.1],
        [x1 + 60, y, BACK + 1.1],
      ],
      r,
      S.paint,
      c,
      8,
    );
  const x = xs[Math.min(3, xs.length - 1)] + 3.2;
  const [z, lean] = [-8.2, 4.1];
  for (const s of [0, 2])
    p.tube(
      [
        [x + s, floor, z],
        [x + s, deck + 1, z + lean],
      ],
      0.15,
      S.paint,
      C.butter,
    );
  const rungs = Math.floor((deck - floor) / 1.5);
  for (let i = 1; i < rungs; i++) {
    const at = [floor + i * 1.5, z + (lean * i) / rungs];
    p.tube(
      [
        [x, ...at],
        [x + 2, ...at],
      ],
      0.1,
      S.paint,
      C.butter,
      5,
    );
  }
  for (const [cx, cz, w, h, d, c] of [
    [xs[2] + 2, -27, 3.4, 2.6, 2.4, C.coral],
    [xs[2] + 6.2, -26.6, 2.4, 1.8, 2, C.cobalt],
    [xs[Math.min(5, xs.length - 1)] - 3, -27.2, 4, 3.2, 2.6, C.bottle],
  ]) {
    p.box(cx, deck, cz, cx + w, deck + h, cz + d, S.paint, c);
    p.box(cx - 0.08, deck + h - 0.4, cz - 0.08, cx + w + 0.08, deck + h - 0.1, cz + d + 0.08, S.brass);
  }
}
