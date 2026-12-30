/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The far end of everything: galaxies on threads, one small rock, and a dog who is still waiting for the ball. Some of the
// galaxies stand where the name's letters are, and one after the other they light up.
import person from './words.js';
import {
  TAU,
  bend,
  between,
  blend,
  clamp,
  dice,
  disc,
  figure,
  glow,
  line,
  lump,
  mix,
  oval,
  ring,
  slab,
  soft,
  step,
  thin,
  twinkle,
} from './draw.js';
import { EDGE as K } from './colours.js';
import { linear, orb, plate, radial, spot } from './finish.js';
import { night, pinwheel } from './space.js';
import { botch } from './botch.js';
import { fetch } from './fetch.js';
import { light, trail } from './light.js';
import { chair, parasol } from './sun.js';
import { write } from './letters.js';
import { inkOf } from './gas.js';
import { chain } from './chain.js';
import { LIT } from './moods.js';

const THROW = 2.6; // seconds a throw takes
const SWING = 0.55; // of them until the ball leaves the hand
export const TONES = [
  ['#ff8fc4', '#c98bff', '#fff0cf'],
  ['#7fd4ff', '#5f8bff', '#eafcff'],
  ['#ffc27a', '#ff7a8a', '#fffbe0'],
];
export const GOLD = ['#ffb84a', '#ff9a5a', '#fff6d8']; // the ones that somebody lit

const SEAT = 0.36; // where on the rock the chair is
const BEGUN = 3.9; // how far down the page the first of the name's galaxies lights up
const DAWN = 0.5; // seconds until one that has caught is as bright as it stays

export const NEAREST = 7; // the zoom that this place begins with

export class Edge {
  thrown = Infinity;
  small = 1;

