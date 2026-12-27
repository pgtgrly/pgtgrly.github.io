/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first raking of the day. Fetch pulls the wide rake down the garden on two ropes, Botch rides on it, and behind them the sand lies in lines.
import * as T from '../kit/three.min.js';
import { clamp } from '../kit/shape.js';
import { V, at, can, mesh } from '../kit/geo.js';
import { REINS, wideRake } from '../things/rakes.js';

const AHEAD = 2.7, // how far Fetch runs in front of it
  A = V(),
  B = V(),
  UP = V(0, 1, 0);

export class Sled {
  constructor(w, S) {
    this.w = w;
    this.at = -1e5; // how far down the garden it has come
    this.v = 0;
    this.group = new T.Group();
    this.rake = wideRake(S, w.span * 1.08);
    this.ropes = [-1, 1].map(() => mesh(at(can(0.022, 0.022, 1, 7), 0, 0.5, 0), S.bar));
    this.group.add(this.rake, ...this.ropes);
    w.scene.add(this.group);
  }
  get moving() {
    return this.v > 0.01;
  }
  // stand at a place, with everything above it raked already
  put(z) {
    this.at = z;
    this.v = 0;
  }
  // goal: as far as the sand has to be ready
  step(dt, goal) {
    const { w } = this,
      left = goal - this.at,
      want = left > 0.02 ? clamp(left * 8.5, 7, Math.max(36, w.deep * 4.8)) : 0;
    this.v += (want - this.v) * Math.min(1, dt * 13);
    if (left <= 0.02) this.v = 0;
    if (left > 0) this.at = Math.min(goal, this.at + this.v * dt);
    const show = this.moving && w.near(this.at, w.deep * 0.62);
    this.group.visible = show;
    w.sand.u.uFront.value.set(this.at, show ? 0.085 : 0, 0, 0);
    if (!show) return;
    this.rake.position.set(0, 0.02, this.at + 0.05);
    this.rake.rotation.y = Math.sin(w.t * 7) * 0.008;
  }
  // where the two are while it moves
  riders(botch, fetch, dt) {
    const k = 1 - Math.exp(-dt * 9),
      go = (who, x, z) => {
        const far = Math.hypot(x - who.x, z - who.z) > 5;
        who.place(far ? x : who.x + (x - who.x) * k, far ? z : who.z + (z - who.z) * k);
        who.turn(0, far ? 1 : dt, 9);
      };
    fetch.puppet.me.walked += (this.v * dt) / fetch.size;
    go(fetch, 0, this.at + AHEAD * fetch.size);
    go(botch, 0, this.at - 0.08);
    botch.up = 0.4;
    fetch.pose('run').look(null);
    botch.pose('ride').look(null);
  }
  // the ropes, from the rake to his collar
  tie(fetch) {
    if (!this.group.visible) return;
    this.ropes.forEach((rope, i) => {
      const s = i ? 1 : -1;
      A.set(s * REINS, 0.32, this.at + 0.2);
      B.set(fetch.x + s * 0.17 * fetch.size, fetch.y + 0.82 * fetch.size, fetch.z + 0.3 * fetch.size).sub(A);
      rope.position.copy(A);
      rope.scale.set(1, B.length(), 1);
      rope.quaternion.setFromUnitVectors(UP, B.normalize());
    });
  }
}
