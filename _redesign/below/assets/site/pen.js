/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pen and the brush. Things are drawn once, big, on a canvas, and what is put down there isn't colour yet:
// red is how light the paint is (0 is ink), green how much a lamp catches it, blue what shines by itself. The colours come from the place (paint.js).
import { rng } from './kit/shape.js';
import { hook, ring, TAU } from './curve.js';

const LIGHT = [0.42, -0.9]; // where the light comes from on everything: above, a little to the right
const PI_ONE = 0.8; // how far the brush may turn from one thing to the next
const byte = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
export const paint = (tone, lit = 0, glow = 0, a = 1) =>
  `rgba(${byte(tone)},${byte(lit)},${byte(glow)},${a})`;

export class Pen {
  // `ctx` is set up so that one unit is one unit of the place
  constructor(ctx, seed = 1) {
    this.c = ctx;
    this.r = rng(seed);
    this.wave = Array.from({ length: 256 }, () => this.r() * 2 - 1);
  }
  // the crew bring colours of their own and answer this differently
  paint(tone, lit, glow, a) {
    return paint(tone, lit, glow, a);
  }
  // soft noise along a line
  soft(s) {
    const i = Math.floor(s);
    const t = s - i;
    const k = t * t * (3 - 2 * t);
    return this.wave[i & 255] * (1 - k) + this.wave[(i + 1) & 255] * k;
  }
  between(a, b) {
    return a + (b - a) * this.r();
  }
  pick(list) {
    return list[Math.floor(this.r() * list.length)];
  }
  // a hand is never quite straight
  shake(pts, by = 0.008) {
    if (!by) return pts;
    const o = this.r() * 200;
    let s = 0;
    return pts.map((p, i) => {
      const q = pts[Math.max(0, i - 1)];
      const n = pts[Math.min(pts.length - 1, i + 1)];
      s += Math.hypot(p[0] - q[0], p[1] - q[1]);
      const l = Math.hypot(n[0] - q[0], n[1] - q[1]) || 1;
      const d = by * (this.soft(o + s * 2.3) + 0.45 * this.soft(o + 90 + s * 8));
      return [p[0] - ((n[1] - q[1]) / l) * d, p[1] + ((n[0] - q[0]) / l) * d, p[2] ?? 1];
    });
  }
  way(pts) {
    const { c } = this;
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  }
  static round(pts) {
    let a = 0;
    for (let i = 0; i < pts.length; i++) {
      const [p, q] = [pts[i], pts[(i + 1) % pts.length]];
      a += p[0] * q[1] - q[0] * p[1];
    }
    return a > 0 ? 1 : -1;
  }
  // one line of ink. Its weight changes along the way, and round a shape (`side`) it is heavy where no light falls
  ink(pts, w = 0.022, { from = 0.25, till = 0.25, side = 0, tone = 0, lit = 0, glow = 0, a = 1 } = {}) {
    const { c } = this;
    const n = pts.length;
    if (n < 2) return this;
    const o = this.r() * 200;
    const [L, R] = [[], []];
    let s = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const q = pts[Math.max(0, i - 1)];
      const e = pts[Math.min(n - 1, i + 1)];
      s += Math.hypot(p[0] - q[0], p[1] - q[1]);
      const l = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1;
      const [nx, ny] = [(e[1] - q[1]) / l, -(e[0] - q[0]) / l];
      const t = i / (n - 1);
      const ends = Math.min(1, from + (1 - from) * t * 6, till + (1 - till) * (1 - t) * 6);
      const lee = side ? 0.42 + 0.95 * Math.max(0, -(nx * LIGHT[0] + ny * LIGHT[1]) * side + 0.15) : 1;
      const h = 0.5 * w * (p[2] ?? 1) * ends * lee * (1 + 0.32 * this.soft(o + s * 3.1));
      L.push([p[0] + nx * h, p[1] + ny * h]);
      R.push([p[0] - nx * h, p[1] - ny * h]);
    }
    this.way(L.concat(R.reverse()));
    c.fillStyle = this.paint(tone, lit, glow, a);
    c.fill();
    return this;
  }
  // a shape: flat paint with one soft change from top to bottom, one hard shadow, a lit edge, and the line round it
  solid(
    pts,
    {
      tone = 0.5,
      foot = tone * 0.62,
      lit = 0.35,
      glow = 0,
      shade = 0.45,
      deep = 0.09,
      rim = 0.7,
      line = 0.026,
      shake = 0.008,
      ticks = 0,
      inside = null,
      wet = 1,
    } = {},
  ) {
    const { c } = this;
    const p = this.shake(pts, shake);
    const side = Pen.round(p);
    let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
    for (const [x, y] of p) {
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
    c.save();
    this.way(p);
    c.closePath();
    c.clip();
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, this.paint(tone, lit, glow));
    g.addColorStop(1, this.paint(foot, lit * 0.45, glow));
    c.fillStyle = g;
    c.fillRect(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2);
    if (wet) this.wet(x0, y0, x1, y1, tone, lit, glow, wet);
    inside?.(this);
    if (shade) {
      // what is left of the shape when it is pushed towards the light
      c.beginPath();
      c.rect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
      p.forEach(([x, y], i) => {
        const [a, b] = [x + LIGHT[0] * deep, y + LIGHT[1] * deep];
        if (i) c.lineTo(a, b);
        else c.moveTo(a, b);
      });
      c.closePath();
      c.fillStyle = this.paint(0.02, 0, 0, shade);
      c.fill('evenodd');
    }
    if (rim) {
      c.lineWidth = line * 2.6 + 0.012;
      c.strokeStyle = this.paint(1, 1, glow, rim);
      c.lineJoin = 'round';
      c.beginPath();
      let on = false;
      for (let i = 1; i < p.length; i++) {
        const [q, e] = [p[i - 1], p[i]];
        const l = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1;
        const up = ((e[1] - q[1]) * LIGHT[0] - (e[0] - q[0]) * LIGHT[1]) / l;
        if (up * side > 0.45) {
          if (!on) c.moveTo(q[0], q[1]);
          c.lineTo(e[0], e[1]);
          on = true;
        } else on = false;
      }
      c.stroke();
    }
    if (ticks) this.ticks(p, side, ticks);
    c.restore();
    if (line) this.ink(p, line, { from: 1, till: 1, side });
    return this;
  }
  // the marks of the brush in a bigger surface: a wide flat one, half dry, pulled mostly across
  wet(x0, y0, x1, y1, tone, lit, glow, much) {
    const { c } = this;
    const [w, h] = [x1 - x0, y1 - y0];
    const n = Math.min(90, Math.round(w * h * 7));
    if (n < 3) return;
    const base = this.r() * PI_ONE - 0.4;
    c.lineCap = 'butt';
    for (let i = 0; i < n; i++) {
      const [x, y] = [x0 + this.r() * w, y0 + this.r() * h];
      const long = Math.min(1.6, this.between(0.25, 0.7) * Math.max(w, h));
      const a = base + this.between(-0.35, 0.35);
      const up = this.r() < 0.5;
      const t = Math.max(0.03, Math.min(1, tone + (up ? 1 : -1) * this.between(0.08, 0.2) * tone * 1.6));
      c.strokeStyle = this.paint(t, lit * (up ? 1.2 : 0.7), glow, 0.2 * much);
      c.lineWidth = this.between(0.05, 0.16) * Math.min(1.4, Math.max(w, h) * 0.7);
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(
        x + Math.cos(a) * long * 0.5,
        y + Math.sin(a) * long * 0.5 - 0.05,
        x + Math.cos(a) * long,
        y + Math.sin(a) * long,
      );
      c.stroke();
    }
  }
  // short strokes along the dark side, as somebody does who likes his pen
  ticks(p, side, many) {
    let s = 0;
    let next = this.between(0.05, 0.3) / many;
    for (let i = 1; i < p.length; i++) {
      const [q, e] = [p[i - 1], p[i]];
      const l = Math.hypot(e[0] - q[0], e[1] - q[1]);
      s += l;
      if (s < next || !l) continue;
      next = s + (this.r() < 0.72 ? this.between(0.03, 0.06) : this.between(0.2, 0.7)) / many;
      const n = [((e[1] - q[1]) / l) * side, (-(e[0] - q[0]) / l) * side];
      if (n[0] * LIGHT[0] + n[1] * LIGHT[1] > 0.1) continue;
      const long = this.between(0.04, 0.13);
      const lean = this.between(-0.15, 0.15);
      this.ink(
        [
          [e[0], e[1]],
          [e[0] - (n[0] - lean * n[1]) * long * 0.5, e[1] - (n[1] + lean * n[0]) * long * 0.5],
          [e[0] - (n[0] - 1.6 * lean * n[1]) * long, e[1] - (n[1] + 1.6 * lean * n[0]) * long],
        ],
        0.016,
        { from: 1, till: 0.05 },
      );
    }
  }
  // the curve, as a bar of iron or a root, with its drop and, if you like, the thorn on its back
  hook(
    x,
    y,
    angle,
    size,
    turn = 1,
    { w = 0.09, tone = 0.4, lit = 0.6, drop = 1.5, thorn = 0, line = 0.02, glow = 0, ...how } = {},
  ) {
    const p = this.shake(hook(x, y, angle, size, turn, how), 0.006);
    const end = p.at(-1);
    const ball = ring(end[0], end[1], w * 0.5 * drop);
    const spike = [];
    if (thorn) {
      const i = Math.round(p.length * 0.5);
      const [a, b] = [p[i], p[i + 3]];
      const d = Math.atan2(b[1] - a[1], b[0] - a[0]) - turn * 0.75;
      const l = w * 3.2 * thorn;
      spike.push(
        a,
        [a[0] + Math.cos(d) * l, a[1] + Math.sin(d) * l],
        p[Math.min(p.length - 1, i + Math.round(p.length * 0.09))],
      );
    }
    const solid = (grow, style) => {
      this.ink(p, w + grow, { from: 1, till: 0.8, ...style });
      if (drop) this.blot(ball, grow, style);
      if (spike.length) this.blot(spike, grow, style);
    };
    solid(line * 2, {});
    solid(0, { tone, lit, glow });
    // the light runs along its upper side
    this.ink(
      p.map(([a, b, k]) => [a + LIGHT[0] * w * 0.22, b + LIGHT[1] * w * 0.22, k]),
      w * 0.24,
      { from: 0.1, till: 0.1, tone: Math.min(1, tone + 0.42), lit: 1, glow, a: 0.85 },
    );
    return p;
  }
  blot(pts, grow, { tone = 0, lit = 0, glow = 0, a = 1 } = {}) {
    const { c } = this;
    this.way(pts);
    c.closePath();
    c.fillStyle = this.paint(tone, lit, glow, a);
    c.fill();
    if (grow) {
      c.lineWidth = grow;
      c.lineJoin = 'round';
      c.strokeStyle = c.fillStyle;
      c.stroke();
    }
    return this;
  }
  // a soft light painted on what is there already
  wash(x, y, rx, ry, { tone = 1, lit = 1, glow = 0, a = 0.5 } = {}) {
    const { c } = this;
    c.save();
    c.globalCompositeOperation = 'source-atop';
    c.translate(x, y);
    c.scale(1, ry / rx);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, this.paint(tone, lit, glow, a));
    g.addColorStop(1, this.paint(tone, lit, glow, 0));
    c.fillStyle = g;
    c.fillRect(-rx, -rx, 2 * rx, 2 * rx);
    c.restore();
    return this;
  }
  dot(x, y, r, style = {}) {
    const { c } = this;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fillStyle = this.paint(style.tone ?? 0, style.lit ?? 0, style.glow ?? 0, style.a ?? 1);
    c.fill();
    return this;
  }
  at(x, y, turn, f, sx = 1, sy = sx) {
    const { c } = this;
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    c.scale(sx, sy);
    f(this);
    c.restore();
    return this;
  }
}
