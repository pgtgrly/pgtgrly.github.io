/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The painter's box: pigments, a quill, and leaf laid on raised ground. Everything is painted twice at once, on two sheets:
// what colour it is, and what it is made of (red: gold or not, green: how high it stands off the skin).
export const rng = (s) => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const TAU = Math.PI * 2,
  mix = (a, b, t) => a + (b - a) * t,
  clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  smooth = (a, b, x) => {
    x = clamp((x - a) / (b - a));
    return x * x * (3 - 2 * x);
  };
export const PIG = {
  gold: '#d8a13a',
  lapis: '#20418f',
  night: '#14235a',
  sky: '#6f97cf',
  red: '#c4301b',
  wine: '#7a1a14',
  coral: '#ea8157',
  green: '#2c7a50',
  moss: '#174631',
  leaf: '#83b56f',
  rose: '#b75a76',
  blush: '#e4aeb2',
  ochre: '#c08a35',
  straw: '#e8cd8c',
  white: '#f6eedb',
  ink: '#22150e',
  brown: '#7b4a27',
  fur: '#a9743f',
  grey: '#9a948c',
  ash: '#d5cfc2',
  stone: '#e3d3b8',
  plum: '#573567',
  black: '#1a1416',
  lemon: '#f0c94a',
  ice: '#58b4dc',
  navy: '#1c2a63',
};
const MAT = (p) =>
  p === 'gold' ? '#ffc000' : p === 'white' ? '#008c00' : p === 'ink' ? '#003c00' : '#005a00';
export const P = (d) => (d instanceof Path2D ? d : new Path2D(d));
export const canvas = (w, h) => {
  const c = globalThis.OffscreenCanvas
    ? new OffscreenCanvas(w, h)
    : Object.assign(document.createElement('canvas'), { width: w, height: h });
  return c;
};
export class Sheet {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.a = canvas(w, h).getContext('2d', { willReadFrequently: false });
    this.b = canvas(w, h).getContext('2d');
    this.r = rng(7);
    for (const c of [this.a, this.b]) {
      c.lineCap = c.lineJoin = 'round';
    }
  }
  both(f) {
    f(this.a, (p) => PIG[p] || p);
    f(this.b, MAT);
    return this;
  }
  at(x, y, k, rot, f) {
    const kx = Array.isArray(k) ? k[0] : k,
      ky = Array.isArray(k) ? k[1] : k;
    this.both((c) => {
      c.save();
      c.translate(x, y);
      if (rot) c.rotate(rot);
      c.scale(kx, ky);
    });
    f(this);
    return this.both((c) => c.restore());
  }
  clip(d, f, rule = 'nonzero') {
    d = P(d);
    this.both((c) => {
      c.save();
      c.clip(d, rule);
    });
    f(this);
    return this.both((c) => c.restore());
  }
  fill(d, pig, o = {}) {
    d = P(d);
    return this.both((c, k) => {
      if (o.soft && c === this.b) return;
      c.globalAlpha = o.a ?? 1;
      if (o.to && c === this.a) {
        const [x0, y0, x1, y1] = o.g,
          g = c.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, k(pig));
        g.addColorStop(1, k(o.to));
        c.fillStyle = g;
      } else c.fillStyle = k(pig);
      c.fill(d, o.rule || 'nonzero');
      c.globalAlpha = 1;
    });
  }
  line(d, pig, w, o = {}) {
    d = P(d);
    if (pig === 'ink') w *= 0.74;
    return this.both((c, k) => {
      if (o.soft && c === this.b) return;
      c.globalAlpha = o.a ?? 1;
      c.strokeStyle = k(pig);
      c.lineWidth = w;
      if (o.dash) {
        c.setLineDash(o.dash);
      }
      c.stroke(d);
      if (o.dash) c.setLineDash([]);
      c.globalAlpha = 1;
    });
  }
  // the side away from the light goes darker in three thin washes, the side towards it gets a line of white
  model(d, dark, lit, s, o = {}) {
    d = P(d);
    const c = this.a,
      big = 4000;
    c.save();
    c.clip(d);
    const wash = (sx, sy, pig, a) => {
      const q = new Path2D();
      q.rect(-big, -big, big * 2, big * 2);
      q.addPath(d, new DOMMatrix([1, 0, 0, 1, sx, sy]));
      c.globalAlpha = a;
      c.fillStyle = PIG[pig] || pig;
      c.fill(q, 'evenodd');
    };
    for (const i of [1, 0.62, 0.3]) wash(-s * i, -s * i * 0.9, dark, o.a ?? 0.34);
    for (const i of [0.55, 0.28]) wash(s * i, s * i * 0.9, lit, o.b ?? 0.32);
    c.restore();
    c.globalAlpha = 1;
    return this;
  }
  // short strokes of a fine brush, laid along a direction: fur, feathers, grass, folds
  hatch(d, box, n, len, dir, pig, w, o = {}) {
    const [x0, y0, x1, y1] = box,
      r = this.r;
    return this.clip(d, () => {
      const q = new Path2D();
      for (let i = 0; i < n; i++) {
        const x = mix(x0, x1, r()),
          y = mix(y0, y1, r()),
          a = (typeof dir === 'function' ? dir(x, y) : dir) + (r() - 0.5) * 0.35,
          l = len * (0.6 + 0.8 * r());
        q.moveTo(x, y);
        q.quadraticCurveTo(
          x + Math.cos(a) * l * 0.5 - Math.sin(a) * l * 0.1,
          y + Math.sin(a) * l * 0.5 + Math.cos(a) * l * 0.1,
          x + Math.cos(a) * l,
          y + Math.sin(a) * l,
        );
      }
      this.line(q, pig, w, { soft: true, a: o.a ?? 0.6 });
    });
  }
  // a finished shape: pigment, modelling, and a line that is heavier underneath
  shape(d, pig, o = {}) {
    d = P(d);
    const w = (o.w ?? 2.2) * 0.62;
    this.fill(d, pig, o);
    if (pig !== 'gold')
      this.model(d, o.dark || 'ink', o.lit || 'white', o.s ?? 7, {
        a: o.da ?? (o.dark ? 0.34 : 0.13),
        b: o.lb ?? 0.22,
      });
    if (o.in) this.clip(d, o.in);
    this.line(d, 'ink', w);
    if (w > 0.9) {
      const c = this.a;
      c.save();
      c.translate(w * 0.3, w * 0.42);
      c.strokeStyle = PIG.ink;
      c.globalAlpha = 0.75;
      c.lineWidth = w * 0.8;
      c.stroke(d);
      c.restore();
    }
    return this;
  }
  dot(x, y, r, pig, o) {
    const q = new Path2D();
    q.arc(x, y, r, 0, TAU);
    return this.fill(q, pig, o);
  }
  dots(list, r, pig, o) {
    const q = new Path2D();
    for (const [x, y] of list) {
      q.moveTo(x + r, y);
      q.arc(x, y, r, 0, TAU);
    }
    return this.fill(q, pig, o);
  }
}
export const poly = (p, shut) => {
  const q = new Path2D();
  p.forEach((a, i) => (i ? q.lineTo(a[0], a[1]) : q.moveTo(a[0], a[1])));
  if (shut) q.closePath();
  return q;
};
export const curve = (p) => {
  const q = new Path2D();
  q.moveTo(...p[0]);
  for (let i = 1; i < p.length - 1; i++)
    q.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
  q.lineTo(...p.at(-1));
  return q;
};
