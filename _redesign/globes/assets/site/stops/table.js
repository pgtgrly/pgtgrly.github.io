/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's turntable: a brass plate with one globe for each app. Turning it brings the next one to the front.
import * as T from '../kit/three.min.js';
import { mix, smooth } from '../kit/shape.js';
import { Globe } from '../glass/globe.js';
import { Mini } from '../glass/mini.js';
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
    // A longer row of glass still fits the bench with room to turn.
    const spread = this.n > 1 ? 1.09 / Math.sin(Math.PI / this.n) : 0;
    this.r = this.n > 1 ? Math.min(1.3, 3.52 / (1 + spread)) : 1.7;
    this.ring = this.n > 1 ? Math.max(1.75, this.r * spread) : 0;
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
    this.goal = this.turn = apps.at;
    const button = (this.button = document.querySelector('[data-do="bang"]'));
    const set = () => {
      this.tilt = 0;
      this.fuse = !!spelling(apps.app).before;
      if (button) button.textContent = this.fuse ? 'Light the fuse' : 'Shake the glass';
    };
    set();
    apps.onFrame(({ app, d }) => {
      set();
      this.goal += (d < 0 ? -1 : 1) * this.steps(d);
      // Keep at most one turn to go even if someone taps ahead.
      if (Math.abs(this.goal - this.turn) > this.n) this.turn += Math.sign(this.goal - this.turn) * this.n;
      this.quiet();
      // Each glass keeps its own pair of carvings. Turn the word
      // around only at the front, and pack it away when it leaves.
      for (const f of this.globes) {
        if (f?.winter) this.show(f.g, f.app === app ? f.first : f.winter);
      }
      const g = this.front?.g;
      if (!g) return;
      g.shake(app.motion === 'orbit' ? 1.12 : 0.88);
      if (w.still) {
        g.mini.twist[0] = 0.72;
        w.run(0);
      }
    });
  }
  // the plate turns the way the arrow points, by as many places as it takes
  steps(d) {
    const was = ((Math.round(this.goal) % this.n) + this.n) % this.n;
    const by = d < 0 ? was - apps.at : apps.at - was;
    return ((by % this.n) + this.n) % this.n;
  }
  *fill() {
    for (const [i, app] of (list.length ? list : [null]).entries()) {
      const words = spelling(app);
      const look = (burst, winter) =>
        forApp(app, i, words, !app || words.before ? [] : loops(app, 2.3), burst, winter);
      const g = new Globe(look(false), { seed: 20 + i, size: this.w.spare ? 192 : this.w.phone ? 256 : 384 });
      const f = (this.globes[i] = { g, look, app, first: g.mini });
      this.w.scene.add(g.group);
      yield;
      if (words.before && this.n > 1) {
        f.winter = this.carve(look(false, true));
        if (i !== apps.at) this.show(g, f.winter);
        yield;
      }
    }
  }
  get front() {
    return this.globes[((Math.round(this.goal) % this.n) + this.n) % this.n];
  }
  // Two still poses show the depth of the carving. Stir the glitter
  // as well so each tap leaves a different pattern caught in the glass.
  rock() {
    this.tilt = this.tilt > 0 ? -0.58 : 0.58;
    const twist = this.front.g.mini.twist;
    twist[0] = this.tilt > 0 ? 0.46 : 1.4;
    twist[2] = (twist[2] + 1.91) % TAU;
  }
  // light the fuse: white everywhere, and when it settles there are more letters
  light() {
    const f = this.front;
    if (!this.fuse || !f || this.bang >= 0) return;
    this.struck = f;
    this.bang = 0;
    if (this.w.still) {
      this.swap(f);
      f.g.shake(1.3);
      f.g.mini.twist[0] = 0.75;
      this.quiet();
      noise('bang');
      return;
    }
    f.g.shake(1.5);
    noise('fuse');
  }
  quiet() {
    if (this.struck) this.struck.g.lit = 0;
    this.struck = null;
    this.bang = -1;
  }
  tick(dt, u, cam) {
    this.turn += (this.goal - this.turn) * (this.w.still ? 1 : 1 - Math.exp(-dt * 10.5));
    if (Math.abs(this.goal - this.turn) < 0.0005) {
      this.goal = ((this.goal % this.n) + this.n) % this.n;
      this.turn = this.goal;
    }
    this.foot.rotation.y = (-this.turn / this.n) * TAU;
    if (this.bang >= 0) {
      const f = this.struck;
      const was = this.bang;
      this.bang += dt;
      f.g.lit = 2.6 * smooth(0.2, 1, this.bang) * smooth(3.4, 1.3, this.bang);
      if (was < 1.1 && this.bang >= 1.1) {
        this.swap(f);
        noise('bang');
      }
      if (this.bang > 3.6) this.quiet();
    }
    this.globes.forEach(({ g, app }, i) => {
      const a = this.at[i] + this.foot.rotation.y;
      const near = Math.cos(a) * 0.5 + 0.5;
      g.stand(
        TABLE.x + Math.sin(a) * this.ring,
        BENCH.y + this.top + this.r * 0.86 * 0.42 + this.r * 0.9,
        TABLE.z + Math.cos(a) * this.ring,
        this.r,
      );
      // A cam in each plinth counter-turns its carving to face the viewer.
      // A brief swing on arrival lets the bevel catch the brass lamp.
      const idle = this.w.still ? 0 : Math.sin(this.w.t * 0.48 + i) * 0.095;
      const camber = app?.motion === 'orbit' ? 0.76 : app?.motion === 'attract' ? 0.5 : 0.32;
      const held = this.w.still && i === apps.at ? this.tilt : 0;
      const swing = held + camber * Math.sin(a) * near;
      g.turn = Math.atan2(cam.position.x - g.c.x, cam.position.z - g.c.z) + idle + swing + mix(0.8, 0, near);
      if (i !== 0 || !this.fuse) {
        const t = g.mini.twist[0];
        g.lit = held ? 1.2 : this.w.still || t > 2.5 ? 0 : 0.3 * Math.exp(-t * 2.6);
      }
      g.tick(dt, cam, this.w.look.r);
    });
  }
  // All three carvings share one glass, lamp and shadow map. The plates
  // are baked once so drawing the curtain takes no new geometry.
  carve(plan) {
    const tiny = new Tiny(20);
    plan.draw(tiny);
    return new Mini(tiny, plan.weather, 20);
  }
  swap(f) {
    f.second ??= this.carve(f.look(true));
    this.show(f.g, f.g.mini === f.first ? f.second : f.first);
    if (this.button) this.button.textContent = f.g.mini === f.first ? 'Light the fuse' : 'Wind it back';
  }
  show(g, next) {
    if (!next || next === g.mini) return;
    const mini = g.mini;
    const lit = g.lit;
    g.group.remove(mini.group);
    g.mini = next;
    g.group.add(g.mini.group);
    g.mini.twist = mini.twist;
    g.lit = lit;
    g.stale = true;
  }
}
