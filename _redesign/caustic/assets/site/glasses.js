/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands on the table. Each glass is worked out once, ray by ray, and kept as pictures: how it bends what is behind it, its shadow,
// and the light it throws. Again only when it turns, cracks, or the window changes.
import { clamp, mix } from './kit/shape.js';
import { $$, calm, pinned, still } from './page.js';
import { rect } from './place.js';
import { SEEN, RAYS, RAYSF } from './shaders/glasses.js';
import { FIGURE } from './shaders/figures.js';
import { STAND } from './shaders/show.js';

// part: how much of the picture it takes, reach: how far its shadow and light go, beam: how wide a sheet of rays to send
// through it (all in units of its own height), grid: how many rays, colours: how many of them each ray is split into
const box =
    (...b) =>
    () =>
      b,
  KIND = {
    slab: {
      k: 0,
      part: (w) => [-w - 0.12, -0.84, w + 0.12, 0.2],
      reach: (w) => [-w - 0.5, -0.25, w + 0.7, 1.7],
      beam: (w) => [-w - 0.1, -0.72, w + 0.1, 0.72],
      grid: [200, 60],
      colours: 3,
    },
    tumbler: {
      k: 1,
      part: box(-0.56, -1.14, 0.56, 0.44),
      reach: box(-1.2, -0.5, 1.5, 2.2),
      beam: box(-0.5, -0.78, 0.5, 0.78),
      grid: [150, 220],
      colours: 3,
    },
    wine: {
      k: 2,
      part: box(-0.42, -1.2, 0.42, 0.32),
      reach: box(-1, -0.4, 1.4, 2.0),
      beam: box(-0.38, -0.8, 0.38, 0.9),
      grid: [150, 260],
      colours: 3,
    },
    crystal: {
      k: 3,
      part: box(-0.64, -0.86, 0.64, 0.52),
      reach: box(-2.0, -1.0, 2.2, 2.8),
      beam: box(-0.56, -0.66, 0.56, 0.5),
      grid: [190, 190],
      colours: 5,
    },
    lens: {
      k: 4,
      part: box(-0.72, -0.66, 1.32, 1.16),
      reach: box(-0.9, -0.7, 1.5, 1.5),
      beam: box(-0.56, -0.62, 0.6, 0.3),
      grid: [170, 170],
      colours: 3,
    },
    // the studio's two: they never move, their light does
    robot: { k: 5, figure: true, part: box(-0.64, -1.0, 0.64, 0.44), reach: box(-0.9, -0.5, 1.1, 1.3) },
    dog: { k: 6, figure: true, part: box(-0.64, -1.0, 0.64, 0.44), reach: box(-0.9, -0.5, 1.1, 1.3) },
  },
  // how far each colour is bent from the middle, and how much red, green and blue it carries
  SPLIT = {
    3: [
      [-1, 0, 1, 0, 0],
      [1, 0, 0, 0, 0.7, 0, 0, 0, 0.4, 0, 0, 0, 0, 0, 0],
    ],
    5: [
      [-1, -0.5, 0, 0.5, 1],
      [0.62, 0.02, 0, 0.36, 0.2, 0, 0.04, 0.36, 0.04, 0, 0.12, 0.24, 0.06, 0, 0.34].map(
        (v, i) => v * [0.86, 0.92, 1][i % 3],
      ),
    ],
  };

