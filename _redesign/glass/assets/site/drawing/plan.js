/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the openings in the stone are. Measures are metres from the middle of the sill, y upwards.
import { mix, TAU } from '../kit/shape.js';

export const EDGE = 0.085; // the strip of beads round a slab
const TITLE = 0.3;

const box = (x, y, w, h) => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];
// a light with an arched top
function lancet(x, y, w, spring, top) {
  const p = [
    [x, y],
    [x + w, y],
  ];
  for (let i = 0; i <= 26; i++) {
    const u = 1 - i / 13;
    p.push([
      x + w / 2 + (u * w) / 2,
      spring + (top - spring) * ((1 - Math.pow(Math.abs(u), 2.3)) * 0.6 + (1 - Math.abs(u)) * 0.4),
    ]);
  }
  return p;
}

class Frame {
  constructor(W) {
    this.W = W;
    this.half = W / 2;
    this.open = [];
    this.slabs = [];
    this.floors = []; // where Botch and Fetch can stand: [left, right, height]
  }
  slab(k, x, y, w, h) {
    this.slabs.push({ k, x, y, w, h });
    this.open.push({ kind: 'slab', k, pts: box(x, y, w, h) });
  }
  // the picture that fills part of the studio's slab
  scene(x, y, w, h) {
    this.picture = { kind: 'scene', pts: box(x, y, w, h), at: [x, y, w, h], y0: 0 };
  }
}

// four small slabs on the left, the studio's tall one on the right, the name in two rows above
function upright(words) {
  const f = new Frame(4.4),
    { W, half } = f,
    m = 0.1,
    big = 2.18,
    w = (W - big - m * 2) / 2,
    h = 1.68,
    rows = [
      [h * 2 + m * 2, 1.14],
      [h * 2 + m * 3 + 1.14, 1.0],
    ];
  f.slab('about', -half, h + m, w, h);
  f.slab('work', -half + w + m, h + m, w, h);
  f.slab('posts', -half, 0, w, h);
  f.slab('links', -half + w + m, 0, w, h);
  f.slab('studio', half - big, 0, big, h * 2 + m);
  const illustration = innerHeight < 720 ? 0.8 : 1.07;
  f.scene(half - big + EDGE, h * 2 + m - EDGE - TITLE - illustration, big - EDGE * 2, illustration);
  rows.forEach(([y, tall], i) => {
    f.open.push({ kind: 'name', word: words[1 - i], pts: box(-half, y, W, tall), at: [-half, y, W, tall] });
    f.floors.push([-half, half, y + 0.07]);
  });
  f.top = rows[1][0] + rows[1][1] + m;
  f.arch = (x) => f.top - 0.11 + 1.75 * bow(x / half, 2.3);
  return f;
}

// six lights side by side: the slabs, then the second name between the sun and the moon, then the first name
function wide([first, second]) {
  const f = new Frame(10.6),
    { half } = f,
    m = 0.13,
    w = (f.W - m * 5) / 6,
    h = 1.98,
    h2 = 1.62,
    y2 = h + m,
    y3 = y2 + h2 + m,
    X = (i) => -half + i * (w + m);
  f.slab('about', X(0), 0, w, h);
  f.slab('work', X(1), 0, w, h);
  f.slab('studio', X(2), 0, w * 2 + m, h);
  f.slab('posts', X(4), 0, w, h);
  f.slab('links', X(5), 0, w, h);
  f.scene(X(2) + EDGE, EDGE, 1.8, h - EDGE * 2 - TITLE);
  f.floors.push([-half, half, EDGE], [-half, half, y2 + 0.07], [-half, half, y3 + 0.07]);
  for (let i = 0; i < 6; i++) {
    const x = X(i),
      at = [x, y2, w, h2],
      pts = box(...at);
    f.open.push(
      i % 5 ? { kind: 'letter', word: second[i - 1], pts, at } : { kind: i ? 'moon' : 'sun', pts, at },
    );
    const d = Math.min(i, 5 - i),
      top = y3 + [2.02, 2.73, 3.18][d];
    f.open.push({
      kind: 'letter',
      word: first[i],
      pts: lancet(x, y3, w, top - [0.62, 0.74, 0.8][d], top),
      at: [x, y3 + 0.02, w, [1.52, 2.0, 2.36][d]],
      head: true,
    });
  }
  f.arch = (x) => 5.41 + 2.25 * bow(x / half, 2.6);
  return f;
}
function bow(x, power) {
  const u = Math.min(1, Math.abs(x));
  return (1 - u ** power) * 0.8 + (1 - u) * 0.2;
}

