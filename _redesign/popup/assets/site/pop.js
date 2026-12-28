/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every spread can do: fold its pieces with the page, and offer something to pull.
import { page, both, vee, lid, card, arc, move, rect, round } from './paper.js';
import * as T from './kit/three.min.js';
import { V, join } from './kit/geo.js';
import { rng, mix, smooth } from './kit/shape.js';

export const PI = Math.PI;
export const D = PI / 180;
const OPEN = page(PI);
export const M = new T.Matrix4();
export const N4 = new T.Matrix4();
const Q = new T.Quaternion();
export const E = new T.Euler();
// These vectors only feed matrix setters. The matrices copy all three values.
const point = V(),
  size = V(),
  along = V(),
  up = V(),
  forward = V(0, 0, 1);
export const put = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) =>
  N4.compose(
    point.set(x, y, z),
    Q.setFromEuler(E.set(rx, ry, rz)),
    typeof s === 'number' ? size.setScalar(s) : size.set(...s),
  );
export const spring = (o, to, dt, k = 90, c = 9) => {
  const n = Math.max(1, Math.ceil(dt / 0.012));
  dt /= n;
  for (let i = 0; i < n; i++) {
    o.v += ((to - o.x) * k - o.v * c) * dt;
    o.x += o.v * dt;
  }
  return o.x;
};
export const sp = (x = 0) => ({ x, v: 0 });
export const wavy = (x0, x1, h, a, n, seed = 1) => {
  const r = rng(seed),
    top = [];
  for (let i = 0; i <= n; i++) top.push([mix(x1, x0, i / n), h + a * (r() * 2 - 1)]);
  return [[x0, 0], [x1, 0], ...smoothTop(top)];
};
export const smoothTop = (p) =>
  new T.CatmullRomCurve3(p.map((q) => V(q[0], q[1]))).getPoints(p.length * 5).map((q) => [q.x, q.y]);
// what every spread can do
export class Pop {
  constructor(w, name) {
    this.w = w;
    this.name = name;
    const [S, Z] = w.tight
      ? {
          name: [0.76, -5.6],
          studio: [1.02, -6],
          stage: [0.76, -7.6],
          type: [1.02, -6.4],
          city: [0.76, -4.6],
        }[name]
      : [1, -0.5];
    this.S = S;
    this.Z0 = Z;
    Object.assign(w, w.stock());
    this.cut = w.cut;
    this.paper = w.paper;
    this.flat = 1;
    this.group = new T.Group();
    this.steps = [];
    this.pull = this.wait = 0;
    this.goals = {};
    this.grab = [];
    this.t = this.right = 0;
    this.angle = PI;
    this.shake = sp();
  }
  mesh(g, mat = this.paper) {
    const m = new T.Mesh(g, mat);
    m.castShadow = m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    m.frustumCulled = false;
    this.group.add(m);
    return m;
  }
  each(f) {
    this.steps.push(f);
  }
  // a place on the open pages, turning with the page it is on
  ground(x, z, out = new T.Matrix4()) {
    const a = x < 0 ? this.right + this.angle - PI : this.right,
      c = Math.cos(a),
      s = Math.sin(a);
    return out.makeBasis(along.set(c, s, 0), up.set(-s, c, 0), forward).setPosition(x * c, x * s, z);
  }
  v(at, al, art, be) {
    const [l, r] = Array.isArray(art) && !Array.isArray(art[0]) ? art : both(art),
      o = { L: l && this.mesh(l), R: r && this.mesh(r), rest: vee(OPEN, at, al * D, be), kids: [] };
    this.each((f) => {
      const s = (o.s = vee(f, at, al * D, be));
      if (o.L) o.L.matrix.copy(s.L);
      if (o.R) o.R.matrix.copy(s.R);
      // through the slit it stands in, under the page
      if (!o.sink) return;
      const low = o.sink();
      for (const m of [o.L, o.R])
        if (m) {
          m.visible = low < 0.99;
          m.matrix.elements[13] -= low * o.high;
        }
    });
    o.R4 = (x) => (x < 0 ? o.s.L : o.s.R);
    return o;
  }
  lid(v, h, art) {
    const rest = v.rest.behind.th,
      [l, r] = both(art),
      o = { L: l && this.mesh(l), R: r && this.mesh(r), rest: lid(v.rest, h, rest) };
    this.each(() => {
      const s = (o.s = lid(v.s, h, rest));
      if (o.L) o.L.matrix.copy(s.L);
      if (o.R) o.R.matrix.copy(s.R);
    });
    o.R4 = (x) => (x < 0 ? o.s.L : o.s.R);
    return o;
  }
  on(v, g, x, f, mat) {
    const m = this.mesh(g, mat);
    this.each((_, dt) => {
      m.matrix.copy(v.R4(x)).multiply(f(dt, m));
    });
    return m;
  } // a piece riveted to one side of a fold, free to move
  handle(m, o) {
    this.grab.push({ m, ...o });
    return m;
  }
  tab(x, z, c, label, key = 'pull', far = 2.1) {
    // a strip that comes out of a slit in the page
    const g = join([
        card(
          [...arc(0, 3.1, 0.62, 180, 0, 16).map(([a, b]) => [a, b]), [0.62, -1], [-0.62, -1]].reverse(),
          c,
          { t: 0.07 },
        ),
        card(
          move(
            [
              [-0.3, 0.16],
              [0.3, 0.16],
              [0, -0.26],
            ],
            0,
            3.05,
            PI,
          ),
          '#fffaf0',
          { z: 0.07, t: 0.02 },
        ),
        card(rect(-0.11, 2.45, 0.22, 0.5), '#fffaf0', { z: 0.07, t: 0.02 }),
      ]),
      m = this.mesh(g),
      slit = this.mesh(card(round(-0.78, -0.07, 1.56, 0.14, 0.06), '#120c08', { t: 0.015, edge: '#120c08' }));
    this.idle = 0;
    this.each((f, dt) => {
      const on = f.th > PI - 0.3;
      this.nudge = on && !this.used ? this.t : 0;
      const hint = this.used ? 0 : Math.max(0, Math.sin(this.t * 1.7)) ** 6 * 0.12;
      m.matrix.makeBasis(
        V(Math.cos(this.right), Math.sin(this.right), 0),
        V(0, 0, 1),
        V(Math.sin(this.right), -Math.cos(this.right), 0),
      );
      m.matrix.setPosition(x * Math.cos(this.right), x * Math.sin(this.right) + 0.012, 0);
      m.matrix.multiply(put(0, z - 2.35 + (this[key] + hint) * far, -0.075, 0, 0, 0, 1));
      const c = Math.cos(this.right),
        s = Math.sin(this.right);
      slit.matrix
        .makeBasis(along.set(c, s, 0), forward, up.set(s, -c, 0))
        .setPosition(x * c, x * s + 0.01, z);
    });
    this.handle(m, { kind: 'pull', key, axis: () => V(0, 0, 1), length: far, label });
    m.renderOrder = 1;
    this.tabAt = [x, z];
    this.tabMesh = m;
    return m;
  }
  update(f, dt, right) {
    this.right = right;
    this.angle = f.th;
    this.t += dt;
    this.flat = smooth(1.1, 2.7, f.th);
    const s1 = Math.sin(right),
      c1 = Math.cos(right),
      a = right + f.th;
    this.cut[0].normal.set(-s1, c1, 0);
    this.cut[1].normal.set(Math.sin(a), -Math.cos(a), 0);
    for (const s of this.steps) s(f, dt);
  }
}
