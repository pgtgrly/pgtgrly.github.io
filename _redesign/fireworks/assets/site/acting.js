/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the two of them do on the raft. The dog brings the next shell and drops it in the tube, the robot touches it off, they duck, and look up.
import { clamp } from './kit/shape.js';

const REST = {
  robot: {
    x: -0.72,
    z: 0.1,
    y: 0,
    hop: 0,
    yaw: 0.22,
    walk: 0,
    pace: 0,
    crouch: 0,
    lean: 0,
    tilt: 0,
    breath: 0,
    headYaw: 0,
    headPitch: 0,
    open: 1,
    glad: 0,
    lookX: 0,
    lookY: 0,
    spring: 0,
    right: [0.44, 0.62, 0.3],
    left: [-0.42, 0.5, 0.26],
    stick: [0.75, 0.5],
    mug: 0,
  },
  dog: {
    x: 0.98,
    z: 0.12,
    y: 0,
    hop: 0,
    yaw: -0.78,
    walk: 0,
    pace: 0,
    crouch: 0,
    sit: 0,
    pitch: 0,
    tilt: 0,
    headYaw: 0.42,
    headPitch: 0,
    open: 1,
    glad: 0,
    lookX: 0,
    lookY: 0,
    spring: 0,
    ear: 0,
    prick: 0,
    wag: 0,
    holds: 1,
  },
};
export const TUBE = { x: 0.1, z: 0.12, h: 0.5 };
const CRATE = { x: 1.12, z: -0.42 };
// how quickly each thing gets to where it should be, per second. What is not here is quick
const PACE = {
  x: 5,
  z: 5,
  yaw: 8,
  headYaw: 7,
  headPitch: 7,
  crouch: 13,
  open: 40,
  glad: 14,
  tilt: 6,
  mug: 7,
  lean: 9,
  sit: 5,
  right: 11,
  left: 8,
  stick: 11,
};

const copy = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? [...v] : v]));

