/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Moves one of the two about: where they stand, which way they face, what they walk round, and what they leave in the sand.
// What they do is written as a script, a generator that gets the time that has passed from every `yield`.
import { clamp } from '../kit/shape.js';
import { V, bend } from '../kit/geo.js';
import { ARM } from './botch.js';

const DOWN = V(0, -1, 0),
  A = V(),
  B = V(),
  C = V(),
  POLE = V();

export function* wait(seconds) {
  for (let t = 0; t < seconds;) t += yield;
}
export function* until(done, most = 1e9) {
  for (let t = 0; t < most && !done();) t += yield;
}
export const swing = (a) => Math.atan2(Math.sin(a), Math.cos(a)); // an angle between half a turn left and half a turn right

export class Walker {
  constructor(w, puppet, size) {
    this.w = w;
    this.puppet = puppet;
    this.size = size;
    this.x = 0;
    this.z = 0;
    this.y = 0;
    this.up = null; // a height of his own: on the boards, in the air
    this.face = 0;
    this.glance = null;
    this.other = null; // whom he doesn't walk through
    this.tread = null; // called for every bit of the way
    puppet.group.scale.setScalar(size);
    w.scene.add(puppet.group);
  }
  pose(name, settled) {
    this.puppet.pose(name, { snap: settled });
    return this;
  }
  feel(eyes) {
    this.puppet.feel(eyes);
    return this;
  }
  place(x, z, face = this.face) {
    this.x = x;
    this.z = z;
    this.face = face;
    this.y = this.up ?? this.w.lift(x, z);
    return this;
  }
  // in the picture, or no further outside it than this
  within(room) {
    const { w } = this;
    return w.near(this.z, w.deep * 0.5 + room) && Math.abs(this.x) < w.span * 0.41 + room;
  }
  get seen() {
    return this.within(2.4 * this.size);
  }
  // turn towards something, a little at a time
  turn(face, dt, quick = 8) {
    this.face += swing(face - this.face) * (1 - Math.exp(-dt * quick));
  }
  towards(x, z) {
    return Math.atan2(x - this.x, z - this.z);
  }
  move(dx, dz, room) {
    const { w } = this;
    let x = this.x + dx,
      z = this.z + dz;
    if (room != null) {
      const [a, b] = w.clear(x, z, room);
      if (a !== x || b !== z) {
        // slide along whatever is in the way
        const s = Math.sign((a - this.x) * dz - (b - this.z) * dx) || 1,
          l = Math.hypot(dx, dz) * 0.7;
        [x, z] = w.clear(a + (dz / (l || 1)) * s * l * 0.4, b - (dx / (l || 1)) * s * l * 0.4, room);
      }
    }
    if (this.other && room != null) {
      // and round each other
      const a = x - this.other.x,
        b = z - this.other.z,
        l = Math.hypot(a, b),
        least = 0.62 * (this.size + this.other.size);
      if (l < least && l > 0.01) {
        x += (a / l) * (least - l) * 0.35 - (b / l) * 0.02;
        z += (b / l) * (least - l) * 0.35 + (a / l) * 0.02;
      }
    }
    const far = Math.hypot(x - this.x, z - this.z);
    this.x = x;
    this.z = z;
    this.puppet.me.walked += far / this.size;
    this.tread?.(x, z, far);
  }

  /* scripts */
  *go(x, z, { pace = 1.8, pose = 'walk', room = 0.45, rest = 'stand' } = {}) {
    if (this.w.still) this.place(x, z);
    for (let t = 0; t < 14;) {
      const dt = yield;
      t += dt;
      if (!this.seen && Math.hypot(x - this.x, z - this.z) > 3) this.enter(x, z);
      const l = Math.hypot(x - this.x, z - this.z);
      if (l < 0.06 + pace * dt) break;
      const way = this.towards(x, z);
      this.turn(way, dt, 10);
      const v = pace * clamp(l / 0.7 + 0.2) * clamp(Math.cos(swing(way - this.face)) + 0.25);
      this.puppet.pose(pose);
      this.move(Math.sin(this.face) * v * dt, Math.cos(this.face) * v * dt, room);
    }
    this.puppet.pose(rest);
  }
  // come in from whichever side is nearer
  enter(x, z) {
    const { w } = this,
      side = x < 0 ? -1 : 1;
    this.place(side * (w.span * 0.5 + 0.9), clamp(z, w.zc - w.deep * 0.4, w.zc + w.deep * 0.4), -side * 1.5);
  }
  // along a path, without stopping
  *follow(path, { pace = 6, pose = 'run', from = 0 } = {}) {
    let s = from;
    while (s < path.len) {
      const dt = yield;
      s = Math.min(path.len, s + pace * dt);
      const p = path.p(s, A),
        d = path.d(s, B);
      this.puppet.pose(pose);
      this.turn(Math.atan2(d.x, d.z), dt, 16);
      this.move(p.x - this.x, p.z - this.z);
    }
  }
  *turnTo(face, seconds = 0.5) {
    for (let t = 0; t < seconds;) {
      const dt = yield;
      t += dt;
      this.turn(face, dt, 7);
    }
  }

  /* where he looks: a place in the garden, or null for whoever is watching. `glance` is a turn of the head alone: [side, up] */
  look(place) {
    this.eyes = place;
    return this;
  }
  step(dt) {
    const { puppet, w } = this,
      g = puppet.group,
      floor = this.up ?? w.lift(this.x, this.z);
    this.y += (floor - this.y) * Math.min(1, dt * 14);
    g.visible = this.seen;
    g.position.set(this.x, this.y, this.z);
    g.rotation.y = this.face;
    if (this.glance) puppet.look(...this.glance);
    else if (this.eyes) {
      const a = swing(this.towards(this.eyes.x, this.eyes.z) - this.face),
        l = Math.hypot(this.eyes.x - this.x, this.eyes.z - this.z),
        high = puppet.joints.body.userData.home.y * this.size + this.size;
      puppet.look(a / 0.8, clamp(((this.eyes.y ?? 0) - high) / (l + 1), -0.6, 0.6));
    } else puppet.look(0, 0);
    puppet.tick(dt);
  }

  // put a hand on something
  reach(side, point) {
    const { joints } = this.puppet,
      arm = joints['arm' + side],
      fore = joints['fore' + side],
      s = side === 'L' ? -1 : 1;
    joints.body.updateWorldMatrix(true, false);
    const to = joints.body.worldToLocal(A.copy(point)),
      from = arm.position,
      elbow = bend(from, to, ARM[0], ARM[1], POLE.set(s * 0.9, -0.5, -0.35), C);
    B.copy(elbow).sub(from).normalize();
    arm.quaternion.setFromUnitVectors(DOWN, B);
    B.copy(to).sub(elbow).normalize().applyQuaternion(arm.quaternion.clone().invert());
    fore.quaternion.setFromUnitVectors(DOWN, B);
  }
}
