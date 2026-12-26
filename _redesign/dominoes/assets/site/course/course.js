/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The whole floor, in the order it falls: which stone stands where, in which colours, and when the wave gets there.
// All of it hangs on one line of time. `marks` says when the wave is where, and `trail` where on the floor it is by then.
import { PITCH } from '../topple.js';
import { rng } from '../kit/shape.js';
import { code } from './ink.js';
import { lettered, sea } from './sea.js';
import { Stones, line, coil, rainbow } from './lines.js';
import { bloom } from './bloom.js';
import { maze, CELL } from './maze.js';
import { wall, tower } from './walls.js';

export const COLUMN = 0.028; // from one row to the next, side by side
export const BENCH = { x: 4.35, z0: -6.3, z1: -3.7, high: 0.34 }; // the line climbs onto it, runs along and comes down again
const RISE = 0.034;
const DEEP = 3; // stones to a step
export const STAIRS = BENCH.high / RISE;
const BALLOONS = { x: 4.35, z: -10.6, gap: 0.62, n: 5 };

// a number that always comes out the same for the same words
const count = (text) => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/* the first field: the name, and the sea under it */
function name(set, { text, narrow, font }) {
  const cols = narrow ? 118 : 236;
  const rows = narrow ? 158 : 100;
  const [wide, deep] = [cols * COLUMN, rows * PITCH];
  const x0 = (narrow ? -0.3 : -0.35) - wide / 2;
  const z0 = narrow ? -2.9 : -2.1;
  const lines = narrow ? text.split(' ') : [text];
  const edge = narrow ? { x: 9, y: 15, side: 3 } : { x: 15, y: 19, side: 3 };
  const up = lettered(
    lines.map((l) => l.toUpperCase()),
    cols,
    rows,
    font,
    edge,
  );
  const down = sea(cols, rows, narrow ? 1.4 : 6);
  const r = rng(11);
  const [red, white, navy, yellow] = ['red', 'white', 'navy', 'yellow'].map(code);
  for (let i = 0; i < cols; i++) {
    const late = 1.6 * r();
    const x = x0 + (i + 0.5) * COLUMN;
    // the row along the back that sets the others off
    set.add(x, 0, z0 - PITCH * 1.1, Math.PI / 2, i, 99, 0.4, i % 2 ? red : white, i % 2 ? white : red);
    for (let j = 0; j < rows; j++) {
      const rim = Math.min(i, cols - 1 - i) < 3 || Math.min(j, rows - 1 - j) < 4;
      set.add(
        x,
        0,
        z0 + j * PITCH,
        0,
        i + 1 + j + late,
        rows - 1 - j,
        1,
        rim ? navy : up(i, j),
        rim ? yellow : down(i, j),
      );
    }
  }
  return { x0, x1: x0 + wide, z0, z1: z0 + deep, cols, rows, all: cols + rows };
}

/* one field for each talk, side by side; the line runs along behind them and sends a branch into each */
function talks(set, trail, list, from) {
  const n = Math.max(1, list.length);
  const gap = Math.min(3, 9 / n);
  const r = Math.min(1.37, gap / 2 - 0.12);
  const [middle, z, behind] = [-1, -8.4, -10.35];
  const fields = list.map((text, i) => ({ x: middle + ((n - 1) / 2 - i) * gap, z, r, seed: count(text) }));
  const back = line(
    set,
    [
      [3.55, behind + 0.35],
      [3.1, behind],
      [1.5, behind],
      [-1, behind],
      [-3.5, behind],
      [-5.4, behind - 0.05],
      [-5.9, behind - 0.3],
    ],
    from,
    rainbow(12),
  );
  trail.follow(back);
  for (const f of fields) {
    const off = back.list.findIndex(([x]) => x < f.x + 0.3);
    const branch = line(
      set,
      [
        [f.x + 0.27, behind + 0.035],
        [f.x + 0.08, behind + 0.12],
        [f.x, behind + 0.32],
        [f.x, z - f.r - 0.02],
      ],
      from + off + 1,
      rainbow(12),
    );
    f.from = branch.to;
    f.to = bloom(set, f.x, z, f.r, branch.to, f.seed);
  }
  return { fields, to: back.to, z, r, end: Math.max(from, ...fields.map((f) => f.to)) };
}

