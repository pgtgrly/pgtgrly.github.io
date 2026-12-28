/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Puts one moment of the game on the camera stand: sky and clouds of the hour, the place, everything loose, the two of them and their lead.
import { Film } from './film.js';
import { DEEP, BOMB, LUMPS, mean } from './stage.js';
import { mix } from './paint/guide.js';
import { FUSE } from './paint/mark.js';
import { BITS } from './paint/places.js';
import { LeadString } from './play/string.js';
import { Cel } from './cel/cel.js';
import { BotchActor, FetchActor } from './cel/act.js';
import { drawBotch } from './cel/botch.js';
import { drawFetch } from './cel/fetch.js';
import { FizzActor, drawFizz } from './cel/fizz.js';
import { Director } from './play/director.js';

const CORD = 0.046; // half as thick as the lead is drawn
const LINES = { body: [0.5, 0.38, 0.33], dark: [0.3, 0.22, 0.22] };
const TURN = [0.2, 0.8]; // of the way between two stops: from where to where the light changes
const LUMP = 330; // pixels one head of cloud is wide, in a window 900 high
const HEADS = [0.52, 0.42]; // how far apart they lie along the upper edge, in widths of one
const BODY = [0.72, 0.5]; // and further down
const GUEST = 'fizz'; // the only character of a game that can be drawn here
const PERCH = [-1.62, 0]; // where he stands on the island
const POST = [-1.05, 0.5]; // where the line is tied that hauls it in
const COMES = 0.56; // seconds an island takes
const FLIES = 1.2; // seconds the rubble is in the air
const BACK = 0.4; // seconds for all of it when the film is wound back
const ASKEW = { size: 0.84, turn: 0.055, fade: 0.8, wash: [0.8, 0.62, 0.55] }; // the slide in a broken lantern
const THROWS = 1.5; // seconds until all the late letters are down
const LAMP = [1, 0.62, 0.26];
const SPARK = [FUSE[0] / 64 - 0.5, 0.5 - FUSE[1] / 64].map((v) => v * BOMB);

const hold = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (a, b, x) => {
  const t = hold((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const blend = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const move = (b, x, y, s = 1) => [x + b[0] * s, y + b[1] * s, x + b[2] * s, y + b[3] * s];

/** A line that hangs a little between two points. */
const sag = (a, b, n = 14) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 0.35];
  });

export class Picture {
  constructor(film, stage, world, scale) {
    Object.assign(this, { film, stage, world, scale });
    const { pair } = world;
    this.botch = new BotchActor(pair);
    this.fetch = new FetchActor(pair);
    this.lead = new LeadString(pair, world.shapes, () => [this.botch.grip, this.fetch.grip]);
    this.cels = [new Cel(film, this.botch, drawBotch, scale), new Cel(film, this.fetch, drawFetch, scale)];
    this.fizz = new FizzActor();
    this.guest = new Cel(film, this.fizz, drawFizz, scale);
    this.soft = new Map(); // things that take a moment to change, by name
    this.puffs = [];
    this.swings = world.bells.map(() => ({ a: 0, v: 0 }));
    this.time = 0;
    this.app = null; // { now, was, k, d, at }: which island is there, and how far it has come
    this.banks = []; // where the words are, in pixels
    this.blank = false; // no letters on the blocks: they belong to another app
    this.shake = 0;
  }

  drop() {
    for (const cel of this.cels) cel.drop();
    this.guest.drop();
  }

