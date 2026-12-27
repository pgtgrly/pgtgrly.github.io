/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Press-ready buffers. One backing store per stream, with three views so the pen can
// write coordinates, ink and triangle indices without a separate array per vertex.
import { clamp } from '../kit/shape.js';

export class Plate {
  constructor(stride) {
    this.stride = stride;
    this.length = 0;
    this.use(new ArrayBuffer(0));
  }
  use(data) {
    this.words = new Uint32Array(data);
    this.points = new Float32Array(data);
    this.bytes = new Uint8Array(data);
  }
  slot(n = 1) {
    const i = this.length * this.stride;
    this.length += n;
    if (this.length * this.stride > this.words.length) {
      const next = new Uint32Array(
        Math.max(this.length * this.stride, 128 * this.stride, this.words.length * 2),
      );
      next.set(this.words);
      this.use(next.buffer);
    }
    return i;
  }
  // Body and threads use the same first 16 bytes, three floats followed by CMYK.
  pigment(q, colour) {
    const i = this.slot(),
      a = this.points,
      b = this.bytes;
    a[i] = q[0];
    a[i + 1] = q[1];
    a[i + 2] = q[2];
    const k = i * 4 + 12;
    b[k] = clamp(colour[0]) * 255;
    b[k + 1] = clamp(colour[1]) * 255;
    b[k + 2] = clamp(colour[2]) * 255;
    b[k + 3] = clamp(colour[3] || 0) * 255;
    return i + 4;
  }
  fill(q, colour, black, loose, flag, only, object) {
    const i = this.pigment(q, colour),
      b = this.bytes;
    b[i * 4] = clamp(black) * 255;
    b[i * 4 + 1] = loose * 255;
    b[i * 4 + 2] = flag;
    b[i * 4 + 3] = only;
    this.points[i + 1] = object;
  }
  string(q, colour, loose, object, seed) {
    const i = this.pigment(q, colour),
      a = this.points;
    a[i] = loose;
    a[i + 1] = object;
    a[i + 2] = seed;
  }
  stroke(q, x, y, z, width, along, length, seed, start, object) {
    const i = this.slot(),
      a = this.points;
    a[i] = q[0];
    a[i + 1] = q[1];
    a[i + 2] = q[2];
    a[i + 3] = x;
    a[i + 4] = y;
    a[i + 5] = z;
    a[i + 6] = width;
    a[i + 7] = along;
    a[i + 8] = length;
    a[i + 9] = seed;
    a[i + 10] = start;
    a[i + 11] = object;
  }
  point(index) {
    const i = this.slot();
    this.words[i] = index;
  }
  quad(k) {
    const i = this.slot(6),
      a = this.words;
    a[i] = k;
    a[i + 1] = k + 1;
    a[i + 2] = k + 2;
    a[i + 3] = k + 1;
    a[i + 4] = k + 3;
    a[i + 5] = k + 2;
  }
  // Reorder groups of indices (or whole thread vertices) without unpacking them.
  group(parts, key, size) {
    const packed = new Uint32Array(this.length * this.stride);
    let i = 0;
    for (const part of parts) {
      for (const offset of part[key]) {
        for (let j = 0; j < size; j++) packed[i++] = this.words[offset + j];
      }
    }
    this.use(packed.buffer);
  }
}

// Only the streets inside the frame are sent to press. A crossing triangle stays
// with its first corner. Extend that street's bounds to include all three corners.
export function streets(pen) {
  const streets = new Map();
  function at(points, i) {
    const z = points[i + 2],
      key = (z > -10 ? 0 : z > -50 ? 1 : 2) * 64 + Math.floor((points[i] + 80) / 24);
    let part = streets.get(key);
    if (!part) {
      part = { f: [], s: [], t: [], lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] };
      streets.set(key, part);
    }
    return part;
  }
  function extend(part, points, i) {
    for (let j = 0; j < 3; j++) {
      const x = points[i + j];
      if (x < part.lo[j]) part.lo[j] = x;
      if (x > part.hi[j]) part.hi[j] = x;
    }
  }
  function faces(key, { points, stride }, { words, length }) {
    for (let i = 0; i < length; i += 3) {
      const first = words[i] * stride,
        part = at(points, first);
      part[key].push(i);
      extend(part, points, first);
      extend(part, points, words[i + 1] * stride);
      extend(part, points, words[i + 2] * stride);
    }
  }
  faces('f', pen.f, pen.fi);
  faces('s', pen.s, pen.si);
  const { points, length, stride } = pen.t;
  for (let j = 0; j < length; j++) {
    const i = j * stride,
      part = at(points, i);
    part.t.push(i);
    extend(part, points, i);
  }
  const parts = [...streets.values()];
  pen.fi.group(parts, 'f', 3);
  pen.si.group(parts, 's', 3);
  pen.t.group(parts, 't', stride);
  let f0 = 0,
    s0 = 0,
    t0 = 0;
  return parts.map(({ f, s, t, lo, hi }) => {
    const cut = {
      lo: lo.map((v) => v - 4),
      hi: hi.map((v) => v + 4),
      f0,
      fn: f.length * 3,
      s0,
      sn: s.length * 3,
      t0,
      tn: t.length,
    };
    f0 += cut.fn;
    s0 += cut.sn;
    t0 += cut.tn;
    return cut;
  });
}
