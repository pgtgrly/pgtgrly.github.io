/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Solid things, and the wood they are cut from. A shape is a list of corners, the way each one faces, and triangles. A look
// says what it is made of. Wood runs through a thing and not around it: each corner knows where in its plank it was, so
// grain comes out of a side and goes on over the edge, and the end of a plank shows its rings.
//
//   const g = gather();                         many things in one draw
//   g.put(box(4, 1, 9), at(0, 2, 0), { dye: [0.9, 0.7, 0.4], grain: 1, gloss: 0.4, along: Z });
//
// A look: dye (0 to 1 each, as it is seen in white light), grain (how strongly the years show), flame (maple's shimmer), gloss,
// kind (one of the kinds below), along (which way the tree grew, in the shape's own axes), fine (how narrow its years are), tight (how
// close the waves of its flame),
// shade (0 to 1, light that never gets there, also as f(x, y, z)), from (another place in the plank)
import { sin, cos, PI, TAU, hypot, max, min, random } from './paintbox.js';

export const WOOD = 0,
  METAL = 1,
  LAMP = 2, // shines by itself
  THIN = 3, // light comes through it
  CLOTH = 4,
  SHADE = 6, // a soft shadow, as dark as its corners' `shade`
  GLOW = 7, // light in dusty air, the same
  PRINT = 5; // its colour stands on the sheet of pictures: the corner's place in the plank is the place on the sheet
export const X = [1, 0, 0],
  Y = [0, 1, 0],
  Z = [0, 0, 1];
export const BYTES = 40;
const BREATH = 420; // places of a sheet that are cut without a break

