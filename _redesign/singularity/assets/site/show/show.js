/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that flies round the hole, and what happens to it: the studio's stop, and where Botch and Fetch turn up elsewhere.
import { Botch, LETS_GO } from '../crew/botch.js';
import { Fetch } from '../crew/fetch.js';
import { KIND, THINGS } from '../glsl/things.js';
import { clamp, smooth } from '../kit/shape.js';
import { paths } from '../space/light.js';
import { orbit, place, seen, sized } from '../space/sight.js';
import { add, dot, mul, unit } from '../space/vec.js';
import { Bomb } from './bomb.js';
import { Gasmark } from './gasmark.js';
import { allGone, lettersAt, row, slotsFrom, TAKEN } from './tiles.js';

const LEAVES = 2.4; // Fetch goes for the late letters so long after the bomb was let go
const AGAIN = Math.max(34, allGone + 6); // and then there is another bomb
const PASS = 17; // on the first stop he flies past behind the hole once in so many seconds
const at = (u, stop, wide = 0.45) => clamp(1 - Math.abs(u - stop) / wide);

export class Show {
  bomb = new Bomb();
  botch = new Botch();
  fetch = new Fetch();
  t = 0;
  #time = 0; // of the letters, since the bomb was let go
  #featured = true;
  #arrived = false; // restore the first row as soon as the word game returns
  #ringSaid = -99;
  #here = {}; // where the two are now, for whoever points at them
  /* say: makes a noise. still: nothing moves, so the bomb hangs half way and everybody is back */
  constructor(card, say, still) {
    this.marks = new Gasmark(card);
    this.say = say;
    this.still = still;
  }

  /* where things belong on the screen at the studio's stop. low: how far up its words reach */
  layout(stand, low, height) {
    const C = stand.at(1);
    const L = paths(C.r, C.hover);
    const { asp, tall } = stand;
    const put = (sx, sy, r = 14) => place(C, L, sx, sy, r);
    const k = clamp(asp / 1.6, 0.68, 1.1);
    const hx = stand.stops[1][3] * asp;
    const hy = stand.stops[1][4];
    // In short landscapes the sound control and persistent links share
    // the lower edge. Keep the whole word and Fetch above that strip.
    const rail = Math.min(0.8, 154 / height) - 1;
    const spots = tall
      ? {
          botch: [-asp + 0.15, Math.min(hy + 0.3, 0.6), 0.23],
          fetch: [asp - 0.14, low + 0.27, 0.15],
          bomb: [-0.13, hy + 0.27],
          wide: 0.09,
          y: low + 0.1,
          x: [0.075 - asp, asp - 0.075],
          mark: 0.195,
        }
      : {
          botch: [hx - 1.13 * k, 0.46, 0.37 * k],
          fetch: [asp - 0.1 - 0.24 * k, Math.max(-0.64, rail + 0.05), 0.25 * k],
          bomb: [hx - 0.8 * k, 0.52],
          wide: 0.14 * k,
          y: Math.max(-0.685, rail),
          x: [hx - 0.98 * k, asp - 0.24 - 0.48 * k],
          mark: 0.355,
        };
    const gap = Math.min(tall ? 0.15 : 0.2 * k, (spots.x[1] - spots.x[0]) / Math.max(1, row.length - 1));
    const middle = tall ? 0 : (spots.x[0] + spots.x[1]) / 2;
    const reach = (gap * (row.length - 1)) / 2;
    this.scene = {
      C,
      L,
      spots,
      tall,
      half: gap * 0.47,
      slots: slotsFrom(put, middle - reach, middle + reach, spots.y),
      botch: put(spots.botch[0], spots.botch[1], 15),
      fetch: put(spots.fetch[0], spots.fetch[1], 13),
      swing: tall ? -1.2 : -1,
    };
    const first = stand.at(0);
    const end = stand.at(6);
    const beyond = paths(end.r, end.hover);
    this.first = first;
    const [a, b] = tall
      ? [
          [-0.3, 0.15, 0.2],
          [0.31, 0.08, 0.17],
        ]
      : [
          [hx - 0.94 * k, 0.05, 0.27 * k],
          [hx - 0.62 * k, -0.5, 0.2 * k],
        ];
    this.end = {
      C: end,
      botch: [place(end, beyond, a[0], a[1], 20), a[2]],
      fetch: [place(end, beyond, b[0], b[1], 18), b[2]],
    };
  }

