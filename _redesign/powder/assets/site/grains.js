/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// All the grains of the page, kept on the graphics card: they fall, run, burn and grow here, and everybody who wants to do something
// to them (the visitor's hand, the fuse, the wind of a bang, somebody walking past) asks for it here.
import { BODIES, BODY_H, BODY_W, CHEM, HANDS, MODE } from './look/chem.js';
import { MOVE } from './look/move.js';

const STEPS = 9; // times a grain can move in one tick
const SHIFT = [
  [0, 0],
  [1, 1],
  [1, 0],
  [0, 1],
];
export const TILES = 8;

export class Grains {
  #hands = [];
  #winds = [];
  #moves = 0;
  #ticks = 555;
  heal = new Float32Array(8).fill(0.35); // how fast each chamber grows back
  tiles = new Float32Array(TILES * 4); // x, y, width, height of each letter tile; no width means it is not there
  picture = { rect: [0, 0, 0, 0], line: 1e6 }; // the part of the page that is being poured anew, and how far down it still has to go
  bodies = [];
  level = 0; // how high the hills stand, 0 to 1
  layers = new Int32Array(64); // what they are built of, from the bottom up: stuff, colour, stuff, colour…
  constructor(gpu) {
    this.gpu = gpu;
    gpu.add('move', MOVE);
    gpu.add('chem', CHEM);
    this.who = gpu.cells(BODY_W * BODIES, BODY_H);
  }
  load(grid, page) {
    const { gpu } = this;
    const { W, H } = page;
    gpu.kill(this.now, this.then, this.home);
    [this.now, this.then, this.home] = [grid.st, grid.st, grid.home].map((d) =>
      gpu.target(gpu.cells(W, H, d)),
    );
    Object.assign(this, { W, H });
    this.#hands = [];
    this.#winds = [];
    this.heal.fill(0.35);
    this.picture = { rect: grid.bomb?.rect ?? [0, 0, 0, 0], line: 1e6 };
    this.tiles.fill(0);
  }
  /* what: one of MODE. tall: half the height, for the two that are boxes; then r is half the width */
  act(what, x, y, r, id = 0, chance = 1, hue = 0, tall = 0) {
    if (this.#hands.length < HANDS) this.#hands.push([x, y, r, id, chance, MODE[what], hue, tall]);
  }
  /* out: away from the middle. Otherwise the wind blows along dx, dy */
  wind(x, y, r, { strong = 1, long = 0.1, dx = 0, dy = -1, out = false }) {
    this.#winds.push({ x, y, r, strong, long, dx, dy, out });
    this.#winds = this.#winds.slice(-4);
  }
  pass(dt) {
    for (const w of this.#winds) w.long -= dt;
    this.#winds = this.#winds.filter((w) => w.long > 0);
  }
  /* write a part of the page over again: what belongs there, or what lies there */
  belongs([x0, y0, x1, y1], cells, shown = false) {
    const put = (target) => this.gpu.write(target.t[0], x0, y0, x1 - x0, y1 - y0, cells);
    put(this.home);
    // Both buffers must agree when the picture changes in a single still.
    if (shown) {
      put(this.now);
      put(this.then);
    }
  }
  lies(y, rows) {
    for (const f of [this.now, this.then])
      this.gpu.write(f.t[0], 0, y, this.W, rows.length / 4 / this.W, rows);
  }

  /* n ticks for the rows between r0 and r1 */
  run(n, r0, r1) {
    const { gl } = this.gpu;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, r0, this.W, r1 - r0);
    gl.disable(gl.BLEND);
    this.bodies.forEach((b, i) => this.gpu.write(this.who, i * BODY_W, 0, BODY_W, BODY_H, b.cells));
    for (let i = 0; i < n; i++) {
      this.#move([0, r0, this.W, r1]);
      this.#change();
      this.#hands = [];
    }
    gl.disable(gl.SCISSOR_TEST);
  }
  /* one pass over all the cells: from the sheet that is true now on to the other one */
  #turn() {
    const { gpu } = this;
    gpu.set({ uS: this.now.t[0] });
    gpu.into(this.then, this.W, this.H);
    gpu.fill();
    [this.now, this.then] = [this.then, this.now];
  }
  #move(region) {
    const { gpu } = this;
    const w = this.#winds;
    gpu.use('move', undefined, {
      uReg: region,
      uG: [0, 1],
      uNw: w.length,
      uNt: TILES,
      uTile: this.tiles,
    });
    if (w.length)
      gpu.set({
        uW: w.flatMap((k) => [k.x, k.y, k.r, k.strong]),
        uWd: w.flatMap((k) => [k.dx, k.dy, +k.out, 0]),
      });
    for (let i = 0; i < STEPS; i++) {
      gpu.set({ uOff: SHIFT[this.#moves++ & 3], uT: this.#moves & 0xfffff });
      this.#turn();
    }
  }
  #change() {
    const { gpu, bodies } = this;
    const hands = this.#hands;
    gpu.use('chem', undefined, {
      uH: this.home.t[0],
      uWho: this.who,
      uT: this.#ticks++,
      uGrow: this.heal,
      uLevel: Math.min(1, this.level),
      uMix: this.layers,
      uNt: TILES,
      uTile: this.tiles,
      uPic: this.picture.rect,
      uLine: this.picture.line,
      uNb: hands.length,
      uNk: bodies.length,
    });
    if (hands.length)
      gpu.set({ uB: hands.flatMap((k) => k.slice(0, 4)), uBp: hands.flatMap((k) => k.slice(4)) });
    if (bodies.length) gpu.set({ uBody: bodies.flatMap((b) => [b.left, b.top, BODY_W, BODY_H]) });
    this.#turn();
  }
}
