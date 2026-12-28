/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The painter's hand. Every mark in the painting is made here, as triangles for panel.js to show:
//   flat    an area of one pigment            dots    a band of dry dots that thins out to one side
//   ink     a line that swells and tapers     gold    the same line in gold
//   leaf    an area of gold, for burnishing   silk   the cloth the painting is sewn into
// A mark belongs to a piece (a cloud, a hill, a leg), and a piece moves as one when the wind has been there.
const BEND = 0.3; // how far a line may turn, in radians, before it needs another point
const OFF = 0.011; // and how far from its true course a straight piece may run: turn times length
const SHARE = 0.11; // and how much of it may lie between two points, so that its width can change
export const KIND = { flat: 0, dots: 1, ink: 2, gold: 3, leaf: 4, water: 5, silk: 6 };
const STRIDE = 44;
const TAU = Math.PI * 2;

/* ---- lines ---- */
export const spline = (pts, { closed = false, n = 8 } = {}) => {
  const out = [];
  const N = pts.length;
  const at = (i) => (closed ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]);
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const t2 = t * t;
      const t3 = t2 * t;
      const q = (k) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
      out.push([q(0), q(1)]);
    }
  }
  if (!closed) out.push([...pts[N - 1]]);
  return out;
};
export const arc = (x, y, r, a, b, n = 16, squash = 1) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = a + ((b - a) * i) / n;
    return [x + r * Math.cos(t), y + r * squash * Math.sin(t)];
  });