/* the search, and the small field that opens where it gets to */
function search(set, trail, narrow, from) {
  const [cols, rows] = narrow ? [17, 20] : [32, 18];
  const [x0, z0] = narrow ? [-5.3, -15.6] : [-5.3, -15.35];
  const m = maze(set, {
    x0,
    z0,
    cols,
    rows,
    start: [0, rows - 1],
    goal: [cols - 1, Math.floor(rows / 2)],
    from,
    seed: 23,
  });
  const x1 = x0 + (cols - 1) * CELL;
  const z = z0 + Math.floor(rows / 2) * CELL;
  const r = 0.3;
  // rings that open outwards from where the way comes in
  for (let i = 1; i <= r / PITCH; i++) {
    const rings = Math.max(4, Math.floor((2 * Math.PI * i * PITCH) / 0.0275));
    for (let k = 0; k < rings; k++) {
      const a = ((k + 0.5) / rings) * Math.PI * 2;
      const at = i * PITCH;
      set.add(
        x1 + r + 0.05 + Math.sin(a) * at,
        0,
        z + Math.cos(a) * at,
        a,
        m.found + 10 + i,
        99,
        -0.9,
        code('ivory'),
        code(i % 4 < 2 ? 'red' : 'yellow'),
      );
    }
  }
  m.way.forEach(([x, zz], i) => i % 3 || trail.add(from + i * 6, x, zz));
  return {
    x0,
    x1,
    z0,
    z1: z0 + (rows - 1) * CELL,
    goal: [x1 + r + 0.05, 0, z],
    r,
    from,
    found: m.found,
    end: m.end,
  };
}

/* a wall for each post; the line comes down beside them and starts one row after another */
function shelves(set, fly, trail, posts, narrow, from, begin) {
  const n = Math.max(1, posts);
  const across = narrow || n < 2 ? 1 : 2;
  const lines = Math.ceil(n / across);
  const [w, rows] = narrow ? [1.5, 12] : [1.95, 14];
  const [step, z1] = narrow ? [1.02, -12.75] : [1.42, -13.0];
  const x0 = narrow ? 1.15 : 1.25; // where the line runs
  const far = z1 - (lines - 1) * step;
  const run = line(
    set,
    [
      begin,
      [begin[0] + 0.3, begin[1] - 0.2],
      [x0 - 0.25, far - 0.35],
      [x0 - 0.05, far - 0.35],
      [x0, far - 0.1],
      [x0, (far + z1) / 2],
      [x0, z1],
      [x0 + 0.12, z1 + 0.85],
      [x0 + 0.6, -11.75],
      [2.6, -11.75],
      [3.9, -11.75],
      [4.3, -11.5],
      [BALLOONS.x, -11.1],
    ],
    from,
    rainbow(12),
  );
  trail.follow(run);
  const walls = [];
  const top = run.list.findIndex(([, q]) => q <= far - 0.05);
  for (let i = 0; i < posts; i++) {
    const [a, b] = [i % across, Math.floor(i / across)];
    const z = far + b * step;
    const off = run.list.findIndex(([, q], k) => k > top && q > z - 0.02);
    const start = a ? walls.at(-1).to + 6 : from + off + 5;
    const x = x0 + 0.16 + w / 2 + a * (w + 0.3);
    walls.push(wall(fly, { x, z, w, rows, from: start, which: i, of: n }));
    walls.at(-1).from = start;
    if (a) {
      const last = walls.at(-2);
      line(
        set,
        [
          [last.x + last.w / 2 + 0.02, z],
          [x - w / 2 - 0.02, z],
        ],
        last.to - 4,
        rainbow(3),
      );
    }
  }
  return { walls, from: run.from + top, to: run.to, end: Math.max(run.to, ...walls.map((v) => v.to)), w, x0 };
}

/* the long way back to the front: balloons, up onto a bench and down again, and the place where it nearly stops */
function home(set, trail, from) {
  const { x, z0, z1 } = BENCH;
  const climb = STAIRS * DEEP * PITCH;
  const wave = [];
  for (let i = 0; i <= BALLOONS.n; i++)
    wave.push([x + (i % 2 ? 0.07 : -0.07), BALLOONS.z + (i - 0.5) * BALLOONS.gap]);
  const start = z0 - climb;
  const a = line(set, [[x, -11.1], ...wave, [x, start - 0.25], [x, start]], from, rainbow(12));
  const n = Math.round((z1 + climb - start) / PITCH);
  const level = (i) =>
    Math.max(0, Math.min(STAIRS, Math.floor(i / DEEP) + 1, Math.floor((n - 1 - i) / DEEP) + 1));
  const b = line(
    set,
    [
      [x, start],
      [x, start + 1],
      [x, start + (n - 0.5) * PITCH],
    ],
    a.to,
    rainbow(12),
    { high: (i) => level(i) * RISE },
  );
  const front = [
    [x, z1 + climb + 0.01],
    [x, z1 + climb + 0.6],
    [x, -1],
    [x + 0.05, 1.5],
    [x + 0.35, 3.6],
    [x + 0.4, 5.4],
    [x - 0.1, 6.5],
    [x - 0.9, 6.86],
    [2.3, 6.9],
    [0.6, 6.9],
    [-0.6, 6.75],
    [-1.35, 6.45],
  ];
  const c = line(set, front, b.to, rainbow(12));
  trail.follow(a);
  trail.follow(b);
  trail.follow(c);
  const at = (l, z) =>
    l.from +
    Math.max(
      0,
      l.list.findIndex((p) => p[1] >= z),
    );
  const balloons = Array.from({ length: BALLOONS.n }, (_, i) => {
    const z = BALLOONS.z + i * BALLOONS.gap;
    const when = at(a, z);
    const [px] = a.list[when - a.from];
    return { x: px + (i % 2 ? 0.2 : -0.2), z, when };
  });
  return {
    balloons,
    steps: { from: b.from, to: b.to },
    slow: [at(c, z1 + climb + 0.9), at(c, z1 + climb + 1.9)],
    crew: c.from + c.list.findIndex((p) => p[1] > 6.8 && p[0] < 2.6),
    to: c.to,
  };
}

