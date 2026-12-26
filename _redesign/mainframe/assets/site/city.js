/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The plan of the city: an avenue, streets across it, and what stands on every block. It also decides which blocks need drawing.
import { clamp, rng } from './kit/shape.js';

export const AVENUE = 20; // half its width
export const BLOCK = 44;
export const STREET = 14;
export const PLAZA = 24; // from the middle of the letters to the first block, front and back
const PITCH = BLOCK + STREET;
const LINES = 60; // about how many lines of writing a tall tower shows

// where the middle of a block is: i counts away from the avenue, j along it (below zero behind the name)
export const block = (side, i, j) => [
  side * (AVENUE + BLOCK / 2 + i * PITCH),
  (j < 0 ? -1 : 1) * (PLAZA + BLOCK / 2 + (j < 0 ? -1 - j : j) * PITCH),
];

// four blocks have something of their own on them
export const ROOF = { side: -1, i: 1, j: 5, high: 58 };
export const WALL = { side: 1, i: 0, j: -2 };
export const CORNER = { side: -1, i: 0, j: -5 }; // the studio's. Its apps have the blocks after it, one each

// Along the avenue every post and talk has a tower that stands still, so that it can be read. `eye` is how high up the line is that one reads first
export const READ = { eye: 14.6, half: 12, high: 38, core: 0.86, line: 0.92 };
// They stand in pairs, the newest in the middle of the avenue. More writing makes the avenue longer
const NEAR = [4, 3, 5, 2, 6, 7, 1, 8];
const shelfRow = (n) => NEAR[n >> 1] ?? (n >> 1) + 1;

// Numbers for one tower: middle x and z, half width and depth, foot and height, a number of its own, how bright; its writing (column, row, rows, height of a line); two colours, how fast the writing runs, how far in it stands
export const PER = 16;

const PAIRS = [
  [3, 1],
  [2, 0],
  [3, 2],
  [1, 2],
  [2, 3],
  [3, 4],
  [2, 1],
  [4, 2],
  [3, 1],
  [2, 2],
]; // colour of the edges, colour of the writing

