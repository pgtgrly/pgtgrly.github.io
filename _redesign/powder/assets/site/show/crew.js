/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, and Fizz when the letters are his: where they are on the page and what they do all day.
import { clamp, mix } from '../kit/shape.js';
import { BODIES } from '../look/chem.js';
import { M } from '../look/stuff.js';
import { guest } from '../speller.js';
import { Actor } from './actor.js';
import * as botch from './botch.js';
import * as fetch from './fetch.js';
import * as fizz from './fizz.js';

const DOWN = [0.3, 0.1];
const MUG = [0.5, 1.75];
const rand = (a, b) => mix(a, b, Math.random());

export class Crew {
  all = [];
  told = 9; // seconds since somebody poured something in the studio's chamber
  pointer = null;
  constructor(grains, say) {
    Object.assign(this, { grains, say });
  }
  load(page, grid) {
    const { W, S, caves, tall, spot } = page;
    const small = 0.5 * (tall ? 0.95 : 1) * S;
    const under = (from, to) => grounds(grid, from, to);
    this.all = [];
    this.S = S;
    const add = (room, who, shape, home) => {
      const a = Object.assign(new Actor(who, shape, home), { room });
      this.all.push(a);
      return a;
    };
    if (page.band) return;
    const [name, shop, green, dark, last] = caves;
    if (name) {
      const x = tall ? W * 0.16 : page.slabs[0].x1 - 74 * S;
      const y = tall ? mix(name.y0, name.y1, 0.875) : page.slabs[0].y0;
      add(0, 'fetch', fetch, { x, unit: small * (tall ? 0.95 : 1.1), ground: under(y - 14, y + 40) }).job =
        this.#wait;
    }
    if (shop) this.#studio(add, page, shop, under(mix(shop.y0, shop.y1, 0.86), shop.y1 + 40), spot);
    const bar = grid.marks.talks?.[tall ? 0 : 2]; // he sits on the foot of the L, or up on the T
    if (green && bar)
      add(2, 'fetch', fetch, {
        x: mix(bar.x0, bar.x1, tall ? 0.45 : 0.64),
        unit: small * (tall ? 1.05 : 0.8),
        ground: under(tall ? bar.y0 - 4 : mix(bar.y0, bar.y1, 0.5), bar.y1),
      }).job = this.#wait;
    if (dark)
      add(3, 'fetch', fetch, {
        x: W * (tall ? 0.33 : 0.41),
        unit: small,
        ground: under(mix(dark.y0, dark.y1, 0.82), dark.y1 + 40),
      }).job = this.#sleep;
    if (last && grid.hills) {
      const { x, y } = grid.hills.island;
      const ground = under(y - 12, y + 60);
      add(4, 'botch', botch, { x: x - 30 * S, unit: small * 0.92, ground }).job = this.#gaze;
      add(4, 'fetch', fetch, { x: x + 33 * S, unit: small * 0.92, ground, flip: true }).job = this.#gaze;
    }
  }
  #studio(add, page, cave, ground, spot) {
    const { W, tall, vh, C } = page;
    const unit = Math.min(1, (tall ? (cave.y1 - cave.y0) * 0.155 : (vh / C) * 0.23) / botch.TALL);
    this.botch = add(1, 'botch', botch, { x: W * (tall ? 0.8 : 0.905), unit, ground, flip: true });
    this.botch.job = this.#host;
    this.fetch = add(1, 'fetch', fetch, { x: W * (tall ? 0.36 : 0.68), unit: unit * 0.98, ground });
    this.fetch.job = this.#play;
    this.run = [W * (tall ? 0.16 : 0.62), this.botch.x - 106 * unit]; // how far Fetch may go
    this.fizz = null;
    if (guest !== 'fizz' || !spot.fizz) return;
    const r = spot.fizz;
    this.fizz = add(1, 'fizz', fizz, {
      x: (r.x0 + r.x1) / 2,
      unit: (r.y1 - r.y0) / fizz.TALL,
      ground: tall ? () => r.y1 : ground,
    });
    this.fizz.job = this.#waddle;
  }

  /* ---- what the visitor and the others do to them ---- */
  pour(tool, hue, x, y, room) {
    for (const a of this.all) if (a.room === room) a.pour(tool, hue, x, y);
    if (room !== 1) return;
    this.told = 0;
    this.toldAt = x;
  }
  /* a tap right on somebody */
  greet(x, y) {
    const a = this.all.find((b) => !b.away && !b.heap && b.over(x, y, 0.4));
    if (!a) return false;
    a.glad = 1.2;
    a.busy = { t: 0, long: 1.2, play: 'hello' };
    this.say(a.who === 'fetch' ? 'bark' : 'hello', a.x);
    return true;
  }
  /* Botch throws a flame. Hands back how long it takes to get there */
  throwFlame(x, y) {
    const a = this.botch;
    if (!a?.marks || a.heap) return false; // nobody has seen him yet, or he is a heap of sand
    a.busy = { t: 0, long: 1.6, play: 'throw' };
    this.flame = { t: -0.55, long: 0.75, to: [x, y], from: null };
    this.say('whoosh', a.x, { wait: 0.5 });
    return true;
  }
  /* a bang at x: everybody in the chamber falls apart */
  blast(x) {
    for (const a of this.all) if (a.room === 1) a.crumble((a.x > x ? 1 : -1) * 70 * this.S);
  }
  /* Fetch digs at his place until the letters come up; then `found` is called */
  dig(x, found) {
    const a = this.fetch;
    if (!a || a.heap) return found();
    this.errand = { x, found, t: 0 };
  }
  shy(gone, atOnce) {
    this.errand = null;
    this.flame = null;
    if (this.botch?.busy?.play === 'throw') this.botch.busy = null;
    const a = this.fizz;
    if (a && atOnce) {
      a.away = gone;
      a.body.heap = null;
      return;
    }
    if (!a || gone === (a.away || !!a.heap?.goes)) return;
    if (gone) {
      a.crumble();
      if (a.heap) Object.assign(a.heap, { goes: true, up: 0 });
    } else {
      a.away = false;
      a.body.heap = null;
      a.step(0.001, this.grains, this.say, 1);
      a.crumble();
      while (a.heap.age < 3) a.body.fall(0.04, 520 * this.S);
    }
  }

  /* ---- every step ---- */
  step(dt, { top, bottom, bomb }) {
    this.told += dt;
    this.bomb = bomb;
    const seen = this.all.filter((a) => !a.away && a.foot > top - 20 && a.top < bottom + 20);
    for (const a of seen) {
      this.#watch(a);
      a.want.how = 'open';
      a.job?.call(this, a, dt);
      a.step(dt, this.grains, this.say, 520 * this.S);
      if (a.heap?.goes && a.heap.age > 2.2) a.away = true;
    }
    this.#fly(dt);
    this.grains.bodies = seen.filter((a) => !a.away).slice(0, BODIES).map((a) => a.body); // prettier-ignore
  }
  /* they look at the pointer, or at what is falling, or just about */
  #watch(a) {
    const p = this.pointer;
    let to = [Math.sin(a.time * 0.7) * 0.7, Math.sin(a.time * 0.43) * 0.4];
    if (p && Math.hypot(p.x - a.x, p.y - a.top) < 420) {
      const d = Math.hypot(p.x - a.x, p.y - a.top) + 40;
      to = [(p.x - a.x) / d, (p.y - a.top) / d];
    }
    const s = a.body.flip ? -1 : 1;
    const by = a.who === 'botch' ? [5.5, 4.5] : a.who === 'fetch' ? [3, 2.4] : [2, 2];
    a.want.look = [to[0] * by[0] * s, to[1] * by[1]];
  }
  #fly(dt) {
    const f = this.flame;
    if (!f) return;
    f.t += dt;
    if (f.t < 0) return;
    f.from ??= [
      this.botch.x + this.botch.marks.wick[0] * this.botch.unit,
      this.botch.foot + this.botch.marks.wick[1] * this.botch.unit,
    ];
    const t = clamp(f.t / f.long);
    const x = mix(f.from[0], f.to[0], t);
    const y = mix(f.from[1], f.to[1], t) - Math.sin(t * Math.PI) * 46 * this.S;
    this.grains.act('pour', x, y, 4.5 * this.S, M.fire, 0.85);
    if (t === 1) this.flame = null;
  }

  /* ---- their jobs. Each says what the pose should be; the actor gets there by itself ---- */
  /* Botch: coffee, mostly. He lights the fuse and then wishes he had not */
  #host(a) {
    const w = a.want;
    const play = a.busy?.play;
    const wave = Math.sin(a.time * 9) * 0.35;
    const sip = a.time % 11 > 9.2;
    w.arms = [DOWN, sip ? [1.15, 2.35] : MUG];
    w.bob = Math.sin(a.time * 1.7) * 0.8;
    w.lean = 0;
    w.nod = Math.sin(a.time * 0.9) * 0.03;
    w.squat = 0;
    w.mug = 1;
    if (sip) w.how = 'shut';
    if (play === 'hello')
      Object.assign(w, { arms: [[2.2, 2.7 + wave], MUG], bob: -Math.abs(Math.sin(a.busy.t * 9)) * 5 });
    if (play === 'throw') {
      const up = a.busy.t < 0.55;
      Object.assign(w, {
        nod: up ? 0.28 : -0.24,
        arms: [up ? [0.9, 0.4] : [2.3, 2.6], MUG],
        squat: up ? 0.6 : 0,
      });
    }
    if (this.bomb.burning > 0) {
      w.how = 'wide';
      const near = this.bomb.burning < 1.7;
      if (near) Object.assign(w, { how: 'shut', arms: [[2.15, 3.6], [2.15, 3.6]], squat: 1, lean: 0.06 }); // prettier-ignore
    }
    this.#flameOnWick(a);
    if (Math.random() < 0.05 && a.marks && a.body.form !== 'frost' && w.arms[1] === MUG)
      this.grains.act(
        'pour',
        a.x + a.marks.mug[0] * a.unit,
        a.foot + a.marks.mug[1] * a.unit,
        2.4,
        M.steam,
        0.5,
      );
  }
  #flameOnWick(a) {
    if (!a.marks || a.heap || ['water', 'frost', 'oil'].includes(a.body.form) || a.pose.how === 'gone')
      return;
    const [x, y] = a.marks.wick;
    this.grains.act('pour', a.x + x * a.unit, a.foot + y * a.unit, 2.2 * Math.max(1, a.unit), M.fire, 0.3);
  }
  /* Fetch in the studio: runs after whatever is being poured, digs, asks to play */
  #play(a, dt) {
    const w = a.want;
    const lazy = Object.assign(w, {
      sit: 0,
      bow: 0,
      lie: 0,
      head: [0, 0],
      nod: 0,
      bob: 0,
      ear: Math.min(1, Math.abs(a.speed) / 160),
    });
    w.wag = Math.sin(a.time * (this.told < 2 ? 17 : 6));
    a.hurry = false;
    if (this.errand) return this.#fetchLetters(a, dt);
    if (this.bomb.burning > 0) {
      a.goal = this.run[1];
      a.hurry = true;
      if (Math.abs(a.goal - a.x) < 5)
        Object.assign(lazy, { lie: 1, how: this.bomb.burning < 1.7 ? 'shut' : 'wide', wag: 0 });
      return;
    }
    if (this.told < 1.6) {
      a.goal = clamp(this.toldAt, ...this.run);
      a.hurry = true;
      Object.assign(lazy, { nod: -0.28, head: [-4, -3] });
      if (Math.abs(a.goal - a.x) < 5) w.sit = 1;
      return;
    }
    if (a.busy?.play === 'hello') return void (w.bob = -Math.abs(Math.sin(a.busy.t * 10)) * 9);
    a.plan ??= { t: 0, does: 'sit' };
    a.plan.t -= dt;
    if (a.plan.t < 0) {
      const does = { sit: 'go', go: 'dig', dig: 'ask', ask: 'sit' }[a.plan.does];
      a.plan = { does, t: { sit: rand(2, 5), go: 1.6, dig: rand(1.6, 2.6), ask: 1.5 }[does] };
      if (does === 'go') a.goal = rand(...this.run);
    }
    const still = Math.abs(a.goal - a.x) < 4;
    if (a.plan.does === 'dig' && still) this.#scratch(a, dt);
    else if (a.plan.does === 'ask') Object.assign(lazy, { bow: 1, nod: -0.2, wag: Math.sin(a.time * 19) });
    else if (a.plan.does === 'sit' && still) w.sit = 1;
  }
  /* the snow really flies */
  #scratch(a, dt) {
    const beat = Math.sin(a.time * 26);
    Object.assign(a.want, { bow: 1, head: [2, 14 + beat * 2], nod: 0.5, bob: beat * 0.8 });
    a.pose.gait = 0.35;
    a.pose.step = a.time * 26;
    if (Math.random() > dt * 34) return;
    const s = a.body.flip ? -1 : 1;
    this.grains.act('pour', a.x + s * 34 * a.unit, a.foot - 9 * a.unit, 5 * a.unit, M.snow, 0.6);
    this.grains.wind(a.x + s * 24 * a.unit, a.foot - 10 * a.unit, 34 * a.unit, {
      strong: 0.95,
      long: 0.09,
      dx: -s * 0.62,
      dy: -0.78,
    });
    this.say('dig', a.x, { gap: 0.12 });
  }
  #fetchLetters(a, dt) {
    const e = this.errand;
    a.goal = clamp(e.x, ...this.run);
    a.hurry = true;
    if (Math.abs(a.goal - a.x) > 4) return;
    a.body.flip = true;
    e.t += dt;
    if (e.t < 1.1) return this.#scratch(a, dt);
    this.errand = null;
    a.busy = { t: 0, long: 1.2, play: 'hello' };
    this.say('bark', a.x);
    e.found();
  }
  /* sitting somewhere on the page, watching things fall */
  #wait(a) {
    const up = a.busy?.play === 'hello' || a.since < 1.5;
    Object.assign(a.want, {
      sit: up ? 0 : 1,
      wag: Math.sin(a.time * (up ? 17 : 4)),
      head: [0, up ? -3 : 0],
      nod: -0.12 + Math.sin(a.time * 0.6) * 0.06,
    });
    a.want.bob = up ? -Math.abs(Math.sin(a.time * 10)) * 7 : 0;
  }
  #sleep(a) {
    const up = a.busy?.play === 'hello' || a.since < 5;
    const breath = Math.sin(a.time * 1.6);
    Object.assign(
      a.want,
      up
        ? { lie: 0, sit: 1, wag: Math.sin(a.time * 15), nod: -0.1, bob: 0 }
        : { lie: 1, sit: 0, wag: 0, nod: 0.12 + breath * 0.03, bob: breath * 0.8 },
    );
    if (!up) a.want.how = 'shut';
  }
  /* the end of the page: both of them on a rock in the lake, looking at what fell */
  #gaze(a) {
    const hello = a.busy?.play === 'hello';
    if (a.who === 'fetch') return void this.#wait(a);
    Object.assign(a.want, {
      arms: [hello ? [2.2, 2.7 + Math.sin(a.time * 9) * 0.35] : DOWN, MUG],
      mug: 1,
      squat: hello ? 0 : 0.7,
      bob: Math.sin(a.time * 1.4) * 0.7,
    });
    this.#flameOnWick(a);
  }
  #waddle(a) {
    a.den ??= a.x;
    a.goal = a.den + Math.sin(a.time * 0.3) * 10 * a.unit;
    const jump = a.busy?.play === 'hello';
    Object.assign(a.want, {
      roll: Math.sin(a.time * 8) * Math.min(0.16, Math.abs(a.speed) * 0.02),
      flap: jump ? Math.abs(Math.sin(a.time * 18)) : 0.05 + Math.abs(Math.sin(a.time * 2.2)) * 0.1,
    });
  }
}

/* the height of the ground in every column between two rows. Flowers are not ground */
function grounds(grid, from, to) {
  const high = Float32Array.from({ length: grid.W }, (_, x) => {
    let y = from | 0;
    while (y < to) {
      const id = grid.at(x, y);
      if (id >= M.sand && id !== M.plant && id !== M.petal) break;
      y++;
    }
    return y;
  });
  return (x) => high[clamp(Math.round(x), 0, grid.W - 1)];
}
