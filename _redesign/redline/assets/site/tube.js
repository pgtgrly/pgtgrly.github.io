/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture: a few hundred columns of 224 lamps, each off or at one of four levels. Flat faces with any outline, wires and points go into it, the nearest wins, and what lies between two levels becomes a pattern of both.
export const LINES = 224;
export const LEVELS = 4;
const NEAR = 0.12; // units: nothing is drawn closer to the eye
const CLOSE = 1.9; // and from here on things go dark on their way to it, or a wall going by would be a flash. While we fly it begins much earlier, see begin()
const PATTERN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16); // hard, ordered, four by four

const EDGES = 512; // the most an outline may have
const [TOP, FOOT, LEAN, START, CROSS] = Array.from({ length: 5 }, () => new Float64Array(EDGES)); // the outline being drawn: kept, so that nothing has to be made anew for a face
export class Tube {
  constructor(columns) {
    this.w = columns;
    this.h = LINES;
    this.lamps = new Uint8Array(columns * LINES);
    this.near = new Float32Array(columns * LINES); // one over the distance
    this.dark = 0; // how fast everything goes out with the distance
  }

  /** eye: where from, see eye.js. dark: how much a unit of distance takes away. close: from this distance on things go dark towards the eye. */
  begin(eye, dark = 0.03, close = CLOSE) {
    this.close = close;
    this.lamps.fill(0);
    this.near.fill(0);
    this.eye = eye;
    this.dark = dark;
  }

  /** How much of its light something keeps so near to the eye. */
  by(z) {
    return z > this.close ? 1 : Math.max(0, (z - 0.3) / (this.close - 0.3));
  }

  put(at, x, y, iz, v) {
    this.near[at] = iz;
    const n = Math.floor(v + PATTERN[(y & 3) * 4 + (x & 3)]);
    this.lamps[at] = n > LEVELS ? LEVELS : n > 0 ? n : 0;
  }

  /** A flat face: loops of [x, y, z] as the eye has them (what is in an even number of them is a hole). shade: its brightness, 0 to 4, or a function of the place. lit: does the distance leave it alone? */
  face(loops, shade, { lit = false } = {}) {
    const { w, h, near, dark, close } = this;
    const { fx, fy, cx, cy } = this.eye;
    const [nx, ny, nz, d] = plane(loops[0]);
    if (Math.abs(d) < 1e-7) return;
    // one over the distance is even across the picture
    const [ax, ay, a0] = [nx / fx / d, -ny / fy / d, (nz - (nx * cx) / fx + (ny * cy) / fy) / d];
    const px = cx - 0.5; // the middle of a lamp is half a lamp on
    let many = 0;
    let [top, foot] = [h, -1];
    for (const loop of loops) {
      const cut = loop.some((p) => p[2] < NEAR) ? clip(loop) : loop;
      for (let i = 0, j = cut.length - 1; i < cut.length; j = i++) {
        const [p, q] = [cut[j], cut[i]];
        const [x0, y0] = [px + (fx * p[0]) / p[2], cy - (fy * p[1]) / p[2]];
        const [x1, y1] = [px + (fx * q[0]) / q[2], cy - (fy * q[1]) / q[2]];
        if (y0 === y1 || many >= EDGES) continue;
        TOP[many] = Math.min(y0, y1);
        FOOT[many] = Math.max(y0, y1);
        LEAN[many] = (x1 - x0) / (y1 - y0);
        START[many] = x0 - y0 * LEAN[many];
        if (TOP[many] < top) top = TOP[many];
        if (FOOT[many] > foot) foot = FOOT[many];
        many++;
      }
    }
    const moves = typeof shade === 'function';
    const end = Math.min(h, Math.floor(foot + 0.5));
    for (let y = Math.max(0, Math.ceil(top - 0.5)); y < end; y++) {
      const v = y + 0.5;
      // where this line of lamps crosses the outline, from left to right
      let n = 0;
      for (let e = 0; e < many; e++) {
        if (TOP[e] > v || v >= FOOT[e]) continue;
        const x = START[e] + v * LEAN[e];
        let k = n++;
        for (; k > 0 && CROSS[k - 1] > x; k--) CROSS[k] = CROSS[k - 1];
        CROSS[k] = x;
      }
      for (let k = 0; k + 1 < n; k += 2) {
        const last = Math.min(w - 1, Math.ceil(CROSS[k + 1]) - 1);
        for (let x = Math.max(0, Math.ceil(CROSS[k])); x <= last; x++) {
          const iz = ax * (x + 0.5) + ay * v + a0;
          const at = y * w + x;
          if (iz <= near[at]) continue;
          const z = 1 / iz;
          let s = moves ? shade(((x + 0.5 - cx) / fx) * z, ((cy - v) / fy) * z, z) : shade;
          if (!lit) s *= 1 / (1 + z * dark);
          if (z < close) s *= this.by(z);
          this.put(at, x, y, iz, s);
        }
      }
    }
  }

