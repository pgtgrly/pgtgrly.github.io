/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first place: the middle of the Sun. The name is the hottest thing in it, and everything else is lit by the name.
import { TAU, between, clamp, dice, disc, line, mix, thin } from './draw.js';
import { write } from './letters.js';
import { Gas, inkOf } from './gas.js';
import { light, trail } from './light.js';
import { PAGE } from './colours.js';
import { botch, shades } from './botch.js';
import { fetch } from './fetch.js';

const THICK = 0.31; // of a letter's height: the line the name is drawn with
// how far each step of the heat reaches from the letters, and its colour
const HEAT = [
  [7.4, '#380e4c'],
  [5.6, '#4a1253'],
  [4.2, '#64175b'],
  [3.1, '#86195c'],
  [2.25, '#ad2356'],
  [1.6, '#d3344a'],
  [1.12, '#ee5038'],
  [0.78, '#fb7a2e'],
  [0.55, '#ffa434'],
  [0.4, '#ffd257'],
];
const BUMP = 0.16; // seconds from one bump to the next
const TAIL = 34; // bumps that can still be seen

export class Sun {
  size(s) {
    const text = write(['PRANAV', 'GARG']),
      wide = text.w + THICK,
      high = text.h + THICK;
    this.n = s.phone
      ? Math.min((s.W * 0.86) / wide, (s.H * 0.3) / high)
      : Math.min((s.W * 0.7) / wide, (s.H * 0.5) / high);
    this.x = s.W / 2;
    this.y = s.H * (s.phone ? 0.33 : s.H < 480 ? 0.41 : 0.44);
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
      scale = clamp(Math.sqrt(area) / 1130, 0.62, 1.25);
    this.scale = scale;
    this.gas = new Gas(
      Math.round(clamp(area / 2500, 170, 580)),
      s.W * 1.08,
      s.H * 1.3,
      this.ink,
      this.n * 0.36,
      scale,
      (s.phone ? 88 : 60) - this.y, // the links at the top have a clear sky
    );
    this.spots = this.ink
      .filter((_, i) => i % 2 === 0)
      .map(([x, y, way], i) => ({
        x: x + Math.cos(way + 1.57) * between(i, -0.07, 0.07) * this.n,
        y: y + Math.sin(way + 1.57) * between(i, -0.07, 0.07) * this.n,
        r: between(i + 9, 0.02, 0.055) * this.n,
        i,
      }));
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
    // where the light is, and how it got there
    const [x, y] = [this.n * (s.phone ? 0.6 : 1.1), this.n * 1.72];
    this.path = [[x, y]];
    this.wait = 0;
    for (let i = 0; i < TAIL; i++) this.bump([x, y]);
    this.dog = { x: x - this.n, y, from: [x - this.n, y], to: [x, y], k: 1 };
  }

  // is this place at least so far from the letters? `far` is in letters' heights
  clear(x, y, far) {
    return this.ink.every(([a, b]) => Math.hypot(a - x, b - y) >= this.n * far);
  }

  // one more bump: off in any direction, and a little more often towards where it wants to be
  bump([tx, ty]) {
    const [x, y] = this.path.at(-1),
      i = (this.bumps = (this.bumps ?? 0) + 1),
      far = Math.hypot(tx - x, ty - y),
      wish = Math.atan2(ty - y, tx - x),
      loose = TAU * mix(1, 0.55, clamp(far / (this.n * 2)));
    // the letters are too dense for it: it goes round them
    let a, long, next;
    for (let go = 0; go < 9; go++) {
      a = wish + (dice(i * 1.31 + go * 0.77) - 0.5) * (loose + go * 0.35);
      long = between(i * 2.17 + go, 0.35, 0.95) * this.n * 0.62;
      next = [x + Math.cos(a) * long, y + Math.sin(a) * long];
      if (this.clear(...next, 0.34) && this.clear((x + next[0]) / 2, (y + next[1]) / 2, 0.24)) break;
    }
    this.path.push(next);
    if (this.path.length > TAIL) this.path.shift();
    const hit = this.gas.near(...this.path.at(-1));
    if (hit && this.path.length > 4) {
      hit.vx += Math.cos(a) * 130;
      hit.vy += Math.sin(a) * 130;
    }
  }

  tick(s, dt) {
    const p = s.pointer && [s.pointer[0] - this.x, s.pointer[1] - this.y];
    this.gas.tick(dt, s.time, p);
    this.wait += dt;
    // left alone, it wanders under the name, between the words and Botch
    const { words: w } = this,
      [lo, hi] = s.phone
        ? [-this.n * 2.3, this.n * 1.9]
        : [w.x + w.w + this.n * 0.5 - this.x, s.W * 0.75 - this.x],
      roam = [
        mix(lo, hi, 0.5 - 0.5 * Math.cos(s.time * 0.23 + 1)),
        this.n * 1.75 + Math.sin(s.time * 0.37) * this.n * 0.3,
      ];
    while (this.wait > BUMP) {
      this.wait -= BUMP;
      this.bump(p ?? roam);
    }
    // Fetch goes from ball to ball after it
    const d = this.dog;
    d.k += dt * 2.1;
    if (d.k >= 1) {
      const [lx, ly] = this.path.at(-1),
        way = Math.atan2(ly - d.y, lx - d.x),
        far = Math.min(this.n * 1.05, Math.hypot(lx - d.x, ly - d.y) * 0.8),
        b = this.gas.near(
          d.x + Math.cos(way) * far,
          d.y + Math.sin(way) * far,
          (q) => this.clear(q.x, q.y - this.n * 0.5, 0.74) && (s.phone || p || q.x > lo - this.n * 0.2),
        );
      Object.assign(d, { from: [d.x, d.y], to: b ? [b.x, b.y - b.r] : [lx, ly], k: 0, on: b });
      if (b) b.vy += 90;
    }
    const k = clamp(d.k);
    d.lastX = d.x;
    d.x = mix(d.from[0], d.to[0], k);
    d.y = mix(d.from[1], d.to[1], k) - Math.sin(k * Math.PI) * this.n * 0.34;
    if (Math.abs(d.to[0] - d.from[0]) > 4) d.flip = d.to[0] < d.from[0];
  }

