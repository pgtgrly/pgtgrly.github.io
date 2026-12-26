/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What runs from one table down to the next. A little flame rides on the first of it: it is the light by which one finds the way, and it lights the next candle.
import { smooth } from './kit/shape.js';
import { mix } from './page.js';
import { pillar } from './wax/matter.js';
import { Fall } from './wax/spill.js';

const START = 0.04; // the share of the way at which the wax gets to the edge
const LANDS = 0.76; // and at which it has reached the next table
const LIT = 0.92; // and the flame its candle
const ARC = 0.55; // how high it jumps on its way there, units
const FOOT = 0.42; // how far the wax goes on along the next table
const RIDES = [0.02, 0.24]; // how the flame sits on the wax: above it and before it

export class River {
  // from, to: places. streams: [{ x, long: share of the way down, fat, born, lasts }], the first is the one that is followed
  constructor(world, from, to, streams) {
    Object.assign(this, { world, from, to });
    const far = to.rise;
    const list = streams.map((s, i) => ({
      wild: 0.14,
      fat: 0.08,
      born: 0,
      lasts: 1,
      ...s,
      long: i ? s.long * far : far - 0.03,
      foot: i ? 0 : FOOT,
    }));
    const xs = list.map((s) => s.x);
    const spec = {
      box: [Math.min(...xs) - 0.4, -far - 0.06, -0.6, Math.max(...xs) + 0.4, 0.15, FOOT + 0.24],
      cell: world.tall ? 0.052 : 0.048,
      seed: 5 + from.o.y,
      back: 0.3,
      streams: list,
    };
    this.wax = pillar(world, `river ${from.name}`, spec, { kind: 'fall', glow: 1, rough: 0.27 });
    this.way = new Fall({ ...spec, box: [0, 0, 0, 0.1, 0.1, 0.1] }); // only for its first run
    this.wax.mesh.position.set(0, from.o.y, from.o.z + from.front);
    world.scene.add(this.wax.mesh);
    this.flame = world.flames.add({ size: 0, light: 0, own: true });
  }
  // t: how much of the way is behind one
  step(t, seen, time) {
    const { wax, flame, way, to } = this;
    wax.mesh.visible = wax.lump.on = seen;
    const burnt =
      smooth(START * 0.5, LANDS, t) * 0.35 + 0.65 * Math.min(1, Math.max(0, (t - START) / (LANDS - START)));
    wax.lump.want = burnt;
    const here = smooth(0.02, 0.09, t) * (1 - smooth(LIT, LIT + 0.03, t));
    flame.size = seen ? 0.95 * here : 0;
    flame.light = 1.25 * here * (0.95 + 0.05 * Math.sin(time * 2.6)) * flame.lit;
    const slot = wax.mat.own.uWick.value[0];
    if (!here || !seen) {
      slot.w = 0;
      return;
    }
    // what has been cast is what it rides on
    const [hx, hy, hz] = way.head(wax.lump.has ?? 0);
    const { x, y, z } = wax.mesh.position;
    let at = [x + hx, y + hy + RIDES[0], z + hz + RIDES[1]];
    const goal = to.goal();
    const k = smooth(LANDS, LIT, t);
    if (k > 0) at = at.map((v, i) => mix(v, goal[i], k) + (i === 1 ? ARC * 4 * k * (1 - k) : 0));
    [flame.x, flame.y, flame.z] = at;
    slot.set(at[0], at[1] - 0.08, at[2] - 0.2, 0.34 * here * (1 - k));
  }
}