// `ceiling(x, z)` says how high a tower may be there, so that nothing stands before the name
export function plan(texts, ceiling, rows, { apps = 1, deep = 13, wide = 9, seed = 5 } = {}) {
  const r = rng(seed);
  const taken = [
    ROOF,
    WALL,
    ...Array.from({ length: Math.max(1, apps) }, (_, n) => ({ ...CORNER, j: CORNER.j - n })),
  ];
  const back = Math.max(11, 7 - CORNER.j - 2 + apps);
  const long = Math.max(deep, ...texts.map((_, n) => shelfRow(n) + 2));
  const towers = [];
  let next = 0;
  function put(x, z, w, d, foot, h, o = {}) {
    const text = texts[o.text ?? next++ % texts.length];
    const [edge, ink] = PAIRS[Math.floor(r() * PAIRS.length)];
    const line = o.line ?? Math.max(0.9, h / LINES) * (0.85 + r() * 0.5);
    towers.push({
      x,
      z,
      w,
      d,
      foot,
      h,
      seed: r() * 97,
      light: o.light ?? 0.3 + 1.6 * r() ** 2.6,
      lit: 1,
      quiet: 1,
      column: text.column * 48,
      row: text.row,
      rows: text.rows,
      line,
      edge: o.edge ?? edge,
      ink: o.ink ?? ink,
      run: o.run ?? (r() < 0.25 ? 0.3 : 0.6 + r() * 5),
      core: o.core ?? 0.55 + r() * 0.3,
      text: texts.indexOf(text),
      side: Math.sign(x),
    });
    return towers.at(-1);
  }
  for (let j = -back; j < long; j++)
    for (let i = 0; i < (j < deep ? wide : 3); i++)
      for (const side of [-1, 1]) {
        const [x, z] = block(side, i, j);
        if (rows.some((at) => Math.abs(z - at) < PLAZA + BLOCK / 2 - 1)) continue; // the letters stand here
        const front = side === ROOF.side && j === ROOF.j + 1 && Math.abs(i - ROOF.i) < 2; // nothing may stand before the roof
        const top = Math.min(ceiling(x, z), front ? ROOF.high - 24 : 999);
        if (taken.some((t) => t.side === side && t.i === i && t.j === j)) continue;
        const shelf = i ? -1 : texts.findIndex((_, n) => shelfRow(n) === j && (n % 2 ? -1 : 1) === side);
        if (shelf >= 0) {
          const t = put(x, z, READ.half, READ.half, 0, clamp(top, 21, READ.high), {
            text: shelf,
            light: 1,
            edge: shelf % 3 ? 3 : 2,
            ink: [5, 1, 2][shelf % 3],
            run: 0,
            core: READ.core,
            line: READ.line,
          });
          t.shelf = shelf;
          continue;
        }
        const kind = r();
        if (kind < 0.36) {
          // one tower that steps back as it rises
          const h = top * (0.72 + 0.28 * r());
          const w = 13 + r() * 7;
          const d = 13 + r() * 7;
          const steps = r() < 0.6 ? [0.55 + r() * 0.2, 1] : [0.38, 0.7, 1];
          let foot = 0;
          steps.forEach((s, k) => {
            const f = 1 - k * 0.24;
            put(x, z, w * f, d * f, foot, h * s - foot);
            foot = h * s;
          });
        } else if (kind < 0.7) {
          // four corners
          for (const [a, b] of [
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ])
            if (r() < 0.93)
              put(x + a * 11.5, z + b * 11.5, 6 + r() * 3.6, 6 + r() * 3.6, 0, top * (0.34 + 0.66 * r()));
        } else {
          // a stack of thin sheets, like the fins that cool a chip
          const across = r() < 0.5;
          const h = top * (0.6 + 0.4 * r());
          const n = 5;
          const o = {
            light: 0.25 + 1.1 * r() ** 2,
            edge: PAIRS[Math.floor(r() * PAIRS.length)][0],
            line: Math.max(0.9, h / LINES),
          };
          for (let k = 0; k < n; k++) {
            const u = (k / (n - 1) - 0.5) * 34;
            const hh = h * (0.8 + 0.2 * Math.sin(k * 2.1 + i));
            if (across) put(x + u, z, 1.5, 18, 0, hh, o);
            else put(x, z + u, 18, 1.5, 0, hh, o);
          }
        }
      }
  // masts and small parts on the roofs: thin glass, so nearly all of it is bright edge
  for (const t of [...towers]) {
    if (t.w < 3 || t.d < 3 || r() < 0.45) continue;
    const roof = t.foot + t.h;
    const n = 1 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const thin = r() < 0.6;
      const w = thin ? 0.16 : 1.2 + r() * 2.2;
      put(
        t.x + (r() - 0.5) * t.w,
        t.z + (r() - 0.5) * t.d,
        w,
        thin ? w : 1.2 + r() * 2.2,
        roof,
        thin ? 4 + r() * 11 : 1.2 + r() * 1.8,
        { light: t.light * (thin ? 1.6 : 1), edge: r() < 0.3 ? 0 : t.edge },
      );
    }
  }
  return towers;
}

// how many rows of letters lie between us and a thing at z
export function past(z, eye, rows) {
  let n = 0;
  for (const row of rows) if (z < row === eye[2] > row) n++;
  return n;
}

// far ones first, because glass is laid over what is behind it
export function sorted(towers, eye, rows) {
  for (const t of towers) {
    t.past = past(t.z, eye, rows);
    const dx = Math.max(0, Math.abs(eye[0] - t.x) - t.w);
    const dz = Math.max(0, Math.abs(eye[2] - t.z) - t.d);
    t.far = Math.hypot(dx, dz) + (eye[1] > t.foot + t.h ? -t.foot : t.foot) * 0.002;
  }
  return towers.sort((a, b) => b.past - a.past || b.far - a.far);
}

