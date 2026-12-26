/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ten pictures, in the order of the letters of the name: where each is seen from, and what the sun must get right there.
// eye and at are [x, height above the ground (or the lake), z]; tall is the same picture for an upright card.
import * as T from './kit/three.min.js';
import { height, PADS } from './town/land.js';
import { ISLE } from './town/plan.js';

const [LX, LZ] = PADS.lookout,
  [BX, BZ] = PADS.bandstand,
  [DX, DZ] = PADS.drivein,
  [MX, MZ] = PADS.motel,
  [CX, CZ] = PADS.church;
export const VIEWS = [
  {
    name: 'lookout',
    eye: [LX + 0.6, 5.1, LZ + 6],
    at: [LX + 0.2, 3.7, LZ - 8],
    fov: 34,
    focus: [LX, 30, LZ - 5, 13],
    tall: { at: [LX + 1.15, 3.9, LZ - 8], fov: 48 },
  },
  {
    name: 'street',
    eye: [-240, 4.2, 12],
    at: [-180, 4.4, 7.5],
    fov: 34,
    focus: [-200, 4, 8, 48],
    tall: { at: [-180, 6.5, 6.8], fov: 46 },
  },
  {
    name: 'beach',
    eye: [146, 3.4, 44],
    at: [130, 1.4, 14],
    fov: 36,
    focus: [132, 2, 18, 34],
    tall: { fov: 46, at: [132, 3, 14] },
  },
  {
    name: 'light',
    eye: [16, 3, 4],
    at: [ISLE[0] - 1, 7.2, ISLE[1]],
    fov: 34,
    focus: [46, 5, -34, 26],
    tall: { fov: 40, at: [46, 8, -34] },
  },
  {
    name: 'church',
    eye: [CX - 13, 2.4, CZ + 38],
    at: [CX + 1, 8.6, CZ],
    fov: 40,
    focus: [CX, 9, CZ + 6, 34],
    tall: { fov: 48, at: [CX + 1, 12, CZ] },
  },
  {
    name: 'pier',
    eye: [-98, 6, 50],
    at: [-112, 3.6, 8],
    fov: 38,
    focus: [-112, 4, 12, 40],
    tall: { at: [-92, 5.6, 8], fov: 44 },
  },
  {
    name: 'bandstand',
    eye: [BX + 10, 3, BZ + 20.5],
    at: [BX - 0.2, 4.7, BZ],
    fov: 36,
    focus: [BX, 5, BZ + 6, 24],
    tall: { eye: [BX + 9.4, 3.1, BZ + 22], fov: 48, at: [BX + 1, 5.2, BZ] },
  },
  {
    name: 'diner',
    eye: [-199, 2.6, 76],
    at: [-205, 4.6, 50],
    fov: 40,
    focus: [-205, 5, 56, 26],
    tall: { at: [-201, 5.6, 50], fov: 50 },
  },
  {
    name: 'drivein',
    eye: [DX + 1, 3.7, DZ + 32.3],
    at: [DX + 1, 5.9, DZ - 24],
    fov: 36,
    focus: [DX + 2, 4, DZ + 8, 30],
    tall: { eye: [DX + 0.55, 3.9, DZ + 33], fov: 56, at: [DX + 0.55, 5.4, DZ - 24] },
  },
  {
    name: 'motel',
    eye: [MX + 5, 2.6, MZ + 33],
    at: [MX + 3, 4.8, MZ - 5],
    fov: 40,
    focus: [MX, 5, MZ, 34],
    keep: 1.6, // the sign stands at one side: a squarer window sees as far to the sides as this one
    tall: { at: [MX + 13, 6, MZ], fov: 48 },
  },
];

// The last card. He stands at the lake end of Main Street, and the ten letters are ten steps of somebody walking up to him.
export const TWIN = [-166, 8.2, 0.15];
export const STEPS = Array.from({ length: 10 }, (_, i) => {
  const k = i / 9,
    d = 76 * (9 / 76) ** k,
    up = k < 0.35 ? 0 : (k - 0.35) / 0.65;
  return {
    eye: [TWIN[0] - d, 1.8, 8.2],
    at: [TWIN[0], 6.2 + 6.6 * up * up * (3 - 2 * up), TWIN[1]],
    fov: 44 - 12 * k,
    shade: 1,
  };
});
// A stamp: him across the water, this far off. The nearer, the higher up, so that his whole face is always in it
export const stamp = (d) => {
  const near = Math.max(0, 1 - d / 44);
  return {
    eye: [-14, 2.6 + 9 * near, -101 + d],
    at: [-14, 8 + 10.8 * near, -101],
    fov: 34,
    shade: 0,
    fish: [-14, -101, 1.3],
  };
};

// a camera set up for one of them, for a picture this wide for its height
// push: how far the middle of the picture moves to make room for words, in parts of the width and height
export function aim(cam, v, aspect, push = null) {
  const u = aspect < 1 ? { ...v, ...v.tall } : v,
    above = ([x, h, z]) => [x, Math.max(0, height(x, z)) + h, z];
  cam.position.set(...above(u.eye));
  // the point it looks at is as high above the eye's own ground
  cam.lookAt(u.at[0], cam.position.y - u.eye[1] + u.at[1], u.at[2]);
  cam.aspect = aspect;
  cam.fov =
    aspect < 1 || v.shade !== undefined
      ? u.fov
      : Math.max(u.fov * Math.min(1, 1.35 / Math.max(aspect, 1.35)) ** 0.35, 20);
  if (v.keep > aspect && aspect >= 1) {
    const half = Math.tan((cam.fov * Math.PI) / 360) * (v.keep / aspect);
    cam.fov = (Math.atan(half) * 360) / Math.PI;
  }
  if (push) cam.setViewOffset(aspect, 1, -push[0] * aspect, push[1], aspect, 1);
  else cam.clearViewOffset();
  cam.near = 0.3;
  cam.far = 2600;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  cam.layers.enable(1);
  return cam;
}
export const camera = () => new T.PerspectiveCamera();
