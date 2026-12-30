/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The whole table: what is on it, one step of time, and one picture of it. Nothing on the page flickers: the light stays the same, and a
// disc is simply seen anew only when its strobe flashes.
import { early } from './linking.js';
import { whileVisible } from './visible.js';
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { mesh } from './kit/geo.js';
import { clamp, mix, smooth, TAU } from './kit/shape.js';
import { Sound } from './sound/sound.js';
import { DISCS } from './discs/index.js';
import { $, calm, canvas, phone, pin, root, spare, still } from './page.js';
import { Change } from './change.js';

import { Disc } from './disc.js';
import { Edge } from './edge.js';
import { Eye } from './eye.js';

import { Pace, software } from './pace.js';
import { fired, plaster } from './plaster.js';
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
const HELLO = [1.6, 2.4], // how much too fast the first disc is when it opens, and how quickly it falls into step
  PUSH = 5.5, // how much scrolling from one disc to the next spins the one in front
  SETTLES = 2.8, // how quickly that wears off
  LATE = 0.12, // seconds between two pictures. A blur needs more of them than that, and after a few late ones there is none
  LATER = 4,
  LAG = 0.075, // seconds an eye keeps a picture when the light is steady
  BENCHES = !spare && (navigator.hardwareConcurrency || 2) > 3 ? [1, 2] : [1]; // how many sculptors work on the rest at once

export class Scene {
  constructor() {
    this.life = new AbortController();
    const stops = (this.stops = new Stops(this.life.signal)),
      look = (this.look = new Look(canvas, { still }));
    this.soft = software(look.r);
    if (this.soft && pin == null) look.scale = still ? 0.74 : 0.42;
    if (spare) look.pixels = Math.min(look.pixels ?? Infinity, 720000);
    look.samples = spare || (this.soft && pin == null) ? 0 : phone ? 2 : 4;
    look.lens = { ...look.lens, ...LENS, blur: phone ? 0.5 : 0.8 };
    this.scene = new T.Scene();
    this.tab = new T.Group();
    this.scene.add(this.tab);
    this.room = new Room(this.scene, look, phone);
    this.eye = new Eye(look, still);
    this.pace = new Pace(look, () => (this.fit(), this.tick(0))); // a new size empties the canvas
    const defs = stops.names.map((n) => DISCS[n]).filter(Boolean);
    this.discs = defs.map((def, i) => new Disc(def, i, defs.length));
    this.sector = TAU / defs.length;
    this.tab.add(mesh(fired(table(defs)), plaster, { cast: false }), mesh(fired(post()), plaster));
    for (const d of this.discs) this.tab.add(d.group);
    this.views = new Views(stops.names);
    this.edge = new Edge(stops.panels, this.views, this.sector);
    this.sound = new Sound(plan);
    this.live = !still;
    this.blurs = !still && pin == null && !spare && !this.soft; // a blur is drawn again in every frame
    this.late = 0;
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
    const click = (el, fn) => el?.addEventListener('click', fn, { signal: this.life.signal });
    click(canvas, () => {
      if (!this.front?.ready) return;
      for (const d of this.all ? this.discs : [this.front]) this.jump(d);
    });
    this.stops.jump = (i) => {
      if (!this.views.w || this.lost) return;
      this.u = i;
      this.fresh = true;
      this.views.go(i, this.sway);
      this.edge.draw(i);
    };
    const apps = this.disc('apps');
    if (apps) this.change = new Change(apps, this.edge, { fresh: () => this.redraw(), sound: this.sound });
    for (const b of document.querySelectorAll('[data-moment]')) click(b, () => this.#holdAt(apps, b));
    click($('[data-off]'), () => this.throwOff(apps));
    const coins = (toss) => {
      if (!apps || !this.change) return;
      if (toss && this.live) {
        apps.hold = null;
        return this.jump(apps);
      }
      const steps = toss ? 3 : 1;
      apps.hold = apps.ang - steps * apps.step;
      this.sound.play(toss ? 'coins' : 'switch');
      if (!this.live) {
        apps.show((apps.ang = apps.hold));
        apps.pose(null);
        this.#print();
      }
    };
    click($('[data-toss]'), () => coins(true));
    click($('[data-turn]'), () => coins(false));
    click($('[data-jump]'), () => this.jump(this.disc('studio')));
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
    disc.pose(null);
    this.#print();
  }
  #print() {
    this.fresh = true;
    if (!this.live && !this.queued)
      this.queued = requestAnimationFrame(() => {
        this.queued = 0;
        this.redraw();
      });
  }
  jump(disc) {
    this.#print();
    if (disc?.adrift) disc.haste = null; // it falls into step at once, or nobody would see them jump
    if (this.live ? disc?.jump() : disc?.pose('jump')) this.sound.play(disc.def.voice, { gain: 0.8 });
  }
  throwOff(disc) {
    this.#print();
    if (this.live ? disc.throwOff() : disc.pose('burst')) this.sound.play('bang');
  }
  // the end of the page shows every disc at once
  get all() {
    return this.u > this.stops.last - 0.5;
  }

