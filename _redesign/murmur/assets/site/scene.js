/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything in the picture, and what the birds are busy with at each moment. murmur.js runs it, hand.js brings what the visitor does.
import { cast } from './words.js';
import { programs } from './gl.js';
import { Pair } from './crew/pair.js';
import { birds, SHADERS as BIRDS } from './flock/birds.js';
import { Eight } from './flock/eight.js';
import { Falcon } from './flock/falcon.js';
import { figure } from './flock/figure.js';
import { Flock } from './flock/flock.js';
import { near, SHADERS as NEAR } from './flock/near.js';
import { net, SHADERS as NET } from './flock/net.js';
import { lettering } from './flock/places.js';
import { cloth, drawing, far, slot, together, wheel } from './flock/shapes.js';
import { line, solid } from './flock/words.js';
import { smooth } from './kit/shape.js';
import { layout } from './layout.js';
import { hourAt } from './marsh/hours.js';
import { jetty } from './marsh/jetty.js';
import { marsh, SHADERS as MARSH } from './marsh/marsh.js';
import { sprites, SHADERS as SPRITES } from './marsh/sprites.js';
import {
  CAUGHT,
  fallen,
  giantAt,
  giantPose,
  holding,
  letGo,
  makingAt,
  mouthOf,
  ringAt,
  sunAt,
  sunkAt,
} from './story.js';
import { Studio } from './studio/show.js';

const COPIES = 7.5; // seconds that a giant stays
const LATE = 0.35; // and how far he is behind the small one
const FULLEST = 0.78; // how many of the birds the name can have
const DREAM = 5.5; // seconds between two words in his sleep

export class Scene {
  u = 0;
  dreams = ['zzz'];
  wings = 1;
  awake = -9; // when he last opened his eyes at night
  #made = {};
  #copy = null; // { who, till }
  #dream = 0;
  #asked = '';
  #part = '';

  static async make(gl, options) {
    return new Scene(gl, await programs(gl, { ...MARSH, ...BIRDS, ...SPRITES, ...NEAR, ...NET }), options);
  }
  // band: a strip at the top of the other pages, with a word of its own
  constructor(gl, all, { name, many, still, band = false, sound = null }) {
    Object.assign(this, { gl, name, still, band, sound });
    this.flock = new Flock(many);
    this.birds = birds(gl, all, this.flock);
    this.marsh = marsh(gl, all);
    this.sprites = sprites(gl, all);
    this.near = near(gl, all);
    this.net = net(gl, all, this.flock);
    this.jetty = this.sprites.make(document.createElement('canvas'));
    this.pair = new Pair(this.sprites.make(document.createElement('canvas')));
    this.falcon = new Falcon();
    this.eight = new Eight();
    this.studio = band ? null : new Studio(this);
  }
  get time() {
    return this.flock.time;
  }

