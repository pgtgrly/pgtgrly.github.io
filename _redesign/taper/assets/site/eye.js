/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera: a long lens that is never quite still. Each place says how it wants to be framed; on the way it follows the wax that runs down.
import * as T from './kit/three.min.js';
import { calm, ease, smooth } from './page.js';

const FOV = 18;
const CLOSE = 0.62; // on the way down the picture is so much smaller: nearer to the wax
const NOD = 13; // and this steep, degrees
const LEAN = [0.55, 0.3]; // how far the eye goes with the pointer, in units
const BREATH = [0.02, 0.013]; // and how far it wanders by itself
const RAD = Math.PI / 180;

export class Eye {
  constructor(world) {
    this.world = world;
    this.at = new T.Vector3();
    this.lean = [0, 0];
    this.want = [0, 0];
    this.high = world.places[0].high;
  }
  // how a place is framed when so much of it has been read
  frame(p, f) {
    const { at, pitch, yaw = 0, blur } = p.frame;
    return {
      at: at.map((v, k) => v + p.o.getComponent(k) + p.fall[k] * f),
      pitch,
      yaw,
      high: p.high,
      blur,
    };
  }
  look({ i, f, t }) {
    const { places } = this.world;
    const a = this.frame(places[i], f);
    const next = places[i + 1];
    if (!next || !t) return a;
    const b = this.frame(next, 0);
    const s = smooth(0, 1, t);
    // half way it looks at the front of the step between the two
    const mid = next.between?.(places[i]) ?? {
      at: [places[i].streams()[0].x, next.o.y + next.rise * 0.55, next.o.z],
      pitch: NOD,
      yaw: 0,
      high: Math.min(a.high, b.high) * CLOSE,
      blur: 0.8,
    };
    const curve = (p, q, r) => {
      const m = 2 * q - (p + r) / 2;
      return (1 - s) * (1 - s) * p + 2 * s * (1 - s) * m + s * s * r;
    };
    return {
      at: a.at.map((v, k) => curve(v, mid.at[k], b.at[k])),
      pitch: curve(a.pitch, mid.pitch, b.pitch),
      yaw: curve(a.yaw, mid.yaw, b.yaw),
      high: curve(a.high, mid.high, b.high),
      blur: curve(a.blur, mid.blur, b.blur),
    };
  }
  step(here, dt) {
    const { world } = this;
    const { cam, look } = world;
    const f = this.look(here);
    this.lean = this.lean.map((v, k) => (calm() ? 0 : ease(v, this.want[k], dt, 2.2)));
    const far = f.high / 2 / Math.tan((FOV * RAD) / 2);
    const [p, y] = [f.pitch * RAD, f.yaw * RAD];
    this.at.set(...f.at);
    const { time } = world;
    const wander = calm()
      ? [0, 0]
      : [Math.sin(time * 0.31) * BREATH[0], Math.sin(time * 0.23 + 2) * BREATH[1]];
    cam.position.set(
      f.at[0] + Math.sin(y) * Math.cos(p) * far + this.lean[0] * LEAN[0] + wander[0] * 6,
      f.at[1] + Math.sin(p) * far + this.lean[1] * LEAN[1] + wander[1] * 6,
      f.at[2] + Math.cos(y) * Math.cos(p) * far,
    );
    cam.lookAt(this.at.x + wander[0], this.at.y + wander[1], this.at.z);
    cam.updateMatrixWorld();
    Object.assign(look.lens, { focus: far - 0.1, blur: f.blur });
    this.high = f.high;
  }
}
