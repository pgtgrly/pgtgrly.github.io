/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Solid forms, and where they stand. A form is a list of corners (p), the way each one faces (n), its place on the skin (t)
// and its triangles (f). Nearly all of them are one bent sheet: grid() lays it out, and finds out by itself which way it faces.
//
//   const g = gather();
//   g.put(ball(1), at(0, 2, 0), { dye: [1, 0.4, 0.1], gloss: 0.8 });      several forms in one draw
//   const { data, index } = g.done();                                      bytes for the card
//
// A place is three rows of four numbers. on(a, b, c) puts c on b, and that on a.
import { sin, cos, PI, TAU, hypot, max, min } from './paintbox.js';

// what a thing is made of. The numbers are read by stuff.js
export const PAINT = 0, // lacquer: a colour under a clear skin
  METAL = 1,
  SHELL = 2, // no colour of its own: it depends on the angle. `hue` says where in the row of colours it begins
  LIGHT = 3, // shines by itself
  WOOD = 4,
  VELVET = 5,
  PAPER = 6,
  PRINT = 7, // its colour stands on the sheet of pictures, at the corner's place on the skin
  DUST = 9, // wing dust: `dust` says where some lies, and from which layer
  GEM = 8; // amber, dew: what is behind it is seen in it, upside down
export const BYTES = 32;

/* ---- places ---- */
export const at = (x, y, z, k = 1) => [k, 0, 0, x, 0, k, 0, y, 0, 0, k, z];
export const scaled = (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0];
export const tilt = (a) => [1, 0, 0, 0, 0, cos(a), -sin(a), 0, 0, sin(a), cos(a), 0];
export const turn = (a) => [cos(a), 0, sin(a), 0, 0, 1, 0, 0, -sin(a), 0, cos(a), 0];
export const roll = (a) => [cos(a), -sin(a), 0, 0, sin(a), cos(a), 0, 0, 0, 0, 1, 0];
function join(a, b) {
  const o = new Array(12);
  for (let r = 0; r < 12; r += 4)
    for (let c = 0; c < 4; c++)
      o[r + c] = a[r] * b[c] + a[r + 1] * b[4 + c] + a[r + 2] * b[8 + c] + (c === 3 ? a[r + 3] : 0);
  return o;
}
export const on = (...all) => all.reduce(join);
export const moved = (m, [x, y, z]) => [
  m[0] * x + m[1] * y + m[2] * z + m[3],
  m[4] * x + m[5] * y + m[6] * z + m[7],
  m[8] * x + m[9] * y + m[10] * z + m[11],
];
export const turned = (m, [x, y, z]) => [
  m[0] * x + m[1] * y + m[2] * z,
  m[4] * x + m[5] * y + m[6] * z,
  m[8] * x + m[9] * y + m[10] * z,
];
export const unit = (v) => {
  const n = hypot(...v) || 1;
  return v.map((q) => q / n);
};
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const minus = (a, b) => a.map((v, i) => v - b[i]);
export const between = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
// stands at `from`, and its own y reaches to `to`
export function towards(from, to, thick = 1, side = [0, 0, 1]) {
  const way = minus(to, from),
    long = hypot(...way) || 1e-6,
    y = way.map((v) => v / long);
  if (Math.abs(dot(y, side)) > 0.96) side = [1, 0, 0];
  const x = unit(cross(y, side)),
    z = cross(x, y);
  return [0, 1, 2].flatMap((i) => [x[i] * thick, y[i] * long, z[i] * thick, from[i]]);
}
// the same place, seen from there: only for places without a stretch
export const back = (m) => {
  const k = 1 / (m[0] ** 2 + m[4] ** 2 + m[8] ** 2),
    r = [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]].map((v) => v * k),
    d = [m[3], m[7], m[11]];
  return [0, 3, 6].flatMap((i) => [
    r[i],
    r[i + 1],
    r[i + 2],
    -(r[i] * d[0] + r[i + 1] * d[1] + r[i + 2] * d[2]),
  ]);
};

/* ---- forms ---- */
// A sheet of nu by nv squares. where(u, v) gives the corner, u and v from 0 to 1. `round`: its left and right edge meet.
// `flip: 'out'` finds out by itself which side is the outer one
// Every form is only a promise until somebody gathers it: there are many, and they must not all be made at once
export const grid =
  (...how) =>
  () =>
    weave(...how);