export const lengths = (line) => {
  const L = [0];
  for (let i = 1; i < line.length; i++)
    L.push(L[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  return L;
};
const normals = (line, closed) =>
  line.map((p, i) => {
    const N = line.length;
    const a = i ? line[i - 1] : closed ? line[N - 1] : p;
    const b = i < N - 1 ? line[i + 1] : closed ? line[0] : p;
    const [ux, uy] = unit(p[0] - a[0], p[1] - a[1]);
    const [vx, vy] = unit(b[0] - p[0], b[1] - p[1]);
    const [tx, ty] = unit(ux + vx, uy + vy);
    const wide = Math.min(1.6, 1 / Math.max(0.3, tx * (vx || ux) + ty * (vy || uy)));
    return [-ty * wide, tx * wide];
  });
const unit = (x, y) => {
  const l = Math.hypot(x, y);
  return l < 1e-9 ? [0, 0] : [x / l, y / l];
};
export const shifted = (line, by, closed = false) => {
  const n = normals(line, closed);
  return line.map((p, i) => [p[0] + n[i][0] * by, p[1] + n[i][1] * by]);
};

/* ---- areas ---- */
const area = (p) => {
  let s = 0;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1];
  return s / 2;
};
// cut an outline into triangles by taking its ears off, one after another
export function ears(p) {
  const left = p.map((_, i) => i);
  if (area(p) < 0) left.reverse();
  const out = [];
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let tries = 0;
  let i = 0;
  while (left.length > 3 && tries < left.length) {
    const n = left.length;
    const [ia, ib, ic] = [left[(i + n - 1) % n], left[i % n], left[(i + 1) % n]];
    const [a, b, c] = [p[ia], p[ib], p[ic]];
    let ok = cross(a, b, c) > 0;
    if (ok) {
      const x0 = Math.min(a[0], b[0], c[0]);
      const x1 = Math.max(a[0], b[0], c[0]);
      const y0 = Math.min(a[1], b[1], c[1]);
      const y1 = Math.max(a[1], b[1], c[1]);
      for (const k of left) {
        if (k === ia || k === ib || k === ic) continue;
        const q = p[k];
        if (q[0] < x0 || q[0] > x1 || q[1] < y0 || q[1] > y1) continue;
        if (cross(a, b, q) >= 0 && cross(b, c, q) >= 0 && cross(c, a, q) >= 0) {
          ok = false;
          break;
        }
      }
    }
    if (ok) {
      out.push(ia, ib, ic);
      left.splice(i % n, 1);
      tries = 0;
      i = i % n;
    } else {
      i = (i + 1) % n;
      tries++;
    }
  }
  if (left.length >= 3) for (let k = 1; k < left.length - 1; k++) out.push(left[0], left[k], left[k + 1]);
  return out;
}

export class Brush {
  constructor(room = 4096) {
    this.#room(room, room * 3);
    this.cut = new Map(); // how each outline was cut up last time, for things that are drawn again every frame
    this.clear();
  }
  #room(nv, ni) {
    // A new triangle need not move all the vertices, nor the reverse.
    if (nv * STRIDE !== this.bytes?.length) {
      const old = this.bytes;
      this.buffer = new ArrayBuffer(nv * STRIDE);
      this.bytes = new Uint8Array(this.buffer);
      this.f = new Float32Array(this.buffer);
      this.s = new Int16Array(this.buffer);
      this.us = new Uint16Array(this.buffer);
      if (old) this.bytes.set(old);
    }
    if (ni === this.index?.length) return;
    const oldIndex = this.index,
      oldSolid = this.solid;
    this.index = new Uint32Array(ni);
    this.solid = new Uint32Array(ni);
    if (oldIndex) this.index.set(oldIndex);
    if (oldSolid) this.solid.set(oldSolid);
  }
  // Once a still sheet is on the card there is no need to keep the
  // construction arrays with the place's animation callbacks.
  release() {
    this.f = this.s = this.us = this.bytes = this.buffer = null;
    this.solid = this.index = null;
    this.cut.clear();
  }
  clear() {
    this.nv = 0;
    this.ni = 0; // corners of the triangles of lines and dots
    this.ns = 0; // and of what is painted flat, which hides whatever is under it
    this.mark = 0; // how many marks there are: each lies over the ones before
    this.id = 0; // which piece the next marks belong to
    this.turn = null; // what they curl round: [x, y, how much]
    this.sway = 0;
    return this;
  }
  // what follows is drawn round x, y, until pop()
  push(x, y) {
    this.from = this.nv;
    this.shift = [x, y];
  }
  pop() {
    const [x, y] = this.shift;
    for (let i = this.from; i < this.nv; i++) {
      const o = i * 11;
      this.f[o] += x;
      this.f[o + 1] += y;
      this.f[o + 2] += x;
      this.f[o + 3] += y;
    }
  }
  /* settings for the marks that follow */
  piece(id, { sway = 0 } = {}) {
    this.id = id;
    this.sway = sway;
    this.turn = null;
    return this;
  }
  #vertex(x, y, nx, ny, c, kind, along, across, half, strong) {
    if ((this.nv + 1) * STRIDE > this.bytes.length)
      this.#room(Math.ceil((this.bytes.length / STRIDE) * 1.7), this.index.length);
    const o = this.nv * 11;
    const h = o * 2;
    const b = o * 4;
    const { f, s, us, bytes, turn } = this;
    f[o] = x;
    f[o + 1] = y;
    f[o + 2] = turn ? turn[0] : x;
    f[o + 3] = turn ? turn[1] : y;
    s[h + 8] = Math.max(-1, Math.min(1, nx / 2)) * 32767;
    s[h + 9] = Math.max(-1, Math.min(1, ny / 2)) * 32767;
    bytes[b + 20] = c[0] * 255 + 0.5;
    bytes[b + 21] = c[1] * 255 + 0.5;
    bytes[b + 22] = c[2] * 255 + 0.5;
    bytes[b + 23] = kind;
    us[h + 12] = Math.max(0, Math.min(1, along)) * 65535;
    s[h + 13] = Math.max(-1, Math.min(1, across)) * 32767;
    f[o + 7] = half;
    f[o + 8] = strong;
    us[h + 18] = this.id;
    us[h + 19] = Math.min(65535, this.mark);
    s[h + 20] = turn ? Math.max(-32, Math.min(32, turn[2])) * 1000 : 0;
    s[h + 21] = Math.max(-32, Math.min(32, this.sway)) * 1000;
    return this.nv++;
  }
  // turn over everything drawn since mark number `from`, about the upright line at x
  flip(from, x) {
    for (let i = from; i < this.nv; i++) {
      const o = i * 11;
      this.f[o] = 2 * x - this.f[o];
      this.f[o + 2] = 2 * x - this.f[o + 2];
      this.s[o * 2 + 8] *= -1;
      this.s[o * 2 + 20] *= -1;
    }
    return this;
  }
  #cut(a, b, c) {
    if (this.ns + 3 > this.solid.length)
      this.#room(this.bytes.length / STRIDE, Math.ceil(this.index.length * 1.7));
    this.solid[this.ns++] = a;
    this.solid[this.ns++] = b;
    this.solid[this.ns++] = c;
  }
  #tri(a, b, c) {
    if (this.ni + 3 > this.index.length)
      this.#room(this.bytes.length / STRIDE, Math.ceil(this.index.length * 1.7));
    this.index[this.ni++] = a;
    this.index[this.ni++] = b;
    this.index[this.ni++] = c;
  }
  // colour: one pigment, or (x, y) => pigment. key: remember how it was cut up
  flat(loop, colour, { key, kind = KIND.flat, strong = 1 } = {}) {
    let cut = key !== undefined && this.cut.get(key);
    if (!cut || cut.for !== loop.length) {
      cut = ears(loop);
      cut.for = loop.length;
      if (key !== undefined) this.cut.set(key, cut);
    }
    this.mark++;
    const from = this.nv;
    for (const [x, y] of loop)
      this.#vertex(x, y, 0, 0, typeof colour === 'function' ? colour(x, y) : colour, kind, 0, 0, 0, strong);
    for (let i = 0; i < cut.length; i += 3) this.#cut(from + cut[i], from + cut[i + 1], from + cut[i + 2]);
    return this;
  }
  // cloth: across by down squares, at(u, v) => [x, y, colour] with u and v from 0 to 1
  cloth(across, down, at, { kind = KIND.flat } = {}) {
    this.mark++;
    const from = this.nv;
    for (let j = 0; j <= down; j++)
      for (let i = 0; i <= across; i++) {
        const [x, y, c] = at(i / across, j / down);
        this.#vertex(x, y, 0, 0, c, kind, 0, 0, 0, 1);
      }
    const w = across + 1;
    for (let j = 0; j < down; j++)
      for (let i = 0; i < across; i++) {
        const a = from + j * w + i;
        this.#cut(a, a + 1, a + w);
        this.#cut(a + 1, a + w + 1, a + w);
      }
    return this;
  }
  disc(x, y, r, colour, { n = 0, squash = 1, kind = KIND.flat, strong = 1, turn = 0 } = {}) {
    const N = n || Math.max(10, Math.min(72, Math.round(14 * Math.sqrt(r) + 12)));
    const pick = typeof colour === 'function' ? colour : () => colour;
    this.mark++;
    const from = this.#vertex(x, y, 0, 0, pick(x, y), kind, 0, 0, 0, strong);
    const [cs, sn] = [Math.cos(turn), Math.sin(turn)];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU;
      const [u, v] = [r * Math.cos(a), r * squash * Math.sin(a)];
      const X = x + u * cs - v * sn;
      const Y = y + u * sn + v * cs;
      this.#vertex(X, Y, 0, 0, pick(X, Y), kind, 0, 0, 0, strong);
    }
    for (let i = 0; i < N; i++) this.#cut(from, from + 1 + i, from + 1 + ((i + 1) % N));
    return this;
  }
  // width and strength: a number, or (0..1 along the line) => number
  #ribbon(
    line,
    width,
    colour,
    kind,
    { closed = false, strong = 1, low = -1, high = 1, from = 0, to = 1 } = {},
  ) {
    if (line.length < 2) return this;
    const pts = closed ? [...line, line[0]] : line;
    const N = normals(line, closed);
    if (closed) N.push(N[0]);
    const L = lengths(pts);
    const all = L.at(-1) || 1;
    let last = -1;
    this.mark++;
    const tri = kind === KIND.water ? (a, b, c) => this.#cut(a, b, c) : (a, b, c) => this.#tri(a, b, c);
    let [bend, from0, far] = [0, 0, 0];
    pts.forEach((p, i) => {
      const k = L[i] / all;
      // a point that the line hardly turns at, close to the one before, is not worth a vertex
      if (i && i < pts.length - 1) {
        const [a, b] = [pts[i - 1], pts[i + 1]];
        const [ux, uy, vx, vy] = [p[0] - a[0], p[1] - a[1], b[0] - p[0], b[1] - p[1]];
        far += Math.hypot(ux, uy);
        bend += Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy));
        if (bend < BEND && bend * far < OFF && k - from0 < SHARE) return;
      }
      bend = far = 0;
      from0 = k;
      const w = typeof width === 'function' ? width(k) : width;
      const g = typeof strong === 'function' ? strong(k) : strong;
      const c = typeof colour === 'function' ? colour(p[0], p[1], k) : colour;
      const t = from + (to - from) * k;
      const a = this.#vertex(p[0], p[1], N[i][0], N[i][1], c, kind, t, low, w, g);
      const b = this.#vertex(p[0], p[1], N[i][0], N[i][1], c, kind, t, high, w, g);
      if (last >= 0) {
        tri(last, last + 1, a);
        tri(a, last + 1, b);
      }
      last = a;
    });
    return this;
  }
  ink(line, width, colour, options) {
    return this.#ribbon(line, width, colour, KIND.ink, options);
  }
  gold(line, width, options) {
    return this.#ribbon(line, width, GOLD, KIND.gold, options);
  }
  // side 1 lies to the right of the way the line runs, -1 to the left
  dots(line, width, colour, strong = 0.8, { side = 1, ...rest } = {}) {
    return this.#ribbon(line, width, colour, KIND.dots, { ...rest, strong, low: 0, high: side });
  }
  // a stream along a line: its threads run the way the line does
  water(line, width, colour) {
    return this.#ribbon(line, width, colour, KIND.water, { strong: lengths(line).at(-1) });
  }
  silk(loop, colour) {
    return this.flat(loop, colour, { kind: KIND.silk });
  }
  leaf(loop, options) {
    return this.flat(loop, GOLD, { ...options, kind: KIND.leaf });
  }
}
const GOLD = [0.85, 0.65, 0.2];
// a brush put down, pressed and lifted: thin, full, thin
export const swell =
  (w, tip = 0.25, lean = 0.5) =>
  (k) =>
    w *
    (tip +
      (1 - tip) *
        Math.sin(
          Math.PI * Math.min(1, k < lean ? (k / lean) * 0.5 : 0.5 + ((k - lean) / (1 - lean)) * 0.5),
        ) **
          0.7);
export const lift =
  (w, tip = 0.1) =>
  (k) =>
    w * (tip + (1 - tip) * (1 - k) ** 0.6);
