/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, made of the same stuff as the city: clear acrylic with light in it. What they look like, and how they stand, run, sniff, fetch and work.
import { clamp } from './kit/shape.js';
import { Puppet } from './joints.js';

const IVORY = [1, 0.74, 0.42];
const TEAL = [0.015, 0.62, 0.6];
const ORANGE = [1, 0.33, 0.055];
const AMBER = [1, 0.62, 0.24];
const EYES = [0.72, 1, 0.78];
const GLASS = [0.008, 0.012, 0.02];
const GREY = [0.35, 0.42, 0.5];

const lit = (at, half, round, coat, o) => ({ at, half, round, coat, kind: 'lit', glow: 1, ...o });
const lamp = (at, half, round, coat, glow = 4, o) => ({ at, half, round, coat, kind: 'light', glow, ...o });
const dark = (at, half, round, coat = GLASS, o) => ({
  at,
  half,
  round,
  coat,
  kind: 'paint',
  rough: 0.12,
  ...o,
});

// a tall eye, and the two strokes it turns into when its owner is happy
const eye = (joint, name, x, y, z, w, h) => [
  [joint, { ...lamp([x, y, z], [w, h, 0.012], 0.01, EYES), name }],
  [
    joint,
    {
      ...lamp([x - w * 1.05, y, z], [w * 0.42, w * 1.9, 0.012], 0.01, EYES, 4, { turn: [0, 0, -0.75] }),
      name: 'joy',
      hidden: true,
    },
  ],
  [
    joint,
    {
      ...lamp([x + w * 1.05, y, z], [w * 0.42, w * 1.9, 0.012], 0.01, EYES, 4, { turn: [0, 0, 0.75] }),
      name: 'joy',
      hidden: true,
    },
  ],
];

class Figure extends Puppet {
  constructor(...a) {
    super(...a);
    this.t = 3;
    this.blink = 2;
    this.eyes = this.pieces.filter((p) => p.name === 'eye');
    this.joys = this.pieces.filter((p) => p.name === 'joy');
    this.tall = this.eyes[0]?.out.half[1] ?? 0;
    this.joy = 0; // seconds of happiness left
  }
  see(dt) {
    this.t += dt;
    this.blink -= dt;
    if (this.blink < -0.13) this.blink = 1.6 + 3.1 * Math.abs(Math.sin(this.t * 7.7));
    this.joy = Math.max(0, this.joy - dt);
    const happy = this.joy > 0;
    for (const p of this.joys) p.hidden = !happy;
    for (const p of this.eyes) {
      p.hidden = happy;
      p.out.half[1] = this.tall * (this.blink < 0 || this.asleep ? 0.13 : 1);
    }
  }
}

