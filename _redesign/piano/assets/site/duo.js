/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the robot and the dog are doing. He keeps the pedals going, faster when the paper runs; the dog listens, howls along, falls asleep.
// Call him, or give him something to look for, and he jumps off the paper on to the keys (run.js).
import { clamp, mix, rng } from './kit/shape.js';
import { emblem, dog, penguin, robot } from './figures.js';
import { apps } from './apps.js';
import { spare } from './page.js';
import { speller } from './words.js';

const r = rng(11),
  HIGH = 34.4, // how tall the two of them are, in tracks
  WIDE = 96; // and how much room they need side by side
const ease = (x) => x * x * (3 - 2 * x);

export class Duo {
  constructor(w) {
    this.w = w;
    this.t = 0;
    this.left = { hello: 0, sip: 0, duck: 0, robot: 0, dog: 0, bark: 0, howl: 0, stand: 0 }; // seconds to go of each
    this.next = { sip: 5, blink: 2, blink2: 3, howl: 4 };
    this.robot = {
      pump: 0.6,
      wave: 0,
      swing: 0,
      duck: 0,
      sip: 0,
      steam: 0,
      glow: 0,
      blink: 0,
      happy: 0,
      look: [0, 0],
    };
    this.dog = {
      sit: 1,
      lie: 0,
      howl: 0,
      wag: 0,
      flop: 0,
      speak: 0,
      step: 0,
      blink: 0,
      happy: 0,
      look: [0, 0],
    };
    this.bird = { flap: 0, blink: 0, look: [0, 0], hop: 0 };
    this.away = 0; // 0 he is on the paper, 1 he has jumped off it
    this.out = false;
    this.quiet = 0; // how long nobody has done anything
    this.feed = { app: apps.app, was: null, t: 1, d: 1 };
  }
  listen() {
    this.feed.app = apps.app;
    const off = apps.onFrame(({ app, was, d }) => this.change(app, was, d));
    this.w.signal.addEventListener('abort', off, { once: true });
  }

  /* ---- what can happen to them ---- */
  hello() {
    this.left.hello = 1.7;
    this.left.robot = 2.4;
    this.left.sip = 0;
    this.quiet = 0;
    this.w.sound.play('hello');
  }
  bark() {
    this.left.bark = 0.34;
    this.left.stand = 1.2;
    this.quiet = 0;
    this.w.sound.play('bark');
  }
  pet() {
    if (this.left.dog < 0.5) this.w.sound.play('happy');
    this.left.dog = 1.8;
    this.quiet = 0;
  }
  call() {
    if (this.out) return;
    this.bark();
    if (this.w.calm) {
      this.pet();
      this.w.redraw();
      return;
    }
    this.out = true;
    this.w.run.start();
  }
  // still doing something that has to end
  get busy() {
    return Object.values(this.left).some((v) => v > 0);
  }
  // he is off the keys again
  back() {
    this.out = false;
    this.left.dog = 2.6;
    this.left.stand = 1;
    this.quiet = 0;
  }
  bang() {
    this.left.duck = 1.9;
    this.left.hello = this.left.sip = 0;
    this.quiet = 0;
    this.bird.hop = 1;
  }
  chorus() {
    // There may be no sound. Show the tune on the roll as well as the
    // keys, including when the reader only asks for a single impression.
    if (this.w.calm) {
      this.feed.answer = !this.feed.answer;
      this.w.redraw();
    } else {
      this.left.sip = 0;
      this.left.hello = this.left.robot = this.left.howl = 0.84;
      this.left.dog = this.left.stand = 1.2;
      this.quiet = 0;
    }
  }
  // another app: its picture comes up through the slots and pushes the last one out at the top
  change(app, was, d) {
    const { w, feed } = this;
    // Carry the command on the very next strip. A slow renderer can
    // miss several exchanges between pictures, so the reel follows
    // elapsed time here, independently of the simulated key weights.
    Object.assign(feed, {
      app,
      answer: false,
      was: feed.t < 0.45 ? feed.was : was,
      t: w.calm || w.card.soft || spare ? 1 : 0.1,
      d,
      stamp: true,
      start: performance.now(),
    });
    this.quiet = 0;
    w.bang.change(app, d);
    w.sound.play('feed');
    w.tiles.change(app);
    w.redraw();
  }

