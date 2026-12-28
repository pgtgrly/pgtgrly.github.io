/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The apps: a turntable in the dark. The one that is shown stands in front, thick and solid; the next one comes round from behind. The one with letters to spell stands there as its word, with the bomb over it.
// The bang: nothing flashes. Everything goes dark, and with only its edges lit it flies at you and past both your ears. The new word comes from behind your head, and the light in it comes up slowly.
import { block, tin, show } from '../solid.js';
import { bomb } from '../bomb.js';
import { turned, seenBy } from '../eye.js';
import { dice } from '../ground.js';

const TURN = 2 * Math.PI;
const RADIUS = 3.3; // of the row on the table
const MIDDLE = 8.3; // where its axle stands
const FLOOR = -1.45;
const FLOWS = 5; // how fast it turns to the next, in apps a second
const DIMS = 0.24; // of their light the things lose while they go round
const FUSE = 2.1; // seconds
const FLIES = 1.7; // seconds past your ears
const COMES = 1.5; // and as long until the new word stands there
const WAITS = 1.35; // after the bang the first one sets out
const GLOWS = 3.2; // seconds until the light is up again
const SHARDS = 26;

const WIDE = { room: 4.1, tall: 1.35, mark: 2.42, at: [0.35, 0], push: 0.15, lift: 0 };
const SLIM = { room: 1.95, tall: 0.95, mark: 1.76, at: [0, -0.2], push: 0, lift: -0.04 };

const clamp = (v) => Math.min(1, Math.max(0, v));
const mix = (a, b, k) => a + (b - a) * k;
const ease = (k) => 1 - (1 - k) ** 3;

