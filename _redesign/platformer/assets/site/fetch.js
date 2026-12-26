/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch, the studio's robot dog, in pencil, with a stub of the pencil in his mouth. Whatever is drawn in this game, he drew it.
import { clamp, mix, noise } from './kit/shape.js';
import { Figure, joint } from './figure.js';
import { HATCH, GREY, RED } from './pen.js';
const { sin, cos, abs, max } = Math;

const HEAD = [0.27, 0.215],
  HAPPY = new Set(['sit', 'proud']),
  // the body is one stiff box: where its hind end is, how it is tilted, and how the head is held
  STANCE = {
    stand: { hip: 0.42, tilt: 0, neck: 0.12 },
    run: { hip: 0.44, tilt: 0, neck: 0.02 },
    leap: { hip: 0.46, tilt: 0.3, neck: 0.05 },
    fall: { hip: 0.46, tilt: -0.22, neck: 0.1 },
    climb: { hip: 0.42, tilt: 1.2, neck: -0.5 },
    reach: { hip: 0.42, tilt: 1.0, neck: -0.45 },
    sit: { hip: 0.2, tilt: 0.75, neck: -0.42 },
    proud: { hip: 0.2, tilt: 0.75, neck: -0.2 },
    lie: { hip: 0.16, tilt: 0, neck: -0.2 },
    draw: { hip: 0.42, tilt: -0.22, neck: -0.24 },
    dig: { hip: 0.5, tilt: -0.4, neck: -0.2 },
  };

