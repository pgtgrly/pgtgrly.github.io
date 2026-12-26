/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The other worlds: one globe for each on the wall. Their insides are built one after another, painted once, and let go again;
// only the few that somebody is near stay alive and snow.
import { V } from '../kit/geo.js';
import { smooth } from '../kit/shape.js';
import { Tiny } from '../tiny/parts.js';
import { recipe, seed } from '../tiny/all.js';
import { Mini } from '../glass/mini.js';
import { Ball } from '../glass/ball.js';
import { Crowd } from '../glass/crowd.js';
import { seen } from './page.js';

export const make = (name) => {
  const plan = recipe(name);
  const tiny = new Tiny(seed(name));
  plan.draw(tiny);
  return {
    mini: new Mini(tiny, plan.weather, seed(name) % 997),
    ball: new Ball({ back: plan.back?.[0], strength: plan.back?.[1] ?? 0, tint: plan.tint }),
  };
};
const drop = ({ mini, ball }) => {
  for (const o of [...mini.group.children, ball.far, ball.near]) {
    if (o.parent === mini.group) o.geometry.dispose();
    o.material.dispose();
  }
};

const LIES = 10; // seconds until the snow lies again

export class Collection {
  constructor(w, worlds, spots, eye) {
    this.w = w;
    this.eye = eye;
    this.worlds = worlds;
    this.spots = spots.map((s, i) => ({ ...s, i, tile: i % this.worlds.length, c: V(s.x, s.y, s.z) }));
    const been = seen();
    for (const s of this.spots) s.lit = been.has(this.worlds[s.tile].name) ? 1 : 0;
    this.crowd = new Crowd(w.look.r, {
      globes: this.spots,
      squares: this.worlds.length,
      px: w.phone ? 96 : 160,
    });
    w.scene.add(this.crowd.mesh);
    this.order = this.spots
      .map((_, i) => i)
      .sort((a, b) => spots[a].x - spots[b].x + (spots[b].y - spots[a].y) * 0.3);
    this.done = 0;
    this.awake = new Map(); // spot -> { mini, ball, left }
  }
  // builds and paints one more globe; false when all are there
  next() {
    if (this.done >= this.order.length) return false;
    const s = this.spots[this.order[this.done++]];
    if (s.i >= this.worlds.length) return this.done < this.order.length;
    const it = make(this.worlds[s.tile].name);
    it.mini.tick(60);
    this.paint(s, it);
    drop(it);
    this.crowd.set(s.i, 2, 1);
    return true;
  }
  paint(s, it) {
    it.mini.u.uLit.value = s.lit;
    this.crowd.sheet.paint(s.tile, it, s.c, s.r, this.eye);
  }
  // take globe i off the wall, or put it back
  empty(i, yes) {
    const { at } = this.crowd;
    at.array[i * 4 + 3] = yes ? 0 : this.spots[i].r;
    at.needsUpdate = true;
  }
  // its snow goes up. It is built again for that, and forgotten when everything lies still
  wake(i, force = 1) {
    const it = this.awake.get(i);
    if (it) {
      if (it.mini.twist[0] > 1.2) it.mini.shake(force);
      it.left = LIES;
      return;
    }
    const { w } = this;
    if (this.done < this.order.length || this.awake.size >= (w.soft ? 1 : w.phone ? 2 : 4)) return;
    const s = this.spots[i];
    if (s.i >= this.worlds.length) return;
    const fresh = make(this.worlds[s.tile].name);
    fresh.mini.shake(force);
    this.awake.set(i, { ...fresh, left: LIES });
  }
  // at: the globe under the pointer, or -1. seen: how well the wall can be seen, 0 to 1
  tick(dt, at, seen) {
    const own = this.crowd.own.array;
    for (let i = 0; i < this.spots.length; i++) {
      const near = i === at ? 1 : 0;
      const was = own[i * 4 + 3];
      if (Math.abs(was - near) > 0.004) this.crowd.set(i, 3, was + (near - was) * smooth(0, 0.16, dt));
    }
    if (at >= 0 && at !== this.last) this.wake(at);
    this.last = at;
    // now and then one of them snows by itself
    this.pause = (this.pause ?? 1.5) - dt;
    if (this.pause < 0 && seen > 0.5 && !this.w.still) {
      this.pause = 1.6 + this.w.rand() * 2.4;
      this.wake(Math.floor(this.w.rand() * this.spots.length), 0.8);
    }
    for (const [i, it] of this.awake) {
      it.left -= dt;
      it.mini.tick(dt);
      if (seen > 0) this.paint(this.spots[i], it);
      if (it.left > 0) continue;
      this.awake.delete(i);
      drop(it);
    }
  }
}