/* ---- places: three rows of four ---- */
export const at = (x, y, z, k = 1) => [k, 0, 0, x, 0, k, 0, y, 0, 0, k, z];
export const scaled = (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0];
export function spin(x = 0, y = 0, z = 0) {
  const [a, b, c, d, e, f] = [cos(x), sin(x), cos(y), sin(y), cos(z), sin(z)];
  return [c * e, -c * f, d, 0, b * d * e + a * f, -b * d * f + a * e, -b * c, 0, -a * d * e + b * f, a * d * f + b * e, a * c, 0]; // prettier-ignore
}
// first the last one, then the one before it
export const on = (...all) => all.reduce(join);
function join(a, b) {
  const o = new Array(12);
  for (let r = 0; r < 12; r += 4)
    for (let c = 0; c < 4; c++)
      o[r + c] = a[r] * b[c] + a[r + 1] * b[4 + c] + a[r + 2] * b[8 + c] + (c === 3 ? a[r + 3] : 0);
  return o;
}
export const moved = (m, [x, y, z]) => [
  m[0] * x + m[1] * y + m[2] * z + m[3],
  m[4] * x + m[5] * y + m[6] * z + m[7],
  m[8] * x + m[9] * y + m[10] * z + m[11],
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
// stands at `from`, its own y points to `to`
export function towards(from, to, k = 1) {
  const y = unit(to.map((v, i) => v - from[i])),
    x = unit(cross(y, Math.abs(y[2]) > 0.9 ? X : Z)),
    z = cross(x, y);
  return [x[0] * k, y[0] * k, z[0] * k, from[0], x[1] * k, y[1] * k, z[1] * k, from[1], x[2] * k, y[2] * k, z[2] * k, from[2]]; // prettier-ignore
}

/* ---- shapes ---- */
const grid = (across, along, f, closed = false) => {
  const p = [],
    n = [],
    faces = [];
  for (let j = 0; j <= along; j++)
    for (let i = 0; i <= across; i++) {
      const [q, m] = f(i / across, j / along);
      p.push(...q);
      n.push(...m);
    }
  for (let j = 0; j < along; j++)
    for (let i = 0; i < across; i++) {
      const a = j * (across + 1) + i,
        b = a + across + 1;
      faces.push(a, a + 1, b, a + 1, b + 1, b);
    }
  return { p, n, f: faces, closed };
};
export { grid };
// turned round y. An outline of [r, y], from top to bottom on the right side. A third number breaks the edge there
export function lathe(outline, around = 24, part = TAU, first = 0) {
  const p = [],
    n = [],
    f = [];
  const runs = [[]];
  for (const q of outline) {
    runs.at(-1).push(q);
    if (q[2]) runs.push([q]);
  }
  for (const run of runs) {
    if (run.length < 2) continue;
    const base = p.length / 3;
    run.forEach(([r, y], i) => {
      const a = run[max(0, i - 1)],
        b = run[min(run.length - 1, i + 1)],
        l = hypot(b[0] - a[0], b[1] - a[1]) || 1,
        nr = (a[1] - b[1]) / l,
        ny = (b[0] - a[0]) / l;
      for (let k = 0; k <= around; k++) {
        const t = first + (k / around) * part;
        p.push(r * sin(t), y, r * cos(t));
        n.push(nr * sin(t), ny, nr * cos(t));
      }
    });
    for (let i = 0; i < run.length - 1; i++)
      for (let k = 0; k < around; k++) {
        const a = base + i * (around + 1) + k,
          b = a + around + 1;
        f.push(a, b, a + 1, a + 1, b, b + 1);
      }
  }
  return { p, n, f };
}
export const ball = (r = 1, around = 18, high = 12, squash = 1) =>
  lathe(
    Array.from({ length: high + 1 }, (_, i) => [r * sin((PI * i) / high), r * squash * cos((PI * i) / high)]),
    around,
  );
export const peg = (r, h, around = 14, round = 0.12, top = r) =>
  lathe(
    [
      [0, h],
      [top * (1 - round), h, 1],
      [top, h - r * round],
      [r, r * round],
      [r * (1 - round), 0, 1],
      [0, 0],
    ],
    around,
  );
// a pill from (0, 0, 0) to (0, h, 0)
export const pill = (r, h, around = 14, top = r) => {
  const line = [];
  for (let i = 0; i <= 5; i++) line.push([top * sin((PI * i) / 10), h + top * cos((PI * i) / 10)]);
  for (let i = 0; i <= 5; i++) line.push([r * cos((PI * i) / 10), -r * sin((PI * i) / 10)]);
  return lathe(line, around);
};
// a block with broken edges, its middle at 0
export function box(w, h, l, edge = 0.06) {
  const e = min(edge, w / 2, h / 2, l / 2),
    p = [],
    n = [],
    f = [];
  const half = [w / 2, h / 2, l / 2];
  // six sides, drawn in by the edge, and strips between them
  const side = (k, s) => {
    const u = (k + 1) % 3,
      v = (k + 2) % 3,
      first = p.length / 3;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const q = [0, 0, 0],
        m = [0, 0, 0];
      q[k] = s * half[k];
      q[u] = a * (half[u] - e);
      q[v] = b * (half[v] - e);
      m[k] = s;
      p.push(...q);
      n.push(...m);
    } // prettier-ignore
    f.push(...(s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map((i) => i + first));
  };
  for (let k = 0; k < 3; k++) (side(k, 1), side(k, -1));
  if (e > 0)
    for (let k = 0; k < 3; k++)
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          const u = (k + 1) % 3,
            v = (k + 2) % 3,
            first = p.length / 3;
          for (const t of [-1, 1])
            for (const o of [0, 1]) {
              const q = [0, 0, 0],
                m = [0, 0, 0];
              q[k] = t * (half[k] - e);
              q[u] = a * (half[u] - (o ? e : 0));
              q[v] = b * (half[v] - (o ? 0 : e));
              m[u] = o ? 0 : a;
              m[v] = o ? b : 0;
              p.push(...q);
              n.push(...m);
            }
          f.push(...(a * b > 0 ? [0, 1, 2, 1, 3, 2] : [0, 2, 1, 1, 2, 3]).map((i) => i + first));
        }
  // and the eight corners
  if (e > 0)
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        for (const c of [-1, 1]) {
          const s = [a, b, c],
            first = p.length / 3;
          for (let k = 0; k < 3; k++) {
            p.push(...s.map((v, i) => v * (half[i] - (i === k ? 0 : e))));
            n.push(...s.map((v, i) => (i === k ? v : 0)));
          }
          f.push(...(a * b * c > 0 ? [0, 1, 2] : [0, 2, 1]).map((i) => i + first));
        }
  return { p, n, f };
}
// a rod along a way, as thick as `r` or r(t) says. `flat` squeezes it
export function tube(path, r, around = 10, { closed = false, flat = 1, up = Y } = {}) {
  const m = path.length,
    p = [],
    n = [],
    f = [],
    thick = typeof r === 'function' ? r : () => r;
  let side = null;
  const end = closed ? m : m - 1;
  for (let i = 0; i <= end; i++) {
    const q = path[i % m],
      a = path[closed ? (i - 1 + m) % m : max(0, i - 1)],
      b = path[closed ? (i + 1) % m : min(m - 1, i + 1)],
      t = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    side ??= unit(cross(t, Math.abs(t[0] * up[0] + t[1] * up[1] + t[2] * up[2]) > 0.95 ? X : up));
    const over = unit(cross(side, t));
    side = unit(cross(t, over));
    const R = thick(i / end);
    for (let k = 0; k <= around; k++) {
      const c = cos((k / around) * TAU),
        s = sin((k / around) * TAU);
      for (let j = 0; j < 3; j++) p.push(q[j] + (side[j] * c + over[j] * s * flat) * R);
      n.push(...unit([0, 1, 2].map((j) => side[j] * c * flat + over[j] * s)));
    }
  }
  for (let i = 0; i < end; i++)
    for (let k = 0; k < around; k++) {
      const a = i * (around + 1) + k,
        b = a + around + 1;
      f.push(a, b, a + 1, a + 1, b, b + 1);
    }
  return { p, n, f };
}
// a flat square that faces us, w wide and h high, or lies on its back
export const card = (w = 1, h = 1, lies = false, n = 1) =>
  grid(n, n, (i, j) =>
    lies ? [[(i - 0.5) * w, 0, (0.5 - j) * h], Y] : [[(i - 0.5) * w, (j - 0.5) * h, 0], Z],
  );