/* Everything. text: the name; talks and posts: what each of them is called */
export function lay({ text, narrow, font, talks: said, posts }) {
  const set = new Stones();
  const fly = new Stones();
  const trail = new Trail();
  const field = name(set, { text, narrow, font });
  const back = field.z0 - PITCH * 1.1;
  const { x0, x1 } = field;
  const lead = narrow
    ? [
        [-4.2, -6.4],
        [-3.0, -6.9],
        [-1.8, -6.1],
        [-2.2, -4.7],
        [-3.1, -4.0],
        [-3.0, back - 0.3],
        [x0 - 0.4, back],
        [x0 - 0.02, back],
      ]
    : [
        [-6.9, -5.6],
        [-5.6, -6.3],
        [-4.2, -5.6],
        [-4.4, -4.3],
        [-5.3, -3.6],
        [-5.2, back - 0.35],
        [x0 - 0.5, back],
        [x0 - 0.02, back],
      ];
  const long = line(new Stones(), lead, 0, rainbow(12)).to;
  line(set, lead, -long, rainbow(12));
  trail.add(0, x0, field.z0);
  trail.add(field.cols, x1, field.z0);
  // out at the far corner, up the hall
  const out = line(
    set,
    [
      [x1 + 0.02, back],
      [x1 + 0.4, back - 0.05],
      [3.5, narrow ? -3.6 : -2.9],
      [3.62, -4.6],
      [3.7, -7],
      [3.72, -9],
      [3.55, -10],
    ],
    field.cols,
    rainbow(12),
  );
  trail.follow(out);
  const rings = talks(set, trail, said, out.to);
  const knot = line(
    set,
    [
      [-5.9, -10.65],
      [-5.75, -11.1],
      ...coil(-6.35, -11.7, 0.46, 0.085, -0.6),
      [-7.0, -12.4],
      [-6.6, -12.75],
      [-5.9, narrow ? -12.18 : -12.29],
      [-5.32, narrow ? -12.18 : -12.29],
    ],
    rings.to,
    rainbow(12),
  );
  trail.follow(knot);
  const found = search(set, trail, narrow, Math.max(knot.to, rings.end - 60));
  const leave = [found.goal[0] + found.r + 0.02, found.goal[2]];
  const shelf = shelves(set, fly, trail, posts, narrow, Math.max(found.found + 24, found.end - 40), leave);
  const run = home(set, trail, shelf.to);
  const mast = tower(fly, { x: -1.62, z: 6.32, r: 0.21, rows: narrow ? 18 : 22, from: run.to });
  const last = line(
    set,
    [
      [-1.92, 6.2],
      [-2.8, 5.7],
      [-3.7, 4.6],
      [-4.4, 3.5],
      [-5.0, 3.05],
      [-5.42, 3.2],
      [-5.5, 3.6],
      [-5.5, 3.88],
    ],
    run.to + 16,
    rainbow(12),
  );
  trail.follow(last);
  return {
    set: set.done(),
    fly: fly.done(),
    trail: trail.done(),
    long,
    field,
    rings,
    found,
    shelf,
    run,
    mast,
    giants: { x: -5.5, z: 3.9, from: last.to },
  };
}

/* where on the floor the wave is, for every moment; smoothed, for a camera to go by */
class Trail {
  constructor() {
    this.list = [];
  }
  add(t, x, z) {
    this.list.push([t, x, z]);
  }
  follow({ list, from }) {
    list.forEach(([x, z], i) => i % 6 || this.add(from + i, x, z));
  }
  done() {
    const list = this.list.sort((a, b) => a[0] - b[0]);
    const last = Math.ceil(list.at(-1)[0]);
    const raw = [];
    let i = 0;
    for (let t = 0; t <= last; t += 4) {
      while (i < list.length - 2 && list[i + 1][0] < t) i++;
      const [a, b] = [list[i], list[Math.min(i + 1, list.length - 1)]];
      const k = b[0] > a[0] ? Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))) : 0;
      raw.push([a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]);
    }
    let way = raw;
    for (let pass = 0; pass < 3; pass++)
      way = way.map((_, j) => {
        const from = Math.max(0, j - 9);
        const part = way.slice(from, j + 10);
        return [0, 1].map((k) => part.reduce((s, p) => s + p[k], 0) / part.length);
      });
    return { way, raw, step: 4 };
  }
}
export const on = ({ step }, way, t) => {
  const f = Math.min(way.length - 1.001, Math.max(0, t / step));
  const i = Math.floor(f);
  return [0, 1].map((k) => way[i][k] + (way[i + 1][k] - way[i][k]) * (f - i));
};
