/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the camera stands for each stop: far enough back that the disc fits between the menu and the table's edge.
// The lens slides up and down and never tilts, so upright things stay upright.
import * as T from './kit/three.min.js';
import { mix } from './kit/shape.js';
import { RC, RT } from './turntable.js';

// pitch: degrees down (steep: on a tall screen, when that is not the same). w, wp: how much of the world has to fit across, on a wide
// screen and on a tall one. z: how far out from the middle of the disc it looks. top, tz: the highest thing that has to be in the
// picture, and how far out that is
const SHOTS = {
  name: { pitch: 12, fov: 26, w: 4.6, wp: 4.6, z: 3.3, top: 3.02, tz: 2.9 },
  job: { pitch: 17, fov: 20, w: 6.4, wp: 4.0, z: 3.4, top: 2.3, tz: 2 },
  studio: { pitch: 15, fov: 20, w: 5.5, wp: 3.9, z: 3.4, top: 3.0, tz: 0 },
  apps: { pitch: 17, fov: 20, w: 6.0, wp: 4.2, z: 3.3, top: 3.75, tz: 0 },
  talks: { pitch: 16, fov: 20, w: 6.4, wp: 4.0, z: 3.4, top: 2.55, tz: 2.6 },
  writing: { pitch: 33, fov: 22, w: 7.6, wp: 5.4, z: 2, top: 2.0, tz: -2.4 },
  end: { pitch: 37, steep: 54, fov: 26, w: 33, wp: 27.5, z: -RC, top: 2.6, tz: -RC - 10 },
};
const LIFT = 0.4, // it looks at this part of the height of what is there
  TALL = 0.9; // narrower than this for its height, and it is a tall screen
const v = new T.Vector3();

export class Views {
  constructor(names) {
    this.names = names;
    this.cam = new T.PerspectiveCamera(26, 1, 0.5, 400);
    this.shots = [];
    this.now = {};
  }
  // edges: where the table's edge is to be on the screen at each stop, as a part of its height
  fit(w, h, edges) {
    this.w = w;
    this.h = h;
    const tall = w / h < TALL;
    this.shots = this.names.map((name, i) => {
      const s = SHOTS[name],
        o = { ...s, y: s.top * LIFT, e: edges[i], pitch: (tall && s.steep) || s.pitch },
        roof = tall ? 0.07 : name === 'end' ? 0.08 : 0.035,
        near = (tall ? s.wp : s.w) / 2 / ((Math.tan((s.fov * Math.PI) / 360) * w) / h);
      const fits = (d) => {
        this.stand({ ...o, d });
        return 0.5 - v.set(0, s.top, RC + s.tz).project(this.cam).y / 2 > roof;
      };
      if (fits(near)) return { ...o, d: near };
      let [lo, hi] = [near, 90];
      for (let n = 0; n < 23; n++) {
        const d = (lo + hi) / 2;
        if (fits(d)) hi = d;
        else lo = d;
      }
      return { ...o, d: hi };
    });
  }
  stand(s) {
    const { cam } = this,
      b = (s.pitch * Math.PI) / 180;
    cam.fov = s.fov;
    cam.aspect = this.w / this.h;
    cam.position.set(s.x || 0, s.y + s.d * Math.sin(b), RC + s.z + s.d * Math.cos(b));
    cam.lookAt(s.lx || 0, s.y, RC + s.z);
    cam.updateMatrixWorld();
    cam.updateProjectionMatrix();
    cam.projectionMatrix.elements[9] -= 1 - 2 * s.e - v.set(0, 0, RT).project(cam).y;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  }
  // between one stop and the next it draws back a little. lean: how far the visitor leans to the side and up. Gives back how far off it is
  go(u, lean) {
    const i = Math.max(0, Math.min(this.shots.length - 2, Math.floor(u))),
      k = u - i,
      a = this.shots[i],
      b = this.shots[i + 1],
      e = k * k * (3 - 2 * k),
      s = this.now;
    for (const n of ['pitch', 'fov', 'z', 'y', 'e']) s[n] = mix(a[n], b[n], e);
    s.d = Math.exp(mix(Math.log(a.d), Math.log(b.d), e)) * (1 + 0.16 * Math.sin(k * Math.PI));
    s.x = lean.x * s.d * 0.035;
    s.y -= lean.y * s.d * 0.012;
    s.lx = s.x * 0.1;
    this.stand(s);
    return s.d;
  }
  // from the world to the page, in pixels below `top`
  px(p, top = 0) {
    p.project(this.cam);
    return { x: (p.x * 0.5 + 0.5) * this.w, y: (0.5 - p.y * 0.5) * this.h + top };
  }
}
