/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sixth table: a mould. For every app it closes, wax is poured in, and it opens again on that app's picture, which is a candle.
import * as T from '../kit/three.min.js';
import { apps } from '../apps.js';
import { Half, mapOf } from '../mould.js';
import { $, calm, clamp, smooth } from '../page.js';
import { dish, metal } from '../stuff.js';
import { wax } from '../wax/matter.js';
import { Place } from './place.js';

const KINDS = {
  wide: {
    rise: 5.4,
    front: 3.8,
    frame: { at: [0, 2.15, 1.6], pitch: 8, wide: 9.4, high: 5.4, blur: 0.5 },
    text: [-4.2, 3.95, 3.9],
    aside: [-3.5, -0.12, 3.2],
    x: 1.25,
    size: 2.3,
    open: 2.05,
    small: { x: -1.75, z: 2.2, r: 0.17, tall: 0.95 },
  },
  tall: {
    rise: 9,
    front: 3.4,
    frame: { at: [0, 3.8, 1.5], pitch: 8, wide: 4.2, high: 8.5, blur: 0.46 },
    text: [-1.82, 6.75, 3.6],
    aside: [-1.6, -0.3, 2.6],
    x: -0.35,
    size: 2.1,
    open: 1.95,
    small: { x: -1.62, z: 2.6, r: 0.12, tall: 0.5 },
  },
};
const Z = 1.2; // how far in front of the step behind it the mould stands
const EDGE = 0.36; // iron round the picture
const DEEP = 0.24;
const THICK = 0.4; // the candle
const [SHUT, POUR, SET, OPEN] = [0.5, 0.95, 0.2, 0.75]; // seconds that each part takes
const [RUN, STOP] = [0.2, 0.15]; // the wax needs so long to reach the mould, and so long to run dry
const OPENS = SHUT + POUR + SET;
// when a lid that is so far open would be there on its way down: `smooth` the other way round
const closing = (gate) => SHUT * (0.5 - Math.sin(Math.asin(2 * gate - 1) / 3));

