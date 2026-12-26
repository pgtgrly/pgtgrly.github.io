/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the visitor does with a pointer or a finger, turned into breath, prints and taps.
import * as T from './kit/three.min.js';
import { PRINTS } from './wax/matter.js';

const STILL = 9; // pixels: a finger that moved less than this has tapped
const QUICK = 420; // milliseconds

export class Hands {
  constructor(view, world) {
    Object.assign(this, { world, ray: new T.Raycaster(), n: 0, down: null });
    const at = (e) => [(e.clientX / world().w) * 2 - 1, 1 - (e.clientY / world().h) * 2];
    view.addEventListener('pointermove', (e) => {
      const w = world();
      if (!w) return;
      const [x, y] = at(e);
      w.breath.move(x, y, e.timeStamp);
      if (e.pointerType === 'mouse') w.eye.want = [x, y];
      w.places[w.here.i].point?.(...this.on(x, y));
    });
    view.addEventListener('pointerleave', () => {
      const w = world();
      w?.breath.leave();
      if (w) w.eye.want = [0, 0];
    });
    view.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a, button')) return;
      this.down = [e.clientX, e.clientY, e.timeStamp];
      if (world()) {
        world().breath.move(...at(e), e.timeStamp);
        world().breath.press(true);
      }
    });
    const up = (e) => {
      const { down } = this;
      this.down = null;
      world()?.breath.press(false);
      if (e.pointerType !== 'mouse') world()?.breath.leave();
      if (!down || e.type !== 'pointerup' || e.target.closest?.('a, button')) return;
      if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) < STILL && e.timeStamp - down[2] < QUICK)
        this.tap(...at(e));
    };
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
  }
  // a place on the picture, on the plane that the eye rests on
  on(x, y) {
    const { eye, aspect } = this.world();
    return [eye.at.x + (x * eye.high * aspect) / 2, eye.at.y + (y * eye.high) / 2];
  }
  tap(x, y) {
    const w = this.world();
    if (!w) return;
    const place = w.places[w.here.t > 0.6 ? Math.min(w.here.i + 1, w.places.length - 1) : w.here.i];
    const f = w.breath.find(x, y);
    if (place.tap?.(...this.on(x, y), 0, f)) return;
    if (f) {
      if (f.put) w.breath.catch(f);
      else w.breath.blow(f);
      return;
    }
    this.print(x, y);
  }
  // a fingerprint where the wax was touched
  print(x, y) {
    const w = this.world();
    this.ray.setFromCamera(new T.Vector2(x, y), w.cam);
    const soft = [];
    w.scene.traverseVisible((o) => {
      if (o.isMesh && o.material.own?.uPrint) soft.push(o);
    });
    const hit = this.ray.intersectObjects(soft, false)[0];
    if (!hit) return;
    const { x: a, y: b, z: c } = hit.point;
    hit.object.material.own.uPrint.value[this.n++ % PRINTS].set(a, b, c, 1);
    w.sound('print', w.side(a));
  }
}
