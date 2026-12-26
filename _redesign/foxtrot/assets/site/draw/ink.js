/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Ink and paint. A pen that draws lines with life in them on a cel: thick under a shape, thin on top, tapered at the ends,
// and a hair different in every tracing. The paint is flat and sits a hair off the line.
const TAU = Math.PI * 2;
export const PAINT = {
  ink: '#18100d',
  cream: '#f4e6c3',
  bone: '#e2cfa3',
  red: '#cf4a30',
  brick: '#9c3423',
  salmon: '#e8946a',
  orange: '#e87a33',
  rust: '#b4501f',
  ochre: '#e2a948',
  teal: '#2f8a82',
  deep: '#1d5a58',
  sea: '#8fc0ac',
  brown: '#6e4029',
  mint: '#d9efcf',
  screen: '#16201f',
};

const hash = (n) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};
// a slow wobble along a line: -1 to 1
const wobble = (t, seed) => {
  const i = Math.floor(t),
    f = t - i,
    k = f * f * (3 - 2 * f);
  return (hash(i + seed * 57.3) * (1 - k) + hash(i + 1 + seed * 57.3) * k) * 2 - 1;
};

export const oval = (x, y, rx, ry = rx, turn = 0, n = 18, power = 2) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU,
      c = Math.cos(a),
      s = Math.sin(a),
      px = Math.sign(c) * Math.abs(c) ** (2 / power) * rx,
      py = Math.sign(s) * Math.abs(s) ** (2 / power) * ry;
    return [x + px * Math.cos(turn) - py * Math.sin(turn), y + px * Math.sin(turn) + py * Math.cos(turn)];
  });

// a soft line through points
export function soften(p, closed, gap = 5) {
  const n = p.length,
    out = [],
    at = (i) => (closed ? p[(i + n) % n] : p[Math.min(n - 1, Math.max(0, i))]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1),
      b = at(i),
      c = at(i + 1),
      d = at(i + 2),
      steps = Math.max(1, Math.min(14, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / gap)));
    for (let j = 0; j < steps; j++) {
      const t = j / steps,
        q = (k) =>
          0.5 *
          (2 * b[k] +
            (c[k] - a[k]) * t +
            (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
            (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
      out.push([q(0), q(1)]);
    }
  }
  if (!closed) out.push(p[n - 1]);
  return out;
}

// the curve a rope makes: close to its points, never a corner. n: how many pieces for each stretch
export function flow(p, n = 4) {
  const last = p.length - 1,
    out = [],
    beyond = (a, b) => [2 * a[0] - b[0], 2 * a[1] - b[1]],
    at = (i) => (i < 0 ? beyond(p[0], p[1]) : i > last ? beyond(p[last], p[last - 1]) : p[i]);
  for (let i = 0; i < last; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n,
        s = 1 - t,
        w = [s * s * s, 3 * t * t * t - 6 * t * t + 4, 3 * s * s * s - 6 * s * s + 4, t * t * t];
      out.push([0, 1].map((k) => (a[k] * w[0] + b[k] * w[1] + c[k] * w[2] + d[k] * w[3]) / 6));
    }
  }
  out.push(p[last]);
  return out;
}

