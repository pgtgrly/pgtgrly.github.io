/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything together: where the view is, what the two are up to, what is lit, and one picture of it all.
import { poses, spots } from '../crew/acts.js';
import { botch as drawBotch } from '../crew/botch.js';
import { fetch as drawFetch } from '../crew/fetch.js';
import { Mover } from '../crew/mover.js';
import { P } from '../art/paints.js';
import { Sheet, clamp, hash, mix } from '../art/sheet.js';
import { flicker, flies, orb, rise, smoke, snore, star, steam } from '../place/air.js';
import { desk, light as lanterns } from '../place/lanterns.js';
import { Search } from '../place/search.js';
import { sky, drift } from '../place/sky.js';
import { Tube, Word } from '../place/spell.js';
import { lectern } from '../place/stage.js';
import { Theatre } from '../place/theatre.js';
import { fall, splash } from '../place/water.js';
import { world } from '../place/world.js';
import { spelling } from '../words.js';
import { frame } from './frame.js';
import { EDGE } from './gl.js';
import { LightMap, Switches } from './light.js';
import { noise } from './page.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');

const FAR = 1024;
const CARTRIDGE = ['tttt', 'tlLt', 'tttt'];

export class Scene {
  constructor(canvas, paint, say, app) {
    Object.assign(this, { canvas, paint, say });
    this.s = {
      t: 0,
      stop: 0,
      awake: 1,
      errand: null,
      post: null,
      found: 0,
      long: false,
      bang: null,
      app,
      was: app,
    };
    this.quiet = [0, 0, 0, 0, 0]; // where the words are, in the picture's own pixels, and how much they are to be seen
    [this.p, this.lift, this.pointer, this.wave, this.swap, this.pet] = [0, 0, null, null, null, null];
    this.bed = []; // lamps waiting for their turn to go on or out
    this.dark = []; // windows a visitor has put out
    this.awake = 1;
    this.build();
  }

  // paint the whole strip for this size of window
  build() {
    const f = (this.f = frame(this.canvas));
    const dpr = Math.min(
      devicePixelRatio || 1,
      lowPower ? 1 : 2,
      Math.sqrt((lowPower ? 9e5 : 4e6) / (f.vw * f.vh)),
    );
    [this.canvas.width, this.canvas.height] = [Math.round(f.vw * dpr), Math.round(f.vh * dpr)];
    const w = (this.w = world(f.plan, f.H, f.tall, this.say, f.k));
    w.village.cross = w.village.left + 5;
    for (const lamp of w.lamps.all) w.lamps.turn(lamp, this.awake > 0.5 && hash(lamp.i, 7) < 0.93);
    this.map = new LightMap(w.sheet.w, w.sheet.h);
    this.lamps = new Switches(w.lamps, this.map);
    this.over = new Sheet(f.W + EDGE * 2, f.H);
    this.paint.size(f);
    this.paint.load({ sky: sky(f.W + EDGE * 2, f.H), far: drift(FAR, f.H, f), main: w.sheet, map: this.map });
    this.map.changed = null;
    this.search = new Search(w);
    this.theatre = new Theatre(w, this.say.talks);
    this.tube = new Tube(w);
    this.words = new Map();
    this.word();
    this.flies = flies([
      [w.x[4] + 20, w.ground - 60, w.W * 0.6, 60, 22],
      [w.x[1] + w.W * 0.45, w.ground - 40, w.W * 0.5, 36, 9],
      [w.x[5] + w.W * 0.36, w.ground - 40, 150, 30, 9],
      [w.village.left, w.village.walk - 30, 150, 26, 6],
    ]);
    this.puffs = w.village.houses.flatMap((h) => h.puffs);
    this.botch = new Mover({ pace: 26, hop: 12 });
    this.fetch = new Mover({ pace: 34, hop: 18 });
    this.moons = moons(w, f);
    this.jump(this.p);
  }

  // the blocks of an app that has a word, made once
  word() {
    const { app } = this.s;
    const { before = '', after = '' } = app ? spelling(app) : {};
    if (app && after && !this.words.has(app.slug)) {
      if (this.words.size >= 5) this.words.delete(this.words.keys().next().value);
      this.words.set(app.slug, new Word(this.w, { before: [...before], after: [...after] }));
    }
    for (const [slug, word] of this.words) word.mine = slug === app?.slug;
  }