export class Fetch extends Figure {
  constructor(look, scene, D, o) {
    super(look, scene, D, { ...o, seed: 11 });
    Object.assign(this, {
      ph: 0,
      ear: 0,
      earV: 0,
      was: 0,
      stub: true,
      rise: 1,
      J: null,
      look2: [1, 0],
    });
  }
  step(dt) {
    this.t += dt;
    this.ph += dt * clamp(abs(this.v) * 2.4, 5, 21);
    const s = STANCE[this.pose] ?? STANCE.stand,
      J = (this.J ||= { ...s }),
      k = 1 - Math.exp(-dt * 18);
    for (const n in s) J[n] = mix(J[n], s[n], k);
    this.bob = this.pose === 'run' ? sin(this.ph) * 0.1 : 0;
    // the ear is always a little late
    this.earV += ((this.was - this.v) * 0.8 - this.ear * 130 - this.earV * 6) * dt;
    this.ear = clamp(this.ear + this.earV * dt, -0.8, 0.8);
    this.was = this.v;
    this.settle(dt);
  }
  // from the body's own measure to the paper
  B([a, b]) {
    const { hip, tilt } = this.J,
      q = tilt + this.bob,
      x = a * cos(q) - b * sin(q),
      y = a * sin(q) + b * cos(q);
    return [(x - 0.28 * cos(this.J.tilt) - 0.06) * this.face, hip + y];
  }
  paws() {
    const t = this.t,
      p = this.pose,
      ph = this.ph;
    if (p === 'run') {
      const f = (q) => [cos(q) * 0.24, max(0, sin(q)) * 0.17];
      return [f(ph), f(ph + 0.7), f(ph + 2.8), f(ph + 3.5)];
    }
    if (p === 'leap')
      return [
        [-0.26, 0.02],
        [-0.2, 0.08],
        [0.24, 0.16],
        [0.3, 0.1],
      ];
    if (p === 'fall')
      return [
        [-0.16, 0.16],
        [-0.1, 0.1],
        [0.12, -0.02],
        [0.18, 0.04],
      ];
    if (p === 'climb')
      return [
        [0, 0.09 * sin(ph)],
        [0.08, -0.09 * sin(ph)],
        [0.1, 0.5 + 0.14 * sin(ph)],
        [0.16, 0.5 - 0.14 * sin(ph)],
      ];
    if (p === 'reach')
      return [
        [0, 0],
        [0.09, 0],
        [0.12, 0.5],
        [0.24, 0.42 + 0.03 * sin(t * 13)],
      ];
    if (p === 'sit' || p === 'proud')
      return [
        [0.2, 0],
        [0.26, 0],
        [0.02, 0],
        [0.09, 0],
      ];
    if (p === 'lie')
      return [
        [0.12, 0],
        [0.18, 0],
        [0.24, 0],
        [0.32, 0],
      ];
    if (p === 'dig')
      return [
        [-0.05, 0],
        [0.02, 0],
        [0.1 + 0.12 * sin(t * 21), 0.06],
        [0.16 - 0.12 * sin(t * 21), 0.06],
      ];
    return [
      [-0.03, 0],
      [0.05, 0],
      [-0.03, 0],
      [0.05, 0],
    ];
  }
  sketch(p) {
    const f = this.face,
      feet = this.paws(),
      low = this.pose === 'lie' || this.pose === 'sit' || this.pose === 'proud',
      hang = [
        [-0.05, -0.1],
        [0.05, -0.12],
        [0.5, -0.1],
        [0.6, -0.12],
      ].map((q) => this.B(q)),
      leg = (i) => this.leg(hang[i], [hang[i][0] + feet[i][0] * f, feet[i][1]], i > 1 ? -1 : low ? -1 : 1);
    leg(0);
    leg(2);
    this.tail(p);
    this.body(p);
    leg(1);
    leg(3);
    this.head(p);
  }
  leg(a, b, side) {
    const [kx, ky, x, y] = joint(a[0], a[1], b[0], b[1] + 0.04, 0.2, side * this.face),
      pts = [a, [kx, ky], [x, y]];
    this.rub(pts, 0.17);
    this.pen.line(pts, { w: 0.1, taper: 0, press: 1.2 });
    const toe = [
      [x - 0.05 * this.face, y - 0.01],
      [x + 0.09 * this.face, y - 0.01],
    ];
    this.rub(toe, 0.15);
    this.pen.line(toe, { w: 0.095, taper: 0, press: 1.3 });
  }
  // a bent wire with a pale tip
  tail(p) {
    const joy = this.pose === 'lie' ? 0.25 : HAPPY.has(this.pose) ? 1 : 0.6,
      w = this.still ? 0.2 : sin(this.t * (6 + 8 * joy)) * 0.17 * joy,
      a = this.B([-0.12, 0.08]),
      f = this.face,
      pts = [
        a,
        [a[0] - 0.15 * f, a[1] + 0.12],
        [a[0] - (0.11 + w * 0.5) * f, a[1] + 0.27],
        [a[0] - (0.22 + w) * f, a[1] + 0.4],
      ],
      e = pts[3];
    this.rub(pts, 0.11);
    p.line(pts, { w: 0.06, taper: 0, press: 1.2 });
    this.spot(e[0], e[1], 0.08);
    p.ring(e[0], e[1], 0.065, { w: 0.05, press: 1.2, n: 9, from: 1 });
  }
  body(p) {
    const at = (a, b) => this.B([a, b]);
    this.shape(
      [
        at(-0.14, -0.1),
        at(-0.08, -0.17),
        at(0.62, -0.17),
        at(0.7, -0.1),
        at(0.7, 0.1),
        at(0.62, 0.18),
        at(-0.06, 0.18),
        at(-0.14, 0.1),
      ],
      [at(-0.14, 0), at(0.3, 0), at(0.7, 0)],
      0.36,
    );
    for (let i = 0; i < 11; i++) {
      const x = 0.12 + i * 0.05;
      p.line([at(x - 0.03, -0.15), at(x + 0.03, 0.0 + 0.03 * sin(i * 3))], {
        w: 0.045,
        kind: HATCH,
        press: 1.2,
        taper: 0.1,
      });
    }
    // the pad on his hip, with a plus on it
    const [x, y] = at(0.02, 0.01);
    this.spot(x, y, 0.12);
    p.ring(x, y, 0.115, { w: 0.045, press: 1.1, n: 12, from: 2 });
    p.line(
      [
        [x - 0.05, y],
        [x + 0.05, y],
      ],
      { w: 0.04, taper: 0, press: 1.2 },
    );
    p.line(
      [
        [x, y - 0.05],
        [x, y + 0.05],
      ],
      { w: 0.04, taper: 0, press: 1.2 },
    );
  }
  head(p) {
    const f = this.face,
      [nx, ny] = this.B([0.66, 0.1]),
      q = this.J.neck + this.J.tilt * 0.25 + this.look2[1] * 0.12,
      cx = nx + 0.13 * f,
      cy = ny + 0.24 + this.bob * 0.4,
      c = cos(q * f),
      s = sin(q * f),
      at = ([u, v]) => [cx + (u * c * f - v * s), cy + (u * s * f + v * c)],
      [w, h] = HEAD;
    const collar = [this.B([0.56, 0.17]), [nx + 0.06 * f, ny + 0.03]];
    this.rub(collar, 0.2);
    p.line(collar, { w: 0.13, ink: RED, taper: 0, press: 1.25 });
    this.shape(
      [
        [-w + 0.07, -h],
        [w - 0.07, -h],
        [w, -h + 0.07],
        [w, h - 0.1],
        [w - 0.1, h],
        [-w + 0.09, h],
        [-w, h - 0.09],
        [-w, -h + 0.07],
      ].map(at),
      [at([-w, 0]), at([w, 0])],
      h * 2,
      { w: 0.065 },
    );
    this.face_(p, at, w, h);
    if (this.stub) this.pencil(p, at, w, h);
    this.muzzle = at([w + 0.42, -h * 0.6]);
    this.flap(p, at, h);
  }
  face_(p, at, w, h) {
    const x0 = -w + 0.17,
      x1 = w - 0.05;
    for (let i = 0; i < 7; i++) {
      const y = -h + 0.07 + (i * (h * 2 - 0.14)) / 6;
      p.line([at([x0, y]), at([x1, y + 0.01])], { w: 0.07, press: 1.1, taper: 0 });
    }
    for (let i = 0; i < 6; i++) {
      const x = x0 + 0.02 + (i * (x1 - x0 - 0.04)) / 5;
      p.line([at([x - 0.02, -h + 0.06]), at([x + 0.02, h - 0.06])], { w: 0.05, press: 0.9, taper: 0 });
    }
    const lx = (x0 + x1) / 2 + clamp(this.look2[0] * this.face, -1, 1) * 0.03,
      shut = this.pose === 'lie' || (!this.still && noise(this.t * 1.5 + 40, 7, 0) > 0.8);
    for (const k of [-1, 1]) {
      const x = lx + k * 0.08;
      if (HAPPY.has(this.pose))
        this.rub([at([x - 0.045, -0.02]), at([x, 0.05]), at([x + 0.045, -0.02])], 0.035);
      else if (shut) this.rub([at([x - 0.045, 0]), at([x + 0.045, 0])], 0.035);
      else this.rub([at([x, -0.045]), at([x, 0.06])], 0.07);
    }
  }
  // the floppy ear, all graphite
  flap(p, at, h) {
    const e = this.ear + this.bob * 1.5,
      pts = [
        at([-0.16, h - 0.02]),
        at([-0.25 - e * 0.1, h - 0.06 + abs(e) * 0.12]),
        at([-0.31 - e * 0.25, h - 0.23 + abs(e) * 0.3]),
      ];
    this.rub(pts, 0.21);
    p.line(pts, { w: 0.155, taper: 0, press: 1.4 });
    p.line(pts, { w: 0.09, taper: 0, press: 1.3 });
  }
  // the stub: held crosswise, point forward. `nib` is where it touches the paper
  pencil(p, at, w, h) {
    const a = at([w - 0.2, -h + 0.0]),
      b = at([w + 0.17, -h - 0.05]),
      n = at([w + 0.3, -h - 0.07]),
      ux = (b[0] - a[0]) * 0.13,
      uy = (b[1] - a[1]) * 0.13;
    this.rub([a, b], 0.17);
    this.rub([b, n], 0.1);
    p.line(
      [
        [a[0] - uy, a[1] + ux],
        [b[0] - uy, b[1] + ux],
      ],
      { w: 0.04, taper: 0, press: 1.2 },
    );
    p.line(
      [
        [a[0] + uy, a[1] - ux],
        [b[0] + uy, b[1] - ux],
      ],
      { w: 0.04, taper: 0, press: 1.2 },
    );
    p.line([a, b], { w: 0.03, taper: 0, press: 0.9 });
    p.line(
      [
        [a[0] - uy, a[1] + ux],
        [a[0] + uy, a[1] - ux],
      ],
      { w: 0.06, taper: 0, press: 1.2 },
    );
    p.line([[b[0] - uy, b[1] + ux], n, [b[0] + uy, b[1] - ux]], { w: 0.04, taper: 0, press: 1.2 });
    p.line([[mix(b[0], n[0], 0.6), mix(b[1], n[1], 0.6)], n], { w: 0.07, taper: 0, press: 1.5, ink: GREY });
    this.nib = n;
  }
  // a place on his drawing, as a place on the desk
  desk([a, b]) {
    const c = cos(this.spin),
      s = sin(this.spin);
    return [this.x + (a * c - b * s) * this.hs, this.y + (a * s + b * c) * this.hs];
  }
  // the point of his pencil
  point() {
    return this.desk(this.nib ?? [0.6 * this.face, 0.5]);
  }
  // where he carries things
  mouth() {
    return this.desk(this.muzzle ?? [0.7 * this.face, 0.6]);
  }
}