function weave(nu, nv, where, { round = false, flip = false, skin = (u, v) => [u, v] } = {}) {
  const w = nu + 1,
    many = w * (nv + 1),
    p = new Float32Array(many * 3),
    n = new Float32Array(many * 3),
    t = new Float32Array(many * 2),
    f = new Uint32Array(nu * nv * 6);
  for (let j = 0, i = 0; j <= nv; j++)
    for (let k = 0; k <= nu; k++, i++) {
      p.set(where(k / nu, j / nv), i * 3);
      t.set(skin(k / nu, j / nv), i * 2);
    }
  // plain numbers here and below: every form comes through this, and lists made on the way would cost more than the rest
  for (let j = 0; j <= nv; j++)
    for (let k = 0; k <= nu; k++) {
      const l = round && k === 0 ? nu - 1 : max(0, k - 1),
        r = round && k === nu ? 1 : min(nu, k + 1);
      let from = (j * w + l) * 3,
        to = (j * w + r) * 3,
        ax = p[to] - p[from],
        ay = p[to + 1] - p[from + 1],
        az = p[to + 2] - p[from + 2];
      // at a pole all corners of the row lie on each other: the row beside it knows
      if (ax * ax + ay * ay + az * az < 1e-10) {
        const row = (j + (j < nv / 2 ? 1 : -1)) * w;
        from = (row + l) * 3;
        to = (row + r) * 3;
        ax = p[to] - p[from];
        ay = p[to + 1] - p[from + 1];
        az = p[to + 2] - p[from + 2];
      }
      from = (max(0, j - 1) * w + k) * 3;
      to = (min(nv, j + 1) * w + k) * 3;
      const bx = p[to] - p[from],
        by = p[to + 1] - p[from + 1],
        bz = p[to + 2] - p[from + 2],
        x = ay * bz - az * by,
        y = az * bx - ax * bz,
        z = ax * by - ay * bx,
        m = 1 / (Math.sqrt(x * x + y * y + z * z) || 1),
        q = (j * w + k) * 3;
      n[q] = x * m;
      n[q + 1] = y * m;
      n[q + 2] = z * m;
    }
  if (flip === 'out') {
    const mid = [0, 0, 0];
    for (let q = 0; q < p.length; q++) mid[q % 3] += p[q] / many;
    let sum = 0;
    for (let q = 0; q < p.length; q++) sum += n[q] * (p[q] - mid[q % 3]);
    flip = sum < 0;
  }
  let i = 0;
  for (let j = 0; j < nv; j++)
    for (let k = 0; k < nu; k++) {
      const q = j * w + k;
      f.set(
        flip ? [q, q + w, q + 1, q + 1, q + w, q + w + 1] : [q, q + 1, q + w, q + 1, q + w + 1, q + w],
        i,
      );
      i += 6;
    }
  if (flip) for (let q = 0; q < n.length; q++) n[q] = -n[q];
  return { p, n, t, f };
}
// turned round y: an outline of [r, y] from the top down
export function lathe(line, around = 20, { flat = 1 } = {}) {
  const last = line.length - 1;
  return grid(
    around,
    last,
    (u, v) => {
      const [r, y] = line[Math.round(v * last)];
      return [r * sin(u * TAU), y, r * cos(u * TAU) * flat];
    },
    { round: true, flip: true },
  );
}
export const ball = (r = 1, around = 18, high = 12, bend = (x, y, z) => [x, y, z]) =>
  grid(
    around,
    high,
    (u, v) => bend(r * sin(v * PI) * sin(u * TAU), r * cos(v * PI), r * sin(v * PI) * cos(u * TAU)),
    { round: true, flip: true },
  );
// A body along z, from z0 to z1. For v from 0 to 1: how wide it is to each side, how high, how deep. `edge`: 1 is an ellipse, less
// is a fuller form
export const pod = (nu, nv, z0, z1, wide, high, deep, { edge = 0.9, skin } = {}) =>
  grid(
    nu,
    nv,
    (u, v) => {
      const a = u * TAU,
        s = sin(a),
        c = cos(a),
        b = 0.5 - 0.5 * cos(v * PI);
      return [
        wide(b) * Math.sign(s) * Math.abs(s) ** edge,
        (c > 0 ? high(b) : deep(b)) * Math.sign(c) * Math.abs(c) ** edge,
        z0 + (z1 - z0) * b,
      ];
    },
    { round: true, flip: 'out', skin },
  );