  layout(w, h, dpr) {
    const view = layout(w, h, dpr, this.name, this.band);
    this.view = view;
    const fill = () => lettering(view.lines, view, view.each);
    let name = fill();
    const room = this.flock.most * FULLEST;
    if (name.length > room) {
      view.each *= name.length / room;
      view.bird = Math.sqrt(view.each / 0.115);
      name = fill();
    }
    // a page without a word of its own has a loose flock
    const air = cloth({ x: w * 0.02, y: h * 0.01, w: w * 0.96, h: h * (view.wide ? 0.5 : 0.36) });
    this.#made = {
      name: name.length
        ? together([drawing(name, { sway: view.sway }), Math.round(Math.max(name.length, room))], [air, 0])
        : cloth({ x: w * 0.12, y: h * 0.12, w: w * 0.62, h: h * 0.44 }, { back: 160 }),
    };
    view.sun = [...view.stop];
    this.marsh.resize(view, dpr);
    const deep = 0.045 * h;
    const tall = deep * 2.4 + view.step;
    this.jetty.canvas = jetty(view.jetty, tall, deep, dpr, '#e8a06c', view.step);
    this.sprites.update(this.jetty);
    Object.assign(this.jetty, {
      x: w - view.jetty,
      y: view.deck - deep,
      w: view.jetty,
      h: tall,
      water: view.water,
    });
    for (const part of [this.pair, this.falcon, this.eight, this.studio]) part?.layout(view);
    this.giant = giantAt(0, view);
    this.big = figure('dog', (time) => this.#giantPose(time), this.giant, {
      lag: 0,
      floor: view.horizon + 10,
    });
    this.#dream = 0;
  }
  #giantPose(time) {
    const { dog, till } = this.#copy?.who === 'dog' && this.u > 2.9 ? { dog: true, ...this.#copy } : {};
    const base = dog && time < till ? (t) => this.pair.pose('dog', t - LATE) : giantPose(this.u);
    const pose = letGo(base, time - this.pair.dropped - LATE)(time);
    return time - this.awake < 1.8 ? { ...pose, shut: [0] } : pose;
  }

  // what the birds are making now
  #making() {
    const { view, flock } = this;
    const kind = this.band ? 'name' : makingAt(this.u);
    if (this.#copy && kind === 'name')
      return (this.#made[`${this.#copy.who} again`] ??= this.#guest(this.#copy.who));
    if (kind === 'studio') return this.studio.making();
    const { w, h, horizon } = view;
    if (kind === 'near') {
      const on = view.wide
        ? { x: w * 0.77, y: h * 0.42, wide: w * 0.29, tall: h * 0.31 }
        : { x: w * 0.5, y: h * 0.26, wide: w * 0.55, tall: h * 0.2 };
      this.#made.near ??= wheel({ ...on, near: h * 0.9 });
    }
    if (kind === 'dog') {
      this.words ??= slot(cloth({ x: 0, y: 0, w, h: horizon }));
      this.#made.dog ??= together(
        [this.big, Math.round(flock.most * 0.6)],
        [this.words, Math.round(flock.most * 0.28)],
        [this.#around(view), 0],
      );
    }
    return this.#made[kind];
  }
  // the rest of them: a loose flock far off, and in a tall window the ground he sits and lies on
  #around(view) {
    const { w, h, wide } = view;
    if (wide) return far(view);
    this.ground = { x: -w * 0.1, y: 0, w: w * 1.2, h: h * 0.05 };
    return cloth(this.ground, { seed: 8, tone: 0.45, deep: 40, back: 0 });
  }
  // one of the two as big as the sky, doing what the small one does
  #guest(who) {
    const { view, flock } = this;
    const { w, h, horizon, wide, short } = view;
    const size = wide
      ? Math.min(h * 0.66, w * 0.42)
      : Math.min(h * (short ? 0.3 : 0.34), w * (who === 'dog' ? 0.74 : 0.8));
    const on = {
      x: w * (wide ? 0.65 : 0.5),
      y: wide ? horizon + h * 0.02 : h * (short ? 0.4 : 0.455),
      size,
      side: who === 'dog' ? -1 : 1,
    };
    const body = figure(who, (time) => this.pair.pose(who, time), on, { lag: LATE });
    return together(
      [body, Math.round(flock.most * 0.93)],
      [cloth({ x: 0, y: h * 0.01, w, h: h * 0.4 }, { seed: 5 }), 0],
    );
  }
  // everybody looks again what they should be making. from: where the news starts
  remake(from = null) {
    if (this.view) this.flock.make(this.#making(), from);
  }

  // one of the small ones was pressed, or acts by himself
  copy(who) {
    const did = this.pair.press(who, this.time);
    this.#copy = { who, till: this.time + COPIES };
    this.sound?.play(who === 'dog' ? 'bark' : 'hello');
    if (did === 'bark') this.sound?.play('mimic', { wait: 0.9 });
    if (who === 'dog' && this.u > CAUGHT && this.u < 3.36) this.drop();
    this.remake(this.pair.middle(who));
  }
  drop() {
    if (!holding(this.time - this.pair.dropped)) return;
    this.pair.drop(this.time);
    this.sound?.play('drop', { wait: LATE + 0.45 });
  }
  // in the morning: a word for the birds to fly, or one of the two
  ask(text) {
    this.#asked = text.trim();
    this.#dream = 0;
  }
  #words() {
    const { view, words, u, time } = this;
    const night = u < 2.72 ? 'chase' : u < 3.6 ? 'evening' : u < 4.4 ? 'night' : 'morning';
    if (!words || (time < this.#dream && night === this.#part)) return;
    this.#dream = time + DREAM;
    this.#part = night;
    const { w, h, wide, each, horizon } = view;
    const deep = wide ? 0.5 : view.short ? 0.11 : 0.2;
    const loose = (this.#made.air ??= cloth(
      { x: w * (wide ? 0.44 : 0), y: h * 0.02, w: w * (wide ? 0.6 : 1), h: horizon * deep },
      { seed: 6, back: wide ? 320 : 60 },
    ));
    if (night === 'night') {
      this.dreaming = ((this.dreaming ?? -1) + 1) % this.dreams.length;
      const box = wide
        ? { x: w * 0.68, y: h * 0.27, w: w * 0.42, h: h * 0.13 }
        : { x: w * 0.5, y: h * (view.short || w >= 700 ? 0.085 : 0.13), w: w * 0.74, h: h * 0.07 };
      words.now = drawing(line(this.dreams[this.dreaming], box, 0.8), {
        sway: 0.7 * view.sway,
      });
    } else if (night === 'morning' && this.#asked) {
      const same = (name) => this.#asked.toLowerCase() === name.toLowerCase();
      const box = wide
        ? { x: w * 0.5, y: h * 0.25, w: w * 0.8, h: h * 0.24 }
        : { x: w * 0.5, y: h * 0.2, w: w * 0.9, h: h * 0.14 };
      if (same(cast.robot)) {
        this.pair.act('robot', 'wave', time, DREAM);
        words.now = figure(
          'robot',
          (t) => this.pair.pose('robot', t),
          wide
            ? { x: w * 0.865, y: horizon + 6, size: Math.min(h * 0.46, w * 0.3) }
            : { x: w * 0.5, y: h * (view.short ? 0.17 : 0.275), size: h * (view.short ? 0.15 : 0.235) },
          { lag: LATE },
        );
      } else if (same(cast.dog)) {
        this.copy('dog');
        words.now = loose;
      } else words.now = drawing(solid(this.#asked, box, view, each * 0.8));
    } else {
      words.now = night === 'evening' && wide ? (this.#made.far ??= far(view)) : loose;
      this.#dream = time + 0.3;
    }
  }

  // the sun, where he has it or where it has rolled
  #sun() {
    const { view, giant, time, u } = this;
    giantAt(u, view, giant);
    const mouth = mouthOf(this.big, time);
    const sun = sunAt(u, view, mouth);
    const t = time - this.pair.dropped - LATE;
    if (!holding(t) && u > CAUGHT && u < 3.36) {
      this.from ??= mouth;
      [sun[0], sun[1]] = fallen(this.from, view.horizon - sun[2] * 0.35, t, view.h * 1.5);
    } else this.from = null;
    return sun;
  }
  step(dt) {
    const { view, pair, flock, u, time } = this;
    pair.u = u;
    if (this.#copy && time > this.#copy.till) this.#copy = null;
    view.sun = this.#sun();
    if (this.ground) this.ground.y = u < 4.42 ? this.giant.y - view.h * 0.03 : view.h * 0.06;
    this.#sink(sunkAt(u, view));
    this.remake();
    this.#words();
    // on a phone small birds make the letters, and larger ones the giants
    const wings = (view.wide || (u < 0.5 && !this.#copy) ? 1 : 1.24) * Math.sqrt(flock.most / flock.count);
    this.wings += (wings - this.wings) * (dt ? Math.min(1, dt * 2) : 1);
    this.studio?.step(dt, time, smooth(1.55, 1.95, u) * (1 - smooth(2.2, 2.45, u)));
    const falcon = this.falcon.step(dt);
    // At rest settle() places each bird directly. Avoid the duplicate flight.
    if (dt) flock.step(dt, falcon);
  }
  // the moon was pressed: he opens one eye
  peek() {
    this.awake = this.time;
    this.sound?.play('sniff');
  }
  // one of the birds near you, or in the crowd, was pressed: the news goes round
  tell(x, y) {
    const from = this.eight.press(x, y, this.time);
    const at = from ? [from.x, from.y] : [x, y];
    this.net.pick(this.view, ...at);
    this.flock.fright(...at, 0.9);
    this.sound?.play('mimic');
  }
  // The last few birds hurry in from the west. Keep the lettering whole
  // throughout the handover from the printed heading to the sky.
  scatter() {
    const { at, go, count, own, late } = this.flock;
    const { w, h } = this.view;
    for (let i = 0; i < count; i++) {
      const k = i * 4;
      if (own[k] > 0.15) continue;
      at[k] -= (0.12 + own[k + 1] * 0.28) * w;
      at[k + 1] -= h * own[k + 2] * 0.16;
      go[k] = 100 + own[k + 3] * 200;
      late[i] = own[k + 3] * 0.3;
    }
  }
  // what a slow machine can do without
  lighten() {
    this.birds.mirrored = 0.5;
    if (this.marsh.every < 4) this.marsh.every++;
    else this.flock.count = Math.max(this.flock.most * 0.6, this.flock.count * 0.9) | 0;
  }
  // the jetty and whoever is on it, so many pixels lower
  #sink(by) {
    const { view, jetty, pair } = this;
    const { duo, deck, water } = view;
    this.sunk = by;
    Object.assign(jetty, { y: deck - 0.045 * view.h + by, water: water + by });
    Object.assign(pair.sprite, { y: deck - duo * 2 + 1 + by, water: water + by });
  }
  // everything where it belongs, at once
  settle() {
    this.pair.stale();
    this.studio?.tiles.settle();
    this.step(0);
    this.flock.settle();
  }

  draw() {
    const { gl, view, time, u, studio, pair } = this;
    const hour = hourAt(u);
    const flash = studio?.flash ?? 0;
    if (flash > 0.01) {
      hour.glow = hour.glow.map((c) => c * (1 + 2.4 * flash));
      hour.sun += flash * 0.6;
    }
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    this.marsh.draw(view, hour, time, this.band ? 0 : ringAt(u) * (studio.featured ? 1 : 0));
    this.birds.draw(view, hour, time, view.bird * this.wings);
    const close = smooth(0.45, 0.8, u) * (1 - smooth(1.25, 1.6, u));
    const some = this.band ? [] : this.eight.birds(time, close);
    const pale = [1, 0.96, 0.86, 1];
    this.net.draw(view, pale);
    if (some.length) this.net.draw(view, [...pale.slice(0, 3), 0.8], this.eight.links(time, close));
    if (pair.paint(time, hour, view.sun)) this.sprites.update(pair.sprite);
    const mist = [...hour.low.map((c) => Math.min(1, c) ** 0.45), 0.1 * hour.haze];
    const tiled = studio?.sprites ?? [];
    this.sprites.draw(
      this.sunk < view.h * 0.29 ? [this.jetty, pair.sprite, ...tiled] : tiled,
      view,
      mist,
      time,
    );
    const carriers = studio?.carriers ?? [];
    if (carriers.length)
      this.net.draw(
        view,
        [0.1, 0.08, 0.1, 0.7],
        studio.tiles.threads(carriers).map((t) => [...t, carriers[0].show]),
      );
    const list = [...some, ...carriers];
    if (this.falcon.show > 0) list.push(this.falcon.bird(time));
    this.near.draw(list, view, hour);
  }
}