// What lies inside a line on a flat sheet: far(x, z) is below 0 inside. The sheet can be arched: high(x, z). Cut out of a
// grid, exactly along the line, with a wall down from the edge. Where the walls run is given back as `rim`
export function cutout(what) {
  const steps = cutting(what);
  for (;;) {
    const { done, value } = steps.next();
    if (done) return value;
  }
}
// the same with breaks
export function* cutting({
  x0,
  x1,
  z0,
  z1,
  step,
  far,
  high = () => 0,
  thick = 0.2,
  under = thick,
  walls = true,
}) {
  const nx = Math.ceil((x1 - x0) / step),
    nz = Math.ceil((z1 - z0) / step),
    p = [],
    n = [],
    f = [],
    at = [];
  const X = (i) => x0 + ((x1 - x0) * i) / nx,
    Zz = (j) => z0 + ((z1 - z0) * j) / nz;
  let rest = BREATH;
  for (let j = 0; j <= nz; j++) {
    for (let i = 0; i <= nx; i++) at.push(far(X(i), Zz(j)));
    if ((rest -= nx) < 0) ((rest = BREATH), yield);
  }
  const seen = new Map(),
    e = step * 0.4,
    rim = [];
  const corner = (x, z, low) => {
    const y = high(x, z) - (low ? under : 0);
    const dx = (high(x + e, z) - high(x - e, z)) / (2 * e),
      dz = (high(x, z + e) - high(x, z - e)) / (2 * e),
      m = unit([-dx, 1, -dz]);
    p.push(x, y, z);
    n.push(...(low ? m.map((v) => -v) : m));
    return p.length / 3 - 1;
  };
  const cut = (key, x, z, low) => {
    const k = low ? -key - 1 : key;
    if (!seen.has(k)) seen.set(k, corner(x, z, low));
    return seen.get(k);
  };
  const W = nx + 1;
  for (let j = 0; j < nz; j++) {
    if ((rest -= nx) < 0) ((rest = BREATH), yield);
    for (let i = 0; i < nx; i++) {
      const c = [j * W + i, j * W + i + 1, (j + 1) * W + i + 1, (j + 1) * W + i],
        d = c.map((k) => at[k]);
      if (d.every((v) => v >= 0)) continue;
      const xy = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]; // prettier-ignore
      const ring = [];
      for (let k = 0; k < 4; k++) {
        const q = (k + 1) % 4;
        if (d[k] < 0) ring.push([c[k] * 3, X(xy[k][0]), Zz(xy[k][1])]);
        if (d[k] < 0 !== d[q] < 0) {
          const t = d[k] / (d[k] - d[q]),
            lo = min(c[k], c[q]),
            flat = xy[k][1] === xy[q][1];
          ring.push([
            lo * 3 + (flat ? 1 : 2),
            X(xy[k][0]) + (X(xy[q][0]) - X(xy[k][0])) * t,
            Zz(xy[k][1]) + (Zz(xy[q][1]) - Zz(xy[k][1])) * t,
            d[k] < 0 ? 1 : 2, // 1: here the line goes out of the sheet, 2: here it comes in
          ]);
        }
      }
      for (const low of under ? [false, true] : [false]) {
        const ids = ring.map(([key, x, z]) => cut(key, x, z, low));
        for (let k = 1; k < ids.length - 1; k++)
          f.push(...(low ? [ids[0], ids[k], ids[k + 1]] : [ids[0], ids[k + 1], ids[k]]));
      }
      if (walls)
        for (let k = 0; k < ring.length; k++) {
          const a = ring[k],
            b = ring[(k + 1) % ring.length];
          if (a[3] === 1 && b[3] === 2 && hypot(a[1] - b[1], a[2] - b[2]) > 1e-6)
            rim.push([a[1], a[2], b[1], b[2]]);
        }
    }
  }
  if (walls)
    for (const [ax, az, bx, bz] of rim) {
      const m = unit([az - bz, 0, bx - ax].map((v) => -v)),
        first = p.length / 3;
      for (const [x, z] of [[ax, az], [bx, bz]])
        for (const low of [0, 1]) (p.push(x, high(x, z) - low * thick, z), n.push(...m)); // prettier-ignore
      f.push(first, first + 2, first + 1, first + 2, first + 3, first + 1);
    }
  return { p, n, f, rim };
}
// a wall that stands on a line of [x, z], from low(x, z) to high(x, z). It faces to the left of the way
export function fence(line, low, high, steps = 2) {
  const p = [],
    n = [],
    f = [];
  line.forEach(([x, z], i) => {
    const a = line[max(0, i - 1)],
      b = line[min(line.length - 1, i + 1)],
      m = unit([a[1] - b[1], 0, b[0] - a[0]]);
    const l = low(x, z),
      h = high(x, z);
    for (let k = 0; k <= steps; k++) (p.push(x, l + ((h - l) * k) / steps, z), n.push(...m));
  });
  for (let i = 0; i < line.length - 1; i++)
    for (let k = 0; k < steps; k++) {
      const a = i * (steps + 1) + k,
        b = a + steps + 1;
      f.push(a, b, a + 1, a + 1, b, b + 1);
    }
  return { p, n, f };
}
// the same thing seen from inside
export const inside = ({ p, n, f }) => ({
  p,
  n: n.map((v) => -v),
  f: f.map((_, i) => f[i - (i % 3) + [0, 2, 1][i % 3]]),
});
// moves each corner somewhere else: bend(x, y, z) gives the new place. Which way it faces is found again from the triangles
export function bent({ p, f }, bend) {
  const q = [];
  for (let i = 0; i < p.length; i += 3) q.push(...bend(p[i], p[i + 1], p[i + 2]));
  return { p: q, n: smooth(q, f), f, w: p };
}
export function smooth(p, f) {
  const n = new Array(p.length).fill(0),
    same = new Map();
  for (let i = 0; i < f.length; i += 3) {
    const [a, b, c] = [f[i] * 3, f[i + 1] * 3, f[i + 2] * 3],
      m = cross(
        [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]],
        [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]],
      );
    for (const k of [a, b, c]) for (let j = 0; j < 3; j++) n[k + j] += m[j];
  }
  // corners at the same place face the same way, so that a seam is not seen
  for (let i = 0; i < p.length; i += 3) {
    const key = `${Math.round(p[i] * 500)},${Math.round(p[i + 1] * 500)},${Math.round(p[i + 2] * 500)}`,
      s = same.get(key) ?? [0, 0, 0];
    for (let j = 0; j < 3; j++) s[j] += n[i + j];
    same.set(key, s);
  }
  for (let i = 0; i < p.length; i += 3) {
    const key = `${Math.round(p[i] * 500)},${Math.round(p[i + 1] * 500)},${Math.round(p[i + 2] * 500)}`,
      s = unit(same.get(key));
    for (let j = 0; j < 3; j++) n[i + j] = s[j];
  }
  return n;
}

