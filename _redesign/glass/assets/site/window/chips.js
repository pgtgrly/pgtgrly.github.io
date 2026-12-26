/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Splinters: panes that have left the window for a moment. They fly out, and are cut again into whatever comes next.
import * as T from '../kit/three.min.js';
import { V } from '../kit/geo.js';
import { clamp, mix, smooth } from '../kit/shape.js';
import { w } from '../world.js';
import { CHIP } from './shaders.js';

const MOST = 190;
const OUTLINE = [
  [-0.5, -0.42],
  [0.1, -0.55],
  [0.55, -0.1],
  [0.32, 0.5],
  [-0.38, 0.4],
];

export class Chips {
  constructor() {
    const s = new T.Shape(OUTLINE.map(([x, y]) => new T.Vector2(x, y))),
      g = new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false });
    g.translate(0, 0, -0.025);
    this.mesh = new T.InstancedMesh(
      g,
      new T.ShaderMaterial({ uniforms: w.light.u, side: T.DoubleSide, ...CHIP }),
      MOST,
    );
    this.mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(MOST * 3), 3);
    this.mesh.count = 0;
    this.mesh.frustumCulled = false;
    this.one = new T.Object3D();
    this.list = [];
  }
  // panes that leave: `push(pane)` says how fast each one goes
  scatter(panes, push) {
    this.list = panes.slice(0, MOST).map((p, i) => ({
      p: V(p.x, p.y + w.pl.sill, 0.1),
      v: push(p),
      r: V(i * 1.7, i * 2.3, i * 0.9),
      size: Math.sqrt(p.area) * 1.15,
      to: null,
    }));
    this.#colour(panes);
  }
  // panes that arrive: every splinter is given one to become. `last` is when the last of them sets off
  gather(panes, last, over, land) {
    const n = Math.min(MOST, panes.length);
    while (this.list.length < n) {
      const q = this.list[this.list.length % 9];
      this.list.push({ ...q, p: q.p.clone(), r: V() });
    }
    this.list.length = n;
    this.list.forEach((q, i) =>
      Object.assign(q, { to: panes[i], from: q.p.clone(), wait: (i / n) * last, k: 0 }),
    );
    this.over = over;
    this.land = land;
    this.#colour(panes);
  }
  #colour(panes) {
    this.mesh.count = this.list.length;
    this.list.forEach((_, i) => this.mesh.setColorAt(i, new T.Color(...panes[i].rgb)));
    this.mesh.instanceColor.needsUpdate = true;
  }
  clear() {
    this.list = [];
    this.mesh.count = 0;
  }
  tick(dt, heavy = 7.5) {
    this.list.forEach((q, i) => {
      if (q.to) this.#home(q, i, dt);
      else fall(q, dt, heavy);
      this.one.position.copy(q.p);
      this.one.rotation.set(q.r.x, q.r.y, q.r.z);
      this.one.scale.setScalar(q.k >= 1 ? 0 : q.size);
      this.one.updateMatrix();
      this.mesh.setMatrixAt(i, this.one.matrix);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
  #home(q, i, dt) {
    if ((q.wait -= dt) > 0 || q.k >= 1) return;
    q.k = clamp(q.k + dt / this.over);
    const e = smooth(0, 1, q.k),
      arc = Math.sin(e * Math.PI);
    q.p.set(
      mix(q.from.x, q.to.x, e) + arc * 0.7 * this.over,
      mix(q.from.y, q.to.y + w.pl.sill, e) + arc * 0.9 * this.over,
      mix(q.from.z, 0.06, e),
    );
    q.r.multiplyScalar(1 - q.k * 0.3);
    if (q.k >= 1) this.land(q.to, i);
  }
}
function fall(q, dt, heavy) {
  q.v.y -= heavy * dt;
  q.p.addScaledVector(q.v, dt);
  if (q.p.y < 0.06) {
    q.p.y = 0.06;
    q.v.y *= -0.32;
    q.v.x *= 0.6;
    q.v.z *= 0.6;
    q.r.x = Math.PI / 2;
  }
  q.p.z = Math.max(0.1, q.p.z);
  q.r.x += q.v.y * dt * 1.5;
  q.r.y += dt * 4;
}
