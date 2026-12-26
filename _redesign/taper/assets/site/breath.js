/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visitor's breath: flames lean away from the pointer, a quick sweep blows them out, and a flame held to the smoke jumps down it to the wick.
import * as T from './kit/three.min.js';
import { calm, clamp, ease } from './page.js';
import { LASTS, Smoke } from './smoke.js';

const NEAR = [0.85, 0.75]; // how far the breath reaches, sideways and up, in units of a picture 5.4 high
const GUST = 8.5; // units a second: faster than this and they go out
const HOLD = 0.5; // seconds: as long as this, pressed, does the same
const LEAN = 0.95;
const BACK = [5.5, 9]; // seconds until a wick catches again by itself
const AFTER = 0.7; // no sooner than this can one light it again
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
    this.x = this.y = null;
    this.push = 0;
    this.pressed = null;
  }
  // where the pointer is, -1 to 1 both ways
  move(x, y, at) {
    const { eye, aspect } = this.world;
    const half = eye.high / 2;
    const [px, py] = [x * half * aspect, y * half];
    if (this.x !== null) {
      const dt = clamp((at - this.when) / 1000, 0.004, 0.2);
      const now = (px - this.x) / dt;
      if (Math.abs(now) > Math.abs(this.push)) this.push = now;
    }
    Object.assign(this, { x: px, y: py, when: at, alive: true });
  }
  leave() {
    this.x = this.y = this.pressed = null;
  }
  press(on) {
    this.pressed = on ? 0 : null;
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
    this.world.sound('puff', this.world.side(f.x));
    return true;
  }
  // a flame that runs down the smoke to the wick
  catch(f, wait = 0) {
    if (!f.put || f.drop !== undefined) return;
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
    const size = eye.high ? eye.high / OPEN : 1;
    const half = (eye.high ?? OPEN) / 2;
    this.push = ease(this.push, 0, dt, 7);
    if (this.pressed !== null) this.pressed += dt;
    const blowing = this.pressed !== null && this.pressed > 0.12;
    let spark = 0;
    for (const s of this.spark) s.size = s.light = 0;
    for (const f of world.flames.list) {
      if (f.tool) continue;
      v.set(f.x, f.y + 0.15 * f.size, f.z).project(cam);
      f.seenAt =
        Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 && v.z < 1 ? [v.x * half * aspect, v.y * half] : null;
      let lean = 0;
      let wild = 0;
      if (f.seenAt && this.x !== null && !calm()) {
        const [dx, dy] = [(f.seenAt[0] - this.x) / size, (f.seenAt[1] - this.y) / size];
        const near = Math.exp(-((dx / NEAR[0]) ** 2) - (dy / NEAR[1]) ** 2);
        const gust = this.push / size;
        lean = near * (clamp(dx * 5, -1, 1) * LEAN * (blowing ? 1.9 : 1) + clamp(gust * 0.2, -1.4, 1.4));
        wild = near * (0.5 + Math.min(2, Math.abs(gust) * 0.2));
        if (near > 0.45 && (Math.abs(gust) > GUST || (blowing && this.pressed > HOLD)))
          this.blow(f, clamp(dx * 4 + gust * 0.1, -1, 1));
      }
      f.lean = ease(f.lean, clamp(lean, -1.6, 1.6), dt, 9);
      f.wild = ease(f.wild, wild, dt, 5);
      if (f.put) {
        f.out += dt;
        if (this.x !== null && f.seenAt && f.out > AFTER && Math.abs(this.push) < 3) {
          const [dx, dy] = [(f.seenAt[0] - this.x) / size, (this.y - f.seenAt[1]) / size];
          if (Math.abs(dx) < 0.16 && dy > -0.1 && dy < 1) this.catch(f);
        }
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
