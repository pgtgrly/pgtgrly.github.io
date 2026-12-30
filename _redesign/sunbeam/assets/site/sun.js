/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first place: the middle of the Sun. The name is the hottest thing in it, and everything else is lit by the name.
import person from './words.js';
import { TAU, between, blend, clamp, dice, disc, line, mix, ring, step, thin } from './draw.js';
import { bokeh, linear, orb, plate } from './finish.js';
import { write } from './letters.js';
import { Gas, KINDS, inkOf } from './gas.js';
import { chain } from './chain.js';
import { LIT, blended } from './moods.js';
import { light, trail } from './light.js';
import { PAGE } from './colours.js';
import { botch, shades } from './botch.js';
import { fetch } from './fetch.js';

const THICK = 0.31; // of a letter's height: the line the name is drawn with
// how far the heat reaches from the letters, and its colour there. In between it runs from one to the next
const HEAT = [
  [8.4, '#2b0d5a'],
  [6.6, '#3d1068'],
  [5, '#5c1474'],
  [3.7, '#8a1a70'],
  [2.7, '#b8245f'],
  [1.9, '#dc3a4e'],
  [1.3, '#f55a38'],
  [0.86, '#ff8430'],
  [0.58, '#ffb03c'],
  [0.42, '#ffdc6e'],
];
const FINER = 4; // strokes from one of them to the next
const BUMP = 0.2; // seconds from one bump to the next
const TAIL = 26; // bumps that can still be seen
const WAKE = 0.6; // seconds until the light has opened its eyes and hits something
// the ones close by: where, how big, how much nearer than the rest, and which kind
const CLOSE = [
  [-0.015, 0.47, 0.12, 0.1, 1],
  [1.025, 0.36, 0.14, 0.13, 0],
  [0.6, 1.06, 0.12, 0.12, 1],
];
const SETTLE = 0.3; // seconds that a lit point is still brighter than it will be

export class Sun {
  size(s) {
    this.stage = s;
    const text = write(person.name.toUpperCase().split(/\s+/)),
      wide = text.w + THICK,
      high = text.h + THICK;
    this.n = s.phone
      ? Math.min((s.W * 0.86) / wide, (s.H * 0.3) / high)
      : Math.min((s.W * 0.7) / wide, (s.H * (s.H < 480 ? 0.43 : 0.5)) / high);
    this.x = s.W / 2;
    this.y = s.H * (s.phone ? 0.33 : s.H < 480 ? 0.42 : 0.44);
    this.letters = text.letters.map((l) => ({
      ...l,
      x: l.x * this.n,
      y: l.y * this.n,
      strokes: l.strokes.map((k) => k.map(([x, y]) => [x * this.n, y * this.n])),
    }));
    this.paths = new Path2D();
    for (const l of this.letters)
      for (const k of l.strokes) k.forEach(([x, y], i) => this.paths[i ? 'lineTo' : 'moveTo'](x, y));
    this.ink = inkOf(this.letters, this.n * 0.12);
    const area = s.W * s.H,
      { words: w } = this,
      gap = 22 * s.e;
    this.scale = clamp(Math.sqrt(area) / 1130, 0.62, 1.25);
    this.gas = new Gas({
      count: s.light ? 150 : Math.round(clamp(area / 1750, 210, 800)),
      W: s.W * 1.08,
      H: s.H * 1.3,
      letters: this.ink,
      thick: this.n * 0.36,
      words: {
        x: w.x + w.w / 2 - this.x,
        y: w.y + w.h / 2 - this.y,
        w: w.w / 2 + gap,
        h: w.h / 2 + gap * 0.7,
      },
      scale: this.scale * (s.light ? 1.12 : 1),
      roof: (s.phone ? 88 : 60) - this.y, // the links at the top have a clear sky
    });
    // fire leaves a letter only on a side where there is nothing but gas
    this.hearths = this.ink.flatMap(([x, y, way]) =>
      [way + 1.57, way - 1.57]
        .filter((side) =>
          [0.5, 1].every((far) =>
            this.clear(
              x + Math.cos(side) * this.n * far,
              y + Math.sin(side) * this.n * far,
              0.44 + (far - 0.5) * 0.3,
            ),
          ),
        )
        .map((side) => ({ x, y, way, side })),
    );
    this.arches = Array.from({ length: 7 }, (_, i) => ({ i, at: dice(i * 7) * 6 }));
    // the light begins under the name, and the first thing it hits is the foot of the first letter
    const from = [-this.n * (s.phone ? 0.9 : 2.2), this.n * 1.75],
      first = this.ink.reduce(
        (best, p, i) =>
          Math.hypot(p[0] - from[0], p[1] - from[1]) <
          Math.hypot(this.ink[best][0] - from[0], this.ink[best][1] - from[1])
            ? i
            : best,
        0,
      );
    this.fuse = chain(this.ink, first, { pace: 0.24, sooner: 0.86, far: this.n * 5 });
    this.whole = WAKE + this.fuse.at(-1).t;
    this.age ??= s.still ? 99 : 0;
    this.gas.name = this.age > this.whole ? 1 : 0;
    this.first = this.ink[first];
    this.at = [...from];
    this.speed = [0, 0];
    this.off = [0, 0];
    this.path = [[...from]];
    this.wait = 0;
    this.sparks = [];
    this.dog = {
      x: from[0] - this.n * 1.4,
      y: from[1],
      from: [from[0] - this.n * 1.4, from[1]],
      to: from,
      k: 1,
    };
    if (this.gas.name) {
      this.gas.blast(0, 0, s.W * 0.7, 760);
      for (let i = 0; i < 60; i++) this.gas.tick(1 / 30, i / 30);
    }
  }

