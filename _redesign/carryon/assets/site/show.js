/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every bag on the belt does while you watch it: things hop when they are touched, a glass wanders, bags go round, a fuse burns, books turn over.
import { list as apps } from './words.js';
import { mix, place, TAU, times } from './forge.js';
import { AT, clamp, ease, EXIT } from './belt.js';
import { box, crew, first, last, reading, strips, TILE, travel, work } from './bags.js';
import { WICK, flake, streamer } from './things/studio.js';
import { duck, coin, clip } from './things/play.js';
import { spell } from './things/letters.js';
import { SAYS } from './says.js';

const { abs, ceil, cos, floor, hypot, max, min, PI, round, sin } = Math;
const [NAME, WORK, TALKS, STUDIO, WRITING, END] = [0, 1, 2, 3, 4, 5];
const [STEP, PACE] = [5.7, 0.85]; // how far apart the cabin bags lie, and how fast they go
const [BURN, BACK, LATE] = [1.5, 2.1, 2.9]; // how long the wick burns, when he is back after the bang, and when the late letters come
const toward = (now, goal, rate, dt) => now + (goal - now) * (1 - Math.exp(-rate * dt));
const bump = (t, long) => (t > 0 && t < long ? sin((t / long) * PI) : 0); // up and down again, once
const titles = (stop) =>
  [...document.querySelectorAll(`[data-stop=${stop}] .list a`)].map((a) => a.textContent.trim());

// a bag, or whatever else lies together: { stop, room it needs, things }. Every thing has its place (`how`), and `now`, which is what it is doing
const group = (stop, room, things, more = {}) => {
  things.forEach((t) => Object.assign(t, { now: {}, fade: t.fade ?? 1, hop: -9 }));
  return { stop, room, things, ...more };
};
const put = (t) => {
  const { how, now } = t;
  return place({
    ...how,
    x: (how.x || 0) + (now.x || 0),
    y: (how.y || 0) + (now.y || 0),
    z: (how.z || 0) + (now.z || 0),
    rx: (how.rx || 0) + (now.rx || 0),
    ry: (how.ry || 0) + (now.ry || 0),
    rz: (how.rz || 0) + (now.rz || 0),
    s: (how.s || 1) * (now.s || 1),
    sy: (how.s || 1) * (now.s || 1) * (now.sy ?? 1),
  });
};

export class Show {
  constructor({ calm, play, says }) {
    Object.assign(this, {
      calm,
      play,
      says,
      t: 0,
      hand: null,
      stopped: false,
      glide: 0,
      near: -1,
      chosen: -1,
      idle: 0,
      gone: 0,
      bang: -99,
      fuse: -99,
      glad: { robot: -9, dog: -9 },
      shown: 0,
      wind: 0,
      turned: -99,
      swap: null,
      lens: null,
      found: 0,
      arrived: null,
      day: 0,
      talks: [...document.querySelectorAll('[data-stop=talks] .list li')].map((li) => ({
        place: li.dataset.place || '',
      })),
    });
    this.titles = titles('writing');
    this.kept = {};
    this.popped = true;
  }

