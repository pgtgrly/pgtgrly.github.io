/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap blows one flame out. Tap the wick again to relight it down the smoke.
import * as T from './kit/three.min.js';
import { calm, clamp, ease } from './page.js';
import { LASTS, Smoke } from './smoke.js';

const BACK = [5.5, 9]; // seconds until a wick catches again by itself
const DROP = 0.34; // seconds that the flame takes to run down the smoke
const HEIGHT = 0.85; // from this high
const OPEN = 5.4;

const v = new T.Vector3();

export class Breath {
  constructor(world) {
    this.world = world;
    this.group = new T.Group();
    this.smoke = new Smoke();
    this.group.add(this.smoke.mesh);
    this.spark = Array.from({ length: 6 }, () => world.flames.add({ size: 0, light: 0, tool: true }));
  }
  blow(f, wind = 0) {
    if (f.put || f.lit < 0.3 || f.size < 0.05) return false;
    Object.assign(f, {
      put: true,
      out: 0,
      wind: clamp(wind, -1, 1),
      until: BACK[0] + (BACK[1] - BACK[0]) * ((f.seed * 7.3) % 1),
    });
    if (f.own) f.until = 1.3;
    if (calm()) f.lit = 0;
    this.world.sound('puff', this.world.side(f.x));
    return true;
  }
  // a flame that runs down the smoke to the wick
  catch(f, wait = 0) {
    if (!f.put || f.drop !== undefined) return;
    if (calm()) {
      Object.assign(f, { put: false, lit: f.ready ?? 1 });
      return;
    }
    f.drop = -wait;
  }
  // the flame nearest to a place on the picture, if there is one
  find(x, y) {
    const half = this.world.eye.high / 2;
    let best = null;
    let far = 0.34 * (this.world.eye.high / OPEN);
    for (const f of this.world.flames.list) {
      if (f.tool || f.size < 0.05 || !f.seenAt) continue;
      const [sx, sy] = f.seenAt;
      const d = Math.hypot(sx - x * half * this.world.aspect, sy + (f.put ? 0.3 : 0.12) - y * half);
      if (d < far) [best, far] = [f, d];
    }
    return best;
  }
  step(dt) {
    const { world } = this;
    const { cam, eye, aspect } = world;
    const half = (eye.high ?? OPEN) / 2;
    let spark = 0;
    for (const s of this.spark) s.size = s.light = 0;
    for (const f of world.flames.list) {
      if (f.tool) continue;
      v.set(f.x, f.y + 0.15 * f.size, f.z).project(cam);
      f.seenAt =
        Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 && v.z < 1 ? [v.x * half * aspect, v.y * half] : null;
      if (f.put) {
        f.out += dt;
        if (f.out > f.until && f.drop === undefined) this.catch(f);
        if (f.drop !== undefined) {
          f.drop += dt;
          const t = clamp(f.drop / DROP);
          const s = this.spark[spark++ % this.spark.length];
          if (f.drop > 0)
            Object.assign(s, {
              x: f.x,
              y: f.y + HEIGHT * (1 - t * t),
              z: f.z,
              size: 0.34 * f.size,
              lit: 1,
              lean: f.lean,
              light: 0.3,
            });
          if (t >= 1) {
            Object.assign(f, { put: false, drop: undefined });
            world.sound('catch', world.side(f.x));
          }
        }
      }
      const want = f.put ? 0 : (f.ready ?? 1);
      f.lit = ease(f.lit, want, dt, want > f.lit ? 6 : 16);
      if (f.lit < 0.004) f.lit = 0;
    }
    this.smoke.draw(world.flames.list.filter((f) => f.put && f.out < LASTS && f.size > 0.03 && f.seenAt));
  }
}
