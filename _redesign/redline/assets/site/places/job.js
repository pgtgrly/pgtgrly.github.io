/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The work: a search. We are inside a drawer as long as a street, and its walls, floor and ceiling are thousands of cards. A sheet of light goes down between them, one card far off lights up, comes flying, holds still in front of you and leaves past your ear.
import { block, show } from '../solid.js';
import { sheet, write } from '../letters.js';
import { turned, seenBy } from '../eye.js';
import { dice } from '../ground.js';

const FROM = -6; // where the cards begin and end
const TO = 62;
const FINE = 0.8; // from one row of cards to the next, close by
const COARSE = 2.4; // and further off
const CHANGES = 22;
const ROUND = 15; // seconds from one search to the next
const SEARCH = 5.4; // the sheet is on its way
const FOUND = 3.6; // a card answers
const ARRIVES = 7.4;
const LEAVES = 12.6;
const GONE = 14.2;
const STANDS = 9; // the moment for a still

const WIDE = { half: [3.5, 2.35], many: [8, 5], card: [1.5, 0.9], stops: [0.62, 0.42, 3.4], ear: 1.5 };
const SLIM = { half: [2.1, 3.1], many: [5, 7], card: [1.18, 0.78], stops: [0, -0.62, 3.5], ear: 0.9 };

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, k) => a + (b - a) * k;

export class Job {
  constructor(slim, { project }) {
    this.slim = slim;
    this.news = []; // what there is to hear
    this.p = slim ? SLIM : WIDE;
    this.cards = this.fill();
    const [a, b] = this.p.half;
    this.rails = [-1, -0.5, 0, 0.5, 1].flatMap((k) => [
      [a, k * b],
      [-a, k * b],
      [k * a, b],
      [k * a, -b],
    ]);
    const [w, h] = this.p.card;
    this.found = block(
      [
        [
          [-w / 2 + 0.12, -h / 2],
          [w / 2 - 0.12, -h / 2],
          [w / 2, -h / 2 + 0.12],
          [w / 2, h / 2 - 0.12],
          [w / 2 - 0.12, h / 2],
          [-w / 2 + 0.12, h / 2],
          [-w / 2, h / 2 - 0.12],
          [-w / 2, -h / 2 + 0.12],
        ],
      ],
      0.07,
    );
    const free = sheet(project, { high: 1 });
    this.says = sheet(project, { high: Math.min(0.26, (w * 0.84) / free.wide) });
    this.title = slim
      ? { at: [0, 0.95, 4], high: 0.24, most: 2.2, plate: true }
      : { at: [0, -1.05, 4], high: 0.26, most: 3.6, plate: true };
  }

  /** All the cards, from near to far: { z, loop, level }. Each stands out of its wall by another bit. */
  fill() {
    const chance = dice(5);
    const { half, many } = this.p;
    const out = [];
    for (let z = FROM; z < TO; z += z < CHANGES ? FINE : COARSE) {
      for (let wall = 0; wall < 4; wall++) {
        const lying = wall % 2; // floor and ceiling
        const n = many[lying ? 0 : 1];
        const [long, deep] = lying ? [half[0], half[1]] : [half[1], half[0]];
        const s = wall < 2 ? 1 : -1;
        for (let i = 0; i < n; i++) {
          const [a, b] = [i + 0.06, i + 0.94].map((v) => ((v / n) * 2 - 1) * long);
          const out_ = (deep - 0.28 - 0.5 * chance() ** 2) * s;
          const back = deep * s;
          const loop = lying
            ? [
                [a, back],
                [b, back],
                [b, out_],
                [a, out_],
              ]
            : [
                [back, a],
                [back, b],
                [out_, b],
                [out_, a],
              ];
          out.push({ z, loop, level: 0.35 + chance() * 1.1 });
        }
      }
    }
    return out;
  }