  // everything on the belt, for a wide screen or a tall one. What does not depend on that is kept
  pack(wide) {
    this.wide = wide;
    const keep = (key, make) => (this.kept[key] ||= make());
    this.name = keep(`name${wide}`, () => {
      const { things, room } = first(wide);
      return group(NAME, room, things);
    });
    this.work = keep('work', () => {
      const { things, room } = work();
      return group(WORK, room, things);
    });
    this.bags = keep('talks', () => {
      const n = max(1, this.talks.length),
        kinds = this.talks.map((talk, i) => [
          ...travel(talk, i),
          {
            what: 'place',
            how: { y: 2.76, z: 1.4 },
            build: (f) =>
              spell(f, 'brass', (talk.place || '').toUpperCase(), 0.5, -0.03, 0.03, {
                most: 3.5,
                holds: true,
              }),
          },
        ]),
        many = max(1, ceil(8 / n)) * n;
      // the same bag may come round more than once: it is made once, and shown again
      return Array.from({ length: this.talks.length ? many : 0 }, (_, k) => {
        const i = k % n;
        return group(
          TALKS,
          [4.9, 8.4],
          kinds[i].map((t) => ({ ...t, of: t })),
          { k, i, bag: true, spin: 0, spun: 0 },
        );
      });
    });
    this.crew = keep('crew', () => crew.map((c) => group(STUDIO, [13, 13], c.things, c)));
    this.boxes = keep('boxes', () => apps.map((app, i) => group(STUDIO, [13, 13], box(app), { app: i })));
    this.bits = keep('bits', () =>
      group(
        STUDIO,
        [13, 13],
        [
          ...Array.from({ length: 5 }, (_, i) => ({ what: 'flake', how: {}, build: (f) => flake(f, i) })),
          { what: 'curl', how: {}, build: (f) => streamer(f, 2.2, 0.26) },
        ],
      ),
    );
    this.read = keep('read', () => {
      const { things, room } = reading(this.titles);
      return group(WRITING, room, things);
    });
    this.tray = keep(`tray${wide}`, () => {
      const { things, room } = last(wide);
      return group(END, room, things, { day: true });
    });
    this.guests = keep('guests', () =>
      crew.slice(0, 2).map((c) =>
        group(
          END,
          [1, 1],
          c.things.filter((t) => !t.eaten).map((t) => ({ ...t })),
          { who: c.who, day: true },
        ),
      ),
    );
    this.curtain = keep(`curtain${wide}`, () => group(END, [1, 1], strips(wide ? 16 : 13)));
    // what fell out of somebody's bag: it passes between two stops, below the words, and faster than the belt
    this.strays = keep('strays', () => {
      const ducks = [0, 1, 2, 3].map((i) => ({
        what: 'duck',
        how: { x: i ? 0.4 + i * 1.35 : -1.1, y: i ? -5.3 : -4.7, s: i ? 0.42 : 1 },
        build: (f) => duck(f, 1),
      }));
      const lost = [
        { what: 'clip', how: { x: -1.4, y: -5.2, rz: 1.1 }, build: (f) => clip(f, 1.4) },
        { what: 'coin', how: { x: 1.2, y: -5 }, build: (f) => coin(f, 0.5, 'brass') },
      ];
      return [group(NAME, [1, 1], ducks, { at: 0.52 }), group(STUDIO, [1, 1], lost, { at: 3.5 })];
    });
    return this;
  }

  // all that can be made, in the order in which it will be wanted
  all() {
    return [
      this.name,
      this.work,
      ...this.bags.slice(0, this.talks.length),
      ...this.crew,
      this.boxes[0],
      this.read,
      this.bits,
      this.curtain,
      this.tray,
      ...this.guests,
      ...this.strays,
      ...this.boxes.slice(1),
    ].filter(Boolean);
  }

  // ---- what the visitor does
  touch({ th, on }) {
    if (th.what === 'curtain') return;
    if (on === 'dog' || on === 'robot') {
      if (th.eaten) th.hop = this.t;
      return this.greet(on);
    }
    if (on === 'bomb' || th.drives) return this.light();
    if (on.bag) {
      on.spun += TAU;
      return this.play('spin');
    }
    if (th.book >= 0) return this.choose(th.book, 6);
    if (['case', 'tray', 'satchel', 'tote', 'carton'].includes(th.what)) return this.play('knock');
    th.hop = this.t;
    this.play('touch', { what: th.what });
    if (on === 'name' && SAYS[th.what]) this.says(NAME, SAYS[th.what]);
  }
  greet(who) {
    this.glad[who] = this.t;
    this.play(who === 'dog' ? 'bark' : 'hello');
  }
  get word() {
    return !!apps[this.shown]?.spell?.[0];
  }
  light() {
    if (!this.word) {
      this.wind++;
      this.turned = this.t;
      if (!this.calm) this.glad.robot = this.glad.dog = this.t;
      this.play('spin');
      return;
    }
    if (this.calm) {
      this.bang = this.bang < -50 ? this.t - 12 : -99;
      this.play('letter', { step: 0 });
      return;
    }
    if (this.t - this.fuse < BURN + 5) return;
    this.fuse = this.t;
    this.popped = false;
    this.play('fuse');
  }
  // the next box comes along the belt, and pushes the last one out.
  change(to, d) {
    if (this.shown === to) return;
    this.swap = { from: this.shown, to, d, at: this.t, clock: performance.now() };
    this.flying = [];
    this.wind = 0;
    this.turned = -99;
    this.shown = to;
    this.fuse = this.bang = -99;
    this.popped = true;
    this.play('belt');
  }
  choose(i, long = 0) {
    if (i >= 0 && i !== this.open) this.play('page');
    this.chosen = i;
    this.until = this.t + long;
  }

