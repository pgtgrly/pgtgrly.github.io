/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Runs the table: where the ball is, what it hits on its way, and what everybody does about it. The page tells it where the visitor is.
import { Ball, rollTo } from './ball.js';
import { Burst } from './burst.js';
import { LETTERS } from './prints.js';
import { Pair } from './pair.js';
import { city, pace, roads } from './roads.js';
import { Search, Show } from './show.js';
import { ARCH, BALL, BOMB, REELS, SHOOTER, lanes, targets } from './table.js';
import { clamp, mix, near, smooth, spring } from './sums.js';

const { PI, cos, hypot, max, min, sin } = Math;
const COLD = 0.5; // how hot the crack is when nobody has touched the bomb
const STRIKE = 0.42; // seconds that one blow against the bomb takes
const BESIDE = targets[0].x + 0.62; // where a ball touches the targets

// the first ball: out of its lane, round the arch and down through the name
const first = 9.45;
const ENTRY = [
  ...[-3, ARCH.z].map((z) => ({ at: [(SHOOTER + 10.1) / 2, z] })),
  ...Array.from({ length: 10 }, (_, i) => {
    const a = -(i + 1) * 0.205;
    return { at: [ARCH.x + cos(a) * first, ARCH.z + sin(a) * first] };
  }),
  { at: [lanes[0].x + 0.4, -17.2] },
  { at: [lanes[0].x, -14.6] },
  { at: [lanes[0].x + 0.25, -11.4] },
  { at: [-4.0, -8.3] },
  { at: [-2.55, -6.6] },
];

