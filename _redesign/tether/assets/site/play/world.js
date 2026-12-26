/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The world being played: the pair, what is lying about, what is broken, what can be dug up, pushed or ridden, and a kind way back after a fall.
import { Shapes, Moving } from './shapes.js';
import { Pair } from './pair.js';

const NEAR = 1.35; // how close the two and the piece must be to what is broken
const MEND = 0.85; // seconds of hammering and tape
const DIG = 0.9; // seconds until something turns up
const PUSH = 1.9; // how fast Botch moves a block
const LIFT = 2.6; // how fast the lift goes
const FUSE = 1.3; // seconds from the last bit of tape to the bang
const SAFE = 0.35; // both on their feet this long, and this is where they come back to
const BACK = 0.55; // seconds from a fall to standing again

const BODY = ['x', 'y', 'vx', 'vy', 'face', 'ground', 'wall', 'since', 'asked', 'rising', 'climb', 'fell'];
const copy = (from, keys) => Object.fromEntries(keys.map((k) => [k, from[k]]));

export class World {
  /**
   * level: { solids, planks, pegs, robot, dog, floor,
   *   pieces: [{ id, at, held, hidden }], soils: [{ at, wide, gives }], bells: [{ id, at }],
   *   blocks: [{ at, size, home, reach }], lifts: [{ a, b, wide, low, high }],
   *   broken: [{ id, at, needs, fuse, gives: { solids, planks, pegs, drop } }] }
   */
  constructor(level) {
    this.level = level;
    this.pieces = (level.pieces ?? []).map((p) => ({
      ...p,
      at: [...p.at],
      held: !!p.held,
      hidden: !!p.hidden,
      used: false,
    }));
    this.broken = (level.broken ?? []).map((b) => ({ ...b, done: 0, mended: false, burning: 0 }));
    this.soils = (level.soils ?? []).map((s) => ({ ...s, done: 0 }));
    this.bells = (level.bells ?? []).map((b) => ({ ...b, quiet: 0 }));
    this.blocks = (level.blocks ?? []).map((b) => ({
      ...b,
      box: new Moving(b.size, b.size),
      x: b.at[0],
      placed: Math.abs(b.at[0] - b.home) < 0.01,
    }));
    this.lifts = (level.lifts ?? []).map((l) => ({
      ...l,
      k: 0,
      floors: [new Moving(l.wide, 0), new Moving(l.wide, 0)],
    }));
    this.happened = []; // what the picture and the sound should know; whoever shows it empties it
    this.calm = this.lost = 0;
    this.safe = { robot: [...level.robot], dog: [...level.dog] };
    this.#build();
    this.pair = new Pair(this.shapes, level);
    this.#settle();
  }

