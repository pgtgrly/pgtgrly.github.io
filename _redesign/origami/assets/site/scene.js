/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sheet and everything around it at any moment: which model it is on its way to, how it lies, and what it throws on the page.
import { $$, RAD, calm, clamp, ease, mix, pinned, quiet, ss } from './page.js';
import { NONE, about, both, matrix, turned } from './turn.js';
import { CORNER, Mesh, NUMBERS, folded, sheet } from './paper.js';
import { sideUp } from './stops.js';
import { LIFT, LOWER, Way } from './way.js';
import { Wear } from './wear.js';
import { lin } from './light.js';
import { BACK, FRONT, IVORY } from './inks.js';
import { Scraps } from './bang.js';
import { Frog } from './frog.js';
import { Moves } from './moves.js';
import { Show } from './show.js';
import { Duo, HELD } from './duo.js';
import { Hand } from './hand.js';
import { Printer } from './printing.js';

const EYE = 1 / Math.tan(11 * RAD), // the camera, in half window heights above the page
  CURLS = { first: [0.55, 0.12, 0.05, 0.95], last: [0.1, 0.22, 0.12, 0.06] }, // how far the four corners stand up
  INK = { front: lin(FRONT), back: lin(BACK), ivory: lin(IVORY) };

export class Scene {
  // models: fills up while the worker folds
  constructor({ light, stops, sound, models, fresh, wake }) {
    Object.assign(this, { light, stops, sound, models, fresh, wake, eye: EYE });
    this.mesh = new Mesh(60000);
    this.scraps = new Scraps(light);
    this.printer = new Printer(light, stops, models, fresh);
    this.duo = new Duo({ sound, light });
    this.show = new Show({ sound, fresh, burst: () => this.#burst() });
    this.frog = new Frog({ sound, landed: () => (this.wave = [this.at[0], this.at[1], 0.001]) });
    this.moves = new Moves({ sound, frog: this.frog, show: this.show, duo: this.duo });
    this.hand = new Hand({ scene: this, sound, tapped: (what, long) => this.#tapped(what, long) });
    this.studio = stops.index('studio');
    this.shop = stops.index('apps');
    this.way = new Way(this);
    this.wear = new Wear(this);
    this.pages = stops.pages.map(lin);
    const small = this.duo.colours;
    this.inks = {
      ...INK,
      fronts: small.flatMap((e) => lin(e.front)),
      backs: small.flatMap((e) => lin(e.back)),
    };
    Object.assign(this, {
      u: 0,
      time: 0,
      over: 0,
      overTo: 0,
      shake: 0,
      wave: [0, 0, 0],
      lean: [0, 0],
      at: [0, 0, 0],
    });
    this.curls = [...CURLS.first];
    this.step = '';
    this.#wire();
  }
  #wire() {
    const { moves, frog, hand, show, duo } = this;
    this.acts = {
      flap: () => moves.flap(),
      ears: () => moves.ears(),
      blow: () => moves.blow(),
      jump: () => frog.jump(0.45 + Math.random() * 0.5, { free: true }),
      pull: () => duo.pull(),
      bang: () => show.bang(),
      open: () => (calm ? hand.clear() : hand.open()),
      over: () => {
        this.overTo = this.overTo ? 0 : 1;
        this.sound.play('crease', { gain: 0.5 });
      },
    };
    for (const b of $$('[data-act]')) b.addEventListener('click', () => this.act(b.dataset.act));
  }
  act(name) {
    if (calm && !['bang', 'over', 'open'].includes(name)) return;
    this.acts[name]();
    if (calm) this.fresh();
    this.wake();
  }
  #tapped(what, long) {
    const does = { job: 'flap', talks: 'ears', writing: 'blow', apps: 'bang' }[this.stops.names[this.near]];
    if (this.stops.names[this.near] === 'frog') this.frog.jump(clamp(long * 0.9, 0.15, 1), { free: true });
    else if (this.near === this.studio) what === 'dog' ? this.duo.pull() : this.duo.greet();
    else if (does) this.act(does);
  }
  #burst() {
    this.scraps.burst(this.at, this.stops.tall ? 26 : 44);
    this.wave = [this.at[0], this.at[1], 0.001];
    this.shake = 1;
    this.sound.play('bang');
  }

  /* ---- where the visitor is ---- */
  size(w, h) {
    Object.assign(this, { w, h, aspect: w / h });
    this.stops.measure(w, h);
    this.printer.size(this.stops.tall || this.light.small ? 1024 : 2048);
  }
  get near() {
    return Math.round(this.u);
  }
  // 1 when the page stands still at a stop, 0 on the way
  get rest() {
    return 1 - clamp(Math.abs(this.u - this.near) / 0.12);
  }
  // is the sheet lying there for the visitor to fold?
  get loose() {
    return (
      !this.now.name &&
      [0, this.stops.last].includes(this.near) &&
      Math.abs(this.u - this.near) < 0.02 &&
      this.over < 0.1
    );
  }
  // the model at a stop, if there is one
  model(i) {
    return i === this.shop ? this.show.model : this.stops.model(i);
  }

  // each side is changed only while it is face down
  #print({ i, f, hero, flat0, mid }) {
    const up = (n) => (sideUp(this.model(n)) > 0 ? 'front' : 'back'),
      seen = up(i),
      put = (side, n) => {
        const about = n === this.shop ? this.show.print(side) : null;
        this.printer.put(side, about?.model ?? this.model(n) ?? this.stops.names[n], about);
        if (side === 'back') this.eyed = n === this.studio;
      };
    if (hero) {
      put('front', f > 0.3 ? 1 : 0);
      put('back', f > 0.1 ? 1 : 0);
    } else
      for (const side of ['front', 'back'])
        put(side, f >= (side === seen ? mid + 0.012 : flat0 + 0.004) ? i + 1 : i);
  }

