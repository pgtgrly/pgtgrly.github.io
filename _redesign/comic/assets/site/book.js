/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The book: which panels there are, when each is drawn, and one canvas that follows the page and has them all on it.
import { compileScene } from './linking.js';
import { whenVisible, whileVisible } from './visible.js';
import { clamp } from './kit/shape.js';
import { speak } from './balloons.js';
import { balloons, panels } from './measure.js';
import * as SCENES from './panels/index.js';

const BEAT = 82; // ms between two drawings: twelve a second, as drawn films do it
const DT = 1 / 12;
const DRAWN = 0.75; // seconds from blank paper to a finished panel
const APART = 0.15; // and each window of a strip starts this much later
const [SLOW, LEAST] = [46, 0.72]; // ms a frame before it draws smaller, and how small it may go
const FULL = 3; // an age at which every panel is done

const root = document.documentElement;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

export class Book {
  constructor({ box, canvas, press, story, hand, sharp }) {
    Object.assign(this, { box, canvas, press, story, hand, sharp });
    this.views = [...box.querySelectorAll('[data-scene]')].map((el, i) => ({
      el,
      name: el.dataset.scene,
      seed: i * 7.3,
      polys: [],
      ...{ age: 0, t: 0, stage: 0, x: 0, y: 0, w: 0, h: 0, m: 0 },
    }));
    this.says = [];
    this.top = 0; // where on the page the canvas is
    this.gap = 0; // how long a frame takes, about
    this.beat = this.was = 0;
    this.dirty = true;
    story.point = (v) => hand.point(v);
    story.gaze = (v, o, k) => hand.gaze(v, o, k);
  }
  find(name) {
    return this.views.find((v) => v.name === name);
  }

  /* ---- where things are ---- */
  layout() {
    panels(this.box, this.views, this.wide, this.story.boom);
    this.says = balloons(this.box, this.views);
    this.stale();
  }
  size() {
    this.wide = root.clientWidth || innerWidth;
    this.tall = innerHeight;
    this.long = this.box.offsetHeight;
    if (!this.wide || !this.tall) return;
    this.high = Math.min(this.tall + 2 * Math.round(this.tall * 0.3), this.long);
    this.press.size(this.box.offsetWidth, this.high, this.sharp);
    this.canvas.style.width = `${this.box.offsetWidth}px`;
    this.canvas.style.height = `${this.high}px`;
    this.layout();
    this.follow(true);
  }
  // the canvas is taller than the window, so it only has to move now and then
  follow(now) {
    const lowest = Math.max(0, this.long - this.high);
    const covered =
      (scrollY >= this.top || this.top <= 0) &&
      (scrollY + this.tall <= this.top + this.high || this.top >= lowest);
    if (covered && !now) return;
    this.top = Math.round(clamp(scrollY - (this.high - this.tall) / 2, 0, lowest));
    this.canvas.style.transform = `translateY(${this.top}px)`;
    // The press only needs prints close enough to slide on screen.
    // Keep the scene and its current pose for a return visit.
    for (const v of this.views) {
      if (!v.tex || this.near(v, this.tall * 0.55 + v.m)) continue;
      v.tex.dispose();
      v.tex = null;
      v.fresh = false;
    }
    this.dirty = true;
  }
  near(v, spare = 0) {
    return v.y + v.h > this.top - spare && v.y < this.top + this.high + spare;
  }
  seen(v) {
    return v.y + v.h > scrollY + 20 && v.y < scrollY + this.tall - 20;
  }
  stale() {
    for (const v of this.views) v.fresh = false;
    this.dirty = true;
  }