  // ---- one moment. `at`: where on the belt we are, `hand`: where the pointer is, in the world, or null
  step(dt, { go, hand, elapsed = dt }) {
    // Follow the clock for the fuse and key even when the renderer has missed a frame.
    // The smaller time step still governs the moving parts.
    this.t += elapsed;
    const t = this.t,
      still = this.calm,
      quick = still ? 1e6 : 1, // with reduced motion things are where they are going at once
      near = (stop) => abs(go - AT[stop]) < 1.25;
    this.go = go;
    // whatever has been touched hops
    const hop = (th) => {
      const k = still ? 0 : bump(t - th.hop, 0.6);
      th.now.z = 2.2 * k;
      th.now.y = 0.42 * k;
      th.now.s = 1 + 0.14 * k;
      th.now.rz = still ? 0 : 0.35 * k * sin((t - th.hop) * 14);
    };
    if (near(NAME)) this.name.things.forEach((th) => this.tick(th, hop, still ? 0 : t));
    if (near(WORK)) this.search(dt, hand, hop, quick);
    if (near(TALKS)) this.round(dt, quick);
    if (near(STUDIO)) this.studio(dt, hand, hop);
    if (near(WRITING)) this.shelf(dt, hop, quick);
    if (go > 4.4) this.light_of_day(dt, hand, hop);
    this.strays.forEach((g) =>
      g.things.forEach((th, i) => {
        hop(th);
        if (th.what === 'coin') th.now.rz += (go - g.at) * 88;
        else th.now.rz += 0.07 * sin(t * 7 + i * 1.4);
      }),
    );
  }

  // the clock ticks and the wagons roll
  tick(th, hop, t) {
    hop(th);
    if (th.pace) th.now.rz += t * th.pace;
    if (th.swing) th.now.rz += th.swing * sin(t * PI * 2.5);
    if (th.rail) {
      const [X, Y] = th.rail,
        a = th.on_ ?? th.on;
      th.on_ = a;
      const b = a + 1.7 * (1 - cos(t * 0.24)),
        home = [X * cos(a), Y * sin(a), Math.atan2(Y * cos(a), -X * sin(a))];
      th.now.x = X * cos(b) - home[0];
      th.now.y += Y * sin(b) - home[1];
      th.now.rz += Math.atan2(Y * cos(b), -X * sin(b)) - home[2];
    }
  }