const within = (P, x, y) => {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++)
    if (
      P[i][1] > y !== P[j][1] > y &&
      x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]
    )
      c = !c;
  return c;
};
const far = (x, y, list) => list.reduce((d, [a, b]) => Math.min(d, Math.hypot(a - x, b - y)), 9);

/* the small round lights at the top: the biggest circle that fits, then the next, then the next */
function roundels({ W, half, arch, open, top }, tall) {
  const eyes = [],
    heads = open.filter((o) => o.head),
    edge = Array.from({ length: 241 }, (_, i) => [-half + (W * i) / 240, arch(-half + (W * i) / 240)]),
    solid = tall
      ? [Array.from({ length: 80 }, (_, i) => [-half + (W * i) / 79, top])]
      : heads.map((o) =>
          o.pts.flatMap((a, i) => {
            const b = o.pts[(i + 1) % o.pts.length];
            return Array.from({ length: 20 }, (_, k) => [mix(a[0], b[0], k / 20), mix(a[1], b[1], k / 20)]);
          }),
        ),
    low = tall ? top : 5.16;
  const room = (x, y) => {
    if (x < 0 || x > half || y > arch(x) || y < low || heads.some((o) => within(o.pts, x, y))) return -1;
    let d = Math.min(far(x, y, edge), ...solid.map((s) => far(x, y, s))) - 0.085;
    for (const e of eyes)
      d = Math.min(d, Math.hypot(e.x - x, e.y - y) - e.r - 0.085, Math.hypot(e.x + x, e.y - y) - e.r - 0.085);
    if (x > 0.03) d = Math.min(d, x - 0.045);
    return tall ? Math.min(d, 0.74) : d;
  };
  for (let n = 0; n < (tall ? 6 : 10); n++) {
    let best = { r: -1 };
    for (let x = 0; x < half; x += 0.13)
      for (let y = low; y < 7.9; y += 0.13) {
        const r = room(x, y);
        if (r > best.r + (x ? 0.01 : 0)) best = { x, y, r };
      }
    for (let k = 0.07; k > 0.006; k *= 0.6)
      for (let i = 0; i < 8; i++) {
        const x = best.x ? best.x + Math.cos((i / 8) * TAU) * k : 0,
          y = best.y + Math.sin((i / 8) * TAU) * k,
          r = room(x, y);
        if (r > best.r) best = { x, y, r };
      }
    if (!(best.r > 0.12)) break;
    eyes.push(best);
    if (best.x) eyes.push({ ...best, x: -best.x });
  }
  return eyes;
}

export function plan(tall, words) {
  const f = tall ? upright(words) : wide(words);
  for (const e of roundels(f, tall))
    f.open.push({
      kind: 'eye',
      e,
      pts: Array.from({ length: 48 }, (_, i) => [
        e.x + Math.cos((i / 48) * TAU) * e.r,
        e.y + Math.sin((i / 48) * TAU) * e.r,
      ]),
    });
  const { W, half, arch, open, slabs, picture, floors } = f;
  return {
    tall,
    W,
    H: arch(0) + 0.02,
    half,
    arch,
    open,
    slabs,
    floors,
    title: TITLE,
    scene: picture,
    sun: tall ? [0, 3.1] : [0, 1.7],
    sill: tall ? 0.95 : 1.2, // how high the window stands above the floor
  };
}
