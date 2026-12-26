/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Anything that has found its hands and feet: two hose legs, two hose arms, a face. What it is a body of is up to whoever extends
// this: skin(pen) draws that. Sizes are in the body's own units, y up from its feet.
import { PAINT } from '../draw/ink.js';
import { Hose } from '../draw/hose.js';
import { eyes, mouth, hand, shoe } from './parts.js';

const mix = (a, b, t) => a + (b - a) * t;

export class Body {
  // hips, sides: where the legs and arms grow, [x left, x right, y]. high: how tall it is. face: eyes x, y, size, mouth x, y, size.
  // foot, mitt: how big its shoes and hands are
  constructor({
    hips = [-14, 14, 3],
    sides = [-30, 30, 46],
    high = 100,
    face = null,
    limb = PAINT.teal,
    shoes = PAINT.brown,
    cuff = PAINT.cream,
    leg = 43,
    arm = 50,
    thick = 3.5,
    foot = 0.95,
    mitt = 0.86,
    me = 0,
  } = {}) {
    Object.assign(this, { hips, sides, high, face, limb, shoes, cuff, foot, mitt, me });
    this.legs = [0, 1].map(() => new Hose(leg, { thick: thick + 0.1, points: 9, stiff: 0.6, heavy: 0.1 }));
    this.arms = [0, 1].map(() => new Hose(arm, { thick: thick - 0.1, points: 11, stiff: 0.5, heavy: 0.7 }));
    this.out = 1; // how far its arms and legs have grown: 0 is a thing like any other
  }
  // where a point of the flat thing is when the body is squashed, leaning and bent
  warp(x, y) {
    const { squash, lean, bend, up, tall = 1 } = this.pose,
      v = y / this.high,
      fat = 1 + (1 / squash - 1) * (1.5 - 0.8 * v);
    return [x * fat + (lean * v + bend * v * v) * this.high, -(up * 100 * this.out + y * squash * tall)];
  }
  // x, y: where it stands, dir: which way it goes. One step of 1/24 s
  step(pose, x, y, dir = 1, size = 1) {
    this.pose = pose;
    Object.assign(this, { x, y, dir, size });
    const { hips, sides, out } = this,
      go = pose.going,
      mid = (hips[0] + hips[1]) / 2,
      feet = (this.feet = pose.feet.map(([fx, fy, t], i) => {
        const x1 =
          hips[i] * (1 - 0.75 * go) +
          mid * 0.75 * go +
          (go * dir * fx + (1 - go) * (fx - (i ? 0.15 : -0.15))) * 100;
        return [mix(hips[i], x1, out), mix(-hips[2], -fy * 100, out), t];
      })),
      // everything is solved in the body's own units, but its travel over the ground is felt
      ride = this.last === undefined ? 0 : (x - this.last) / size;
    this.last = x;
    if (Math.abs(ride) < 60)
      for (const h of [...this.legs, ...this.arms]) for (const q of h.was ?? []) q[0] += ride * 0.5;
    this.legs.forEach((h, i) => {
      if (this.stilts) h.length = Math.max(this.stilts, pose.up * 107); // legs that pay out like hose from a drum
      const [fx, fy, t] = feet[i],
        way = go > 0.5 ? dir : i ? 1 : -1;
      h.step(this.warp(hips[i], hips[2]), [fx - Math.sin(t) * way * 3, fy - 12.6 * this.foot * out], {
        pole: [0.55 * way, 0],
        into: [0, 1],
      });
    });
    this.at = pose.hands.map(([hx, hy, t, kind], i) => {
      const s = this.warp(sides[i], sides[2]),
        grip = pose.grip?.[i];
      if (grip) return [(grip[0] - x) / size, (grip[1] - y) / size, i ? 0.9 : Math.PI - 0.9, 'fist'];
      const gx = go > 0.5 ? hx * dir : hx;
      return [
        s[0] + gx * 100 * out,
        s[1] - hy * 100 * out,
        go > 0.5 ? (dir > 0 ? Math.PI / 2 - t : Math.PI / 2 + t) : t,
        kind,
      ];
    });
    this.arms.forEach((h, i) =>
      h.step(this.warp(sides[i], sides[2]), this.at[i], {
        pole: pose.elbow?.[i] ?? [i ? 0.35 : -0.35, 0.55],
      }),
    );
  }
  tube(pen, h) {
    pen.tubes([h.line()], { fill: this.limb, line: 0.9 });
  }
  arm(pen, i) {
    this.tube(pen, this.arms[i]);
    const [x, y, t, kind] = this.at[i],
      p = this.arms[i].p,
      n = p.length,
      a = Math.atan2(p[n - 1][1] - p[n - 3][1], p[n - 1][0] - p[n - 3][0]);
    hand(pen, x, y, t + Math.atan2(Math.sin(a - t), Math.cos(a - t)) * 0.4, {
      kind,
      side: i ? 1 : -1,
      size: this.mitt * (0.3 + 0.7 * this.out),
      cuff: this.cuff,
    });
  }
  leg(pen, i) {
    this.tube(pen, this.legs[i]);
    const [x, y, t] = this.feet[i];
    shoe(pen, x, y, t, this.pose.going > 0.5 ? this.dir : i ? 1 : -1, {
      paint: this.shoes,
      size: this.foot * (0.3 + 0.7 * this.out),
    });
  }
  // eyes and a mouth. awake: 0 is a thing without a face
  look(pen, face = this.face) {
    if (!face || this.pose.awake === 0) return;
    const [ex, ey, es, mx, my, ms] = face,
      { pose } = this,
      e = this.warp(ex, ey),
      m = this.warp(mx + pose.look[0] * 3, my);
    if (ms) mouth(pen, m[0], m[1], ms, pose.mouth, { open: pose.sing ?? 1, turn: pose.lean });
    eyes(pen, e[0], e[1], es, {
      look: pose.look,
      open: pose.open,
      happy: pose.happy,
      turn: pose.lean + pose.bend,
    });
  }
  draw(pen) {
    const { pose, dir, out } = this,
      far = dir > 0 ? 0 : 1,
      go = pose.going > 0.5,
      limbs = out > 0.02,
      over = pose.over ?? false; // arms behind the body
    pen.push(this.x, this.y, 0, this.size);
    if (pose.spin) {
      const c = -(pose.up * 100 * out + this.high / 2);
      pen.push(0, c, pose.spin);
      pen.push(0, -c);
    }
    if (limbs) {
      if (go) this.arm(pen, far);
      else if (over) for (const i of [0, 1]) this.arm(pen, i);
      for (const i of go ? [far, 1 - far] : [0, 1]) this.leg(pen, i);
    }
    this.skin(pen);
    this.look(pen);
    if (limbs) {
      if (go) this.arm(pen, 1 - far);
      else if (!over) for (const i of [0, 1]) this.arm(pen, i);
    }
    if (pose.spin) {
      pen.pop();
      pen.pop();
    }
    pen.pop();
  }
}