  // a glass looks for what is wrong in the laptop, and finds a moth
  search(dt, hand, hop, quick) {
    const { things } = this.work,
      t = this.t,
      glass = things.find((x) => x.what === 'glass'),
      moth = things.find((x) => x.what === 'moth');
    things.forEach(hop);
    const nests = [
        [1.7, -0.2],
        [-2.2, 2.5],
        [3.9, 2.4],
        [-0.6, 0.9],
        [4.0, -1.4],
        [-2.0, -0.6],
      ],
      nest = nests[this.found % nests.length],
      inside = hand && abs(hand[0]) < 7.4 && abs(hand[1]) < 6.6;
    this.led = inside ? 0 : (this.led ?? 0) + dt;
    const goal = inside
      ? hand
      : this.led < 1.5 && this.spot
        ? this.spot
        : this.calm
          ? [2.4, 0.3]
          : [0.2 + 3.3 * sin(t * 0.31), 0.9 + 2.4 * sin(t * 0.47 + 1)];
    this.spot ||= [3.4, 2.2];
    this.spot = this.spot.map((v, i) => toward(v, goal[i], (inside ? 9 : 1.6) * quick, dt));
    const lift = [this.spot[0] - glass.how.x, this.spot[1] - glass.how.y];
    glass.now = {
      x: lift[0],
      y: lift[1],
      rz: this.calm
        ? 0
        : 0.05 * sin(t * 0.9) + clamp((this.spot[0] - (this.was ?? this.spot[0])) * 1.2, -0.3, 0.3),
    };
    this.was = this.spot[0];
    // it sits still while nobody looks. When the glass has been on it for a moment it is found, and moves house
    this.at ||= nests[0].slice();
    const d = hypot(this.spot[0] - this.at[0], this.spot[1] - this.at[1]),
      fly = hypot(nest[0] - this.at[0], nest[1] - this.at[1]);
    this.seen = d < 0.75 && fly < 0.1 ? (this.seen ?? 0) + dt : 0;
    if (this.seen > 0.55 && (inside || this.t - (this.last ?? -9) > 7)) {
      this.found++;
      this.last = this.t;
      this.says(
        WORK,
        this.found > 1
          ? `The bug again. It is still a moth, and it has moved ${this.found} times now.`
          : 'There is the bug. It is a moth, and it has moved.',
      );
      this.play('moth');
    }
    const wing = this.calm ? 0 : fly > 0.1 ? 1 : 0.12;
    this.at = this.at.map((v, i) => toward(v, nest[i], 2.4 * quick, dt));
    moth.now = {
      x: this.at[0] - moth.how.x + wing * 0.12 * sin(t * 13),
      y: this.at[1] - moth.how.y + wing * 0.2 * sin(t * 9),
      ry: wing * 0.9 * sin(t * (fly > 0.1 ? 26 : 5)),
      rz: wing > 0.5 ? 0.5 * sin(t * 7) : 0,
      s: 1 + min(0.7, fly * 0.3),
    };
    this.lens = this.spot;
  }

  // the bags go round. Pointing at a talk brings its bag to the middle
  round(dt, quick) {
    const n = this.bags.length;
    if (!n) return;
    const long = n * STEP,
      span = this.span ?? 24;
    this.speed = toward(this.speed ?? 1, this.stopped || this.calm || this.near >= 0 ? 0 : 1, 3, dt);
    this.gone += this.speed * PACE * dt;
    if (this.near >= 0) {
      // the nearest of the bags that belong to it
      let best = null;
      for (const b of this.bags) if (b.i === this.near && (best === null || abs(b.x) < abs(best))) best = b.x;
      this.gone += clamp(best ?? 0, -40, 40) * (1 - Math.exp(-4 * quick * dt));
    }
    this.bags.forEach((b, k) => {
      const at =
        (((k * STEP - this.gone + (this.calm || span < 12 ? 0 : -STEP) + long / 2) % long) + long) % long;
      b.x = at - long / 2;
      b.spin = toward(b.spin, b.spun, 3.2 * quick, dt);
      const held = this.near === b.i && abs(b.x) < STEP / 2 ? 1 : 0;
      b.up = toward(b.up ?? 0, held, 5 * quick, dt);
      const off = abs(this.go - AT[TALKS]),
        past = clamp((off - 0.02) / 0.3);
      b.away = abs(b.x) > span / 2 + 4;
      // whoever would hang over into the next stop goes as soon as the belt moves on
      b.fade = (1 - past * clamp((abs(b.x) + 3 - span / 2) / 1.6)) * (1 - clamp((off - 0.6) / 0.3));
    });
  }

