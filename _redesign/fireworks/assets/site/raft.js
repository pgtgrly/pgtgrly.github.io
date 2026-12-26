/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The raft in front of you at the studio's stop: a deck, tubes, a crate of shells, and the two who work there. Their fire is written into rows of points, one row for
// now and one for each moment just past, so that whatever moves leaves its light behind for as long as the shutter is open.
import { Acting, TUBE } from './acting.js';
import { STUFF } from './city.js';
import { SALT, SHELL } from './stars.js';
import { Figures, place } from './puppet.js';
import { dog } from './dog.js';
import { robot } from './robot.js';

const MAX = 1024,
  ROW = 100, // the first of our rows
  PAST = 32, // how many moments are kept
  STEP = 1 / 30; // and how long one is
export const DECK = 0.42;
const BLACK = [STUFF.steel, 0.5, 0.05, 0];

export class Raft {
  constructor(show, sky) {
    this.show = show;
    this.sky = sky;
    this.acting = new Acting();
    this.fig = new Figures(MAX);
    this.count = 0;
    this.since = 0;
    this.here = false;
    this.base = null;
  }
  // o: a point on the water, r and n: to the right and away from you, eye: where you are, all in the world
  put(o, r, n, eye) {
    this.base = { o, r, n };
    this.eye = [0, 1, 2].map((i) => eye[i] - o[i]);
    this.eye = this.into(this.eye);
    this.eye[1] -= DECK;
    this.fresh = true;
  }
  into(d) {
    const { r, n } = this.base;
    return [d[0] * r[0] + d[2] * r[2], d[1], -(d[0] * n[0] + d[2] * n[2])];
  }
  // from the raft into the world
  world([x, y, z], up = DECK) {
    const { o, r, n } = this.base;
    return [o[0] + r[0] * x - n[0] * z, o[1] + y + up + this.bob, o[2] + r[2] * x - n[2] * z];
  }
  turn([x, y, z]) {
    const { r, n } = this.base;
    return [r[0] * x - n[0] * z, y, r[2] * x - n[2] * z];
  }
  tube(h = 0.02) {
    return this.world([TUBE.x, TUBE.h + h, TUBE.z]);
  }
  // seen: is the studio's stop in the picture? sees: where the pointer is, as an offset from the middle
  step(dt, seen, sees) {
    if (!this.base) return;
    if (!seen) {
      if (this.here) this.leave();
      return;
    }
    if (!this.here) {
      this.here = true;
      this.fresh = true;
    }
    const a = this.acting;
    a.step(dt, sees);
    this.bob = 0.02 * Math.sin(a.now * 1.1);
    this.fig.begin(this.eye);
    const lit = (who) => {
      const k = a.lit[who],
        hot = a.hot;
      return (y, i) => [
        k > 1.39 ? 1 : Math.min(1, Math.max(0, (k * 1.9 - y - ((i * 0.618) % 1) * 0.25) * 6)),
        hot * (0.35 + 0.3 * ((i * 0.37) % 1)),
      ];
    };
    this.fig.lit(lit('robot'));
    this.robot = robot(this.fig, a.robot);
    this.fig.lit(lit('dog'));
    this.dog = dog(this.fig, a.dog);
    this.burn(dt);
    this.solids();
    this.fires();
  }
  /* the lances */
  burn(dt) {
    const { lances, n } = this.fig;
    for (let i = 0; i < n; i++)
      lances.set(this.world([lances[i * 4], lances[i * 4 + 1], lances[i * 4 + 2]]), i * 4);
    this.sky.strip(ROW, lances);
    this.since += dt;
    if (this.fresh) {
      for (let i = 0; i < PAST; i++) this.sky.strip(ROW + 1 + i, lances);
      this.fresh = false;
      this.since = 0;
    }
    while (this.since >= STEP) {
      this.since -= STEP;
      this.count++;
      this.sky.strip(ROW + 1 + (this.count % PAST), lances);
    }
    const s = this.show,
      own = (o) => {
        const l = s.add({ at: this.base.o, tag: 'raft', end: 1e9, ...o });
        l.end = 1e9;
        return l;
      },
      K = 7;
    if (!this.fire || !s.live.includes(this.fire)) {
      this.fire = own({
        kind: 14,
        n,
        segs: 1,
        wide: 0.021,
        gain: 1.75,
        c0: [1, 0.45, 0.115],
        c1: [1, 0.76, 0.42],
      });
      this.drops = own({
        kind: 15,
        stuff: 1,
        n: 3000 * s.drip,
        segs: 5,
        life: 0.95,
        drag: 1.6,
        g: 5.5,
        shut: 0.09,
        speed: 0.32,
        gain: 0.42,
        T: 2800,
        wide: 0.62,
      });
    }
    this.fire.n = n * K;
    this.fire.u[20] = n;
    for (const l of [this.fire, this.drops]) {
      l.u.set([ROW, this.count, n, STEP], 24);
      l.u[6] = PAST;
    }
    this.fire.u[4] = this.drops.u[4] = this.since;
    this.drops.u[39] = 0.8;
    this.fire.u[5] = K;
  }
  /* what is black: the two of them, and what they stand on */
  solids() {
    const sets = { soft: [], orb: [], rod: [], box: [], tube: [] },
      add = (shape, f, a, b, c, stuff = BLACK) => {
        const X = this.turn(f.x),
          Y = this.turn(f.y),
          Z = this.turn(f.z),
          O = this.world(f.o);
        for (let i = 0; i < 3; i++) sets[shape].push(X[i] * a, Y[i] * b, Z[i] * c, O[i]);
        sets[shape].push(...stuff);
      };
    for (const [shape, f, a, b, c, stuff] of this.fig.solids) add(shape, f, a, b, c, stuff);
    const wood = (tone) => [STUFF.deck, 0.1, tone, 0];
    add('box', place(0.12, -0.12, -0.05), 3.35, 0.12, 1.75, wood(0.5));
    for (const z of [-0.6, 0.55]) add('box', place(0.12, -0.52, z), 3.1, 0.4, 0.34, wood(0.12));
    // the tubes, in their rack
    for (const [x, h, r, id] of [
      [TUBE.x, TUBE.h, 0.115, 0.17],
      [TUBE.x - 0.3, 0.4, 0.085, 0.52],
      [TUBE.x + 0.27, 0.34, 0.075, 0.9],
    ])
      add('tube', place(x, 0, TUBE.z - (r < 0.1 ? 0.12 : 0)), r, h, r, [STUFF.tube, id, 0.5, 0]);
    for (const y of [0.1, 0.27])
      for (const z of [-0.2, 0.15])
        add('box', place(TUBE.x, y, TUBE.z + z - 0.02), 0.86, 0.05, 0.03, wood(0.35));
    for (const x of [-0.42, 0.42])
      add('box', place(TUBE.x + x, 0, TUBE.z - 0.04), 0.045, 0.36, 0.4, wood(0.3));
    // the crate, and what is left in it
    add('box', place(1.35, 0, -0.55), 0.62, 0.3, 0.4, wood(0.4));
    for (let i = 0; i < 5; i++)
      add(
        'orb',
        place(1.14 + (i % 3) * 0.2, 0.33 + (i > 2 ? 0.1 : 0), -0.6 + (i % 2) * 0.13),
        0.09,
        0.09,
        0.09,
        [STUFF.steel, 0.5, 0.1, 0],
      );
    this.sky.props(sets);
  }
  /* the stick that is always alight, and the light they throw on each other */
  fires() {
    const s = this.show,
      lit = this.acting.lit.robot > 0.6;
    if (!this.stick || !s.live.includes(this.stick)) {
      this.stick = s.gerb(0, 0, 0, {
        spread: 0.9,
        speed: 1.1,
        life: 0.42,
        n: 260 / Math.max(s.drip, 0.3),
        secs: 1e6,
        gain: 0.5,
        T: 3000,
      });
      this.stick.end = 1e9;
      this.stick.u[39] = 0.86; // down here there is hardly any wind
      this.stick.tag = 'raft';
      this.glow = [0, 1].map(() =>
        s.lamp({
          p: [0, 0, 0],
          c0: [1, 0.52, 0.2],
          c1: [1, 0.52, 0.2],
          I: 1,
          life: 1e9,
          rise: 0.2,
          R: 1,
          tag: 'raft',
          near: true,
        }),
      );
    }
    this.stick.u.set(this.world(this.robot.fire));
    this.stick.u[28] = lit ? 0.5 : 0;
    const a = this.acting,
      on = (who) => Math.max(0, Math.min(1, a.lit[who]));
    this.glow[0].p = this.world([a.robot.x + 0.3, 0.75, a.robot.z + 0.7]);
    this.glow[0].I = 1.5 * on('robot') + 0.12 * a.hot;
    this.glow[1].p = this.world([a.dog.x - 0.3, 0.6, a.dog.z + 0.7]);
    this.glow[1].I = 1.2 * on('dog') + 0.12 * a.hot;
    for (const l of this.glow) if (!s.lamps.includes(l)) s.lamps.push(l);
  }
  leave() {
    this.here = false;
    this.show.live = this.show.live.filter((s) => s.tag !== 'raft');
    this.show.lamps = this.show.lamps.filter((l) => l.tag !== 'raft');
    this.sky.props({ soft: [], orb: [], rod: [], box: [], tube: [] });
  }
  clear() {
    this.acting.reset();
    this.fire = this.stick = null;
    this.fresh = true;
  }
  // somebody touched one of them
  touch(who) {
    const s = this.show,
      at = this.world(this[who].head);
    s.noise(at, who === 'dog' ? 'yip' : 'chirp');
    if (who === 'dog') {
      s.noise(at, 'wheel');
      return this.acting.chase();
    }
    this.acting.toast(() => this.pop());
  }
  // a small ball of fire out of the mug
  pop() {
    const s = this.show,
      a = this.world(this.robot.mug),
      b = this.world([this.robot.mug[0] - 0.05, this.robot.mug[1] + 0.95, this.robot.mug[2]]);
    s.gerb(...a, { spread: 0.1, speed: 6.5, life: 0.34, n: 420 / s.drip, secs: 0.1, gain: 0.5, T: 3000 });
    s.noise(a, 'lift');
    s.later(
      0.26,
      () => {
        s.flash(b, 0.4, 1.6, 0.07);
        s.add({
          ...SHELL.chrysanthemum,
          at: b,
          v: [0, 0.3, 0],
          c0: SALT.gold,
          c1: SALT.white,
          n: 90,
          speed: 1.6,
          drag: 3,
          g: 1.3,
          life: 1,
          shut: 0.16,
          wide: 0.34,
          gain: 0.55,
        });
        s.noise(b, 'burst', 0.4, { big: 0.5, crackle: true });
      },
      true,
    );
  }
  // which of them is under this place on the glass? at: from the raft's own lengths to a place in the window
  hit(x, y, glass) {
    if (!this.here || !this.robot) return '';
    const near = (p, r) => {
      const [a, b, k] = glass(this.world(p));
      return Math.hypot(x - a, y - b) < r * k;
    };
    const { robot: R, dog: D } = this.acting;
    if (near(this.robot.head, 0.45) || near([R.x, 0.4, R.z], 0.42)) return 'robot';
    if (near(this.dog.head, 0.26) || near([D.x, 0.42, D.z], 0.42)) return 'dog';
    return '';
  }
}
