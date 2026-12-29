/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The second table: a folded letter for every talk. The wax that came down from the name closes them, and a stamp presses a sign into each.
import * as T from '../kit/three.min.js';
import { $, $$, ease, smooth } from '../page.js';
import { seal } from '../seal.js';
import { dish, metal, paper, plain, turned } from '../stuff.js';
import { Place } from './place.js';

const KINDS = {
  wide: {
    cols: 3,
    w: 2.72,
    d: 2.35,
    gap: 0.3,
    top: 1.62,
    head: [-4.25, 0.42],
    frame: { pitch: 60, wide: 9.4, high: 5.6, blur: 0.42 },
  },
  tall: {
    cols: 1,
    w: 3.4,
    d: 2.0,
    gap: 0.26,
    top: 1.85,
    head: [-1.66, 0.4],
    frame: { pitch: 60, wide: 3.95, high: 7.9, blur: 0.4 },
  },
};
const SEAL = 0.34; // its radius
const FOLD = 0.68; // the upper part of the letter folds down to here
const VISIBLE = 0.9; // the share of the picture that the letters may fill
const COME = [0.4, 0.98]; // the share of the way during which the seals are made

// one sheet: a little warped, as paper is that has been folded and carried about
function sheet(w, d, { lift = 0, seed = 0, curl = 0.02 }) {
  const g = new T.PlaneGeometry(w, d, 36, 26);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, z] = [p.getX(i) / w, p.getZ(i) / d];
    const wave = Math.sin(x * 5 + seed) * Math.sin(z * 4 + seed * 2) * 0.006;
    const corner = Math.max(0, Math.abs(x) + Math.abs(z) - 0.72) ** 2 * curl * 6;
    p.setY(i, lift + wave + corner);
  }
  g.computeVertexNormals();
  return g;
}