// A pane lets through less than a third of the light, so behind five of them nothing can be seen. The picture is cut into squares, and a block is left out when every square it touches is already that full.
const ACROSS = 72;
const DOWN = 45;
const FULL = 5;
const count = new Uint8Array(ACROSS * DOWN);
const xs = new Float64Array(8);
const ys = new Float64Array(8);

// `towers` far ones first; `quiet` is the part of the window with the words in it: left, right, foot, head. Runs for every picture, so it makes nothing new but the list
export function visible(towers, { uEye: e, uAxes: a, uLens: [f, fy, sx, sy] }, quiet) {
  count.fill(0);
  const out = [];
  for (let n = towers.length - 1; n >= 0; n--) {
    const t = towers[n];
    let behind = 0;
    let [x0, x1, y0, y1] = [9, -9, 9, -9];
    for (let k = 0; k < 8; k++) {
      const x = t.x + (k & 1 ? t.w : -t.w) - e[0];
      const y = t.foot + (k & 2 ? t.h : 0) - e[1];
      const z = t.z + (k & 4 ? t.d : -t.d) - e[2];
      let far = a[6] * x + a[7] * y + a[8] * z;
      if (far < 0.5) {
        behind++;
        far = 0.5;
      }
      const u = (((a[0] * x + a[1] * y + a[2] * z) / far) * f + sx) * 0.5 + 0.5;
      const v = (((a[3] * x + a[4] * y + a[5] * z) / far) * fy + sy) * 0.5 + 0.5;
      if (u < x0) x0 = u;
      if (u > x1) x1 = u;
      if (v < y0) y0 = v;
      if (v > y1) y1 = v;
      xs[k] = u;
      ys[k] = v;
    }
    if (behind === 8) continue;
    // the part of the window behind the words stays quiet
    t.hush = quiet && x1 > quiet[0] && x0 < quiet[1] && y1 > quiet[2] && y0 < quiet[3] ? 1 : 0;
    if (behind) {
      out.push(t);
      continue;
    }
    if (x1 < 0 || x0 > 1 || y1 < 0 || y0 > 1) continue;
    const i0 = Math.max(0, Math.floor(x0 * ACROSS));
    const i1 = Math.min(ACROSS - 1, Math.floor(x1 * ACROSS));
    const j1 = Math.min(DOWN - 1, Math.floor(y1 * DOWN));
    let open = false;
    for (let j = Math.max(0, Math.floor(y0 * DOWN)); j <= j1 && !open; j++)
      for (let i = i0; i <= i1 && !open; i++) open = count[j * ACROSS + i] < FULL;
    if (!open) continue;
    out.push(t);
    // the squares that the front of it fills completely
    const near = e[2] > t.z ? 4 : 0;
    const left = Math.max(0, Math.ceil(Math.max(xs[near], xs[near + 2]) * ACROSS));
    const right = Math.min(ACROSS, Math.floor(Math.min(xs[near + 1], xs[near + 3]) * ACROSS));
    const foot = Math.max(0, Math.ceil(Math.max(ys[near], ys[near + 1]) * DOWN));
    const head = Math.min(DOWN, Math.floor(Math.min(ys[near + 2], ys[near + 3]) * DOWN));
    for (let j = foot; j < head; j++) for (let i = left; i < right; i++) count[j * ACROSS + i]++;
  }
  return out.reverse();
}

// what the graphics card has to know about every block, in the order in which glass.js reads it
const TOLD = [
  'x',
  'z',
  'w',
  'd',
  'foot',
  'h',
  'seed',
  'light',
  'column',
  'row',
  'rows',
  'line',
  'edge',
  'ink',
  'run',
  'core',
];

export function numbers(towers, out) {
  let n = 0;
  for (const t of towers) {
    for (let i = 0; i < PER; i++) out[n + i] = t[TOLD[i]];
    out[n + 7] = t.light * t.lit * t.quiet;
    n += PER;
  }
  return out;
}
