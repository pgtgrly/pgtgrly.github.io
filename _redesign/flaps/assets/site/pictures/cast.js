/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two of them on the reel: every pose they need on the wall, at the size that suits the page. Drawn when somebody first asks.
import { botch, POSES } from './botch.js';
import { going, MOVES, SITS, sitting } from './fetch.js';

// how high each paint stands out of the wall
const HIGH_ROBOT = { cobalt: 2.4, ivory: 3, ink: 3, butter: 2.6, navy: 1.6, coral: 3, white: 3.2, rest: 2 };
const HIGH_DOG = { ivory: 2.4, moss: 2.8, night: 3, mint: 3, butter: 2.8, ink: 3.4, sand: 1.4, rest: 2 };

const order = (names) => Object.fromEntries(names.map((name, i) => [name, i]));

export class Cast {
  poses = order(Object.keys(POSES));
  sits = order(Object.keys(SITS));
  moves = {
    run: MOVES.run.map((_, i) => i),
    push: MOVES.push.map((_, i) => i + MOVES.run.length),
  };
  #made = {};

  constructor(reel, grid) {
    this.reel = reel;
    this.grid = grid;
    this.robot = grid.tall ? [11, 11] : [14, 14]; // cards wide and high
    this.dog = grid.tall ? [14, 7] : [18, 9];
  }
  get long() {
    return this.dog[0];
  }
  #figure(name, size, drawings, high) {
    if (!this.#made[name] || this.#made[name].gone)
      this.#made[name] = this.reel.etch(...size, this.grid.ch, drawings, high);
    return this.#made[name];
  }
  get botch() {
    const drawings = Object.values(POSES).map((pose) => (x) => botch(x, pose));
    return this.#figure('botch', this.robot, drawings, HIGH_ROBOT);
  }
  get going() {
    const drawings = [...MOVES.run, ...MOVES.push].map((move) => (x) => going(x, move));
    return this.#figure('going', this.dog, drawings, HIGH_DOG);
  }
  get sitting() {
    const drawings = Object.values(SITS).map((pose) => (x) => sitting(x, pose));
    return this.#figure('sitting', this.dog, drawings, HIGH_DOG);
  }
}
