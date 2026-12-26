/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Which machine is drawing, and the moment one takes over from another: a ring that opens around the ball just as it is hit. Inside it is the new machine, outside
// the old one, and the ball never notices.
import { AGES } from './ages.js';
import { clamp, fit, mix, smooth } from './place.js';

const OPEN = 1.15; // seconds for the ring to cross the window
const PATIENCE = 0.85; // how long to wait for the next hit
const SLOW = 0.03; // seconds a picture: more than this, and it gets fewer dots
const LIMIT = 55; // milliseconds a picture at the fewest dots: more than this, and the machine is not for this computer
const LAST = AGES.length - 1;

export class Show {
  constructor(stage, rally, view) {
    Object.assign(this, { stage, rally, view });
    this.made = []; // the machines that are ready, by number
    this.asked = [];
    this.finer = AGES.map(() => 1);
    this.poor = 99; // the first machine that turned out to be too much for this one
    this.age = this.want = 0;
    this.ring = null;
    this.waited = 0;
    this.pace = 0;
    this.fan = null; // the ages side by side: see fanOut()
    this.seen = [];
    this.fold(view);
    rally.on((what, at) => (what === 'hit' || what === 'drop') && this.moment(at.x, at.z));
  }

  // The machine that will really draw age i: itself, or the best one before it that can
  who(i) {
    for (let k = Math.min(i, this.poor - 1); k >= 0; k--) if (this.made[k]) return k;
    return 0;
  }
  can(i) {
    return !(AGES[i].card && this.stage.plain) && i < this.poor;
  }
  async prepare(i) {
    if (i < 0 || i > LAST || !this.can(i)) return;
    return (this.asked[i] ??= this.build(i));
  }
  async build(i) {
    const { stage } = this;
    const before = stage.programs.length;
    const m = await AGES[i].make(stage.plain ? null : stage);
    const mine = stage.programs.slice(before);
    // the graphics card builds its programs beside us: nothing is shown until they are done
    while (!mine.every((p) => stage.built(p))) await new Promise((r) => setTimeout(r, 40));
    m.size(this.view, this.finer[i]);
    if (AGES[i].least && !this.patient) this.judge(m, i);
    this.made[i] = m;
    this.done?.(i);
  }
  // Before one of the heavy machines is used at all: how fast is it here? It gets as many dots as will go, or stays switched off
  judge(m, i) {
    const { view, rally, stage } = this;
    const { least } = AGES[i];
    const scene = { view, rally, t: 0 };
    const time = () => {
      const began = performance.now();
      m.draw(scene);
      stage.finish();
      return performance.now() - began;
    };
    let ms;
    if (m.trial) ms = (m.trial(scene) * view.W * view.H * (stage.dpr * least) ** 2) / 1e6;
    else {
      m.size(view, least);
      time(); // the first picture is always late
      ms = Math.min(time(), time());
    }
    if (ms > LIMIT) return this.give(i);
    this.finer[i] = clamp(least * Math.sqrt(14 / ms), least, 1);
    m.size(view, this.finer[i]);
  }
  give(i) {
    this.poor = Math.min(this.poor, i);
    this.halves = null;
  }
  resize(view) {
    this.view = view;
    this.seen = [];
    this.made.forEach((m, i) => m?.size(view, this.finer[i]));
    this.fold(view);
  }

  // the page has come to age i
  ask(i, now = false) {
    this.want = i;
    this.prepare(i);
    this.prepare(i + 1);
    if (now) this.jump(i);
  }
  jump(i) {
    this.age = this.want = i;
    this.ring = null;
    this.fresh = true;
  }
  // where the ball is on the screen, as this age sees it
  spot(i, x = this.rally.ball.x, z = this.rally.ball.z) {
    const { view } = this;
    return (AGES[i].flat ? view.flat(x, z) : view.see(x, 0.17, z)).slice(0, 2);
  }
  moment(x, z) {
    if (this.want === this.age || this.ring || this.fan || !this.ready(this.want)) return;
    this.open(x, z);
  }
  ready(i) {
    return !!this.made[i] || !this.can(i) || this.waited > 4;
  }
  open(x, z) {
    const { view, age, want } = this;
    const old = this.who(age);
    const [ox, oy] = this.spot(old, x, z);
    const far =
      Math.max(...[0, view.W].flatMap((a) => [0, view.H].map((b) => Math.hypot(a - ox, b - oy)))) + 20;
    this.ring = { from: age, to: want, x: ox, y: oy, t: 0, far, r: 0 };
    this.waited = 0;
    this.fresh = true;
    this.turned?.(this.ring);
  }

