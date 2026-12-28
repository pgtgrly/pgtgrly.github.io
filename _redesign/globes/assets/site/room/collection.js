/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A whole alphabet of snow globes. Reflections and flurries are live. The
// light from each town, bird or machine comes from the same carving that
// can be lifted off the wall and examined in three dimensions.
import { V } from '../kit/geo.js';
import { smooth } from '../kit/shape.js';
import { Crowd } from '../glass/crowd.js';
import { Sheet } from '../glass/sheet.js';
import { seen } from './page.js';

export class Collection {
  constructor(w, worlds, spots) {
    const been = seen();
    this.spots = spots.map((s, i) => {
      const tile = i % worlds.length;
      return { ...s, i, tile, c: V(s.x, s.y, s.z), lit: +been.has(worlds[tile].name) };
    });
    const sheet = new Sheet(worlds);
    this.crowd = new Crowd({ globes: this.spots, sheet });
    this.ready = sheet.ready.then(() => this.crowd.painted());
    w.scene.add(this.crowd.mesh);
  }
  // Take globe i off the wall or put it back.
  empty(i, yes) {
    const { at } = this.crowd;
    at.array[i * 4 + 3] = yes ? 0 : this.spots[i].r;
    at.needsUpdate = true;
  }
  tick(dt, at) {
    const own = this.crowd.own.array;
    const step = smooth(0, 0.16, dt);
    for (let i = 0; i < this.spots.length; i++) {
      const near = i === at ? 1 : 0;
      const was = own[i * 4 + 3];
      if (Math.abs(was - near) > 0.004) this.crowd.set(i, 3, was + (near - was) * step);
    }
  }
}
