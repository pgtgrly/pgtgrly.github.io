/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The far end of everything: galaxies on threads, one small rock, and a dog who is still waiting for the ball.
import {
  TAU,
  bend,
  between,
  clamp,
  disc,
  glow,
  line,
  lump,
  mix,
  oval,
  slab,
  soft,
  step,
  thin,
} from './draw.js';
import { EDGE as K } from './colours.js';
import { night, pinwheel } from './space.js';
import { botch } from './botch.js';
import { fetch } from './fetch.js';
import { light, trail } from './light.js';
import { chair, parasol } from './sun.js';

const THROW = 2.6; // seconds a throw takes
const SWING = 0.55; // of them until the ball leaves the hand
const TONES = [
  ['#ff8fc4', '#c98bff', '#fff0cf'],
  ['#7fd4ff', '#5f8bff', '#eafcff'],
  ['#ffc27a', '#ff7a8a', '#fffbe0'],
];

export const NEAREST = 5; // the zoom that this place begins with

export class Edge {
  thrown = Infinity;

  size(s) {
    const f = this.free,
      w = this.words,
      n = s.phone ? 17 : 32;
    this.rock = s.phone
      ? [f.x + f.w * 0.52, f.y + f.h * 0.8, f.w * 0.36]
      : [f.x + f.w * 0.6, s.H * 0.8, Math.min(f.w * 0.3, s.H * 0.33)];
    this.knots = [];
    for (let i = 1; this.knots.length < n && i < 900; i++) {
      const x = between(i * 3, -0.04, 1.04) * s.W,
        y = between(i * 7, -0.02, 1.02) * s.H;
      if (x > w.x - 34 * s.e && x < w.x + w.w && y > w.y - 34 * s.e && y < w.y + w.h + 34 * s.e) continue; // nothing behind the words
      if (this.knots.some((k) => Math.hypot(k.x - x, k.y - y) < (s.phone ? 78 : 150) * s.e)) continue;
      this.knots.push({
        x,
        y,
        r: between(i * 5, 15, 40) * s.e * (s.phone ? 0.72 : 1),
        i: this.knots.length,
        awake: 0,
      });
    }
    this.threads = [];
    for (const a of this.knots)
      for (const b of [...this.knots]
        .sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))
        .slice(1, 4))
        if (a.i < b.i || !this.threads.some((t) => t.a === b && t.b === a)) this.threads.push({ a, b });
    this.away = this.ball ? this.away : 0;
    this.ball = [s.W * 0.5, s.H * 0.3];
    this.trace = [];
  }
  throw() {
    if (this.thrown > THROW) this.thrown = 0;
  }

  tick(s, dt) {
    this.thrown += dt;
    this.away += dt;
    // it gets smaller and smaller, on the way to nowhere in particular
    const [rx, ry] = this.rock,
      k = (this.away * 0.05) % 1,
      hand = this.hand ?? [rx, ry],
      free = [
        mix(rx - this.sizeOf() * 0.5, s.phone ? s.W * 0.16 : s.W * 0.4, k) +
          Math.sin(this.away * 0.7) * 30 * s.e,
        mix(ry - this.sizeOf() * 1.7, s.H * 0.12, k) + Math.cos(this.away * 0.9) * 18 * s.e,
      ],
      wish =
        this.thrown < SWING
          ? hand
          : this.thrown < THROW
            ? [
                hand[0] - (this.thrown - SWING) * s.W * 0.6,
                hand[1] - (this.thrown - SWING) * s.H * 0.9 + (this.thrown - SWING) ** 2 * s.H * 0.2,
              ]
            : (s.pointer ?? free),
      quick = this.thrown < THROW ? 14 : 2.2;
    for (const i of [0, 1]) this.ball[i] += (wish[i] - this.ball[i]) * (1 - Math.exp(-dt * quick));
    this.small = s.pointer || this.thrown < THROW ? 1 : mix(0.95, 0.4, k);
    this.trace.push([...this.ball]);
    if (this.trace.length > 22) this.trace.shift();
    for (const q of this.knots) {
      const near = clamp(1 - Math.hypot(q.x - this.ball[0], q.y - this.ball[1]) / (190 * s.e));
      q.awake += (near - q.awake) * (1 - Math.exp(-dt * (near > q.awake ? 6 : 0.7)));
    }
  }
  sizeOf() {
    return this.rock[2] * 0.82;
  }

  // the galaxy that you came out of, and where it is at this zoom
  ours(s, zoom) {
    const q = this.knots.reduce((a, b) =>
        Math.hypot(b.x - s.W / 2, b.y - s.H / 2) < Math.hypot(a.x - s.W / 2, a.y - s.H / 2) ? b : a,
      ),
      k = clamp((zoom - 1) / (NEAREST - 1));
    return { q, x: mix(q.x, s.W / 2, k), y: mix(q.y, s.H / 2, k), r: q.r * zoom, tones: TONES[q.i % 3] };
  }

  // `zoom` is how near one of the galaxies still is, `rise` how far the rock has to come up,
  // `threads` how much there is of them
  draw(c, s, { zoom = 1, rise = 0, threads = 1 } = {}) {
    const t = s.time;
    night(c, s, 0, K, { ...this.words, y: this.words.y + this.below - this.lift });
    c.save();
    c.translate(0, -this.lift);
    if (zoom > 1) {
      const { q, x, y } = this.ours(s, zoom);
      c.translate(x, y);
      c.scale(zoom, zoom);
      c.translate(-q.x, -q.y);
    }
    this.web(c, s, t, threads);
    c.restore();
    if (rise > 0) {
      c.save();
      c.translate(0, rise * s.H * 0.9);
      this.end(c, s, t);
      c.restore();
      return;
    }
    c.save();
    c.translate(0, -this.lift);
    trail(c, this.trace, 9 * s.e * this.small);
    if (this.thrown >= SWING) light(c, ...this.ball, 13 * s.e * this.small, t);
    this.end(c, s, t);
    c.restore();
  }

  web(c, s, t, seen) {
    for (const [i, { a, b }] of this.threads.entries()) {
      const far = Math.hypot(b.x - a.x, b.y - a.y),
        n = Math.round(far / (9 * s.e)),
        wake = Math.max(a.awake, b.awake),
        lean = between(i, -0.16, 0.16) * far;
      c.fillStyle = thin(K.web[i % 3], (0.34 + 0.6 * wake) * seen);
      c.beginPath();
      for (let k = 1; k < n; k++) {
        const u = k / n,
          arc = Math.sin(u * Math.PI) * lean,
          x = mix(a.x, b.x, u) - ((b.y - a.y) / far) * arc + between(k + i * 31, -5, 5) * s.e,
          y = mix(a.y, b.y, u) + ((b.x - a.x) / far) * arc + between(k * 3 + i * 17, -5, 5) * s.e,
          r = between(k * 7 + i, 0.9, 2.5) * s.e * (1 + wake * 0.5);
        c.moveTo(x + r, y);
        c.arc(x, y, r, 0, TAU);
      }
      c.fill();
    }
    for (const q of this.knots) {
      if (q.awake > 0.04) glow(c, q.x, q.y, q.r, '#ffd98a', { steps: 3, strength: 0.13 * q.awake, far: 2.2 });
      pinwheel(c, q.x, q.y, q.r * (1 + q.awake * 0.22), q.i, t * (1 + q.awake * 3), TONES[q.i % 3]);
    }
  }

  // the last rock, and all they brought
  end(c, s, t) {
    const [x, y, r] = this.rock,
      z = this.sizeOf(),
      dy = Math.sin(t * 0.6) * r * 0.02;
    c.save();
    c.translate(x, y + dy);
    c.fillStyle = '#4a37a0';
    soft(c, lump(0, r * 0.5, r * 1.18, 4, { wild: 0.07, n: 11, flat: 0.62 }));
    c.fill();
    c.fillStyle = '#6a52c9';
    soft(c, lump(-r * 0.05, r * 0.42, r * 1.1, 4, { wild: 0.07, n: 11, flat: 0.52 }));
    c.fill();
    oval(c, 0, r * 0.02, r * 1.02, r * 0.13, '#8a72e6');
    for (const [a, b, k] of [
      [-0.62, 0.5, 0.11],
      [0.2, 0.72, 0.14],
      [0.7, 0.42, 0.09],
      [-0.15, 0.4, 0.06],
    ]) {
      oval(c, a * r, b * r, k * r, k * r * 0.66, '#5642b4');
      oval(c, a * r + k * r * 0.12, b * r + k * r * 0.14, k * r * 0.74, k * r * 0.46, '#4a37a0');
    }
    // a lamp, so that it knows the way back
    line(
      c,
      [
        [r * 0.93, r * 0.03],
        [r * 0.93, -r * 0.72],
      ],
      r * 0.03,
      '#2b2560',
    );
    bend(c, [r * 0.93, -r * 0.72], [r * 0.93, -r * 0.86], [r * 0.8, -r * 0.84], r * 0.03, '#2b2560');
    glow(c, r * 0.79, -r * 0.78, r * 0.06, '#ffe08a', {
      steps: 4,
      strength: 0.13,
      far: 4 + 0.2 * Math.sin(t * 2),
    });
    disc(c, r * 0.79, -r * 0.78, r * 0.055, '#fff6c9');
    // the chair came along
    const swing = this.thrown < THROW ? this.thrown : -1,
      up =
        swing >= 0
          ? swing < SWING
            ? mix(0, 1, step(0, SWING * 0.7, swing))
            : 1 - step(SWING, SWING + 0.5, swing)
          : 0,
      at = r * 0.36;
    c.save();
    c.translate(at, 0);
    parasol(c, z * 0.9, t);
    chair(c, z * 0.9);
    c.restore();
    const reach =
      swing >= 0 ? [mix(-0.36, 0.1, up), mix(-0.2, -1.02, up)] : [-0.33, -0.12 + Math.sin(t * 1.4) * 0.01];
    this.hand = [x + at + reach[0] * z * 0.92, y + dy - z * 0.1 + reach[1] * z * 0.92];
    botch(c, {
      x: at + z * 0.02,
      y: -z * 0.1,
      size: z * 0.92,
      time: t,
      legs: 'out',
      flip: false,
      turn: -0.08,
      look: [-0.8, swing >= 0 ? -0.8 : -0.35],
      mood: swing >= 0 ? 'glad' : 'calm',
      hands: [reach, [0.27, -0.16]],
      before: (k) => swing >= 0 && swing < SWING && light(k, reach[0], reach[1] - 0.06, 0.05, t),
    });
    this.crate(c, r * 0.02, r * 0.035, z * 0.4, t);
    // and he sits, and looks
    const off = swing > SWING ? swing - SWING : 0,
      dog = z * 0.72;
    if (off)
      fetch(c, {
        x: -r * 0.6 - off * r * 1.5,
        y: r * 0.02 - Math.sin(Math.min(1, off) * 2.2) * r * 0.6,
        size: dog,
        pose: 'leap',
        time: t,
        flip: true,
        glad: true,
        turn: 0.2,
      });
    else
      fetch(c, {
        x: -r * 0.6,
        y: r * 0.05,
        size: dog,
        pose: swing >= 0 ? 'stand' : 'sit',
        time: t,
        flip: true,
        glad: swing >= 0,
      });
    c.restore();
  }

  // he had more of them all along
  crate(c, x, y, w, t) {
    for (const [i, [a, b]] of [
      [-0.3, -0.62],
      [0.02, -0.7],
      [0.32, -0.62],
      [-0.14, -0.88],
      [0.18, -0.9],
    ].entries())
      light(c, x + a * w, y + b * w + Math.sin(t * 2 + i) * w * 0.012, w * 0.15, t + i * 1.3, {
        look: [-0.6, -0.3],
      });
    slab(c, x - w * 0.56, y - w * 0.56, w * 1.12, w * 0.56, w * 0.05, '#b5613f');
    for (let i = 0; i < 3; i++)
      slab(
        c,
        x - w * 0.56,
        y - w * (0.55 - i * 0.19),
        w * 1.12,
        w * 0.15,
        w * 0.03,
        i % 2 ? '#e0914f' : '#d9824f',
      );
    for (const k of [-0.5, 0.4]) slab(c, x + k * w, y - w * 0.58, w * 0.1, w * 0.58, w * 0.03, '#c26f3f');
  }
}