  studio(dt, hand, hop) {
    const t = this.t,
      still = this.calm,
      burn = (t - this.fuse) / BURN;
    let since = t - this.bang;
    if (abs(this.go - AT[STUDIO]) < 0.3) this.arrived ??= t;
    else if (abs(this.go - AT[STUDIO]) > 0.9) this.arrived = null;
    if (burn >= 1 && !this.popped) {
      this.popped = true;
      since = max(0, t - this.fuse - BURN);
      this.bang = t - since;
      this.play('bang');
      this.glad.robot = this.glad.dog = t + 0.5;
      if (since < 0.45) this.burst();
    }
    // the belt stops, goes back a little, and looks again
    const here = t - (this.arrived ?? 1e9) - 0.4;
    this.again = still ? 0 : 1.5 * bump(here, 1.5) - 0.3 * bump(here - 1.5, 0.5);
    for (const c of this.crew) {
      c.things.forEach(hop);
      const part = (what) => c.things.find((x) => x.what === what),
        glad = clamp(1 - abs(t - this.glad[c.who] - 1.2) / 1.6) > 0 && t > this.glad[c.who],
        wake = !still && t % 4.7 < 0.13 ? 0.06 : 1;
      if (c.who === 'bomb') {
        const pop = since >= 0 && since < BACK,
          grown = pop ? clamp(since / 0.16) : 0;
        part('bomb').fade = pop
          ? 1 - grown
          : clamp((since - BACK) / 0.4 + (since < 0 ? 1 : 0) + (this.bang < -50 ? 1 : 0));
        const breath = still ? 0 : 0.012 * sin(t * 2.1),
          come =
            since >= BACK && !still
              ? 1 + 0.25 * sin(clamp((since - BACK) / 0.7) * PI * 3) * (1 - clamp((since - BACK) / 0.7))
              : 1;
        part('bomb').now.s = (pop ? 1 + grown * 1.2 : come) * (1 + breath) * (part('bomb').now.s || 1);
        const lit = burn >= 0 && burn < 1,
          p = WICK[round(clamp(1 - burn) * (WICK.length - 1))];
        Object.assign(part('spark'), {
          fade: pop ? 0 : lit ? 1 : since > 0 && since < BACK + 0.5 ? 0 : 0.8,
        });
        part('spark').now = lit
          ? { x: p[0] - WICK.at(-1)[0], y: p[1] - WICK.at(-1)[1], rz: t * 9, s: 1.25 + 0.3 * sin(t * 31) }
          : { rz: still ? 0 : t * 0.7, s: 0.8 + (still ? 0 : 0.08 * sin(t * 5)) };
        continue;
      }
      part('look').fade = glad ? 0 : 1;
      part('glad').fade = glad ? 1 : 0;
      part('look').now = { sy: wake };
      const jig = still ? 0 : glad ? 1 : 0;
      c.jig = toward(c.jig ?? 0, jig, 5, dt);
      if (c.who === 'robot') {
        part('arm').now = { rz: still ? 0.25 : 0.24 + (0.1 + 0.3 * c.jig) * sin(t * (2.2 + 6 * c.jig)) };
        c.lean = 0.06 * c.jig * sin(t * 13);
      } else {
        const look = hand ? clamp((hand[1] - c.at.y) * 0.05, -0.2, 0.3) : 0;
        c.tilt = toward(c.tilt ?? 0, look + 0.28 * c.jig, 5, dt);
        for (const k of ['head', 'look', 'glad'])
          part(k).now = {
            ...(k === 'look' ? { sy: wake } : {}),
            rz: c.tilt + (still ? 0 : 0.03 * sin(t * 0.8)),
          };
        part('tail').now = { rz: still ? 0 : (0.12 + 0.4 * c.jig) * sin(t * (3 + 13 * c.jig)) };
        c.things
          .filter((x) => x.eaten)
          .forEach((x, i) => {
            x.now.y = (x.now.y || 0) + 0.12 * c.jig * abs(sin(t * 9 + i * 1.7));
            x.now.rz = (x.now.rz || 0) + 0.3 * c.jig * sin(t * 11 + i * 2.1);
          });
        c.lean = 0.05 * c.jig * sin(t * 15);
      }
    }
    // the box that is shown, and the one on its way out
    const s = this.swap,
      f = s && !still ? max((t - s.at) / 0.45, (performance.now() - s.clock) / 450) : 9;
    const ago = t - this.turned,
      wind = this.wind % 2,
      drive = still ? wind : clamp(1 - ago / 2.35),
      spun = this.wind ? this.wind - 1 + ease(clamp(ago / 0.92)) : 0,
      pull = still ? wind : ease(clamp(ago * 2.9)) * ease(clamp(2.6 - ago));
    this.boxes.forEach((b, i) => {
      const now = i === this.shown;
      b.x =
        f < 1 && now
          ? s.d * 24 * (1 - ease(clamp(f)))
          : f < 1 && s && i === s.from
            ? -s.d * 24 * ease(clamp(f))
            : 0;
      b.away = !(now || (s && f < 1 && i === s.from));
      if (b.away) return;
      b.fade = this.wide ? 1 - clamp((-b.x - 0.8) / 3.4) : 1; // the words are on the left, and nothing goes across them
      b.things.forEach((th) => {
        hop(th);
        if (th.what === 'windkey') th.now.rx = still ? wind * 1.21 : (t * 1.1 + spun * TAU * 2) % TAU;
        if (th.what === 'windup' || th.what === 'clockwork') {
          th.now.x = still ? wind * 0.54 : sin(ago * 6.2) * drive * 0.75;
          if (!still)
            th.now.rz += 0.045 * sin(t * 7) * (1 + sin(t * 0.9)) * 0.5 + 0.14 * drive * sin(ago * 11);
        }
        if (th.what === 'clips') {
          th.now.x = th.side * (0.85 + 0.29 * th.i + 0.12 * (1 - pull));
          th.now.y += -1.75 + pull * 0.6;
          th.now.rz +=
            th.side *
            ((th.i ? 1 : -1) * (0.6 - 0.4 * pull) + (still ? 0 : 0.22 * drive * sin(ago * 26 + th.i)));
        }
        if (th.what === 'satellites') th.now.rz += still ? wind * 1.79 : 0.5 + t * 0.43 + spun * TAU * 1.25;
        if (th.what === 'bottle' || th.what === 'sand') {
          const turn = still ? this.wind : spun;
          th.now.rz += turn * PI;
          if (th.side) {
            const top = th.side === (wind ? 1 : -1),
              high = top ? 0.68 - drive * 0.48 : 0.2 + drive * 0.48;
            th.now.sy = still ? (top ? (wind ? 0.24 : 0.67) : wind ? 0.67 : 0.24) : high;
            th.now.y -= th.side * 1.22 * cos(th.now.rz);
            th.now.x = th.side * 1.22 * sin(th.now.rz);
            if (th.side < 0) th.now.rz += PI;
          }
        }
        if (th.what === 'stream') {
          th.fade = !still && ago < 0.92 ? 0 : 1;
          th.now.y = still ? 0 : -((t * 1.9) % 0.064);
        }
        if (th.what === 'penguin' && !still)
          th.now.rz += 0.09 * sin(t * 3.1) + (since > 0 && since < 3 ? 0.3 * sin(t * 15) : 0);
        if (th.tile) this.letter(th, since, still);
      });
    });
    // confetti
    this.flying = (this.flying ?? []).filter((c) => t - c.at < c.long);
    for (const c of this.flying) {
      c.v = [c.v[0] * (1 - 1.5 * dt), c.v[1] - 5.2 * dt * c.heavy, c.v[2] * (1 - dt)];
      c.v[1] = max(c.v[1], -2.6);
      c.p = c.p.map((v, i) => v + c.v[i] * dt);
      c.a = c.a.map((v, i) => v + c.w[i] * dt);
    }
  }
  letter(th, since, still) {
    const { i, late } = th.tile,
      n0 = max(1, th.n0),
      n1 = max(1, th.n1),
      gap = TILE * 1.08,
      x0 = (i - (n0 - 1) / 2) * gap,
      x1 = (i - (n1 - 1) / 2) * gap,
      after = this.bang > -50 ? clamp((since - LATE) / 0.7) : 0,
      open = still ? round(after) : ease(after),
      jump = still ? 0 : bump(since - 0.05 - i * 0.03, 1.1);
    const come = late ? clamp((since - LATE - 0.35 - (i - n0) * 0.24) / 0.6) : 1;
    th.fade = late ? (this.bang > -50 ? clamp(come * 3) : 0) : 1;
    th.now.x = late ? x1 + (still ? 0 : (1 - ease(come)) * 9) : mix(x0, x1, open);
    th.now.y = (th.now.y || 0) + jump * (2 + (i % 3) * 0.5);
    th.now.rz = (th.now.rz || 0) + jump * (i % 2 ? 1.4 : -1.4) + (still ? 0 : 0.02 * sin(this.t * 1.3 + i));
    if (late && come > 0 && come < 1 && !th.rang) this.play('letter', { step: i - n0 });
    th.rang = come > 0 && since < 99;
  }
  burst() {
    const at = this.t,
      out = [];
    for (let i = 0; i < (this.calm ? 0 : 74); i++) {
      const a = Math.random() * TAU,
        v = 3 + Math.random() * 8.5,
        curl = i % 9 === 0;
      out.push({
        at,
        long: 3 + Math.random() * 1.6,
        kind: curl ? 5 : i % 5,
        heavy: curl ? 0.5 : 0.8 + Math.random() * 0.5,
        p: [0, 0, 0.6],
        v: [cos(a) * v, sin(a) * v + 3.5, Math.random() * 4 - 1],
        a: [Math.random() * 6, Math.random() * 6, Math.random() * 6],
        w: [Math.random() * 9 - 4, Math.random() * 9 - 4, Math.random() * 6 - 3],
        s: 0.7 + Math.random() * 0.8,
      });
    }
    this.flying = out;
  }

