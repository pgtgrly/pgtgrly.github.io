/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Bodies: everything that lives in the book is put together here from tubes and skins, with the two directions a burin could follow on them.
import { clamp, cross, dot, minus, mix, norm, plus, times } from './sums.js';

export const FLOATS = 15; // one corner: place 3, turn 3, joint 1, place on the skin 2, which way the lines go 4, when it grows and how far along it is 2
const TURN = 64; // lines once round a body before they are thinned out

// a smooth line through points. A point may have more than three numbers: they are carried along (thickness, flatness…)
export function curve(points) {
  const n = points.length - 1;
  const gap = points
    .slice(1)
    .map((p, i) => Math.max(1e-4, Math.hypot(...[0, 1, 2].map((k) => p[k] - points[i][k]))));
  const at = [0];
  for (const g of gap) at.push(at[at.length - 1] + Math.sqrt(g));
  const all = at[n];
  return (t) => {
    const s = clamp(t) * all;
    let i = 0;
    while (i < n - 1 && s > at[i + 1]) i++;
    const [p1, p2] = [points[i], points[i + 1]];
    const p0 = points[i - 1] ?? p1.map((v, k) => 2 * v - p2[k]);
    const p3 = points[i + 2] ?? p2.map((v, k) => 2 * v - p1[k]);
    const d1 = at[i + 1] - at[i];
    const d0 = i ? at[i] - at[i - 1] : d1;
    const d2 = i < n - 1 ? at[i + 2] - at[i + 1] : d1;
    const u = (s - at[i]) / d1;
    const [u2, u3] = [u * u, u * u * u];
    return p1.map((v, k) => {
      const m1 = ((p2[k] - p0[k]) / (d0 + d1)) * d1;
      const m2 = ((p3[k] - v) / (d1 + d2)) * d1;
      return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * p2[k] + (u3 - u2) * m2;
    });
  };
}

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

// A plate can have thousands of very small sections. Grow the three
// buffers a section at a time in the same formats the press accepts.
// No full-size lists of doubles or second copy at upload.
function room(a, n, Type = a.constructor) {
  if (n <= a.length && a.constructor === Type) return a;
  const size = Math.max(n, Math.ceil(a.length * 1.5));
  // The old page of figures has no other reader. A supporting
  // browser can move its storage instead of retaining both copies.
  if (a.constructor === Type && a.buffer.transfer) {
    return new Type(a.buffer.transfer(size * Type.BYTES_PER_ELEMENT));
  }
  const out = new Type(size);
  out.set(a);
  a.buffer.transfer?.(0);
  return out;
}

export class Form {
  constructor() {
    this.spots = new Float32Array(0);
    this.dyes = new Uint8Array(0);
    this.corners = new Uint16Array(0);
    this.count = this.indices = 0;
    this.joints = []; // { at: [x, y, z], from: which joint it hangs on }
    this.names = {};
  }
  // bufferData copies synchronously. Once measured, all the bodies
  // need from this form is the skeleton, even before the next GC.
  release() {
    for (const a of [this.spots, this.dyes, this.corners]) a.buffer.transfer?.(0);
    this.spots = this.dyes = this.corners = null;
  }
  joint(name, at, from) {
    const k = this.joints.length;
    this.joints.push({
      at,
      from: from === undefined ? -1 : typeof from === 'string' ? this.names[from] : from,
    });
    this.names[name] = k;
    return k;
  }
  // a row of joints along a line, each hanging on the one before
  chain(name, line, many, from) {
    let last = from;
    for (let i = 0; i < many; i++) last = this.joint(`${name}${i}`, line(i / (many - 1)).slice(0, 3), last);
    return this.names[`${name}0`];
  }

