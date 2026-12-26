/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Working leather. Goat hide scraped until light comes through, cut, dyed, inked and punched, all on small canvases.
// Units: 100 to one unit of the stage, y down, the joint a piece hangs from at 0,0.
import { rng, noise, clamp, mix, TAU } from './kit/shape.js';

export const DYE = {
  black: '#160502',
  soot: '#2a0c05',
  red: '#cf1d10',
  wine: '#8c1208',
  green: '#3f8a22',
  leaf: '#6fa82c',
  blue: '#1f6fae',
  navy: '#0f2f63',
  hide: '#eeb257',
  pale: '#ffe2a2',
  gold: '#ffc23e',
  rose: '#ee6a3c',
  skin: '#e79a4a',
  orange: '#ff5a1f',
  teal: '#138f86',
  ivory: '#ffeccb',
};
const HOLE = '#fff';
let RES = 1;
export const setRes = (v) => {
  RES = v;
};

export function smooth(p, closed = true, n = 7) {
  const o = [],
    L = p.length,
    at = (i) => (closed ? p[(i + L) % L] : p[clamp(i, 0, L - 1)]);
  for (let i = 0; i < (closed ? L : L - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n,
        u = t * t,
        v = u * t;
      o.push(
        [0, 1].map(
          (k) =>
            0.5 *
            (2 * b[k] +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u +
              (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v),
        ),
      );
    }
  }
  if (!closed) o.push(p[L - 1]);
  return o;
}
export const circle = (x, y, r, n = 48, ry = r, a = 0) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i / n) * TAU,
      c = Math.cos(t) * r,
      s = Math.sin(t) * ry;
    return [x + c * Math.cos(a) - s * Math.sin(a), y + c * Math.sin(a) + s * Math.cos(a)];
  });
export const box = (x, y, w, h, r = 0) =>
  r
    ? smooth(
        [
          [x + r, y],
          [x + w - r, y],
          [x + w - r * 0.25, y + r * 0.25],
          [x + w, y + r],
          [x + w, y + h - r],
          [x + w - r * 0.25, y + h - r * 0.25],
          [x + w - r, y + h],
          [x + r, y + h],
          [x + r * 0.25, y + h - r * 0.25],
          [x, y + h - r],
          [x, y + r],
          [x + r * 0.25, y + r * 0.25],
        ],
        true,
        3,
      )
    : [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ];
const area = (P) =>
  P.reduce((s, q, i) => {
    const r = P[(i + 1) % P.length];
    return s + q[0] * r[1] - r[0] * q[1];
  }, 0);
export function inset(P, d) {
  const s = Math.sign(area(P)),
    n = P.length;
  return P.map((q, i) => {
    const a = P[(i + n - 1) % n],
      b = P[(i + 1) % n],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [q[0] - ((b[1] - a[1]) / l) * d * s, q[1] + ((b[0] - a[0]) / l) * d * s];
  });
}
export function walk(P, step, f, closed = true) {
  let need = step / 2,
    n = 0;
  const L = P.length;
  for (let i = 0; i < (closed ? L : L - 1); i++) {
    const a = P[i],
      b = P[(i + 1) % L],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    while (need <= l) {
      const t = need / l;
      f(mix(a[0], b[0], t), mix(a[1], b[1], t), Math.atan2(b[1] - a[1], b[0] - a[0]), n++);
      need += step;
    }
    need -= l;
  }
}
const inside = (P, x, y) => {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [a, b] = P[i],
      [d, e] = P[j];
    if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c;
  }
  return c;
};
const near = (P, x, y, r) => {
  r *= r;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [a, b] = P[i],
      [d, e] = P[j],
      u = d - a,
      v = e - b,
      t = clamp(((x - a) * u + (y - b) * v) / (u * u + v * v || 1)),
      q = x - a - u * t,
      w = y - b - v * t;
    if (q * q + w * w < r) return true;
  }
  return false;
};
export const bounds = (P) =>
  P.reduce(
    (b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)],
    [1e9, 1e9, -1e9, -1e9],
  );