export class Glasses {
  constructor(w) {
    this.w = w;
    const { card } = w,
      made = {},
      make = ({ k, figure, grid }) => ({
        eye: card.make(figure ? FIGURE(k) : SEEN(k)),
        rays: figure ? null : card.make(RAYSF, RAYS(k)),
        net: figure ? null : card.net(...grid),
      });
    this.all = $$('.stand').map((el) => {
      const name = el.dataset.glass;
      made[name] ??= make(KIND[name]);
      return {
        el,
        name,
        ...KIND[name],
        ...made[name],
        ox: 0, // how far a hand has moved it
        oy: 0,
        spin: 0,
        turning: 0,
        lamp: 0,
        flare: 0, // someone touched it
        crack: 0,
        dirty: true,
        gain: +el.dataset.gain || 1,
      };
    });
    this.stand = card.make(STAND);
    this.programs = Object.values(made).flatMap((m) => [m.eye, m.rays].filter(Boolean));
  }
  get(name) {
    return this.all.find((o) => o.name === name);
  }
  measure() {
    const { place } = this.w;
    for (const o of this.all) {
      const { x, y, h } = rect(o.el),
        wide =
          o.name === 'slab'
            ? Math.min(2.4, ((place.phone ? 0.84 : +o.el.dataset.wide) * place.W) / h / 2)
            : 0;
      if (o.S !== h || o.wide !== wide) o.dirty = true;
      Object.assign(o, { x, y, S: h, wide, part: KIND[o.name].part(wide), reach: KIND[o.name].reach(wide) });
      o.beam = o.figure ? null : KIND[o.name].beam(wide);
    }
  }
  // a box around it, in the window
  #around(o, [a, b, c, d]) {
    const X = o.x + o.ox,
      Y = o.y + o.oy - this.w.sy;
    return [X + a * o.S, Y + b * o.S, X + c * o.S, Y + d * o.S];
  }
  advance(dt, snap) {
    const { w } = this,
      { H } = w.place,
      soft = w.card.soft;
    for (const o of this.all) {
      const y = o.y + o.oy - w.sy,
        lit = w.to && Math.abs(o.y - w.to.g.y) < H * 0.75 ? 1 : 0.22;
      o.lamp = snap || pinned ? lit : mix(o.lamp, lit, 1 - Math.exp(-dt * 2));
      o.flare *= Math.exp(-dt * 1.6);
      // a picture that stays still can afford finer glass, once the words are there
      if (still && w.rise < 0.02 && !o.fine && Math.abs(y - H / 2) < H) o.fine = o.dirty = true;
      if (Math.abs(o.turning) > 0.02) {
        o.spin += o.turning * dt;
        o.turning *= Math.exp(-dt * 1.8);
        if (!soft || Math.abs(o.turning) < 0.05) o.dirty = true;
      }
      if (w.hold?.o !== o && (y < -H * 0.5 || y > H * 1.5)) {
        o.ox *= 0.9;
        o.oy *= 0.9;
      }
    }
  }
  /* ---- working one out ---- */
  look() {
    const { w } = this,
      { H } = w.place;
    for (const o of this.all) {
      const top = o.y + o.oy - w.sy + Math.min(o.part[1], o.reach[1]) * o.S,
        end = o.y + o.oy - w.sy + o.reach[3] * o.S;
      o.seen = end > -40 && top < H + 40;
      // the ones further down are made one at a time, before anybody gets there
      const early = !calm && !o.pictures && w.turn > 90 && w.turn % 40 === 7;
      if (o.dirty && (o.seen || early)) {
        this.#bake(o);
        if (early && !o.seen) break;
      }
    }
  }
  #size(o) {
    const { card, dpr } = this.w,
      fine = o.fine ? 2.4 / Math.sqrt(dpr) : still ? 1 : card.soft && !pinned ? 0.8 : Math.max(1.2, 2 / dpr),
      s = o.S * dpr * fine,
      r = o.S * Math.min(dpr, 1.5) * 0.8,
      of = ([a, b, c, d], k) => [Math.max(8, Math.round((c - a) * k)), Math.max(8, Math.round((d - b) * k))];
    return [...of(o.part, s), ...of(o.reach, r)];
  }
  #bake(o) {
    const { card } = this.w;
    if (!card.done(o.eye) || (o.rays && !card.done(o.rays))) return;
    const [w, h, rw, rh] = this.#size(o),
      { small } = card;
    if (o.pictures?.w !== w || o.pictures?.h !== h) {
      card.drop(o.pictures);
      card.drop(o.light);
      o.pictures = card.target(w, h, ...[0, 1, 2].map(() => card.texture(w, h, small)));
      o.light = card.target(rw, rh, card.texture(rw, rh));
    }
    const same = { uSpin: o.spin, uWide: o.wide, uCrack: o.crack, uWave: 26 },
      // the slab shows the very surface that writes the name
      tF = o.k === 0 ? this.w.relief : this.w.light.none.b;
    card.onto(o.pictures);
    card.use(o.eye);
    card.set({ ...same, uPart: o.part, uMode: 0 });
    card.textures({ tF });
    card.draw();
    card.soften(...o.pictures.t);
    card.onto(o.light);
    card.set({ uPart: o.reach, uMode: 1 });
    card.textures({ tF });
    card.draw();
    if (o.rays) this.#rays(o, same, tF, rw, rh);
    o.dirty = false;
  }
  #rays(o, same, tF, rw, rh) {
    const { card } = this.w,
      { gl } = card,
      [far, colour] = SPLIT[o.colours],
      [a, b, c, d] = o.reach;
    card.use(o.rays);
    card.set({
      ...same,
      uPart: o.reach,
      uBeam: o.beam,
      uPx: [(c - a) / rw, (d - b) / rh],
      uFar: o.k === 3 ? 0.1 : 0.055,
    });
    gl.uniform2i(o.rays.at.uGrid, ...o.grid);
    card.lists({ uLam: [far, 1], uCol: [colour, 3] });
    card.textures({ tF });
    card.add();
    gl.colorMask(true, true, true, false);
    card.drawNet(o.net, o.colours);
    gl.colorMask(true, true, true, true);
  }
  /* ---- in the picture ---- */
  // what the table has to know: the three nearest, the light they throw, and the lamp behind them
  lamps(flicker) {
    const { w } = this,
      { H } = w.place,
      near = this.all
        .filter((o) => o.seen && o.light)
        .sort((p, q) => Math.abs(p.y - w.sy - H * 0.4) - Math.abs(q.y - w.sy - H * 0.4))
        .slice(0, 3),
      numbers = { uK: [0, 0, 0] },
      textures = {};
    for (let i = 0; i < 3; i++) {
      const o = near[i];
      numbers[`uO${i}`] = o ? this.#around(o, o.reach) : [0, 0, 1, 1];
      numbers[`uP${i}`] = o
        ? [
            o.x + o.ox,
            o.y + o.oy - w.sy,
            o.S * (o.k === 0 ? 1.9 : 1.35),
            o.lamp * flicker * (o.figure ? 0.3 : 1),
          ]
        : [0, 0, 1, 0];
      if (o) numbers.uK[i] = (o.lamp + o.flare * 1.4) * o.gain * flicker;
      textures[`tO${i}`] = o?.light.t[0] ?? w.light.none.c;
    }
    return { numbers, textures };
  }
  // the glasses themselves, over a picture of the table
  draw(table, flicker) {
    const { w } = this,
      { card, place } = w,
      { W, H } = place;
    card.over(true);
    card.use(this.stand);
    for (const o of this.all.filter((g) => g.seen && g.pictures).sort((p, q) => p.y + p.oy - q.y - q.oy)) {
      const [a, b, c, d] = this.#around(o, o.part);
      card.set({
        uPart: o.part,
        uAt: [o.x + o.ox, o.y + o.oy - w.sy, o.S, 0],
        uR: [W, H],
        uLamp: ((o.figure ? 0.08 + 0.52 * o.lamp : 0.35 + 0.65 * o.lamp) + o.flare * 0.4) * flicker,
      });
      card.textures({ tI: table, t0: o.pictures.t[0], t1: o.pictures.t[1], t2: o.pictures.t[2] });
      card.draw([a / W, 1 - d / H, c / W, 1 - b / H]);
    }
  }
  // the glass under a spot of the window that a hand can take
  at(x, y) {
    return this.all.find((o) => {
      if (!o.seen || !o.pictures || o.figure) return false;
      const a = (x - o.x - o.ox) / o.S,
        b = (y - (o.y + o.oy - this.w.sy)) / o.S;
      if (o.k === 0) return Math.abs(a) < o.wide && b > -0.75 && b < 0.12;
      if (o.k === 4)
        return Math.hypot(a, b / 0.76) < 0.6 || (a > 0.3 && a < 1.2 && Math.abs(b - a * 0.86) < 0.16);
      return Math.hypot(a / 0.44, (b + 0.32) / 0.72) < 1;
    });
  }
  drag(o, dx, dy) {
    const { W, H } = this.w.place;
    o.ox = clamp(o.ox + dx, -W * 0.4, W * 0.4);
    o.oy = clamp(o.oy + dy, -H * 0.25, H * 0.3);
    if (o.name !== 'crystal') return;
    o.spin += dx * 0.012;
    if (!this.w.card.soft) o.dirty = true;
  }
  crack(o, on) {
    if (!o || o.crack === +on) return;
    o.crack = +on;
    o.dirty = true;
  }
}
