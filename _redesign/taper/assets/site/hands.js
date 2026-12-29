/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap can light or put out a flame, leave a print or send light through the comb.
import * as T from './kit/three.min.js';
import { PRINTS } from './wax/matter.js';

export class Hands {
  constructor(view, world) {
    Object.assign(this, { world, ray: new T.Raycaster(), n: 0 });
    view.addEventListener('click', (e) => {
      const w = world();
      if (!w?.ready || e.target.closest('a, button')) return;
      w.shown = null;
      const r = view.getBoundingClientRect();
      this.tap(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    });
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
