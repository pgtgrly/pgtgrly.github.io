/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One pigment on one sheet: white means a lot of it. Paint is blown, rubbed or drawn with a burnt stick, and none of the
// three ends in a clean edge. The stone's own grain does the rest, in stone/paint.js.
export const rng = (seed) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
// a smooth line through points
export function curve(pts, n = 10, closed = false) {
  const out = [];
  const N = pts.length;
  const at = (i) => (closed ? pts[((i % N) + N) % N] : pts[Math.min(N - 1, Math.max(0, i))]);
  const mid = (a, b, c, d, t) =>
    0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < n; k++) out.push([0, 1].map((j) => mid(a[j], b[j], c[j], d[j], k / n)));
  }
  if (!closed) out.push(pts[N - 1]);
  return out;
}
const long = (pts) => {
  let far = 0;
  return pts.map((p, i) => (far += i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0));
};

export class Sheet {
  // box: what it shows, [left, bottom, width, height], in the units of whatever is painted on it
  constructor(w, box, seed = 1) {
    this.box = box;
    this.k = w / box[2];
    this.w = w;
    this.h = Math.round(box[3] * this.k);
    this.c =
      typeof document === 'undefined'
        ? new OffscreenCanvas(w, this.h)
        : Object.assign(document.createElement('canvas'), { width: w, height: this.h });
    this.x = this.c.getContext('2d', { willReadFrequently: true });
    this.x.fillStyle = '#000';
    this.x.fillRect(0, 0, w, this.h);
    this.x.lineJoin = this.x.lineCap = 'round';
    this.r = rng(seed);
  }
  px(x, y) {
    return [(x - this.box[0]) * this.k, this.h - (y - this.box[1]) * this.k];
  }
  path(pts, closed = true) {
    this.x.beginPath();
    pts.forEach((p, i) => this.x[i ? 'lineTo' : 'moveTo'](...this.px(p[0], p[1])));
    if (closed) this.x.closePath();
  }
  dot(x, y, size, much) {
    const [a, b] = this.px(x, y);
    this.x.globalAlpha = much;
    this.x.beginPath();
    this.x.arc(a, b, Math.max(0.55, size * this.k), 0, 7);
    this.x.fill();
  }
  // Softening goes over all of the sheet that may be painted on, so allow only the part round this shape
  around(pts, soft, gap = 0) {
    const { x } = this,
      at = pts.map((p) => this.px(p[0], p[1])),
      m = (soft * 3 + gap) * this.k + 2,
      [a, b] = [0, 1].map((i) => Math.floor(Math.min(...at.map((q) => q[i])) - m)),
      [c, d] = [0, 1].map((i) => Math.ceil(Math.max(...at.map((q) => q[i])) + m));
    x.beginPath();
    x.rect(a, b, c - a, d - b);
    x.clip();
  }
  // a filled shape whose edge is `soft` wide
  fill(pts, much, soft = 0.012, color = '#fff') {
    const x = this.x;
    x.save();
    this.around(pts, soft);
    if ('filter' in x) x.filter = `blur(${(soft * this.k).toFixed(2)}px)`;
    else {
      x.shadowColor = x.fillStyle;
      x.shadowBlur = soft * this.k;
    }
    x.globalAlpha = much;
    if (!('filter' in x)) x.shadowColor = color;
    x.fillStyle = color;
    this.path(pts);
    x.fill();
    x.restore();
  }
  // paint blown from the mouth: a soft middle, and fine drops that thin out up to `far` beyond the edge
  blow(pts, much, far = 0.05, drops = 900) {
    this.fill(pts, much, far * 0.3);
    const L = long(pts);
    const all = L.at(-1);
    const { x, r } = this;
    x.fillStyle = '#fff';
    for (let i = 0, k = 0; i < drops; i++) {
      const s = r() * all;
      for (k = 0; k < L.length - 2 && L[k + 1] < s; k++);
      const [p, q] = [pts[k], pts[k + 1]];
      const f = (s - L[k]) / (L[k + 1] - L[k] || 1);
      const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
      const d = Math.hypot(dx, dy) || 1;
      const out = (r() * r() * r() * 1.3 - 0.1) * far * (r() < 0.5 ? -1 : 1);
      this.dot(
        p[0] + dx * f + (dy / d) * out,
        p[1] + dy * f - (dx / d) * out,
        0.0012 + r() * 0.0022,
        0.35 + r() * 0.5,
      );
    }
    x.globalAlpha = 1;
  }
  // bare rock again. gap: how far beyond the shape
  clear(pts, gap = 0, soft = 0.004) {
    const x = this.x;
    x.save();
    this.around(pts, soft, gap);
    if ('filter' in x) x.filter = `blur(${(soft * this.k).toFixed(2)}px)`;
    else {
      x.shadowColor = x.fillStyle;
      x.shadowBlur = soft * this.k;
    }
    x.fillStyle = x.strokeStyle = '#000';
    x.lineWidth = gap * 2 * this.k;
    this.path(pts);
    x.fill();
    if (gap) x.stroke();
    x.restore();
  }
  // a line with a burnt stick. press(u): how hard at u, 0 to 1 along it; it skips where the hand is light
  line(pts, width, press = () => 1, much = 0.9) {
    const { x, r } = this;
    const L = long(pts);
    const far = L.at(-1);
    const [a, b, c] = [r() * 9, r() * 9, r() * 9];
    const step = Math.max(0.55 / this.k, width * 0.1);
    x.save();
    x.fillStyle = '#fff';
    for (let s = 0, i = 0; s <= far; s += step) {
      while (i < L.length - 2 && L[i + 1] < s) i++;
      const f = (s - L[i]) / (L[i + 1] - L[i] || 1);
      const wave = Math.sin(s * 29 + a) * 0.5 + Math.sin(s * 71 + b) * 0.3 + Math.sin(s * 163 + c) * 0.2;
      const p = press(s / far) * (0.86 + 0.34 * wave);
      if (p < 0.16) continue;
      const w = width * Math.min(1.25, p);
      const [px, py] = [
        pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f + Math.sin(s * 23 + c) * width * 0.16,
        pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f + Math.sin(s * 19 + b) * width * 0.16,
      ];
      // the stick has a rough end: a few hard places, not one round tip
      for (let k = 0; k < 3; k++)
        this.dot(
          px + (r() - 0.5) * w * 0.7,
          py + (r() - 0.5) * w * 0.7,
          w * (0.16 + r() * 0.2),
          much * (0.25 + 0.5 * p * r()),
        );
    }
    x.restore();
  }
  // many short strokes of hair. at(i): [x, y, direction, length]
  hair(n, at, width, much = 0.7) {
    for (let i = 0; i < n; i++) {
      const [x, y, dir, l] = at(i / n, this.r);
      const bend = (this.r() - 0.5) * 0.5;
      this.line(
        curve(
          [
            [x, y],
            [x + Math.cos(dir) * l * 0.5, y + Math.sin(dir) * l * 0.5],
            [x + Math.cos(dir + bend) * l, y + Math.sin(dir + bend) * l],
          ],
          5,
        ),
        width,
        (u) => 1 - u * 0.8,
        much,
      );
    }
  }
  // worn places: big soft patches where most of the paint has gone
  wear(n, size, much = 0.5) {
    const { x, r } = this;
    for (let i = 0; i < n; i++) {
      const [a, b] = [r() * this.w, r() * this.h];
      const s = size * this.k * (0.5 + r());
      const g = x.createRadialGradient(a, b, 0, a, b, s);
      g.addColorStop(0, `rgba(0,0,0,${much * (0.4 + 0.6 * r())})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g;
      x.fillRect(a - s, b - s, s * 2, s * 2);
    }
  }
  grey() {
    const { data } = this.x.getImageData(0, 0, this.w, this.h);
    const out = new Uint8Array(data.length / 4);
    for (let i = 0; i < out.length; i++) out[i] = data[i * 4];
    return out;
  }
}