  /** A value on its way to `to`; the first time it is there at once. */
  #to(name, to, dt, pace = 6) {
    const was = this.soft.get(name);
    const now = was === undefined || dt >= 1 ? to : was + (to - was) * (1 - Math.exp(-dt * pace));
    this.soft.set(name, now);
    return now;
  }

  /** What has happened since the last look. */
  news(list) {
    for (const n of list) {
      const [x, y] = n.at;
      if (n.what === 'mended' || n.what === 'placed') this.puff(x, y + 0.3, 5, 0.5);
      if (n.what === 'dug') this.puff(x, y, 4, 0.45);
      if (n.what === 'bang' && !this.blank) {
        this.puff(x, y + 0.8, 26, 1.7, 3.2);
        this.shake = 1;
        this.film.flash = 0.9;
        this.fizz.joy = 2.6;
      }
      if (n.what === 'bell') {
        const i = this.world.bells.findIndex((b) => b.id === n.id);
        if (i >= 0) this.swings[i].v += 6 * n.push;
      }
    }
  }

  puff(x, y, n, size, far = 0.6) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28;
      const v = far * (0.3 + Math.random());
      this.puffs.push({
        x: x + Math.cos(a) * size * 0.3,
        y: y + Math.sin(a) * size * 0.2,
        vx: Math.cos(a) * v,
        vy: Math.abs(Math.sin(a)) * v * 0.7 + 0.2,
        s: size * (0.5 + Math.random() * 0.7),
        t: 0,
        long: 0.5 + Math.random() * 0.5 + size * 0.3,
        k: i % 3,
        turn: a,
      });
    }
    if (this.puffs.length > 90) this.puffs.splice(0, this.puffs.length - 90);
  }

  /** Another app: its island is hauled in while the last one drifts off. */
  show(now, was, d) {
    this.app = { now, was, d, k: was ? 0 : 1, at: null };
    this.stage.chosen = this.stage.app(now);
    this.turns = this.winding = 0;
    this.puffs.length = 0;
    this.shake = this.film.flash = 0;
  }

  /** Whether a piece is painted far enough to be seen. */
  ready(name) {
    return !!this.stage.get(name)?.pic?.pass || this.stage.get(name)?.pic?.left === 0;
  }

  wind(calm) {
    if (calm) this.turns += Math.PI / 3;
    else this.winding = 1;
  }

  get towing() {
    return !!this.app && this.app.k < 1;
  }

  step(dt, { happy, rests }) {
    this.time += dt;
    if (this.winding > 0) this.winding = Math.max(0, this.winding - dt * 1.2);
    if (this.app) this.app.k = Math.min(1, this.app.k + dt / COMES);
    this.botch.tow =
      this.towing && this.app.at ? { at: [this.app.at[0] + POST[0], this.app.at[1] + POST[1]] } : null;
    this.botch.sits = this.fetch.sits = rests;
    if (!this.blank) this.fizz.step(dt);
    const { world, botch, fetch } = this;
    this.lead.shapes = world.shapes;
    botch.busy = world.mending ? 1 : 0;
    fetch.digs = !!world.digging;
    for (const a of [botch, fetch]) {
      a.step(dt, happy);
      for (const d of a.dust)
        this.puff(d.at[0], d.at[1] + 0.08, 1 + Math.round(d.much * 3), 0.16 + d.much * 0.26);
      a.dust.length = 0;
    }
    if (world.digging && Math.random() < dt * 22)
      this.puff(world.digging.at[0] - fetch.b.face * 0.2, world.digging.at[1] + 0.1, 1, 0.24, 1.6);
    if (world.mending && Math.random() < dt * 10)
      this.puff(world.mending.at[0], world.mending.at[1] + 0.2, 1, 0.2);
    for (const p of this.puffs) {
      p.t += dt / p.long;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.exp(-dt * 3);
      p.vy *= Math.exp(-dt * 2.4);
    }
    this.puffs = this.puffs.filter((p) => p.t < 1);
    for (const s of this.swings) {
      s.v += (-s.a * 30 - s.v * 0.9) * dt;
      s.a += s.v * dt;
    }
    this.shake = Math.max(0, this.shake - dt * 1.6);
    this.film.flash = Math.max(0, this.film.flash - dt * 2.6);
    for (let left = Math.min(dt, 0.05); left > 1e-4; left -= 1 / 120) this.lead.step(1 / 120);
  }

  /** Paint of this name, as soon as there is some: [texture, box]. */
  #pic(name) {
    const j = this.stage.get(name);
    return j?.pic ? j : null;
  }

  /** The same, but at an even pace: seconds from one end to the other. */
  #even(name, to, dt, seconds) {
    const was = this.soft.get(name) ?? to;
    const now = dt >= 1 ? to : was + Math.sign(to - was) * Math.min(Math.abs(to - was), dt / seconds);
    this.soft.set(name, now);
    return now;
  }

  #put(view, name, x, y, how) {
    const j = this.#pic(name);
    if (j) this.film.lay(view, j.pic.tex, move(j.box, x, y, how?.size), how);
  }

  /** cam: { x, y, wide, tall }. u: which show, with parts of the way between two. */
  draw(cam, u, dt) {
    const { film, stage } = this;
    const n = stage.shows.length;
    const [i, way] = Director.along(u, n);
    const k = smooth(...TURN, way);
    const j = Math.min(n - 1, i + 1);
    const wash = blend(stage.hour(i).wash, stage.hour(j).wash, k);
    if (this.shake)
      cam = {
        ...cam,
        x: cam.x + Math.sin(this.time * 71) * 0.12 * this.shake,
        y: cam.y + Math.sin(this.time * 57) * 0.1 * this.shake,
      };
    film.start();
    for (const plane of ['sky', 'far', 'near']) {
      for (const [s, a] of plane === 'sky'
        ? [
            [i, 1],
            [j, k],
          ]
        : [
            [i, 1 - k],
            [j, k],
          ]) {
        const p = this.#pic(`${plane}${s}`);
        if (!p || a <= 0.003 || (s === j && s === i && a < 1)) continue;
        const view = Film.view(cam, DEEP[plane], stage.shows[s].home);
        film.lay(view, p.pic.tex, p.world, { fade: a });
        for (const [x, y, r, c] of p.lamps ?? [])
          film.light(view, x, y, r, [...c.slice(0, 3), c[3] * a * this.#flicker(x)]);
      }
      if (plane === 'near') this.#islands(cam, wash, u);
    }
    stage.stops.forEach((s, q) => this.#place(cam, s, q, wash, dt));
    this.#loose(cam, wash, dt);
    this.#two(cam, blend([1, 1, 1], wash, 0.45), dt);
    for (const p of this.puffs)
      this.#put(cam, `puff${p.k}`, p.x, p.y, {
        size: p.s * (0.6 + p.t * 1.4) * 1.6,
        fade: (1 - p.t) ** 1.5 * 0.9,
        turn: p.turn + p.t,
        about: [p.x, p.y],
        wash,
      });
    this.#front(cam, wash);
    this.#words(stage.hour(i), stage.hour(j), k);
    film.frame = Math.floor(this.time * 24);
    film.shoot();
  }

  #flicker(seed) {
    return 0.92 + 0.08 * Math.sin(this.time * 7 + seed * 5) * Math.sin(this.time * 3.1 + seed);
  }

  /** Whether the ground at x has been painted yet; until then nobody stands on it. */
  #solid(x) {
    const q = this.stage.stops.findIndex((s) => x <= s.x1 + 1);
    return q < 0 || !!this.#pic(`ground${q}`);
  }

  /** The ground of one stop, and what has been put back there. */
  #place(cam, stop, q, wash, dt) {
    const { film, world } = this;
    if (stop.x1 < cam.x - cam.wide / 2 - 3 || stop.x0 > cam.x + cam.wide / 2 + 3) return;
    const g = this.#pic(`ground${q}`);
    if (!g) return;
    if (stop.bells) this.#bells(cam, stop, wash);
    film.lay(cam, g.pic.tex, g.box, { wash });
    if (stop.name === 'studio') {
      const [x, y] = [stop.x0 + 1.55, stop.floor + 2.95];
      if (!this.blank) this.#put(cam, 'paintedSign', x, y, { wash });
      else if (this.app) this.#put(cam, this.stage.app(this.app.now).name, x, y, { wash, size: 0.46 });
    }
    for (const l of stop.lamps)
      film.light(cam, l[0], l[1], l[2], [...l[3].slice(0, 3), l[3][3] * this.#flicker(l[0])]);
    for (const b of stop.broken ?? []) {
      const state = world.broken.find((w) => w.id === b.id);
      const on = this.#to(b.id, state.mended ? 1 : 0, dt, 9);
      if (b.bit && on > 0.02) {
        const j = this.#pic(`bit:${b.id}`);
        const [x, y] = mean(b.bit);
        if (j)
          film.lay(
            cam,
            j.pic.tex,
            j.box.map((v, e) => (e % 2 ? y : x) + (v - (e % 2 ? y : x)) * (1 + (1 - on) * 0.5)),
            { wash, fade: hold(on * 1.6) },
          );
      }
      if (b.id === 'gangway' && on > 0.02) {
        const j = this.#pic('gangway');
        if (j)
          film.lay(cam, j.pic.tex, j.box, {
            wash,
            fade: hold(on * 2),
            turn: (1 - on) * 0.5,
            about: [j.box[0] + 0.3, j.box[3] - 0.3],
          });
      }
      if (b.lantern !== undefined) this.#screen(cam, stop.stands[b.lantern], on, stop.views);
      if (b.id === 'bridge' && on > 0.02)
        stop.pages.forEach(
          (p, e) => p.missing && this.#put(cam, `page${e}`, 0, (1 - on) * -0.8, { wash, fade: on }),
        );
      if (b.id === 'bomb') this.#bomb(cam, stop, state, wash);
    }
    if (stop.lifts) this.#lift(cam, stop, wash);
  }

  /**
   * A slide on its screen, and the beam that puts it there. Where the slides are views and have no words on them, a
   * lantern that is not mended yet still shows something: its slide, dim, small and askew.
   */
  #screen(cam, stand, on, views) {
    const { film } = this;
    const [x, y] = stand.screen;
    const j = this.#pic(`screen${stand.talk}`);
    if (views && on < 1) this.#askew(cam, stand, j, 1 - on);
    if (on < 0.02) return;
    const a = on * (0.95 + 0.05 * Math.sin(this.time * 31 + x));
    if (j) film.lay(cam, j.pic.tex, j.box, { fade: a * 0.97 });
    film.light(cam, x, y - 0.6, 3.6, [1, 0.66, 0.34, 0.13 * a]);
    const [lx, ly] = [stand.at[0] - 0.6, stand.at[1] + 1.1];
    for (let i = 0; i < 7; i++) {
      const t = i / 7;
      film.light(cam, lx + (x - lx) * t, ly + (y - ly) * t, 0.35 + t * 1.5, [
        1,
        0.8,
        0.5,
        0.13 * a * (1 - t * 0.6),
      ]);
    }
  }

  /** What a broken lantern makes of its slide. */
  #askew(cam, { at, screen: [x, y] }, j, k) {
    if (!j) return;
    const { film } = this;
    const low = k * (0.93 + 0.07 * Math.sin(this.time * 2.3 + x));
    const box = j.box.map((v, e) => (e % 2 ? y : x) + (v - (e % 2 ? y : x)) * ASKEW.size);
    film.lay(cam, j.pic.tex, box, {
      wash: ASKEW.wash,
      fade: low * ASKEW.fade,
      turn: ASKEW.turn,
      about: [x, y],
    });
    film.light(cam, x, y - 0.3, 3, [1, 0.6, 0.3, 0.12 * low]);
    film.light(cam, at[0] - 0.5, at[1] + 1, 0.8, [1, 0.62, 0.28, 0.4 * low]);
  }

  #lift(cam, stop, wash) {
    const { film, world } = this;
    const l = stop.lifts[0];
    const state = world.lifts[0];
    const up = stop.floor + 5.55;
    const wheels = [l.a, l.b].map(([x]) => [x + l.wide / 2, up]);
    state.floors.forEach((f, i) => {
      for (const s of [-0.62, 0.62])
        film.cord(
          cam,
          [
            [f.x + l.wide / 2 + s, f.y - 0.05],
            [wheels[i][0] + s * 0.18, up - 0.05],
          ],
          0.02,
          LINES,
        );
      this.#put(cam, `floor0${i}`, f.x, f.y, { wash });
    });
    film.cord(
      cam,
      [
        [wheels[0][0], up + 0.35],
        [wheels[1][0], up + 0.35],
      ],
      0.024,
      LINES,
    );
    wheels.forEach(([x, y]) => this.#put(cam, 'wheel', x, y, { wash, turn: state.k * 6, about: [x, y] }));
  }

  #bomb(cam, stop, state, wash) {
    const { film } = this;
    if (this.blank) {
      if (this.app) this.#windlass(cam, stop, wash);
      else this.#put(cam, 'windlass', stop.bomb[0], stop.bomb[1] + 0.45, { wash, size: 1.2 });
      return;
    }
    if (state.mended && !state.burning) return;
    const [x, y] = [stop.bomb[0], stop.bomb[1] + BOMB * 0.42];
    const swell = state.burning ? 1 + 0.05 * Math.sin(this.time * 30) * (1.3 - state.burning) : 1;
    this.#put(cam, 'bomb', x, y, { wash: blend(wash, [1, 1, 1], 0.4), size: swell });
    if (!state.mended) return;
    const [sx, sy] = [x + SPARK[0], y + SPARK[1]];
    this.#put(cam, 'piece:spark', sx, sy, { turn: Math.floor(this.time * 24) * 0.9, about: [sx, sy] });
    film.light(cam, sx, sy, 1.6 + 0.5 * Math.sin(this.time * 41), [1, 0.6, 0.2, 0.75]);
    if (Math.random() < 0.3) this.puff(sx, sy + 0.1, 1, 0.12, 1);
  }

  // A winding drum fits the cradle when it is not holding the fuse.
  // Follow the tension in the line with a running bead of light.
  #windlass(cam, stop, wash) {
    const { now, at, k } = this.app;
    const [x, y] = [stop.bomb[0], stop.floor + 0.83];
    const phase = this.time;
    const drum =
      this.turns +
      this.winding ** 2 * Math.PI * 4 +
      (this.towing ? (1 - k) * 7 : Math.sin(phase * 1.9) * 0.22);
    if (at) {
      const points = sag([x - 0.24, y + 0.61], [at[0] + POST[0], at[1] + POST[1]], 18);
      this.film.cord(cam, points, CORD * 0.76, LINES);
      const place = now.motion === 'attract' ? 1 - ((phase * 0.63) % 1) : (phase * 0.51) % 1;
      const [u, v] = points[Math.floor(place * (points.length - 1))];
      this.film.light(cam, u, v, 0.56, [1, 0.75, 0.28, 0.7]);
    }
    this.#put(cam, 'windlass', x, y, { wash, size: 1.93, turn: drum, about: [x, y] });
    const plate = this.stage.app(now);
    this.#put(cam, plate.name, x, y, { size: 0.51, turn: drum * 0.31, about: [x, y], cel: true });
    this.film.light(cam, x, y, 0.92, [1, 0.68, 0.28, 0.32]);
  }

  #bells(cam, stop, wash) {
    stop.bells.forEach((b, i) => {
      const [x, y] = b.at;
      this.#put(cam, 'bell', x, y, { wash, turn: this.swings[i].a * 0.5, about: [x, y + 0.85] });
    });
  }

  /** The rubble in the air: every rock and board of the heap flies away from `from`, turning. */
  #burst(cam, from, k, wash) {
    const j = this.#pic('bits');
    if (!j) return;
    const t = k * FLIES;
    const fade = smooth(1, 0.8, k);
    const all = BITS + 1;
    const throwOne = ([x, y], i, slot, size, turn) => {
      const far = Math.hypot(x - from[0], y - from[1]) + 0.4;
      const [vx, vy] = [
        ((x - from[0]) / far) * 8 + Math.sin(i * 5.1) * 2.5,
        ((y - from[1]) / far) * 6 + 7 + Math.cos(i * 3.7) * 2.5,
      ];
      const [px, py] = [x + vx * t, y + vy * t - 10 * t * t];
      this.film.lay(cam, j.pic.tex, [px - size, py - size, px + size, py + size], {
        wash,
        part: [slot / all, 0, (slot + 1) / all, 1],
        turn: turn + Math.sin(i * 2.3) * 6 * t,
        fade,
      });
    };
    this.stage.heap.rocks.forEach((q, i) => throwOne(q, i, i % BITS, q[2] / 0.78, 0));
    this.stage.heap.boards.forEach((q, i) => throwOne(q, i + 0.5, BITS, q[2] / 1.6, q[3]));
  }

  /** Blocks, rubble, and the pieces nobody has put back yet. */
  #loose(cam, wash, dt) {
    const { film, world } = this;
    const bomb = world.broken.find((b) => b.id === 'bomb');
    const over = !this.blank && bomb.mended && !bomb.burning ? 1 : 0;
    const blown = this.#even('blown', over, dt, over ? FLIES : BACK);
    const thrown = this.#even('thrown', over, dt, over ? THROWS : BACK);
    if (blown <= 0) this.#put(cam, 'rubble', 0, 0, { wash });
    else if (blown < 1) this.#burst(cam, bomb.at, blown, wash);
    const letters = this.blank ? () => '' : (b) => b.letter;
    const cargo = this.blank && this.app ? this.stage.app(this.app.now) : null;
    for (const b of world.blocks) {
      this.#put(cam, `block:${letters(b)}`, b.x, b.at[1], { wash, size: b.size });
      if (cargo)
        this.#put(cam, cargo.name, b.x + 0.5 * b.size, b.at[1] + 0.5 * b.size, {
          size: b.size * 0.37,
          wash: [0.35, 0.2, 0.19],
        });
    }
    for (const s of this.stage.stops) {
      const late = s.late ?? [];
      const from = this.app?.at ?? s.app;
      late.forEach((t, i) => {
        // thrown from the island, one after the other, in a high arc
        const start = (i / late.length) * 0.5;
        const k = hold((thrown - start) / 0.5);
        if (k <= 0) return;
        const [x0, y0] = [from[0] + PERCH[0], from[1] + 0.7];
        const [x, y] = [x0 + (t.at[0] - x0) * k, y0 + (t.at[1] - y0) * k * k + Math.sin(k * Math.PI) * 1.4];
        this.#put(cam, `block:${letters(t)}`, x, y, {
          wash,
          size: t.size,
          turn: (1 - k) * (i % 2 ? 4.7 : -4.7),
          about: [x + t.size / 2, y + t.size / 2],
        });
      });
    }
    for (const p of world.pieces) {
      if (p.used || p.hidden || p.held || (this.blank && p.spark) || !this.#solid(p.at[0])) continue;
      const [x, y] = p.at;
      const bob = Math.sin(this.time * 2 + x) * 0.05;
      film.light(cam, x, y + bob, 0.95, [...LAMP, 0.22 + 0.08 * Math.sin(this.time * 3 + x)]);
      this.#put(cam, `piece:${p.id}`, x, y + bob, {
        turn: Math.sin(this.time * 1.6 + x) * 0.1,
        about: [x, y + 0.6],
        cel: true,
      });
    }
  }

  #two(cam, wash, dt) {
    const { film, world } = this;
    const { cels, lead } = this;
    cels.forEach((c, i) => c.fresh(i ? 0 : lead.coil));
    const fade = world.lost > 0 ? 0 : this.#to('two', this.#solid(world.pair.dog.x) ? 1 : 0, dt, 5);
    if (fade < 0.02) return;
    cels[0].lay(cam, wash, fade);
    film.cord(
      cam,
      lead.at.map((q) => [q.x, q.y]),
      CORD,
      { fade },
    );
    if (this.towing && this.app.at)
      film.cord(cam, sag(this.botch.grip, [this.app.at[0] + POST[0], this.app.at[1] + POST[1]]), CORD * 0.8);
    const held = world.pieces.find((p) => p.held);
    if (held && !(this.blank && held.spark)) {
      const { b, pose } = this.fetch;
      const [x, y] = this.fetch.place([
        0.52 + (pose?.head[0] ?? 0),
        0.42 + (pose?.bob ?? 0) + (pose?.head[1] ?? 0),
      ]);
      this.#put(cam, `piece:${held.id}`, x, y, {
        turn: (pose?.pitch ?? 0) * b.face,
        about: [x, y],
        size: held.spark ? 0.8 : 0.72,
      });
      if (held.spark) film.light(cam, x, y, 1.3, [...LAMP, 0.7 + 0.2 * Math.sin(this.time * 23)]);
    }
    cels[1].lay(cam, wash, fade);
  }

  /** The islands the apps come on. The one that goes drifts off, the one that comes is hauled in on the lead. */
  #islands(cam, wash, u) {
    const { shows, stops } = this.stage;
    const stop = stops.find((s) => s.app);
    const here = smooth(1, 0.55, Math.abs(u - shows.findLastIndex((s) => s.stop === stop)));
    if (!stop || !this.app || !here) return;
    const { now, was, k = 1, d = 1 } = this.app;
    const [x, y] = stop.app;
    const bob = Math.sin(this.time * 0.9) * 0.1;
    const lay = (app, dx, dy, fade) => {
      const j = this.stage.app(app);
      const island = this.#pic('island');
      const lx = x + dx,
        ly = y + dy + bob;
      const alpha = fade * here;
      if (island) this.film.lay(cam, island.pic.tex, move(island.box, lx, ly), { wash, fade: alpha });
      const orbit = app.motion === 'orbit';
      const drop = app.motion === 'pour';
      const pull = app.motion === 'attract';
      const hand = Math.sin(this.time * 1.8);
      const turn = hand * (orbit ? 0.118 : pull ? 0.047 : 0.012);
      const mx = lx + (orbit ? Math.cos(this.time * 1.8) * 0.077 : 0);
      const my = ly + 1.75 + (drop ? 0.067 * hand : 0);
      if (j.pic)
        this.film.lay(cam, j.pic.tex, move(j.box, mx, my), {
          wash,
          fade: alpha,
          turn,
          about: [mx, my],
          cel: true,
        });
      const lamp = orbit ? [0.59, 0.6, 1] : pull ? [1, 0.42, 0.26] : drop ? [0.31, 0.91, 1] : LAMP;
      this.film.light(cam, lx + 1.62, ly + 2.3, 1.2, [...lamp, 0.45 * alpha]);
      if (this.blank && j.pic) {
        for (let i = 0; i < 4; i++) {
          const u = (this.time * 0.52 + i / 4) % 1;
          const a = u * Math.PI * 2;
          const ox = pull
            ? (i % 2 ? 1 : -1) * (1.4 - u * 0.92)
            : orbit
              ? Math.cos(a) * 1.02
              : Math.sin(i * 4) * 0.82;
          const oy = pull ? 0.3 * Math.sin(a) : orbit ? Math.sin(a) * 0.96 : 1 - 2 * u;
          this.film.light(cam, mx + ox, my + oy, 0.29, [...lamp, alpha * Math.sin(u * Math.PI) * 0.73]);
        }
      }
    };
    if (was && k < 1) lay(was, -d * k * k * 5.5, k * k * 1.3, 1 - smooth(0.08, 0.56, k));
    const come = 1 - (1 - k) ** 3;
    const dx = d * (1 - come) * 5.5,
      dy = (come - 1) * 1.25;
    lay(now, dx, dy, smooth(0, 0.18, k));
    this.app.at = [x + dx, y + dy + bob];
    if (this.blank || now.guest !== GUEST || here < 1) return;
    Object.assign(this.fizz.b, { x: this.app.at[0] + PERCH[0], y: this.app.at[1] + PERCH[1] });
    this.guest.fresh(0);
    this.guest.lay(cam, wash, smooth(0, 0.15, k));
  }

  /** Leaves close to the lens. */
  #front(cam, wash) {
    const j = this.#pic('sprig');
    if (!j || this.stage.slim) return;
    const s = cam.tall / 12;
    const [w, h] = [(j.box[2] - j.box[0]) * s, (j.box[3] - j.box[1]) * s];
    const slide = Math.sin(cam.x * 0.35) * 0.9 * s;
    const [x1, y0] = [
      cam.x + cam.wide / 2 + 0.35 * s + Math.max(-0.2, slide),
      cam.y - cam.tall / 2 - 0.4 * s,
    ];
    const dark = wash.map((v) => v * 0.8);
    const sway = Math.sin(this.time * 0.8) * 0.012;
    this.film.lay(cam, j.pic.tex, [x1 - w, y0, x1, y0 + h], { wash: dark, turn: sway, about: [x1, y0] });
    const [x0, y1] = [cam.x - cam.wide / 2 - 0.5 * s - Math.max(-0.2, slide), cam.y + cam.tall / 2 + 0.9 * s];
    this.film.lay(cam, j.pic.tex, [x0, y1 - h * 0.8, x0 + w * 0.8, y1], {
      wash: dark,
      part: [1, 1, 0, 0],
      turn: -sway,
      about: [x0, y1],
    });
  }

  /** A bank of dark cloud under each group of words, in the colour of the hour: heads of cloud laid next to each other until everything is covered. */
  #words(from, to, k) {
    if (!this.#pic('lump0')) return;
    const { w, h } = this.film;
    const view = { x: w / 2, y: -h / 2, wide: w, tall: h };
    const wash = blend(tint(from), tint(to), k);
    const calm = wash.map((v) => v * 0.84);
    const size = LUMP * (h / 900);
    for (const [x0, y0, x1, y1] of this.banks) {
      // from the top down, so that every row lies in front of the one above; under the first one it is calmer, for the words, and needs fewer
      let y = y0;
      for (let j = 0; ; j++) {
        const [sx, sy] = j ? BODY : HEADS;
        const cols = Math.max(1, Math.ceil((x1 - x0) / (size * sx)));
        for (let i = 0; i <= cols; i++) {
          const seed = i * 7 + j * 13;
          const x = x0 + ((x1 - x0) * i) / cols + Math.sin(seed * 2.1) * 0.08 * size;
          const v = y + Math.cos(seed * 1.7) * 0.06 * size;
          const s = size * (0.96 + 0.1 * Math.sin(seed * 3.3)) * 0.5;
          const lump = this.#pic(`lump${seed % LUMPS}`);
          if (lump)
            this.film.lay(view, lump.pic.tex, [x - s, -v - s * 0.8, x + s, -v + s * 0.8], {
              wash: j ? calm : wash,
              part: seed % 2 ? undefined : [1, 0, 0, 1],
              fade: 0.97,
            });
        }
        if (y >= y1) break;
        y = Math.min(y1, y + size * sy);
      }
    }
  }
}

/** The colour of the darkest cloud of an hour, for a grey that is half as bright as white. */
const tint = (hour) => {
  const c = mix(hour.near.dark, hour.near.mid, 0.2);
  return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255 / 0.47);
};
