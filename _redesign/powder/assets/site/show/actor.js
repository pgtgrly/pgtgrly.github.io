/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One of the crew: a body, how it is drawn, and everything that can happen to it. What it does all day is written in crew.js.
import { clamp, mix } from '../kit/shape.js';
import { M } from '../look/stuff.js';
import { Body } from './body.js';
import { SHEDS } from './forms.js';

const KEEPS_FOR = 15; // seconds until they drift back to their own grains
const LIES = 1.7; // seconds in a heap before they get up
const REACH = 210; // cells a poured grain can fall and still land on them

const ease = (now, to, by) => now + (to - now) * by;

export class Actor {
  pose = {};
  want = {};
  busy = null; // what they are in the middle of: { t, long, play }
  cold = 0; // seconds they are still frozen
  since = 99; // seconds since anything was poured on them
  glad = 0;
  hit = null; // something on its way down to them
  away = false; // not here at the moment
  /* shape: a module with draw, OWN, TALL and STAND. home: { x, ground(x), unit } in cells */
  constructor(who, shape, home) {
    Object.assign(this, { who, shape, ground: home.ground, unit: home.unit, x: home.x, goal: home.x });
    this.body = new Body(shape.OWN, home.unit, shape.TALL);
    this.body.flip = !!home.flip;
    this.pose = { ...shape.STAND };
    this.seed = who.length * 1.7 + home.x * 0.01;
    this.time = this.seed;
    this.speed = 0;
  }
  get foot() {
    return this.ground(this.x) + 3 * this.unit;
  }
  get top() {
    return this.foot - this.shape.TALL * this.unit;
  }
  over(x, y, wide = 0.5) {
    return Math.abs(x - this.x) < this.shape.TALL * this.unit * wide && y > this.top - 8 && y < this.foot + 6;
  }

