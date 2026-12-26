/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A picture laid out of fallen leaves. When it has to become another one, a gust takes them up and they come down again where they belong.
import { TAU, mix, rng, smooth } from '../kit/shape.js';
import { Many } from '../kit/geo.js';
import { thinStuff } from '../kit/nature.js';
import { dots } from '../marks.js';
import { maple } from '../things/trees.js';

const LONG = 1.15, // seconds one leaf is in the air
  ROUND = 0.75; // and the gust takes this long to go round

export class Leaves {
  constructor(w, n) {
    this.w = w;
    const r = rng(77);
    this.many = new Many(
      maple(),
      thinStuff(w.wind, {
        rough: 0.5,
        vary: 0.12,
        back: 0.7,
        cut: '{float q=fract(vK*7.3);diffuseColor.rgb=mix(vec3(.80,.10,.012),vec3(1.,.34,.02),q)*(.78+.4*vL.y);}',
        key: 'md',
      }),
      n,
    );
    this.mesh = this.many.mesh;
    this.mesh.frustumCulled = false;
    this.all = Array.from({ length: n }, () => ({
      x: 0, // where it is
      y: 0,
      z: 0,
      to: [0, 0], // where it belongs
      from: [0, 0, 0],
      t: LONG, // how long it has been on its way there
      high: 0.6 + r() * 1.1,
      rest: 0.05 + r() * 0.07,
      turn: r() * TAU,
      tilt: [(r() - 0.5) * 0.7, (r() - 0.5) * 0.7],
      size: mix(0.8, 1.2, r()),
      phase: r() * 9,
      late: r(),
    }));
  }
  // the middle of the picture, and how wide it is
  put(x, z, size) {
    Object.assign(this, { x, z, size });
    return this;
  }
  /* app: whose picture. gust: 0 lay it out as it is, 1 round once, starting from `a` */
  show(app, gust = 0, a = 0, wait = 0) {
    const { all, x, z, size } = this,
      list = dots(app, all.length);
    all.forEach((o, i) => {
      const p = list[i % list.length] ?? [0, 0];
      o.to = [x + p[0] * size, z - p[1] * size];
      if (!gust) return Object.assign(o, { x: o.to[0], y: 0, z: o.to[1], t: LONG });
      const round = ((((Math.atan2(o.z - z, o.x - x) - a) / TAU) % 1) + 1) % 1;
      o.from = [o.x, o.y, o.z];
      o.t = -wait - (round * 0.85 + o.late * 0.15) * ROUND;
    });
    this.moving = gust ? wait + ROUND + LONG : 0.01;
  }
  // blown away from a place, and back some seconds later
  blow(x, z, wait = 2.6) {
    const { w } = this;
    for (const o of this.all) {
      const a = Math.atan2(o.z - z, o.x - x) + (o.late - 0.5) * 0.9,
        far = 2.2 + o.late * 4.4;
      o.from = [o.x, o.y, o.z];
      o.away = [x + Math.cos(a) * far, z + Math.sin(a) * far * 0.8, w.t];
      o.t = -wait - o.late * 0.9;
    }
    this.moving = wait + 0.9 + LONG;
  }
  step(dt) {
    if (!(this.moving > 0)) return;
    this.moving -= dt;
    const { w, many, size } = this;
    many.clear();
    for (const o of this.all) {
      o.t += dt;
      if (o.away) this.fly(o);
      else if (o.t >= 0) {
        const k = smooth(0, 1, Math.min(1, o.t / LONG)),
          s = Math.sin(k * Math.PI);
        o.x = mix(o.from[0], o.to[0], k) + s * 0.5 * Math.sin(o.phase + k * 4);
        o.z = mix(o.from[2], o.to[1], k) + s * 0.4 * Math.cos(o.phase + k * 4);
        o.y = mix(o.from[1], 0, k) + s * o.high;
      }
      const air = Math.min(1, o.y * 3);
      many.put(
        o.x,
        o.rest + o.y + w.lift(o.x, o.z) * (1 - air),
        o.z,
        o.tilt[0] + air * Math.sin(o.phase + w.t * 7),
        o.turn + o.y * 2,
        o.tilt[1] + air * Math.cos(o.phase + w.t * 6),
        o.size * size * 0.077,
      );
    }
    many.done();
  }
  // up and out, down again, and there it lies until it is time to go back
  fly(o) {
    const t = this.w.t - o.away[2],
      k = 1 - Math.exp(-t * 2.4);
    o.x = mix(o.from[0], o.away[0], k);
    o.z = mix(o.from[2], o.away[1], k);
    o.y = Math.max(0, o.high * 1.8 * (1 - Math.exp(-t * 6)) - t * 0.95);
    if (o.t < 0) return;
    o.from = [o.x, o.y, o.z];
    o.away = null;
  }
}
