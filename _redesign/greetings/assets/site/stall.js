/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the bomb does to the popcorn machine. The letter tiles on the counter spell a short word; the bang throws all of them up,
// brings out the ones that were still in the machine, and they come down as a longer one.
import * as T from './kit/three.min.js';
import { clamp, mix, rng, smooth, TAU } from './kit/shape.js';
import { Many, ball, mesh } from './kit/geo.js';
import { mixed, read, tiles } from './speller.js';
import { INK, gouache } from './paint.js';
import { whole } from './kit/detail.js';
import { dab } from './town/build.js';
import { LID, LONG, MACHINE, MOUTH, TILE, TOP, bomb, flake, lid, stand, tile } from './town/stand.js';

const FUSE = 1.25, // seconds
  G = 9.8,
  CORN = 300;
const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name }));

export class Stall {
  // detail: keeps small things as plain as they look
  constructor(detail) {
    const paint = gouache();
    this.group = new T.Group();
    this.group.add(detail.add(mesh(whole(stand()), gouache({ side: T.DoubleSide }))));
    this.lid = mesh(lid(), paint);
    this.lid.position.set(...LID);
    const b = bomb();
    this.bomb = new T.Group();
    this.spark = mesh(b.spark, paint);
    this.bomb.add(mesh(b.body, paint), this.spark);
    this.bomb.position.set(MACHINE, LID[1] + 0.27, 0.05);
    this.bomb.visible = tiles.length > 0;
    this.group.add(this.lid, this.bomb);
    // no more room than there is on the counter, however long the word
    const room = LONG / 2 - 0.1 - (MACHINE + 0.72),
      step = Math.min(TILE + 0.05, room / Math.max(1, tiles.length)),
      size = Math.min(1, step / (TILE + 0.05));
    this.slot = (i) => [MACHINE + 0.72 + step * (i + 0.5) + (room - step * tiles.length) * 0.5, TOP, 0.16];
    this.tiles = tiles.map((t) => {
      const m = mesh(tile(t.letter), paint);
      m.scale.setScalar(size);
      m.position.set(...(t.late ? MOUTH : this.slot(t.i)));
      m.visible = !t.late;
      this.group.add(m);
      return { m, late: t.late, i: t.i, turn: 0 };
    });
    this.corn = new Many(flake(0.105), paint, CORN);
    this.puffs = new Many(dab(ball(1, 18, 12), INK.cream, 0.9), paint, 9);
    this.group.add(detail.add(this.corn.mesh), this.puffs.mesh);
    this.t = -1; // seconds since the bang; below 0 nothing is in the air
    this.fuse = 0;
    this.times = 0;
    this.lean();
  }
  // the tiles stand on a counter that somebody wipes: not one of them is quite straight
  lean() {
    for (const q of this.tiles)
      q.m.rotation.set(-0.07, q.turn || (q.turn = Math.sin(q.i * 7.3 + this.times) * 0.09), 0);
  }
  letters(on) {
    this.fuse = 0;
    this.t = -1;
    this.done = null;
    this.lid.position.set(...LID);
    this.lid.rotation.set(0, 0, 0);
    this.bomb.visible = on && this.tiles.length > 0;
    this.corn.clear().done();
    this.puffs.clear().done();
    for (const q of this.tiles) {
      q.m.visible = on && !q.late;
      q.m.position.set(...(q.late ? MOUTH : this.slot(q.i)));
      q.turn = 0;
    }
    this.lean();
  }
  get busy() {
    return this.fuse > 0 || (this.t >= 0 && this.t < 3.2);
  }
  // done: told what the tiles say when they are down again
  light(calm, done) {
    if (this.busy || !this.tiles.length) return false;
    this.done = done;
    this.calm = calm;
    this.fuse = calm ? 0.01 : FUSE;
    if (!calm) noise('fuse');
    return true;
  }
  bang() {
    const places = mixed(this.times),
      r = rng(this.times * 31 + 5);
    this.times++;
    this.says = read(places);
    this.t = 0;
    this.bomb.visible = false;
    if (!this.calm) noise('bang');
    places.forEach((which, i) => {
      const q = this.tiles[which],
        out = !q.m.visible,
        to = this.slot(i);
      q.from = out ? [...MOUTH] : q.m.position.toArray();
      q.to = to;
      q.wait = out ? 0.05 + r() * 0.3 : 0.02 + Math.abs(q.from[0] - MACHINE) * 0.03;
      q.long = 1.35 + r() * 0.75;
      q.spin = [Math.round(1 + r() * 2) * (r() < 0.5 ? -1 : 1), Math.round(r() * 2), r() < 0.5 ? 1 : 0];
      q.turn = 0;
      q.down = false;
      q.m.visible = !out;
    });
    this.bits = Array.from({ length: CORN }, () => {
      const a = r() * TAU,
        v = 2.2 + r() * 4.6;
      return {
        at: r() * 0.35,
        v: [Math.cos(a) * v * (0.35 + r() * 0.5), 4 + r() * 6.5, Math.sin(a) * v * 0.5 + 0.8],
        s: 0.7 + r() * 0.7,
        a: r() * TAU,
        w: 3 + r() * 9,
      };
    });
  }
  // true while something moves, so that somebody paints the shadows again
  tick(dt, time) {
    this.spark.rotation.z = time * 9;
    if (this.fuse > 0) {
      this.fuse -= dt;
      const s = 0.25 * (1.5 + 0.5 * Math.sin(time * 43));
      this.spark.scale.setScalar(s / 0.25);
      if (this.fuse <= 0) this.bang();
      return true;
    }
    this.spark.scale.setScalar(1);
    if (this.t < 0) return false;
    if (this.calm) this.t = 99;
    this.t += dt;
    this.fly();
    this.scatter();
    if (this.t > 9) {
      this.t = -1;
      this.bomb.visible = true;
      this.corn.clear().done();
      this.puffs.clear().done();
    }
    return true;
  }
  fly() {
    const { t } = this;
    let up = 0;
    for (const q of this.tiles) {
      const k = clamp((t - q.wait) / q.long);
      if (t < q.wait) {
        up++;
        continue;
      }
      q.m.visible = true;
      // up and down again under its own weight, turning a whole number of times
      const high = (G * q.long * q.long) / 8;
      q.m.position.set(
        mix(q.from[0], q.to[0], k),
        mix(q.from[1], q.to[1], k) + 4 * high * k * (1 - k),
        mix(q.from[2], q.to[2], k) + Math.sin(k * Math.PI) * 0.5,
      );
      q.m.rotation.set(-0.07 + q.spin[0] * TAU * k, q.spin[1] * TAU * k, q.spin[2] * TAU * k);
      if (k < 1) up++;
      else if (!q.down) {
        q.down = true;
        if (!this.calm) noise('pop');
      }
    }
    if (!up && this.done) {
      this.lean();
      this.done(this.says);
      this.done = null;
    }
    const k = clamp(t / 1.5);
    this.lid.position.set(LID[0], LID[1] + 4 * 2.75 * k * (1 - k), LID[2]);
    this.lid.rotation.set(TAU * k * 2, 0, k < 1 ? Math.sin(k * 9) * 0.3 : 0);
  }
  scatter() {
    const { t, corn, puffs } = this;
    corn.clear();
    puffs.clear();
    if (this.calm) return (corn.done(), puffs.done());
    const gone = smooth(9, 7, t);
    for (const b of this.bits) {
      const s = t - b.at;
      if (s < 0) continue;
      let x = MOUTH[0] + b.v[0] * s,
        z = MOUTH[2] + b.v[2] * s,
        y = MOUTH[1] + b.v[1] * s - (G / 2) * s * s;
      const land = (b.v[1] + Math.sqrt(b.v[1] ** 2 + 2 * G * (MOUTH[1] - 0.06))) / G;
      let a = b.a + b.w * s;
      if (s > land) {
        // one small bounce, and then it lies there
        const e = Math.min(s - land, 0.36);
        x = MOUTH[0] + b.v[0] * (land + e * 0.4);
        z = MOUTH[2] + b.v[2] * (land + e * 0.4);
        y = 0.06 + 1.76 * e - (G / 2) * e * e;
        a = b.a + b.w * land;
      }
      corn.put(x, Math.max(0.05, y), z, a, a * 0.7, 0, b.s * gone);
    }
    // the smoke, painted: round, cream, gone in a second
    for (let i = 0; i < 9; i++) {
      const s = clamp((t - i * 0.03) / 1.2),
        a = i * 2.4;
      if (s > 0 && s < 1)
        puffs.put(
          MOUTH[0] + Math.cos(a) * s * 1.3,
          MOUTH[1] + 0.3 + s * (1.2 + (i % 3) * 0.7),
          Math.sin(a) * s * 0.7,
          0,
          a,
          0,
          (0.25 + (i % 4) * 0.12) * Math.sin(Math.min(1, s * 1.25 + 0.12) * Math.PI) * 1.6,
        );
    }
    corn.done();
    puffs.done();
  }
}