  /* ---- time ---- */
  tick(d) {
    this.time += d;
    const want = this.stops.pinned ?? this.stops.where();
    if (quiet) this.u = want;
    else {
      const most = d * 1.9;
      this.u += clamp((want - this.u) * ease(7.5, d), -most, most);
      if (Math.abs(want - this.u) < 1e-4) this.u = want;
    }
    const { near, rest, stops, show, duo, hand } = this;
    if (near !== this.stop) this.sound.mood((this.stop = near));
    const close = (n) => (n < 0 ? 0 : clamp(1 - Math.abs(this.u - n) / 0.5));
    show.tick(d, close(this.shop) > 0.76 ? 1 : 0, this.shop >= 0 && Math.abs(this.u - this.shop) > 1);
    duo.tick(d, close(this.studio), this.#towards());
    this.now = this.way.at(this.u);
    this.#print(this.now);
    const { now } = this,
      frogs = stops.names[near] === 'frog';
    this.frog.tick(d, this.time, {
      here: frogs,
      settled: rest > 0.9,
      place: stops.places[near],
      aspect: this.aspect,
      tall: stops.tall,
    });
    this.moves.tick(d, now.m ? now.name : null, rest > 0.9);
    hand.tick(d, this.loose || !!hand.live);
    this.#lean(d);
    this.#ripple(d);
    this.scraps.tick(d);
    this.shake *= Math.exp(-d * 5);
    const step = now.m ? now.name + Math.floor(now.p * now.m.steps * 0.9999) : '';
    if (step !== this.step && step && this.step) this.sound.play('crease');
    this.step = step;
  }
  #towards() {
    const { point } = this.hand,
      p = this.stops.places[this.studio];
    return point && p && !quiet ? [point.x - p.x, point.y - p.y] : null;
  }
  // everything leans a little towards the pointer, and the loose corners stand up for it
  #lean(d) {
    const { hand, now, near, stops } = this,
      p = quiet ? null : hand.point,
      to = p
        ? [-0.2 * clamp(p.y - now.at[1], -1, 1), 0.26 * clamp((p.x - now.at[0]) / this.aspect, -1, 1)]
        : [0, 0],
      k = ease(6, d);
    this.lean = this.lean.map((v, i) => v + (to[i] - v) * k * 0.5);
    const idle = near === stops.last ? CURLS.last : CURLS.first;
    this.curls = this.curls.map((v, c) => {
      const up =
        c === hand.hover ? Math.max(idle[c], 0.85) : idle[c] * (1 + 0.1 * Math.sin(this.time * 0.9 + c * 2));
      return v + ((hand.model ? 0 : up) - v) * k;
    });
    if (near !== stops.last) this.overTo = 0;
    this.over = calm ? this.overTo : this.over + (this.overTo - this.over) * ease(4, d);
  }
  // the boat makes rings, and so does whatever lands
  #ripple(d) {
    const { now, wave } = this;
    if (this.stops.names[this.near] === 'writing' && this.rest > 0.5 && !wave[2] && !quiet)
      this.wave = [
        now.at[0] + this.moves.pose('boat', 1, this.aspect).off[0],
        now.at[1] - now.s * 0.2,
        0.001,
      ];
    if (!this.wave[2]) return;
    this.wave[2] += d * (this.rest > 0.5 ? 1.1 : 5); // they are soon gone when the page moves on
    if (this.wave[2] > 3.2) this.wave = [0, 0, 0];
  }

  /* ---- the picture ---- */
  #build() {
    const { now, hand, mesh, stops } = this,
      { m, s: size } = now,
      act = this.moves.pose(now.name, this.rest, this.aspect),
      lean = both(
        about(1, 0, 0, this.lean[0] * (m ? 1 : 0.35)),
        about(0, 1, 0, this.lean[1] * (m ? 1 : 0.35)),
      );
    let q = now.Q,
      c = [0, 0, 0];
    if (m) {
      const r = now.p * m.steps * 0.99999,
        k = Math.floor(r),
        t = k < m.steps - 1 ? ss(0.04, 0.96, r - k) : r - k;
      folded(mesh, m, k, t, act.amp);
      c = m.mid[k].map((v, i) => mix(v, m.mid[k + 1][i], t));
    } else {
      q = now.paper;
      if (hand.model) folded(mesh, hand.model, hand.k, hand.t, {});
      else this.#loose(now);
    }
    const last = this.near === stops.last && !m,
      over = last ? about(0, 1, 0, Math.PI * this.over) : NONE,
      full = both(hand.turn, both(lean, both(over, both(act.turn, q)))),
      away = 1 - Math.abs(turned(both(hand.turn, over), [0, 0, 1])[2]),
      part = act.parts ? size : 1, // Botch's moves are measured in sheets
      s = size * (m ? mix(1, act.grow, now.p) : act.grow),
      at = now.at.map((v, i) => v + act.off[i] * part);
    if (!m && !act.parts) at[2] += away * size * 0.95 + (hand.model ? 0.02 : 0);
    at[2] = Math.max(0.03, at[2]);
    this.at = at;
    this.world = { q: full, at, s, M: matrix(full, s, at, c) };
    this.light.shape(this.light.mesh, mesh.data, mesh.n);
    this.scraps.draw(this.#fuse(full, at, s, c));
    this.#pair();
  }
  // the sheet by itself: it bends, and its corners curl
  #loose({ i, f, end, flying, flutter, which, name }) {
    const held = which === this.studio && name ? this.duo.undone : 0,
      still = held || (i === 0 ? 1 - clamp(f / 0.22) : end ? clamp((f - 0.86) / 0.14) : 0),
      flap = Math.max(flying, held * 0.45),
      curls = held
        ? this.curls.map((_, c) => (c === HELD ? 1.1 : 0.25) * ss(0.9, 1, held))
        : this.curls.map((v) => v * still);
    sheet(
      this.mesh,
      {
        a: flap * 0.2 * Math.sin((held ? this.time * 6 : f * 30) + 1 + flutter * 5),
        x: 0.8,
        y: 0.6,
        w: 0.012 * (still + flap * 2),
      },
      curls,
      this.time,
    );
  }
  // the spark at the end of the bomb's fuse
  #fuse(q, at, s, c) {
    const { now, time } = this;
    if (now.name !== 'bomb' || now.p < 0.985 || this.show.job?.t > 0.45) return [];
    const p = turned(
      q,
      now.m.tip.map((v, i) => (v - c[i]) * s),
    ).map((v, i) => v + at[i]);
    return [
      {
        p: [p[0], p[1], p[2] + 0.02],
        n: q,
        a: quiet ? 0.35 : time * 5,
        s: s * (0.105 + (quiet ? 0 : 0.012 * Math.sin(time * 31))),
        hot: false,
      },
      { p: [p[0], p[1], p[2] + 0.014], n: q, a: quiet ? 0.9 : -time * 7, s: s * 0.07, hot: true },
    ];
  }
  // Botch's small sheets, and all of Fetch's
  #pair() {
    const { duo, now, world, studio, stops } = this,
      there = studio < 0 ? 0 : 1 - clamp(Math.abs(this.u - studio) / 0.55),
      place = stops.places[studio];
    if (there > 0)
      duo.build(
        { at: [place.x, place.y, LIFT * (stops.tall ? LOWER : 1) * place.z], s: place.s },
        this.#corner(now, world),
        there,
        stops.tall,
      );
    else duo.mesh.n = 0;
    this.light.shape(this.light.cast, duo.mesh.data, duo.mesh.n);
  }
  // where the corner is that Fetch pulls, once it has come out from behind
  #corner(now, { M }) {
    const out = this.duo.undone;
    if (out < 0.02 || now.which !== this.studio) return null;
    const on = (p) => [0, 1, 2].map((i) => M[i] * p[0] + M[i + 4] * p[1] + M[i + 8] * p[2] + M[i + 12]),
      flat = CORNER[HELD],
      { data, n } = this.mesh;
    let best = 1e9,
      at = null;
    for (let i = 0; i < n * NUMBERS; i += NUMBERS) {
      const far = Math.abs(data[i + 6] - flat[0]) + Math.abs(data[i + 7] - flat[1]);
      if (far < best) {
        best = far;
        at = [data[i], data[i + 1], data[i + 2]];
      }
    }
    return { at: on(at), out: ss(0.25, 0.7, out) };
  }
  // add: one more of many pictures that are laid over each other, for a still one
  draw(add = false) {
    if (!this.w || !this.now) return;
    this.#build();
    this.wear.tick(this.u, this.now, this.hand.memory);
    const { now, stops, light, world, shake, time, duo } = this,
      line = stops.acts[now.i + 1]?.getBoundingClientRect().top ?? this.h,
      dots = light.canvas.height / this.h,
      pair = duo.mesh.n > 0,
      z = world.at[2],
      ball = pair
        ? { at: [now.at[0] + (stops.tall ? 0.1 : 0.2), now.at[1] - 0.2, 0.3], R: stops.tall ? 0.95 : 1.55 }
        : { at: world.at, R: world.s * 1.32 },
      r = pair ? ball.R + 0.5 : world.s * 1.75 + z * 1.5;
    light.draw({
      ...this.inks,
      V: this.#camera(
        shake > 0.01 ? [Math.sin(time * 90) * shake * 0.02, Math.cos(time * 77) * shake * 0.02] : [0, 0],
      ),
      eye: [0, 0, EYE],
      M: world.M,
      ...ball,
      faces: duo.faces(this.eyed),
      pageA: this.pages[now.i],
      pageB: this.pages[now.i + 1],
      edge: pinned ? (now.f < 0.001 ? 1e5 : 0) : line * dots,
      wave: this.wave,
      glow: 0.4,
      box: [ball.at[0] + z * 0.42, ball.at[1] - z * 0.46, r, r],
      add,
    });
  }
  #camera([x, y]) {
    const n = EYE - 3.2,
      f = EYE + 0.2,
      k = -(f + n) / (f - n);
    return new Float32Array([
      EYE / this.aspect,
      0,
      0,
      0,
      0,
      EYE,
      0,
      0,
      0,
      0,
      k,
      -1,
      x,
      y,
      -k * EYE - (2 * f * n) / (f - n),
      EYE,
    ]);
  }

  /* ---- the visitor's hand ---- */
  // what is under a pointer: the 'sheet', the 'robot' or the 'dog'
  touched(r) {
    const { duo, mesh, world } = this,
      dog = duo.mesh.n ? this.#hit(duo.mesh, null, r) : 0;
    if (dog && duo.isDog(dog)) return 'dog';
    if (this.#hit(mesh, world.M, r)) return duo.mesh.n ? 'robot' : 'sheet';
    return dog ? 'robot' : null;
  }
  // the kind of the last triangle of paper that lies there, or 0
  #hit({ data, n }, M, r) {
    let found = 0;
    const flat = (o) => {
      const [x, y, z] = [data[o], data[o + 1], data[o + 2]],
        p = M ? [0, 1, 2].map((i) => M[i] * x + M[i + 4] * y + M[i + 8] * z + M[i + 12]) : [x, y, z],
        k = EYE / (EYE - p[2]);
      return [p[0] * k, p[1] * k];
    };
    for (let i = 0; i < n * NUMBERS; i += NUMBERS * 3) {
      const kind = data[i + 8];
      if (kind % 10) continue; // an edge
      const P = [flat(i), flat(i + NUMBERS), flat(i + NUMBERS * 2)],
        s = (a, b) => (b[0] - a[0]) * (r.y - a[1]) - (b[1] - a[1]) * (r.x - a[0]),
        D = [s(P[0], P[1]), s(P[1], P[2]), s(P[2], P[0])];
      if (D.every((v) => v >= 0) || D.every((v) => v <= 0)) found = kind || 1;
      if (found === 1) return 1;
    }
    return found;
  }
  pressed() {
    if (this.stops.names[this.near] === 'frog' && this.rest > 0.5) this.frog.hold();
  }
  released(tap) {
    const long = this.frog.release();
    return tap ? long : 0;
  }
}