  /* ---- time ---- */
  advance(dt) {
    const { w, left, next, robot: b, dog: f, bird } = this,
      go = (o, k, v, rate) => (o[k] += (v - o[k]) * (w.calm ? 1 : Math.min(1, dt * rate)));
    this.t += dt;
    this.quiet = w.pace > 0.15 || w.m.on > 0.5 ? 0 : this.quiet + dt;
    for (const k in left) left[k] = Math.max(0, left[k] - dt);
    for (const k in next) next[k] -= dt;
    // the robot
    b.pump += dt * (1.5 + 6.5 * w.pace);
    b.steam = (b.steam + dt * 0.4) % 1;
    if (next.sip < 0) {
      next.sip = 8 + r() * 7;
      if (!left.duck && !left.hello && w.pace < 0.4) left.sip = 1.7;
    }
    go(b, 'wave', left.hello ? 1 : 0, 9);
    go(b, 'duck', left.duck ? 1 : 0, left.duck ? 22 : 5);
    go(b, 'sip', left.sip ? 1 : 0, 5);
    b.swing = Math.sin(this.t * 12) * b.wave;
    b.glow = w.keys.loud;
    b.happy = left.robot || b.sip > 0.8 ? 1 : 0;
    b.blink = b.duck > 0.5 ? 1 : this.#blink('blink');
    this.#look(b, 0);
    // the dog
    const asleep = this.quiet > 24;
    if (next.howl < 0) {
      next.howl = 5 + r() * 6;
      if (w.pace > 0.3 && !left.dog) left.howl = 1.9;
    }
    go(f, 'lie', asleep ? 1 : 0, 3);
    go(f, 'sit', left.stand || asleep || this.out ? 0 : 1, 7);
    go(f, 'howl', left.howl ? 1 : 0, 6);
    f.speak = left.bark ? 1 : f.howl > 0.4 ? 0.6 + 0.4 * Math.sin(this.t * 7) : 0;
    f.wag = asleep ? 0 : Math.sin(this.t * (left.dog ? 17 : 5)) * (left.dog ? 1 : 0.45);
    f.flop = 0.5 + 0.5 * Math.sin(this.t * 2.3) * (0.2 + w.pace) + f.howl * 0.5 - f.lie * 0.4;
    f.step += left.stand ? dt * 14 : 0;
    f.happy = left.dog ? 1 : 0;
    f.blink = asleep || f.howl > 0.5 ? 1 : this.#blink('blink2');
    this.#look(f, 1);
    this.away = clamp(this.away + (this.out ? dt * 2.4 : -dt * 2.8));
    // whoever came with the app
    bird.hop = Math.max(0, bird.hop - dt * 0.9);
    bird.flap = bird.hop ? Math.abs(Math.sin(this.t * 20)) : 0.12 + 0.1 * Math.sin(this.t * 2);
    bird.blink = f.blink;
    bird.look = b.look.map((v) => v * 0.5);
    const { feed } = this;
    if (feed.answer && w.calm) {
      b.wave = b.happy = 1;
      f.howl = f.happy = 1;
    }
    if (feed.t < 1) {
      const before = Math.floor(feed.t * 6);
      feed.t = Math.min(1, Math.max(feed.t + dt / 0.24, 0.1 + (performance.now() - feed.start) / 240));
      if (Math.floor(feed.t * 6) > before) feed.stamp = true;
      this.#ring();
    }
  }
  #blink(which) {
    const n = this.next;
    if (n[which] < -0.14) n[which] = 1.6 + r() * 3.6;
    return n[which] < 0 ? 1 : 0;
  }
  // towards the pointer; without one, at each other
  #look(who, i) {
    const { w } = this,
      at = this.at?.[i],
      { m, p, pos, OFF } = w;
    let want = i ? [-0.5, 0.1] : [0.6, 0];
    if (at && m.on > 0) {
      const x = p.PL + p.mar + at[0] * p.pit,
        y = p.yr + w.stage.top - OFF - pos + at[1] * p.pit;
      want = [clamp((m.x - x) / 260, -1, 1), clamp((m.y - y) / 200, -1, 1)];
    }
    const k = i ? [0.9, 0.7] : [1.9, 1.1];
    who.look = who.look.map((v, j) => mix(v, want[j] * k[j], 0.16));
  }
  // while the pictures change, every slot that lights up at the top or the foot sounds its own note
  #ring() {
    const { w } = this,
      { stage, keys, punch, pos, OFF } = w;
    if (this.t - (this.rang ?? 0) < 0.085) return;
    this.rang = this.t;
    const [a, b] = this.middle ?? [0, 88];
    const row = [...stage.lit(0.03), ...stage.lit(0.96)].filter((t) => t > a && t < b);
    for (const t of row.filter((_, i) => i % 5 === 0).slice(0, 4))
      keys.tap(punch.tuned(30 + Math.round(((t - a) / (b - a)) * 60), pos + OFF), 0.24);
  }

  /* ---- the picture ---- */
  // where they stand on a strip 88 tracks wide and `high` tracks tall
  #places(high) {
    const floor = high - 0.5;
    let at;
    if (high > HIGH * 1.25) {
      // a tall picture, on a phone: they fill it, and whoever is with them stands under the dog's chin
      const k = Math.min((high - 0.8) / HIGH, 88 / 73);
      at = { k, mid: 18.4 * k, robot: 17.4 * k, middle: 38 * k, dog: 88 - 18.6 * k };
    } else {
      const k = Math.min((high - 0.8) / HIGH, 88 / WIDE),
        gap = (88 - WIDE * k) / 4;
      at = {
        k,
        mid: 25.4 * k,
        robot: gap + 17.3 * k,
        middle: gap * 2 + 43 * k,
        dog: 88 - gap - 18.2 * k,
      };
    }
    this.middle = [at.middle - at.mid / 2, at.middle + at.mid / 2];
    this.at = [
      [at.robot, floor - 20 * at.k],
      [at.dog - 10 * at.k, floor - 24 * at.k],
    ];
    return { ...at, floor };
  }
  paint(x, high) {
    const at = this.#places(high),
      put = (cx, dy, f, size = at.k) => {
        x.save();
        x.translate(cx, at.floor + dy);
        x.scale(size, size);
        f();
        x.restore();
      };
    this.#apps(high, at, put);
    put(at.robot, 0, () => robot(x, this.robot));
    if (this.away < 1) {
      // a crouch, a hop, and down out of the picture
      const a = this.away,
        up =
          a < 0.25
            ? a * 6
            : 1.5 -
              Math.sin(clamp((a - 0.25) / 0.4) * Math.PI) * 9 +
              ease(clamp((a - 0.5) / 0.5)) * high * 1.4;
      put(at.dog - a * 6, up, () => dog(x, this.dog));
    }
  }
  #apps(high, at, put) {
    const { feed, w } = this,
      go = ease(feed.t),
      far = (high + 3) * feed.d,
      show = (app, dy) => {
        if (!app) return;
        const hop = this.bird.hop ? Math.abs(Math.sin(this.bird.hop * 9)) * 5 : 0;
        if (app === speller && app?.guest === 'fizz')
          put(at.middle, dy - hop * at.k, () => penguin(w.stage.x, this.bird), at.mid / 17.6);
        else
          put(
            at.middle,
            dy,
            () => emblem(w.stage.x, app, 17.6, w.calm ? 0 : this.t, feed.answer),
            at.mid / 17.6,
          );
      };
    if (feed.t < 1) show(feed.was, -far * go);
    show(feed.app, far * (1 - go));
  }
}
