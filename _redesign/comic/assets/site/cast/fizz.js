/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fizz, the penguin of one of the games. He is only here while that game is the featured one (`guest` in words.js).
import * as T from '../kit/three.min.js';
import { V } from '../kit/geo.js';
import { bone, egg, smax, smin } from '../kit/shape.js';
import { pen, tint } from '../pen.js';
import { Face } from './face.js';
import { carve, INKS, lock, solid } from './gear.js';

const penF = (x, y, z) => {
    let f = egg(x, y, z, 0, -0.03, 0, 0.285, 0.335, 0.25);
    f = smin(f, egg(x, y, z, 0, 0.33, 0.015, 0.225, 0.215, 0.21), 0.16);
    f = smin(f, bone(x, y, z, 0, -0.24, -0.2, 0, -0.33, -0.33, 0.07, 0.03), 0.08);
    return f;
  },
  LK = [
    [
      [0, 0.5, 0.0],
      [0.02, 0.62, 0.0],
      [0.08, 0.7, -0.03],
    ],
    [
      [-0.03, 0.5, -0.02],
      [-0.05, 0.6, -0.04],
      [-0.03, 0.67, -0.08],
    ],
  ];
const wingF = (x, y, z) => {
  let f = egg(x, y, z, 0, -0.16, 0, 0.062, 0.21, 0.035);
  return smin(f, bone(x, y, z, 0, 0, 0, 0.02, -0.34, 0, 0.05, 0.016), 0.05);
};
const webF = (x, y, z) => {
  let f = 1e9;
  for (const s of [-0.5, 0, 0.5])
    f = smin(
      f,
      bone(x, y, z, 0, 0, -0.02, Math.sin(s) * 0.15, -0.012, Math.cos(s) * 0.15, 0.035, 0.03),
      0.04,
    );
  return smax(f, -0.03 - y, 0.01);
};
let fk;
const FK = () =>
  (fk ||= {
    body: carve(
      (x, y, z) => {
        let f = penF(x, y, z);
        for (const l of LK) f = smin(f, lock(x, y, z, l, 0.05), 0.03);
        return f;
      },
      [-0.36, -0.42, -0.42],
      [0.36, 0.78, 0.34],
      0.023,
      INKS.blue,
      { id: 91 },
    ),
    wing: carve(wingF, [-0.12, -0.42, -0.09], [0.12, 0.1, 0.09], 0.016, INKS.blue, { id: 92 }),
    web: carve(webF, [-0.14, -0.05, -0.08], [0.14, 0.06, 0.2], 0.013, INKS.beak, { id: 93 }),
    up: carve(
      (x, y, z) => smax(egg(x, y, z, 0, 0, 0, 0.085, 0.06, 0.17), -y, 0.01),
      [-0.11, -0.03, -0.19],
      [0.11, 0.09, 0.19],
      0.012,
      INKS.beak,
      { id: 94 },
    ),
    low: carve(
      (x, y, z) => smax(egg(x, y, z, 0, 0, 0, 0.066, 0.035, 0.13), y, 0.01),
      [-0.09, -0.06, -0.16],
      [0.09, 0.03, 0.16],
      0.012,
      tint(0, 60, 100),
      { id: 95 },
    ),
  });
export class Fizz extends T.Group {
  constructor() {
    super();
    const k = FK();
    this.core = new T.Group();
    this.add(this.core);
    this.body = solid(
      k.body,
      pen({
        key: 'fizz',
        frag: 'float w=max(1.-length((vP.xy-vec2(0.,-.07))/vec2(.205,.29)),1.-length((vec2(abs(vP.x),vP.y)-vec2(.085,.33))/vec2(.115,.125)));if(vP.z>0.&&w>0.){c=vec3(.0,.0,.02);if(w<.035)K=1.;}',
      }),
    );
    this.core.add(this.body);
    this.face = new Face(penF, {
      eye: [0.088, 0.36, 0.05, 0.062],
      skin: [0, 0, 0.02],
      mouth: -9,
      brow: 0.015,
      pupil: 0.5,
      box: [-0.22, 0.22, 0.2, 0.52],
      id: 91,
    });
    this.core.add(this.face.mesh);
    this.wings = [0, 1].map((i) => {
      const m = solid(k.wing);
      this.core.add(m);
      return m;
    });
    this.feet = [0, 1].map(() => {
      const m = solid(k.web);
      this.add(m);
      return m;
    });
    this.up = solid(k.up);
    this.low = solid(k.low);
    this.core.add(this.up, this.low);
    this.pose();
  }
  pose({
    y = 0.4,
    tilt = [0, 0, 0],
    wings = [0.25, 0.25],
    fwd = [0, 0],
    face = {},
    talk = 0,
    feet = [
      [-0.12, 0.035, 0.06],
      [0.12, 0.035, 0.06],
    ],
    squash = 1,
  } = {}) {
    this.core.position.y = y * squash;
    this.core.rotation.set(...tilt);
    this.core.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
    this.face.set({ ...face, open: 0 });
    this.up.position.set(0, 0.285, 0.25);
    this.up.rotation.x = -0.1 - talk * 0.25;
    this.low.position.set(0, 0.285, 0.235);
    this.low.rotation.x = talk * 0.5;
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1,
        w = this.wings[i];
      w.position.set(s * 0.23, 0.14, 0);
      w.rotation.set(fwd[i], 0, s * wings[i]);
      this.feet[i].position.set(...feet[i]);
      this.feet[i].rotation.y = s * 0.3;
    }
  }
  mouth(o = V()) {
    return o.set(0, 0.27, 0.42).applyMatrix4(this.core.matrixWorld);
  }
}
