/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The whole table: what is on it, one step of time, and one picture of it. Nothing on the page flickers: the light stays the same, and a
// disc is simply seen anew only when its strobe flashes.
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { mesh } from './kit/geo.js';
import { clamp, mix, smooth, TAU } from './kit/shape.js';
import { Sound } from './sound/sound.js';
import { DISCS } from './discs/index.js';
import { $, calm, canvas, phone, pin, query, root, still } from './page.js';
import { Change } from './change.js';
import { Deck } from './deck.js';
import { Disc } from './disc.js';
import { Edge } from './edge.js';
import { Eye } from './eye.js';
import { Hand } from './hand.js';
import { Pace, software } from './pace.js';
import { plaster } from './plaster.js';
import { Room } from './room.js';
import { sculptor } from './sculptor.js';
import { Stops } from './stops.js';
import { post, table } from './turntable.js';
import { plan, roll } from './tune.js';
import { Views } from './views.js';

const LENS = {
  exposure: 1.04,
  vignette: 0.35,
  sat: 1.12,
  glow: 0.7,
  grain: 0.02,
  ao: [0.5, 1.25, 60],
  fog: [0, 0, 0, 0],
};
const TOO_FAST = 4.6, // steps a flash, and nobody can hold on
  PUSH = 5.5, // how much scrolling spins the disc in front
  LAG = 0.075, // seconds an eye keeps a picture when the light is steady
  BENCHES = (navigator.hardwareConcurrency || 2) > 3 ? [1, 2] : [1], // how many sculptors work on the rest at once
  HELLO = 1.05; // seconds the first disc is a blur before the strobe comes on