/* ---- Fetch ---- */
const LEG = [
  ['fl', -0.17, 0.36],
  ['fr', 0.17, 0.36],
  ['bl', -0.18, -0.36],
  ['br', 0.18, -0.36],
];
export class Fetch extends Figure {
  constructor(size, word) {
    const joints = {
      body: [null, [0, 0.92, 0]],
      neck: ['body', [0, 0.14, 0.42]],
      head: ['neck', [0, 0.36, 0.1]],
      ear: ['head', [-0.25, 0.24, -0.03]],
      stem: ['head', [0.1, 0.28, -0.06]],
      tail: ['body', [0, 0.16, -0.5]],
      tail2: ['tail', [0, 0.3, 0]],
      tail3: ['tail2', [0, 0.28, 0]],
    };
    const pieces = [
      ['body', lit([0, -0.08, 0.2], [0.23, 0.22, 0.29], 0.16, TEAL)],
      ['body', lit([0, 0.1, 0.02], [0.27, 0.17, 0.48], 0.14, IVORY, { say: word })],
      ['body', lit([0, -0.02, -0.36], [0.24, 0.22, 0.2], 0.16, IVORY)],
      ['neck', lit([0, 0.14, 0.03], [0.13, 0.2, 0.13], 0.1, IVORY, { turn: [0.3, 0, 0] })],
      [
        'neck',
        lit([0, 0.05, 0.0], [0.19, 0.045, 0.19], 0.03, ORANGE, {
          shape: 'can',
          turn: [0.35, 0, 0],
          glow: 1.5,
        }),
      ],
      ['head', lit([0, 0.06, 0.02], [0.28, 0.23, 0.25], 0.12, IVORY)],
      ['head', dark([0, 0.09, 0.25], [0.22, 0.155, 0.045], 0.045)],
      ...eye('head', 'eye', -0.085, 0.1, 0.298, 0.034, 0.075),
      ...eye('head', 'eye', 0.085, 0.1, 0.298, 0.034, 0.075),
      ['head', lit([0, -0.1, 0.38], [0.15, 0.075, 0.17], 0.065, IVORY)],
      ['head', dark([0, -0.045, 0.545], [0.052, 0.04, 0.03], 0.028, [0.02, 0.04, 0.05])],
      ['head', lit([0, -0.2, 0.34], [0.115, 0.03, 0.13], 0.028, TEAL)],
      ['ear', lit([-0.03, -0.17, 0.02], [0.05, 0.2, 0.12], 0.048, TEAL, { turn: [0, 0, -0.16] })],
      ['head', lit([0.2, 0.32, -0.04], [0.045, 0.09, 0.07], 0.04, TEAL, { turn: [0, 0, -0.3] })],
      ['stem', lit([0, 0.11, 0], [0.018, 0.12, 0.018], 0.016, GREY)],
      ['stem', lamp([0, 0.26, 0], [0.055, 0.055, 0.055], 0.012, ORANGE, 2.8)],
      ['tail', lit([0, 0.15, 0], [0.03, 0.17, 0.03], 0.029, TEAL)],
      ['tail2', lit([0, 0.14, 0], [0.028, 0.16, 0.028], 0.027, TEAL)],
      ['tail3', lit([0, 0.1, 0], [0.026, 0.12, 0.026], 0.025, TEAL)],
      ['tail3', lamp([0, 0.26, 0], [0.05, 0.05, 0.05], 0.03, EYES, 2.2)],
    ];
    for (const x of [-1, 1])
      pieces.push(
        ['body', lamp([x * 0.25, 0.0, -0.36], [0.012, 0.1, 0.034], 0.01, EYES, 0.9)],
        ['body', lamp([x * 0.25, 0.0, -0.36], [0.012, 0.034, 0.1], 0.01, EYES, 0.9)],
      );
    for (const [n, x, z] of LEG) {
      joints[n] = ['body', [x, -0.12, z]];
      joints[n + '2'] = [n, [0, -0.36, 0]];
      pieces.push(
        [n, lit([0, -0.15, 0], [0.075, 0.22, 0.09], 0.07, z > 0 ? TEAL : IVORY)],
        [n + '2', lit([0, -0.19, 0], [0.045, 0.2, 0.05], 0.043, IVORY)],
        [n + '2', lit([0, -0.4, 0.045], [0.082, 0.05, 0.115], 0.048, IVORY)],
      );
    }
    super(joints, pieces, size);
    this.does = 'sit';
    this.stride = 0;
    this.speed = 0;
    this.look = [0, 0]; // sideways, up
  }
  // `does`: sit, stand, run, sniff, bow, sad, lie
  tick(dt) {
    this.see(dt);
    this.asleep = this.does === 'lie';
    const { t, does } = this;
    const [side, up] = this.look;
    const wag = Math.sin(t * (this.joy ? 17 : 7)) * (this.joy ? 0.6 : does === 'sad' ? 0 : 0.22);
    const pose = {
      ear: [0, 0, 0.05 + 0.05 * Math.sin(t * 2.1)],
      stem: [0, 0, 0.1 * Math.sin(t * 5)],
      tail: [-0.9, 0, wag],
      tail2: [-0.35, 0, wag * 0.6],
      tail3: [0.5, 0, wag * 0.6],
      neck: [-0.1, side * 0.4, 0],
      head: [0.1 - up * 0.5, side * 0.5, 0],
    };
    let quick = 9;
    if (does === 'run') {
      quick = 30;
      this.stride += dt * (5 + this.speed * 0.16);
      const s = this.stride * Math.PI * 2;
      LEG.forEach(([n, x, z]) => {
        const f = s + (z > 0 ? 0 : 2.5) + (x > 0 ? 0.55 : 0);
        pose[n] = [0.95 * Math.sin(f) - 0.1, 0, 0];
        pose[n + '2'] = [
          z > 0 ? 0.2 + 0.75 * Math.max(0, Math.cos(f)) : 0.35 + 0.8 * Math.max(0, Math.cos(f + 0.5)),
          0,
          0,
        ];
      });
      pose.body = [0.17 * Math.sin(s + 0.8), 0, 0, 0, 0.1 * Math.sin(s * 1 + 2.2) - 0.04, 0];
      pose.neck = [0.45 - 0.14 * Math.sin(s + 0.8), 0, 0];
      pose.head = [-0.5, 0, 0.04 * Math.sin(s)];
      pose.ear = [-1.1 + 0.3 * Math.sin(s), 0, -0.25];
      pose.tail = [-1.35, 0, 0.12 * Math.sin(s)];
      pose.tail2 = [-0.15 + 0.2 * Math.sin(s + 1), 0, 0];
    } else if (does === 'sit') {
      pose.body = [-0.85, 0, 0, 0, -0.34 + 0.006 * Math.sin(t * 2.4), -0.05];
      pose.neck = [0.6, side * 0.3, 0];
      pose.head = [0.22 - up * 0.5, side * 0.6, this.puzzled ? 0.3 : 0];
      for (const n of ['fl', 'fr']) pose[n] = [0.85, 0, 0];
      for (const n of ['bl', 'br']) {
        pose[n] = [-0.35, 0, n === 'bl' ? -0.25 : 0.25];
        pose[n + '2'] = [2.45, 0, 0];
      }
      pose.tail = [-0.5, 0, wag * 1.4];
      if (this.paw) pose.fr = [-0.45 + 0.35 * Math.sin(t * 9), 0, 0.1];
    } else if (does === 'sniff') {
      pose.body = [0.2, 0, 0, 0, -0.05, 0];
      pose.neck = [1.1, 0.25 * Math.sin(t * 5), 0];
      pose.head = [0.25 + 0.06 * Math.sin(t * 24), 0, 0];
      for (const [n, , z] of LEG) pose[n] = [z > 0 ? -0.4 : -0.1, 0, 0];
      for (const n of ['fl2', 'fr2']) pose[n] = [0.35, 0, 0];
      pose.tail = [-0.3, 0, wag * 2];
    } else if (does === 'bow') {
      pose.body = [0.42, 0, 0, 0, -0.22, 0];
      pose.neck = [-0.5, side * 0.3, 0];
      pose.head = [0.1, 0, 0.16 * Math.sin(t * 3)];
      for (const n of ['fl', 'fr']) pose[n] = [-1.35, 0, 0];
      for (const n of ['bl', 'br']) pose[n] = [-0.36, 0, 0];
      pose.tail = [0.1, 0, wag * 2.2];
    } else if (does === 'sad') {
      pose.neck = [0.5, 0, 0];
      pose.head = [0.35, 0.35 * Math.sin(t * 5), 0];
      pose.tail = [-2.2, 0, 0];
      pose.ear = [0, 0, 0.2];
    } else if (does === 'lie') {
      pose.body = [0, 0, 0.0, 0, -0.62 + 0.012 * Math.sin(t * 1.3), 0];
      pose.neck = [0.75, 0.3, 0];
      pose.head = [-0.45, 0.2, 0.1];
      for (const [n, , z] of LEG) pose[n] = [z > 0 ? -1.45 : -1.1, 0, 0];
      for (const n of ['bl2', 'br2']) pose[n] = [2.3, 0, 0];
      pose.tail = [-1.5, 0, 0.5];
      pose.tail2 = [0, 0, 0.9];
    }
    this.aim(pose, dt, quick);
    return this;
  }
}