  /* somebody pours at x, y. It lands on them a moment later, if they are under it */
  pour(tool, hue, x, y) {
    if (this.away || this.heap || this.hit || y > this.foot) return;
    const above = this.top - y;
    if (Math.abs(x - this.x) > this.shape.TALL * this.unit * 0.42 || above > REACH) return;
    this.hit = { tool, hue, wait: Math.max(0, above) / 260 };
  }
  get heap() {
    return this.body.heap;
  }
  #land(grains, say) {
    const { tool, hue } = this.hit;
    this.hit = null;
    this.since = 0;
    const was = this.body.form;
    if ((was === 'powder' && (tool === 'fire' || tool === 'lava')) || (was === 'fire' && tool === 'powder')) {
      this.body.become('own');
      grains.act('pour', this.x, this.top + 30, 22, M.fire, 0.5);
      grains.wind(this.x, this.foot, 90 * this.unit, { strong: 1, long: 0.25, out: true });
      say('pop', this.x);
      return this.crumble(Math.random() < 0.5 ? -40 : 40);
    }
    if (!this.body.become(tool, hue)) return;
    say(`turn-${tool}`, this.x);
    this.glad = 0.9;
    this.cold = tool === 'frost' ? 2.6 : 0;
  }
  crumble(push = 0) {
    if (this.away || this.heap) return;
    this.busy = null;
    this.cold = 0;
    this.body.crumble((x) => this.ground(x) - this.foot + 3 * this.unit, push);
  }

  /* one step. grains: to drip and shine. say(noise, x). gravity in cells */
  step(dt, grains, say, gravity) {
    this.time += dt;
    this.since += dt;
    this.glad = Math.max(0, this.glad - dt);
    if (this.hit && (this.hit.wait -= dt) <= 0) this.#land(grains, say);
    if (this.since > KEEPS_FOR && this.body.form !== 'own') this.body.become('own');
    this.body.turned = Math.min(1, this.body.turned + dt / 0.55);
    if (this.heap && !this.heap.up && (this.heap.age < LIES || this.heap.goes)) return this.#lie(dt, gravity);
    if (this.cold > 0) {
      this.cold -= dt;
      if (this.cold <= 0) {
        grains.act('pour', this.x, this.top + this.shape.TALL * this.unit * 0.5, 26 * this.unit, M.snow, 0.4);
        say('crack', this.x);
      }
    } else this.#walk(dt);
    if (this.busy && (this.busy.t += dt) > this.busy.long) this.busy = null;
    for (const [key, v] of Object.entries(this.want)) this.#toward(key, v, dt);
    this.#show(dt, say);
    if (!this.heap) this.#shed(dt, grains);
  }
  #toward(key, v, dt) {
    const now = this.pose[key];
    const by = 1 - Math.exp(-dt * (key === 'look' ? 9 : 11));
    if (typeof v === 'string') this.pose[key] = v;
    else if (Array.isArray(v))
      this.pose[key] = v.map((n, i) =>
        Array.isArray(n) ? n.map((m, j) => ease(now?.[i]?.[j] ?? m, m, by)) : ease(now?.[i] ?? n, n, by),
      );
    else this.pose[key] = ease(now ?? v, v, by);
  }
  #walk(dt) {
    const far = this.goal - this.x;
    const top = (this.hurry ? 190 : 80) * this.unit;
    const want = Math.abs(far) < 2 ? 0 : clamp(far * 4, -top, top);
    this.speed += (want - this.speed) * Math.min(1, dt * 8);
    this.x += this.speed * dt;
    const quick = Math.abs(this.speed) / (95 * this.unit);
    if (Math.abs(this.speed) > 6 * this.unit) this.body.flip = this.speed < 0;
    this.pose.step = (this.pose.step ?? 0) + (Math.abs(this.speed) / this.unit) * dt * 0.115;
    this.pose.gait = Math.min(1, quick * 1.2);
  }
  #show(dt, say) {
    const { body, pose } = this;
    body.x = this.x;
    body.foot = this.foot;
    const blink = this.time % 4.1 > 3.95;
    const how =
      this.cold > 0 ? 'wide' : this.glad > 0 ? 'happy' : blink && pose.how === 'open' ? 'shut' : pose.how;
    this.marks = this.shape.draw(body, { ...pose, how, sway: Math.sin(this.time * 1.9) * 1.6 });
    if (this.heap && body.gather(dt)) say(this.who === 'fetch' ? 'bark' : 'hello', this.x);
  }
  /* nothing but a heap, with two eyes on top that look about */
  #lie(dt, gravity) {
    const { body } = this;
    body.x = this.x;
    body.foot = this.foot;
    const top = body.fall(dt, gravity);
    if (body.heap.age < 0.3 || body.heap.goes) return;
    const look = Math.sin(body.heap.age * 5) * 5;
    const fetch = this.who === 'fetch';
    const [gap, w, h] = fetch ? [7, 4.6, 12] : [12.5, 7.4, 19];
    for (const s of [-1, 1]) {
      const y = -top - h * 0.3;
      const open = body.heap.age % 0.9 > 0.12 ? h : 2;
      body.place(0, 0);
      body.block('screen', s * gap + look - w, y - h * 0.7, w * 2, h * 1.4, w * 0.8);
      body.block('glow', s * gap + look * 1.3 - w / 2, y - open / 2, w, open, w * 0.4);
    }
  }
  #shed(dt, grains) {
    const drip = SHEDS[this.body.form];
    if (!drip || this.since < 0.4) return;
    const [stuff, often, where] = drip;
    if (Math.random() > often * dt * mix(1, 0.25, clamp(this.since / KEEPS_FOR))) return;
    const wide = this.shape.TALL * this.unit * 0.2;
    const y = mix(this.top, this.foot, where) - (where < 0.3 ? 6 * this.unit : 0);
    grains.act(
      'pour',
      this.x + (Math.random() - 0.5) * 2 * wide,
      y,
      2.4,
      stuff,
      0.7,
      stuff === M.sand ? this.body.hue : 0,
    );
  }
}