export class Apps {
  /** apps: [{ shape: outlines, before, after }], see words.js and marks.js. */
  constructor(slim, { apps }) {
    this.p = slim ? SLIM : WIDE;
    this.slim = slim;
    const chance = dice(21);
    this.things = apps.map(({ shape, before, after, motion }) =>
      after
        ? { words: [before, after].map((w) => this.word(w)) }
        : { motion, mark: solid(shape, this.p.mark) },
    );
    this.shards = Array.from({ length: SHARDS }, () => {
      const [a, b] = [chance() * TURN, Math.acos(chance() * 2 - 1)];
      return {
        from: [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)],
        size: 0.13 + chance() * 0.16,
        spin: 3 + chance() * 5,
        ear: [(chance() < 0.5 ? -1 : 1) * (0.5 + chance() * 2.4), (chance() - 0.5) * 2.6],
        late: chance() * 0.25,
      };
    });
    this.shown = 0; // how far the table has turned, in apps
    this.goal = 0;
    this.active = 0;
    this.spark = 0;
    this.charge = 0;
    this.long = false;
    this.glow = 1;
    this.lit = null; // seconds since the fuse was lit
    this.since = null; // seconds since the bang
    this.news = []; // what there is to hear
    this.title = slim
      ? { at: [0, -2.05, 5], high: 0.27, most: 3.4 }
      : { at: [0, -1.75, 5], high: 0.32, most: 5 };
  }

  /** A word in thick hollow letters, as large as there is room. */
  word(text) {
    const free = [...text].reduce((x, c) => x + tin(c, { high: 1 }).wide + 0.13, -0.13);
    const high = Math.min(this.p.tall, this.p.room / free);
    const letters = [...text].map((c) => tin(c, { high, deep: 0.42 * high, rim: 0.42 }));
    const wide = letters.reduce((x, l) => x + l.wide + 0.13 * high, -0.13 * high);
    let x = -wide / 2;
    return {
      high,
      wide,
      letters: letters.map((body) => {
        const at = x + body.wide / 2;
        x += body.wide + 0.13 * high;
        return { body, x: at };
      }),
    };
  }

  /** Turn to this one. d: which way round. */
  go(i, d = 1) {
    const n = this.things.length;
    const now = Math.round(this.goal);
    const on = (((i - now) % n) + n) % n;
    this.goal = now + (d < 0 && on ? on - n : on);
    this.active = i;
    this.long = false;
    this.spark = 0.82;
    this.charge = 0;
    // Interrupt a turn cleanly, including a fast trip all the way round.
    if (Math.abs(this.shown - this.goal) > n / 2) this.shown += Math.round((this.goal - this.shown) / n) * n;
    if (on) this.news.push('turn');
    this.lit = this.since = null;
  }

  /** This one, as if it had always stood there. */
  stand(i) {
    this.active = this.goal = this.shown = i;
  }

  pulse() {
    this.spark = 1;
    this.charge = 1 - this.charge;
    this.news.push('turn');
  }

  light() {
    if (this.lit !== null || (this.since !== null && this.since < WAITS + COMES)) return;
    this.lit = this.since === null ? 0 : -1.1; // the second time there is a new bomb first
    this.since = null;
    this.news.push('fuse');
  }

  step(dt) {
    const left = this.goal - this.shown;
    this.spark = Math.max(0, this.spark - dt * 1.45);
    const most = Math.min(FLOWS + 0.5 * Math.abs(left), 0.48 + Math.abs(left) * 11) * dt;
    this.shown += Math.max(-most, Math.min(most, left));
    const moves = Math.abs(left) > 0.03;
    this.glow += ((moves ? 1 - DIMS : 1) - this.glow) * (1 - Math.exp(-dt * (moves ? 6 : 8)));
    if (this.lit !== null) {
      this.lit += dt;
      if (this.lit >= FUSE) {
        this.lit = null;
        this.since = 0;
        this.news.push('bang');
      }
    } else if (this.since !== null) this.since += dt;
  }

  settle() {
    this.shown = this.goal;
    this.glow = 1;
    this.spark = 0;
    if (this.since !== null) this.since = 99;
  }

  eye(lean) {
    const { slim } = this;
    return {
      at: [lean[0] * (slim ? 0.6 : 1), 0.55 + lean[1] * 0.5, 0],
      yaw: lean[0] * -0.12,
      pitch: -0.05 - lean[1] * 0.07,
      lens: 0.5,
      push: this.p.push,
      lift: this.p.lift + (this.drop || 0),
      glass: 11.2,
      unit: 0.133,
    };
  }

  draw(tube, { time = 0 }) {
    const n = this.things.length;
    if (!n) return;
    this.table(tube, n);
    const { since } = this;
    for (let i = 0; i < n; i++) {
      const a = ((i - this.shown) / n) * TURN;
      const back = (1 - Math.cos(a)) / 2;
      // Behind the centre, the projections would overlap the face of
      // the selected stamp. Leave only side views on the return trip.
      if (i !== this.active && back > 0.83) continue;
      const [x, y] = this.p.at;
      const spot = {
        at: [x + Math.sin(a) * RADIUS, FLOOR + 0.35 + y, MIDDLE - Math.cos(a) * RADIUS],
        way: turned(-a + (0.16 + 0.14 * back) * Math.sin(time * 0.6 + i)),
      };
      const { mark, words, motion } = this.things[i];
      if (words) {
        // Empty at the back of the table. No letters or fuse over
        // a different app, even on a two-place turntable.
        if (i === this.active) this.spell(tube, words, spot, time, back);
      } else {
        const f = flown(since, i, spot, true);
        if (f) {
          if (i === this.active) {
            f.at[1] += 0.075 + 0.055 * Math.sin(time * 2) + this.spark * 0.11;
            this.coil(tube, f, motion, time);
          }
          this.picture(tube, mark, f, back);
        }
      }
    }
    if (since !== null && since < FLIES + 0.4) this.burst(tube, since);
  }

  // Just beyond the stage, the very same extrusion catches the light
  // from the crew. Use the table's solid and its winding all over again.
  sun(tube, { at, r, turn }, time, act) {
    const stamp = this.things[this.active];
    if (!stamp?.mark) return false;
    const grow = (r * 2.32) / this.p.mark,
      spin = act?.who === 'botch' ? (act.t * TURN) / 1.9 : 0,
      kick = act?.who === 'fetch' ? Math.sin((Math.PI * act.t) / 4.2) : 0;
    const p = {
      at: [
        at[0] - (this.slim ? -0.12 : 0.5) * r,
        at[1] + r * ((this.slim ? 0.7 : -0.36) + 0.28 * kick + 0.04 * Math.cos(time)),
        at[2],
      ],
      way: turned(turn + spin + 0.17 * Math.sin(time * 0.88)),
      on: 0.91,
      edge: 3.7,
      grow,
    };
    this.coil(tube, p, stamp.motion, time);
    this.picture(tube, stamp.mark, p, 0);
    return true;
  }

  // Sparks on a rotating pickup coil. Each stamp sends the current
  // on a different path. The second circuit winds the other way.
  coil(tube, f, motion, t) {
    const see = seenBy(tube.eye, f),
      r = this.p.mark,
      reverse = this.charge ? 1 : -1;
    const force = this.spark * 0.12 + this.charge * 0.09;
    for (let i = 0; i < 16; i++) {
      const a = (TURN * i) / 16,
        k = (i * 0.314159 + t * 0.79) % 1;
      const end = (v) => {
        if (motion === 'attract') {
          const u = 1 - k - v * 0.14;
          return [
            (i % 2 ? 1 : -1) * (0.33 + u * (0.42 + force)) * r,
            r * (0.27 + (0.49 * ((i * 7) % 16)) / 16 + 0.057 * Math.sin(t * 3 + a)),
            -0.14,
          ];
        }
        if (motion === 'pour')
          return [
            r * (0.53 + force + 0.07 * Math.sin(t * 2 + a)) * (i % 2 ? 1 : -1),
            r * (1 - k - v * 0.12),
            0.12 * Math.cos(a),
          ];
        const p = a + reverse * (t * 1.36 + v * 0.13);
        return [
          r * (0.51 + force) * Math.cos(p),
          r * (0.46 + 0.22 * Math.cos(p) + 0.16 * Math.sin(p)),
          0.16 + r * 0.5 * Math.sin(p),
        ];
      };
      tube.wire(see(end(0)), see(end(1)), (2.0 + 1.6 * this.spark + 0.45 * this.charge) * (1 - 0.48 * k), {
        lit: true,
      });
    }
  }

  picture(tube, mark, f, back) {
    show(tube, mark, f, dressed(f.on * this.glow * (1 - back * 0.55), f.edge * this.glow));
    const see = seenBy(tube.eye, f);
    for (const l of mark.edges) {
      const at = l.map(see);
      at.reduce(
        (a, b) => (tube.wire(a, b, f.edge * this.glow * (1 - back * 0.7), { lit: true }), b),
        at.at(-1),
      );
    }
  }

  /** Rings on the floor that turn along. */
  table(tube, n) {
    const see = seenBy(tube.eye);
    const [x0] = this.p.at;
    const on = (r, a) => see([x0 + Math.sin(a) * r, FLOOR + this.p.at[1], MIDDLE - Math.cos(a) * r]);
    for (const [r, level] of [
      [0.5, 1.2],
      [2.1, 1.4],
      [4.4, 3],
      [4.7, 1.6],
    ])
      for (let k = 0, a = on(r, 0); k < 48; k++) {
        const b = on(r, ((k + 1) / 48) * TURN);
        tube.wire(a, b, level);
        a = b;
      }
    const ticks = Math.max(n * 6, 12);
    for (let k = 0; k < ticks; k++) {
      const a = (k / ticks) * TURN - (this.shown / n) * TURN;
      tube.wire(on(k % 6 ? 4.4 : 2.1, a), on(4.7, a), 1.8);
    }
  }

  /** The letters, and the bomb over the last of them. */
  spell(tube, [before, after], spot, time, back) {
    const { since, lit } = this;
    const word = since === null ? before : after;
    if (since !== null) before.letters.forEach((l, i) => this.letter(tube, l, spot, i, false, back));
    word.letters.forEach((l, i) => this.letter(tube, l, spot, i, true, back));
    if (since !== null) return;
    const r = this.slim ? 0.36 : 0.62;
    const comes = lit !== null && lit < 0 ? 1 - ease(clamp(1 + lit / 1.1)) : 0; // from above
    const side = before.wide / 2 - r * (this.slim ? 1.5 : 0.35);
    const at = spot.at.map((v, i) => v + side * spot.way[0][i] - 0.45 * spot.way[2][i]);
    at[1] += before.high + r * 1.12 + 0.05 * Math.sin(time * 1.4) + comes * 5;
    bomb(tube, {
      at,
      r,
      turn: Math.atan2(at[0] - tube.eye.at[0], at[2]) * 0.85,
      time,
      fuse: lit > 0 ? 1 - (lit / FUSE) * 0.92 : 1,
    });
  }

  letter(tube, { body, x }, spot, i, returns, back) {
    const own = { at: spot.at.map((v, k) => v + x * spot.way[0][k]), way: spot.way };
    const f = flown(this.since, i, own, returns);
    if (f) show(tube, body, f, dressed(f.on * this.glow * (1 - back * 0.55), f.edge * this.glow));
  }

  /** What is left of the bomb, and a hoop that grows until it goes over you. */
  burst(tube, since) {
    const [x, y] = this.p.at;
    const from = [x + 0.9, y + 0.6, MIDDLE - RADIUS - 0.4];
    for (const { from: d, size, spin, ear, late } of this.shards) {
      const k = clamp((since - late) / FLIES) ** 1.35;
      if (k <= 0 || k >= 1) continue;
      const at = from.map(
        (v, i) => mix(v + d[i] * 0.5, [ear[0], ear[1] + 0.55, -1][i], k) + d[i] * k * (1 - k) * 3,
      );
      const see = seenBy(tube.eye, { at, way: turned(k * spin, k * spin * 0.7) });
      const loop = [
        [-size, -size, 0],
        [size * 1.1, -size * 0.5, 0],
        [size * 0.1, size, 0],
      ].map(see);
      tube.face([loop], 0.3, { lit: true });
      loop.reduce((a, b) => (tube.wire(a, b, 1 + 1.6 * clamp(since / 1.2), { lit: true }), b), loop.at(-1));
    }
    const k = clamp(since / 1.5);
    if (k >= 1) return;
    const see = seenBy(tube.eye);
    const on = (a) => {
      const r = 0.6 + k * 2.6;
      return see([
        from[0] * (1 - k) + Math.cos(a) * r,
        from[1] * (1 - k) + 0.55 * k + Math.sin(a) * r,
        from[2] * (1 - k),
      ]);
    };
    for (let i = 0, a = on(0); i < 40; i++) {
      const b = on(((i + 1) / 40) * TURN);
      tube.wire(a, b, 1.5 * (1 - k * 0.4), { lit: true });
      a = b;
    }
  }
}