  /** A wire from a to b: it has no pattern, it is at one level all along, and thicker close by. */
  wire(a, b, level, { thick = 1, lit = false, over = 0.002 } = {}) {
    if (a[2] < NEAR && b[2] < NEAR) return;
    if (a[2] < NEAR) a = between(b, a);
    if (b[2] < NEAR) b = between(a, b);
    const { w, h, near, dark } = this;
    const { fx, fy, cx, cy } = this.eye;
    let [x0, y0, i0] = [cx + (fx * a[0]) / a[2], cy - (fy * a[1]) / a[2], 1 / a[2]];
    let [x1, y1, i1] = [cx + (fx * b[0]) / b[2], cy - (fy * b[1]) / b[2], 1 / b[2]];
    const flat = Math.abs(x1 - x0) * (fy / fx) > Math.abs(y1 - y0);
    // walk along the longer way, one lamp at a time, and only inside the picture
    const [from, to, end] = flat ? [x0, x1, w] : [y0, y1, h];
    if (from > to) [x0, y0, i0, x1, y1, i1] = [x1, y1, i1, x0, y0, i0];
    const [p0, p1] = flat ? [x0, x1] : [y0, y1];
    const long = p1 - p0 || 1;
    for (let p = Math.max(0, Math.ceil(p0 - 0.5)); p < end && p + 0.5 <= p1 + 0.5; p++) {
      const k = Math.min(1, Math.max(0, (p + 0.5 - p0) / long));
      const iz = i0 + (i1 - i0) * k;
      const s = (lit ? level : level / (1 + dark / iz)) * this.by(1 / iz);
      if (s < 0.35 || (s < 0.95 && p % (s < 0.6 ? 4 : 2))) continue; // far off a wire falls apart into dots
      const wide = Math.max(1, Math.round((thick * iz * fy) / 60));
      const c = (flat ? y0 + (y1 - y0) * k : x0 + (x1 - x0) * k) - (wide - 1) / 2;
      const span = flat ? wide : Math.max(1, Math.round((wide * fx) / fy));
      for (let n = 0; n < span; n++) {
        const o = Math.floor(c) + n;
        if (o < 0 || o >= (flat ? h : w)) continue;
        const at = flat ? o * w + p : p * w + o;
        if (iz * (1 + over) <= near[at]) continue;
        near[at] = iz;
        this.lamps[at] = Math.max(1, Math.min(LEVELS, Math.round(s)));
      }
    }
  }

  /** A ball, met by a true line of sight for every lamp, so that it is right for each eye. shade: a function of the way its surface faces, (right, up, towards us) => 0 to 4. */
  ball([x, y, z], r, shade, { lit = false } = {}) {
    if (z - r < NEAR) return;
    const { w, h, near, dark } = this;
    const { fx, fy, cx, cy } = this.eye;
    const reach = (p) => [(p - r) / (z - r), (p - r) / (z + r), (p + r) / (z - r), (p + r) / (z + r)];
    const [left, right] = [Math.min(...reach(x)), Math.max(...reach(x))].map((v) => cx + fx * v);
    const [top, foot] = [Math.max(...reach(y)), Math.min(...reach(y))].map((v) => cy - fy * v);
    const dim = lit ? 1 : 1 / (1 + z * dark);
    const c = x * x + y * y + z * z - r * r;
    for (let j = Math.max(0, Math.floor(top)); j < Math.min(h, foot); j++) {
      const v = (cy - j - 0.5) / fy;
      for (let i = Math.max(0, Math.floor(left)); i < Math.min(w, right); i++) {
        const n = (i + 0.5 - cx) / fx;
        const a = n * n + v * v + 1;
        const b = n * x + v * y + z;
        const inside = b * b - a * c;
        if (inside < 0) continue;
        const far = (b - Math.sqrt(inside)) / a;
        const at = j * w + i;
        if (1 / far <= near[at]) continue;
        const s = shade((n * far - x) / r, (v * far - y) / r, Math.max(0, (z - far) / r));
        this.put(at, i, j, 1 / far, s * dim * this.by(far));
      }
    }
  }

  /** A point that is always one lamp high. */
  point([x, y, z], level) {
    if (z < NEAR) return;
    const { fx, fy, cx, cy } = this.eye;
    const [i, j] = [Math.floor(cx + (fx * x) / z), Math.floor(cy - (fy * y) / z)];
    if (i < 0 || j < 0 || i >= this.w || j >= this.h) return;
    const at = j * this.w + i;
    if (1 / z <= this.near[at]) return;
    this.near[at] = 1 / z;
    this.lamps[at] = level;
  }
}

/** The plane a loop lies in: n and d, so that n . p = d. */
export function plane(loop) {
  let [x, y, z] = [0, 0, 0];
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const [a, b] = [loop[j], loop[i]];
    x += (a[1] - b[1]) * (a[2] + b[2]);
    y += (a[2] - b[2]) * (a[0] + b[0]);
    z += (a[0] - b[0]) * (a[1] + b[1]);
  }
  const l = Math.hypot(x, y, z) || 1;
  const p = loop[0];
  return [x / l, y / l, z / l, (x * p[0] + y * p[1] + z * p[2]) / l];
}

/** On the way from a, in front of us, to b, too close: the last place we can see. */
function between(a, b) {
  const k = (a[2] - NEAR) / (a[2] - b[2]);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, NEAR];
}
function clip(loop) {
  const out = [];
  loop.forEach((b, i) => {
    const a = loop.at(i - 1);
    if (a[2] >= NEAR !== b[2] >= NEAR) out.push(a[2] >= NEAR ? between(a, b) : between(b, a));
    if (b[2] >= NEAR) out.push(b);
  });
  return out;
}