export class Apps extends Place {
  constructor(world) {
    super(world, 'apps');
    const layout = KINDS[this.kind];
    // On a shallow phone the six app controls take up almost half
    // the shelf. Leave enough bare wood between them and the iron.
    this.set = world.low ? { ...layout, x: 1.71, small: { ...layout.small, tall: 0.73 } } : layout;
    this.frame = this.set.frame;
    this.key = 14;
    this.gate = 1; // how far the mould is open
    this.t = null;
    this.goal1 = null; // the app that is cast as soon as the mould is shut
    this.cuts = new Map();
  }
  plan() {
    this.rise = this.set.rise;
    this.front = this.set.front;
  }
  build() {
    const { set, group } = this;
    const [tx, ty, tw] = set.text;
    const words = this.pin($('[data-pin="app"]'), tw, [tx, ty, 0.02]);
    const [ax, ay, aw] = set.aside;
    const note = this.pin($('.aside', this.el), aw, [ax, ay, this.front + 0.01]);
    if (this.world.low) {
      const { w, h } = this.world;
      const width = Math.min(w * 0.473, Math.max(269, w * 0.424));
      this.fit(words, w * 0.034, Math.max(54, h * 0.17), width, h - 15);
      this.fit(note, w * 0.54, Math.max(57, h * 0.14), w * 0.428);
    } else {
      // Keep the caption with its controls. The lip of the step
      // below the mould can be entirely outside the frame.
      const { w, h, tall } = this.world;
      if (tall) {
        const left = Math.max(14, w * 0.066);
        this.fit(words, left, Math.max(62, h * 0.121), w - 2 * left, h * 0.592);
      }
      const gap = 10;
      note.el.style.width = words.el.style.width;
      note.ppu = words.ppu;
      note.high = note.el.offsetHeight / words.ppu;
      note.o = [words.o[0], words.o[1] - words.high - gap / words.ppu, words.o[2]];
      if (tall) {
        words.travel = Math.max(0, words.el.offsetHeight + gap + note.el.offsetHeight - words.foot);
        note.shift = words.shift = words.travel / words.ppu;
        this.extra = Math.max(this.extra ?? 0, words.travel);
      }
    }
    const iron = metal([0.2, 0.17, 0.15], 0.34);
    const [w, h] = [set.size + EDGE * 2, set.size + EDGE * 1.7];
    this.back = new Half(w, h, DEEP, iron);
    this.back.group.position.set(set.x, 0, Z);
    this.lid = new Half(w, h, DEEP, iron);
    // the lid turns round its right side
    this.hinge = new T.Group();
    this.hinge.position.set(set.x + w / 2 + 0.02, 0, Z + 0.02);
    this.lid.group.position.x = -w / 2 - 0.02;
    this.lid.group.rotation.y = Math.PI;
    this.hinge.add(this.lid.group);
    group.add(this.back.group, this.hinge);
    for (const y of [0.2, 0.8]) {
      const knuckle = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.34, 18), metal());
      knuckle.position.set(set.x + w / 2 + 0.03, h * y, Z + 0.01);
      group.add(knuckle);
    }
    this.top = h;
    // what is poured: a thin stream from somewhere above
    this.stream = new T.Mesh(new T.CylinderGeometry(0.035, 0.022, 1, 14, 10), wax({ glow: 1.6, rough: 0.1 }));
    this.stream.visible = false;
    group.add(this.stream);
    this.cast(apps.app);
    this.stub(set.small);
    this.off?.();
    this.off = apps.onFrame(({ app }) => this.change(app));
  }
  // a candle to work by, which burns while the mould is shut
  stub({ x, z, r, tall }) {
    const plate = dish(r);
    plate.position.set(x, 0, z);
    this.group.add(plate);
    this.small = this.candle(
      'work',
      { shape: 'round', r, tall, cell: 0.026, seed: 61, low: 0.3, fresh: 0.05, runs: 10, fat: 0.8 },
      [x, 0.02, z],
      { give: 2.6, size: 0.9, from: 0.9 },
    );
  }
  cast(app) {
    if (!app) return;
    const { set, world } = this;
    if (this.app === app) return;
    if (!this.cuts.has(app)) {
      if (this.cuts.size >= 4) this.cuts.delete(this.cuts.keys().next().value);
      this.cuts.set(app, mapOf(app, set.size));
    }
    const map = this.cuts.get(app);
    this.back.cut(map, this.lid);
    this.count = (this.count ?? 0) + 1;
    const spec = {
      shape: 'map',
      held: true,
      map,
      tall: map.top,
      thick: THICK,
      cell: world.tall ? 0.03 : 0.028,
      seed: 12 + this.count,
      low: 0.5,
      fresh: 0.05,
      runs: 15,
    };
    if (!this.picture) {
      this.picture = this.candle('picture', spec, [set.x, 0.02, Z + 0.04], { give: 1.25, from: 0.93 });
    } else {
      const c = this.picture;
      world.foundry.cast('apps pour ' + this.count, { kind: 'candle', ...spec }, c.lump);
      for (const f of c.burning) Object.assign(f, { size: 0, light: 0, put: false, lit: 1 });
      for (const print of c.mat.own.uPrint.value) print.w = 0;
      c.from = null;
    }
    const dye =
      app.motion === 'attract'
        ? [0.89, 0.16, 0.095]
        : app.motion === 'orbit'
          ? [0.34, 0.29, 0.95]
          : app.motion === 'pour'
            ? [0.13, 0.67, 0.81]
            : [0.88, 0.7, 0.44];
    for (const m of [this.picture.mat, this.stream.material]) {
      m.own.uTint.value.set(...dye);
      m.own.uGlow.value = app.motion === 'pour' ? 1.6 : 1.2;
    }
    this.stream.scale.x = this.stream.scale.z = app.motion === 'pour' ? 1.55 : 1;
    world.place('studio')?.take(this.picture, dye, app);
    this.app = app;
  }
  // a new app: close (from wherever the lid is), pour, wait, open.
  // The old candle stands in the mould until the lid hides it.
  change(app) {
    this.world.shown = null;
    this.goal1 = null;
    if (calm() || !this.near) {
      this.t = null;
      this.cast(app);
    } else if (this.t === null || this.t < SHUT || this.t > OPENS) {
      this.goal1 = app;
      if (this.t === null || this.t > OPENS) this.t = closing(this.gate);
    } else {
      // Shut already: nobody sees the picture change, and the wax that
      // is still running goes into the new one.
      this.cast(app);
      if (this.t < SHUT + POUR - STOP) this.t = Math.min(this.t, SHUT + RUN);
      else {
        this.t = SHUT;
        this.world.sound('pour', this.world.side(this.set.x));
      }
    }
  }
  goal() {
    const f = this.picture?.burning.find((b) => b.size > 0);
    return f ? [f.x, f.y, f.z] : [this.o.x + this.set.x, this.o.y + 2, this.o.z + Z];
  }
  streams() {
    const x = this.set.x;
    return [
      { x, long: 1 },
      { x: x - 0.5, long: 0.5, born: 0.1, lasts: 0.8 },
      { x: x + 0.45, long: 0.25, born: 0.2, lasts: 0.6, fat: 0.07 },
    ];
  }
  tap(x, y) {
    if (Math.abs(x - this.set.x) > this.set.size / 2 + EDGE || y - this.o.y > this.top || y < this.o.y)
      return false;
    if (apps.list.length < 2) return false;
    apps.next();
    return true;
  }
  step(part, dt, time) {
    this.near = part.come > 0.6 && part.go < 0.4 && part.seen;
    const { set, stream, picture } = this;
    if (this.t !== null) this.move(dt);
    this.gate =
      this.t === null ? 1 : this.t < SHUT ? 1 - smooth(0, SHUT, this.t) : smooth(OPENS, OPENS + OPEN, this.t);
    this.hinge.rotation.y = set.open * this.gate;
    const pouring =
      this.t === null
        ? 0
        : smooth(SHUT, SHUT + RUN, this.t) * (1 - smooth(SHUT + POUR - STOP, SHUT + POUR, this.t));
    stream.visible = pouring > 0;
    if (stream.visible) {
      const from = this.top + 3.2;
      const end = this.t < SHUT + POUR / 2 ? from - (from - this.top * 0.9) * pouring : this.top * 0.9;
      const top = this.t < SHUT + POUR / 2 ? from : from - (from - end) * (1 - pouring);
      stream.scale.y = Math.max(0.01, top - end);
      stream.position.set(set.x + 0.012 * Math.sin(time * 5), (top + end) / 2, Z + 0.02);
      stream.material.own.uWick.value[0].set(
        this.o.x + set.x,
        this.o.y + this.top + 0.5,
        this.o.z + Z + 0.1,
        1.1,
      );
    }
    this.small.lump.want = clamp(0.04 + 0.3 * part.read + 0.3 * part.go);
    this.tend(this.small, part, time);
    if (!picture) return;
    picture.mesh.visible = this.gate > 0.02 && picture.lump.has !== null;
    picture.mesh.position.z = Z + 0.04 + smooth(0.3, 1, this.gate) * 0.21;
    // it only burns once it is out
    picture.ready = this.t === null ? 1 : smooth(0.75, 0.95, this.gate);
    picture.lump.want = clamp(0.02 + 0.3 * part.read + 0.25 * part.go);
    this.tend(picture, part, time);
    // The matching candle on the shelf and the casting share a mesh.
    const shelf = this.world.place('studio');
    picture.lump.on = part.seen || !!(shelf?.stamp && shelf.group.visible && shelf.stamp.mesh.visible);
  }
  move(dt) {
    const before = this.t;
    this.t += dt;
    // a slow phone may still be at work on the new candle: the lid waits for it
    if (this.t >= OPENS && before < OPENS && this.picture?.lump.has === null) this.t = before;
    const past = (at) => before < at && this.t >= at;
    const side = this.world.side(this.set.x);
    if (this.goal1 && this.t >= SHUT) {
      this.world.sound('shut', side);
      this.cast(this.goal1);
      this.goal1 = null;
      this.world.sound('pour', side);
    }
    if (past(OPENS)) this.world.sound('open', side);
    if (this.t > OPENS + OPEN) this.t = null;
  }
}