  eye(lean) {
    const { slim } = this;
    return {
      at: [lean[0] * (slim ? 0.5 : 0.9), lean[1] * 0.6, 0],
      yaw: lean[0] * -0.09,
      pitch: lean[1] * -0.05,
      lens: slim ? 0.62 : 0.5,
      push: slim ? 0 : 0.14,
      lift: slim ? 0.06 : -0.02,
      glass: 7,
      unit: 0.22,
    };
  }

  step(dt, here) {
    const t = (here + 0.6) % ROUND;
    if (t > FOUND && t - dt <= FOUND) this.news.push('card');
  }

  /** here: seconds since somebody came to look. */
  draw(tube, { here = Infinity }) {
    const t = here === Infinity ? STANDS : (here + 0.6) % ROUND;
    const see = seenBy(tube.eye);
    const light = mix(7, TO + 8, (t / SEARCH) ** 1.25);
    const fades = Math.min(1, t / 1.4); // it comes up slowly
    for (const { z, loop, level } of this.cards) {
      const ahead = z - tube.eye.at[2];
      if (ahead < 0.35) continue;
      const near = (z - light) / 2.4;
      const found = t < SEARCH && Math.abs(near) < 2.5 ? 1.3 * fades * Math.exp(-near * near) : 0;
      const s = level * Math.exp(-Math.max(0, ahead - 3) / 26) + found;
      const at = loop.map(([x, y]) => see([x, y, z]));
      tube.face([at], s, { lit: true });
      if (ahead < 34) tube.wire(at[2], at[3], 1.2 + s * 0.95, { lit: true });
    }
    // the rails the cards run on, and the sheet itself: a frame as wide as the drawer
    const [w, h] = this.p.half;
    const from = tube.eye.at[2] + 0.4;
    for (const [x, y] of this.rails) tube.wire(see([x, y, Math.max(FROM, from)]), see([x, y, TO]), 2.2);
    const frame = [
      [-w, -h],
      [w, -h],
      [w, h],
      [-w, h],
    ].map(([x, y]) => see([x * 0.73, y * 0.62, light]));
    if (t < SEARCH) frame.reduce((a, b) => (tube.wire(a, b, 3.6 * fades, { lit: true }), b), frame.at(-1));
    if (t > FOUND && t < GONE) this.answer(tube, t);
  }

  /** The card that was meant. */
  answer(tube, t) {
    const { half, stops, ear } = this.p;
    const on = smooth(FOUND, FOUND + 1.6, t);
    const k = smooth(FOUND + 0.5, ARRIVES, t);
    const off = smooth(LEAVES, GONE, t) ** 1.6;
    const start = [half[0] - 0.75, 0.5, 42];
    const sway = Math.sin(t * 0.9) * 0.05;
    const at = start.map((v, i) => mix(v, stops[i], k));
    at[1] += Math.sin(k * Math.PI) * -0.5;
    at[0] += off * ear;
    at[2] -= off * (stops[2] + 0.8);
    const way = turned(mix(0.9, -0.14 + sway, k) + off * 0.5, mix(-0.5, 0.05, k), (1 - k) * -5);
    const frame = { at, way };
    show(tube, this.found, frame, { body: (lit) => 0.2 + lit * 0.7 });
    const see = seenBy(tube.eye, frame);
    const rim = this.found.faces[0].loops[0].map((p) => see([p[0], p[1], -0.004]));
    rim.reduce((a, b) => (tube.wire(a, b, 1 + 3 * on, { thick: 1.4, lit: true }), b), rim.at(-1));
    const [w, h] = this.p.card;
    write(tube, this.says, { at: nudge(frame, [0, h * 0.13, -0.012]), way }, 4 * on, { lit: true });
    for (const [y, long] of [
      [-0.17, 0.42],
      [-0.29, 0.26],
    ])
      tube.wire(
        see([-w * 0.42, y * h * 1.1, -0.01]),
        see([w * (long - 0.42) * 1.6, y * h * 1.1, -0.01]),
        2 * on,
        {
          lit: true,
        },
      );
  }
}
/** A place on something, in the world. */
const nudge = ({ at, way }, v) =>
  at.map((a, i) => a + v[0] * way[0][i] + v[1] * way[1][i] + v[2] * way[2][i]);