/* ---- all of them in one draw ---- */
const SLICE = 1400; // corners between two breaths
const byte = (v) => max(-127, min(127, Math.round(v * 127)));
export function gather() {
  const parts = [];
  let corners = 0,
    faces = 0;
  const dice = random(1644);
  return {
    get empty() {
      return !faces;
    },
    put(shape, m, look = {}) {
      parts.push({ shape, m, look, from: look.from ?? [dice() * 9, dice() * 9, dice() * 9] });
      corners += shape.p.length / 3;
      faces += shape.f.length;
      return this;
    },
    // bytes for the card, at once or in slices of a few thousand corners
    done() {
      const steps = this.work();
      for (;;) {
        const { done, value } = steps.next();
        if (done) return value;
      }
    },
    *work() {
      const data = new ArrayBuffer(corners * BYTES),
        F = new Float32Array(data),
        B = new Int8Array(data),
        U = new Uint8Array(data),
        index = corners > 65535 ? new Uint32Array(faces) : new Uint16Array(faces);
      let c = 0,
        i = 0,
        rest = SLICE;
      for (const { shape, m, look, from } of parts) {
        const { p, n, f, w = p } = shape,
          {
            dye = X,
            grain = 0,
            flame = 0,
            gloss = 0.3,
            kind = WOOD,
            along = Y,
            fine = 1,
            tight = 1,
            shade = 1,
          } = look;
        const k = hypot(m[0], m[4], m[8]),
          size = kind === PRINT ? 1 : k * fine;
        // which way the tree grew, out in the world, and two ways across it
        const grew = unit(
            [0, 1, 2].map((r) => m[r * 4] * along[0] + m[r * 4 + 1] * along[1] + m[r * 4 + 2] * along[2]),
          ),
          a = unit(cross(along, Math.abs(along[1]) > 0.8 ? Z : Y)),
          b = cross(a, along);
        const wide = [hypot(m[0], m[4], m[8]), hypot(m[1], m[5], m[9]), hypot(m[2], m[6], m[10])].map((v) => 1 / (v * v || 1)); // prettier-ignore
        for (const v of f) index[i++] = v + c;
        const swap = m[0] * (m[5] * m[10] - m[6] * m[9]) - m[1] * (m[4] * m[10] - m[6] * m[8]) + m[2] * (m[4] * m[9] - m[5] * m[8]) < 0; // prettier-ignore
        if (swap)
          for (let q = i - f.length; q < i; q += 3) [index[q], index[q + 1]] = [index[q + 1], index[q]];
        for (let q = 0; q < p.length; q += 3, c++) {
          if (!rest--) ((rest = SLICE), yield);
          const [x, y, z] = [p[q], p[q + 1], p[q + 2]],
            [u, v, o] = [n[q] * wide[0], n[q + 1] * wide[1], n[q + 2] * wide[2]],
            at = (c * BYTES) / 4,
            by = c * BYTES;
          F[at] = m[0] * x + m[1] * y + m[2] * z + m[3];
          F[at + 1] = m[4] * x + m[5] * y + m[6] * z + m[7];
          F[at + 2] = m[8] * x + m[9] * y + m[10] * z + m[11];
          const N = unit([m[0] * u + m[1] * v + m[2] * o, m[4] * u + m[5] * v + m[6] * o, m[8] * u + m[9] * v + m[10] * o]); // prettier-ignore
          for (let j = 0; j < 3; j++) {
            B[by + 12 + j] = byte(N[j]);
            U[by + 16 + j] = 255 * min(1, dye[j]);
            B[by + 36 + j] = byte(grew[j]);
          }
          U[by + 19] = 255 * (typeof shade === 'function' ? max(0, min(1, shade(x, y, z))) : shade);
          U[by + 20] = 255 * min(1, gloss);
          U[by + 21] = 127 * min(2, grain);
          U[by + 22] = 127 * min(2, flame);
          U[by + 23] = kind;
          const [wx, wy, wz] = [w[q], w[q + 1], w[q + 2]];
          if (kind === PRINT)
            ((F[at + 6] = shape.uv[(q / 3) * 2]), (F[at + 7] = shape.uv[(q / 3) * 2 + 1]), (F[at + 8] = 0)); // prettier-ignore
          else {
            F[at + 6] = (wx * a[0] + wy * a[1] + wz * a[2]) * size + from[0];
            F[at + 7] = (wx * along[0] + wy * along[1] + wz * along[2]) * k * tight + from[1];
            F[at + 8] = (wx * b[0] + wy * b[1] + wz * b[2]) * size + from[2];
          }
        }
      }
      parts.length = 0;
      return { data, index, n: faces };
    },
  };
}