let skins; // what scraping leaves behind: thin and thick places, veins, scratches
const skin = () =>
  (skins ||= (() => {
    const c = document.createElement('canvas'),
      S = 512;
    c.width = c.height = S;
    const x = c.getContext('2d'),
      im = x.createImageData(S, S),
      d = im.data,
      w = (v, k) => {
        const t = (v / S) * TAU;
        return [Math.cos(t) * k, Math.sin(t) * k];
      };
    for (let j = 0; j < S; j++)
      for (let i = 0; i < S; i++) {
        const [a, b] = w(i, 1.1),
          [e, f] = w(j, 1.1),
          v =
            noise(a + 3, b + e * 1.3, f + 5) * 0.6 +
            noise(a * 3.1, b * 3.1 + e * 3.1, f * 3.1 + 9) * 0.3 +
            noise(a * 9, b * 9 + e * 9, f * 9) * 0.18,
          k = clamp(1.03 - Math.max(0, v - 0.38) * 0.72, 0.55, 1),
          q = (j * S + i) * 4;
        d[q] = 255 * k;
        d[q + 1] = 255 * Math.pow(k, 1.5);
        d[q + 2] = 255 * Math.pow(k, 2);
        d[q + 3] = 255;
      }
    x.putImageData(im, 0, 0);
    const R = rng(7);
    x.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      let a = R() * S,
        b = R() * S,
        t = R() * TAU;
      x.strokeStyle = `rgba(90,24,4,${0.1 + R() * 0.16})`;
      x.lineWidth = 0.6 + R() * 1.5;
      x.beginPath();
      x.moveTo(a, b);
      for (let k = 0; k < 14; k++) {
        t += (R() - 0.5) * 1.1;
        a += Math.cos(t) * 11;
        b += Math.sin(t) * 11;
        x.lineTo(a, b);
      }
      x.stroke();
    }
    for (let i = 0; i < 240; i++) {
      const a = R() * S,
        b = R() * S,
        t = -0.5 + R() * 0.5,
        l = 6 + R() * 26;
      x.strokeStyle = `rgba(255,244,214,${0.05 + R() * 0.14})`;
      x.lineWidth = 0.5 + R();
      x.beginPath();
      x.moveTo(a, b);
      x.lineTo(a + Math.cos(t) * l, b + Math.sin(t) * l);
      x.stroke();
    }
    return c;
  })());