/** Where something is, so long after the bang: on its place, on its way past an ear, or on its way back. returns: or gone for good. on: the light in it; edge: how bright its rim is. */
function flown(since, i, { at, way }, returns) {
  if (since === null) return { at, way, on: 1, edge: 4.3 };
  const out = clamp((since - i * 0.06) / FLIES);
  const side = i % 2 ? 1 : -1;
  const ear = [side * (1.15 + 0.3 * (i % 3)), 0.55 + 0.4 * Math.sin(i * 2.1), -1.2];
  const own = since - WAITS - i * 0.1;
  if (own > 0 && returns) {
    const k = ease(clamp(own / COMES));
    const on = clamp((own - COMES * 0.75) / GLOWS);
    const from = [ear[0] * 1.3, 2.4, -2.5];
    return { at: at.map((v, n) => mix(from[n], v, k)), way, on, edge: 1 + 3.3 * on };
  }
  if (out >= 1) return null;
  const k = out ** 1.4;
  const turn = turned(side * k * 1.7, k * 1.1, side * k * 0.8);
  const spun = turn.map((v) => [0, 1, 2].map((n) => v[0] * way[0][n] + v[1] * way[1][n] + v[2] * way[2][n]));
  return {
    at: at.map((v, n) => mix(v, ear[n], k)),
    way: spun,
    on: clamp(1 - since / 0.7),
    edge: mix(4.3, 1, clamp(since / 0.45)) + 1.5 * clamp((since - 0.5) / 1.2),
  };
}