  tap(x, y) {
    // everything near jumps
    for (const b of this.gas.balls) {
      const dx = b.x - (x - this.x),
        dy = b.y - (y - this.y),
        d = Math.hypot(dx, dy) || 1;
      if (d < 260) {
        b.vx += (dx / d) * (1 - d / 260) * 620;
        b.vy += (dy / d) * (1 - d / 260) * 620;
      }
    }
    this.path.push([x - this.x, y - this.y]);
    this.wait = 0;
    document.dispatchEvent(new CustomEvent('noise', { detail: 'thump' }));
  }

  heat(c, time) {
    c.lineCap = c.lineJoin = 'round';
    HEAT.forEach(([wide, colour], i) => {
      c.strokeStyle = colour;
      c.lineWidth = this.n * wide * (1 + 0.035 * Math.sin(time * 1.5 + i * 0.75));
      c.stroke(this.paths);
    });
  }

  name(c, time) {
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = '#fff3c2';
    c.lineWidth = this.n * THICK;
    c.stroke(this.paths);
    c.strokeStyle = '#fffdf4';
    c.lineWidth = this.n * THICK * 0.68;
    c.stroke(this.paths);
    // it simmers
    for (const p of this.spots) {
      const k = 0.5 + 0.5 * Math.sin(time * 1.1 + p.i * 1.9);
      disc(c, p.x, p.y, p.r * k, '#ffe594');
      if (p.i % 3 === 0) disc(c, p.x, p.y, p.r * k * 0.5, '#ffcf56');
    }
  }

  // loops of fire that leave a letter and come back to it
  loops(c, time) {
    for (const a of this.arches) {
      const life = ((time * 0.16 + a.at) % 1.6) / 1.6,
        turn = Math.floor((time * 0.16 + a.at) / 1.6),
        { x, y, way, side } = this.hearths[Math.floor(dice(a.i * 13 + turn * 3.7) * this.hearths.length)],
        grow = Math.sin(clamp(life * 1.25) * Math.PI),
        far = this.n * (0.2 + 0.36 * grow),
        base = this.n * 0.2;
      if (grow < 0.05) continue;
      const foot = (k) => [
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
        c.beginPath();
        c.moveTo(...foot(-1));
        c.bezierCurveTo(...top(-1), ...top(1), ...foot(1));
        c.stroke();
      }
    }
  }

  draw(c, s) {
    c.fillStyle = PAGE;
    c.fillRect(0, 0, s.W, s.H);
    c.save();
    c.translate(this.x, this.y);
    this.heat(c, s.time);
    this.gas.draw(c, s.time, s.sharp);
    this.loops(c, s.time);
    this.name(c, s.time);
    const k = clamp(this.wait / BUMP),
      [ax, ay] = this.path.at(-2),
      [bx, by] = this.path.at(-1),
      at = [mix(ax, bx, k), mix(ay, by, k)];
    trail(c, [...this.path.slice(0, -1), at], this.n * 0.075);
    for (const [i, [x, y]] of this.path.slice(-9, -1).entries())
      disc(c, x, y, this.n * 0.045 * (i / 9 + 0.3), '#fffdf0');
    light(c, ...at, this.n * 0.13, s.time);
    const d = this.dog;
    fetch(c, {
      x: d.x,
      y: d.y,
      size: this.n * 1.15,
      pose: 'leap',
      time: s.time,
      flip: d.flip,
      glad: true,
      glass: true,
      boots: true,
      turn: (d.flip ? 1 : -1) * mix(0.25, -0.2, clamp(d.k)),
    });
    c.restore();
    this.waiting(c, s);
  }

  // Botch has been here before. He brought a chair
  waiting(c, s) {
    const size = s.phone ? Math.min(s.W * 0.27, s.H * 0.145) : Math.min(s.H * 0.255, s.W * 0.165),
      x = s.phone ? s.W * 0.8 : s.W * 0.89,
      y = s.phone ? s.H * 0.665 : s.H * 0.885;
    c.save();
    c.translate(x, y + Math.sin(s.time * 0.9) * size * 0.02);
    // a big slow ball to stand on
    disc(c, 0, size * 0.62, size * 0.66, '#8f2450');
    c.save();
    c.beginPath();
    c.arc(0, size * 0.62, size * 0.66, 0, TAU);
    c.clip();
    disc(c, -size * 0.13, size * 0.5, size * 0.66, '#c93a55');
    disc(c, -size * 0.22, size * 0.42, size * 0.6, '#e2555a');
    c.restore();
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
    c.fillStyle = i % 2 ? '#fff0cf' : '#ff5f6d';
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