  // dark again, and then the whole chain once more: at the end of the way back
  relight() {
    this.hit = null; // it is timed by the age that begins again here
    this.sparks = [];
    this.age = WAKE * 0.8;
  }
  // is this place at least so far from the letters? `far` is in letters' heights
  clear(x, y, far) {
    return this.ink.every(([a, b]) => Math.hypot(a - x, b - y) >= this.n * far);
  }

  // where the light wants to be: where you tapped, or else it wanders under the name, between the words and Botch
  wish(s) {
    if (this.age < WAKE) return this.age < WAKE * 0.62 ? this.path[0] : this.first;
    if (s.pointer) return [s.pointer[0] - this.x, s.pointer[1] - this.y];
    const { words: w } = this,
      [lo, hi] = s.phone
        ? [-this.n * 2.3, this.n * 1.9]
        : [w.x + w.w + this.n * 0.5 - this.x, s.W * 0.75 - this.x];
    return [
      mix(lo, hi, 0.5 - 0.5 * Math.cos(s.time * 0.31 + 1)),
      this.n * 1.75 + Math.sin(s.time * 0.47) * this.n * 0.3,
    ];
  }

  tick(s, dt) {
    const was = this.age;
    this.age += dt;
    for (const { i, t } of this.fuse) {
      const at = t + WAKE;
      if (at > this.age) break;
      if (at > was) this.gas.blast(...this.ink[i], this.n * 0.9, 130);
    }
    if (was < this.whole && this.age >= this.whole) {
      this.gas.blast(0, 0, s.W * 0.7, 760);
      document.dispatchEvent(new CustomEvent('noise', { detail: 'bang' }));
    }
    this.gas.name = clamp((this.age - WAKE) / (this.whole - WAKE)) ** 2;
    this.gas.tick(dt, s.time);
    // the light: always on its way to where it wants to be, and knocked off course by whatever it hits
    this.wait += dt;
    const to = this.wish(s),
      { at, speed, off } = this;
    if (this.wait > BUMP) {
      this.wait = 0;
      const i = (this.bumps = (this.bumps ?? 0) + 1),
        a = dice(i * 1.31) * TAU,
        far = this.age > WAKE ? between(i * 2.17, 0.12, s.pointer ? 0.2 : 0.42) * this.n : 0;
      off[0] = Math.cos(a) * far;
      off[1] = Math.sin(a) * far;
      this.path.push([...at]);
      if (this.path.length > TAIL) this.path.shift();
      const hit = this.gas.near(...at);
      if (hit) {
        hit.vx += Math.cos(a) * 110;
        hit.vy += Math.sin(a) * 110;
      }
    }
    for (const k of [0, 1]) {
      speed[k] += ((to[k] + off[k] - at[k]) * 90 - speed[k] * 15) * dt;
      at[k] += speed[k] * dt;
    }
    this.gas.blast(...at, this.n * 0.55, 60);
    for (const q of this.sparks) q.age += dt;
    this.sparks = this.sparks.filter((q) => q.age < q.end);
    // Fetch goes from ball to ball after it
    const d = this.dog;
    d.k += dt * 2.1;
    if (d.k >= 1) {
      const [lx, ly] = at,
        way = Math.atan2(ly - d.y, lx - d.x),
        far = Math.min(this.n * 1.05, Math.hypot(lx - d.x, ly - d.y) * 0.8),
        b = this.gas.near(d.x + Math.cos(way) * far, d.y + Math.sin(way) * far, (q) =>
          this.clear(q.x, q.y - this.n * 0.5, 0.74),
        );
      Object.assign(d, { from: [d.x, d.y], to: b ? [b.x, b.y - b.r] : [lx, ly], k: 0 });
      if (b) b.vy += 90;
    }
    const k = clamp(d.k);
    d.x = mix(d.from[0], d.to[0], k);
    d.y = mix(d.from[1], d.to[1], k) - Math.sin(k * Math.PI) * this.n * 0.34;
    if (Math.abs(d.to[0] - d.from[0]) > 4) d.flip = d.to[0] < d.from[0];
  }

