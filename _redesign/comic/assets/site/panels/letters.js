/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The featured game, played in the strip: letters fall from a shelf, one into each window. The last few windows stay in pencil
// until the bomb has been past, because nobody expected a longer word. If the game has a penguin, he does the dropping.
import * as T from '../kit/three.min.js';
import { sheet } from '../kit/geo.js';
import { clamp, mix, rng, TAU } from '../kit/shape.js';
import { Fizz } from '../cast/fizz.js';
import { solid } from '../cast/gear.js';
import { P, tint } from '../pen.js';
import { before, guest, tiles } from '../words.js';
import { pops, tile, word } from './lettering.js';
import { blink } from './props.js';

const [FIRST, NEXT, AIM] = [0.5, 0.55, 0.35]; // seconds before a letter drops
const HURRY = 1.7; // how fast the penguin walks
const FALL = 7.5;
const PENCIL = 0.19; // how far a window is drawn while its letter has not been thought of

const shelf = () =>
  solid(
    P(
      sheet(240, 12, (u, w) => {
        const [x, a] = [(u - 0.5) * 14, w * TAU];
        const drip = 0.32 * Math.max(0, Math.sin(x * 9 + Math.sin(x * 3) * 2)) ** 3;
        return [x, 2.5 + Math.sin(a) * (0.22 + (Math.sin(a) < -0.5 ? drip : 0)), 0.05 + Math.cos(a) * 0.42];
      }),
      tint(16, 0, 0),
      { id: 12 },
    ),
  );

