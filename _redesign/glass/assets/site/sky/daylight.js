/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light of this moment, worked out from the hour, the weather, and what glass is left in the window.
import { V } from '../kit/geo.js';
import { clamp, mix } from '../kit/shape.js';
import { root } from '../page.js';
import { w } from '../world.js';
import { hour } from './hours.js';

const DEG = Math.PI / 180;
const MANY = 0.62, // how much the window lights the walls,
  POOL = 0.13, // the patch of colour on the floor lights the room,
  FILL = 0.005, // and everything else does
  DUST = 0.125;

/* the window is weighed in six parts, so a red corner throws red light on the wall beside it */
export class Daylight {
  constructor(sheet) {
    const { pl, light } = w;
    this.sheet = sheet;
    this.parts = [0, 1, 2].flatMap((i) =>
      [0, 1].map((j) => [((i - 1) * pl.W) / 3, pl.sill + pl.H * (j ? 0.68 : 0.24)]),
    );
    this.parts.forEach(([x, y], i) => light.u.uAmbP.value[i].set(x, y, -0.4));
    this.weigh();
  }
  weigh() {
    const { pl } = w;
    this.sums = this.parts.map(() => [0, 0, 0]);
    this.all = [0, 0, 0];
    for (const p of this.sheet.car.panes) {
      if (!p || p.gone) continue;
      const third = p.x > pl.W / 6 ? 2 : p.x < -pl.W / 6 ? 0 : 1,
        part = this.sums[third * 2 + (p.y > pl.H * 0.46 ? 1 : 0)];
      for (let k = 0; k < 3; k++) {
        const v = mix(1.25, p.rgb[k], p.in) * p.area;
        part[k] += v;
        this.all[k] += v;
      }
    }
  }
  set() {
    if (this.sheet.stale) this.weigh();
    const { pl, light, look } = w,
      u = light.u,
      now = hour(w.hour),
      clear = 1 - 0.86 * w.cloud,
      grey = (c) => {
        const l = (c[0] + c[1] + c[2]) / 3;
        return c.map((v, i) => mix(v, l * [0.92, 0.98, 1.08][i] * 0.62, w.cloud * 0.85));
      },
      [az, el] = [w.az * DEG, w.el * DEG],
      S = u.uS.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    w.night = now.dark;
    w.lamp = now.lamp;
    u.uSC.value.set(...now.sun).multiplyScalar(clear);
    u.uZen.value.set(...grey(now.over));
    u.uHor.value.set(...grey(now.low));
    u.uDisc.value.set(...now.disc).multiplyScalar(1 - w.cloud);
    u.uLand.value.set(...grey(now.land));
    if (w.pack > 0.05) u.uLand.value.lerp(u.uHor.value.clone().multiplyScalar(0.75), clamp(w.pack * 1.5));
    u.uStar.value = now.dark * (1 - w.cloud);
    u.uWx.value.set(w.rain, w.snow, w.cloud, 0);
    u.uT.value = w.t;
    u.uFlash.value = w.flash;
    u.uWinL.value
      .copy(u.uHor.value)
      .multiplyScalar(0.75)
      .addScaledVector(u.uZen.value, 0.3)
      .addScalar(w.flash * 0.8);
    u.uS2.value.set(-Math.sign(w.az || 1) * 0.52, 0.56, -0.66).normalize(); // lightning comes from the other side
    u.uSC2.value.set(3.6, 4.2, 5.6).multiplyScalar(w.flash);
    const { uWinL, uSC } = u;
    this.sums.forEach((s, i) =>
      u.uAmb.value[i]
        .set(...s)
        .multiply(uWinL.value)
        .multiplyScalar(MANY),
    );
    const far = ((pl.sill + pl.H * 0.5) / Math.max(S.y, 0.2)) * -S.z;
    u.uPool.value.set(((-S.x * far) / Math.max(-S.z, 0.1)) * 0.9, 0.05, clamp(far, 1.5, 9));
    u.uPoolC.value
      .set(...this.all)
      .multiply(uSC.value)
      .multiplyScalar(POOL * S.y);
    u.uFill.value
      .set(...this.all)
      .multiply(uWinL.value)
      .add(V(0.3, 0.3, 0.4))
      .multiplyScalar(FILL);
    u.uDust.value = DUST * (1 + w.flash) * (1 - 0.35 * w.rain) * mix(1, 0.16, w.read);
    this.#candles(u);
    root.classList.toggle('dusk', w.night > 0.45);
    look.lens.exposure = mix(1.02, 1.75, w.night) * (w.near ? mix(1, 0.92, w.read) : 1);
  }
  // four lights at most: the two tall candles, the rack, and one you carry when you read after dark
  #candles(u) {
    const { flames, lit } = w.hall,
      { x, y, z } = w.cam.position,
      on = [
        [flames[0], lit[0]],
        [flames[1], lit[1]],
        [[flames[Math.floor(flames.length / 2)][0], 1.25, 2.1], flames.length > 2 ? lit[3] || lit[4] : 0],
        [[x + 0.5, y - 0.7, z - 1.6], w.near && w.fly > 0.5 ? w.night : 0],
      ];
    u.uCanC.value
      .set(1.5, 0.72, 0.22)
      .multiplyScalar(1 + 0.06 * Math.sin(w.t * 9) + 0.05 * Math.sin(w.t * 23));
    on.forEach(([at, k], i) => u.uCan.value[i].set(...(k > 0.02 ? at : [0, -60, 0]).slice(0, 3)));
  }
}
