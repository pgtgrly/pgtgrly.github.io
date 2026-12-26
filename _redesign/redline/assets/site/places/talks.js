/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The talks: a planet for each, far off in the dark, with the town it was given in standing on it in blocks, and the town's name going round it as a ring of letters.
import { block, show } from '../solid.js';
import { glyph, FIELD } from '../glyphs.js';
import { turned, seenBy, nest } from '../eye.js';
import { dice } from '../ground.js';

const RING = 1.55; // radius of the ring, in planets
const LETTER = 0.4; // how high its letters are, in planets
const SPIN = 0.13; // how fast it goes round
const HOUSES = 30;

/** Where they hang: [x, y, z, r]. The first is the latest talk and the nearest. */
const WIDE = [
  [4.2, -0.9, 12.5, 2.8],
  [-0.8, 7.2, 27, 2.7],
  [17.5, 9.4, 36, 3.3],
  [-15, -12, 44, 4],
  [12, -15.5, 42, 3.4],
  [31, 3, 60, 4],
];
const SLIM = [
  [0.15, -3.75, 14, 1.75],
  [-3.3, -2, 27, 1.8],
  [4.6, -1.8, 36, 2.1],
  [7.4, -11.5, 40, 2.6],
  [-8, -12.5, 46, 3],
  [-1, 1.2, 60, 2.4],
];

export class Talks {
  /** towns: one name for each talk. */
  constructor(slim, { towns }) {
    this.slim = slim;
    const spots = slim ? SLIM : WIDE;
    this.planets = towns.slice(0, spots.length).map((town, i) => {
      const [x, y, z, r] = spots[i];
      return {
        at: [x, y, z],
        r,
        tilt: [0.3, -0.36, 0.22][i % 3],
        ring: ring(town),
        town: this.houses(i + 1, r),
      };
    });
    this.title = slim ? { at: [0, 1.7, 6], high: 0.6, most: 3 } : { at: [2.6, -3.4, 9], high: 0.6, most: 9 };
    this.middle = slim ? 0 : 2.4; // where to stand when there are no words beside it
  }

  /** Blocks on the upper half of a ball, close together at one place and few further off. */
  houses(seed, r) {
    const chance = dice(seed * 31);
    return Array.from({ length: HOUSES }, () => {
      const far = 0.12 + 0.95 * chance() ** 0.8;
      const turn = chance() * 6.2832;
      const wide = r * (0.1 + 0.09 * chance());
      const high = r * (0.12 + 0.62 * chance() ** 2 * (1.25 - far));
      const [x, z] = [-wide / 2, wide / 2];
      const body = block(
        [
          [
            [x, 0],
            [z, 0],
            [z, high],
            [x, high],
          ],
        ],
        wide,
      );
      // out of the ball's middle, first tipped, then turned
      return { body, way: turned(turn, 0), tip: far, out: r * 0.985, wide };
    });
  }

  eye(lean) {
    const { slim } = this;
    return {
      at: [lean[0] * 1.8, lean[1] * 1.1, 0],
      yaw: lean[0] * -0.06,
      pitch: lean[1] * -0.05,
      lens: 0.5,
      push: slim ? 0 : 0.02,
      lift: slim ? 0.08 : 0,
      glass: 13,
      unit: 0.1,
    };
  }

  draw(tube, { time = 0 }) {
    this.planets.forEach((p, i) => this.planet(tube, p, time * SPIN * (i % 2 ? 0.7 : 1) + i));
  }

  planet(tube, { at, r, tilt, ring: letters, town }, turn) {
    const see = seenBy(tube.eye, { at });
    const middle = see([0, 0, 0]);
    if (middle[2] < -r * 2) return;
    tube.ball(
      middle,
      r,
      (n, v, o) => {
        const day = -n * 0.62 + v * 0.66 + o * 0.3;
        return Math.max(0, day) ** 1.2 * 2.7 + 0.9 * (1 - o) ** 3 * (day > -0.35 ? 1 : 0);
      },
      { lit: true },
    );
    const ground = { at, way: turned(0.35, -0.34) };
    for (const { body, way, tip, out, wide } of town) {
      // up is away from the middle of the ball
      const [c, s] = [Math.cos(tip), Math.sin(tip)];
      const [right, , ahead] = way;
      const up = [ahead[0] * s, c, ahead[2] * s];
      const on = [ahead[0] * c, -s, ahead[2] * c];
      const own = { at: up.map((v, k) => v * out - (on[k] * wide) / 2), way: [right, up, on] };
      show(tube, body, nest(ground, own), { body: (lit) => 0.5 + lit * 3.4 });
    }
    this.round(tube, { at, way: turned(0.2, -0.24, tilt) }, letters, r, turn);
  }

  /** The letters stand upright on a circle and look outwards; those at the back are seen from behind, and dimmer. */
  round(tube, frame, letters, r, turn) {
    const see = seenBy(tube.eye, frame);
    for (const { loops, at } of letters.list) {
      const a = at * letters.step + turn;
      const front = -Math.cos(a) > -0.1;
      const flat = loops.map((l) =>
        l.map(([x, y]) => {
          const b = a - x * letters.step;
          return see([Math.sin(b) * r * RING, (y - 0.5) * LETTER * r, Math.cos(b) * r * RING]);
        }),
      );
      tube.face(flat, front ? 3.9 : 1.2, { lit: true });
    }
  }
}

/** A name written round a circle as often as it fits. step: radians to one letter's height. */
function ring(name) {
  const text = `${name.toUpperCase().replace(/[^A-Z ]/g, '')}  `;
  const advance = [...text].map((c) => (c === ' ' ? 4.5 : glyph(c).wide + 1.8) / FIELD[1]);
  const once = advance.reduce((a, b) => a + b, 0);
  const all = (2 * Math.PI * RING) / LETTER;
  const times = Math.max(1, Math.round(all / once));
  const list = [];
  for (let n = 0, at = 0; n < times; n++)
    [...text].forEach((c, i) => {
      if (c !== ' ')
        list.push({
          at: -at,
          loops: glyph(c).loops.map((l) => l.map(([x, y]) => [x / FIELD[1], y / FIELD[1]])),
        });
      at += advance[i];
    });
  return { list, step: (2 * Math.PI) / (once * times) };
}