  // a flash, and the balls around it set each other off
  tap(x, y) {
    const [px, py] = [x - this.x, y - this.y],
      near = this.gas.balls.filter(
        (b) => b.kind.name !== 'electron' && Math.hypot(b.x - px, b.y - py) < this.n * 2.6,
      );
    this.gas.blast(px, py, this.n * 2.2, 700);
    this.hit = { x: px, y: py, at: this.age };
    document.dispatchEvent(new CustomEvent('noise', { detail: 'thump' }));
    if (!near.length) return;
    const first = near.reduce(
        (a, b, i) => (Math.hypot(b.x - px, b.y - py) < Math.hypot(near[a].x - px, near[a].y - py) ? i : a),
        0,
      ),
      fire = chain(
        near.map((b) => [b.x, b.y]),
        first,
        { pace: 0.1, sooner: 0.92, far: this.n * 1.6 },
      );
    this.sparks.push({ age: 0, end: fire.at(-1).t + 0.5, near, fire });
  }

  // `grow` is how much of it there is, from nothing to 1
  heat(c, time, grow = 1, finer = FINER) {
    c.lineCap = c.lineJoin = 'round';
    for (let i = 0; i <= (HEAT.length - 1) * finer; i++) {
      const [n, k] = [Math.floor(i / finer), (i % finer) / finer],
        [wide, colour] = HEAT[n],
        [next, other] = HEAT[n + 1] ?? HEAT[n];
      c.strokeStyle = blend(colour, other, k);
      c.lineWidth =
        this.n * mix(wide, next, k) * (1 + 0.035 * Math.sin(time * 1.5 + (i / finer) * 0.75)) * grow;
      c.stroke(this.paths);
    }
  }
  // the same at rest, painted once. It breathes as a whole
  warmth(c, s, time, swell) {
    const sheet = plate('heat', s.W, s.H, 0.6, (q) => {
      q.fillStyle = PAGE;
      q.fillRect(0, 0, s.W, s.H);
      q.translate(this.x, this.y);
      this.heat(q, 0);
    });
    const k = swell * (1.012 + 0.012 * Math.sin(time * 1.5));
    c.drawImage(sheet, -this.x * k, -this.y * k, s.W * k, s.H * k);
  }

  name(c) {
    const n = this.n,
      h = n * 1.4;
    c.lineCap = c.lineJoin = 'round';
    for (const [wide, top, low] of [
      [1.1, '#ffd070', '#ffb648'],
      [1, '#fff6d0', '#ffe08a'],
      [0.74, '#ffffff', '#fff6d6'],
      [0.36, '#ffffff', '#ffffff'],
    ]) {
      c.strokeStyle = linear(c, 0, -h, 0, h, [0, top], [1, low]);
      c.lineWidth = n * THICK * wide;
      c.stroke(this.paths);
    }
  }
  // the same while it is catching: every point lights two more
  catching(c, fire) {
    for (const { i, t, from } of this.fuse) {
      const a = this.age - WAKE - t,
        [x, y] = this.ink[i];
      if (a < -0.14) continue;
      if (a < 0.12) {
        const [ox, oy] = this.ink[from],
          k = clamp(1 + a / 0.14),
          back = clamp(a / 0.12);
        for (const q of [c, fire])
          line(
            q,
            [
              [mix(ox, x, back), mix(oy, y, back)],
              [mix(ox, x, k), mix(oy, y, k)],
            ],
            this.n * 0.05,
            '#ffe08a',
          );
      }
      if (a < 0) continue;
      const r = this.n * THICK * 0.5 * (1 + 1.5 * (1 - clamp(a / SETTLE)) ** 2);
      disc(c, x, y, r, '#fffdf4');
      disc(fire, x, y, r, '#ffb05a');
    }
  }

