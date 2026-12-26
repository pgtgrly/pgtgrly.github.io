/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The gardener's rake, and his two hands on it. It is down on the sand, planted beside him, or over his shoulder.
import * as T from '../kit/three.min.js';
import { V } from '../kit/geo.js';
import { LONG, broom, gardenRake } from '../things/rakes.js';

const UP = V(0, 1, 0),
  X = V(),
  Z = V(),
  M = new T.Matrix4(),
  HAND = [V(), V()];
export const REACH = 1.75; // how far in front of him the rake lies

export class Tool {
  constructor(w, S, walker) {
    this.walker = walker;
    this.mesh = new T.Group();
    this.rake = gardenRake(S);
    this.broom = broom(S);
    this.mesh.add(this.rake, this.broom);
    this.sweeps = false; // the broom, not the rake
    this.foot = V();
    this.way = V(0, 1, 0); // where the handle points
    this.want = { foot: V(), way: V(0, 1, 0) };
    this.how = 'planted';
    w.scene.add(this.mesh);
  }
  // down on the sand at a place
  down(x, z) {
    this.how = 'down';
    this.want.foot.set(x, 0, z);
  }
  up() {
    this.how = 'shoulder';
  }
  plant() {
    this.how = 'planted';
  }
  // a place beside him: across, up, ahead
  beside(x, y, z, out) {
    const { walker: b } = this,
      s = Math.sin(b.face),
      c = Math.cos(b.face),
      k = b.size;
    return out.set(b.x + (x * c + z * s) * k, b.y + y * k, b.z + (-x * s + z * c) * k);
  }
  step(dt) {
    const { want, walker, mesh, foot, way } = this;
    if (this.how === 'down') {
      want.foot.y = walker.w.lift(want.foot.x, want.foot.z) + 0.1;
      this.beside(0.1, 0.86, 0.5, want.way).sub(want.foot).normalize();
    } else if (this.how === 'planted') {
      this.beside(0.74, 0.02, 0.3, want.foot);
      this.beside(0.66, 2.4, 0.25, want.way).sub(want.foot).normalize();
    } else {
      // the broom goes past his ear, the rake over his shoulder
      const x = this.sweeps ? 0.82 : 0.36;
      this.beside(x, 1.6, -1.25, want.foot);
      this.beside(x + 0.04, 0.72, 0.62, want.way)
        .sub(want.foot)
        .normalize();
    }
    const k = 1 - Math.exp(-dt * (this.how === 'down' ? 22 : 9));
    foot.lerp(want.foot, k);
    way.lerp(want.way, k).normalize();
    X.crossVectors(UP, way);
    if (X.lengthSq() < 1e-4) X.set(Math.cos(walker.face), 0, -Math.sin(walker.face));
    X.normalize();
    Z.crossVectors(X, way);
    mesh.position.copy(foot);
    mesh.quaternion.setFromRotationMatrix(M.makeBasis(X, way, Z));
    this.broom.visible = this.sweeps;
    this.rake.visible = !this.sweeps;
    mesh.visible = walker.puppet.group.visible && !this.gone;
    if (mesh.visible) this.grip();
  }
  // both hands on the handle while he works, one while he rests or walks
  grip() {
    const { walker, foot, way, how } = this,
      at = (l, out) => out.copy(foot).addScaledVector(way, l),
      k = walker.size;
    if (how === 'down') {
      const near = this.beside(0.05, 0.86, 0.5, HAND[0]).sub(foot).dot(way);
      walker.reach('R', at(Math.min(LONG - 0.1, near - 0.12 * k), HAND[0]));
      walker.reach('L', at(Math.min(LONG, near + 0.3 * k), HAND[1]));
    } else walker.reach('R', at(how === 'planted' ? 1.12 * k : LONG - 0.35, HAND[0]));
  }
}