// from (0, 0, 0) to (0, h, 0), with round ends. thick(v) may change on the way
export const pill = (r, h, around = 12, top = r) =>
  lathe(
    [0, 0.2, 0.4, 0.6, 0.8, 1]
      .map((a) => [top * sin((a * PI) / 2), h + top * cos((a * PI) / 2)])
      .concat([0, 0.2, 0.4, 0.6, 0.8, 1].map((a) => [r * cos((a * PI) / 2), -r * sin((a * PI) / 2)])),
    around,
  );
export const peg = (r, h, around = 16, edge = min(r, h) * 0.18, top = r) =>
  lathe(
    [
      [0, h],
      [(top - edge) * 0.98, h],
      [top - edge * 0.3, h - edge * 0.3],
      [top, h - edge],
      [r, edge],
      [r - edge * 0.3, edge * 0.3],
      [(r - edge) * 0.98, 0],
      [0, 0],
    ],
    around,
  );
// a rod along a way, thick(v) or a number. `flat` squeezes it across `up`
export function tube(way, thick, around = 8, { flat = 1, up = [0, 1, 0], closed = false } = {}) {
  const m = way.length,
    r = typeof thick === 'function' ? thick : () => thick,
    frames = [];
  let side = null;
  for (let i = 0; i < m; i++) {
    const a = way[closed ? (i - 1 + m) % m : max(0, i - 1)],
      b = way[closed ? (i + 1) % m : min(m - 1, i + 1)],
      go = unit(minus(b, a));
    side ??= unit(cross(go, Math.abs(dot(go, up)) > 0.95 ? [1, 0, 0] : up));
    const over = unit(cross(side, go));
    side = unit(cross(go, over));
    frames.push([way[i], side, over]);
  }
  if (closed) frames.push(frames[0]);
  const last = frames.length - 1;
  return grid(
    around,
    last,
    (u, v) => {
      const [q, x, y] = frames[Math.round(v * last)],
        R = r(v),
        a = cos(u * TAU) * R,
        b = sin(u * TAU) * R * flat;
      return [q[0] + x[0] * a + y[0] * b, q[1] + x[1] * a + y[1] * b, q[2] + x[2] * a + y[2] * b];
    },
    { round: true, flip: true },
  );
}
// a block with broken edges, its middle at 0
export function box(w, h, l, edge = 0.06) {
  const e = min(edge, w / 2, h / 2, l / 2),
    half = [w / 2, h / 2, l / 2],
    p = [],
    n = [],
    t = [],
    f = [];
  const corner = (q, m, k) => {
    p.push(...q);
    n.push(...m);
    t.push(q[(k + 1) % 3], q[(k + 2) % 3]);
    return p.length / 3 - 1;
  };
  const quad = (a, b, c, d) => f.push(a, b, c, a, c, d);
  const push = (list) => {
    const [a, b, c, d] = list,
      x = (i) => p.slice(i * 3, i * 3 + 3),
      face = cross(minus(x(b), x(a)), minus(x(c), x(a)));
    if (dot(face, n.slice(a * 3, a * 3 + 3)) >= 0) quad(a, b, c, d);
    else quad(a, d, c, b);
  };
  for (let k = 0; k < 3; k++) {
    const u = (k + 1) % 3,
      v = (k + 2) % 3;
    for (const s of [-1, 1]) {
      const m = [0, 0, 0];
      m[k] = s;
      push(
        [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([a, b]) => {
          const q = [0, 0, 0];
          q[k] = s * half[k];
          q[u] = a * (half[u] - e);
          q[v] = b * (half[v] - e);
          return corner(q, m, k);
        }),
      );
    }
    // the long edges, along k
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const one = (end, o) => {
          const q = [0, 0, 0],
            m = [0, 0, 0];
          q[k] = end * (half[k] - e);
          q[u] = a * (half[u] - (o ? e : 0));
          q[v] = b * (half[v] - (o ? 0 : e));
          m[u] = a * (o ? 0.35 : 0.94);
          m[v] = b * (o ? 0.94 : 0.35);
          return corner(q, m, k);
        };
        push([one(-1, 0), one(1, 0), one(1, 1), one(-1, 1)]);
      }
  }
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      for (const c of [-1, 1]) {
        const s = [a, b, c],
          i = [0, 1, 2].map((k) =>
            corner(
              s.map((v, j) => v * (half[j] - (j === k ? 0 : e))),
              s.map((v) => v * 0.577),
              k,
            ),
          );
        f.push(...(a * b * c > 0 ? i : [i[0], i[2], i[1]]));
      }
  return { p, n, t, f };
}
// a flat piece that faces us (z). The skin goes from 0 to 1, or over `skin`: [left, top, right, bottom]
export const sheet = (w = 1, h = 1, skin = [0, 0, 1, 1], nu = 1, nv = 1) =>
  grid(nu, nv, (u, v) => [(u - 0.5) * w, (0.5 - v) * h, 0], {
    flip: true,
    skin: (u, v) => [skin[0] + (skin[2] - skin[0]) * u, skin[1] + (skin[3] - skin[1]) * v],
  });