  // loops of fire that leave a letter and come back to it
  loops(c, time) {
    this.burning(time, ({ x, y, way }, side, grow) => this.arch(c, x, y, way, side, grow));
  }
  // `put` is called for each loop that burns: where it leaves the letter, which way it goes, and how far it is up
  burning(time, put) {
    for (const a of this.arches) {
      const life = ((time * 0.16 + a.at) % 1.6) / 1.6,
        turn = Math.floor((time * 0.16 + a.at) / 1.6),
        hearth = this.hearths[Math.floor(dice(a.i * 13 + turn * 3.7) * this.hearths.length)],
        grow = Math.sin(clamp(life * 1.25) * Math.PI);
      if (grow >= 0.05 && hearth) put(hearth, hearth.side, grow);
    }
  }
  arch(c, x, y, way, side, grow) {
    const far = this.n * (0.2 + 0.36 * grow),
      base = this.n * 0.2,
      foot = (k) => [
        x + Math.cos(side) * this.n * 0.13 + Math.cos(way) * base * k,
        y + Math.sin(side) * this.n * 0.13 + Math.sin(way) * base * k,
      ],
      top = (k) => [
        x + Math.cos(side) * far * 1.5 + Math.cos(way) * base * k * 1.7,
        y + Math.sin(side) * far * 1.5 + Math.sin(way) * base * k * 1.7,
      ];
    for (const [w, colour] of [
      [0.21, '#ff8a2c'],
      [0.135, '#ffd35a'],
      [0.06, '#fffbe0'],
    ]) {
      c.strokeStyle = colour;
      c.lineWidth = this.n * w * (0.4 + 0.6 * grow);
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(...foot(-1));
      c.bezierCurveTo(...top(-1), ...top(1), ...foot(1));
      c.stroke();
    }
  }

