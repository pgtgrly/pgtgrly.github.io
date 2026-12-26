/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, the studio's robot, in pencil: a big head that is nearly all screen, shaded dark, with two eyes rubbed out of the dark.
// His scarf is the one thing here in red crayon.
import { clamp, mix, noise } from './kit/shape.js';
import { Figure, joint } from './figure.js';
import { Scarf } from './scarf.js';
import { joints } from './botch-moves.js';
import { HATCH, GREY, RED, ORANGE, GOLD } from './pen.js';
const { sin, cos, abs, hypot } = Math;

const HEAD = [0.42, 0.33], // half as wide and half as high as the head is
  HAPPY = new Set(['cheer', 'wave', 'swing']),
  SHUT = new Set(['sleep', 'ears']),
  WIDE = new Set(['up', 'down']);
const box = (w, h, c) => [
  [-w + c, -h],
  [w - c, -h],
  [w, -h + c],
  [w, h - c],
  [w - c, h],
  [-w + c, h],
  [-w, h - c],
  [-w, -h + c],
];

export class Botch extends Figure {
  constructor(look, scene, D, o) {
    super(look, scene, D, {
      ...o,
      seed: 5,
      parts: ['feet', 'legs', 'body', 'arms', 'head', 'face', 'aerial', 'scarf'],
    });
    Object.assign(this, { ph: 0, sq: 0, swingA: 0, look2: [1, 0], J: null });
    this.scarf = new Scarf();
    this.bent = this.wag = this.was = 0; // the aerial: how far it is bent, how fast it moves, how fast he went just now
  }
  step(dt) {
    this.t += dt;
    const halt = this.pose === 'climb' && abs(this.v) < 0.1;
    if (!halt) this.ph += dt * clamp(abs(this.v) * 1.95, 5, 17);
    const to = joints(this),
      J = (this.J ||= to),
      k = 1 - Math.exp(-dt * (this.pose === 'run' ? 34 : 20));
    for (const n in to) J[n] = [mix(J[n][0], to[n][0], k), mix(J[n][1], to[n][1], k)];
    this.sq -= this.sq * Math.min(1, dt * 11);
    this.wag += ((this.was - this.v) * 0.5 - this.bent * 160 - this.wag * 7 + this.sq * 20) * dt;
    this.bent = clamp(this.bent + this.wag * dt, -0.5, 0.5);
    this.was = this.v;
    this.settle(dt);
    this.scarf.step(dt, {
      x: this.x / this.hs + J.neck[0] * this.face,
      y: this.y / this.hs + J.neck[1] + 0.03,
      ground: this.y / this.hs,
      face: this.face,
      v: this.v,
      t: this.t,
      pose: this.pose,
    });
  }
  // from his own measure to the paper: turned the way he faces, and squashed when he lands
  Q([a, b]) {
    return [a * this.face * (1 + this.sq * 0.22), b * (1 - this.sq * 0.34)];
  }
  sketch() {
    const { hip, neck, foot0, foot1, hand0, hand1 } = this.J,
      up = [mix(hip[0], neck[0], 0.84), mix(hip[1], neck[1], 0.84)];
    this.part('arms');
    this.arm([up[0] - 0.16, up[1]], hand0);
    this.part('legs');
    this.leg([hip[0] - 0.08, hip[1] - 0.06], foot0);
    this.part('scarf');
    this.scarf.draw(this, this.x / this.hs, this.y / this.hs);
    this.body(hip, neck);
    this.part('legs');
    this.leg([hip[0] + 0.09, hip[1] - 0.06], foot1);
    this.head();
    this.part('scarf');
    this.scarf.knot(this, this.Q([neck[0], neck[1] + 0.03]));
    this.part('arms');
    this.hand = this.arm([up[0] + 0.17, up[1]], hand1);
    if (this.pose === 'light') this.match(this.hand);
    if (this.pose === 'sleep') this.snore();
  }
  limb(a, b, l, side, w) {
    const [kx, ky, ex, ey] = joint(a[0], a[1], b[0], b[1], l, side),
      A = this.Q(a),
      K = this.Q([kx, ky]),
      E = this.Q([ex, ey]),
      half = (P, R) => [(P[0] + R[0]) / 2, (P[1] + R[1]) / 2],
      pts = [A, half(A, K), K, half(K, E), E];
    this.rub(pts, w + 0.06);
    this.pen.line(pts, { w, ink: GREY, taper: 0, press: 1.2 });
    return E;
  }
  arm(from, to) {
    const E = this.limb(from, to, 0.3, -1, 0.085);
    this.spot(E[0], E[1], 0.1);
    this.pen.ring(E[0], E[1], 0.075, { w: 0.055, press: 1.2, n: 9, from: 1 });
    return E;
  }
  leg(from, to) {
    const [x, y] = this.limb(from, [to[0], to[1] + 0.07], 0.28, 1, 0.12),
      f = this.face;
    this.part('feet');
    const sole = [
      [x - 0.11 * f, y - 0.07],
      [x + 0.2 * f, y - 0.07],
      [x + 0.2 * f, y - 0.01],
      [x + 0.1 * f, y + 0.07],
      [x - 0.1 * f, y + 0.08],
    ];
    this.shape(
      sole,
      [
        [x - 0.11 * f, y],
        [x + 0.2 * f, y - 0.01],
      ],
      0.18,
    );
    for (let i = 0; i < 4; i++)
      this.pen.line(
        [
          [x + (i * 0.07 - 0.08) * f, y - 0.05],
          [x + (i * 0.06 - 0.04) * f, y + 0.04],
        ],
        { w: 0.05, taper: 0.1 },
      );
  }
  body(hip, neck) {
    this.part('body');
    const p = this.pen,
      f = this.face,
      a = this.Q(hip),
      b = this.Q(neck),
      L = hypot(b[0] - a[0], b[1] - a[1]) || 1,
      ux = (b[0] - a[0]) / L,
      uy = (b[1] - a[1]) / L,
      at = (t, s) => [a[0] + ux * t + uy * s, a[1] + uy * t - ux * s];
    this.shape(
      [
        at(-0.12, -0.2),
        at(-0.12, 0.2),
        at(0.02, 0.27),
        at(L - 0.1, 0.25),
        at(L, 0.16),
        at(L, -0.16),
        at(L - 0.1, -0.25),
        at(0.02, -0.27),
      ],
      [at(-0.13, 0), at(L * 0.5, 0), at(L, 0)],
      0.5,
    );
    for (let i = 0; i < 9; i++) {
      const t = -0.08 + (i * (L + 0.02)) / 9;
      p.line([at(t, -0.24 * f), at(t + 0.07, 0), at(t + 0.1, 0.23 * f)], {
        w: 0.05,
        kind: HATCH,
        press: 1.3,
        taper: 0.1,
      });
    }
    // his pale round tummy, and the patch on it
    const [cx, cy] = at(L * 0.42, 0.04 * f);
    this.spot(cx, cy, 0.14);
    p.ring(cx, cy, 0.145, { w: 0.045, press: 1, n: 14, from: 2 });
    p.line(
      [
        [cx - 0.04, cy - 0.04],
        [cx + 0.045, cy + 0.045],
      ],
      { w: 0.035, taper: 0 },
    );
    p.line(
      [
        [cx - 0.04, cy + 0.045],
        [cx + 0.045, cy - 0.04],
      ],
      { w: 0.035, taper: 0 },
    );
  }
  head() {
    const p = this.pen,
      f = this.face,
      [cx, cy] = this.Q(this.J.head),
      a = -this.J.tilt[0] * f,
      c = cos(a),
      s = sin(a),
      at = ([u, v]) => [cx + u * c - v * s, cy + u * s + v * c],
      [w, h] = HEAD;
    this.part('aerial');
    this.aerial(at, f);
    this.part('head');
    for (const k of [-1, 1]) {
      const e = at([k * (w + 0.05), 0.0]);
      this.spot(e[0], e[1], 0.1);
      p.ring(e[0], e[1], 0.09, { w: 0.06, press: 1.2, n: 10, from: 1 });
    }
    this.shape(box(w, h, 0.12).map(at), [at([-w, 0]), at([w, 0])], h * 2, {
      w: 0.07,
      press: 1.35,
    });
    this.part('face');
    this.screen(p, at, [w - 0.075, h - 0.07]);
    this.eyes(p, at, f);
  }
  // the dark of the screen is hatching, one way and then the other
  screen(p, at, [w, h]) {
    p.line([...box(w, h, 0.09), box(w, h, 0.09)[0]].map(at), { w: 0.05, taper: 0, press: 1.2 });
    const edge = (y) => w - Math.max(0, abs(y) - h + 0.09);
    for (let i = 0; i < 9; i++) {
      const y = -h + 0.035 + (i * (h * 2 - 0.07)) / 8,
        e = edge(y);
      p.line([at([-e, y - 0.02]), at([0, y + 0.012]), at([e, y + 0.01])], {
        w: 0.075,
        press: 1.05,
        taper: 0,
      });
    }
    for (let i = 0; i < 11; i++) {
      const x = -w + 0.05 + (i * (w * 2 - 0.1)) / 10;
      p.line([at([x - 0.04, -h + 0.03]), at([x + 0.04, h - 0.03])], { w: 0.05, press: 0.9, taper: 0 });
    }
  }
  eyes(p, at, f) {
    const lx = clamp(this.look2[0], -1, 1) * 0.07 + 0.03 * f,
      ly = clamp(this.look2[1], -1, 1) * 0.05,
      shut = SHUT.has(this.pose) || (!this.still && noise(this.t * 1.6 + 4, 3, 0) > 0.8),
      tall = WIDE.has(this.pose) ? 0.11 : 0.075;
    for (const k of [-1, 1]) {
      const x = lx + k * 0.135;
      if (HAPPY.has(this.pose))
        this.rub([at([x - 0.065, ly - 0.05]), at([x, ly + 0.05]), at([x + 0.065, ly - 0.05])], 0.045);
      else if (shut) this.rub([at([x - 0.06, ly]), at([x + 0.06, ly])], 0.045);
      else this.rub([at([x, ly - tall]), at([x, ly + tall])], 0.095);
    }
    if (HAPPY.has(this.pose))
      this.rub([at([lx - 0.05, ly - 0.14]), at([lx, ly - 0.17]), at([lx + 0.05, ly - 0.14])], 0.035);
  }
  aerial(at, f) {
    const b = this.bent,
      h = HEAD[1],
      top = [0.1 * f + b * 0.5, h + 0.36 - abs(b) * 0.2],
      pts = [
        at([-0.05 * f, h - 0.02]),
        at([-0.08 * f + b * 0.08, h + 0.12]),
        at([0.05 * f + b * 0.25, h + 0.2]),
        at(top),
      ];
    this.rub(pts, 0.1);
    this.pen.line(pts, { w: 0.055, taper: 0, press: 1.25 });
    const [x, y] = at(top);
    this.shape(
      [
        [x - 0.06, y - 0.05],
        [x + 0.06, y - 0.06],
        [x + 0.065, y + 0.06],
        [x - 0.055, y + 0.065],
      ],
      [
        [x - 0.06, y],
        [x + 0.06, y],
      ],
      0.12,
    );
    this.pen.line(
      [
        [x - 0.05, y - 0.02],
        [x + 0.05, y + 0.03],
      ],
      { w: 0.09, taper: 0, ink: RED },
    );
  }
  match([x, y]) {
    const f = this.face,
      p = this.pen;
    p.line(
      [
        [x, y],
        [x + 0.22 * f, y + 0.12],
      ],
      { w: 0.04, taper: 0 },
    );
    p.dot(x + 0.25 * f, y + 0.15, 0.07, { ink: ORANGE, seed: 3 });
    p.dot(x + 0.26 * f, y + 0.23, 0.045, { ink: GOLD, seed: 4 });
  }
  snore() {
    for (let i = 0; i < 3; i++) {
      const q = (this.t * 0.5 + i / 3) % 1,
        x = (this.J.head[0] + 0.2 + q * 0.5) * this.face,
        y = this.J.head[1] + 0.45 + q * 0.8,
        s = 0.1 + q * 0.12;
      this.pen.line(
        [
          [x - s, y + s],
          [x + s, y + s],
          [x - s, y - s],
          [x + s, y - s],
        ],
        { w: 0.04, taper: 0, press: 1 - q * 0.8 },
      );
    }
  }
}