export class Letters extends T.Group {
  constructor() {
    super();
    this.dice = rng(8);
    this.shelf = shelf();
    this.cubes = tiles.map((one) => {
      const g = tile(one, 0.8, 0.46);
      g.f = { y: 9, v: 0, r: 0, w: 0, x: 0, on: false, land: false };
      return g;
    });
    this.pop = word('POP', {
      height: 0.34,
      depth: 0.08,
      weight: 0.2,
      a: [0, 0, 0],
      b: tint(20, 0, 0),
      side: tint(90, 60, 0),
    });
    this.hit = -9;
    this.fizz = guest === 'fizz' ? new Fizz() : null;
    this.add(this.shelf, this.pop, ...this.cubes);
    if (this.fizz) this.add(this.fizz);
    this.idx = 0;
    this.wait = FIRST;
  }
  /* xs: the middle of each window. top: where the shelf is. half: half the width of the strip */
  fit({ xs, top, half, lift }) {
    this.xs = xs;
    this.top = top;
    this.wide = half / tiles.length;
    this.shelf.position.y = lift;
    this.size = Math.min(1, (this.wide * 2) / 1.12);
    this.cubes.forEach((g) => g.scale.setScalar(this.size));
    this.at ??= xs[0] - 0.5;
  }
  #need(S) {
    return S.late ? tiles.length : before.length;
  }
  get ready() {
    return this.idx >= before.length;
  }
  settle(S) {
    this.idx = this.#need(S);
    this.cubes.forEach((g, i) =>
      Object.assign(g.f, { on: i < this.idx, y: 0, v: 0, w: 0, r: 0, land: true }),
    );
    this.at = this.xs[this.idx - 1];
    this.since = 2;
  }
  hitBy(ray) {
    let g = ray.intersectObjects(this.cubes, true)[0]?.object;
    while (g && !g.f) g = g.parent;
    if (g) Object.assign(g.f, { v: 4.6, w: 5 * (Math.random() < 0.5 ? -1 : 1) });
    else this.cubes.forEach(({ f }, i) => f.on && (f.v = 3 + i * 0.5));
  }
  // the bomb has run from one place to another: what it passes jumps
  passed(from, to, S) {
    const [a, b] = from < to ? [from, to] : [to, from];
    this.cubes.forEach(({ f }, i) => {
      if (!f.on || !f.land || this.xs[i] <= a || this.xs[i] > b) return;
      Object.assign(f, { v: 3.4, w: 6 * (i % 2 ? 1 : -1) });
      S.sound('tap');
    });
    if (to > this.xs[before.length - 1] + 0.3) S.spell(true);
  }
  // how far window i is printed, given how far it would be by now
  printed(i, q) {
    if (i < before.length) return q;
    return Math.min(q, this.since ? clamp(PENCIL + this.since / 1.1) : PENCIL);
  }

  step(dt, S, t, m) {
    const n = this.#need(S);
    this.cubes.slice(n).forEach(({ f }) => Object.assign(f, { on: false, y: 9 }));
    this.idx = Math.min(this.idx, n);
    this.since = S.late ? (this.since || 0) + dt : 0;
    const goal = this.xs[Math.min(this.idx, n - 1)];
    const walking = Math.abs(goal - this.at) > 0.04;
    if (walking) this.at += Math.sign(goal - this.at) * Math.min(Math.abs(goal - this.at), HURRY * dt);
    let kick = 0;
    if (!walking && this.idx < n) {
      this.wait -= dt;
      kick = clamp(1 - this.wait / AIM);
      if (this.wait <= 0) this.#drop();
    }
    this.cubes.forEach((g, i) => this.#fall(g, i, { dt, t, m, S, all: this.idx >= n }));
    pops(this.pop, t - this.hit, 0.55);
    this.pop.rotation.z = 0.12;
    if (this.fizz)
      this.#fizz(S, t, { walking, dir: Math.sign(goal - this.at), kick, idle: !walking && this.idx >= n });
  }
  #drop() {
    const f = {
      on: true,
      y: this.top - 0.95 * this.size,
      v: 0,
      r: 0,
      w: (this.dice() - 0.5) * 5,
      land: false,
      x: 0,
    };
    Object.assign(this.cubes[this.idx].f, f);
    this.idx++;
    this.wait = NEXT;
  }
  #fall(g, i, { dt, t, m, S, all }) {
    const { f } = g;
    g.visible = f.on;
    if (!f.on) return;
    const x = this.xs[i];
    if (m && !f.land && Math.abs(m.x - x) < this.wide) f.x = mix(f.x, clamp(m.x - x, -0.12, 0.12), 0.3);
    f.v -= FALL * dt;
    f.y += f.v * dt;
    f.r += f.w * dt;
    if (f.y < 0) {
      f.y = 0;
      if (f.v < -1.4) {
        if (!f.land) {
          this.hit = t;
          this.pop.position.set(x, 1.3 * this.size + 0.1, 1);
          S.sound('pop');
        }
        f.v *= -0.32;
        f.w *= 0.4;
      } else f.v = 0;
      f.land = true;
    }
    if (f.land) f.r = mix(f.r, Math.round(f.r / TAU) * TAU, 0.35);
    const hop = all && f.land && f.y === 0 ? 0.16 * Math.max(0, Math.sin(t * 3 - i * 0.7)) ** 6 : 0;
    g.position.set(x + f.x, 0.42 * this.size + f.y + hop + 0.01, 0.35);
    g.rotation.set(0, -0.12 + 0.05 * Math.sin(t + i), f.r);
  }
  #fizz(S, t, { walking, dir, kick, idle }) {
    const { fizz } = this;
    const w = t * 10;
    fizz.scale.setScalar(0.92 * Math.min(1, this.size + 0.12));
    fizz.position.set(this.at, this.top, 0.1);
    fizz.rotation.y = walking ? dir : 0;
    const look = S.gaze(this.panel, fizz, 0.5);
    const wave = 0.35 + 0.9 * Math.max(0, Math.sin(t * 2.2)) * Math.abs(Math.sin(t * 12));
    fizz.pose({
      y: 0.4 + (walking ? 0.03 * Math.abs(Math.sin(w)) : 0.01 * Math.sin(t * 3)) - 0.05 * kick,
      tilt: [0.25 * kick, 0, walking ? 0.15 * Math.sin(w) : 0],
      wings: walking
        ? [0.8 + 0.4 * Math.sin(w), 0.8 - 0.4 * Math.sin(w)]
        : idle
          ? [0.3, wave]
          : [1.1 * kick + 0.3, 1.1 * kick + 0.3],
      talk: idle ? 0.4 * Math.max(0, Math.sin(t * 6)) : kick,
      feet: walking
        ? [
            [-0.12, 0.035 + 0.06 * Math.max(0, Math.sin(w)), 0.06],
            [0.12, 0.035 + 0.06 * Math.max(0, -Math.sin(w)), 0.06],
          ]
        : undefined,
      face: { look: idle ? [look.x, look.y] : [0, -0.8], brow: [0.01, idle ? 0.1 : 0], lid: blink(t, 3.3) },
    });
  }
}
