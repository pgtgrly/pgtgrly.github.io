/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch stand over the slings, moulded in plastic, and watch the ball. Fizz the penguin drops by with his game.
import { stand } from './figures.js';
import { PERCH } from './table.js';
import { clamp, near, spring } from './sums.js';

const { atan2, hypot, max, sin } = Math;
const HEAD = 2.9; // how high their eyes are
const VISITOR = [0, 9, 34];

export class Pair {
  constructor(pose) {
    this.pose = pose;
    this.time = 0;
    this.joy = [0, 0]; // seconds of joy that are left
    this.hop = [0, 0, 0];
    this.speed = [0, 0, 0];
    this.look = null; // where the last tap landed
    this.watching = this.welcome = 0;
    this.pull = 0; // Botch at the lever
    this.wave = 0;
    this.guest = { at: 1, by: 0 };
    this.shaken = { at: 0, by: 0 };
    this.bob = [0, 1].map(() => ({ y: { at: 0, by: 0 }, nod: { at: 0, by: 0 }, lean: { at: 0, by: 0 } })); // their heads sit on springs
    this.lids = 1;
    this.blink = 3;
  }
  cheer(secs = 1.4) {
    this.joy = [secs, secs * 0.9];
  }
  // tap one of the three: 0 Botch, 1 Fetch, 2 the penguin
  poke(i) {
    this.speed[i] = i < 2 ? 0 : 11;
    if (i < 2) this.jolt(i, 1.6);
  }
  // the coil under one of them has fired: his head nods for a while
  jolt(i, hard = 1) {
    const b = this.bob[i];
    b.y.by -= 2.6 * hard;
    b.nod.by += 5 * hard;
    b.lean.by += (i ? -3 : 3) * hard;
  }
  tick(dt, { ball, stop, fuse, guest }) {
    const t = (this.time += dt);
    const { pose, joy, hop, speed } = this;
    // when they are the ones who are looked at, they look back
    this.welcome = max(0, this.welcome - dt);
    this.watching = max(0, this.watching - dt);
    if (!this.watching) this.look = null;
    const meet = (stop === 4 || stop === 5) && !fuse && joy[0] <= 0 && (this.welcome || t % 7 < 5.95);
    const see = this.look ?? (meet ? VISITOR : ball);
    for (const i of [0, 1, 2]) {
      if (i < 2) {
        joy[i] = max(0, joy[i] - dt);
        if (joy[i] > 0 && Math.abs(this.bob[i].y.by) < 0.5) this.jolt(i, 1.1);
      }
      if (hop[i] || speed[i]) {
        speed[i] -= 46 * dt;
        hop[i] += speed[i] * dt;
        if (hop[i] <= 0) [hop[i], speed[i]] = [0, 0];
      }
    }
    const turn = (who, [x, z], face) => {
      const goal = clamp(atan2(see[0] - x, see[2] - z), -1.9, 1.9);
      // the body follows a little, the head all the way
      const part = clamp(goal * 0.3 + face, -0.7, 0.7);
      who.turn = near(who.turn, part, 3, dt);
      who.look = near(who.look, clamp(goal - who.turn, -1.05, 1.05), 7, dt);
      const far = hypot(see[0] - x, see[2] - z);
      const sway = who === pose.dog && joy[1] <= 0 ? 0.04 * sin(t * 1.7) : 0;
      who.nod = near(who.nod, clamp(atan2(HEAD - see[1], max(2, far)) * 0.7 + sway, -0.25, 0.45), 6, dt);
    };
    const { robot: r, dog: d } = pose;
    turn(r, stand[0], 0.12);
    turn(d, stand[1], -0.12);
    r.y = hop[0];
    d.y = hop[1];
    // his arm: it waves on the first screen, is up when he is glad, and pulls down for the fuse
    this.wave = near(this.wave, stop === 0 || joy[0] > 0 ? 1 : 0, 4, dt);
    this.pull = near(this.pull, fuse ? 1 : 0, 12, dt);
    r.arm = 0.15 + this.wave * (0.55 + 0.35 * sin(t * 8)) - this.pull * 1.5;
    d.tail = (0.12 + (joy[1] > 0 || stop === 4 ? 0.5 : 0.1)) * sin(t * (joy[1] > 0 ? 24 : 9));
    this.bob.forEach((b, i) => {
      const who = [r, d][i];
      who.up = clamp(spring(b.y, 0, 5.2, 0.86, dt), -0.13, 0.3);
      who.bow = spring(b.nod, 0, 3.1, 0.88, dt);
      who.tip = spring(b.lean, 0, 2.7, 0.88, dt);
    });
    // the machine shakes and they with it
    r.x = d.x = this.shaken.at;
    spring(this.shaken, 0, 7, 0.25, dt);
    // Fizz
    const g = pose.guest;
    g.up = clamp(spring(this.guest, guest ? 1 : 0, 1.6, 0.4, dt), 0, 1.3) + hop[2] * 0.4;
    g.turn = near(g.turn, clamp(atan2(see[0] - PERCH[0], see[2] - PERCH[1]) * 0.8, -0.4, 1.6), 4, dt);
    g.nod = 0.05 * sin(t * 2.3);
    this.blink -= dt;
    if (this.blink < 0) this.blink = 2.2 + ((t * 7.7) % 3);
    this.lids = this.blink < 0.11 ? 0.12 : 1;
  }
}