  draw(c, s) {
    c.fillStyle = PAGE;
    c.fillRect(0, 0, s.W, s.H);
    this.inside(c, s, [this.x, this.y, 1]);
  }
  // all of it with its middle at x, y and `z` times as big: on the way out it gets smaller and smaller
  inside(c, s, [x, y, z]) {
    const { near, fire, time } = s,
      since = this.age - this.whole,
      lit = clamp((this.age - WAKE) / (this.whole - WAKE)),
      late = Math.max(0, since),
      swell = 1 + 0.3 * Math.exp(-3.2 * late) * Math.sin(late * 7),
      { at, dog: d } = this;
    for (const q of new Set([c, near, fire])) {
      q.save();
      q.translate(x, y);
      q.scale(z, z);
    }
    if (since > 0 && z === 1) this.warmth(c, s, time, swell);
    else if (lit > 0.35) this.heat(c, time, ((lit - 0.35) / 0.65) ** 1.5 * swell, 2);
    // the bang that the last letter makes
    if (since > 0 && since < 1.4)
      for (const [wait, wide, colour] of [
        [0, 0.5, '#ff7a2f'],
        [0.05, 0.26, '#ffd45e'],
        [0.09, 0.1, '#fffdf0'],
      ]) {
        const k = clamp((since - wait) / 1.1);
        for (const q of [c, fire])
          ring(q, 0, 0, s.W * 0.72 * (1 - (1 - k) ** 2.4), this.n * wide * (1 - k), thin(colour, 1 - k));
      }
    if (since > SETTLE) {
      this.loops(c, time);
      this.loops(fire, time);
      this.name(c);
      fire.lineCap = fire.lineJoin = 'round';
      fire.strokeStyle = '#ffa94f';
      fire.lineWidth = this.n * THICK;
      fire.stroke(this.paths);
    } else if (lit) this.catching(c, fire);
    trail(c, [...this.path, at], this.n * 0.06);
    trail(fire, [...this.path.slice(-9), at], this.n * 0.06);
    // seen from further away the crowd goes on in every direction: the same one again and again, at rest
    const { W, H, roof } = this.gas,
      high = H / 2 - roof;
    for (const i of z < 1 ? [0, -1, 1, -2, 2] : [0])
      for (const j of z < 1 ? [0, -1, 1, -2, 2] : [0]) {
        near.save();
        near.translate(i * W, j * high);
        this.gas.draw(near, time, s.sharp, [at[0] - i * W, at[1] - j * high], z, {
          window: [-x / z - i * W, -y / z - j * high, s.W / z, s.H / z],
          rest: !!(i || j),
        });
        near.restore();
      }
    for (const q of this.sparks) this.burst(q, [c, near, fire]);
    fetch(near, {
      x: d.x,
      y: d.y,
      size: this.n * 1.15,
      pose: 'leap',
      time,
      flip: d.flip,
      glad: true,
      glass: true,
      boots: true,
      turn: (d.flip ? 1 : -1) * mix(0.25, -0.2, clamp(d.k)),
    });
    const r = this.n * 0.14 * step(0, 0.3, this.age);
    light(near, ...at, r, time, { shut: this.age < WAKE * 0.45 });
    disc(fire, ...at, r * 1.3, '#ffd27a');
    near.translate(-this.x, -this.y);
    this.waiting(near, s);
    for (const q of new Set([c, near, fire])) q.restore();
    if (z === 1) this.close(near, s);
    // what it lights
    const put = ([px, py]) => [x + px * z, y + py * z],
      bang = since > 0 ? 1.5 * Math.exp(-2.6 * since) : 0,
      { hit } = this,
      k = hit ? 1 - (this.age - hit.at) / 0.9 : 0;
    s.mood = blended(LIT.dark, LIT.sun, lit);
    s.lamp = [...put(at), 1.3 * step(-0.1, 0.25, this.age), this.n * 0.3 * z];
    s.hearth = [x, y, lit ** 2 * (0.85 + 0.05 * Math.sin(time * 3) + bang)];
    if (k > 0) s.flash = [...put([hit.x, hit.y]), k * k * 2.2, this.n * 0.3];
  }
  // a few that are nearly in your face, and out of focus. They give way to the pointer, and to the page as it moves
  close(c, s) {
    const m = Math.min(s.W, s.H * 1.2),
      t = s.time,
      [px, py] = s.pointer ? [s.pointer[0] / s.W - 0.5, s.pointer[1] / s.H - 0.5] : [0, 0];
    CLOSE.forEach(([x, y, r, deep, kind], i) =>
      bokeh(
        c,
        x * s.W + (Math.sin(t * 0.21 + i * 2) * 0.03 - px * deep) * m,
        y * s.H + (Math.cos(t * 0.17 + i * 3) * 0.03 - py * deep) * m - (this.lift ?? 0) * deep * 6,
        r * m,
        KINDS[kind].tones,
        0.96 * step(0.2, 1.4, this.age - this.whole),
      ),
    );
  }
  burst({ age, near, fire: order }, [c, front, fire]) {
    for (const { i, t, from } of order) {
      const a = age - t,
        b = near[i],
        o = near[from];
      if (a < -0.08 || a > 0.45) continue;
      if (a < 0.1)
        for (const q of [c, fire])
          line(
            q,
            [
              [o.x, o.y],
              [b.x, b.y],
            ],
            this.n * 0.04,
            '#ffe08a',
          );
      if (a < 0) continue;
      const k = a / 0.45;
      for (const q of [front, fire]) disc(q, b.x, b.y, b.r * (1.5 - k), thin('#fffbe0', 1 - k));
      ring(c, b.x, b.y, b.r * (1 + k * 3), b.r * 0.5 * (1 - k), thin('#ffd45e', 1 - k));
    }
  }

