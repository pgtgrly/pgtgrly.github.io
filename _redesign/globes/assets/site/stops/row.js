/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Globes in a row on wooden stands: one for each post along the bench, one for each talk on the window sill.
import { Globe } from '../glass/globe.js';
import { Tiny } from '../tiny/parts.js';
import { solid, stand } from '../room/props.js';

export class Row {
  // plans: miniatures. place(i): { x, y, z, r } of each stand. from, to: the part of the way it can be seen from
  constructor(w, M, plans, place, { from, to, seed, links = [], stands = '#4a2a1a' }) {
    Object.assign(this, { w, plans, from, to, seed, links });
    this.spots = plans.map((_, i) => place(i));
    const m = new Tiny(seed);
    for (const s of this.spots) stand(m, s.x, s.y, s.z, s.r * 0.86, stands);
    this.wood = solid(m, M.small);
    w.scene.add(this.wood);
    this.globes = [];
    this.warm = -1; // the one that is lit
  }
  *fill() {
    for (const [i, plan] of this.plans.entries()) {
      const { x, y, z, r } = this.spots[i];
      const g = new Globe(plan, {
        seed: this.seed + i,
        size: this.w.spare ? 160 : this.w.phone ? 256 : 384,
      }).stand(x, y + r * 0.86 * 0.42 + r * 0.9, z, r);
      this.globes[i] = g;
      this.w.scene.add(g.group);
      yield;
    }
  }
  hit(ray) {
    return this.globes.findIndex((g) => ray.distanceSqToPoint(g.c) < g.r * g.r);
  }
  tick(dt, u, cam) {
    const seen = u > this.from && u < this.to;
    for (const [i, g] of this.globes.entries()) {
      g.group.visible = seen;
      if (!seen) continue;
      g.lit += ((i === this.warm ? 1.4 : 0) - g.lit) * Math.min(1, dt * 4);
      g.turn = (this.spots[i].face ?? 0) + Math.sin((this.w.still ? 0 : this.w.t * 0.25) + i * 1.7) * 0.16;
      g.tick(dt, cam, this.w.look.r);
    }
  }
}