  /** Everything solid, with what has been mended so far. */
  #build() {
    const { level } = this;
    const given = this.broken.filter((b) => b.mended && !b.burning).map((b) => b.gives ?? {});
    const gone = new Set(given.flatMap((g) => g.drop ?? []));
    const all = (kind) =>
      [...(level[kind] ?? []), ...given.flatMap((g) => g[kind] ?? [])].filter(
        (s) => !s.tag || !gone.has(s.tag),
      );
    this.shapes = new Shapes({ solids: all('solids'), planks: all('planks'), pegs: all('pegs') });
    this.shapes.moving = [...this.blocks.map((b) => b.box), ...this.lifts.flatMap((l) => l.floors)];
    this.built = this.#key();
    if (!this.pair) return;
    for (const thing of [this.pair, this.pair.robot, this.pair.dog, this.pair.lead])
      thing.shapes = this.shapes;
  }

  #key() {
    return this.broken.map((b) => (b.mended && !b.burning ? 1 : 0)).join('');
  }

  #settle() {
    for (const b of this.blocks) b.box.put(b.x, b.at[1]);
    for (const l of this.lifts) {
      l.floors[0].put(l.a[0], l.a[1] + l.low * (1 - l.k));
      l.floors[1].put(l.b[0], l.b[1] + l.high * l.k);
    }
  }

  step(dt, want, second) {
    if (this.lost > 0) return this.#wake(dt);
    const { pair } = this;
    if (want.swap) {
      pair.swap();
      this.#tell('swap', pair[pair.steers].middle);
    }
    this.#dig(dt, second && pair.steers === 'robot' ? second : pair.steers === 'dog' ? want : null);
    this.#ride(dt);
    pair.step(dt, want, second);
    this.#shove(dt);
    this.#carry();
    this.#mend(dt);
    this.#ring(dt);
    this.#keep(dt);
  }

  #tell(what, at, more) {
    this.happened.push({ what, at: [...at], ...more });
  }

  get mouth() {
    const d = this.pair.dog;
    return [d.x + d.face * 0.46, d.y + 0.42];
  }

  #carry() {
    const { dog } = this.pair;
    const held = this.pieces.find((p) => p.held);
    if (held) {
      held.at = this.mouth;
      return;
    }
    const [x, y] = dog.middle;
    const p = this.pieces.find((q) => !q.used && !q.hidden && Math.hypot(q.at[0] - x, q.at[1] - y) < 0.62);
    if (!p) return;
    p.held = true;
    this.#tell('picked', p.at, { id: p.id });
  }

  #mend(dt) {
    const { robot } = this.pair;
    this.mending = null;
    for (const b of this.broken) {
      if (b.burning) {
        b.burning -= dt;
        if (b.burning > 0) continue;
        b.burning = 0;
        this.#build();
        this.#tell('bang', b.at, { id: b.id });
        this.pair.lead.reset(robot.middle, this.pair.dog.middle);
        continue;
      }
      if (b.mended) continue;
      const p = this.pieces.find((q) => q.id === b.needs && !q.used);
      const near = ([x, y]) => Math.hypot(x - b.at[0], y - b.at[1]) < NEAR;
      if (!p || !robot.ground || !near([robot.x, robot.y]) || !near(p.at)) {
        b.done = Math.max(0, b.done - dt);
        continue;
      }
      if (b.done === 0) this.#tell('mending', b.at, { id: b.id });
      b.done += dt / MEND;
      this.mending = b;
      if (b.done < 1) continue;
      this.fix(b.id);
      if (b.fuse) b.burning = FUSE;
      this.#tell('mended', b.at, { id: b.id });
      this.#build();
    }
  }

  /** Put a thing right without anybody working on it. */
  fix(id) {
    const b = this.broken.find((q) => q.id === id);
    if (!b) return;
    Object.assign(b, { done: 1, mended: true });
    const p = this.pieces.find((q) => q.id === b.needs);
    if (p) Object.assign(p, { used: true, held: false, hidden: false });
  }

  #dig(dt, want) {
    const { pair } = this;
    const s = this.soils.find(
      (q) =>
        q.done < 1 &&
        pair.dog.ground &&
        Math.abs(pair.dog.x - q.at[0]) < q.wide / 2 &&
        Math.abs(pair.dog.y - q.at[1]) < 0.4,
    );
    pair.digs = !!s && !pair.taut;
    this.digging = null;
    if (!s || !want?.pull || pair.taut) return;
    this.digging = s;
    s.done += dt / DIG;
    if (s.done < 1) return;
    const p = this.pieces.find((q) => q.id === s.gives);
    if (!p) return;
    p.hidden = false;
    this.#tell('dug', s.at, { id: p.id });
  }

  /** The lift: Botch's side goes down when he stands on it, and the other side goes up. */
  #ride(dt) {
    for (const l of this.lifts) {
      const on = (b, f) => b.ground && b.x > f.x - 0.1 && b.x < f.x1 + 0.1 && Math.abs(b.y - f.y) < 0.08;
      const { robot, dog } = this.pair;
      const riders = l.floors.map((f) => [robot, dog].filter((b) => on(b, f)));
      const down = riders[0].includes(robot);
      const was = l.k;
      l.k = Math.max(0, Math.min(1, l.k + ((down ? 1 : -1) * LIFT * dt) / l.high));
      if (l.k === was) continue;
      const before = l.floors.map((f) => f.y);
      this.#settle();
      l.floors.forEach((f, i) => riders[i].forEach((b) => (b.y += f.y - before[i])));
      if (was === 0 || was === 1) this.#tell('lift', [l.floors[1].x, l.floors[1].y]);
    }
  }

  #shove(dt) {
    const { robot } = this.pair;
    this.shoving = 0;
    const dir = robot.wall;
    if (!dir || !robot.ground || this.pair.wants.robot.move * dir <= 0) return;
    const b = this.blocks.find(
      (q) =>
        Math.abs(q.at[1] - robot.y) < 0.3 &&
        Math.abs((dir > 0 ? q.x : q.x + q.size) - robot.x) < robot.kind.r + 0.08,
    );
    if (!b) return;
    const next = b.x + dir * PUSH * dt;
    const stop = this.blocks.some(
      (q) => q !== b && next < q.x + q.size - 0.001 && next + b.size > q.x + 0.001,
    );
    if (stop || next < b.reach[0] || next > b.reach[1]) return;
    robot.x += next - b.x;
    b.x = next;
    this.shoving = dir;
    const home = Math.abs(b.x - b.home) < 0.05;
    if (home) b.x = b.home;
    if (home && !b.placed)
      this.#tell('placed', [b.x + b.size / 2, b.at[1] + b.size], { block: this.blocks.indexOf(b) });
    b.placed = home;
    this.#settle();
  }

  #ring(dt) {
    for (const b of this.bells) {
      b.quiet = Math.max(0, b.quiet - dt);
      if (b.quiet) continue;
      const who = [this.pair.dog, this.pair.robot].find(
        (q) => Math.hypot(q.x - b.at[0], q.y + q.kind.tall * 0.7 - b.at[1]) < 0.62,
      );
      if (!who) continue;
      b.quiet = 0.9;
      this.#tell('bell', b.at, { id: b.id, push: Math.sign(who.vx) || 1 });
    }
  }

  /** Remember the last good place, and come back to it after a fall. */
  #keep(dt) {
    const { robot, dog, lead } = this.pair;
    const good =
      robot.ground &&
      dog.ground &&
      !lead.bends.length &&
      lead.length() < 4 &&
      this.#firm(robot) &&
      this.#firm(dog);
    this.calm = good ? this.calm + dt : 0;
    if (this.calm > SAFE) this.safe = { robot: [robot.x, robot.y], dog: [dog.x, dog.y] };
    const floor = this.level.floor ?? -9;
    const down = [robot, dog].find((b) => b.y < floor);
    if (!down) return;
    this.lost = BACK;
    this.#tell('fell', down.middle);
  }

  #firm(b) {
    return [-0.4, 0.4].every((d) => {
      const f = this.shapes.floor(b.x + d, b.y + 0.6, 1.5);
      return f !== null && Math.abs(f - b.y) < 0.5;
    });
  }

  #wake(dt) {
    this.lost -= dt;
    if (this.lost > 0) return;
    this.stand(this.safe.robot, this.safe.dog);
    this.#tell('back', this.pair.dog.middle);
  }

  /** Both on their feet at given places, with the lead loose between them. */
  stand(r, d) {
    const { robot, dog, lead } = this.pair;
    robot.put(...r);
    dog.put(...d);
    lead.reset(robot.middle, dog.middle);
    this.pair.long = Math.max(lead.length(), 3);
  }

  /** Everything about this moment, to be taken up again later. */
  shot() {
    const { pair } = this;
    return {
      robot: copy(pair.robot, BODY),
      dog: copy(pair.dog, BODY),
      long: pair.long,
      taut: pair.taut,
      hauling: pair.hauling,
      steers: pair.steers,
      pull: { ...pair.pull },
      bends: pair.lead.bends.map((b) => ({ ...b })),
      moves: { robot: pair.wants?.robot.move ?? 0, dog: pair.wants?.dog.move ?? 0 },
      pieces: this.pieces.map((p) => ({ at: [...p.at], held: p.held, used: p.used, hidden: p.hidden })),
      broken: this.broken.map((b) => ({ done: b.done, mended: b.mended, burning: b.burning })),
      soils: this.soils.map((s) => s.done),
      blocks: this.blocks.map((b) => ({ x: b.x, placed: b.placed })),
      lifts: this.lifts.map((l) => l.k),
      doing: [
        this.mending ? this.broken.indexOf(this.mending) : -1,
        this.digging ? this.soils.indexOf(this.digging) : -1,
        this.shoving ?? 0,
      ],
      safe: this.safe,
    };
  }

  take(s) {
    const { pair } = this;
    Object.assign(pair.robot, s.robot, { climb: s.robot.climb && { ...s.robot.climb } });
    Object.assign(pair.dog, s.dog, { climb: s.dog.climb && { ...s.dog.climb } });
    Object.assign(pair, {
      long: s.long,
      taut: s.taut,
      hauling: s.hauling,
      steers: s.steers,
      pull: { ...s.pull },
    });
    pair.wants = { robot: { move: s.moves.robot }, dog: { move: s.moves.dog } };
    Object.assign(pair.lead, {
      a: pair.robot.middle,
      b: pair.dog.middle,
      bends: s.bends.map((b) => ({ ...b })),
    });
    s.pieces.forEach((p, i) => Object.assign(this.pieces[i], p, { at: [...p.at] }));
    s.broken.forEach((b, i) => Object.assign(this.broken[i], b));
    s.soils.forEach((d, i) => (this.soils[i].done = d));
    s.blocks.forEach((b, i) => Object.assign(this.blocks[i], b));
    s.lifts.forEach((k, i) => (this.lifts[i].k = k));
    this.mending = this.broken[s.doing[0]] ?? null;
    this.digging = this.soils[s.doing[1]] ?? null;
    this.shoving = s.doing[2];
    this.safe = s.safe;
    this.lost = 0;
    if (this.#key() !== this.built) this.#build();
    this.#settle();
  }
}
