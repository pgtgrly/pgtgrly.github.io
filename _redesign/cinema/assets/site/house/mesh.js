/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Shapes out of corners. Everything solid here is made with these: turned like a table leg, bent like a curtain, cut like a
// board. What a thing is made of goes with each corner, so one drawing can hold gold, velvet and wood.
//
//   const b = shapes();
//   b.at([x, y, z], () => b.ball(0, 0, 0, 1, GOLD));
//   b.done()      { at: bytes, order: numbers }, ready for the card
//
// A stuff is { c: colour, gloss, metal, soft, glow, tile, bump, cut, part, role }. solid.js says what they do.
import { HERE, TAU, along, cross, move, sub, through, times, unit } from './sums.js';

export const SIZE = 40; // bytes for a corner
const byte = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
const sbyte = (v) => Math.max(-127, Math.min(127, Math.round(v * 127)));

export function shapes() {
  let room = 4096,
    data = new ArrayBuffer(room * SIZE),
    f = new Float32Array(data),
    u = new Uint8Array(data),
    i8 = new Int8Array(data),
    n = 0,
    m = HERE,
    dim = 1;
  const order = [];
  function grow() {
    room *= 2;
    const more = new ArrayBuffer(room * SIZE);
    new Uint8Array(more).set(u);
    data = more;
    f = new Float32Array(data);
    u = new Uint8Array(data);
    i8 = new Int8Array(data);
  }
  // one corner: where, which way it looks, where on its tile, and how much light gets there (from 0 to 1)
  function corner(p, q, s, t, o, open = 1) {
    if (n === room) grow();
    const a = n * SIZE,
      w = a / 4,
      P = through(m, p);
    let x = m[0] * q[0] + m[1] * q[1] + m[2] * q[2],
      y = m[4] * q[0] + m[5] * q[1] + m[6] * q[2],
      z = m[8] * q[0] + m[9] * q[1] + m[10] * q[2];
    const l = Math.hypot(x, y, z) || 1;
    f[w] = P[0];
    f[w + 1] = P[1];
    f[w + 2] = P[2];
    i8[a + 12] = sbyte(x / l);
    i8[a + 13] = sbyte(y / l);
    i8[a + 14] = sbyte(z / l);
    i8[a + 15] = sbyte((o.bump ?? 0) * 0.5);
    u[a + 16] = byte(o.c[0]);
    u[a + 17] = byte(o.c[1]);
    u[a + 18] = byte(o.c[2]);
    u[a + 19] = byte(open * dim);
    u[a + 20] = byte(o.gloss ?? 0.3);
    u[a + 21] = byte(o.metal ?? 0);
    u[a + 22] = byte(o.soft ?? 0);
    u[a + 23] = byte(o.glow ?? 0);
    f[w + 6] = s;
    f[w + 7] = t;
    u[a + 32] = o.tile ?? 0;
    u[a + 33] = byte(o.cut ?? 0);
    u[a + 34] = o.part ?? 0;
    u[a + 35] = o.role ?? 0;
    f[w + 9] = o.more ?? 0;
    return n++;
  }
  // three corners that look the same way
  const face = (a, b, c) => order.push(a, b, c);

  // a skin over f(s, t), both from 0 to 1. Which way it looks comes from the shape itself
  function skin(nu, nv, at, o, { flip = false, open, us = 1, vs = 1 } = {}) {
    const from = n,
      e = 1e-3;
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const s = i / nu,
          t = j / nv,
          p = at(s, t);
        const s0 = Math.max(0, s - e),
          s1 = Math.min(1, s + e),
          t0 = Math.max(0, t - e),
          t1 = Math.min(1, t + e);
        let q = cross(sub(at(s1, t), at(s0, t)), sub(at(s, t1), at(s, t0)));
        if (Math.hypot(...q) < 1e-12) {
          const s2 = s < 0.5 ? s + 0.02 : s - 0.02,
            t2 = t < 0.5 ? t + 0.02 : t - 0.02;
          q = cross(
            sub(at(Math.min(1, s2 + e), t2), at(Math.max(0, s2 - e), t2)),
            sub(at(s2, Math.min(1, t2 + e)), at(s2, Math.max(0, t2 - e))),
          );
        }
        if (flip) q = [-q[0], -q[1], -q[2]];
        corner(p, q, s * us, t * vs, typeof o === 'function' ? o(s, t) : o, open ? open(s, t) : 1);
      }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = from + j * (nu + 1) + i,
          b = a + nu + 1;
        if (flip) order.push(a, b, a + 1, a + 1, b, b + 1);
        else order.push(a, a + 1, b, a + 1, b + 1, b);
      }
  }
  // turned round the y axis. The line is a list of [r, y]; a corner in it stays sharp where it bends by more than `sharp`
  function lathe(line, seg, o, { from = 0, to = TAU, sharp = 0.6, us = 1, vs = 1, squash = 1 } = {}) {
    const runs = [];
    let run = [line[0]];
    for (let i = 1; i < line.length; i++) {
      run.push(line[i]);
      if (i === line.length - 1) break;
      const a = Math.atan2(line[i][1] - line[i - 1][1], line[i][0] - line[i - 1][0]),
        b = Math.atan2(line[i + 1][1] - line[i][1], line[i + 1][0] - line[i][0]);
      let d = Math.abs(a - b);
      if (d > Math.PI) d = TAU - d;
      if (d > sharp) {
        runs.push(run);
        run = [line[i]];
      }
    }
    runs.push(run);
    let len = 0;
    for (const r of runs) {
      const start = n;
      r.forEach(([x, y], j) => {
        const a = r[Math.max(0, j - 1)],
          b = r[Math.min(r.length - 1, j + 1)],
          dx = b[0] - a[0],
          dy = b[1] - a[1];
        if (j) len += Math.hypot(x - r[j - 1][0], y - r[j - 1][1]);
        const stuff = typeof o === 'function' ? o(x, y) : o;
        for (let i = 0; i <= seg; i++) {
          const w = from + ((to - from) * i) / seg,
            c = Math.cos(w),
            s = Math.sin(w);
          corner(
            [x * c, y, x * s * squash],
            [dy * c, -dx, (dy * s) / squash],
            (i / seg) * us,
            len * vs,
            stuff,
          );
        }
      });
      for (let j = 0; j < r.length - 1; j++)
        for (let i = 0; i < seg; i++) {
          const a = start + j * (seg + 1) + i,
            b = a + seg + 1;
          order.push(a, b, a + 1, a + 1, b, b + 1);
        }
    }
  }
  const own = {
    corner,
    face,
    skin,
    lathe,
    get count() {
      return order.length;
    },
    get matrix() {
      return m;
    },
    // draw with everything moved there; `shade` is how much light gets to it
    at(place, draw, shade = 1) {
      const was = m,
        old = dim;
      m = times(m, place.length === 3 ? move(...place) : place);
      dim *= shade;
      draw();
      m = was;
      dim = old;
    },
    ball(x, y, z, r, o, { ry = r, rz = r, seg = 12, rows = 8, low = 0, high = 1 } = {}) {
      const from = n;
      for (let j = 0; j <= rows; j++) {
        const a = Math.PI * (low + ((high - low) * j) / rows),
          sy = -Math.cos(a),
          sr = Math.sin(a);
        for (let i = 0; i <= seg; i++) {
          const w = (i / seg) * TAU,
            c = Math.cos(w) * sr,
            s = Math.sin(w) * sr;
          corner([x + c * r, y + sy * ry, z + s * rz], [c / r, sy / ry, s / rz], i / seg, j / rows, o);
        }
      }
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < seg; i++) {
          const a = from + j * (seg + 1) + i,
            b = a + seg + 1;
          order.push(a, b, a + 1, a + 1, b, b + 1);
        }
    },
    // a box with its edges taken off by `e`
    box(x, y, z, w, h, d, o, e = Math.min(w, h, d) * 0.12) {
      const X = w / 2,
        Y = h / 2,
        Z = d / 2;
      const quad = (c, a, b, q, us, vs) => {
        const k = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([s, t]) =>
          corner(
            [x + c[0] + a[0] * s + b[0] * t, y + c[1] + a[1] * s + b[1] * t, z + c[2] + a[2] * s + b[2] * t],
            q,
            (0.5 + s / 2) * us * (o.us ?? 1),
            (0.5 + t / 2) * vs * (o.vs ?? 1),
            o,
          ),
        );
        order.push(k[0], k[1], k[2], k[0], k[2], k[3]);
      };
      const a = X - e,
        b = Y - e,
        c = Z - e;
      quad([0, 0, Z], [a, 0, 0], [0, b, 0], [0, 0, 1], w, h);
      quad([0, 0, -Z], [-a, 0, 0], [0, b, 0], [0, 0, -1], w, h);
      quad([X, 0, 0], [0, 0, -c], [0, b, 0], [1, 0, 0], d, h);
      quad([-X, 0, 0], [0, 0, c], [0, b, 0], [-1, 0, 0], d, h);
      quad([0, Y, 0], [a, 0, 0], [0, 0, -c], [0, 1, 0], w, d);
      quad([0, -Y, 0], [a, 0, 0], [0, 0, c], [0, -1, 0], w, d);
      if (e <= 0) return;
      const r = Math.SQRT1_2,
        k = e / 2;
      for (const s of [-1, 1])
        for (const t of [-1, 1]) {
          const q = (v, l) => (s * t > 0 ? v : v.map((g) => -g)).map((g) => g * l);
          quad([s * (X - k), t * (Y - k), 0], q([0, 0, -1], c), [-s * k, t * k, 0], [s * r, t * r, 0], d, e);
          quad([s * (X - k), 0, t * (Z - k)], q([0, 1, 0], b), [-s * k, 0, t * k], [s * r, 0, t * r], h, e);
          quad([0, s * (Y - k), t * (Z - k)], q([-1, 0, 0], a), [0, -s * k, t * k], [0, s * r, t * r], w, e);
          for (const v of [-1, 1]) {
            const p = [
                [s * X, t * b, v * c],
                [s * a, t * Y, v * c],
                [s * a, t * b, v * Z],
              ],
              g = unit([s, t, v]);
            const [i, j, l] = p.map((w_) => corner([x + w_[0], y + w_[1], z + w_[2]], g, 0, 0, o));
            if (s * t * v > 0) order.push(i, j, l);
            else order.push(i, l, j);
          }
        }
    },
    // from a to b, as thick as r (and r2 at the end)
    rod(a, b, r, o, { r2 = r, seg = 8, caps = true } = {}) {
      const g = along(a, b),
        l = Math.hypot(...sub(b, a));
      own.at(g, () => {
        const start = n;
        for (let j = 0; j < 2; j++)
          for (let i = 0; i <= seg; i++) {
            const w = (i / seg) * TAU,
              c = Math.cos(w),
              s = Math.sin(w),
              R = j ? r2 : r;
            corner([c * R, j, s * R], [c, (r - r2) / l, s], i / seg, j * l, o);
          }
        for (let i = 0; i < seg; i++) {
          const p = start + i,
            q = p + seg + 1;
          order.push(p, q, p + 1, p + 1, q, q + 1);
        }
        if (caps)
          for (const [y, R, d] of [
            [0, r, -1],
            [1, r2, 1],
          ]) {
            const mid = corner([0, y, 0], [0, d, 0], 0.5, 0.5, o);
            let last = 0;
            for (let i = 0; i <= seg; i++) {
              const w = (i / seg) * TAU,
                k = corner([Math.cos(w) * R, y, Math.sin(w) * R], [0, d, 0], 0.5, 0.5, o);
              if (i) order.push(...(d > 0 ? [mid, k, last] : [mid, last, k]));
              last = k;
            }
          }
      });
    },
    // a hose through these points
    tube(points, r, o, { seg = 7, us = 1, vs = 1 } = {}) {
      const start = n;
      let x = null,
        len = 0;
      points.forEach((p, j) => {
        const y = unit(sub(points[Math.min(points.length - 1, j + 1)], points[Math.max(0, j - 1)]));
        x = unit(cross(cross(y, x ?? (Math.abs(y[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), y));
        if (j) len += Math.hypot(...sub(p, points[j - 1]));
        const z = cross(x, y),
          R = typeof r === 'function' ? r(j / (points.length - 1)) : r;
        for (let i = 0; i <= seg; i++) {
          const w = (i / seg) * TAU,
            c = Math.cos(w),
            s = Math.sin(w),
            q = [x[0] * c + z[0] * s, x[1] * c + z[1] * s, x[2] * c + z[2] * s];
          corner([p[0] + q[0] * R, p[1] + q[1] * R, p[2] + q[2] * R], q, (i / seg) * us, len * vs, o);
        }
      });
      for (let j = 0; j < points.length - 1; j++)
        for (let i = 0; i < seg; i++) {
          const a = start + j * (seg + 1) + i,
            b = a + seg + 1;
          order.push(a, a + 1, b, a + 1, b + 1, b);
        }
    },
    // a flat piece between four corners: left low, right low, right high, left high. [s0, t0, s1, t1] is its part of the tile
    card(p, o, [s0, t0, s1, t1] = [0, 0, 1, 1]) {
      const q = cross(sub(p[1], p[0]), sub(p[3], p[0])),
        k = [
          corner(p[0], q, s0, t0, o),
          corner(p[1], q, s1, t0, o),
          corner(p[2], q, s1, t1, o),
          corner(p[3], q, s0, t1, o),
        ];
      order.push(k[0], k[1], k[2], k[0], k[2], k[3]);
    },
    // a flat shape that sticks out: `line` goes round it to the left, d deep, its front at z = 0
    board(line, d, o, side = o) {
      const N = line.length,
        xs = line.map((p) => p[0]),
        ys = line.map((p) => p[1]),
        [x0, y0] = [Math.min(...xs), Math.min(...ys)],
        [w, h] = [Math.max(...xs) - x0 || 1, Math.max(...ys) - y0 || 1];
      for (const [z, s] of [
        [0, 1],
        [-d, -1],
      ]) {
        const ids = line.map(([x, y]) =>
          corner([x, y, z], [0, 0, s], (x - x0) / w, (y - y0) / h, s > 0 ? o : side),
        );
        for (const [a, b, c] of cutUp(line)) order.push(ids[a], ids[s > 0 ? b : c], ids[s > 0 ? c : b]);
      }
      for (let i = 0; i < N; i++) {
        const a = line[i],
          b = line[(i + 1) % N],
          q = [b[1] - a[1], a[0] - b[0], 0],
          k = [
            corner([...a, -d], q, 0, 0, side),
            corner([...b, -d], q, 1, 0, side),
            corner([...b, 0], q, 1, 1, side),
            corner([...a, 0], q, 0, 1, side),
          ];
        order.push(k[0], k[1], k[2], k[0], k[2], k[3]);
      }
    },
    done: () => ({ at: data.slice(0, n * SIZE), order: Uint32Array.from(order), corners: n }),
  };
  return own;
}

// Cuts a shape without holes into triangles, ear by ear
function cutUp(line) {
  const ids = line.map((_, i) => i),
    out = [];
  const area = (a, b, c) =>
    (line[b][0] - line[a][0]) * (line[c][1] - line[a][1]) -
    (line[b][1] - line[a][1]) * (line[c][0] - line[a][0]);
  let guard = line.length * line.length;
  while (ids.length > 3 && guard--) {
    let cut = false;
    for (let i = 0; i < ids.length; i++) {
      const a = ids[(i + ids.length - 1) % ids.length],
        b = ids[i],
        c = ids[(i + 1) % ids.length];
      if (area(a, b, c) <= 1e-9) continue;
      if (
        ids.some(
          (p) => p !== a && p !== b && p !== c && area(a, b, p) > 0 && area(b, c, p) > 0 && area(c, a, p) > 0,
        )
      )
        continue;
      out.push([a, b, c]);
      ids.splice(i, 1);
      cut = true;
      break;
    }
    if (!cut) ids.splice(0, 1);
  }
  if (ids.length === 3) out.push([ids[0], ids[1], ids[2]]);
  return out;
}
