/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small workshop for everything with a body: turned, bent and sawn pieces go into one list of points. A point is where it is
// (3), which way it looks and how thin it is there (4 bytes), its colour and what it is made of (4 bytes), and the piece it
// breaks off with (4, only letters have more than one).
import { sin, cos, abs, hypot, max, min, PI, TAU, mix } from './paintbox.js';

export const STRIDE = 36; // bytes
export const MATTE = 0,
  SNOW = 1,
  FIR = 2,
  GLOSS = 3,
  SCREEN = 4,
  GLOW = 5,
  CLOTH = 6;

// '#rrggbb' and what it is made of
export const ink = (hex, kind = MATTE) => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
  kind,
];

export function sculpt() {
  const data = [],
    index = [];
  let many = 0,
    m = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; // three columns and a place
  const s = {
    get many() {
      return many;
    },
    // a point. `thin`: 0 to 1, how much light comes through. `piece`: middle of the piece, and its number
    put([x, y, z], [a, b, c], of, thin = 0, piece = null) {
      let nx = m[0] * a + m[3] * b + m[6] * c,
        ny = m[1] * a + m[4] * b + m[7] * c,
        nz = m[2] * a + m[5] * b + m[8] * c;
      const l = hypot(nx, ny, nz) || 1;
      nx /= l;
      ny /= l;
      nz /= l;
      data.push(m[0] * x + m[3] * y + m[6] * z + m[9], m[1] * x + m[4] * y + m[7] * z + m[10], m[2] * x + m[5] * y + m[8] * z + m[11], nx, ny, nz, thin, of[0], of[1], of[2], of[3], ...(piece ?? [0, 0, 0, 0])); // prettier-ignore
      return many++;
    },
    face(...corners) {
      for (let i = 2; i < corners.length; i++) index.push(corners[0], corners[i - 1], corners[i]);
    },
    // what `make` builds stands there, turned round y, then tipped round x, then rolled round z
    at([x, y, z], { turn = 0, nod = 0, roll = 0, size = 1 } = {}, make) {
      const was = m,
        [k, l, d] = typeof size === 'number' ? [size, size, size] : size,
        c = cos(turn),
        e = sin(turn),
        f = cos(nod),
        g = sin(nod),
        h = cos(roll),
        i = sin(roll);
      const own = [
        [(c * h + e * g * i) * k, f * i * k, (-e * h + c * g * i) * k],
        [(-c * i + e * g * h) * l, f * h * l, (e * i + c * g * h) * l],
        [e * f * d, -g * d, c * f * d],
      ];
      const go = ([p, q, r], o) => [0, 1, 2].map((j) => was[j] * p + was[3 + j] * q + was[6 + j] * r + (o ? was[9 + j] : 0)); // prettier-ignore
      m = [...go(own[0]), ...go(own[1]), ...go(own[2]), ...go([x, y, z], true)];
      make(s);
      m = was;
      return s;
    },
    grid(rows, columns, at) {
      const from = many;
      for (let i = 0; i <= rows; i++) for (let j = 0; j <= columns; j++) at(i / rows, j / columns, i, j);
      for (let i = 0; i < rows; i++)
        for (let j = 0; j < columns; j++) {
          const a = from + i * (columns + 1) + j,
            b = a + columns + 1;
          index.push(a, b, a + 1, a + 1, b, b + 1);
        }
    },
    // middle, half of its size each way. square: 1 an egg, 0.5 nearly a box. `paint(p, n)` may give another colour
    egg([x, y, z], [a, b, c], of, { square = 1, fine = 8, paint, thin = 0 } = {}) {
      const bend = (v, e) => Math.sign(v) * abs(v) ** e,
        k = 2 - square;
      s.grid(fine, fine * 2, (i, j) => {
        const v = (i - 0.5) * PI,
          u = j * TAU,
          p = [bend(cos(v), square) * bend(sin(u), square), bend(sin(v), square), bend(cos(v), square) * bend(cos(u), square)], // prettier-ignore
          n = [(bend(cos(v), k) * bend(sin(u), k)) / a, bend(sin(v), k) / b, (bend(cos(v), k) * bend(cos(u), k)) / c];
        s.put([x + p[0] * a, y + p[1] * b, z + p[2] * c], n, paint?.(p) ?? of, thin);
      });
    },
    // along a line of places. thick: a number, or thick(0 to 1). flat: how high it is for its width
    pipe(line, thick, of, { round = 7, ends = true, flat = 1, paint } = {}) {
      const wide = typeof thick === 'number' ? () => thick : thick,
        n = line.length - 1,
        rows = [];
      let side = [1, 0, 0];
      for (let i = 0; i <= n; i++) {
        const a = line[max(0, i - 1)],
          b = line[min(n, i + 1)],
          d = a.map((v, j) => b[j] - v),
          l = hypot(...d) || 1,
          t = d.map((v) => v / l);
        let e = side.map((v, j) => v - t[j] * (side[0] * t[0] + side[1] * t[1] + side[2] * t[2]));
        if (hypot(...e) < 0.1) e = abs(t[1]) < 0.9 ? [t[2], 0, -t[0]] : [0, t[2], -t[1]];
        const el = hypot(...e);
        side = e.map((v) => v / el);
        const up = [t[1] * side[2] - t[2] * side[1], t[2] * side[0] - t[0] * side[2], t[0] * side[1] - t[1] * side[0]], // prettier-ignore
          r = wide(i / n);
        if (!i && ends) rows.push([line[0], side, up, 1e-4, t.map((v) => -v), 0]);
        rows.push([line[i], side, up, r, [0, 0, 0], 1]);
        if (i === n && ends) rows.push([line[n], side, up, 1e-4, t, 0]);
      }
      s.grid(rows.length - 1, round, (i, j, row) => {
        const [at, e, u, r, more, k] = rows[row],
          a = j * TAU;
        s.put(
          at.map((v, q) => v + (e[q] * cos(a) + u[q] * sin(a) * flat) * r),
          e.map((v, q) => (v * cos(a) + u[q] * sin(a)) * k + more[q]),
          paint?.(i) ?? of,
        );
      });
    },
    // turned on a lathe: [how far out, how high] from the bottom up
    lathe(line, of, { round = 14, hard = true, paint } = {}) {
      for (let i = 0; i < line.length - 1; i++) {
        const [a, b] = [line[i], line[i + 1]],
          l = hypot(b[0] - a[0], b[1] - a[1]) || 1,
          own = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
        const slope = (q) => {
          const e = line[max(0, q - 1)],
            f = line[min(line.length - 1, q + 1)],
            w = hypot(f[0] - e[0], f[1] - e[1]) || 1;
          return [(f[1] - e[1]) / w, -(f[0] - e[0]) / w];
        };
        s.grid(1, round, (k, j) => {
          const e = k ? b : a,
            n = hard ? own : slope(i + k),
            g = j * TAU;
          s.put([e[0] * sin(g), e[1], e[0] * cos(g)], [n[0] * sin(g), n[1], n[0] * cos(g)], paint?.(i) ?? of);
        });
      }
    },
    box([x0, y0, z0], [x1, y1, z1], of) {
      const c = [[x0, x1], [y0, y1], [z0, z1]]; // prettier-ignore
      for (let i = 0; i < 3; i++)
        for (const e of [0, 1]) {
          const a = (i + 1) % 3,
            b = (i + 2) % 3,
            n = [0, 0, 0];
          n[i] = e ? 1 : -1;
          const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([g, h]) => {
            const p = [0, 0, 0];
            p[i] = c[i][e];
            p[a] = c[a][g];
            p[b] = c[b][h];
            return s.put(p, n, of);
          }); // prettier-ignore
          s.face(...q);
        }
    },
    // the points as bytes, ready for the card
    mesh() {
      const out = new ArrayBuffer(many * STRIDE),
        f = new Float32Array(out),
        b = new Int8Array(out),
        u = new Uint8Array(out);
      for (let i = 0; i < many; i++) {
        const k = i * 15,
          o = i * STRIDE;
        for (let j = 0; j < 3; j++) {
          f[o / 4 + j] = data[k + j];
          b[o + 12 + j] = data[k + 3 + j] * 127;
        }
        b[o + 15] = data[k + 6] * 127;
        for (let j = 0; j < 4; j++) {
          u[o + 16 + j] = data[k + 7 + j];
          f[o / 4 + 5 + j] = data[k + 11 + j];
        }
      }
      return { data: out, index: many > 65535 ? new Uint32Array(index) : new Uint16Array(index) };
    },
  };
  return s;
}

/* ---- where a piece is: three rows of four ---- */
// turned round y, tipped round x, rolled round z, in that order from the outside in
export function place(x, y, z, { turn = 0, nod = 0, roll = 0, size = 1 } = {}) {
  const [k, l, d] = typeof size === 'number' ? [size, size, size] : size,
    c = cos(turn),
    e = sin(turn),
    f = cos(nod),
    g = sin(nod),
    h = cos(roll),
    i = sin(roll);
  return [(c * h + e * g * i) * k, (-c * i + e * g * h) * l, e * f * d, x, f * i * k, f * h * l, -g * d, y, (-e * h + c * g * i) * k, (e * i + c * g * h) * l, c * f * d, z]; // prettier-ignore
}
// a piece on a piece
export function on(a, b) {
  const o = new Array(12);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 4; j++)
      o[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0);
  return o;
}
export const spot = (a, [x, y, z]) => [0, 1, 2].map((i) => a[i * 4] * x + a[i * 4 + 1] * y + a[i * 4 + 2] * z + a[i * 4 + 3]); // prettier-ignore
export const between = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