export class Hide {
  constructor(c) {
    this.c = c;
    c.lineJoin = c.lineCap = 'round';
  }
  trace(P, closed = true) {
    const c = this.c;
    c.beginPath();
    P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
    if (closed) c.closePath();
    return this;
  }
  // cut a shape, dye it, ink the edge
  cut(P, dye, edge = 4, ink = DYE.black) {
    const c = this.c;
    this.trace(P);
    c.fillStyle = dye;
    c.fill();
    c.save();
    c.clip();
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = c.createPattern(skin(), 'repeat');
    c.setTransform(c.getTransform().scale(0.62));
    c.fill();
    c.restore();
    if (edge) {
      this.trace(P);
      c.strokeStyle = ink;
      c.lineWidth = edge;
      c.stroke();
    }
    return this;
  }
  skin(P) {
    const c = this.c;
    this.trace(P);
    c.save();
    c.clip();
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = c.createPattern(skin(), 'repeat');
    c.setTransform(c.getTransform().scale(0.62));
    c.fill();
    c.restore();
    return this;
  }
  dye(P, d) {
    this.trace(P);
    this.c.fillStyle = d;
    this.c.fill();
    return this;
  }
  line(P, w = 2.2, closed = false, ink = DYE.black) {
    this.trace(P, closed);
    this.c.strokeStyle = ink;
    this.c.lineWidth = w;
    this.c.stroke();
    return this;
  }
  // one punch: dot, petal, moon, tooth, diamond, flower, star
  punch(x, y, a, kind, r, col = HOLE) {
    const c = this.c;
    c.fillStyle = col;
    c.beginPath();
    if (kind === 'dot') {
      c.arc(x, y, r, 0, TAU);
      c.fill();
      return this;
    }
    c.save();
    c.translate(x, y);
    c.rotate(a);
    if (kind === 'petal') {
      c.moveTo(0, -r * 1.7);
      c.quadraticCurveTo(r * 0.95, 0, 0, r * 1.7);
      c.quadraticCurveTo(-r * 0.95, 0, 0, -r * 1.7);
    } else if (kind === 'slit') c.ellipse(0, 0, r * 1.9, r * 0.5, 0, 0, TAU);
    else if (kind === 'moon') {
      c.arc(0, 0, r * 1.35, 0.15 * Math.PI, 0.85 * Math.PI);
      c.quadraticCurveTo(
        0,
        r * 0.35,
        Math.cos(0.15 * Math.PI) * r * 1.35,
        Math.sin(0.15 * Math.PI) * r * 1.35,
      );
    } else if (kind === 'tooth') {
      c.moveTo(-r, r * 0.7);
      c.lineTo(r, r * 0.7);
      c.lineTo(0, -r * 1.1);
    } else if (kind === 'diamond') {
      c.moveTo(0, -r * 1.35);
      c.lineTo(r, 0);
      c.lineTo(0, r * 1.35);
      c.lineTo(-r, 0);
    } else if (kind === 'flower') {
      for (let i = 0; i < 6; i++) {
        const t = (i / 6) * TAU;
        c.moveTo(Math.cos(t) * r * 1.35 + r * 0.5, Math.sin(t) * r * 1.35);
        c.arc(Math.cos(t) * r * 1.35, Math.sin(t) * r * 1.35, r * 0.5, 0, TAU);
      }
      c.moveTo(r * 0.55, 0);
      c.arc(0, 0, r * 0.55, 0, TAU);
    }
    c.fill();
    c.restore();
    return this;
  }
  row(P, step, kind = 'dot', r = 2, closed = false, col, turn = 0) {
    walk(P, step, (x, y, a) => this.punch(x, y, a + turn, kind, r, col), closed);
    return this;
  }
  // fill a shape with punches, keeping clear of its edge
  field(P, gap, kind = 'dot', r = 1.8, { edge = 6, col, turn = 0, alt, skip } = {}) {
    const b = bounds(P),
      h = gap * 0.866;
    let j = 0;
    for (let y = b[1] + h / 2; y < b[3]; y += h, j++)
      for (let x = b[0] + (j % 2 ? gap : gap / 2), i = 0; x < b[2]; x += gap, i++)
        if (inside(P, x, y) && !near(P, x, y, edge) && !skip?.(x, y)) {
          const o = alt && (i + j) % alt.every === 0;
          this.punch(x, y, turn, o ? alt.kind : kind, o ? alt.r : r, o ? (alt.col ?? col) : col);
        }
    return this;
  }
  rosette(x, y, r, n = 8, dye, mid = HOLE) {
    if (dye) this.cut(circle(x, y, r), dye, Math.max(1.6, r * 0.14));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      this.punch(x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58, a + Math.PI / 2, 'petal', r * 0.19);
    }
    if (r > 13) this.row(circle(x, y, r * 0.86), r * 0.24, 'dot', r * 0.045, true);
    return this.punch(x, y, 0, 'dot', r * 0.17, mid);
  }
  // a border strip laid along a path: a dyed ribbon, inked both sides, punched down the middle
  ribbon(
    P,
    w,
    dye,
    { closed = false, kind = 'dot', r = w * 0.2, step = w * 0.8, ink = 2, turn = 0, col } = {},
  ) {
    const c = this.c;
    this.trace(P, closed);
    c.lineCap = 'butt';
    c.strokeStyle = DYE.black;
    c.lineWidth = w + ink * 2;
    c.stroke();
    c.strokeStyle = dye;
    c.lineWidth = w;
    c.stroke();
    c.lineCap = 'round';
    return this.row(P, step, kind, r, closed, col, turn);
  }
}

// make one piece. draw gets a Hide; the box is in its own units
export function piece([x0, y0, x1, y1], draw, { res = 1, pad = 10, front = false, keep = false } = {}) {
  const cv = document.createElement('canvas');
  x0 -= pad;
  y0 -= pad;
  x1 += pad;
  y1 += pad;
  let s = RES * res;
  const big = Math.max((x1 - x0) * s, (y1 - y0) * s);
  if (big > 4000) s *= 4000 / big;
  cv.width = Math.max(4, Math.ceil((x1 - x0) * s));
  cv.height = Math.max(4, Math.ceil((y1 - y0) * s));
  const c = cv.getContext('2d');
  if (!front) {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, cv.width, cv.height);
  }
  c.scale(cv.width / (x1 - x0), cv.height / (y1 - y0));
  c.translate(-x0, -y0);
  draw(new Hide(c));
  return { cv, x: x0, y: y0, w: x1 - x0, h: y1 - y0, front, keep };
}