  // a sheet of corners. `at(u, v)` gives the place; the rest may be numbers or functions of u and v
  // run: [a, b, c, d]. The first lines climb with a·u + b·v, the ones across them with c·u + d·v
  skin({
    us,
    vs,
    at,
    joint = 0,
    dye = '#ffffff',
    gloss = 0,
    tone = 1,
    kind = 0,
    open = 1,
    deep = 0,
    flip = false,
    run,
    skinAt,
    closed = false,
    grows = 0,
    along = 0,
  }) {
    const start = this.count;
    let p = start * FLOATS,
      hue = start * 8,
      k = this.indices;
    this.count += (us + 1) * (vs + 1);
    this.indices += 6 * us * vs;
    const spots = (this.spots = room(this.spots, this.count * FLOATS));
    const dyes = (this.dyes = room(this.dyes, this.count * 8));
    // WebGL reserves the highest index for primitive restart.
    const corners = (this.corners = room(
      this.corners,
      this.indices,
      this.count <= 65535 ? Uint16Array : Uint32Array,
    ));
    const call = (f, u, v) => (typeof f === 'function' ? f(u, v) : f);
    const places = [];
    for (let j = 0; j <= vs; j++) for (let i = 0; i <= us; i++) places.push(at(i / us, j / vs));
    const place = (i, j) => places[j * (us + 1) + i];
    for (let j = 0; j <= vs; j++)
      for (let i = 0; i <= us; i++) {
        const [u, v] = [i / us, j / vs];
        const l = closed && i === 0 ? us - 1 : Math.max(0, i - 1);
        const r = closed && i === us ? 1 : Math.min(us, i + 1);
        let du = minus(place(r, j), place(l, j));
        let dv = minus(place(i, Math.min(vs, j + 1)), place(i, Math.max(0, j - 1)));
        // where the sheet shrinks to a point, look a little further in
        if (dot(du, du) < 1e-10) {
          const j2 = j < vs / 2 ? j + 1 : j - 1;
          du = minus(place(r, j2), place(l, j2));
        }
        let n = cross(du, dv);
        if (dot(n, n) < 1e-16) n = [0, 0, 1];
        n = norm(flip ? times(n, -1) : n);
        const [a, b] = skinAt ? skinAt(u, v) : [u * TURN, v * TURN];
        const way = call(run, u, v) ?? [0, 1, 0.5, 1];
        const xyz = place(i, j);
        spots[p++] = xyz[0];
        spots[p++] = xyz[1];
        spots[p++] = xyz[2];
        spots[p++] = n[0];
        spots[p++] = n[1];
        spots[p++] = n[2];
        spots[p++] = call(joint, u, v);
        spots[p++] = a;
        spots[p++] = b;
        spots[p++] = way[0];
        spots[p++] = way[1];
        spots[p++] = way[2];
        spots[p++] = way[3];
        spots[p++] = call(grows, u, v);
        spots[p++] = call(along, u, v);
        const c = call(dye, u, v);
        const rgb = typeof c === 'string' ? hex(c) : c;
        dyes[hue++] = rgb[0];
        dyes[hue++] = rgb[1];
        dyes[hue++] = rgb[2];
        dyes[hue++] = clamp(call(gloss, u, v)) * 255;
        dyes[hue++] = clamp(call(tone, u, v) / 2) * 255;
        dyes[hue++] = call(kind, u, v) * 16;
        dyes[hue++] = clamp(call(open, u, v) / 2) * 255;
        dyes[hue++] = clamp(call(deep, u, v)) * 255;
      }
    for (let j = 0; j < vs; j++)
      for (let i = 0; i < us; i++) {
        const a = start + j * (us + 1) + i;
        const [b, c, d] = [a + 1, a + us + 1, a + us + 2];
        corners[k++] = a;
        corners[k++] = flip ? c : b;
        corners[k++] = flip ? b : c;
        corners[k++] = b;
        corners[k++] = flip ? c : d;
        corners[k++] = flip ? d : c;
      }
    return this;
  }

  // a body along a line. path: points [x, y, z, thickness]. section(a, t): how far out, 1 is round. flat: how much thinner front to back
  tube({
    path,
    sides = 28,
    rings = 48,
    section,
    flat = 1,
    up = [0, 0, 1],
    joint = 0,
    span,
    from = 0,
    to = 1,
    twist = 0,
    ...rest
  }) {
    const line = typeof path === 'function' ? path : curve(path);
    const at = Array.from({ length: rings + 1 }, (_, j) => line(mix(from, to, j / rings)));
    // carry one side of the body along without letting it spin
    const ways = at.map((_, j) =>
      norm(minus(at[Math.min(rings, j + 1)].slice(0, 3), at[Math.max(0, j - 1)].slice(0, 3))),
    );
    const outs = [];
    let out = up;
    for (const w of ways) {
      out = norm(minus(out, times(w, dot(out, w))));
      outs.push(out);
    }
    // the skin measured so that a square on it is a square on the body, however thin that gets
    const long = [0];
    for (let j = 1; j <= rings; j++) {
      const step = Math.hypot(...[0, 1, 2].map((k) => at[j][k] - at[j - 1][k]));
      const r = Math.max(0.004, (at[j][3] + at[j - 1][3]) / 2);
      long.push(long[j - 1] + (step * TURN) / (Math.PI * 2 * r));
    }
    const thin = (t) => (typeof flat === 'function' ? flat(t) : flat);
    return this.skin({
      us: sides,
      vs: rings,
      closed: true,
      at: (u, v) => {
        const j = Math.round(v * rings);
        const t = mix(from, to, v);
        const a = (u + 0.5) * Math.PI * 2 + twist * t; // the join is on the side away from us
        const r = at[j][3] * (section ? section(a, t) : 1);
        const side = cross(ways[j], outs[j]);
        return plus(
          plus(at[j].slice(0, 3), times(side, Math.sin(a) * r)),
          times(outs[j], Math.cos(a) * r * thin(t)),
        );
      },
      skinAt: (u, v) => [u * TURN, long[Math.round(v * rings)]],
      joint: span ? (u, v) => span[0] + clamp(mix(from, to, v)) * (span[1] - 1) : joint,
      ...rest,
    });
  }
  ball({ at, r, squash = [1, 1, 1], sides = 24, rings = 16, turn, ...rest }) {
    return this.skin({
      us: sides,
      vs: rings,
      closed: true,
      at: (u, v) => {
        const [a, b] = [(u + 0.5) * Math.PI * 2, (v - 0.5) * Math.PI];
        let p = [
          Math.sin(a) * Math.cos(b) * r * squash[0],
          Math.sin(b) * r * squash[1],
          Math.cos(a) * Math.cos(b) * r * squash[2],
        ];
        if (turn)
          p = [
            p[0] * Math.cos(turn) - p[1] * Math.sin(turn),
            p[0] * Math.sin(turn) + p[1] * Math.cos(turn),
            p[2],
          ];
        return plus(at, p);
      },
      skinAt: (u, v) => [u * TURN, (v * TURN) / 2],
      ...rest,
    });
  }
}
