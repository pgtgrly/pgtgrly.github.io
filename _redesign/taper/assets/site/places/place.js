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
  pin(el, wide, o, turn = 0, flat = false) {
    if (!el) return null;
    const long = flat ? 1 / Math.sin((this.frame.pitch * Math.PI) / 180) : 1;
    const p = { el, wide, place: this, o, turn, flat, long, show: 1, ppu: this.ppu * this.nearer(o) };
    el.style.width = `${Math.round(wide * p.ppu)}px`;
    el.classList.add('pin');
    p.high = (el.offsetHeight / p.ppu) * long;
    this.pins.push(p);
    return p;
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
    const list = this.items ?? [];
    const i = list.findIndex((q) => q.contains(el));
    return i < 0 ? 0 : i / Math.max(1, list.length - 1);
  }
  // what runs down from here: [{ x, long: share of the way, fat, born, lasts }], the first is the one that is followed
  streams() {
    return [{ x: 0, long: 1 }];
  }
  plan() {}
  build() {}
  step() {}
}
