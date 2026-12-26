/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visitor's brush, and the page's own. Both hold a load of ink that runs out as they go and comes back by itself; both leave a wet stroke that the ground drinks, and the land wakes where it went.
import { BEGINS, ENDS, OVER, TRAIL } from './brush.js';
import { clamp, mix, smooth } from './chance.js';
import { AWAKE, onMap } from './wake.js';

const PIECE = 7; // places in one piece of a stroke, not counting the first
const FULL = 620; // how many dots of the page a full brush can go
const DRINKS = 2.6; // seconds until the ground has taken the ink of a stroke

// One stroke, from where it was set down to where it was lifted.
class Stroke {
  // over: OVER, or 0 for a stroke that can go behind things. step: how far apart its places are at least, in brushes
  constructor(wide, load, over = 0, step = 0.25) {
    Object.assign(this, {
      wide,
      load,
      over,
      step,
      pieces: [],
      done: false,
      age: 0,
      seed: Math.random(),
      run: 0,
      path: [],
    });
  }
  // p: a place in the valley. press: how hard. k: how much bigger the valley is here than the page, so that a brush far away is as wide as one close by
  add(p, press, k, load) {
    let last = this.pieces.at(-1);
    if (last) {
      const q = last.places.at(-1);
      const step = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
      if (step < this.wide * k * this.step) return;
      this.run += step;
      last.after = this.run;
    }
    if (!last || last.places.length > PIECE) {
      const from = last?.places.at(-1);
      last = {
        places: from ? [from] : [],
        wide: this.wide * k,
        before: this.run,
        load: this.load,
        end: this.load,
      };
      this.pieces.push(last);
    }
    last.places.push([p[0], p[1], p[2], press]);
    this.load = last.end = load;
    this.path.push(p);
  }
  tick(dt) {
    if (this.done) this.age += dt;
  }
  get gone() {
    return this.age > DRINKS;
  }
  draw(pad) {
    const left = 1 - smooth(0.25, 1, this.age / DRINKS);
    this.pieces.forEach((p, i) => {
      if (p.places.length < 2) return;
      pad.put(p.places, {
        at: AWAKE,
        w: p.wide,
        kind: TRAIL,
        flags: this.over | (i ? 0 : BEGINS) | (i === this.pieces.length - 1 && this.done ? ENDS : 0),
        tone: 1.6 * left,
        load: p.load,
        dip: p.end,
        shift: p.before,
        seed: this.seed,
      });
    });
  }
}

// between the second and the third of four places, along a curve through all of them
const round = ([a, b, c, d], i, t) =>
  b[i] +
  0.5 *
    t *
    (c[i] - a[i] + t * (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i] + t * (3 * (b[i] - c[i]) + d[i] - a[i])));