  step(dt) {
    const { ring } = this;
    if (ring) {
      ring.t += dt / OPEN;
      ring.r = ring.far * ring.t ** 1.7 + 14 * smooth(0, 0.08, ring.t);
      if (ring.t >= 1) {
        this.age = ring.to;
        this.ring = null;
        this.landed?.(this.age);
      }
    } else if (this.want !== this.age && !this.fan) {
      this.waited += dt;
      if (this.waited > PATIENCE && this.ready(this.want)) this.open(this.rally.ball.x, this.rally.ball.z);
    } else this.waited = 0;
  }

  // a picture that stands still can go on getting better for a while
  get rough() {
    return !this.ring && !this.fan && this.made[this.who(this.age)].laid < 64;
  }

  // too slow? fewer dots. Still too slow at the fewest? Then this is as far as this machine gets.
  watch(dt) {
    const i = this.who(this.age);
    if (this.ring || this.fan || document.hidden || !AGES[i].card) return (this.pace = 0);
    this.pace = this.pace ? mix(this.pace, dt, 0.06) : 0.016;
    this.since = (this.since ?? 0) + 1;
    if (this.since < 45 || this.pace < SLOW) return;
    const { pace } = this;
    this.since = 0;
    this.pace = 0.016;
    const least = AGES[i].least ?? 1;
    if (this.finer[i] > least) {
      this.finer[i] = Math.max(least, this.finer[i] * clamp(Math.sqrt(0.02 / pace), 0.5, 0.85));
      this.made[i].size(this.view, this.finer[i]);
      this.fresh = true;
    } else if (i > 6 && pace * 1000 > LIMIT) this.give(i);
  }

  // lift: how far the name is out of the way, in each age
  draw(scene, lift) {
    const { stage, ring, rally } = this;
    if (this.fan) return this.drawFan(scene, lift);
    const old = this.who(this.age);
    const jump = this.fresh;
    this.fresh = false;
    if (!ring) {
      stage.show(
        this.made[old].draw({ ...scene, lift: lift[this.age], jump: scene.jump ?? jump }),
        {},
        rally.t,
      );
      return;
    }
    const next = this.who(ring.to);
    const k = smooth(0, 0.75, ring.t);
    if (next === old)
      return stage.show(
        this.made[old].draw({ ...scene, lift: mix(lift[this.age], lift[ring.to], k) }),
        {},
        rally.t,
      );
    // The two do not put the ball on quite the same dot. The old picture gives way, the new one starts a little aside and slides home: one ball.
    const [a, b] = [this.spot(old), this.spot(next)];
    const off = [b[0] - a[0], b[1] - a[1]];
    const near = 1 - k;
    stage.show(
      this.made[old].draw({ ...scene, lift: lift[this.age] }),
      { shift: off.map((v) => -v * k) },
      rally.t,
    );
    stage.show(
      this.made[next].draw({ ...scene, lift: lift[ring.to], jump }),
      {
        ring: [ring.x, ring.y, ring.r],
        rim: [...AGES[next].rim, 1 - smooth(0.7, 1, ring.t)],
        shift: off.map((v) => v * near),
      },
      rally.t,
    );
  }