  camAt(p) {
    const i = clamp(Math.floor(p), 0, 4);
    return mix(this.w.x[i], this.w.x[i + 1], p - i) - this.f.side;
  }

  // straight to a place, everybody where they should be
  jump(p) {
    this.p = p;
    this.cam = this.camAt(p);
    this.s.stop = clamp(Math.round(p), 0, 5);
    const at = spots(this.w, this.s.stop, this.s);
    this.botch.place(this.w, at.botch);
    this.fetch.place(this.w, at.fetch);
    for (const word of this.words.values()) word.reset({ ...this.s, spelled: word.mine });
  }

  // everybody to bed, or up again: the lamps go one after another, nearest first
  sleep(on, from = this.w.orb) {
    this.awake = on ? 0 : 1;
    this.dark = [];
    this.s.errand = null;
    this.bed = this.w.lamps.all.map((lamp) => ({
      lamp,
      on: !on,
      at:
        this.s.t +
        clamp(
          Math.hypot(lamp.box[0] < 1e8 ? lamp.box[0] - from.x : lamp.lights[0][0] - from.x, 0) / 190,
          0,
          1.9,
        ) +
        hash(lamp.i, 2) * 0.35,
    }));
    noise(on ? 'bed' : 'wake');
  }

  flick(lamp) {
    this.lamps.turn(lamp);
    noise(lamp.on ? 'lamp' : 'dark');
    this.dark = this.dark.filter((d) => d.lamp !== lamp);
    if (!lamp.on && this.awake > 0.5) this.dark.push({ lamp, at: this.s.t });
  }

  // somebody notices a dark window, walks over and lights it again
  errands(dt) {
    const { s, w } = this;
    s.errand = null;
    if (s.stop !== 0 || this.awake < 0.5) return;
    for (const [who, high] of [
      ['botch', false],
      ['fetch', true],
    ]) {
      const job = this.dark.find((d) => s.t - d.at > 2.2 && d.lamp.box[1] < w.village.ground[0] === high);
      if (!job) continue;
      s.errand = { ...s.errand, [who]: { x: (job.lamp.box[0] + job.lamp.box[2]) / 2 - (high ? 0 : 6) } };
      job.done = (job.done || 0) + (this[who].there ? dt : 0);
      if (job.done > 0.8) this.flick(job.lamp);
    }
  }

  step(dt, target = this.p) {
    const { s, w, f } = this;
    s.t += dt;
    this.p = target;
    if (this.pointer && s.t - this.pointer.at > 1.35) this.pointer = null;
    const want = this.camAt(this.p);
    this.cam = Math.abs(want - this.cam) > f.W * 1.6 ? want : mix(this.cam, want, 1 - Math.exp(-dt * 9));
    s.stop = clamp(Math.round(this.p), 0, 5);
    s.awake = mix(s.awake, this.awake, 1 - Math.exp(-dt * 2.4));
    for (const b of this.bed) if (s.t >= b.at) this.lamps.turn(b.lamp, b.on);
    this.bed = this.bed.filter((b) => s.t < b.at);
    this.errands(dt);
    this.lamps.step(dt);

    if (this.swap) this.change(dt);
    if (s.bang) {
      if (!s.bang.step(dt)) s.bang = null;
    } else if (!this.swap?.running) {
      this.lift = mix(this.lift, 0, 1 - Math.exp(-dt * 3));
      const at = spots(w, s.stop, s);
      const view = [this.cam, this.cam + f.W];
      this.botch.go(w, at.botch, dt, view);
      this.fetch.go(w, at.fetch, dt, view);
    }
    for (const word of this.words.values()) if (word.mine) word.step(dt, { ...s, spelled: true });
    if (this.near(2)) {
      this.search.step(dt, s.t, s.stop === 2 && this.pointer ? [this.pointer.x, this.pointer.y] : null);
      if (this.search.news && s.stop === 2) noise('found');
      this.search.news = false;
      s.found = this.search.found;
    }
    if (this.near(3)) this.theatre.step(dt);
    if (this.wave && (this.wave.t += dt) > 1.5) this.wave = null;
    if (this.pet && (this.pet.t += dt) > 1.5) this.pet = null;
  }

