/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How much of the court the reader can make out: which part of the sun’s own picture that needs, and which rows of the pool’s.
import * as T from './kit/three.min.js';
import { POOL } from './court.js';
import { cam, sunCam } from './stage.js';
import { V } from './page.js';

const P = V(),
  D = V(),
  at = V(),
  M = new T.Matrix4(),
  C = new T.Matrix4(),
  SPARE = 0.9, // metres round what is in sight, for a camera that keeps moving until the next shadow
  BACK = -0.8, // no shadow falls further back than the wall, or lower than the bottom of the pool
  DEEP = -0.5;
const from = V(0, 1e9, 0);
let wide = 0;
// the camera has gone further than the shadows were made for
export const strayed = () =>
  from.distanceToSquared(cam.position) > 0.16 || Math.abs(wide - cam.projectionMatrix.elements[0]) > 0.05;
// from the court to the part of the sun’s picture that throws shadows on what is in sight
export function sunlit() {
  from.copy(cam.position);
  wide = cam.projectionMatrix.elements[0];
  M.multiplyMatrices(sunCam.projectionMatrix, sunCam.matrixWorldInverse);
  let x0 = 9,
    x1 = -9,
    y0 = 9,
    y1 = -9;
  for (let i = 0; i <= 4; i++)
    for (let j = 0; j <= 6; j++) {
      D.set(i / 2 - 1, j / 3 - 1, 0.5)
        .unproject(cam)
        .sub(cam.position)
        .normalize();
      const far = Math.min(
        D.z < -0.01 ? (BACK - cam.position.z) / D.z : 30,
        D.y < -0.01 ? (DEEP - cam.position.y) / D.y : 30,
      );
      for (const t of [1, far]) {
        P.copy(cam.position).addScaledVector(D, t).applyMatrix4(M);
        x0 = Math.min(x0, P.x);
        x1 = Math.max(x1, P.x);
        y0 = Math.min(y0, P.y);
        y1 = Math.max(y1, P.y);
      }
    }
  const e = sunCam.projectionMatrix.elements;
  return part(x0 - SPARE * e[0], x1 + SPARE * e[0], y0 - SPARE * e[5], y1 + SPARE * e[5]).multiply(M);
}
// a matrix that brings one part of a picture up to its full size
export function part(x0, x1, y0, y1) {
  const [a, b, c, d] = [x0, x1, y0, y1].map((v) => Math.min(1, Math.max(-1, v))),
    w = Math.max(1e-3, (b - a) / 2),
    h = Math.max(1e-3, (d - c) / 2);
  return C.makeScale(1 / w, 1 / h, 1).setPosition(-(a + b) / 2 / w, -(c + d) / 2 / h, 0);
}
// the rows of the picture, -1 to 1, where the pool is, and as far up and down as its waves can throw what it shows
const WAVE = 0.3;
export function poolRows() {
  let lo = 9,
    hi = -9;
  M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  for (let x = -12; x <= 12; x += 0.4)
    for (const z of [-0.2, 2.16]) {
      at.set(x, POOL, z).applyMatrix4(M);
      if (Math.abs(at.x) > 1.15 || at.z > 1) continue;
      lo = Math.min(lo, at.y);
      hi = Math.max(hi, at.y);
    }
  return lo > 1 || hi < -1 ? null : [Math.max(-1, lo - WAVE), Math.min(1, hi + WAVE)];
}
