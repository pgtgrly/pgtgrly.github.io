/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The part that is not a watch part. Its fuse burns, everything flies apart, and when it is all together again something is different.
import * as T from './kit/three.min.js';
import { finish } from './finish.js';

const BURNS = 3.1, // seconds
  CATCHES = 0.3,
  AGAIN = 9, // seconds after a bang until there is a new star on the fuse
  MESS = 13; // how long the name stays misspelt

const v = new T.Vector3();

export class Fuse {
  constructor(w, r) {
    this.w = w;
    this.r = r;
    this.bomb = w.by('bomb');
    this.star = this.bomb.mesh.getObjectByName('star');
    this.cold = this.star.material;
    this.hot = [
      finish('hot', { color: [1, 0.4, 0.05], rough: 0.6, metal: 0, glow: [3, 0.9, 0.12] }),
      finish('hot2', { color: [1, 0.5, 0.1], rough: 0.6, metal: 0, glow: [3, 1.7, 0.5] }),
    ];
    // the ones that may be left over
    this.spare = w.parts
      .filter((p) => p.kind === 'screw' || p.backscrew)
      .sort(() => r() - 0.5)
      .slice(0, 7);
    this.name = w.parts.filter((p) => p.swap);
    this.burning = -1; // seconds, or -1
  }
  get since() {
    return this.w.bangs ? this.w.t - this.w.bang : 99;
  }
  fresh() {
    this.star.visible = true;
    this.star.material = this.cold;
  }
  light() {
    if (this.w.turntable.turned || this.burning >= 0) return;
    this.fresh();
    this.burning = 0;
  }
  out() {
    this.burning = -1;
    if (this.star.visible) this.star.material = this.cold;
  }
  step(dt) {
    const { w } = this;
    if (!w.turntable.turned && this.since > AGAIN && !this.star.visible && this.burning < 0 && !w.pick)
      this.fresh();
    if (this.burning >= 0) {
      this.burning += dt;
      if (this.burning > CATCHES) this.fizzle();
      if (this.burning > BURNS) this.bang();
    }
    if (this.mess && w.t - this.mess > MESS) this.tidy(w.t - this.mess - MESS);
  }
  // the star burns down, throwing sparks
  fizzle() {
    const { w, r } = this;
    v.copy(this.bomb.end).applyMatrix4(this.bomb.mesh.matrixWorld);
    w.sparks.fly(v, 6, (w.stage.dist || 20) * w.stage.half);
    this.star.material = this.hot[r() > 0.5 ? 0 : 1];
    w.say('spark', { gap: 0.07, pitch: 0.8 + this.burning * 0.2 });
  }
  bang() {
    const { w, spare, name } = this;
    this.burning = -1;
    this.star.visible = false;
    w.bang = w.t;
    w.bangs++;
    w.last = spare[(w.bangs - 1) % spare.length];
    w.last.left ??= spare.filter((p) => p.left != null).length;
    const what = (w.bangs - 1) % 3;
    w.backwards = what === 1; // the second time, the hands run backwards for a while
    if (what === 2) {
      // the third time, the name is put together wrongly
      const at = name.map((p) => p.slot.clone());
      name.forEach((p, i) => p.home.copy(at[(i * 7 + 3) % at.length]));
      this.mess = w.t;
    }
    w.say('bang');
    w.onBang();
  }
  // one letter after another goes home. q: seconds since they began
  tidy(q) {
    this.name.forEach((p, i) => p.home.lerp(p.slot, Math.min(1, Math.max(0, (q - i * 0.35) * 1.2)) * 0.3));
    if (q < 6) return;
    this.mess = 0;
    for (const p of this.name) p.home.copy(p.slot);
  }
}