export class Talks extends Place {
  constructor(world) {
    super(world, 'talks');
    this.set = world.low
      ? {
          ...KINDS.wide,
          cols: 2,
          w: 4.05,
          d: 2.7,
          top: 2.05 + Math.max(0, 432 - world.h) * 0.006,
          head: [-4.13, 0.82],
        }
      : { ...KINDS[this.kind] };
    this.items = $$('.sheet', this.el);
    this.frame = { ...this.set.frame, at: [0, 0, 0] };
    this.key = 115;
  }
  plan() {
    const { set, items } = this;
    this.rise = 4.6;
    const cols = Math.min(set.cols, Math.max(1, items.length === 4 ? 2 : items.length));
    const w = cols === 1 && !this.world.tall ? 3.8 : set.w;
    const rows = Math.ceil(items.length / cols);
    this.grid = { cols, rows, w };
    // Cut the paper to the typeset title and address. The far edge is
    // about nine per cent smaller. Measure there so even the back row
    // clears its own wax seal. Batch the writes before measuring.
    const px = this.ppu * 0.9;
    const heading = $('.heading', this.el);
    const headWidth = this.world.tall ? 2.5 : 4.4;
    heading.style.width = Math.round(headWidth * px) + 'px';
    for (const el of items) el.style.width = Math.round((w - 0.34) * px) + 'px';
    const dots = px * Math.sin((this.frame.pitch * Math.PI) / 180);
    if (!this.world.low) set.top = Math.max(set.top, set.head[1] + heading.offsetHeight / dots + 0.29);
    for (const el of items) {
      const title = el.querySelector('a').offsetHeight / dots;
      const address = el.offsetHeight / dots;
      set.d = Math.max(set.d, address + 0.36, (title + SEAL + 0.25) / FOLD);
    }
    const deep = set.top + rows * (set.d + set.gap);
    this.front = deep + (this.world.tall ? 1.15 : 0.55);
    const seen = (this.high / Math.sin((set.frame.pitch * Math.PI) / 180)) * VISIBLE;
    const all = this.front - 0.1;
    this.frame.at[2] = all > seen ? seen / 2 + 0.05 : all / 2 + 0.05;
    this.fall = [0, 0, Math.max(0, all - seen)];
  }
  build() {
    const { set, grid, group, world } = this;
    const [hx, hz] = set.head;
    const heading = this.pin($('.heading', this.el), world.tall ? 2.5 : 4.4, [hx, 0.005, hz], 0, true);
    const [sheets, folds] = [paper(), paper([0.8, 0.66, 0.45])];
    this.letters = this.items.map((el, i) => {
      const row = Math.floor(i / grid.cols);
      const here = Math.min(grid.cols, this.items.length - row * grid.cols);
      const turn = Math.sin(i * 2.4 + 1) * (world.tall ? 0.022 : 0.05);
      const g = new T.Group();
      g.position.set(
        ((i % grid.cols) - (here - 1) / 2) * (grid.w + set.gap),
        0.012,
        set.top + row * (set.d + set.gap) + set.d / 2,
      );
      g.rotation.y = turn;
      const under = new T.Mesh(sheet(grid.w, set.d, { seed: i }), sheets);
      const mat = folds.clone();
      Object.assign(mat.uniforms, folds.uniforms, { uSeal: { value: new T.Vector4() } });
      const fold = new T.Mesh(
        sheet(grid.w - 0.012, set.d * FOLD, { lift: 0.022, seed: i + 5, curl: 0.05 }),
        mat,
      );
      fold.position.z = -set.d * (1 - FOLD) * 0.5;
      const wax = seal(el.textContent, SEAL, { own: i === 1 });
      const at = [grid.w * (world.tall ? 0.33 : 0.3), 0.03, set.d * (FOLD - 0.5) + 0.02];
      wax.position.set(...at);
      wax.rotation.y = i * 1.3;
      g.add(under, fold, wax);
      group.add(g);
      g.updateMatrixWorld();
      const spot = new T.Vector3(...at).applyMatrix4(g.matrixWorld).add(this.o);
      const corner = new T.Vector3(-grid.w / 2 + 0.17, 0.05, -set.d / 2 + 0.15).applyMatrix4(g.matrix);
      // The reader travels down the table. Set the later rows for
      // the distance at which they are read, not the opening view.
      const z = corner.z - (this.fall[2] * row) / Math.max(1, grid.rows - 1);
      const density = this.ppu * this.nearer([corner.x, corner.y, z]);
      this.pin(el, grid.w - 0.34, corner.toArray(), turn, true, density);
      const l = { el, g, wax, fold, mat, spot, open: 0, asked: false };
      const { signal } = world.events;
      el.addEventListener('focusin', () => this.ask(l, true), { signal });
      el.addEventListener('focusout', () => this.ask(l, false), { signal });
      return l;
    });
    const aside = $('.aside', this.el);
    const detail = this.pin(
      aside,
      world.tall ? 2.2 : 3.4,
      world.tall ? [hx, 0.005, this.front - 0.98] : [1.2, 0.005, hz + 0.2],
      0,
      true,
    );
    if (world.low) {
      this.fit(heading, world.w * 0.059, Math.max(52, world.h * 0.12), world.w * 0.43);
      this.fit(detail, world.w * 0.513, Math.max(46, world.h * 0.12), world.w * 0.419);
    }
    this.lights();
    this.stamp = this.stampOf();
    group.add(this.stamp);
  }
  streams() {
    const x = this.world.tall ? 0.3 : -0.4;
    return [
      { x, long: 1, fat: 0.095 },
      { x: x + 0.4, long: 0.42, born: 0.05, lasts: 0.8 },
      { x: x - 0.55, long: 0.7, born: 0.05, lasts: 0.9, fat: 0.07 },
      { x: x - 1.1, long: 0.28, born: 0.1, lasts: 0.6 },
      { x: x + 1.2, long: 0.55, born: 0.08, lasts: 0.8, fat: 0.07 },
    ];
  }
  ask(l, on) {
    if (on && !l.asked) this.world.sound('crack', this.world.side(l.spot.x));
    l.asked = on;
  }
  // a candle to seal letters by, in a brass dish, and a smaller one
  lights() {
    const { world, group } = this;
    const places = world.tall
      ? [[1.2, 0.72, 0.5, 0.17]]
      : [
          [0.36, 0.74, 0.62, 0.17],
          [4.1, 0.72, 0.42, 0.15],
        ];
    this.candles = places.map(([x, z, tall, r], i) => {
      const plate = dish(r);
      plate.position.set(x, 0, z);
      plate.rotation.y = 0.7 + i;
      group.add(plate);
      return this.candle(
        `light${i}`,
        {
          shape: 'round',
          r,
          tall,
          cell: 0.026,
          seed: 11 + i * 7,
          low: tall * 0.5,
          fresh: 0.04,
          runs: 9,
          fat: 0.8,
        },
        [x, 0.02, z],
        { give: 2.3, from: 0.92 + i * 0.03 },
      );
    });
  }
  stampOf() {
    const g = new T.Group();
    const brass = new T.Mesh(
      turned([
        [0, 0],
        [0.17, 0],
        [0.185, 0.02],
        [0.185, 0.07],
        [0.12, 0.1],
        [0.075, 0.14],
        [0.07, 0.24],
        [0.1, 0.27],
        [0.1, 0.3],
      ]),
      metal(),
    );
    const handle = new T.Mesh(
      turned([
        [0.075, 0.3],
        [0.1, 0.34],
        [0.062, 0.46],
        [0.085, 0.62],
        [0.13, 0.78],
        [0.125, 0.88],
        [0.06, 0.945],
        [0, 0.95],
      ]),
      plain([0.1, 0.028, 0.012], 0.25),
    );
    g.add(brass, handle);
    return g;
  }
  step(part, dt, time) {
    const { come, go, seen } = part;
    if (!seen && come < 0.5) this.pressed = 0;
    for (const c of this.candles) {
      c.lump.want = 0.2 + 0.5 * go;
      this.tend(c, part, time);
    }
    if (!seen) return;
    const many = this.letters.length;
    const all = smooth(...COME, come) * (many + 0.6);
    const rest = this.world.tall ? [1.38, 0, 1.36] : [4.1, 0, 1.55];
    let where = [...rest, 1];
    let done = 0;
    this.letters.forEach((l, i) => {
      const t = all - i;
      const { own } = l.wax;
      own.uDrop.value = smooth(0.02, 0.4, t);
      own.uPress.value = smooth(0.5, 0.62, t);
      own.uWet.value = 1 - smooth(0.5, 1.3, t);
      if (t > 0.6) done = i + 1;
      l.mat.uniforms.uSeal.value.set(l.spot.x, l.spot.z, SEAL, smooth(0.1, 0.4, t) * 0.8);
      l.open = ease(l.open, l.asked ? 1 : 0, dt, 9);
      own.uCrack.value = l.open;
      l.fold.rotation.x = -0.045 * l.open;
      l.fold.position.y = 0.012 * l.open;
      if (t > 0.3 && t < 0.95) {
        const high = 0.02 + 1.5 * (1 - smooth(0.3, 0.55, t)) + 1.7 * smooth(0.66, 0.95, t);
        where = [
          l.spot.x,
          high + 0.04,
          l.spot.z - this.o.z,
          smooth(0.3, 0.5, t) * (1 - smooth(0.7, 0.95, t)),
        ];
      }
    });
    if (done > (this.pressed ?? 0) && come < 1)
      this.world.sound('press', this.world.side(this.letters[done - 1].spot.x));
    this.pressed = done;
    this.stamp.position.set(where[0], where[1], where[2]);
  }
}