  // a book comes out of the bag and turns to show what is kept inside. By themselves they take turns
  shelf(dt, hop, quick) {
    const books = this.read.things.filter((x) => x.book >= 0),
      n = books.length;
    if (!n) return;
    if (this.chosen >= 0 && this.until && this.t > this.until) this.chosen = -1;
    this.idle = this.chosen >= 0 ? 0 : this.idle + dt;
    const open =
      this.chosen >= 0 ? this.chosen : this.calm || this.idle < 1.2 ? -1 : floor((this.idle - 1.2) / 4.2) % n;
    this.open = open;
    this.read.things.forEach((th) => {
      hop(th);
      const is = th.book === open && (this.chosen >= 0 || (this.idle - 1.2) % 4.2 < 3.5);
      th.out = toward(th.out ?? 0, is ? 1 : 0, 5 * quick, dt);
      if (th.book >= 0) {
        const k = ease(clamp(th.out));
        th.now.ry = k * PI * 0.5;
        th.now.y += k * 1.9;
        th.now.z += k * 4;
        th.now.x = k * clamp(-th.how.x, -1.6, 1.6);
        th.now.rz -= k * (th.how.rz || 0);
      }
      const other = open >= 0 && this.read.things.some((x) => x.book === open && x.out > 0.3);
      th.fade = toward(th.fade, other && th.book !== open && th.what !== 'tote' ? 0.22 : 1, 6 * quick, dt);
    });
  }