export class Hand {
  // find: a dot of the page to { p, k, map, what }: where that is in the valley. wake: the map to drop ink on
  constructor({ find, wake, wide, on }) {
    Object.assign(this, { find, wake, wide, on, load: 1, strokes: [], mine: null, trail: [], dry: 0 });
  }
  get busy() {
    return this.strokes.length > 0;
  }
  // the brush touches the paper
  down(x, y) {
    this.mine = new Stroke(this.wide, this.load, OVER);
    this.strokes.push(this.mine);
    this.trail = [[x, y, performance.now()]];
    this.far = 0;
    this.blot(x, y, 1);
    this.on.down?.(x, y);
  }
  drip(x, z, size, reach) {
    this.wake.drop(x, z, size, reach);
    this.on.drop?.(x, z);
  }
  blot(x, y, press) {
    const hit = this.find(x, y);
    if (!hit) return null;
    this.mine?.add(hit.p, press, hit.k, this.load);
    this.drip(
      hit.map[0],
      hit.map[1],
      Math.max(0.9, this.wide * hit.k * 1.5),
      mix(2.5, 11, this.load) * (hit.soak ?? 1),
    );
    return hit;
  }
  move(x, y) {
    if (!this.mine) return;
    const [px, py] = this.trail.at(-1);
    const step = Math.hypot(x - px, y - py);
    if (step < 3) return;
    // a quick hand presses less
    const press = clamp(1.25 - step / 90, 0.45, 1.2);
    const n = Math.ceil(step / 16);
    for (let i = 1; i <= n; i++) {
      this.load = Math.max(0.05, this.load - step / n / FULL);
      this.blot(mix(px, x, i / n), mix(py, y, i / n), press);
    }
    this.far += step;
    this.trail.push([x, y, performance.now()]);
    this.on.move?.(step, x, y);
  }
  // meant: whether the visitor lifted the brush, or the browser took the finger away
  up(meant = true) {
    if (!this.mine) return;
    const [x, y] = this.trail.at(-1);
    if (this.far < 3) {
      // only a dot: a drop falls off the brush
      const hit = this.find(x + this.wide * 0.4, y + this.wide * 0.5);
      if (hit) this.mine.add(hit.p, 0.6, hit.k, this.load);
      this.load = Math.max(0.05, this.load - 0.08);
    }
    this.mine.done = true;
    const done = { trail: this.trail, path: this.mine.path, far: this.far };
    this.mine = null;
    if (meant) this.on.up?.(done);
  }
  // the page's own brush: goes along places [x, z] of the map, as far as `to` (0 to 1). A path that is `unseen` only wakes the land
  own(path, to, ground, k) {
    if (to <= (path.at ?? 0) || path.at >= 1) return;
    if (path.at === undefined) {
      path.at = 0;
      path.stroke = new Stroke(this.wide * 1.15, 0.92, 0, 0.8);
      if (!path.unseen) this.strokes.push(path.stroke);
    }
    const s = path.stroke;
    const long = path.places.length - 1;
    path.miles ??= path.places.reduce(
      (sum, p, i, all) => sum + (i ? Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) : 0),
      0,
    );
    const step = Math.min(0.012, ((path.spot ?? 2) * 0.8) / path.miles);
    while (path.at < to - 1e-4) {
      path.at = Math.min(to, path.at + step);
      const t = path.at * long;
      const i = Math.min(long - 1, t | 0);
      const f = t - i;
      const q = [-1, 0, 1, 2].map((d) => path.places[clamp(i + d, 0, long)]);
      const p = [round(q, 0, f), 0, round(q, 1, f)];
      p[1] = p[2] < -105 ? -106 - p[2] : ground(p[0], p[2]) + 0.4;
      // where the valley ends the brush leaves the ground; the colour goes on up the mountains by itself
      if (p[2] > -100)
        s.add(
          p,
          0.95 * smooth(-0.04, 0.1, path.at) * (1.1 - 0.75 * path.at ** 3),
          k(p),
          mix(0.92, 0.22, path.at),
        );
      const [x, z] = onMap(p);
      this.drip(x, z, path.spot ?? 2, path.reach ?? 12);
    }
    if (path.at > 0.9999) {
      path.at = 1;
      s.done = true;
    }
  }
  tick(dt) {
    this.load = Math.min(1, this.load + dt * (this.mine ? 0.04 : 0.55));
    for (const s of this.strokes) s.tick(dt);
    this.strokes = this.strokes.filter((s) => !s.gone);
  }
  draw(pad) {
    for (const s of this.strokes) s.draw(pad);
  }
}

// What a finished stroke means. Read kindly: a visitor draws with a mouse or a thumb. trail: [x, y] in dots of the page. Returns 'dot', 'ring', 'curl', 'zigzag', 'line' or ''
export function meaning(trail) {
  const p = trail;
  let long = 0;
  for (let i = 1; i < p.length; i++) long += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  if (long < 14) return 'dot';
  if (long < 50) return '';
  // the same path in 32 equal steps
  const q = [p[0]];
  let left = long / 31;
  for (let i = 1; i < p.length; i++) {
    let [a, b] = [p[i - 1], p[i]];
    let d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    while (d >= left && q.length < 32) {
      a = [mix(a[0], b[0], left / d), mix(a[1], b[1], left / d)];
      q.push(a);
      d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      left = long / 31;
    }
    left -= d;
  }
  while (q.length < 32) q.push(p.at(-1));
  const way = (i, n = 2) =>
    Math.atan2(q[Math.min(31, i + n)][1] - q[i][1], q[Math.min(31, i + n)][0] - q[i][0]);
  const bend = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  let [round, whole, turns, was] = [0, 0, 0, 0];
  for (let i = 0; i < 28; i++) {
    const b = bend(way(i), way(i + 1));
    round += b;
    whole += Math.abs(b);
  }
  // sharp changes of mind, each the other way round from the one before
  for (let i = 0; i < 26; i++) {
    const b = bend(way(i), way(i + 3));
    if (Math.abs(b) > 1.25 && Math.sign(b) !== was) {
      turns++;
      was = Math.sign(b);
    }
  }
  const straight = Math.hypot(q[31][0] - q[0][0], q[31][1] - q[0][1]) / long;
  if (turns >= 3 && Math.abs(round) < 4) return 'zigzag';
  if (Math.abs(round) > 7.4) return 'curl';
  if (Math.abs(round) > 4.1 && straight < 0.34 && whole < Math.abs(round) * 1.7) return 'ring';
  if (straight > 0.86) return 'line';
  return '';
}
