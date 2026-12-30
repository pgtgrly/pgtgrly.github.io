/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Late summer evening: small lights over the sand, and one that is bright enough to show the grooves. Fetch has seen it.
import * as T from '../kit/three.min.js';
import { mix } from '../kit/shape.js';
import { ball } from '../kit/geo.js';
import { motes } from '../kit/nature.js';

const WARM = '#ffc45e';

export class Fireflies {
  constructor(w) {
    this.w = w;
    this.many = motes(w, {
      n: w.phone ? 40 : 80,
      box: [w.size[0], 2.6, w.size[1]],
      size: [0.05, 0.13],
      fall: [0, 0.02, 0],
      drift: 0.8,
      color: [1, 0.72, 0.26],
      alpha: 1,
      follow: false,
      twinkle: 0.75,
      soft: 0.95,
    });
    this.light = new T.PointLight(WARM, 0, 9, 1.5);
    this.one = new T.Mesh(ball(0.05, 10, 8), new T.MeshBasicMaterial({ color: '#fff0b8' }));
    this.on = 0;
    this.caught = false; // in somebody's mouth, or not
    this.home = [0, 0]; // round here it flies
    this.x = this.z = 0;
    this.y = 1.2;
    w.scene.add(this.many, this.light, this.one);
  }
  step(dt) {
    const { w, many, light, one, home } = this,
      t = w.t,
      dusk = w.dusk;
    // The lamp stays in the scene, dark by day: with one lamp more or less every material needs another program
    many.visible = dusk > 0.01;
    one.visible = many.visible && !this.caught;
    this.on += (dusk - this.on) * Math.min(1, dt * 2);
    light.intensity = many.visible ? this.on * (19 + 3 * Math.sin(t * 1.7)) : 0;
    if (!many.visible) return;
    many.userData.u.uMid.value.set(0, 1.3, w.zc);
    many.userData.u.uA.value = dusk;
    if (!this.caught) {
      const k = Math.min(1, dt * 1.6);
      this.x = mix(this.x, home[0] + Math.sin(t * 0.7) * 1.3 + Math.sin(t * 1.9) * 0.35, k);
      this.z = mix(this.z, home[1] + Math.cos(t * 0.9) * 0.7 + Math.sin(t * 2.3) * 0.2, k);
      this.y = mix(this.y, 1.1 + Math.sin(t * 1.3) * 0.25, k);
    }
    one.position.set(this.x, this.y, this.z);
    light.position.set(this.x, this.y + 0.25, this.z);
  }
}
