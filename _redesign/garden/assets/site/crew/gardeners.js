/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch at work. Each stop has a job for both, written as a script; between stops they walk, ride or run to the next one.
import { clamp, mix } from '../kit/shape.js';
import { Path } from '../kit/geo.js';
import { makeBotch } from './botch.js';
import { makeFetch } from './fetch.js';
import { Mess } from './mess.js';
import { pottery } from './pottery.js';
import { Sled } from './sled.js';
import { REACH, Tool } from './tool.js';
import { Walker, until } from './walker.js';

const PAUSE = 2.4, // how long your own scratches are left alone
  RAKE = 0.56; // half the width of his rake

export class Gardeners {
  constructor(w, S, plan) {
    Object.assign(this, { w, S, plan });
    const clay = pottery(w.sand.u.uSnow),
      k = w.band ? 0.95 : w.phone ? 1.06 : 1.25;
    this.botch = new Walker(w, makeBotch(w, clay), k);
    this.fetch = new Walker(w, makeFetch(w, clay), k * 1.1);
    this.botch.other = this.fetch;
    this.tool = new Tool(w, S, this.botch);
    this.mess = new Mess(w);
    this.sled = new Sled(w, S);
    this.fetch.tread = (x, z, far) => this.tracks(x, z, far);
    this.since = 0;
    this.scripts = [];
    this.stops = []; // for every stop { botch: function* , fetch: function* }
    this.stop = -1;
    this.called = false;
    this.dug = null; // sand flying from his feet: (x, z, dx, dz)
  }
  get puppets() {
    return [this.botch.puppet.group, this.fetch.puppet.group];
  }

  /* what Fetch leaves behind: ruffled sand and four paws */
  tracks(x, z, far) {
    const { w, fetch } = this;
    if (fetch.up != null || Math.abs(w.lift(x, z)) > 0.03 || !w.near(z, w.deep * 0.75)) return;
    this.since += far;
    const step = fetch.puppet.now === 'run' ? 0.62 : 0.5;
    if (this.since < step) return;
    this.since = 0;
    const a = fetch.face,
      c = Math.cos(a),
      s = Math.sin(a),
      k = fetch.size,
      wild = fetch.puppet.now === 'run';
    if (wild) {
      const wide = w.tall ? 0.28 : 0.44;
      w.sand.mark(x, z, a, wide, wide, 3, 0.85, w.random());
      this.dug?.(x, z, -s, -c);
    }
    for (const [i, e] of [
      [-1, 0.2],
      [1, 0.12],
      [-1, -0.2],
      [1, -0.28],
    ])
      w.sand.mark(
        x + (i * 0.17 * c + e * s) * k,
        z + (-i * 0.17 * s + e * c) * k,
        a + (w.random() - 0.5) * 0.4,
        0.13 * k,
        0.13 * k,
        1,
        1,
        0,
      );
    if (this.trail) this.mess.add(this.trail, x, z);
    w.sound.play('paws', { gain: wild ? 0.8 : 0.4, pan: x / w.span, gap: 0.08 });
  }

  /* you, with a rake */
  yours = {
    started: () => (this.mine = this.mess.begin(PAUSE)),
    drawn: (x, z) => this.mine && this.mess.add(this.mine, x, z),
    dropped: () => (this.mine = null),
  };
  press(p) {
    const on = (who) =>
      who.puppet.group.visible && Math.hypot(p.x - who.x, p.z - 0.5 - who.z) < 0.8 * who.size;
    if (on(this.fetch)) return (this.call(), true);
    if (!on(this.botch)) return false;
    this.greeted = 2.2;
    this.w.sound.play('hello', { pan: p.x / this.w.span });
    return true;
  }
  call() {
    this.called = true;
    this.w.sound.play('bark', { pan: this.fetch.x / this.w.span });
  }