  // out of the machine
  light_of_day(dt, hand, hop) {
    const t = this.t,
      still = this.calm;
    this.day += dt;
    this.tray.things.forEach((th) => this.tick(th, hop, still || !th.pace ? (th.rail && !still ? t : 0) : t));
    this.curtain.things.forEach((th, i) => {
      const under = clamp(1 - abs(this.go - 4.86) * 2.6);
      th.now = {
        ry: -(still ? 0.05 : 0.08 + 0.7 * under * (0.7 + 0.3 * sin(i * 2.4)) + 0.05 * sin(t * 1.3 + i * 0.9)),
      };
    });
    for (const c of this.guests) {
      const part = (what) => c.things.find((x) => x.what === what),
        glad = t > this.glad[c.who] && t - this.glad[c.who] < 2.4;
      c.things.forEach(hop);
      part('look').fade = glad ? 0 : 1;
      part('glad').fade = glad ? 1 : 0;
      c.jig = toward(c.jig ?? 0, glad && !still ? 1 : 0, 5, dt);
      if (part('arm'))
        part('arm').now = { rz: still ? 0.25 : 0.24 + (0.1 + 0.3 * c.jig) * sin(t * (2.2 + 6 * c.jig)) };
      if (part('tail'))
        part('tail').now = { rz: still ? 0 : (0.12 + 0.4 * c.jig) * sin(t * (3 + 13 * c.jig)) };
      if (part('head'))
        for (const k of ['head', 'look', 'glad'])
          part(k).now = { rz: 0.2 * c.jig + (still ? 0 : 0.03 * sin(t * 0.8)) };
    }
  }