  // All ten at once. open: 0 the last one has the window to itself, 1 a strip for each. close: 1 the first one has it back.
  fanOut(open, close) {
    this.fan = open > 0 ? { open, close } : null;
    if (this.fan) this.prepareFan();
  }
  /* A tall screen is too narrow for ten: there the strips stand in two rows, one word to a row, and each row is a picture of its own: the same moment twice.
     Those pictures are half as high, so they need machines of their own. */
  prepareFan() {
    return (this.fans ??= (async () => {
      for (let i = 0; i <= LAST; i++) await this.prepare(i);
      while (this.halves) {
        const i = this.halves.made.findIndex((m, k) => !m && this.can(k));
        if (i < 0) break;
        this.halves.made[i] = this.half(i, await AGES[i].make(this.stage.plain ? null : this.stage));
        await new Promise((r) => setTimeout(r, 30));
      }
    })());
  }
  half(i, m) {
    m.size(this.halves.views[+(i > 5)], this.finer[i]);
    return m;
  }
  fold(view) {
    const views =
      view.tall > 0.5 && !this.stage.plain && this.poor > LAST
        ? [0, 1].map((word) => fit(view.W, view.H / 2, { strips: true, word }))
        : null;
    this.halves = views && { views, made: this.halves?.made ?? AGES.map(() => null) };
    this.halves?.made.forEach((m, i) => m && this.half(i, m));
    if (views) this.fans = null; // some may still be missing
  }
  get whole() {
    return this.halves
      ? this.halves.made.every((m, i) => m || !this.can(i))
      : AGES.every((_, i) => this.made[i] || !this.can(i));
  }
  drawFan(scene, lift) {
    const { view, stage, rally, fan, halves } = this;
    const { W, H } = view;
    const count = AGES.length;
    this.turnOf = (this.turnOf ?? 0) + 1;
    const jump = this.fresh;
    this.fresh = false;
    if (halves) {
      const base = fan.close > 0 ? 0 : LAST;
      if (fan.open < 1 || fan.close > 0)
        stage.show(this.made[this.who(base)].draw({ ...scene, lift: lift[base], jump }), {}, rally.t);
      const same = rally.as(halves.views[0]);
      const late = (k, i) => smooth(0, 1, clamp(k * 1.9 - i * 0.1));
      for (let i = 0; i < count; i++) {
        const row = +(i > 5);
        const v = halves.views[row];
        const n = i - row * 6;
        const m = halves.made[i];
        const k = late(fan.open, i) * (1 - late(fan.close, count - 1 - i));
        if (!m || k <= 0) continue;
        const [from, to] = [v.cuts[n], v.cuts[n + 1]];
        const slow = !AGES[i].card && i > 0;
        if (!slow || !this.seen[i] || jump || this.turnOf % 4 === i % 4)
          this.seen[i] = m.draw(
            { ...scene, view: v, rally: same, lift: 0, bare: 0, jump },
            AGES[i].card ? { from, to } : {},
          );
        stage.show(
          this.seen[i],
          { from, to, box: { y: row ? H - (k * H) / 2 : ((k - 1) * H) / 2, h: H / 2 } },
          rally.t,
        );
      }
      return;
    }
    const cuts = view.cuts.map((c, i) => {
      if (!i) return 0;
      if (i === count) return W;
      const a = smooth(0, 1, clamp(fan.open * 1.6 - ((count - i) / count) * 0.6));
      const b = smooth(0, 1, clamp(fan.close * 1.6 - ((count - i) / count) * 0.6));
      return mix(c * a, W, b);
    });
    for (let i = 0; i < count; i++) {
      const [from, to] = [cuts[i], cuts[i + 1]];
      if (to - from < 0.5) continue;
      const k = this.who(i);
      const m = this.made[k];
      // the old machines take turns: four of them at full speed would be too much for one processor
      const slow = !AGES[k].card && k > 0;
      if (!slow || !this.seen[k] || jump || this.turnOf % 4 === k % 4 || to - from > W * 0.5)
        this.seen[k] = m.draw({ ...scene, lift: lift[LAST], jump }, AGES[k].card ? { from, to } : {});
      stage.show(this.seen[k], { from, to }, rally.t);
    }
  }
}
