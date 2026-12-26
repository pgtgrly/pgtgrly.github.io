/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The end: all of it, sorted. A rainbow, two clouds at its feet, and the greys, browns and blacks as the ground it stands on.
import { rng } from '../../kit/shape.js';
import {
  BLACK,
  BLUE,
  BROWN,
  BULB,
  COLS,
  DARK,
  FLAME,
  GLASS,
  GREEN,
  GREY,
  H,
  ICE,
  IVORY,
  KIND,
  LIME,
  ORANGE,
  PINK,
  RED,
  ROWS,
  RUBY,
  T11,
  TAN,
  TYPES,
  WHITE,
  YAW,
  YELLOW,
} from '../pieces.js';
import { ORDER } from '../order.js';

// close enough to go with a colour of the rainbow
const WITH = { [PINK]: RED, [RUBY]: RED, [FLAME]: ORANGE, [BULB]: YELLOW, [GLASS]: ICE, [IVORY]: WHITE };
export function rainbow(S, set, { T, C, N, mine }) {
  const r = rng(77),
    pool = (c) => {
      const L = [[], [], [], [], []];
      for (let i = 0; i < N; i++) if (!mine[i] && T[i] < 5 && (WITH[C[i]] ?? C[i]) === c) L[T[i]].push(i);
      for (const l of L)
        for (let i = l.length - 1; i > 0; i--) {
          const j = Math.floor(r() * (i + 1));
          [l[i], l[j]] = [l[j], l[i]];
        }
      L.size = L.reduce((a, l, t) => a + l.length * TYPES[t][0] * TYPES[t][1], 0);
      return L;
    },
    bits = [],
    look = (i) =>
      C[i] === BULB || C[i] === FLAME ? KIND.bulb : C[i] === GLASS || C[i] === RUBY ? KIND.clear : 0,
    X = 64,
    Y = 70;
  // cells is a list of x and layer; every one is filled from z0 to z0 + D with whatever the pool still has
  const build = (cells, z0, D, base, L) => {
    const A = new Uint8Array(X * 2 * Y * D),
      id = (x, y, z) => (y * D + z) * X * 2 + x + X;
    let y1 = 0;
    for (const [x, y] of cells) {
      for (let z = 0; z < D; z++) A[id(x, y, z)] = 1;
      y1 = Math.max(y1, y);
    }
    const on = (x, y, z) => x >= -X && x < X && z >= 0 && z < D && A[id(x, y, z)];
    for (let y = 0; y <= y1; y++) {
      const turn = y & 1;
      for (let m = 0; m < (turn ? X * 2 : D); m++)
        for (let l = 0; l < (turn ? D : X * 2); l++) {
          const x = (turn ? m : l) - X,
            z = turn ? l : m;
          if (!A[id(x, y, z)]) continue;
          let k = r() * L.size,
            t0 = 0;
          while (t0 < 4 && (k -= L[t0].length * TYPES[t0][0] * TYPES[t0][1]) > 0) t0++;
          for (const t of [
            t0,
            ...[0, 1, 2, 3, 4].filter((t) => t > t0),
            ...[3, 2, 1, 0].filter((t) => t < t0),
          ]) {
            if (!L[t].length) continue;
            const [w, d] = TYPES[t],
              a = turn ? d : w,
              b = turn ? w : d;
            let ok = true;
            for (let q = 0; q < b && ok; q++) for (let p = 0; p < a && ok; p++) ok = on(x + p, y, z + q);
            if (!ok) continue;
            for (let q = 0; q < b; q++) for (let p = 0; p < a; p++) A[id(x + p, y, z + q)] = 0;
            const i = L[t].pop();
            L.size -= w * d;
            set(i, x + a / 2, base + (y + 0.5) * H, z0 + z + b / 2, YAW[turn], 0, look(i));
            break;
          }
        }
    }
    for (const l of L) bits.push(...l);
  };
  // the ground, widest at the bottom
  let foot = 0;
  const ground = [BLACK, DARK, BROWN, GREY, TAN]
    .map(pool)
    .map((L) => {
      const n = (L.size * 0.97) / 14;
      return { L, n, h: Math.ceil(n / 116) };
    })
    .sort((a, b) => b.n / b.h - a.n / a.h);
  for (const { L, n, h } of ground) {
    const w = Math.floor(n / h / 2),
      cells = [];
    for (let y = 0; y < h; y++) for (let x = -w; x < w; x++) cells.push([x, y]);
    build(cells, -9, 14, foot * H, L);
    foot += h;
  }
  const D = 7,
    bands = [RED, ORANGE, YELLOW, LIME, GREEN, BLUE, ICE].map(pool),
    need = bands.map((L) => Math.floor((L.size * 0.965) / D)),
    all = need.reduce((a, n) => a + n, 0),
    e = 1.16,
    inner = 13;
  const R = Math.sqrt((all * H * 2) / Math.PI / e + inner * inner),
    cells = [];
  for (let y = 0; y < Y; y++)
    for (let x = -X; x < X; x++) cells.push([x, y, Math.hypot(x + 0.5, ((y + 0.3) * H) / e)]);
  const arch = cells
    .filter((c) => c[2] < R + 1)
    .sort((a, b) => b[2] - a[2])
    .slice(-1e6);
  let at = arch.findIndex((c) => c[2] <= R);
  bands.forEach((L, k) => {
    build(arch.slice(at, at + need[k]), -8, D, foot * H, L);
    at += need[k];
  });
  {
    const L = pool(WHITE),
      n = Math.floor((L.size * 0.97) / 6),
      c0 = R - 6,
      puff = [
        [0, 0, 7],
        [-7, 0, 5.4],
        [7, -0.5, 5.6],
        [2, 5, 5],
      ];
    const fluff = cells
      .map(([x, y]) => {
        const a = Math.abs(x + 0.5) - c0;
        let d = 9;
        for (const [cx, cy, s] of puff) d = Math.min(d, Math.hypot(a - cx, (y + 0.5) * H - cy) / s);
        return [x, y, d];
      })
      .sort((a, b) => a[2] - b[2])
      .slice(0, n);
    build(fluff, -1, 6, foot * H, L);
  }
  for (let i = 0; i < N; i++) if (!mine[i] && T[i] >= 5 && T[i] !== T11) bits.push(i);
  bits.sort((a, b) => ORDER[C[a]] - ORDER[C[b]] || T[a] - T[b]);
  let x = -57,
    z = 9,
    y = 0,
    was = -1,
    n = 0;
  for (const i of bits) {
    const [w, d, h] = TYPES[T[i]],
      k = T[i] * 32 + C[i];
    if (was >= 0 && (k !== was || n >= 5)) {
      x += TYPES[was >> 5][0] + 0.6;
      if (x > -23 && x < 21) x = 21;
      if (x > 55) {
        x = -57;
        z += 3;
      }
      y = 0;
      n = 0;
    }
    was = k;
    set(i, x + w / 2, y + h / 2, z + d / 2, YAW[0], 0, look(i));
    y += h;
    n++;
  }
  S.mos = { cols: COLS, rows: ROWS, id: [], board: true };
  const lean = 0.85,
    a = Math.PI / 2 - lean,
    q = [Math.sin(a / 2), 0, 0, Math.cos(a / 2)];
  let j = 0;
  for (let i = 0; i < N; i++)
    if (T[i] === T11 && C[i] === WHITE && j < COLS * ROWS) {
      const c = j % COLS,
        w = Math.floor(j / COLS),
        up = ROWS - 1 - w + 0.5;
      set(i, c - COLS / 2 + 0.5, 0.3 + up * Math.cos(lean), 20 - up * Math.sin(lean), q, 0, KIND.turn);
      S.mos.id[j] = i;
      j++;
    }
  S.box = [-R - 5, R + 5, 0, foot * H + R * e, -4, 12];
}