  // Botch has been here before. He brought a chair
  chair(s) {
    const size = s.phone ? Math.min(s.W * 0.27, s.H * 0.145) : Math.min(s.H * 0.255, s.W * 0.165);
    return { size, x: s.W * (s.phone ? 0.8 : 0.89), y: s.H * (s.phone ? 0.665 : 0.885) };
  }
  waiting(c, s) {
    const { size, x, y } = this.chair(s);
    c.save();
    c.translate(x, y + Math.sin(s.time * 0.9) * size * 0.02);
    // a big slow ball to stand on
    orb(c, 0, size * 0.62, size * 0.66, ['#ff5a72', '#a8246a', '#ffc49a'], {
      way: -2.3,
      back: '#d8406a',
      shine: 0.5,
    });
    for (const [u, v, r] of [
      [0.3, 0.42, 0.07],
      [-0.28, 0.78, 0.1],
      [0.12, 0.86, 0.05],
    ]) {
      disc(c, u * size, v * size, r * size, thin('#7a1a5c', 0.4));
      disc(c, u * size + r * size * 0.14, v * size + r * size * 0.16, r * size * 0.84, thin('#e84a72', 0.8));
    }
    parasol(c, size, s.time, -0.2);
    chair(c, size);
    botch(c, {
      x: size * 0.02,
      y: -size * 0.12,
      size,
      time: s.time,
      legs: 'out',
      wears: shades,
      turn: -0.12,
      hands: [
        [-0.2, -0.1],
        [0.3, -0.3],
      ],
      before: drink,
    });
    c.restore();
  }
}

export function parasol(c, z, time, at = -0.42) {
  c.save();
  c.translate(z * at, 0);
  c.rotate(-0.1 + Math.sin(time * 0.8) * 0.015);
  line(
    c,
    [
      [0, 0],
      [0, -z * 1.22],
    ],
    z * 0.035,
    '#fff0cf',
  );
  const r = z * 0.62,
    y = -z * 1.12;
  for (let i = 0; i < 6; i++) {
    c.fillStyle =
      i % 2
        ? linear(c, -r, 0, r, 0, [0, '#fffbea'], [0.5, '#ffe9c4'], [1, '#c99ab8'])
        : linear(c, -r, 0, r, 0, [0, '#ff8d86'], [0.45, '#ff5467'], [1, '#b0286a']);
    c.beginPath();
    c.moveTo(0, y - r * 0.55);
    c.quadraticCurveTo(-r + (i * r) / 3 + (i < 3 ? -r * 0.05 : 0), y - r * 0.5, -r + (i * r) / 3, y);
    c.quadraticCurveTo(-r + ((i + 0.5) * r) / 3, y + r * 0.13, -r + ((i + 1) * r) / 3, y);
    c.quadraticCurveTo(-r + ((i + 1) * r) / 3 + (i > 2 ? r * 0.05 : 0), y - r * 0.5, 0, y - r * 0.55);
    c.fill();
  }
  disc(c, 0, y - r * 0.56, z * 0.03, '#ffd257');
  c.restore();
}
export function chair(c, z) {
  const wood = '#5a1a45';
  line(
    c,
    [
      [-z * 0.3, -z * 0.02],
      [z * 0.24, -z * 0.02],
    ],
    z * 0.045,
    wood,
  );
  line(
    c,
    [
      [-z * 0.16, -z * 0.02],
      [-z * 0.36, -z * 0.5],
    ],
    z * 0.045,
    wood,
  );
  line(
    c,
    [
      [-z * 0.2, 0],
      [-z * 0.26, z * 0.08],
    ],
    z * 0.045,
    wood,
  );
  line(
    c,
    [
      [z * 0.16, 0],
      [z * 0.2, z * 0.07],
    ],
    z * 0.045,
    wood,
  );
  line(
    c,
    [
      [-z * 0.13, -z * 0.05],
      [z * 0.2, -z * 0.05],
    ],
    z * 0.07,
    '#ffd257',
  );
}
function drink(c) {
  c.fillStyle = thin('#ffffff', 0.35);
  c.beginPath();
  c.moveTo(0.255, -0.42);
  c.lineTo(0.375, -0.42);
  c.lineTo(0.35, -0.27);
  c.lineTo(0.28, -0.27);
  c.fill();
  c.fillStyle = '#58e0c8';
  c.beginPath();
  c.moveTo(0.262, -0.385);
  c.lineTo(0.368, -0.385);
  c.lineTo(0.35, -0.27);
  c.lineTo(0.28, -0.27);
  c.fill();
  line(
    c,
    [
      [0.31, -0.3],
      [0.36, -0.48],
      [0.41, -0.5],
    ],
    0.014,
    '#fff0cf',
  );
}
