/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One globe close by: a small world in water, the glass round it, its shadow and its stand.
import * as T from '../kit/three.min.js';
import { Tiny } from '../tiny/parts.js';
import { Mini } from './mini.js';
import { Ball } from './ball.js';
import { Shadow } from './shadow.js';

const eye = new T.Vector3();

export class Globe {
  // plan: a miniature, as in tiny/: { draw(m), weather, back }
  constructor(plan, { seed = 1, size = 512 } = {}) {
    const tiny = new Tiny(seed);
    plan.draw(tiny);
    this.mini = new Mini(tiny, plan.weather, seed);
    this.ball = new Ball({ back: plan.back?.[0], strength: plan.back?.[1] ?? 0 });
    this.shadow = new Shadow(size);
    this.group = new T.Group();
    this.group.add(this.ball.group, this.mini.group);
    this.c = new T.Vector3();
    this.r = 1;
    this.turn = 0;
    this.spin = 0;
    this.stale = true;
    this.mini.tick(60);
  }
  stand(x, y, z, r) {
    if (!this.stale && this.r === r && this.c.x === x && this.c.y === y && this.c.z === z) return this;
    this.c.set(x, y, z);
    this.r = r;
    this.ball.stand(this.c, r);
    this.stale = true;
    return this;
  }
  shake(force = 1) {
    this.mini.shake(force);
  }
  set lit(k) {
    this.mini.u.uLit.value = k;
  }
  get lit() {
    return this.mini.u.uLit.value;
  }
  // call before the picture is drawn, and only while it is in it
  tick(dt, cam, renderer) {
    this.turn += this.spin * dt;
    this.mini.group.rotation.y = this.turn;
    this.mini.tick(dt, this.spin * 0.5);
    this.mini.stand(this.c, this.r, cam.getWorldPosition(eye));
    if (!this.stale && Math.abs(this.turn - this.cast) < 0.01) return;
    this.cast = this.turn;
    this.stale = false;
    this.shadow.cast(renderer, this.mini);
  }
  free() {
    this.mini.solid.geometry.dispose();
    this.mini.solid.material.dispose();
    this.mini.flakes?.geometry.dispose();
    this.mini.flakes?.material.dispose();
    this.ball.far.material.dispose();
    this.ball.near.material.dispose();
    this.shadow.target.dispose();
  }
}