  /* scripts they share */
  // rake over everything that isn't right, from where it began to where it ends
  *repair() {
    const { botch, tool, mess, w } = this;
    let p = mess.next();
    if (!p) return;
    const side = p.x > botch.x ? -1 : 1,
      out = REACH * botch.size;
    let dx = side * 0.45,
      dz = -0.9;
    tool.up();
    yield* botch.go(p.x + dx * out, Math.max(this.top, p.z + dz * out), { pace: 3.4 });
    let x = p.x,
      z = p.z;
    tool.down(x, z);
    yield* until(() => tool.foot.distanceTo(tool.want.foot) < 0.25, 0.7);
    while ((p = mess.next())) {
      const dt = yield,
        l = Math.hypot(p.x - x, p.z - z);
      if (l > 2.6) break; // too far to reach: lift it and walk
      const pace = clamp(mess.left / 3.4, 1.9, 5.4),
        go = Math.min(l, pace * dt),
        a = Math.atan2(p.x - x, p.z - z);
      x += Math.sin(a) * go;
      z += Math.cos(a) * go;
      w.sand.mark(x, z, a, go + 0.5, RAKE, 5, 1, 0);
      mess.heal(x, z, RAKE - 0.1);
      tool.down(x, z);
      w.sound.play('rake', { gain: 0.5, pan: x / w.span, gap: 0.1 });
      // he walks backwards in front of it, more or less facing you
      const k = 1 - Math.exp(-dt * 2.2);
      dx = mix(dx, Math.sin(a) * 0.75, k);
      dz = mix(dz, Math.cos(a) * 0.45 - 0.75, k);
      this.stepBack(x, z, dx, dz, out, pace, dt);
    }
    tool.plant();
    botch.pose('stand');
  }
  stepBack(x, z, dx, dz, out, pace, dt) {
    const { botch, w } = this,
      n = Math.hypot(dx, dz) || 1,
      low = Math.max(z + (dz / n) * out, this.top), // his head stays off the links at the top
      side = Math.sqrt(Math.max(0.1, out * out - (low - z) ** 2)),
      [tx, tz] = w.clear(
        low > z + (dz / n) * out ? x + (Math.sign(botch.x - x) || 1) * side : x + (dx / n) * out,
        low,
        0.3,
      ),
      mx = tx - botch.x,
      mz = tz - botch.z,
      far = Math.hypot(mx, mz),
      go = Math.min(far, (pace + 1.2) * dt * clamp(far * 3));
    if (far > 0.01) botch.move((mx / far) * go, (mz / far) * go, 0.3);
    botch.turn(botch.towards(x, z), dt, 7);
    botch.pose('work').look(null);
  }
  // through the sand at full speed, along these places
  *dash(places, pace = 7.4) {
    const { fetch, w } = this,
      path = new Path([[fetch.x, 0, fetch.z], ...places.map(([x, z]) => [x, 0, z])]);
    this.trail = this.mess.begin(0.35);
    this.called = false;
    w.sound.play('bark', { pan: fetch.x / w.span, gain: 0.7 });
    yield* fetch.follow(path, { pace });
    fetch.pose('stand');
    this.trail = null;
  }

  /* one moment. goal: how far down the sand has to be raked by now */
  step(dt, goal) {
    const { w, botch, fetch, sled, tool } = this,
      stop = Math.round(w.u);
    if (w.near(sled.at, w.deep * 3) || goal > sled.at) sled.step(dt, goal);
    if (stop !== this.stop) this.arrive(stop);
    if (sled.moving) {
      sled.riders(botch, fetch, dt);
      this.scripts = [];
      tool.up();
    } else {
      if (!this.scripts.length) this.start();
      const over = this.scripts.filter((s) => s.next(dt).done);
      this.scripts = this.scripts.filter((s) => !over.includes(s));
    }
    this.greet(dt);
    for (const who of [botch, fetch]) who.step(dt);
    sled.tie(fetch);
    tool.step(dt);
    botch.puppet.grow();
  }
  // wave to whoever pressed him
  greet(dt) {
    if (!(this.greeted > 0)) return;
    this.greeted -= dt;
    if (this.tool.how === 'down') return;
    this.botch.pose(this.stop === this.w.stops - 1 && this.stop ? 'perchwave' : 'wave').look(null);
    if (this.greeted <= 0) this.botch.pose('stand');
  }
  arrive(stop) {
    this.stop = stop;
    this.top = stop
      ? this.w.z(stop) - this.w.deep * 0.33
      : (this.plan.spots.name?.top ?? 0) + 1.5 * this.botch.size; // no further up than this
    this.mess.clear();
    this.trail = this.mine = null;
    this.scripts = [];
    for (const who of [this.botch, this.fetch]) {
      who.feel(null).look(null);
      who.glance = null;
    }
  }
  start() {
    const job = this.stops[this.stop];
    this.botch.up = this.fetch.up = null;
    this.tool.gone = this.tool.sweeps = false;
    this.scripts = job ? [job.botch.call(this), job.fetch.call(this)] : [];
    for (const s of this.scripts) s.next();
  }
}