  size(s) {
    const f = this.free,
      w = this.words,
      n = s.phone ? 17 : 32;
    this.rock = s.phone
      ? [f.x + f.w * 0.52, f.y + f.h * 0.86, f.w * 0.29]
      : [s.W * 0.76, s.H * 0.85, Math.min(s.W * 0.2, s.H * 0.27)];
    // the name, out of galaxies. It has the top of the window
    const text = write(person.name.toUpperCase().split(/\s+/)),
      left = s.phone || s.H > 560 ? 0 : w.x + w.w, // in a low window it is beside the words
      m = Math.min(
        ((s.W - left) * (s.phone ? 0.88 : 0.8)) / text.w,
        ((s.H - f.y) * (s.phone ? 0.21 : 0.4)) / text.h,
      ),
      [nx, ny] = [(left + s.W) / 2, f.y + (s.H - f.y) * (s.phone ? 0.17 : 0.285)],
      // two or three beside each other all along the line that a letter is written with
      points = inkOf(text.letters, s.phone ? 0.13 : 0.1).flatMap(([x, y, way], i) =>
        [-1, 1].map((side) => {
          const off = side * between(i * 3 + side, 0.03, 0.115);
          return [x + Math.cos(way + 1.57) * off, y + Math.sin(way + 1.57) * off];
        }),
      );
    this.sky = { x: nx, y: ny, w: (text.w / 2) * m, h: (text.h / 2) * m, m };
    this.name = points.map(([x, y], i) => ({
      x: nx + (x + between(i * 3, -0.02, 0.02)) * m,
      y: ny + (y + between(i * 5, -0.02, 0.02)) * m,
      r: (i % 6 ? between(i * 7, 0.055, 0.1) : between(i * 7, 0.13, 0.19)) * m, // most are far, some are near
      i,
      at: Infinity,
    }));
    this.paths = new Path2D();
    for (const l of text.letters)
      for (const k of l.strokes)
        k.forEach(([x, y], i) => this.paths[i ? 'lineTo' : 'moveTo'](nx + x * m, ny + y * m));
    this.first = this.name.reduce((a, b) =>
      Math.hypot(b.x - nx, b.y - ny) < Math.hypot(a.x - nx, a.y - ny) ? b : a,
    );
    const lit = chain(
      this.name.map((q) => [q.x, q.y]),
      this.first.i,
      { pace: 0.42, sooner: 0.86, far: m * 3.4 },
    );
    for (const { i, t, from } of lit) Object.assign(this.name[i], { at: t, from: this.name[from] });
    this.whole = lit.at(-1).t;
    this.age ??= s.still ? 99 : 0;
    this.knots = [];
    for (let i = 1; this.knots.length < n && i < 900; i++) {
      const x = between(i * 3, -0.04, 1.04) * s.W,
        y = between(i * 7, -0.02, 1.02) * s.H;
      if (x > w.x - 34 * s.e && x < w.x + w.w && y > w.y - 34 * s.e && y < w.y + w.h + 34 * s.e) continue; // nothing behind the words
      if (Math.abs(x - nx) < this.sky.w + m * 0.4 && Math.abs(y - ny) < this.sky.h + m * 0.4) continue; // or behind the name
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
    const was = this.age;
    if (s.still || !s.stops || s.u > BEGUN) this.age += dt;
    else if (s.u < BEGUN - 0.2) this.age = 0;
    if (was < this.whole && this.age >= this.whole)
      document.dispatchEvent(new CustomEvent('noise', { detail: 'bang' }));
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
  // it has left his hand
  get flying() {
    return this.thrown >= SWING;
  }
  sizeOf() {
    return this.rock[2] * 0.82;
  }

  // the galaxy that you came out of, and where it is at this zoom: it is the first of the name's to light up
  ours(s, zoom) {
    const q = this.first,
      k = clamp((zoom - 1) / (NEAREST - 1));
    return { q, x: mix(q.x, s.W / 2, k), y: mix(q.y, s.H / 2, k), r: q.r * zoom, tones: TONES[q.i % 3] };
  }

  // `zoom` is how near one of the galaxies still is, `rise` how far the rock has to come up,
  // `threads` how much there is of them
  draw(c, s, { zoom = 1, rise = 0, threads = 1 } = {}) {
    const { near, fire, time: t } = s,
      all = clamp(this.age / this.whole);
    night(c, s, 0, K, { ...this.words, y: this.words.y + this.below - this.lift });
    const { q, x, y } = this.ours(s, zoom);
    for (const k of new Set([c, fire])) {
      k.save();
      k.translate(0, -this.lift);
      if (zoom > 1) {
        k.translate(x, y);
        k.scale(zoom, zoom);
        k.translate(-q.x, -q.y);
      }
    }
    this.web(c, s, t, threads);
    this.gas(c, all ** 3);
    this.letters(c, fire, t);
    this.yours(c, fire, s, t);
    if (zoom === 1) this.shake(c, fire);
    for (const k of new Set([c, fire])) k.restore();
    for (const k of new Set([c, near, fire])) {
      k.save();
      k.translate(0, rise ? rise * s.H * 0.9 : -this.lift);
    }
    if (!rise) {
      trail(c, this.trace, 9 * s.e * this.small);
      trail(fire, this.trace, 9 * s.e * this.small);
    }
    this.end(near, s, t);
    if (!rise && this.flying) {
      light(near, ...this.ball, 13 * s.e * this.small, t);
      disc(fire, ...this.ball, 17 * s.e * this.small, '#ffd27a');
    }
    const [rx, ry, r] = this.rock;
    disc(fire, rx + r * 0.79, ry - r * 0.78, r * 0.07, '#ffd98a');
    disc(fire, rx + r * 0.02, ry - r * 0.2, r * 0.13, '#c98a3c');
    for (const k of new Set([c, near, fire])) k.restore();
    this.lights(s, zoom, rise);
  }
  lights(s, zoom, rise) {
    const all = clamp(this.age / this.whole),
      since = this.age - this.whole;
    // it is the name that lights the rock, and everybody on it
    s.mood = LIT.edge;
    if (zoom === 1)
      s.hearth = [
        this.sky.x,
        this.sky.y - this.lift,
        all ** 2 * 0.75 + (since > 0 ? 0.5 * Math.exp(-since * 1.8) : 0),
        this.sky.h,
      ];
    if (!rise) s.lamp = [this.ball[0], this.ball[1] - this.lift, 0.7 * this.small, 30 * s.e];
  }

  // the gas between the letters' galaxies, which glows once they do
  gas(c, much) {
    if (much <= 0) return;
    const { x, y, w, h, m } = this.sky,
      [wide, high] = [w * 2 + m * 1.6, h * 2 + m * 1.6];
    const sheet = plate(`gas ${this.name.length}`, wide, high, 0.7, (q) => {
      q.translate(wide / 2 - x, high / 2 - y);
      q.lineCap = q.lineJoin = 'round';
      // thin at the outside, and brighter towards the letters
      const n = 16;
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        q.strokeStyle = thin(
          k < 0.5 ? blend('#3a22a8', '#7a48ea', k * 2) : blend('#7a48ea', '#e0a0ff', k * 2 - 1),
          0.1 + 0.12 * k,
        );
        q.lineWidth = m * mix(1.15, 0.16, k ** 0.8);
        q.stroke(this.paths);
      }
    });
    c.save();
    c.globalAlpha *= Math.min(1, much);
    c.drawImage(sheet, x - wide / 2, y - high / 2, wide, high);
    c.restore();
  }
  // galaxies in the shape of letters: far and faint, until the light of the one before gets here
  letters(c, fire, t, put = (q, r, on, turn) => pinwheel(c, q.x, q.y, r, q.i, turn, TONES[q.i % 3])) {
    for (const q of this.name) {
      const a = this.age - q.at,
        on = clamp(a / 0.12),
        extra = on * (1 - clamp(a / DAWN)) ** 2;
      if (a > -0.2 && a < 0.16 && q.from)
        for (const k of fire ? [c, fire] : [c])
          line(
            k,
            [
              [mix(q.from.x, q.x, clamp(a / 0.16)), mix(q.from.y, q.y, clamp(a / 0.16))],
              [mix(q.from.x, q.x, clamp(1 + a / 0.2)), mix(q.from.y, q.y, clamp(1 + a / 0.2))],
            ],
            this.sky.m * 0.022,
            '#dfe9ff',
          );
      c.globalAlpha = q === this.first ? 1 : 0.3 + 0.7 * on;
      put(q, q.r * (0.75 + 0.35 * on + 1.4 * extra), on, t * (1 + on * 5));
      if (!on) continue;
      const shine = 0.72 + 0.28 * Math.sin(t * 2.2 + q.i * 1.7);
      if (fire || extra > 0.01) spot(c, q.x, q.y, q.r * (0.5 + 2 * extra), '#fffdf4');
      if (fire) {
        fire.globalAlpha = shine;
        spot(fire, q.x, q.y, q.r * (1.5 + 3 * extra), ['#ff9ac8', '#9ac0ff', '#ffc890'][q.i % 3]);
        fire.globalAlpha = 1;
      }
      if (q.i % 23 === 0) twinkle(c, q.x, q.y, q.r * (0.6 + 1.6 * shine + 3 * extra), thin('#ffffff', shine));
    }
    c.globalAlpha = 1;
  }
  // one more for every time somebody sent the light somewhere on the way here. They come when the name is whole, gold and
  // larger than the others, in a wreath around it. Who taps here gets it where the finger was
  yours(c, fire, s, t, put = (q, r, turn) => pinwheel(c, q.x, q.y, r, q.i, turn, GOLD)) {
    const { x, y, w, h, m } = this.sky,
      wide = Math.min(w + m * 0.75, s.W * 0.46),
      high = Math.min(h + m * 0.85, y - 14 * s.e);
    let n = 0;
    s.taps?.forEach((tap, i) => {
      const here = tap.at === 4;
      let q = tap;
      if (!here) {
        const a = -2.2 + n * 2.399963; // the turn of a sunflower: however many there are, they keep their distance
        q = { x: x + Math.cos(a) * wide, y: y + Math.sin(a) * high * (n % 2 ? 1 : 0.92) };
      }
      const age = here ? tap.age : this.age - this.whole - 0.35 - n * 0.17;
      if (!here) n++;
      if (age <= 0) return;
      const born = 1 - Math.exp(-age * 7),
        flare = Math.exp(-age * 2.6),
        r = m * between(i * 7, 0.36, 0.46) * born * (1 + 0.5 * flare),
        shine = 0.75 + 0.25 * Math.sin(t * 2 + i * 1.9);
      put({ x: q.x, y: q.y, i }, r, t * 1.6);
      if (fire) spot(fire, q.x, q.y, r * (0.9 + 1.8 * flare), '#ffc04a');
      spot(c, q.x, q.y, r * (0.3 + 1.2 * flare), '#fffbe6');
      twinkle(c, q.x, q.y, r * (0.5 + 0.25 * shine + 1.4 * flare), thin('#fff3c0', shine));
    });
  }
  // the last one, and all of them shake
  shake(c, fire) {
    const since = this.age - this.whole;
    if (since > 0 && since < 1.8)
      for (const [late, wide, colour] of [
        [0, 0.34, '#b06bff'],
        [0.08, 0.18, '#ff9ac8'],
        [0.14, 0.07, '#ffffff'],
      ]) {
        const k = clamp((since - late) / 1.5);
        for (const p of fire ? [c, fire] : [c])
          ring(
            p,
            this.sky.x,
            this.sky.y,
            this.sky.w * 1.9 * (1 - (1 - k) ** 2.2),
            this.sky.m * wide * (1 - k),
            thin(colour, 0.9 * (1 - k)),
          );
      }
  }

  web(c, s, t, seen) {
    this.strands(c, s, seen);
    for (const q of this.knots) {
      if (q.awake > 0.04) glow(c, q.x, q.y, q.r, '#ffd98a', { steps: 3, strength: 0.13 * q.awake, far: 2.2 });
      pinwheel(c, q.x, q.y, q.r * (1 + q.awake * 0.22), q.i, t * (1 + q.awake * 3), TONES[q.i % 3]);
    }
  }
  // where the thread `i` is, `u` of the way along: x, y, and which way it goes there
  along({ a, b }, i, u) {
    const lean = between(i, -0.16, 0.16),
      [dx, dy] = [b.x - a.x, b.y - a.y],
      arc = Math.sin(u * Math.PI) * lean,
      slope = Math.cos(u * Math.PI) * Math.PI * lean;
    return [a.x + dx * u - dy * arc, a.y + dy * u + dx * arc, Math.atan2(dy + dx * slope, dx - dy * slope)];
  }
  strands(c, s, seen) {
    for (const [i, h] of this.threads.entries()) {
      const { a, b } = h,
        n = Math.round(Math.hypot(b.x - a.x, b.y - a.y) / (9 * s.e)),
        wake = Math.max(a.awake, b.awake);
      c.fillStyle = thin(K.web[i % 3], (0.34 + 0.6 * wake) * seen);
      c.beginPath();
      for (let k = 1; k < n; k++) {
        const [x, y] = this.along(h, i, k / n),
          [px, py] = [x + between(k + i * 31, -5, 5) * s.e, y + between(k * 3 + i * 17, -5, 5) * s.e],
          r = between(k * 7 + i, 0.9, 2.5) * s.e * (1 + wake * 0.5);
        c.moveTo(px + r, py);
        c.arc(px, py, r, 0, TAU);
      }
      c.fill();
    }
  }

  // the last rock, and all they brought
  end(c, s, t) {
    const [x, y, r] = this.rock,
      z = this.sizeOf(),
      dy = Math.sin(t * 0.6) * r * 0.02;
    c.save();
    c.translate(x, y + dy);
    if (c.stamp) figure(c, 'rock', [2.5, 2.7, 0.02, -0.2], (q) => this.rockOf(q, 1, z / r), 0, 0, r);
    else this.rockOf(c, r, z / r, t);
    glow(c, r * 0.79, -r * 0.78, r * 0.06, '#ffe08a', {
      steps: 4,
      strength: 0.13,
      far: 4 + 0.2 * Math.sin(t * 2),
    });
    const swing = this.thrown < THROW ? this.thrown : -1,
      up =
        swing >= 0
          ? swing < SWING
            ? mix(0, 1, step(0, SWING * 0.7, swing))
            : 1 - step(SWING, SWING + 0.5, swing)
          : 0,
      at = r * SEAT;
    const wow = this.age > this.whole * 0.5 && this.age < this.whole + 2.6,
      sat = [-0.33, -0.12 + Math.sin(t * 1.4) * 0.01],
      raised = (k) => [mix(-0.36, 0.1, k), mix(-0.2, -1.02, k)],
      reach = swing >= 0 ? raised(up) : sat;
    this.hand = [x + at + reach[0] * z * 0.92, y + dy - z * 0.1 + reach[1] * z * 0.92];
    const sit = (hand, mood, holds = false, pose = '') =>
      botch(c, {
        x: at + z * 0.02,
        y: -z * 0.1,
        size: z * 0.92,
        time: t,
        legs: 'out',
        flip: false,
        turn: -0.08,
        look: [mood === 'wow' ? -0.5 : -0.8, mood === 'calm' ? -0.35 : -0.8],
        mood,
        hands: [hand, [0.27, -0.16]],
        before: (k) => holds && light(k, hand[0], hand[1] - 0.06, 0.05, t),
        pose,
      });
    // with a pen his arm has five places to be
    const arm = (k, holds) => sit(raised(k / 4), 'glad', holds, `throws ${k} ${holds}`);
    if (c.quiet)
      for (let k = 0; k < 10; k++) {
        if (k < 2) sit(sat, k ? 'wow' : 'calm');
        arm(k % 5, k > 4);
      }
    else if (swing < 0) sit(reach, wow ? 'wow' : 'calm');
    else if (c.stamp) arm(Math.round(up * 4), swing < SWING);
    else sit(reach, 'glad', swing < SWING);
    if (c.stamp)
      figure(
        c,
        'crate',
        [1.5, 1.7, 0, -0.55],
        (q) => this.crate(q, 0, 0, 1, 1),
        r * 0.02,
        r * 0.035,
        z * 0.4,
      );
    else this.crate(c, r * 0.02, r * 0.035, z * 0.4, t);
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

  // the rock and what never moves on it: a lamp, so that it knows the way back, and the chair, which came along
  rockOf(c, r, k, t = 0) {
    const under = (much, dx, dy, flat, colour) => {
      c.fillStyle = colour;
      soft(c, lump(dx * r, dy * r, r * much, 4, { wild: 0.07, n: 11, flat }));
      c.fill();
    };
    under(
      1.18,
      0,
      0.5,
      0.62,
      radial(
        c,
        -r * 0.4,
        r * 0.1,
        0,
        r * 2,
        [0, '#8f78ee'],
        [0.35, '#5f48c4'],
        [0.75, '#2f1f8a'],
        [1, '#6a35b0'],
      ),
    );
    under(
      1.1,
      -0.05,
      0.42,
      0.52,
      radial(c, -r * 0.45, 0, 0, r * 1.7, [0, '#a792ff', 0.85], [0.5, '#6f58d6', 0.5], [1, '#4a37a0', 0]),
    );
    // the ground on top, with the light of the name on it
    oval(
      c,
      0,
      r * 0.02,
      r * 1.02,
      r * 0.13,
      linear(c, -r, 0, r, 0, [0, '#c9baff'], [0.45, '#9a82f2'], [1, '#5f47c0']),
    );
    for (const [a, b, q] of [
      [-0.62, 0.5, 0.11],
      [0.2, 0.72, 0.14],
      [0.7, 0.42, 0.09],
      [-0.15, 0.4, 0.06],
      [-0.35, 0.86, 0.08],
    ]) {
      oval(c, a * r + q * r * 0.08, b * r + q * r * 0.12, q * r, q * r * 0.66, thin('#b8a6ff', 0.55));
      oval(c, a * r, b * r, q * r, q * r * 0.66, '#2f2086');
      oval(c, a * r + q * r * 0.1, b * r + q * r * 0.14, q * r * 0.82, q * r * 0.5, '#4d3aae');
    }
    for (let i = 0; i < 9; i++) {
      const a = between(i * 3, -0.92, 0.92);
      orb(
        c,
        a * r,
        r * (0.03 + 0.06 * dice(i)),
        r * between(i * 5, 0.012, 0.03),
        ['#a792ff', '#4a37a0', '#ece4ff'],
        { shine: 0, rim: 0 },
      );
    }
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
    disc(c, r * 0.79, -r * 0.78, r * 0.055, '#fff6c9');
    c.save();
    c.translate(r * SEAT, 0);
    parasol(c, r * k * 0.9, t);
    chair(c, r * k * 0.9);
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
    const wood = (x0, x1, top) =>
      linear(
        c,
        x0,
        0,
        x1,
        0,
        [0, top ? '#ffd08a' : '#e89a58'],
        [0.45, top ? '#e0914f' : '#c9713f'],
        [1, '#8a3a4a'],
      );
    slab(c, x - w * 0.56, y - w * 0.56, w * 1.12, w * 0.56, w * 0.05, '#7a2f42');
    for (let i = 0; i < 3; i++) {
      slab(
        c,
        x - w * 0.56,
        y - w * (0.55 - i * 0.19),
        w * 1.12,
        w * 0.15,
        w * 0.03,
        wood(x - w * 0.56, x + w * 0.56, i % 2),
      );
      slab(c, x - w * 0.52, y - w * (0.54 - i * 0.19), w * 0.7, w * 0.018, w * 0.009, thin('#ffe9b8', 0.6));
    }
    for (const k of [-0.5, 0.4])
      slab(c, x + k * w, y - w * 0.58, w * 0.1, w * 0.58, w * 0.03, wood(x + k * w, x + (k + 0.1) * w, true));
  }
}