export class Machine {
  constructor({ scene, plan, play, talks, posts, words }) {
    Object.assign(this, { scene, plan, play, talks, posts, words });
    this.show = new Show();
    this.search = new Search();
    this.pair = new Pair(scene.state.pose);
    this.roads = roads();
    this.entry = roads([ENTRY]);
    this.entering = 1; // 0 to 1 while the first ball comes in
    this.ball = new Ball(...plan[0].ball);
    this.was = { i: 0, t: 0 }; // where on the road it was in the last picture
    this.bats = [
      { up: 0, at: 0.45 },
      { up: 0, at: 0.45 },
    ];
    this.rings = [0, 0, 0];
    this.fallen = targets.map(() => ({ at: 0, down: false }));
    this.hits = 0;
    this.blow = 0; // seconds that are left of a blow against the bomb
    this.sway = { nod: { at: 0.22, by: 0 }, lean: { at: -0.42, by: 0 }, jump: { at: 0, by: 0 } };
    this.hot = COLD;
    this.cools = 0;
    this.chosen = -1; // a selected talk
    this.hop = null;
    this.reading = -1;
    this.app = null;
    this.side = 0;
    this.turned = { at: 0, by: 0 };
    this.drum = Array.from({ length: REELS.n }, () => LETTERS.length - 1);
    this.said = '';
    this.whirl = 0;
    this.lantern = 0;
    this.spun = 0.1;
    this.rolled = 0;
    this.burst = new Burst(this.#rules());
    this.cheerful = 0;
  }

  // contact sounds and lights for the two extra balls
  #rules() {
    const { show, pair, play } = this;
    return {
      pop: (i, pan) => {
        show.pop(i);
        this.rings[i] = 1;
        play('pop', { pan });
      },
      sling: (i, pan) => {
        play('sling', { pan });
        pair.jolt(i === 2 ? 0 : 1);
      },
      bat: () => play('bat', { gain: 0.8 }),
      bomb: () => this.#knock(),
      target: (i, pan) => play('fall', { pan }),
      bank: () => {
        this.#spell(1);
        setTimeout(() => {
          this.burst.bank();
          play('bank');
        }, 700);
        pair.cheer();
      },
      lane: (i) => this.#lane(i),
      climb: () => play('ramp'),
      city: (i) => {
        show.ramp = i;
        pair.cheer(0.8);
      },
      home: () => play('wire', { gain: 0.7 }),
      spin: (speed) => this.#spin(speed),
      saucer: () => play('magnet'),
      kick: () => play('thud', { gain: 0.6 }),
      wood: (what, loud, pan) =>
        play({ rubber: 'rubber', wood: 'wood', bat: 'rubber' }[what] ?? 'steel', {
          gain: loud,
          pan,
          gap: 0.05,
        }),
      ball: (loud, pan) => play('click', { gain: 0.4 + loud, pan }),
      drain: () => play('drain'),
    };
  }
  #spin(speed) {
    this.whirl = max(this.whirl, min(34, speed * 0.4));
    this.play('spin', { gain: 0.8, gap: 0.3 });
  }
  #lane(i) {
    this.play('chime', { up: 1, pan: lanes[i].x / 12 });
  }
  // ---- the drums: the word of the app that is shown, or nothing
  #write(text) {
    this.said = text;
  }
  #spell(late) {
    this.longer = Boolean(late);
    const [now = '', later = ''] = this.words(this.app);
    this.#write(late ? later : now);
  }

  // a ball against the bomb that does not count
  #knock() {
    this.sway.lean.by += 3;
    this.sway.jump.by += 2;
    this.pair.shaken.by += 1.5;
    this.play('thud', { gain: 0.6, gap: 0.2 });
  }

  // ---- the bomb: twice it only shakes, the third time it goes off
  strike() {
    const { sway, pair, play } = this;
    this.hits += 1;
    if (this.scene.state.token) this.arc = 0.91;
    sway.lean.by += 5.5;
    sway.nod.by -= 4;
    sway.jump.by += 5;
    this.cools = 9;
    pair.shaken.by += 3;
    if (this.hits < 3) {
      this.hot = COLD + this.hits * 0.8;
      play('thud');
      return;
    }
    this.hits = 0;
    this.hot = 4.2;
    sway.jump.by += 9;
    this.show.party = 2.8;
    this.show.pop(0);
    this.show.pop(1);
    this.show.pop(2);
    this.#spell(1);
    pair.cheer(2.8);
    play('bang');
    this.burst.burst(2);
  }
  // somebody presses the button or the bomb: the ball does it
  hit() {
    if (this.blow > 0) return;
    if (this.stop === 4) this.blow = STRIKE;
    else this.strike();
  }

  // ---- the app that is shown
  turn(app, side, sides) {
    this.app = app;
    side = Math.max(0, side) % sides;
    this.scene.hang(app, side);
    this.pair.look = null;
    this.pair.welcome = 1.45;
    const { state } = this.scene;
    state.token = app && !this.words(app)[1] ? side + 1 : 0;
    state.pose.medallion = Boolean(state.token);
    this.hits = this.blow = this.cools = 0;
    this.hot = COLD;
    this.arc = state.token ? 0.72 : 0;
    const goal = -(side / sides) * 2 * PI;
    const now = this.turned.at;
    this.lantern = goal + Math.round((now - goal) / (2 * PI)) * 2 * PI;
    this.#spell(0);
  }

  // For still motion, turn the lantern and the six drums directly.
  display() {
    this.turned.at = this.lantern;
    this.turned.by = 0;
    this.scene.state.pose.lantern = this.lantern;
    this.arc = 0;
    this.drum.forEach((_, i) => (this.drum[i] = LETTERS.indexOf(this.said[i] ?? ' ')));
  }

  begin() {
    this.entering = 0;
    this.show.named.fill(false);
  }

  // ---- where the ball is while somebody reads
  #rest(i, stay) {
    if (i === 2) {
      const n = this.talks.length || 1;
      const k = this.chosen >= 0 ? this.chosen : min(n - 1, Math.floor(clamp((stay - 0.05) / 0.9) * n));
      const ramp = this.talks[k]?.ramp ?? 0;
      if (this.reading !== k) this.reading = k;
      if (this.show.ramp !== ramp) {
        this.hop = { from: this.show.ramp, t: 0 };
        this.show.ramp = ramp;
        this.play('chime', { gain: 0.7 });
      }
      const to = city(ramp);
      const p = [to[0], to[2], to[1]];
      if (!this.hop) return p;
      const from = city(this.hop.from);
      const t = smooth(0, 1, this.hop.t);
      return [mix(from[0], to[0], t), to[2] + sin(PI * t) * 1.1, to[1]];
    }
    if (i === 3) {
      const n = clamp(this.posts, 1, targets.length);
      const p = clamp((stay - 0.06) / 0.86) * (n - 1);
      const k = min(n - 1, Math.floor(p + 1e-6));
      this.reading = k;
      const f = p - k;
      const [a, b] = [targets[k], targets[min(n - 1, k + 1)]];
      return [BESIDE + sin(PI * f) * 1.6, BALL, mix(a.z, b.z, f)];
    }
    const [x, z] = this.plan[i].ball;
    if (i === 4 && this.blow > 0) {
      // a run at the bomb and back
      const t = 1 - this.blow / STRIKE;
      const d = hypot(BOMB.x - x, BOMB.z - z);
      const go = 1 - (BOMB.r + BALL - 0.1) / d;
      const k = (t < 0.4 ? (t / 0.4) ** 2 : 1 - smooth(0.4, 1, t)) * go;
      return [mix(x, BOMB.x, k), BALL, mix(z, BOMB.z, k)];
    }
    return [x, BALL, z];
  }

  // what lies on the way is hit when the ball passes, in either direction
  #touch(road, a, b) {
    for (const m of this.roads.marks(road)) {
      const forth = a < m.t && b >= m.t;
      if (!forth && !(a > m.t && b <= m.t)) continue;
      const pan = m.at[0] / 12;
      if (m.hit === 'pop') {
        this.show.pop(m.i);
        this.rings[m.i] = 1;
        this.play('pop', { pan });
      } else if (m.hit === 'flip') {
        this.bats[m.i].up = 0.17;
        this.play('bat');
      } else if (m.hit === 'bomb') this.#knock();
      else if (m.hit === 'wood') this.play('wood', { gain: 0.8, pan });
      if (m.hit === 'flip') this.pair.jolt(m.i, 0.7);
    }
  }
  #lead(dt, ride) {
    const { ball } = this;
    const { stop, road } = ride;
    let goal;
    if (this.entering < 1) {
      const before = this.entering;
      this.entering = ride.way > 0.7 ? 1 : min(1, this.entering + dt / 2.7);
      goal = this.entry.at(0, this.entering);
      const { named } = this.show;
      // the letters of the first word light as the ball passes over them, those of the second when it has come to rest
      lanes.forEach((l, i) => {
        const top = l.z < -12;
        const on = top ? this.entering > 0.3 && (goal[0] < l.x + 0.9 || goal[2] > -16) : this.entering > 0.93;
        if (on && !named[i]) {
          named[i] = true;
          this.play('chime', { up: 1, wait: top ? 0 : (i - 6) * 0.09, gap: 0.02 });
        }
      });
      if (before < 1 && this.entering === 1) {
        named.fill(true);
        this.play('magnet');
      }
    } else if (road > 0) {
      const t = pace(road);
      const from = this.was.i === stop ? this.was.t : this.was.i < stop ? 0 : 1;
      this.#touch(stop, from, t);
      this.was = { i: stop, t };
      goal = this.roads.at(stop, t);
    } else {
      if (this.was.i === stop - 1 && this.was.t < 1) this.#touch(stop - 1, this.was.t, 1.01);
      else if (this.was.i === stop && this.was.t > 0) this.#touch(stop, this.was.t, -0.01);
      if (this.was.i !== stop || this.was.t) this.play('magnet', { gain: 0.5 });
      this.was = { i: stop, t: 0 };
      goal = this.#rest(stop, ride.stay(stop));
    }
    const jump = hypot(goal[0] - ball.x, goal[2] - ball.z) > 14;
    const p = dt && !jump ? [ball.x, ball.y, ball.z].map((v, k) => near(v, goal[k], 26, dt)) : goal;
    rollTo(ball, p, jump ? 0 : dt);
    this.rolled += dt;
    if (ball.speed > 9 && this.rolled > 0.16 && ball.y < BALL + 0.2) {
      this.rolled = 0;
      this.play('roll', {
        gain: clamp(ball.speed / 60),
        pitch: 1 + clamp(ball.speed / 90),
        pan: ball.x / 12,
        gap: 0.1,
      });
    }
  }

  // ---- everything that moves by itself
  #machine(dt) {
    const { pose } = this.scene.state;
    const { burst } = this;
    if (burst.busy) burst.bats.forEach((b, i) => (this.bats[i].at = b.angle));
    else
      this.bats.forEach((b) => {
        b.up = max(0, b.up - dt);
        const goal = b.up > 0 ? -0.52 : 0.45;
        b.at += clamp(goal - b.at, -34 * dt, 14 * dt);
      });
    pose.bats = this.bats.map((b) => b.at);
    this.rings = this.rings.map((r) => near(r, 0, 15, dt));
    pose.rings = this.rings.map((r) => sin(min(1, r) * PI * 0.5));
    const { nod, lean, jump } = this.sway;
    pose.bomb.nod = spring(nod, 0.22, 2.6, 0.72, dt);
    pose.bomb.lean = spring(lean, -0.42, 2.2, 0.74, dt);
    pose.bomb.jump = max(0, spring(jump, 0, 3.4, 0.5, dt));
    this.cools = max(0, this.cools - dt);
    if (!this.cools && this.hits) this.hits = 0;
    this.hot = near(this.hot, this.cools > 0 ? COLD + this.hits * 0.8 : COLD, 1.1, dt);
    pose.lantern = spring(this.turned, this.lantern, 2.45, 0.64, dt);
    this.arc = max(0, (this.arc || 0) - dt * 1.45);
    const phase = this.show.time * 2.1,
      motion = this.app?.motion;
    pose.swivel =
      this.arc * (motion === 'orbit' ? 2.25 : 0.75) +
      (motion === 'pour'
        ? 0.12 * sin(phase)
        : motion === 'attract'
          ? 0.15 * cos(phase * 0.62)
          : 0.18 * sin(phase * 0.86));
    if (pose.medallion) {
      pose.bomb.jump += 0.1 * (1 + sin(phase)) + 0.34 * this.arc;
      if (motion === 'pour') pose.bomb.nod += 0.18 * cos(phase);
    }
    this.whirl = near(this.whirl, 0, 0.9, dt);
    this.spun += this.whirl * dt;
    pose.spinner =
      this.whirl > 0.6 ? this.spun : near(this.spun, Math.round(this.spun / PI) * PI + 0.1, 3, dt);
    if (this.whirl <= 0.6) this.spun = pose.spinner;
    // targets: hit by an extra ball, or read
    const down = targets.map((_, i) =>
      burst.busy ? !burst.standing[i] : this.stop === 3 && i <= this.reading && this.stay > 0,
    );
    this.fallen.forEach((f, i) => {
      if (down[i] !== f.down && this.stop === 3) this.play(down[i] ? 'fall' : 'click', { pan: -0.6 });
      f.down = down[i];
      f.at = f.down ? min(1, f.at + dt * 11) : max(0, f.at - dt * 6);
    });
    pose.targets = this.fallen.map((f) => f.at);
    this.show.drops = down.map((d) => !d);
    this.show.next = this.stop === 3 ? this.reading + 1 : -1;
    // the drums go round until their letter is up
    const word = this.said;
    this.drum.forEach((d, i) => {
      const goal = LETTERS.indexOf(word[i] ?? ' ');
      const n = LETTERS.length;
      const way = ((goal - d) % n) + n;
      const left = way % n;
      const speed = 9 + i * 1.5;
      this.drum[i] =
        left < 0.004 || left > n - 0.004
          ? goal
          : d + min(left, max(0.02, left * 2.4, 1.2) * speed * 0.35 * dt);
    });
  }

  tick(dt, ride) {
    const { scene, show, search, burst } = this;
    const { state } = scene;
    this.stop = ride.stop;
    this.stay = ride.stay(ride.stop);
    if (this.hop && (this.hop.t += dt * 2.4) >= 1) this.hop = null;
    if (this.blow > 0) {
      const before = this.blow;
      this.blow = max(0, this.blow - dt);
      if (before > STRIKE * 0.6 && this.blow <= STRIKE * 0.6) this.strike();
    }
    burst.tick(dt);
    // when the extra balls are gone, the first word comes back
    if (this.longer && !burst.busy && !this.cools) this.#spell(0);
    this.#lead(dt, ride);
    this.#machine(dt);

    const looking = ride.here(1) > 0.5;
    if (search.tick(dt, looking)) {
      this.pair.cheer(1.2);
      this.play('found');
    }
    show.found = search.wait > 0 && search.level > 0.3 ? search.goal : -1;
    show.tick(dt, { stop: ride.here(this.stop) > 0.5 ? this.stop : -1 });

    const lead = this.ball;
    const all = [lead, ...burst.balls];
    state.ball = [lead.x, lead.y, lead.z, BALL];
    state.spin = lead.turned;
    state.more = [1, 2].map((i) => all[i]).map((b) => (b ? [b.x, b.y, b.z, BALL] : [0, -40, 0, BALL]));
    state.spins = [1, 2].map((i) => all[i]?.turned);
    this.pair.tick(dt, {
      ball: state.ball,
      stop: this.stop,
      fuse: this.blow > 0,
      guest: this.app?.guest === 'fizz',
    });

    if (state.token) state.pose.guest.up = 0;
    state.lit = show.level;
    state.pops = show.pops;
    state.crack = this.hot * (0.9 + 0.1 * sin(show.time * 6.1) * sin(show.time * 2.3));
    state.spark = 0.35 + clamp(this.hot - COLD, 0, 2.2) * 0.9;
    state.eyes2 = this.pair.lids;
    state.beam = search.beam;
    state.beamWay = search.way;
    const dark = ride.here(1);
    state.strings = near(state.strings, 1 - 0.5 * dark, 3, dt || 9);
    const away = this.stop >= 5 || ride.way > 9.4;
    state.dusk = near(state.dusk, away ? 0.2 : 0.13, 2, dt || 9);
    state.disc = near(state.disc, this.stop === 4 ? 1.15 : 0.55, 3, dt || 9);
    state.glassLit = near(state.glassLit, away ? 1 : 0.24, 2, dt || 9);
    state.cityLit = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const goal = this.stop === 2 ? (i % 3 === show.ramp ? 1.35 : 0.3) : 0.85;
      return near(state.cityLit[i], i > 5 ? 0 : goal, 6, dt || 9);
    });
    state.rampsAt = (show.time * 1.1) % (2 * PI);
    state.drum = this.drum;
  }
  // so many seconds at once, for a picture without movement
  settle(ride, secs = 3) {
    for (let t = 0; t < secs; t += 1 / 30) this.tick(1 / 30, ride);
  }
}
