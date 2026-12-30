/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything solid in the house is turned, rolled and cut here, out of numbers. A lump remembers the place, the colour and
// the bone that were set last, as a canvas remembers its pen.
//
//   const c = clay();
//   c.on(bone).in(room).paint('#e0a13c', { metal: 1, rough: 0.2 });
//   c.at([x, y, z], { turn: [a, b, c], big: 2 }, () => c.ball(4));
//   c.done()      { vertices, corners }: 32 bytes for each vertex, and which three make a triangle
//
// Vertex: place (3 numbers), normal and how open it lies to the air (4 bytes), colour and glow (4), rough, metal, room and
// gloss (4), place on the printed sheet (2 shorts), bone (1 short).
import { cross, unit } from './lens.js';
import { cos, sin, PI, TAU, max, min, hypot } from './paintbox.js';

export const STRIDE = 32;
const none = [0, 0]; // not on the printed sheet
const same = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
export const times = (a, b) => {
  const o = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++)
      o.push(
        a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0),
      );
  return o;
};
// first turned around z, then x, then y, then moved
export function stand([x, y, z], { turn: [a, b, c] = [0, 0, 0], big = 1 } = {}) {
  const [sx, sy, sz] = Array.isArray(big) ? big : [big, big, big],
    [ca, ra, cb, rb, cc, rc] = [cos(a), sin(a), cos(b), sin(b), cos(c), sin(c)];
  return [
    (cb * cc + rb * ra * rc) * sx, (-cb * rc + rb * ra * cc) * sy, rb * ca * sz, x,
    ca * rc * sx, ca * cc * sy, -ra * sz, y,
    (-rb * cc + cb * ra * rc) * sx, (rb * rc + cb * ra * cc) * sy, cb * ca * sz, z,
  ]; // prettier-ignore
}
// a matrix that puts its own upright along `dir`
export function aim([x, y, z], dir, big = 1) {
  const u = unit(dir),
    s = unit(cross(u, Math.abs(u[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1])),
    f = cross(s, u);
  return [s[0], u[0], f[0], x, s[1], u[1], f[1], y, s[2], u[2], f[2], z].map((v, i) =>
    i % 4 === 3 ? v : v * big,
  );
}
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export function clay() {
  let bytes = new ArrayBuffer(STRIDE * 4096),
    floats = new Float32Array(bytes),
    ints = new Int8Array(bytes),
    whole = new Uint8Array(bytes),
    shorts = new Uint16Array(bytes),
    n = 0;
  const corners = [];
  let m = same,
    colour = [255, 255, 255, 0],
    stuff = [150, 0, 0, 0],
    bone = 0,
    turned = null,
    ways;
  function dot(p, q, uv = none, air = 1) {
    if ((n + 1) * STRIDE > bytes.byteLength) {
      const more = new ArrayBuffer(bytes.byteLength * 2);
      new Uint8Array(more).set(whole);
      bytes = more;
      floats = new Float32Array(bytes);
      ints = new Int8Array(bytes);
      whole = new Uint8Array(bytes);
      shorts = new Uint16Array(bytes);
    }
    const f = n * 8,
      b = n * STRIDE;
    for (let r = 0; r < 3; r++)
      floats[f + r] = m[r * 4] * p[0] + m[r * 4 + 1] * p[1] + m[r * 4 + 2] * p[2] + m[r * 4 + 3];
    if (turned !== m) {
      // for a lump that is squeezed the normal has to be turned the other way: through the cross products of the columns
      const [a, e, i] = [0, 1, 2].map((k) => [m[k], m[4 + k], m[8 + k]]);
      ways = [cross(e, i), cross(i, a), cross(a, e)];
      turned = m;
    }
    const [A, E, I] = ways,
      x = A[0] * q[0] + E[0] * q[1] + I[0] * q[2],
      y = A[1] * q[0] + E[1] * q[1] + I[1] * q[2],
      z = A[2] * q[0] + E[2] * q[1] + I[2] * q[2],
      long = 127 / (Math.sqrt(x * x + y * y + z * z) || 1);
    ints[b + 12] = Math.round(x * long);
    ints[b + 13] = Math.round(y * long);
    ints[b + 14] = Math.round(z * long);
    ints[b + 15] = Math.round(max(0, min(1, air)) * 127);
    whole.set(colour, b + 16);
    whole.set(stuff, b + 20);
    shorts[b / 2 + 12] = uv[0] * 65535;
    shorts[b / 2 + 13] = uv[1] * 65535;
    shorts[b / 2 + 14] = bone;
    return n++;
  }
  // rows of dots, made into a skin
  function skin(rows, columns, f) {
    const first = n;
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= columns; i++) f(i / columns, j / rows);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < columns; i++) {
        const a = first + j * (columns + 1) + i,
          b = a + columns + 1;
        corners.push(a, a + 1, b, b, a + 1, b + 1);
      }
  }
  const c = {
    on: (b) => ((bone = b), c),
    in: (room) => ((stuff = [stuff[0], stuff[1], room, stuff[3]]), c),
    // `rough` and `metal` from 0 to 1, `glow` for what shines by itself, `gloss` for a coat of varnish
    paint(hex, { rough = 0.6, metal = 0, glow = 0, gloss = 0 } = {}) {
      colour = [...rgb(hex), glow * 255];
      stuff = [rough * 255, metal * 255, stuff[2], gloss * 255];
      return c;
    },
    at(place, how, work) {
      if (!work) [work, how] = [how, {}];
      const before = m;
      m = times(m, stand(place, how));
      work();
      m = before;
      return c;
    },
    // the same with a whole matrix, say a place on the pipe
    put(matrix, work) {
      const before = m;
      m = times(m, matrix);
      work();
      m = before;
      return c;
    },
    dot,
    corners,
    // upright, turned on a lathe: [how far out, how high], from below to above. A place that is given twice makes an edge
    lathe(line, sides = 20, { from = 0, to = TAU, airs, slopes } = {}) {
      const slope = line.map((p, i) => {
        if (slopes) return unit([1, -slopes[i], 0]);
        const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
        const a = same(line[i - 1], p) || !i ? p : line[i - 1],
          b = same(line[i + 1], p) || i === line.length - 1 ? p : line[i + 1];
        return unit([b[1] - a[1], a[0] - b[0], 0]);
      });
      skin(line.length - 1, sides, (u, v) => {
        const k = Math.round(v * (line.length - 1)),
          a = from + u * (to - from),
          [r, y] = line[k],
          [o, h] = slope[k];
        dot([r * sin(a), y, r * cos(a)], [o * sin(a), h, o * cos(a)], none, airs?.[k] ?? 1);
      });
      return c;
    },
    ball(rx, ry = rx, rz = rx, sides = 16) {
      skin(sides >> 1, sides, (u, v) => {
        const [a, b] = [u * TAU, (v - 0.5) * PI],
          d = [cos(b) * sin(a), sin(b), cos(b) * cos(a)];
        dot([d[0] * rx, d[1] * ry, d[2] * rz], [d[0] / rx, d[1] / ry, d[2] / rz]);
      });
      return c;
    },
    rod(r, h, sides = 16, r2 = r) {
      return c.lathe([[0, -h / 2], [r, -h / 2], [r, -h / 2], [r2, h / 2], [r2, h / 2], [0, h / 2]], sides); // prettier-ignore
    },
    // a box with its edges rounded by `e`: six faces, each a little smaller, and the skin between them
    box(w, h, d, e = 0, air) {
      const half = [w / 2, h / 2, d / 2],
        r = min(e, ...half),
        k = r ? 3 : 1;
      for (const [q, s] of [
        [0, 1],
        [0, -1],
        [1, 1],
        [1, -1],
        [2, 1],
        [2, -1],
      ]) {
        // prettier-ignore
        const [a, b] = [(q + 1) % 3, (q + 2) % 3];
        const line = (size) => (r ? [-size, -size + r, size - r, size] : [-size, size]);
        const [la, lb] = [line(half[a]), line(half[b])];
        const first = n;
        for (let j = 0; j <= k; j++)
          for (let i = 0; i <= k; i++) {
            const p = [0, 0, 0],
              o = [0, 0, 0];
            p[q] = s * half[q];
            [p[a], p[b]] = [la[i], lb[j]];
            o[q] = s;
            // towards an edge the skin turns away, up to half a right angle: there it meets the next face
            if (r) {
              const inner = p.map((v, t) => max(-half[t] + r, min(half[t] - r, v)));
              const edge = [p[a] - inner[a], p[b] - inner[b]].map((v) => (v / r) * 0.72);
              o[a] = edge[0];
              o[b] = edge[1];
              const l = hypot(...o);
              for (let t = 0; t < 3; t++) p[t] = inner[t] + (o[t] / l) * r;
            }
            dot(p, o, none, air ? air(p) : 1);
          }
        for (let j = 0; j < k; j++)
          for (let i = 0; i < k; i++) {
            const t = first + j * (k + 1) + i,
              u = t + k + 1;
            if (s > 0) corners.push(t, t + 1, u, u, t + 1, u + 1);
            else corners.push(t, u, t + 1, u, u + 1, t + 1);
          }
      }
      return c;
    },
    // a hose, a wire, an arm: through these places
    tube(places, r, sides = 8) {
      const thick = typeof r === 'function' ? r : () => r,
        last = places.length - 1,
        minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
      let side = [0, 0, 1];
      const rings = places.map((p, i) => {
        const t = unit(minus(places[min(last, i + 1)], places[max(0, i - 1)]));
        if (Math.abs(t[2]) > 0.99 && !i) side = [1, 0, 0];
        const u = unit(cross(t, side));
        side = unit(cross(u, t));
        return [p, u, side];
      });
      skin(last, sides, (u, v) => {
        const [p, x, y] = rings[Math.round(v * last)],
          a = -u * TAU,
          o = [0, 1, 2].map((k) => x[k] * cos(a) + y[k] * sin(a)),
          w = thick(v);
        dot([0, 1, 2].map((k) => p[k] + o[k] * w), o); // prettier-ignore
      });
      return c;
    },
    ring(r, thick, sides = 24, round = 8) {
      return c.tube(
        Array.from({ length: sides + 1 }, (_, i) => [
          r * cos((i / sides) * TAU),
          r * sin((i / sides) * TAU),
          0,
        ]),
        thick,
        round,
      );
    },
    // a sheet that looks towards the visitor. `cut` is its place on the printed sheet: left, top, right, bottom
    sheet(w, h, cut = [0, 0, 0, 0], { across = 1, down = 1, bend } = {}) {
      skin(down, across, (u, v) => {
        const z = bend ? bend(u, v) : 0,
          e = 0.01,
          o = bend
            ? unit([(-(bend(u + e, v) - z) / e / w) * 1, -(bend(u, v + e) - z) / e / h, 1])
            : [0, 0, 1];
        dot([(u - 0.5) * w, (v - 0.5) * h, z], o, [
          cut[0] + (cut[2] - cut[0]) * u,
          cut[3] + (cut[1] - cut[3]) * v,
        ]);
      });
      return c;
    },
    // any mesh made elsewhere: places, normals, corners
    mesh(places, normals, faces) {
      const first = n;
      places.forEach((p, i) => dot(p, normals[i]));
      for (const f of faces) corners.push(first + f);
      return c;
    },
    get count() {
      return n;
    },
    done: () => ({ vertices: new Uint8Array(bytes, 0, n * STRIDE), corners: new Uint32Array(corners) }),
  };
  return c;
}