  /* ---- what can be asked of it ---- */
  drop(sx, sy) {
    this.#arrived = false;
    const { C, L, spots } = this.scene;
    this.bomb.drop(C, L, sx ?? spots.bomb[0], sy ?? spots.bomb[1], spots.wide);
    this.#time = this.still ? 12 : 0;
    if (this.still) for (let i = 0; i < 40; i++) this.bomb.move(0.1);
    this.say('drop');
  }
  /* another app of the studio's: the featured one takes its bomb and its letters along */
  app(app, featured) {
    const atOnce = this.still;
    if (featured === this.#featured && !this.marks.on && featured) return;
    this.marks.show(featured ? null : app, atOnce);
    this.#featured = featured;
    if (!atOnce) this.say(featured ? 'back' : 'mark');
    if (featured) {
      this.drop();
      this.#arrived = true;
    } else {
      this.#time = Math.max(this.#time, TAKEN);
      this.bomb.on = false;
    }
  }
  /* who is there on the screen: 'botch', 'fetch' or '' */
  who(sx, sy) {
    for (const [name, [x, y, half]] of Object.entries(this.#here))
      if (Math.abs(sx - x) < half * 0.62 && Math.abs(sy - y) < half * 0.85) return name;
    return '';
  }
  greet(name) {
    if (name === 'botch') this.botch.greet();
    else {
      this.fetch.speak();
      this.fetch.go();
    }
    this.say(name === 'botch' ? 'hello' : 'bark');
  }
  /* true for a few seconds after he was a ring, so that whoever wonders has time to read why */
  get #ring() {
    return this.t - this.#ringSaid < 7;
  }
  get note() {
    return this.#featured ? (this.#ring ? 'ring' : 'clock') : 'mark';
  }

  /* ---- time ---- */
  move(dt, u) {
    const { bomb, fetch, botch } = this;
    this.t += dt;
    const here = u > 0.7 && u < 1.6;
    if (this.#featured && here && (!bomb.on || bomb.t > AGAIN)) this.drop();
    if (u < 0.4) bomb.on = false;
    const was = this.#time;
    this.#time += dt * (this.#featured ? 1 : 5);
    if (this.#featured && bomb.on && was < LEAVES && this.#time >= LEAVES) {
      fetch.go();
      if (here) this.say('off');
    }
    const tick = Math.floor(bomb.clock);
    bomb.move(this.#featured ? dt : dt * 5);
    if (here && bomb.on && tick !== Math.floor(bomb.clock)) this.say('tick', bomb.clock / 10);
    if (was < TAKEN && this.#time >= TAKEN && here && row.length) this.say('taken');
    if (!this.#featured && bomb.r < 2.02) bomb.on = false;
    const since = this.#featured && bomb.on ? bomb.t : null;
    if (since !== null && since > LETS_GO && since - dt <= LETS_GO && here) this.say('let go');
    botch.move(dt, since);
    fetch.move(dt, u < 0.6 || (since !== null && since > TAKEN && since < allGone));
    if (here && fetch.ring) {
      if (!this.#ring) this.say('ring');
      this.#ringSaid = this.t;
    }
    this.marks.move(dt);
  }

  /* everything to be seen from C, where u is the place on the page; the nearest first. ink(half, figure) draws one of the two */
  list(C, L, u, ink) {
    const out = [];
    this.#here = {};
    this.line = null;
    const body = (name, X, half, figure) => {
      out.push({ X, size: half, is: [KIND.crew, name === 'botch' ? 0 : 1, 1, 1], how: [0, 0, 1, 0] });
      ink(name === 'botch' ? 0 : 1, figure(this.#key(C, X)));
      const s = seen(C, L, X);
      if (s) this.#here[name] = [...s, (half * C.foc) / Math.hypot(...add(X, mul(C.E, C.r), -1))];
    };
    const studio = at(u, 1);
    const { bomb } = this;
    if (studio > 0) this.#studio(C, L, studio, body, out);
    // later on, only what is left of it at the edge can still be seen
    if (bomb.on && (u < 1.7 || (bomb.r < 2.4 && u < 3.4)))
      out.push(bomb.thing(1 - 0.6 * smooth(1.2, 1.9, u)));
    if (u < 0.6) this.#passing(body, at(u, 0, 0.6));
    const end = at(u, 6, 0.4);
    if (end > 0) {
      const turns = this.t / 10;
      body('botch', this.end.botch[0], sized(this.end.C, ...this.end.botch) * end, (key) =>
        this.botch.figure(turns, key),
      );
      body('fetch', this.end.fetch[0], sized(this.end.C, ...this.end.fetch) * end, (key) =>
        this.fetch.figure(key),
      );
    }
    const far = (thing) => Math.hypot(...add(thing.X, mul(C.E, C.r), -1));
    return out.sort((a, b) => far(a) - far(b)).slice(0, THINGS);
  }
  /* the way to the light, seen from in front: right, up, towards you. A little of it always comes from your side */
  #key(C, X) {
    const d = unit(mul(X, -1));
    return [dot(d, C.R), dot(d, C.U), 0.45 - 0.4 * dot(d, C.F)];
  }
  #studio(C, L, much, body, out) {
    const S = this.scene;
    const { bomb, botch, fetch } = this;
    const since = this.#featured && bomb.on ? bomb.t : null;
    const tight = botch.tight(since) * (botch.holds(since) ? 1 : 0);
    const float = [Math.sin(this.t * 0.5) * 0.12, Math.sin(this.t * 0.37) * 0.16];
    let X = add(add(S.botch, S.C.R1, float[0]), S.C.U1, float[1]);
    X = mul(X, 1 - 0.09 * tight);
    const size = sized(S.C, S.botch, S.spots.botch[2]) * much;
    body('botch', X, size, (key) => botch.figure((bomb.on ? bomb.outside : this.t) / 10, key));
    if (botch.holds(since) && much > 0.4) {
      const [x, y] = botch.glove;
      const hand = add(add(X, C.R, x * size), C.U, y * size);
      this.line = {
        points: bomb.rope(C, L, hand, tight, S.tall ? 0.0028 : 0.0034),
        light: smooth(0.4, 0.9, much),
      };
    }
    const trip = fetch.away ? fetch.way(S.C, S.fetch, fetch.gone, S.swing) : { X: S.fetch };
    const pulled =
      this.#featured && since > TAKEN
        ? smooth(TAKEN, TAKEN + 2, since) * smooth(allGone, allGone - 1.5, since)
        : 0;
    const bob = add(trip.X, S.C.U1, 0.1 * Math.sin(this.t * 0.8) + 0.5 * fetch.pose.hop);
    const big = sized(S.C, S.fetch, S.spots.fetch[2]) * much * (1 + fetch.behind);
    body('fetch', mul(bob, 1 - 0.12 * pulled), big, (key) => fetch.figure(key));
    if (this.#featured) {
      const letters = lettersAt({
        C: S.C,
        t: this.#time,
        first: this.#arrived || bomb.count < 2,
        slots: S.slots,
        trip: (ago) => fetch.way(S.C, S.fetch, this.#time - LEAVES - ago, S.swing),
        half: S.half * much,
        clock: this.t,
      });
      out.push(...letters);
    }
    if (this.marks.on) out.push(...this.marks.things(S.C, S.spots.mark * much, !S.tall));
  }
  /* on the first stop he flies past behind the hole, slowly where he is a ring */
  #passing(body, much) {
    const s = (this.t % PASS) - 3;
    if (s < 0 || s > 9 || much <= 0) return;
    const k = s / 4.5 - 1;
    const turn = Math.PI + 1.15 * (0.12 * k + 0.88 * k ** 3);
    const X = orbit(this.first, { r: 32, turn, way: 0.35 });
    body('fetch', X, 3.8 * much * smooth(1, 0.8, Math.abs(k)), (key) => this.fetch.figure(key));
  }
  /* as the shader wants it */
  #pack = {
    uWhere: new Float32Array(THINGS * 4),
    uHow: new Float32Array(THINGS * 4),
    uIs: new Float32Array(THINGS * 4),
  };
  tell(C, L, u, ink) {
    const list = this.list(C, L, u, ink);
    const { uWhere, uHow, uIs } = this.#pack;
    list.forEach((thing, i) => {
      uWhere.set(thing.X, 4 * i);
      uWhere[4 * i + 3] = thing.size;
      uHow.set(thing.how, 4 * i);
      uIs.set(thing.is, 4 * i);
    });
    return {
      uCount: list.length,
      uWhere,
      uHow,
      uIs,
      uRopes: this.line?.light ?? 0,
      ...(this.line && { uRope: this.line.points }),
    };
  }
}