/** How it is painted with so much light in it. */
const dressed = (on, edge) => ({
  rim: edge,
  front: (lit) => 0.1 + (1.1 + lit * 3.4) * on,
  wall: (lit) => 0.12 + (0.5 + lit * 1.8) * on,
  lining: (lit) => (0.9 + lit * 1.9) * on,
  back: 2.7 * on,
  body: (lit) => 0.15 + (0.4 + lit * 2.6) * on,
});

/** An app's picture, cut out of something thick, standing on the table. shape: outlines round 0, 0 in a square of 1. */
function solid(shape, size) {
  const area = (l) => l.reduce((s, [x, y], i) => s + l.at(i - 1)[0] * y - x * l.at(i - 1)[1], 0);
  const within = ([x, y], l) =>
    l.reduce((c, [ax, ay], i) => {
      const [bx, by] = l.at(i - 1);
      return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !c : c;
    }, false);
  // solid on the left all along: the outside against the clock, a hole with it
  const loops = shape.map((l) => {
    const hole = shape.filter((o) => o !== l && within(l[0], o)).length % 2;
    const right = area(l) > 0 === !hole;
    return (right ? l : [...l].reverse()).map(([x, y]) => [x * size, (y + 0.5) * size]);
  });
  const body = block(loops, 0.32 * size);
  body.faces[0].kind = 'front';
  body.edges = loops.map((l) => l.map(([x, y]) => [x, y, -0.004]));
  return body;
}