/* ---- several forms in one draw ---- */
const byte = (v) => max(-127, min(127, Math.round(v * 127)));
const full = (v) => max(0, min(255, Math.round(v * 255)));
export function gather() {
  const parts = [];
  return {
    put(form, m = at(0, 0, 0), look = {}) {
      parts.push([form, m, look]);
      return this;
    },
    // look: dye (0 to 1 each, as it is seen in white light; in a shell its first number moves the hue, 0.5 is none), kind, gloss, hue, more (a number of its own for the kind),
    // shade (0 to 1: light that never gets there, also as f(x, y, z)), tile (how often its pattern comes)
    *done() {
      let corners = 0,
        faces = 0;
      for (const part of parts) {
        if (typeof part[0] === 'function') part[0] = part[0]();
        corners += part[0].p.length / 3;
        faces += part[0].f.length;
        yield;
      }
      const data = new ArrayBuffer(corners * BYTES),
        F = new Float32Array(data),
        B = new Int8Array(data),
        U = new Uint8Array(data),
        index = corners > 65535 ? new Uint32Array(faces) : new Uint16Array(faces);
      let c = 0,
        i = 0;
      for (const [{ p, n, t, f }, m, look] of parts) {
        const { kind = PAINT, dye = kind === SHELL ? [0.5, 0.5, 0.5] : [1, 1, 1], gloss = 0.5, hue = 0, more = 0, shade = 1, tile = [1, 1] } = look; // prettier-ignore
        const flat = [0, 1, 2].map((k) => 1 / (m[k] ** 2 + m[4 + k] ** 2 + m[8 + k] ** 2 || 1));
        const mirrored = dot(cross([m[0], m[4], m[8]], [m[1], m[5], m[9]]), [m[2], m[6], m[10]]) < 0;
        for (let q = 0; q < f.length; q += 3) {
          index[i++] = f[q] + c;
          index[i++] = f[q + (mirrored ? 2 : 1)] + c;
          index[i++] = f[q + (mirrored ? 1 : 2)] + c;
        }
        for (let q = 0; q < p.length; q += 3, c++) {
          const x = p[q],
            y = p[q + 1],
            z = p[q + 2],
            a = (c * BYTES) / 4,
            b = c * BYTES;
          F[a] = m[0] * x + m[1] * y + m[2] * z + m[3];
          F[a + 1] = m[4] * x + m[5] * y + m[6] * z + m[7];
          F[a + 2] = m[8] * x + m[9] * y + m[10] * z + m[11];
          const e = n[q] * flat[0],
            h = n[q + 1] * flat[1],
            i = n[q + 2] * flat[2],
            X = m[0] * e + m[1] * h + m[2] * i,
            Y = m[4] * e + m[5] * h + m[6] * i,
            Z = m[8] * e + m[9] * h + m[10] * i,
            l = 1 / (Math.sqrt(X * X + Y * Y + Z * Z) || 1);
          B[b + 12] = byte(X * l);
          B[b + 13] = byte(Y * l);
          B[b + 14] = byte(Z * l);
          const d = typeof dye === 'function' ? dye(x, y, z) : dye;
          U[b + 16] = full(d[0]);
          U[b + 17] = full(d[1]);
          U[b + 18] = full(d[2]);
          U[b + 19] = full(typeof shade === 'function' ? shade(x, y, z) : shade);
          U[b + 20] = kind;
          U[b + 21] = full(gloss);
          U[b + 22] = full(((hue % 1) + 1) % 1);
          U[b + 23] = full(more);
          F[a + 6] = t[(q / 3) * 2] * tile[0];
          F[a + 7] = t[(q / 3) * 2 + 1] * tile[1];
        }
        yield;
      }
      parts.length = 0;
      return { data, index };
    },
  };
}