export class Pen {
  constructor(ctx) {
    this.ctx = ctx;
    this.tracing = 0; // which drawing this is: every one is traced again
    this.nib = 2.6; // how wide a normal line is, in pixels
    this.seed = 0;
    this.m = [1, 0, 0, 1, 0, 0];
    this.kept = [];
    this.face = 'serif'; // the typeface that write() uses
  }
  get size() {
    return Math.sqrt(Math.abs(this.m[0] * this.m[3] - this.m[1] * this.m[2]));
  }
  // everything until pop() is moved, turned and stretched
  push(x, y, turn = 0, sx = 1, sy = sx) {
    const [a, b, c, d, e, f] = this.m,
      k = Math.cos(turn),
      s = Math.sin(turn);
    this.kept.push(this.m);
    this.m = [
      (a * k + c * s) * sx,
      (b * k + d * s) * sx,
      (c * k - a * s) * sy,
      (d * k - b * s) * sy,
      a * x + c * y + e,
      b * x + d * y + f,
    ];
  }
  pop() {
    this.m = this.kept.pop();
  }
  to([x, y]) {
    const m = this.m;
    return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  }
  boil(p, closed, amount) {
    const s = ++this.seed * 7.7 + this.tracing * 131.3,
      n = p.length,
      wide = closed ? Math.max(3, Math.round(n / 9)) : n / 9;
    return p.map(([x, y], i) => {
      const t = (i / n) * wide,
        blend = closed ? i / n : 0, // the end of a closed line meets its beginning
        w = (k) => wobble(t, s + k) * (1 - blend) + (closed ? wobble(t - wide, s + k) * blend : 0);
      return [x + w(1) * amount, y + w(2) * amount];
    });
  }
  trace(p, close = true) {
    const c = this.ctx;
    c.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]);
    if (close) c.closePath();
  }
  // a painted shape with a line round it. holes: more outlines, cut out of it
  shape(points, { fill, line = 1, holes = [], soft = true, ink = PAINT.ink, under = 1 } = {}) {
    const c = this.ctx,
      all = [points, ...holes].map((q) => {
        const p = q.map((v) => this.to(v));
        return this.boil(soft ? soften(p, true) : p, true, this.nib * 0.13);
      });
    if (fill) {
      const off = this.nib * 0.16;
      c.fillStyle = fill;
      c.beginPath();
      for (const p of all) this.trace(p.map(([x, y]) => [x - off, y - off * 0.7]));
      c.fill('evenodd');
    }
    if (!line) return;
    c.fillStyle = ink;
    c.beginPath();
    all.forEach((p, k) => {
      let area = 0;
      for (let i = 0, n = p.length; i < n; i++) {
        const a = p[i],
          b = p[(i + 1) % n];
        area += a[0] * b[1] - b[0] * a[1];
      }
      const way = (area > 0 ? 1 : -1) * (k ? -1 : 1),
        [out, inn] = this.sides(p, true, (nx, ny, i) => {
          const w = 0.66 + (0.62 * Math.max(0, ny * way) + 0.2 * Math.max(0, nx * way)) * under;
          return this.nib * line * w * (1 + 0.16 * wobble(i / 9, this.seed + this.tracing * 3.1)) * 0.5;
        });
      this.trace(out);
      this.trace(inn.reverse());
    });
    c.fill();
  }
  // the dark on the ground under somebody, w to either side
  shade(x, y, w) {
    const c = this.ctx,
      [a, b] = this.to([x, y]),
      k = this.size;
    c.fillStyle = 'rgba(20,12,8,.34)';
    for (const s of [1, 0.72]) {
      c.beginPath();
      c.ellipse(a, b, w * k * s, w * k * 0.1 * s, 0, 0, 7);
      c.fill();
    }
  }
  // whatever paint() draws is only seen inside this outline
  clip(points, paint, soft = true) {
    const c = this.ctx,
      p = points.map((v) => this.to(v));
    c.save();
    c.beginPath();
    this.trace(soft ? soften(p, true) : p);
    c.clip();
    paint();
    c.restore();
  }
  // words in the film's own letters, set in the middle of x, y
  write(text, x, y, size, { fill = PAINT.ink, wide = 1e9, font, weight = 400, line = 0, turn = 0 } = {}) {
    const c = this.ctx;
    c.save();
    c.transform(...this.m);
    c.translate(x, y);
    c.rotate(turn);
    c.font = `${weight} ${size}px ${font ?? this.face}`;
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.lineJoin = 'round';
    const w = c.measureText(text).width;
    if (w > wide) c.scale(wide / w, wide / w);
    if (line) {
      c.lineWidth = line;
      c.strokeStyle = PAINT.ink;
      c.strokeText(text, 0, 0);
    }
    c.fillStyle = fill;
    c.fillText(text, 0, 0);
    c.restore();
  }
  // the two edges of a line of changing width
  sides(p, closed, wide) {
    const n = p.length,
      a = [],
      b = [];
    for (let i = 0; i < n; i++) {
      const q = closed ? p[(i + n - 1) % n] : p[Math.max(0, i - 1)],
        r = closed ? p[(i + 1) % n] : p[Math.min(n - 1, i + 1)];
      let nx = r[1] - q[1],
        ny = q[0] - r[0];
      const l = Math.hypot(nx, ny) || 1;
      nx /= l;
      ny /= l;
      const w = wide(nx, ny, i, n);
      a.push([p[i][0] + nx * w, p[i][1] + ny * w]);
      b.push([p[i][0] - nx * w, p[i][1] - ny * w]);
    }
    return [a, b];
  }
  // an open stroke, tapered: ends says how much of its width is left at the beginning and at the end
  stroke(points, { line = 1, ink = PAINT.ink, soft = true, ends = [0.1, 0.1], reach = 0.3 } = {}) {
    let p = points.map((v) => this.to(v));
    p = this.boil(soft ? soften(p, false) : p, false, this.nib * 0.1);
    const [a, b] = this.sides(p, false, (nx, ny, i, n) => {
        const t = i / (n - 1),
          k = Math.min(
            1,
            ends[0] + (1 - ends[0]) * Math.min(1, t / reach) ** 0.7,
            ends[1] + (1 - ends[1]) * Math.min(1, (1 - t) / reach) ** 0.7,
          );
        return this.nib * line * k * 0.55;
      }),
      c = this.ctx;
    c.fillStyle = ink;
    c.beginPath();
    this.trace([...a, ...b.reverse()]);
    c.fill();
  }
  // round things in a row: fingers, hoses. list: [{ p: points, r: one radius or one for each point }]. One line goes round all of them
  tubes(list, { fill, line = 1, ink = PAINT.ink } = {}) {
    const c = this.ctx,
      k = this.size,
      w = this.nib * line,
      ready = list.map(({ p, r }) => [p.map((v) => this.to(v)), r]);
    c.lineCap = c.lineJoin = 'round';
    for (const grow of [w * 0.84, 0]) {
      const off = grow ? 0 : -w * 0.17;
      c.strokeStyle = grow ? ink : fill;
      for (const [p, r] of ready) this.run(p, (i) => (Array.isArray(r) ? r[i] : r) * k + grow, off);
    }
  }
  // points joined by round strokes; neighbours of nearly the same width go in one stroke
  run(p, r, off = 0) {
    const c = this.ctx;
    let i = 0;
    if (p.length === 1) p = [p[0], [p[0][0] + 0.01, p[0][1]]];
    while (i < p.length - 1) {
      const w = (r(i) + r(Math.min(i + 1, p.length - 1))) / 2;
      c.beginPath();
      c.moveTo(p[i][0] + off, p[i][1] + off);
      do {
        i++;
        c.lineTo(p[i][0] + off, p[i][1] + off);
      } while (i < p.length - 1 && Math.abs((r(i) + r(i + 1)) / 2 - w) < w * 0.05);
      c.lineWidth = Math.max(0.01, w * 2);
      c.stroke();
    }
  }
}