export class Acting {
  constructor() {
    this.reset();
  }
  reset() {
    this.now = 0;
    this.robot = copy(REST.robot);
    this.dog = copy(REST.dog);
    this.want = { robot: copy(REST.robot), dog: copy(REST.dog) };
    this.jobs = [];
    this.until = 0;
    this.lit = { robot: 1.4, dog: 1.4, from: -9 };
    this.hot = 0;
    this.gaze = null;
    this.v = { robot: { hop: 0, spring: 0 }, dog: { hop: 0, spring: 0, ear: 0 } };
    this.wheel = 0;
    this.eager = 0;
  }
  at(d, f) {
    this.jobs.push([this.now + d, f]);
  }
  // back to where they were, whatever they were doing
  rest(who) {
    Object.assign(this.want[who], copy(REST[who]));
  }
  // one shell: brought, dropped in, touched off. `go` is called when it leaves the tube. In a hurry it goes at once
  launch(go) {
    const { robot: R, dog: D } = this.want,
      soon = this.now < this.until;
    this.jobs = [];
    this.rest('robot');
    this.rest('dog');
    const drop = soon ? 0.02 : 0.42,
      touch = soon ? 0.14 : 0.72;
    this.until = this.now + touch + 1.5;
    Object.assign(D, { x: 0.62, z: 0.2, yaw: -1.42, headPitch: -0.32, holds: this.dog.holds });
    R.right = [0.7, 0.72, 0.16];
    R.headYaw = 0.35;
    R.lean = -0.1;
    this.at(drop, () => {
      this.dog.holds = D.holds = 0;
      Object.assign(D, { x: 0.86, headPitch: 0.1 });
    });
    this.at(touch - 0.16, () => {
      R.right = [0.86, 0.66, 0.05];
      R.stick = [0.35, 0.15];
    });
    this.at(touch, () => {
      go();
      // both of them duck
      this.gaze = null;
      Object.assign(R, {
        crouch: 1,
        headPitch: -0.25,
        tilt: -0.12,
        open: 0.12,
        right: [0.36, 0.42, 0.22],
        left: [-0.36, 0.72, 0.2],
        mug: 0.3,
      });
      Object.assign(D, { crouch: 1, headPitch: -0.2, x: 0.98, open: 0.1 });
      this.v.robot.spring -= 5;
      this.v.dog.ear += 6;
    });
    this.at(touch + 0.36, () => {
      Object.assign(R, { crouch: 0.15, headPitch: 0.42, tilt: 0, open: 1.1, headYaw: -0.25, mug: 0 });
      Object.assign(D, { crouch: 0, headPitch: 0.5, open: 1.1, prick: 1, headYaw: 0.5 });
    });
    this.at(touch + 0.95, () => this.cheer());
    this.at(touch + 1.9, () => this.again());
  }
  cheer() {
    const { robot: R, dog: D } = this.want;
    Object.assign(R, {
      glad: 1,
      right: [0.5, 1.28, 0.12],
      left: [-0.52, 1.14, 0.14],
      stick: [0.3, 1.2],
      mug: 0.12,
    });
    Object.assign(D, { glad: 1 });
    this.v.robot.hop = 1.5;
    this.v.dog.hop = 2;
    this.eager = 1;
  }
  // off to the crate for the next one
  again() {
    this.rest('robot');
    this.rest('dog');
    const D = this.want.dog;
    Object.assign(D, { x: CRATE.x - 0.12, z: CRATE.z + 0.62, yaw: -3.0, holds: 0 });
    this.at(0.6, () => Object.assign(D, { headPitch: -0.75, crouch: 0.35 }));
    this.at(1.0, () => {
      D.holds = this.dog.holds = 1;
      Object.assign(D, { headPitch: 0.1, crouch: 0 });
    });
    this.at(1.25, () => this.rest('dog'));
  }
  /* the visitor */
  // a tap on the robot: a ball of fire out of the mug
  toast(go) {
    const R = this.want.robot;
    Object.assign(R, { left: [-0.46, 0.86, 0.3], headYaw: -0.4, headPitch: -0.1, open: 1.15 });
    this.at(0.22, () => {
      go();
      Object.assign(R, { crouch: 0.5, headPitch: 0.4, tilt: 0.1 });
      this.v.robot.spring += 5;
      this.v.dog.hop = 2.4;
    });
    this.at(0.55, () => Object.assign(R, { crouch: 0, glad: 1 }));
    this.at(1.5, () => this.rest('robot'));
  }
  // a tap on the dog: round and round after that tail
  chase() {
    this.wheel = Math.min(this.wheel + 1.7, 2.6);
    this.want.robot.headYaw = 0.5;
    this.want.robot.glad = 1;
    this.at(1.7, () => this.rest('robot'));
  }
  // the bomb on the sign has blown them out. They glow, blink, and catch again from the feet up
  blown() {
    this.jobs = [];
    this.until = this.now + 3;
    this.lit = { robot: -1, dog: -1, from: 1e9 };
    this.hot = 1;
    this.wheel = 0;
    const { robot: R, dog: D } = this.want;
    this.rest('robot');
    this.rest('dog');
    Object.assign(R, {
      lean: -0.2,
      crouch: 0.6,
      tilt: 0.2,
      right: [0.5, 0.95, 0.1],
      left: [-0.55, 1.0, 0.1],
    });
    Object.assign(D, { crouch: 0.8, x: 1.1, tilt: 0.25 });
    this.v.robot.spring += 9;
    this.v.dog.ear -= 9;
    this.v.robot.hop = 1.2;
    this.v.dog.hop = 1.6;
    this.at(1.5, () => {
      this.lit.from = this.now;
      Object.assign(R, { lean: 0, crouch: 0, tilt: 0 });
    });
    this.at(2.6, () => this.cheer());
    this.at(3.6, () => this.again());
  }
  // one step of time. sees: where to look, as an offset from straight ahead, or nothing
  step(dt, sees) {
    this.now += dt;
    const due = this.jobs.filter((j) => j[0] <= this.now);
    this.jobs = this.jobs.filter((j) => j[0] > this.now);
    due.sort((a, b) => a[0] - b[0]).forEach((j) => j[1]());
    const t = this.now;
    this.hot *= Math.exp(-dt * 0.55);
    if (t > this.lit.from) this.lit.robot = this.lit.dog = Math.min(1.4, (t - this.lit.from) * 1.5);
    this.eager *= Math.exp(-dt * 0.5);
    for (const who of ['robot', 'dog']) {
      const p = this[who],
        w = this.want[who],
        v = this.v[who],
        x0 = p.x,
        z0 = p.z;
      const calm = who === 'dog' && this.wheel > 0;
      for (const k in w) {
        if (typeof w[k] === 'object')
          w[k].forEach((c, i) => (p[k][i] += (c - p[k][i]) * (1 - Math.exp(-dt * (PACE[k] || 12)))));
        else if (
          !['hop', 'walk', 'pace', 'spring', 'ear', 'wag', 'breath', 'holds'].includes(k) &&
          !(calm && k === 'yaw')
        )
          p[k] += (w[k] - p[k]) * (1 - Math.exp(-dt * (PACE[k] || 12)));
      }
      const go = Math.hypot(p.x - x0, p.z - z0) / Math.max(dt, 1e-3);
      p.pace += (clamp(go * 1.6) - p.pace) * Math.min(1, dt * 14);
      p.walk += dt * (6 + go * 9) * (p.pace > 0.05);
      // little springs: a hop, an aerial, an ear
      v.hop -= 11 * dt;
      p.hop += v.hop * dt;
      if (p.hop < 0) {
        p.hop = 0;
        v.hop = 0;
      }
      v.spring += (-160 * p.spring - 7 * v.spring - (p.x - x0) * 60) * dt;
      p.spring = clamp(p.spring + v.spring * dt, -0.7, 0.7);
    }
    const { robot: r, dog: d } = this;
    this.v.dog.ear += (-90 * d.ear - 6 * this.v.dog.ear + this.v.dog.hop * 4) * dt;
    d.ear = clamp(d.ear + this.v.dog.ear * dt, -0.5, 1.6);
    r.breath = Math.sin(t * 1.7);
    d.wag = Math.sin(t * (9 + 6 * this.eager)) * (0.35 + 0.5 * this.eager);
    // a blink now and then, not both at once
    if ((t * 0.31) % 1 < 0.035) r.open = Math.min(r.open, 0.08);
    if ((t * 0.27 + 0.5) % 1 < 0.035) d.open = Math.min(d.open, 0.08);
    // a sip of coffee, when nobody wants anything
    if (this.now > this.until) {
      const sip = (t * 0.085 + 0.62) % 1 < 0.13;
      this.want.robot.left = sip ? [-0.2, 0.76, 0.4] : [...REST.robot.left];
      this.want.robot.mug = sip ? -0.5 : 0;
      this.want.dog.sit = (t * 0.06) % 1 > 0.45 ? 1 : 0;
      if (sees) {
        Object.assign(this.want.robot, {
          headYaw: sees[0] * 0.55 - r.yaw,
          headPitch: sees[1] * 0.4,
          lookX: sees[0],
          lookY: sees[1],
        });
        Object.assign(this.want.dog, {
          headYaw: clamp(sees[0] * 0.5 - d.yaw * 0.55, -0.2, 1),
          headPitch: sees[1] * 0.4,
          lookX: sees[0],
          lookY: sees[1],
        });
      }
    }
    if (this.wheel > 0) {
      this.wheel -= dt;
      const k = clamp(this.wheel * 2);
      d.yaw += dt * 7.5 * k;
      d.headYaw = 0.75;
      d.pace = 0.8;
      d.walk += dt * 11;
      if (this.wheel <= 0) {
        d.yaw = ((d.yaw + Math.PI) % (2 * Math.PI)) - Math.PI;
        this.v.dog.hop = 1.6;
      }
    }
  }
}
