/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words of the page lie on things in the picture: each is a real element, laid into the scene with the camera's own perspective.
import * as T from './kit/three.min.js';
import { smooth } from './page.js';

const COME = [0.56, 0.84]; // the share of the way at which the words of the next place come up
const GO = [0.1, 0.32]; // and at which these go

const [m, v] = [new T.Matrix4(), new T.Vector4()];

export class Pins {
  constructor(world) {
    this.world = world;
  }
  // how much of a place's words can be seen: here is where one is
  there(k, { i, t }) {
    if (k === i) return 1 - smooth(...GO, t);
    if (k === i + 1) return smooth(...COME, t);
    return 0;
  }
  draw(here) {
    const { cam, places, w, port: h } = this.world;
    m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    places.forEach((place, k) => {
      const there = this.there(k, here);
      if (place.el) place.el.classList.toggle('here', there > 0.4);
      for (const p of place.pins) {
        const show = there * p.show;
        if (show < 0.01) {
          if (p.shown !== 0) p.el.style.opacity = '0';
          p.shown = 0;
          continue;
        }
        p.shown = show;
        const px = 1 / p.ppu;
        const [c, s] = [Math.cos(p.turn) * px, Math.sin(p.turn) * px];
        const d = p.long; // words that lie flat are seen at a slant: this much longer, they look as they should
        // flat on the table, or upright on the front of a step
        const right = p.flat ? [c, 0, -s] : [c, s, 0];
        const down = p.flat ? [s * d, 0, c * d] : [s, -c, 0];
        const put = (x, y, z, one) => {
          v.set(x, y, z, one).applyMatrix4(m);
          return [((v.x + v.w) * w) / 2, ((v.w - v.y) * h) / 2, v.w];
        };
        const a = put(...right, 0);
        const b = put(...down, 0);
        const slide = p.shift && here.i === k ? p.shift * smooth(0.06, 0.94, here.f) : 0;
        const o = put(
          place.o.x + p.o[0],
          place.o.y + p.o[1] + (p.flat ? 0 : slide),
          place.o.z + p.o[2] - (p.flat ? slide : 0),
          1,
        );
        const k3 = 1 / o[2];
        const n = (x) => (x * k3).toFixed(6);
        p.el.style.transform = `matrix3d(${n(a[0])},${n(a[1])},0,${n(a[2])},${n(b[0])},${n(b[1])},0,${n(b[2])},0,0,1,0,${n(o[0])},${n(o[1])},0,1)`;
        p.el.style.opacity = show > 0.99 ? '1' : show.toFixed(3);
      }
    });
  }
}
