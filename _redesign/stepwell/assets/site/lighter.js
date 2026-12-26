/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Keeps the picture quick: whatever can't be seen isn't drawn, and shadows are cast by plainer copies.
import * as T from './kit/three.min.js';

/* Two versions of a thing in one geometry: the real one in the first n corners of its index, a plain one behind it.
   The picture shows the real one. Its shadow and its reflection come from the plain one, where nobody can tell. */
export function twice(w, o, n) {
  const g = o.geometry,
    rest = g.index.count - n,
    real = () => g.setDrawRange(0, n),
    plain = () => g.setDrawRange(n, rest);
  real();
  o.onBeforeShadow = plain;
  o.onAfterShadow = real;
  o.onBeforeRender = (r, scene, cam) => cam !== w.cam && plain();
  o.onAfterRender = real;
  return o;
}
// the same for limbs, which are a rounds long and b rings to each end: every second one of both
export function thinner(w, { mesh }, a, b) {
  const g = mesh.geometry,
    I = [...g.index.array],
    n = I.length,
    rings = [];
  for (let j = 0; j <= b; j++) if (!j || j % 2 === b % 2) rings.push(j);
  for (let j = 0; j <= b; j++) if (j === b || j % 2 === 0) rings.push(b + 1 + j);
  for (let k = 1; k < rings.length; k++)
    for (let i = 0; i < a; i += 2) {
      const p = rings[k - 1] * (a + 1) + i,
        q = rings[k] * (a + 1) + i;
      I.push(p, p + 2, q, p + 2, q + 2, q);
    }
  g.setIndex(I);
  return twice(w, mesh, n);
}
// a tree seen from far off: without the twigs that are thinner than this
export function bare(g, thin) {
  const p = g.attributes.position,
    I = g.index.array,
    keep = [],
    far = (a, b) => Math.hypot(p.getX(a) - p.getX(b), p.getY(a) - p.getY(b), p.getZ(a) - p.getZ(b));
  for (let i = 0; i < I.length; i += 3) {
    const [a, b, c] = [I[i], I[i + 1], I[i + 2]];
    if (Math.min(far(a, b), far(b, c), far(c, a)) > thin) keep.push(a, b, c);
  }
  g.setIndex(keep);
  return g;
}

/* Things that never move know how far they reach, so they can be left out when they are out of sight. */
export function still(w, o, ball) {
  if (o.isInstancedMesh) {
    if (ball) o.boundingSphere = ball;
    else o.computeBoundingSphere();
  } else o.geometry.computeBoundingSphere();
  o.frustumCulled = true;
  o.updateWorldMatrix(true, false);
  const reach = (o.boundingSphere || o.geometry.boundingSphere).clone().applyMatrix4(o.matrixWorld);
  (w.lying ||= []).push({ o, reach });
  return o;
}

/* The mirror draws the scene a second time. Only what shows in the part of the picture that has water in it is drawn there. */
export function mirrored(w, water, wide) {
  const draw = water.reflect.bind(water),
    see = new T.Frustum(),
    M = new T.Matrix4(),
    crop = new T.Matrix4(),
    at = new T.Vector4(),
    turned = new T.Sphere(),
    hid = [];
  water.reflect = (dt) => {
    const a = wide(),
      y = water.y;
    let x0 = 9,
      x1 = -9,
      y0 = 9,
      y1 = -9,
      behind = false;
    M.multiplyMatrices(w.cam.projectionMatrix, w.cam.matrixWorldInverse);
    for (let i = 0; i <= 10; i++)
      for (let j = 0; j <= 10; j++) {
        at.set((i / 5 - 1) * a, y, (j / 5 - 1) * a, 1).applyMatrix4(M);
        if (at.w < 0.2) {
          behind = true;
          continue;
        }
        x0 = Math.min(x0, at.x / at.w);
        x1 = Math.max(x1, at.x / at.w);
        y0 = Math.min(y0, at.y / at.w);
        y1 = Math.max(y1, at.y / at.w);
      }
    if (behind) {
      x0 = y0 = -1;
      x1 = 1;
    } // the water goes on under your feet
    const near = 0.12;
    x0 = Math.max(-1, x0 - near);
    x1 = Math.min(1, x1 + near);
    y0 = Math.max(-1, y0 - near);
    y1 = Math.min(1, y1 + near);
    water.on = w.P.y > y && x1 > x0 && y1 > y0;
    if (water.on) {
      crop.makeScale(2 / (x1 - x0), 2 / (y1 - y0), 1);
      crop.setPosition(-(x1 + x0) / (x1 - x0), -(y1 + y0) / (y1 - y0), 0);
      see.setFromProjectionMatrix(M.premultiply(crop));
      for (const { o, reach } of w.lying) {
        if (!o.visible) continue;
        turned.copy(reach);
        turned.center.y = 2 * y - reach.center.y;
        if (reach.center.y + reach.radius < y || !see.intersectsSphere(turned)) {
          o.visible = false;
          hid.push(o);
        }
      }
    }
    draw(dt);
    for (const o of hid) o.visible = true;
    hid.length = 0;
  };
}
