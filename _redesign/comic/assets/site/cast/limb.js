/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A sleeve, a leg, a scarf's tail or a fuse: a tube through three points, rebuilt when it moves.
import * as T from '../kit/three.min.js';
import { V } from '../kit/geo.js';
import { mix, smooth, TAU } from '../kit/shape.js';
import { P } from '../pen.js';
import { solid } from './gear.js';

const a = V(),
  d = V(),
  e = V(),
  n1 = V(),
  n2 = V();
export class Limb {
  constructor(c0, o = {}, N = 12, M = 10) {
    this.N = N;
    this.M = M;
    const g = new T.BufferGeometry(),
      n = (N + 1) * (M + 1) + 2,
      I = [];
    this.p = new Float32Array(n * 3);
    this.q = new Float32Array(n * 3);
    g.setAttribute('position', new T.BufferAttribute(this.p, 3));
    g.setAttribute('normal', new T.BufferAttribute(this.q, 3));
    for (let i = 0; i < N; i++)
      for (let j = 0; j < M; j++) {
        const k = i * (M + 1) + j;
        I.push(k, k + 1, k + M + 1, k + 1, k + M + 2, k + M + 1);
      }
    g.setIndex(I);
    P(g, c0, o);
    const h = g.attributes.aH;
    for (let i = 0; i <= N; i++)
      for (let j = 0; j <= M; j++) h.setX(i * (M + 1) + j, (i / N) * (o.len || 0.5));
    this.g = g;
    this.mesh = solid(g);
  }
  set(A, K, C, r0, r1, r2 = r1, fold = 0.1) {
    const { N, M, p, q } = this;
    for (let i = 0; i <= N; i++) {
      const t = i / N,
        u = 1 - t;
      a.copy(A)
        .multiplyScalar(u * u)
        .addScaledVector(K, 2 * u * t)
        .addScaledVector(C, t * t);
      d.copy(K)
        .sub(A)
        .multiplyScalar(2 * u);
      e.copy(C)
        .sub(K)
        .multiplyScalar(2 * t);
      d.add(e).normalize();
      n1.set(0.13, 0.2, 1).cross(d).normalize();
      n2.copy(d).cross(n1);
      let r = t < 0.5 ? mix(r0, r1, t * 2) : mix(r1, r2, t * 2 - 1);
      r *= 1 + fold * Math.max(0, Math.sin(t * 17)) * smooth(0.25, 0.5, t) * smooth(1, 0.7, t);
      for (let j = 0; j <= M; j++) {
        const w = (j / M) * TAU,
          x = Math.cos(w),
          y = Math.sin(w),
          k = (i * (M + 1) + j) * 3;
        for (let s = 0; s < 3; s++) {
          const nn = n1.getComponent(s) * x + n2.getComponent(s) * y;
          q[k + s] = nn;
          p[k + s] = a.getComponent(s) + nn * r;
        }
      }
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}