/* ---- Botch ---- */
export class Botch extends Figure {
  constructor(size) {
    const joints = {
      body: [null, [0, 0.46, 0]],
      head: ['body', [0, 0.42, 0]],
      stem: ['head', [0.12, 0.76, 0]],
      stem2: ['stem', [0, 0.2, 0]],
      al: ['body', [-0.3, 0.2, 0]],
      ar: ['body', [0.3, 0.2, 0]],
      al2: ['al', [0, -0.27, 0]],
      ar2: ['ar', [0, -0.27, 0]],
      ll: ['body', [-0.15, -0.22, 0]],
      lr: ['body', [0.15, -0.22, 0]],
    };
    const pieces = [
      ['body', lit([0, 0, 0], [0.29, 0.29, 0.24], 0.19, ORANGE)],
      ['body', lit([0, -0.01, 0.2], [0.18, 0.2, 0.06], 0.055, AMBER, { glow: 1.5 })],
      ['body', lamp([0, 0.02, 0.265], [0.022, 0.05, 0.01], 0.008, EYES, 1.2)],
      ['body', lit([0, 0.33, 0], [0.12, 0.06, 0.12], 0.02, GREY, { shape: 'can' })],
      ['head', lit([0, 0.38, 0], [0.54, 0.38, 0.4], 0.24, ORANGE)],
      ['head', dark([0, 0.38, 0.36], [0.4, 0.265, 0.07], 0.065)],
      ...eye('head', 'eye', -0.14, 0.4, 0.434, 0.058, 0.135),
      ...eye('head', 'eye', 0.14, 0.4, 0.434, 0.058, 0.135),
      ['stem', lit([0, 0.1, 0], [0.026, 0.12, 0.026], 0.024, GREY)],
      ['stem2', lit([0, 0.1, 0], [0.026, 0.12, 0.026], 0.024, GREY)],
      ['stem2', lamp([0, 0.27, 0], [0.085, 0.085, 0.085], 0.016, ORANGE, 2.8)],
    ];
    for (const x of [-1, 1]) {
      pieces.push(
        [
          'head',
          lit([x * 0.56, 0.38, -0.02], [0.17, 0.06, 0.17], 0.04, ORANGE, {
            shape: 'can',
            turn: [0, 0, Math.PI / 2],
          }),
        ],
        [
          'head',
          lit([x * 0.63, 0.38, -0.02], [0.09, 0.03, 0.09], 0.02, AMBER, {
            shape: 'can',
            turn: [0, 0, Math.PI / 2],
            glow: 1.8,
          }),
        ],
      );
      const a = x < 0 ? 'al' : 'ar';
      pieces.push(
        [a, lit([0, -0.13, 0], [0.068, 0.17, 0.068], 0.066, ORANGE)],
        [a + '2', lit([0, -0.12, 0], [0.06, 0.15, 0.06], 0.058, ORANGE)],
        [a + '2', lit([0, -0.29, 0], [0.095, 0.095, 0.095], 0.09, AMBER)],
      );
      const l = x < 0 ? 'll' : 'lr';
      pieces.push(
        [l, lit([0, -0.08, 0], [0.085, 0.1, 0.085], 0.08, ORANGE)],
        [l, lit([0, -0.19, 0.05], [0.13, 0.07, 0.17], 0.065, ORANGE)],
      );
    }
    super(joints, pieces, size);
    this.does = 'stand';
    this.look = [0, 0];
  }
  // `does`: stand, wave, work, cheer, duck, sit, ride
  tick(dt) {
    this.see(dt);
    const { t, does } = this;
    const [side, up] = this.look;
    const sway = 0.02 * Math.sin(t * 1.9);
    const pose = {
      body: [0, 0, sway],
      head: [-up * 0.4, side * 0.7, -sway * 2 + 0.03 * Math.sin(t * 1.1)],
      stem: [0, 0, -0.35 + 0.05 * Math.sin(t * 6)],
      stem2: [0, 0, 0.6 + 0.06 * Math.sin(t * 6 + 1)],
      al: [0, 0, -0.3],
      ar: [0, 0, 0.3],
      al2: [-0.3, 0, 0.1],
      ar2: [-0.3, 0, -0.1],
    };
    if (does === 'wave') {
      pose.ar = [0, 0, 2.5];
      pose.ar2 = [0, 0, 0.35 * Math.sin(t * 9)];
    } else if (does === 'work') {
      // one hand in the works, the other holding on
      pose.body = [0.12, 0, 0.05 * Math.sin(t * 2.3)];
      pose.al = [-1.5 + 0.12 * Math.sin(t * 7), 0, -0.1];
      pose.al2 = [-0.25 + 0.25 * Math.sin(t * 7 + 1), 0, 0];
      pose.ar = [-1.15, 0, 0.45];
      pose.ar2 = [-0.6, 0, -0.3];
    } else if (does === 'cheer') {
      pose.body = [0, 0, 0, 0, 0.12 * Math.abs(Math.sin(t * 8)), 0];
      pose.al = [0, 0, -2.6 + 0.2 * Math.sin(t * 16)];
      pose.ar = [0, 0, 2.6 - 0.2 * Math.sin(t * 16)];
    } else if (does === 'duck') {
      pose.body = [0.25, 0, 0, 0, -0.14, 0];
      pose.head = [0.35, 0, 0.04 * Math.sin(t * 40)];
      pose.al = [-2.6, 0, 0.35];
      pose.ar = [-2.6, 0, -0.35];
      pose.al2 = [-0.8, 0, 0];
      pose.ar2 = [-0.8, 0, 0];
      pose.ll = pose.lr = [-0.5, 0, 0];
    } else if (does === 'sit') {
      pose.body = [0, 0, sway, 0, -0.16, 0];
      pose.ll = [-1.45, 0, -0.15];
      pose.lr = [-1.45, 0, 0.15];
      pose.al = [-0.5, 0, -0.2];
      pose.ar = [-0.5, 0, 0.2];
    } else if (does === 'ride') {
      const w = 0.12 * Math.sin(t * 5.3);
      pose.body = [0, 0, w, 0, -0.05, 0];
      pose.head = [0, side * 0.7, -w * 1.4];
      pose.al = [0, 0, -1.45 - w * 2];
      pose.ar = [0, 0, 1.45 - w * 2];
      pose.al2 = pose.ar2 = [0, 0, 0];
    }
    this.aim(pose, dt, does === 'duck' ? 16 : 9);
    return this;
  }
}

// which way to look to face a point, for a figure that stands at `at` and faces `face`
export function towards(figure, point) {
  const dx = point[0] - figure.at[0];
  const dz = point[2] - figure.at[2];
  let a = Math.atan2(dx, dz) - figure.face;
  a = Math.atan2(Math.sin(a), Math.cos(a));
  const up = Math.atan2(point[1] - figure.at[1] - figure.size * 1.2, Math.hypot(dx, dz));
  return [clamp(a, -1, 1), clamp(up, -0.6, 0.8)];
}