  /* ---- one panel ---- */
  make(v) {
    if (!v.scene) SCENES[v.name](v);
  }
  async prepare(v) {
    if (v.ready) return;
    this.make(v);
    v.warming ??= compileScene(this.press.r, v.scene, v.cam);
    await v.warming;
    v.ready = true;
    v.fresh = false;
    this.dirty = true;
  }
  #fit(v) {
    const size = `${v.w}x${v.h} ${v.gut}`;
    if (v.fitted === size) return false;
    v.fitted = size;
    v.fit(v.w, v.h);
    return true;
  }
  step(v) {
    this.#fit(v);
    v.age = Math.min(FULL, v.age + DT);
    v.t += DT;
    v.stage = clamp(v.age / DRAWN);
    const each = v.polys.map((_, i) => clamp(v.age / DRAWN - i * APART));
    v.stages = v.printed ? each.map((q, i) => v.printed(i, q)) : each.length > 1 ? each : null;
    this.story.burn = this.#burnt();
    v.step(DT, this.story, v.t);
  }
  // the fuse runs from the first panel to the last
  #burnt() {
    const { fuse, boom } = this.story;
    if (fuse === 'out') return 0.7;
    if (boom) return 0.06;
    return clamp(1 - (scrollY / Math.max(1, this.long - this.tall)) * 0.85, 0.1, 1);
  }
  draw(v) {
    if (this.#fit(v)) {
      // a new size: everybody takes their places, and no time passes
      if (this.story.still) v.skip?.(this.story, 0);
      const { age, t } = v;
      this.step(v);
      Object.assign(v, { age, t });
    }
    this.press.draw(v);
    v.fresh = true;
    this.dirty = true;
  }
  // as it looks once it has been going for a while
  settle(v, steps = 26, skip = this.story.still) {
    this.make(v);
    this.#fit(v);
    if (skip) v.skip?.(this.story, steps);
    for (let i = 0; i < steps; i++) {
      v.age = FULL;
      this.step(v);
    }
    v.fresh = false;
  }

  /* ---- all of them ---- */
  compose() {
    const { press, top, high } = this;
    press.begin(0, top);
    for (const v of this.views) if (v.tex && this.near(v, v.m)) press.lay(v);
    speak(press, this.says, { top, high, still: this.story.still });
    this.dirty = false;
  }
  shoot() {
    this.press.tris = this.press.calls = 0;
    for (const v of this.views) if (v.ready && this.near(v)) this.draw(v);
    this.compose();
    return [this.press.tris, this.press.calls];
  }
  // nearest first, with a breath in between
  async open(breath = this.press.light ? 170 : 60) {
    const away = (v) => Math.abs(v.y - scrollY);
    for (const v of [...this.views].sort((a, b) => away(a) - away(b))) {
      if (v.ready) continue;
      await wait(breath);
      if (document.hidden) await whenVisible();
      if (this.closed) return;
      await this.prepare(v);
    }
  }
  // Behind the loader nobody sees a panel, and the others are being made
  get hidden() {
    return !this.story.still && !!window.loading?.busy;
  }
  run() {
    const frame = (now) => {
      if (this.closed) return false;

      const gap = Math.max(0, now - this.was);
      this.was = now;
      if (gap < 1500) this.gap = this.gap * 0.95 + gap * 0.05;
      this.follow();
      if (this.story.still) this.#hold();
      else if (now - this.beat >= BEAT) this.#beat(now);
      if (this.dirty && !this.hidden) this.compose();
    };
    whileVisible(frame, {
      resume: (time) => {
        this.was = time;
      },
    });
  }
  #hold() {
    for (const v of this.views)
      if (v.ready && this.near(v) && !v.fresh) {
        if (v.age < FULL) this.settle(v);
        else if (v.edition) this.settle(v, 1);
        v.edition = false;
        this.draw(v);
      }
  }
  #beat(now) {
    this.beat = now - Math.min(20, now - this.beat - BEAT);
    if (this.gap > SLOW && this.sharp > LEAST + 0.03 && now > 6000) {
      this.sharp = Math.max(LEAST, this.sharp * 0.82);
      this.gap = 20;
      this.size();
    }
    for (const v of this.views) {
      if (!v.ready || !this.near(v)) continue;
      if (this.seen(v)) {
        if (!v.age) this.story.sound('scratch');
        this.step(v);
        if (!this.hidden) this.draw(v);
      } else if (!v.fresh && !this.hidden) this.draw(v);
    }
    this.hand.tire(now);
  }
}