  near = (i) => Math.abs(this.p - i) < 1;

  // another app: Fetch carries its cartridge to the machine, the picture slips, and there it is
  other(app, was, calm = false) {
    Object.assign(this.s, { app, was, long: false, bang: null });
    this.lift = 0;
    this.word();
    for (const word of this.words.values()) if (word.mine) word.reset();
    this.swap = calm ? null : { t: 0, running: this.s.stop === 1 };
    this.tube.roll = this.tube.fuzz = 0;
    if (!calm) noise('channel');
  }

  change(dt) {
    const { swap, w, fetch, tube } = this;
    swap.t += dt;
    if (swap.running) {
      const at = w.home.x + 74;
      fetch.go(w, { x: swap.t < 0.35 ? w.home.x + 22 : at, way: 1 }, dt * 3.4, null);
      this.botch.step = null;
      if (swap.t > 1.7) swap.running = false;
    }
    const k = clamp(swap.t / 0.32);
    tube.roll = k * (2 - k);
    tube.fuzz = 0.54 * (1 - k);
    if (k >= 1) tube.roll = 0;
    if (swap.t > 1.8) this.swap = null;
  }

  // everything that moves, on its own sheet
  crowd(near) {
    const { s, w, over, f, awake } = this;
    const { t, bang } = s;
    const view = [near, near + f.W];
    over.px.fill(0);
    over.from(EDGE - near, 0);
    const asleep = s.awake < 0.5;
    star(over, t, view, f.H);
    for (const f of w.falls)
      if (f.x > view[0] - 40 && f.x < view[1] + 40) {
        fall(over, t, f);
        splash(over, t, f);
      }
    if (this.near(2)) this.search.draw(over, t, asleep);
    if (this.near(1)) {
      this.tube.draw(over, t, s);
      const block = this.words.get(s.app?.slug);
      if (block) block.draw(over, t, asleep ? -1.6 : -0.3);
      else if (s.app) this.tube.flare(over, t, s.app, this.swap?.t ?? 2);
      orb(over, t, w.orb.x, w.orb.y, awake);
    }
    if (this.near(3)) this.theatre.draw(over, t, s.awake);
    if (this.near(4)) lanterns(over, t, w.tree.posts, s.post);
    if (this.near(0) && !asleep) smoke(over, t, this.puffs, view);
    this.pair(over, t, asleep);
    flicker(over, t, this.flies, view);
    if (bang?.up > 0) rise(over, t, view, w.ground, bang.up);
    if (this.pointer?.fly)
      for (const k of [0, 1, 2])
        over.put(
          this.pointer.x + Math.sin(t * 3 + k * 2.1) * (k * 3),
          this.pointer.y + Math.cos(t * 2.3 + k * 2.1) * (k * 3),
          P.lamp,
          7 - k,
        );
  }