export class Scene {
  constructor() {
    const stops = (this.stops = new Stops()),
      look = (this.look = new Look(canvas, { still }));
    this.soft = software(look.r);
    if (this.soft && !still && pin == null) look.scale = 0.42;
    look.samples = this.soft && !still ? 0 : phone ? 2 : 4;
    look.lens = { ...look.lens, ...LENS, blur: phone ? 0.5 : 0.8 };
    this.scene = new T.Scene();
    this.tab = new T.Group();
    this.scene.add(this.tab);
    this.room = new Room(this.scene, look, phone);
    this.eye = new Eye(look);
    this.pace = new Pace(look, () => (this.fit(), this.tick(0))); // a new size empties the canvas
    const defs = stops.names.map((n) => DISCS[n]).filter(Boolean);
    this.discs = defs.map((def, i) => new Disc(def, i, defs.length));
    this.sector = TAU / defs.length;
    this.tab.add(mesh(table(defs), plaster, { cast: false }), mesh(post(), plaster));
    for (const d of this.discs) this.tab.add(d.group);
    this.views = new Views(stops.names);
    this.edge = new Edge(stops.panels, this.views, this.sector);
    this.sound = new Sound(plan);
    this.live = !still;
    this.fresh = true;
    this.sway = { x: 0, y: 0 };
    this.u = pin ?? 0;
    this.front = this.discs[0];
    if (calm) for (const d of this.discs) d.v = 0;
    this.#controls();
  }
  disc(name) {
    return this.discs[this.stops.names.indexOf(name)];
  }
  #controls() {
    this.deck = new Deck({
      changed: (what) => {
        if (what === 'speed') for (const d of this.discs) d.hold = null;
        this.sound.play('switch', { gap: 0.09 });
        this.wake();
      },
    });
    if (calm) this.deck.stop();
    this.hand = new Hand(canvas, this.views, {
      reach: () => this.front.ready && (this.all ? this.discs : [this.front]),
      tapped: (discs) => discs.forEach((d) => this.jump(d)),
      moved: (discs) => {
        if (this.live) return;
        for (const d of discs) d.show(d.ang);
        this.redraw();
      },
    });
    const apps = this.disc('apps');
    if (apps) this.change = new Change(apps, this.edge, { fresh: () => this.redraw(), sound: this.sound });
    for (const b of document.querySelectorAll('[data-moment]'))
      b.addEventListener('click', () => this.#holdAt(apps, b));
    $('[data-off]')?.addEventListener('click', () => this.throwOff(apps));
    $('[data-jump]')?.addEventListener('click', () => this.jump(this.disc('studio')));
  }
  // press once to stop the disc at a moment, and again to let it go
  #holdAt(disc, button) {
    const same = disc.hold != null && this.pressed === button;
    this.pressed = same ? null : button;
    disc.hold = same ? null : disc.facing(disc.def.poses[button.dataset.moment]);
    this.sound.play('switch');
    if (this.live || same) return;
    disc.ang = disc.hold;
    disc.show(disc.ang);
    this.redraw();
  }
  jump(disc) {
    this.wake();
    if (disc?.jump()) this.sound.play(disc.def.voice, { gain: 0.8 });
  }
  throwOff(disc) {
    this.wake();
    if (disc.throwOff()) this.sound.play('bang');
  }
  // the end of the page shows every disc at once
  get all() {
    return this.u > this.stops.last - 0.5;
  }

  /* ---- time ---- */
  tick(dt, seen = true) {
    this.#scrolled(dt);
    this.#leaned(dt);
    if (this.live) this.#turned(dt);
    else this.#risen();
    this.eye.keep = this.live ? this.#smear(dt) : 1;
    if (this.eye.keep < 1) this.fresh = true;
    if (this.live || calm) this.deck.say(this.front, this.hand.has(this.front));
    if (!seen || !this.fresh || !this.views.w) return false;
    this.fresh = false;
    this.#draw();
    return true;
  }
  #scrolled(dt) {
    const to = this.stops.where(),
      before = this.u;
    this.u = still || this.stops.pinned != null ? to : before + (to - before) * (1 - Math.exp(-dt * 9));
    if (Math.abs(to - this.u) < 2e-4) this.u = to;
    this.#facing(this.discs[Math.round(this.u) % this.discs.length]);
    const by = this.u - before;
    if (Math.abs(by) < 1e-5) return;
    this.fresh = true;
    if (!still && this.stops.pinned == null && this.deck.strobe) this.front.v += by * PUSH;
  }
  #facing(disc) {
    const stop = Math.round(this.u);
    if (stop !== this.stop) {
      this.stop = stop;
      this.sound.mood(stop);
    }
    this.front = disc;
  }
  #leaned(dt) {
    const { sway, hand } = this,
      k = 1 - Math.exp(-dt * 3);
    sway.x += (hand.at.x - sway.x) * k;
    sway.y += (hand.at.y - sway.y) * k;
    if (Math.abs(hand.at.x - sway.x) + Math.abs(hand.at.y - sway.y) > 0.004) this.fresh = true;
  }
  #turned(dt) {
    if (this.hello > 0) this.hello -= dt;
    if (this.change?.tick(dt)) this.fresh = true;
    for (const d of this.discs) {
      d.group.visible = this.#near(d);
      if (d === this.change?.disc) this.change.sign.group.visible = this.#beside(d);
      const front = d === this.front,
        asked = d === this.change?.disc ? this.change.want : null;
      const { flash, fresh } = d.turn(dt, {
        want: asked ?? (front || this.all ? this.deck.speed : 1),
        strobe: this.#strobed(d),
        held: this.hand.has(d),
      });
      if (fresh) this.fresh = true;
      if (flash && front) this.#flashed(d);
    }
    roll.speed = this.front.v;
  }
  #strobed(d) {
    return this.deck.strobe && !(this.hello > 0) && !(d === this.change?.disc && this.change.blurred);
  }
  #flashed(d) {
    this.odd = !this.odd;
    this.sound.play('tick', { gain: 0.5, pitch: this.odd ? 1 : 0.82 });
    if (!this.deck.strobe || Math.abs(d.v) < TOO_FAST) return;
    this.throwOff(d);
    d.v = Math.sign(d.v) * 1.6;
  }
  // from across the table a sign is only a blot behind the post
  #beside(d) {
    return this.#off(d) < 1.6 || this.u > this.stops.last - 0.95;
  }
  #off(d) {
    const n = this.discs.length;
    return Math.abs(((d.i - this.u + n * 1.5) % n) - n / 2);
  }
  // on a phone the discs on the far side are not worth drawing
  #near(d) {
    return !phone || this.#beside(d) || this.u < 0.9;
  }
  // with nothing moving, the figures are simply there
  #risen() {
    for (const d of this.discs)
      if (d.ready && d.grow < 1) {
        d.grow = 1;
        d.v = 0;
        d.turn(1, { want: 0, strobe: true, held: false });
        d.show(0);
        d.ang = 0;
        this.fresh = true;
      }
  }
  // how much of the newest picture gets through: all of it when the speed is right
  #smear(dt) {
    const d = this.front,
      v = Math.abs(d.v);
    if (!this.#strobed(d)) {
      const turning = v > 0.05 && d.hold == null && !this.hand.has(d);
      return turning ? 1 - Math.exp(-dt / LAG) : 1;
    }
    const off = clamp(Math.abs(v - Math.round(v)) * 5 + (Math.round(v) === 0 && v > 0.04 ? 1 : 0));
    return off > 0.02 && v > 0.3 ? mix(1, 1 - Math.exp(-dt * d.def.F * 0.55), off) : 1;
  }

  /* ---- the picture ---- */
  #draw() {
    const { discs, stops, look, sway } = this,
      n = discs.length,
      u = clamp(this.u, 0, stops.last),
      i = Math.floor(u),
      far = smooth(stops.last - 1, stops.last, u),
      lean = still ? { x: 0, y: 0 } : sway;
    this.tab.rotation.y = -u * this.sector;
    this.room.hang(discs[i % n].def.back, discs[(i + 1) % n].def.back, smooth(0.25, 0.75, u - i));
    this.room.light(far, sway.x);
    const bar = discs[Math.round(u) % n].def.back;
    if (bar !== this.bar) root.style.setProperty('--sky', bar);
    this.bar = bar;
    const off = this.views.go(u, lean);
    look.lens.focus = off - mix(0.2, 0, u - Math.min(i, stops.last - 1));
    this.edge.draw(u);
    this.scene.updateMatrixWorld();
    this.eye.draw(this.scene, this.views.cam);
  }
  redraw() {
    this.fresh = true;
    if (!this.live) this.tick(0.016);
  }
  fit() {
    const [w, h, top] = [canvas.clientWidth, canvas.clientHeight, canvas.offsetTop];
    if (!w || !h) return;
    this.look.size(w, h, Math.min(devicePixelRatio, phone ? 2 : 1.75));
    this.eye.size();
    this.stops.measure();
    this.views.fit(
      w,
      h,
      this.stops.panels.map((p) => (p.offsetTop - top) / h),
    );
    this.edge.lay(top);
    this.redraw();
  }

  /* ---- opening it ---- */
  async open() {
    this.fit();
    addEventListener('resize', () => this.fit());
    document.fonts?.ready.then(() => this.fit());
    if (still)
      addEventListener('scroll', () => requestAnimationFrame(() => this.redraw()), { passive: true });
    this.u = this.stops.where();
    if (pin != null) return this.#make([...this.discs]);
    const first = this.discs[Math.round(this.u) % this.discs.length],
      rest = this.discs.filter((d) => d !== first);
    await this.#make([first]);
    this.#greet();
    await Promise.all(BENCHES.map(() => this.#make(rest)));
  }
  // a sculptor takes one disc after another from the list, always the one nearest to where the visitor is
  async #make(list) {
    const { sculpt, close } = sculptor();
    while (list.length) {
      const next = list.reduce((a, b) => (this.#off(b) < this.#off(a) ? b : a));
      list.splice(list.indexOf(next), 1);
      await next.build(sculpt, phone ? 1.35 : 1);
      this.look.warm(this.scene, this.views.cam);
      this.redraw();
    }
    close();
  }
  // the disc is spinning in plain light, a blur. Then the strobe comes on
  #greet() {
    root.classList.add('lit');
    if (this.live) {
      this.hello = HELLO;
      this.front.v = 2.6;
      this.front.haste = 2.4;
      this.#run();
    }
    this.redraw();
  }
  #run() {
    let last = performance.now();
    const frame = (now) => {
      const took = Math.max(0, now - last) / 1000;
      last = now;
      if (!document.hidden) this.pace.saw(took, this.tick(Math.min(took, 0.05)));
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  // somebody who asked for less motion can still set a disc going
  wake() {
    this.fresh = true;
    if (this.live || pin != null || query.has('still')) return;
    this.live = true;
    this.#run();
  }
}
