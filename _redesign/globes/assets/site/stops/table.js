/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's turntable: a brass plate with one globe for each app. Turning it brings the next one to the front.
import * as T from '../kit/three.min.js';
import { mix, smooth } from '../kit/shape.js';
import { Globe } from '../glass/globe.js';
import { Tiny } from '../tiny/parts.js';
import { forApp } from '../tiny/scenes.js';
import { apps } from '../apps.js';
import { list, spelling } from '../words.js';
import { loops } from '../marks.js';
import { solid, stand } from '../room/props.js';
import { noise } from '../room/page.js';
import { BENCH, TABLE } from '../room/plan.js';

const TAU = Math.PI * 2;

export class Table {
  constructor(w, M) {
    this.w = w;
    this.n = Math.max(1, list.length);
    this.r = this.n > 1 ? 1.3 : 1.7;
    this.ring = this.n > 1 ? Math.max(1.75, (this.r * 1.09) / Math.sin(Math.PI / this.n)) : 0;
    this.turn = 0; // how far round, in globes
    this.group = new T.Group();
    this.group.position.set(TABLE.x, BENCH.y, TABLE.z);
    this.foot = new T.Group();
    this.group.add(this.foot);
    const m = new Tiny(4);
    const wide = this.ring + this.r * 1.12;
    m.lathe(
      [
        [0, 0],
        [wide * 0.5, 0],
        [wide * 0.55, 0.12],
        [wide * 0.98, 0.14],
        [wide, 0.2],
        [wide, 0.27],
        [wide * 0.98, 0.3],
        [0, 0.3],
      ],
      0,
      0,
      0,
      '#c08f3a',
      { metal: 1, rough: 0.27, sides: 90 },
    );
    for (const q of [0.94, 0.62, 0.3])
      m.ring(wide * q, 0.02, 0, 0.305, 0, '#6d4c1c', { metal: 1, rough: 0.5 });
    this.top = 0.3;
    this.at = Array.from({ length: this.n }, (_, i) => (i / this.n) * TAU);
    for (const a of this.at)
      stand(m, Math.sin(a) * this.ring, this.top, Math.cos(a) * this.ring, this.r * 0.86, '#3f2417');
    this.foot.add(solid(m, M.small));
    w.scene.add(this.group);
    this.globes = [];
    this.bang = -1;
    apps.on(({ d }) => {
      this.goal = (this.goal ?? 0) + (d < 0 ? -1 : 1) * this.steps(d);
      this.quiet();
      return new Promise((go) => setTimeout(go, w.still ? 0 : 420));
    });
    this.goal = 0;
  }
  // the plate turns the way the arrow points, by as many places as it takes
  steps(d) {
    const was = ((Math.round(this.goal) % this.n) + this.n) % this.n;
    const by = d < 0 ? was - apps.at : apps.at - was;
    return ((by % this.n) + this.n) % this.n;
  }
  *fill() {
    for (const [i, app] of list.entries()) {
      const words = spelling(app);
      const look = (burst) => forApp(app, i, words, words.before ? [] : loops(app, 4), burst);
      const g = new Globe(look(false), { seed: 20 + i });
      this.globes[i] = { g, look, app };
      this.w.scene.add(g.group);
      yield;
    }
  }
  get front() {
    return this.globes[((Math.round(this.goal) % this.n) + this.n) % this.n];
  }
  // light the fuse: white everywhere, and when it settles there are more letters
  light() {
    const f = this.globes[0];
    if (!f || this.bang >= 0) return;
    this.bang = 0;
    this.burst = !this.burst;
    f.g.shake(1.5);
    noise('fuse');
  }
  quiet() {
    this.bang = -1;
  }
  tick(dt, u, cam) {
    this.turn += (this.goal - this.turn) * (this.w.still ? 1 : 1 - Math.exp(-dt * 3.2));
    this.foot.rotation.y = (-this.turn / this.n) * TAU;
    if (this.bang >= 0) {
      const f = this.globes[0];
      const was = this.bang;
      this.bang += dt;
      f.g.lit = 2.6 * smooth(0.2, 1, this.bang) * smooth(3.4, 1.3, this.bang);
      if (was < 1.1 && this.bang >= 1.1) {
        this.swap(f);
        noise('bang');
      }
      if (this.bang > 3.6) this.quiet();
    }
    this.globes.forEach(({ g }, i) => {
      const a = this.at[i] + this.foot.rotation.y;
      const near = Math.cos(a) * 0.5 + 0.5;
      g.stand(
        TABLE.x + Math.sin(a) * this.ring,
        BENCH.y + this.top + this.r * 0.86 * 0.42 + this.r * 0.9,
        TABLE.z + Math.cos(a) * this.ring,
        this.r,
      );
      g.turn = mix(0.5, 0, near) + Math.sin(this.w.t * 0.3 + i) * 0.12 + this.foot.rotation.y;
      g.tick(dt, cam, this.w.look.r);
    });
  }
  swap(f) {
    const { twist } = f.g.mini;
    const { lit } = f.g;
    this.w.scene.remove(f.g.group);
    f.g.free();
    f.g = new Globe(f.look(this.burst), { seed: 20 });
    f.g.mini.twist = [...twist];
    f.g.lit = lit;
    this.w.scene.add(f.g.group);
  }
}
