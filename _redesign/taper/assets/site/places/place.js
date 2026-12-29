/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One tier of the steps and what is on it. Everything in a place is counted from the back edge of its own tier: x across, y up, z towards us.
import * as T from '../kit/three.min.js';
import { $, smooth } from '../page.js';
import { pillar } from '../wax/matter.js';

const LENS = (9 * Math.PI) / 180; // half of what the lens sees, from top to foot
export class Place {
  constructor(world, name) {
    Object.assign(this, {
      world,
      name,
      group: new T.Group(),
      el: $(`[data-stop="${name}"]`),
      flames: [],
      candles: [],
    });
    this.o = new T.Vector3();
    this.front = 0; // how deep the tier is
    this.rise = 5; // how far it lies below the one before
    this.fall = [0, 0, 0]; // how far the eye goes along while one reads on
    this.pins = [];
    this.key = 8; // how strong the light from our side is
  }
  get kind() {
    return this.world.tall ? 'tall' : 'wide';
  }
  // the height of the picture here, in units, and how many pixels a unit is
  get high() {
    const f = this.frame;
    return Math.max(f.high, f.wide / this.world.aspect);
  }
  get ppu() {
    return this.world.h / this.high;
  }
  // how much nearer something is than what the eye rests on: 1 is the same
  nearer([x, y, z]) {
    const { at, pitch, yaw = 0 } = this.frame;
    const [p, q] = [(pitch * Math.PI) / 180, (yaw * Math.PI) / 180];
    const d =
      (x - at[0]) * Math.sin(q) * Math.cos(p) +
      (y - at[1]) * Math.sin(p) +
      (z - at[2]) * Math.cos(q) * Math.cos(p);
    const far = this.high / 2 / Math.tan(LENS);
    return far / (far - d);
  }
  // the lowest height that can still be seen so far in front, before one has read anything
  foot(z) {
    const { at, pitch } = this.frame;
    const p = (pitch * Math.PI) / 180;
    const half = this.high / 2 / this.nearer([0, at[1] - this.high / 2, z]);
    return at[1] + ((z - at[2]) * Math.sin(p) - half) / Math.cos(p);
  }
  // words that lie on a surface: `o` is the top left corner, `wide` is in units
  pin(el, wide, o, turn = 0, flat = false, density = null) {
    if (!el) return null;
    const long = flat ? 1 / Math.sin((this.frame.pitch * Math.PI) / 180) : 1;
    const p = {
      el,
      wide,
      place: this,
      o,
      turn,
      flat,
      long,
      show: 1,
      ppu: density ?? this.ppu * this.nearer(o),
    };
    el.style.width = `${Math.round(wide * p.ppu)}px`;
    el.classList.add('pin');
    p.high = (el.offsetHeight / p.ppu) * long;
    this.pins.push(p);
    return p;
  }
  // On a shallow screen set the words into the same board, using a margin
  // in screen pixels. Invert this tier's pitch once, then the camera still
  // carries the lettering naturally as it travels on to the next table.
  fit(p, x, y, width, foot = this.world.h - 12) {
    if (!p) return;
    const { at, pitch } = this.frame;
    const r = (this.world.h / 2 - y) / this.ppu;
    const a = (pitch * Math.PI) / 180;
    const sine = Math.sin(a);
    const cosine = Math.cos(a);
    const f = r / (this.high / 2 / Math.tan(LENS));
    const dy = cosine + f * sine;
    const dz = sine - f * cosine;
    const o = p.o;
    if (p.flat) o[2] = at[2] + ((o[1] - at[1]) * dy - r) / dz;
    else o[1] = at[1] + (r + (o[2] - at[2]) * dz) / dy;
    p.ppu = this.ppu * this.nearer(o);
    o[0] = at[0] + (x - this.world.w / 2) / p.ppu;
    p.el.style.width = Math.floor(width) + 'px';
    const height = p.el.offsetHeight;
    p.high = (height / p.ppu) * p.long;
    // A long inscription on the table grows as it comes towards us.
    // Invert the perspective divide at the near edge, too. A link
    // placed exactly on that edge is then wholly in the viewport.
    const q = ((foot - this.world.h / 2) * 2 * Math.tan(LENS)) / this.world.h;
    const stretch = p.flat ? 1 + (q * cosine) / sine : cosine - q * sine;
    p.foot = (foot - y) / Math.max(0.5, stretch);
    p.travel = Math.max(0, height - p.foot);
    if (p.travel) {
      p.shift = (p.travel / p.ppu) * p.long;
      this.extra = Math.max(this.extra ?? 0, p.travel);
    }
    return height;
  }
  flame(more) {
    const f = this.world.flames.add({ owner: this, light: 0, ...more });
    this.flames.push(f);
    return f;
  }
  // a candle with its flames. give: how much light each gives. from: the share of the way here at which it catches
  candle(id, spec, at, { give = 1, size = 1, from = null, ...look } = {}) {
    const c = pillar(this.world, `${this.name} ${id}`, spec, look);
    c.mesh.position.set(...at);
    this.group.add(c.mesh);
    c.burning = [0, 1, 2].map(() => this.flame({ size: 0 }));
    Object.assign(c, { give, size, from, burning: c.burning });
    this.candles.push(c);
    return c;
  }
  // keeps the flames on their wicks, and the light in the wax
  tend(c, { come, seen }, time) {
    const { lump, mesh, mat, burning } = c;
    lump.on = seen && mesh.visible;
    const { level, wicks, has } = lump;
    const { x, y, z } = mesh.position;
    const k = mesh.scale.x;
    const { o } = this;
    burning.forEach((f, i) => {
      const w = has === null || !mesh.visible ? null : wicks.find((q) => q.id === i);
      const slot = mat.own.uWick.value[i];
      f.size = w && w.w > 0.05 ? (0.35 + 0.65 * w.w) * c.size : 0;
      if (!f.size) {
        slot.w = f.light = 0;
        return;
      }
      const top = o.y + y + level * k;
      Object.assign(f, { x: o.x + x + w.x * k, y: top + 0.035 * c.size, z: o.z + z });
      f.ready = (c.from === null ? 1 : smooth(c.from, c.from + 0.05, come)) * (c.ready ?? 1);
      // a very slow swell, never a flicker
      const live =
        f.lit * (0.35 + 0.65 * w.w) * (0.95 + 0.05 * Math.sin(time * (2.1 + (f.seed % 1)) + f.seed * 40));
      slot.set(f.x, top - 0.02, f.z, live);
      f.light = c.give * live;
    });
  }
  // where the flame that comes down the wax has to go: a wick, on the whole scene
  goal() {
    const f = this.candles[0]?.burning[0];
    return f?.size ? [f.x, f.y, f.z] : [this.o.x, this.o.y + 1, this.o.z + 1];
  }
  // how far along its list something of this place is, 0 to 1
  share(el) {
    const moving = this.pins.find((p) => p.travel && p.el.contains(el));
    if (moving) {
      const box = moving.el.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      // Hidden pins have no useful projection yet. Offset boxes are in
      // their own plane, including the nav's positioned parent.
      let at = el.offsetHeight / 2;
      for (let q = el; q && q !== moving.el; q = q.offsetParent) at += q.offsetTop;
      if (!at) at = r.top - box.top + r.height / 2;
      return (at - moving.foot / 2) / moving.travel;
    }
    const list = this.items ?? [];
    const i = list.findIndex((q) => q.contains(el));
    return i < 0 ? 0 : i / Math.max(1, list.length - 1);
  }
  // Leave nine screen pixels outside the two falling ribbons. On a
  // short portrait phone the words also use the sides of this board.
  get rim() {
    const density = this.ppu * this.nearer([0, this.frame.at[1], 0]);
    return (this.world.w * 0.5 - 9) / density;
  }
  // what runs down from here: [{ x, long: share of the way, fat, born, lasts }], the first is the one that is followed
  streams() {
    return [{ x: 0, long: 1 }];
  }
  plan() {}
  build() {}
  step() {}
}
