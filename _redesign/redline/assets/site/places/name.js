/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name: ten hollow letters that come from behind your head as dark shapes with a faint edge and stop in front of you; only then does the light inside them come up, slowly, because nothing in here may flash.
import { tin, show } from '../solid.js';
import { turned } from '../eye.js';
import { net } from '../ground.js';

const FLOOR = -7;
const COMES = 1.3; // seconds a letter takes from behind us to its place
const AFTER = 0.11; // and so much later comes the next

const GLOWS = 1.55; // seconds the light in it takes to come up
const EDGE = 2; // how bright its rim is before

/** How the two words stand: high, tall, deep, gap: a letter; at: the middle of the word; way: how it is turned. */
const WIDE = [
  { word: 0, high: 2.6, tall: 1, deep: 1.35, rim: 0.4, gap: 0.3, at: [-1, 1.25, 8.6], turn: 0.1 },
  { word: 1, high: 2.6, tall: 1, deep: 1.35, rim: 0.4, gap: 0.3, at: [1.55, -1.72, 6.9], turn: -0.12 },
];
const SLIM = [
  { word: 0, high: 2.75, tall: 2.4, deep: 1.2, rim: 0.4, gap: 0.14, at: [0, 1.45, 12], turn: 0.05 },
  { word: 1, high: 3.1, tall: 2, deep: 1.3, rim: 0.4, gap: 0.2, at: [0, -1.85, 10.6], turn: -0.06 },
];

const ease = (k) => 1 - (1 - k) ** 3;

export class Name {
  constructor(words, slim) {
    this.slim = slim;
    this.letters = (slim ? SLIM : WIDE).flatMap((row, r) => {
      const tins = [...words[row.word].toUpperCase()].map((c) => tin(c, row));
      const whole = tins.reduce((s, t) => s + t.wide + row.gap, -row.gap);
      let x = -whole / 2;
      return tins.map((body, i) => {
        const own = [x + body.wide / 2, 0, 0];
        x += body.wide + row.gap;
        const way = turned(row.turn);
        return {
          body,
          way,
          at: row.at.map((v, k) => v + own[0] * way[0][k]),
          when: (r ? words[0].length : 0) + i,
          side: Math.sign(own[0]) || 1,
        };
      });
    });
  }

  /** Where the eye is. lean: [sideways, up], -1 to 1. alone: there are no words beside it. */
  eye(lean, alone) {
    return {
      at: [lean[0] * 1.5, 0.35 + lean[1] * 0.8, 0],
      yaw: lean[0] * -0.13,
      pitch: -0.02 - lean[1] * 0.07,
      lens: alone && !this.slim ? 0.66 : 0.5, // two pictures side by side are narrower: a step back
      lift: this.slim && !alone ? -0.1 : -(this.raise || 0),
      glass: 12,
      unit: 0.133,
    };
  }

  /** since: seconds since the letters set off. */
  draw(tube, { since = Infinity }) {
    net(tube, { from: [-60, 1], to: [60, 81], step: 4, high: () => FLOOR, level: 1.9 });
    this.letterings(tube, since);
  }

  letterings(tube, since) {
    for (const { body, at, way, when, side } of this.letters) {
      const own = since - when * AFTER;
      const k = ease(Math.min(1, Math.max(0, own / COMES)));
      const on = Math.min(1, Math.max(0, (own - COMES * 0.7) / GLOWS));
      if (k <= 0) continue;
      const away = (1 - k) * 13;
      const frame = { at: [at[0] + side * (1 - k) * 1.2, at[1] + (1 - k) * 3.4, at[2] - away], way };
      const lamp = frame.at[2] + body.deep; // the light stands at the back of the tin
      show(tube, body, frame, {
        rim: EDGE + (4.4 - EDGE) * on,
        wall: (lit) => (0.55 + lit * 1.7) * on,
        lining: (lit) => (x, y, z) => (3.7 + lit * 0.5 - Math.max(0, lamp - z) * 1.75) * on,
        back: 3.65 * on,
      });
    }
  }
}