  // ---- where everything is: a list of { thing, put, fade } for a group that lies at `lie` (a matrix)
  laid(g, lie, out, on = null) {
    for (const th of g.things) {
      const fade = th.fade * (g.fade ?? 1);
      if (fade < 0.01) continue;
      out.push({ th, on, put: times(lie, put(th)), fade });
    }
  }
  // the whole belt. `spot(stop)` gives the middle of a stop and how big its things are: [x, y, s]
  everything(spot, sway, out = []) {
    const lie = (g, more = {}, tilt = 1) => {
      const [x, y, s] = spot(g.stop, g.room);
      return times(place({ x, y, s, rx: sway.rx * tilt, ry: sway.ry * tilt }), place(more));
    };
    const [nx, ny, ns] = spot(NAME, this.name.room);
    if (this.go < 1.2)
      this.laid(this.name, place({ x: nx, y: ny, s: ns, rx: sway.nx, ry: sway.ny }), out, 'name');
    if (abs(this.go - 1) < 1.2) this.laid(this.work, lie(this.work), out, 'work');
    if (abs(this.go - 2) < 1.2) {
      const [x, y, s] = spot(TALKS, [0.1, 8.4]);
      this.span = spot.span / s;
      for (const b of this.bags)
        if (!b.away)
          this.laid(
            b,
            times(
              place({ x, y, s, rx: sway.rx * 0.6 }),
              place({ x: b.x, y: 0.3 * b.up, ry: b.spin + sway.ry, s: 1 + 0.06 * b.up }),
            ),
            out,
            b,
          );
    }
    if (abs(this.go - 3) < 1.2) {
      const [x, y, s] = spot(STUDIO, [13, 13.4]),
        all = times(
          place({ x, y, s }),
          place({ x: this.again || 0, y: 0.55, rx: sway.rx * 0.6, ry: sway.ry * 0.7 }),
        );
      for (const c of this.crew)
        if (c.who !== 'bomb' || this.word)
          this.laid(c, times(all, place({ ...c.at, rz: c.lean || 0 })), out, c.who);
      for (const b of this.boxes) if (!b.away) this.laid(b, times(all, place({ x: b.x || 0 })), out, 'box');
      const from = crew[2].at;
      for (const c of this.flying ?? []) {
        const age = (this.t - c.at) / c.long;
        out.push({
          th: this.bits.things[c.kind],
          on: 'bits',
          put: times(
            all,
            place({
              x: from.x + c.p[0],
              y: from.y + c.p[1],
              z: c.p[2],
              rx: c.a[0],
              ry: c.a[1],
              rz: c.a[2],
              s: c.s,
            }),
          ),
          fade: clamp((1 - age) * 4),
        });
      }
    }
    if (abs(this.go - 4) < 1.2) this.laid(this.read, lie(this.read, {}, 0.7), out, 'read');
    if (!this.calm)
      for (const g of spot.across() ? this.strays : [])
        if (abs(this.go - g.at) < 0.8)
          this.laid(
            g,
            place({
              x: spot.along(g.at + (g.at - this.go) * 0.9)[0],
              rx: sway.rx,
              ry: sway.ry,
            }),
            out,
            'stray',
          );
    return out;
  }
  // what lies in the light, and the curtain that hangs over the end of the machine
  outside(spot, out = []) {
    if (this.go < 4.05) return out;
    const [ex, ey] = spot.along(EXIT),
      [x, y, s] = spot(END, this.tray.room),
      wide = this.wide;
    this.laid(
      this.curtain,
      place(spot.across() ? { x: ex - 0.1, y: ey, z: 2.6 } : { x: ex, y: ey + 0.1, z: 2.6, rz: -PI / 2 }),
      out,
      'curtain',
    );
    if (this.go < 4.4) return out;
    const all = place({ x, y: y + (wide ? 2.7 : 2.5) * s, z: 0.55, s });
    this.laid(this.tray, all, out, 'tray');
    const seat = wide
      ? {
          dog: { x: -5.6, y: -8.75, z: -0.6, s: 0.62 },
          robot: { x: 5.9, y: -9.2, z: -0.6, s: 0.62, rz: -0.1 },
        }
      : { dog: { x: -2.4, y: -9.5, z: -0.6, s: 0.5 }, robot: { x: 2.6, y: -9.9, z: -0.6, s: 0.5, rz: -0.1 } };
    for (const c of this.guests) this.laid(c, times(all, place(seat[c.who])), out, c.who);
    return out;
  }
}
