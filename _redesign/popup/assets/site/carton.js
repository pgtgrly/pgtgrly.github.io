/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the studio's two are folded from: boxes, straps on split pins, and a concertina.
import * as T from './kit/three.min.js';
import { V, can, at, paint } from './kit/geo.js';
import { clamp } from './kit/shape.js';
import { EDGE, card, circle, rect, round } from './paper.js';

const HALF = Math.PI / 2;

// A box that stands on the ground, its middle over 0. Every side is a sheet of its own, so the cut edges show along the corners
export function carton(w, h, d, c, { t = 0.05, front = c, side = c, top = c, holes, y = 0 } = {}) {
  const wall = (turn, wide, deep, hue, more) => {
    const g = card(rect(-wide / 2, 0, wide, h), hue, { z: deep / 2 - t, t, ...more });
    g.rotateY(turn);
    return g;
  };
  const lid = (up) => {
    const g = card(rect(-w / 2, -d / 2, w, d), up ? top : side, { z: up ? h - t : 0, t });
    g.rotateX(-HALF);
    return g;
  };
  const all = [
    wall(0, w, d, front, { holes }),
    wall(Math.PI, w, d, side),
    wall(HALF, d, w, side),
    wall(-HALF, d, w, side),
    lid(true),
    lid(false),
  ];
  for (const g of all) g.translate(0, y, 0);
  return all;
}

// a strap that hangs on a pin at 0 and reaches up to `long`
export const strap = (long, wide, c, o = {}) =>
  card(round(-wide / 2, -wide / 2, wide, long + wide, wide / 2), c, { t: 0.07, ...o });
// the brass pin itself
export const pin = (x, y, z, r = 0.13) =>
  paint(at(can(r * 0.55, r, r * 0.6, 14), x, y, z, HALF), '#e3b04b', 0.35);
export const disc = (x, y, r, c, o) => card(circle(x, y, r, 28), c, o);

// A concertina: folded paper around nothing. The leaves keep their length, so the longer it is pulled, the flatter its
// folds; pushed together they stand out. It follows a curve from one end to the other.
export class Concertina {
  constructor({ folds, leaf, wide, high, a, b, corner = 0.28 }) {
    Object.assign(this, { folds, leaf, wide, high });
    // once around, as shares of half the width and half the height
    const k = corner;
    this.round = [
      [1, -1 + k],
      [1, 1 - k],
      [1 - k, 1],
      [-1 + k, 1],
      [-1, 1 - k],
      [-1, -1 + k],
      [-1 + k, -1],
      [1 - k, -1],
    ];
    const rows = folds * 3,
      n = rows * 8 * 4,
      colour = new Float32Array(n * 3),
      index = [],
      hues = [new T.Color(a), new T.Color(EDGE), new T.Color(b)];
    for (let q = 0, v = 0; q < rows * 8; q++, v += 4) {
      const hue = hues[Math.floor(q / 8) % 3];
      for (let i = 0; i < 4; i++) hue.toArray(colour, (v + i) * 3);
      index.push(v, v + 1, v + 2, v, v + 2, v + 3);
    }
    const g = (this.g = new T.BufferGeometry());
    this.P = new Float32Array(n * 3);
    this.N = new Float32Array(n * 3);
    g.setAttribute('position', new T.BufferAttribute(this.P, 3));
    g.setAttribute('normal', new T.BufferAttribute(this.N, 3));
    g.setAttribute('color', new T.BufferAttribute(colour, 3));
    g.setIndex(index);
    g.boundingSphere = new T.Sphere(V(), 40); // it changes all the time, so never leave it out
    this.rings = Array.from({ length: rows + 1 }, () => this.round.map(() => V()));
  }
  // from p0, setting out along d0, to p1, arriving along d1. `up` is what counts as up on the way, `thin` narrows the far end
  lay(p0, d0, p1, d1, up, thin = 1) {
    const long = p0.distanceTo(p1),
      step = long / (this.folds * 2),
      deep = Math.sqrt(Math.max(this.leaf ** 2 - step ** 2, this.leaf ** 2 * 0.02)) / 2,
      at_ = V(),
      way = V(),
      side = V(),
      over = V(),
      last = this.folds * 3;
    for (let i = 0; i <= last; i++) {
      // valley, ridge, ridge, valley: the ridge is a hair wide, where the paper is cut
      const fold = Math.floor(i / 3),
        m = i % 3,
        u = clamp((fold + [0, 0.5 - 0.012, 0.5 + 0.012][m]) / this.folds),
        out = m ? deep : -deep,
        a = u * u * (3 - 2 * u),
        h1 = u * (1 - u) * (1 - u),
        h2 = -u * u * (1 - u);
      at_
        .copy(p0)
        .lerp(p1, a)
        .addScaledVector(d0, h1 * long)
        .addScaledVector(d1, h2 * long);
      way
        .copy(p1)
        .sub(p0)
        .multiplyScalar(6 * u * (1 - u));
      way.addScaledVector(d0, (1 - u) * (1 - 3 * u) * long).addScaledVector(d1, u * (3 * u - 2) * long);
      way.normalize();
      side.crossVectors(way, up).normalize();
      over.crossVectors(side, way);
      const k = 1 + (thin - 1) * u;
      this.round.forEach(([x, y], j) =>
        this.rings[i][j]
          .copy(at_)
          .addScaledVector(side, x * (this.wide / 2 + out) * k)
          .addScaledVector(over, y * (this.high / 2 + out) * k),
      );
    }
    const { P, N } = this,
      e = V(),
      f = V();
    let v = 0;
    for (let i = 0; i < last; i++)
      for (let j = 0; j < 8; j++) {
        const q = [
          this.rings[i][j],
          this.rings[i][(j + 1) % 8],
          this.rings[i + 1][(j + 1) % 8],
          this.rings[i + 1][j],
        ];
        e.copy(q[2]).sub(q[0]);
        f.copy(q[3]).sub(q[1]);
        e.cross(f).normalize();
        for (const c of q) {
          c.toArray(P, v);
          e.toArray(N, v);
          v += 3;
        }
      }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}

// a strap laid from one point towards another, its face to the front
const X = V(),
  Y = V(),
  Z = V();
export function lay(m, from, to, front) {
  Y.copy(to).sub(from).normalize();
  Z.copy(front).addScaledVector(Y, -front.dot(Y)).normalize();
  X.crossVectors(Y, Z);
  return m.matrix.makeBasis(X, Y, Z).setPosition(from);
}
// where the elbow is when two straps reach from a to b. b is brought within reach
export function elbow(a, b, l1, l2, bend, out) {
  X.copy(b).sub(a);
  const far = clamp(X.length(), Math.abs(l1 - l2) + 0.02, l1 + l2 - 0.02);
  X.normalize();
  b.copy(a).addScaledVector(X, far);
  const along = (l1 * l1 - l2 * l2 + far * far) / (2 * far);
  Y.copy(bend).addScaledVector(X, -bend.dot(X)).normalize();
  return out
    .copy(a)
    .addScaledVector(X, along)
    .addScaledVector(Y, Math.sqrt(Math.max(0, l1 * l1 - along * along)));
}