  /* ---- time ---- */
  tick(dt, seen = true, elapsed = dt) {
    this.#scrolled(elapsed);

    if (this.live) this.#turned(dt, elapsed);
    else this.#risen();
    this.eye.keep = this.live ? this.#smear(elapsed) : 1;
    if (this.eye.keep < 1) this.fresh = true;

    if (!seen || !this.fresh || !this.views.w) return false;
    this.fresh = false;
    this.#draw();
    return true;
  }
  #scrolled(dt) {
    const to = this.stops.where(),
      before = this.u;
    // Physics wants short steps. Lettering must keep up with the scroll
    // even when an expensive frame takes longer than an entire turn.
    const snap = still || this.stops.pinned != null || dt > 0.145 || Math.abs(to - before) > 1.1;
    this.u = snap ? to : before + (to - before) * (1 - Math.exp(-dt * 12));
    if (Math.abs(to - this.u) < 2e-4) this.u = to;
    this.#facing(this.discs[Math.round(this.u) % this.discs.length]);
    const by = this.u - before;
    if (Math.abs(by) < 1e-5) return;
    this.fresh = true;
    // The disc in front goes with the scroll. It falls apart, and the next one arrives as a blur and falls into step.
    if (this.blurs && !this.late) this.front.push(by * PUSH, SETTLES);
  }
  #facing(disc) {
    const stop = Math.round(this.u);
    if (stop !== this.stop) {
      this.stop = stop;
      this.sound.mood(stop);
    }
    this.front = disc;
  }
  #turned(dt, elapsed) {
    this.late = elapsed > LATE ? this.late + 1 : 0;
    if (this.change?.tick(Math.min(0.5, elapsed))) this.fresh = true;
    for (const d of this.discs) {
      d.group.visible = this.#near(d);
      if (d === this.change?.disc) this.change.sign.group.visible = this.#beside(d);
      if (d.adrift && this.late > LATER) Object.assign(d, { v: 1, adrift: false });
      const front = d === this.front,
        asked = d === this.change?.disc ? this.change.want : null;
      const { flash, fresh } = d.turn(dt, {
        want: asked ?? (calm ? 0 : 1),
        strobe: this.#strobed(d),
        held: false,
      });
      if (fresh) this.fresh = true;
      if (flash && front) this.#flashed(d);
    }
    roll.speed = this.front.v;
  }
  #strobed(d) {
    return !d.adrift && !(d === this.change?.disc && this.change.blurred);
  }
  #flashed(d) {
    this.odd = !this.odd;
    this.sound.play('tick', { gain: 0.5, pitch: this.odd ? 1 : 0.82 });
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
    return !(spare || phone) || this.#beside(d) || this.u < 0.9;
  }
  // with nothing moving, the figures are simply there
  #risen() {
    for (const d of this.discs) {
      d.group.visible = this.#near(d);
      if (d.ready && d.grow < 1) {
        d.grow = 1;
        d.v = 0;
        d.turn(1, { want: 0, strobe: true, held: false });
        d.show(0);
        d.ang = 0;
        this.fresh = true;
      }
    }
  }
  // how much of the newest picture gets through: all of it when the speed is right
  #smear(dt) {
    const d = this.front,
      v = Math.abs(d.v);
    if (!this.#strobed(d)) {
      const turning = v > 0.05 && d.hold == null;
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
    if (!this.live && this.stops.on) this.tick(0.016);
  }
  fit(restore) {
    if (!this.stops.on) return;
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      top = canvas.offsetTop;
    if (!w || !h) return;
    const turn = this.views.w && w !== this.views.w;
    this.look.size(w, h, Math.min(devicePixelRatio, phone ? 2 : 1.75));
    this.eye.size();
    this.edge.flatten();
    this.stops.measure();
    this.views.fit(
      w,
      h,
      this.stops.panels.map((p) => (p.offsetTop - top) / h),
    );
    this.edge.lay(top);
    if (restore) restore();
    else if (turn) this.stops.turned(Math.round(this.u));
    this.u = this.stops.where();
    this.#facing(this.discs[Math.round(this.u) % this.discs.length]);
    this.redraw();
  }
  lose() {
    if (this.lost) return;
    this.lost = true;
    this.life.abort();
    cancelAnimationFrame(this.queued);
    for (const d of this.discs) d.stopped = true;
    this.change?.close();
    this.edge.close();
    const at = this.stops.on && this.stops.acts[Math.round(this.u)];
    this.stops.close();
    this.sound.set(false, { save: false });
    this.look.r.dispose();
    return at;
  }
  mount() {
    this.edge.mount();
    this.fit(this.stops.mount());
    let resize = 0;
    const fit = () => {
      if (!resize && !this.lost)
        resize = requestAnimationFrame(() => {
          resize = 0;
          this.fit();
        });
    };
    addEventListener('resize', fit, { signal: this.life.signal });
    if (document.fonts?.status === 'loading') document.fonts.ready.then(fit);
    if (still) {
      let queued = 0;
      addEventListener(
        'scroll',
        () => {
          if (!queued)
            queued = requestAnimationFrame(() => {
              queued = 0;
              this.redraw();
            });
        },
        { passive: true, signal: this.life.signal },
      );
    }
  }
  /* ---- opening it ---- */
  async open() {
    this.u = this.stops.opening();
    if (pin != null) {
      this.mount();
      return this.#make([...this.discs]);
    }
    // Prepare the shaders behind the printed and fully readable discs.
    this.look.size(canvas.clientWidth, canvas.clientHeight, Math.min(devicePixelRatio, phone ? 2 : 1.75));

    const first = this.discs[Math.round(this.u) % this.discs.length],
      rest = this.discs.filter((d) => d !== first);
    // The front disc is prepared by the sculptor. In the gaps,
    // fit the outer ring of the apps disc so its stops work at once.
    await Promise.all([this.#make([first]), this.change?.disc.early()]);
    if (this.lost) return;
    this.mount();
    this.#greet();
    await Promise.all(BENCHES.map(() => this.#make(rest)));
  }
  // a sculptor takes one disc after another from the list, always the one nearest to where the visitor is
  async #make(list) {
    const { sculpt, close } = sculptor();
    try {
      while (list.length && !this.lost) {
        const next = list.reduce((a, b) => (this.#off(b) < this.#off(a) ? b : a));
        list.splice(list.indexOf(next), 1);
        await next.build(sculpt, spare ? 1.57 : phone ? 1.35 : 1);
        if (this.lost) return;
        const renderer = this.look.r;
        // The drum, plaster and all room materials are here on the first
        // pass. A new pose uses the same shaders as the rest of its disc.
        if (!this.warmed && early(renderer.getContext())) {
          this.warmed = true;
          await this.look.warm(this.scene, this.views.cam, this.eye.show ? [this.eye.show] : []);
          if (this.lost) return;
        }
        this.redraw();
      }
    } finally {
      close();
    }
  }
  // The first disc spins in plain light, a blur. Then it is in step, and the figures run. Further down the page it is in step at once.
  #greet() {
    root.classList.add('lit');
    if (this.live) {
      if (this.front.ready) this.front.grow = 1;
      this.front.v = 1;
      if (this.blurs && this.u < 0.5) this.front.push(...HELLO);
      this.#run();
    }
    this.redraw();
  }
  #run() {
    let last = performance.now();
    const frame = (now) => {
      const took = Math.max(0, now - last) / 1000;
      last = now;
      this.pace.saw(took, this.tick(Math.min(took, 0.05), true, took));
    };
    whileVisible(frame, {
      signal: this.life.signal,
      resume(time) {
        last = time;
      },
    });
  }
}