  pair(over, t, asleep) {
    const { s, w, botch, fetch, swap, pet } = this;
    const pose = s.bang ? s.bang.poses() : poses(s.stop, t, s);
    const how = (m, p) => ({
      ...(m.there || s.bang ? p : { step: m.step, eyes: 'open' }),
      way: m.way,
      ...(s.bang ? { step: p.step ?? m.step } : {}),
    });
    const b = how(botch, pose.botch);
    const d = how(fetch, pose.fetch);
    if (pet?.who === 'botch')
      Object.assign(b, { eyes: 'happy', right: [9, -11 + Math.round(Math.sin(t * 14) * 2)] });
    if (pet?.who === 'fetch')
      Object.assign(d, {
        eyes: 'happy',
        wagging: true,
        wag: t * 3.4,
        bob: d.sit ? 0 : Math.abs(Math.sin(t * 10)) * 3,
        tongue: true,
      });
    if (swap?.running) {
      Object.assign(d, { step: fetch.step, sit: false, wagging: true, wag: t * 3 });
      if (swap.t > 0.15 && swap.t < 0.85)
        d.bite = (x, y) =>
          over.stamp(x - 1, y - 1, CARTRIDGE, { t: [P.teal, 4], l: [P.lamp, 5], L: [P.rose, 5] });
    }
    s.bang?.behind(over);
    const one = drawBotch(over, botch.x, botch.y, b);
    if (s.stop === 3 && botch.there) lectern(over, w.stage.x, w.stage.y);
    if (s.stop === 4 && botch.there) desk(over, w.tree.desk, w.tree.y + 3);
    if (b.mug && !asleep) steam(over, t, one.hand.right[0] + botch.way * 3, one.hand.right[1] - 6);
    const two = drawFetch(over, fetch.x, fetch.y, d);
    this.eye = two.eye;
    if (asleep) {
      snore(over, t, botch.x + 8, botch.y - 32);
      snore(over, t + 1.3, fetch.x + 8, fetch.y - 20);
    }
    if (s.stop === 2 && fetch.there && !asleep) this.search.thought(over, fetch.x + 6, fetch.y - 18);
    if (pet)
      over.stamp(
        Math.round((pet.who === 'botch' ? botch : fetch).x) + 3,
        Math.round((pet.who === 'botch' ? botch.y - 40 : fetch.y - 26) - pet.t * 9),
        ['a.a', 'aaa', '.a.'],
        { a: [P.rose, 5] },
      );
    s.bang?.draw(over, t);
  }

  draw() {
    const { s, w, paint, map, lamps } = this;
    const near = Math.floor(this.cam);
    this.crowd(near);
    for (const box of lamps.dirty.splice(0)) paint.changed(box);
    if (map.changed) paint.lit(map.changed);
    map.changed = null;
    paint.over(this.over);
    const moving = [];
    const beams = [];
    if (this.wave)
      moving.push({
        x: this.wave.x,
        y: this.wave.y,
        reach: 24 + this.wave.t * 290,
        power: 2.8 * (1 - this.wave.t / 1.5),
        cool: 1,
      });
    if (s.bang?.at) moving.push({ x: s.bang.at[0] + 4, y: s.bang.at[1] - 10, reach: 34, power: 1.7 });
    if (this.pointer?.fly) moving.push({ x: this.pointer.x, y: this.pointer.y, reach: 42, power: 1.1 });
    if (s.post !== null && w.tree.posts[s.post])
      moving.push({ x: w.tree.posts[s.post].x, y: w.tree.posts[s.post].y + 14, reach: 60, power: 2 });
    if (this.near(2) && w.tower.lamp.on) beams.push(this.search.beam());
    if (s.stop === 3 && this.fetch.there && s.awake > 0.5) beams.push(this.theatre.beam(this.eye));
    const i = clamp(Math.floor(this.p), 0, 4);
    const moon = this.moons[i].map((v, k) => mix(v, this.moons[i + 1][k], this.p - i));
    const flash = this.wave ? Math.max(0, 0.16 - this.wave.t * 0.35) : 0;
    paint.draw({
      t: s.t,
      awake: s.awake,
      dawn: clamp(this.p - 4) * 0.5,
      cam: this.cam,
      far: this.cam * 0.28 + s.t * 1.1,
      lift: this.lift,
      words: this.quiet,
      moon,
      beams,
      moving,
      flash: [0.68, 0.94, 0.86, flash],
    });
  }
}

// the moon keeps us company: across, down, how big
function moons(w, f) {
  const { side } = f;
  const { ground, tall, W } = w;
  const at = (i, x) => x - w.x[i] + side;
  const end = [at(5, w.jetty.end - 26), ground - 38, tall ? 50 : 56];
  return tall
    ? [
        [46, Math.round((w.village.ground[0] + w.village.walk) / 2) - 2, 25],
        [44, 150, 22],
        [W - 52, 92, 23],
        [36, 96, 21],
        [at(4, w.tree.x + 62), ground - 122, 30],
        end,
      ]
    : [
        [side + W - 72, 60, 27],
        [at(1, w.home.x - 12), ground - 84, 27],
        [side + W * 0.46, ground - 158, 21],
        [at(3, w.stage.x - 46), ground - 112, 27],
        [at(4, w.tree.x + 56), ground - 126, 32],
        end,
      ];
}
