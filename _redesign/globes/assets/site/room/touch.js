/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a pointer or a finger is on, and what happens when it presses.
import { apps } from '../apps.js';
import { V } from '../kit/geo.js';
import { noise } from './page.js';

export class Touch {
  constructor(w) {
    this.w = w;
    this.at = -1; // which globe of the wall is under the pointer
    addEventListener('click', (e) => this.press(e));
  }
  // the things that can be touched from where you are, the nearest first
  find(ray, u) {
    const { w } = this;
    const all = [];
    const add = (c, r, what) =>
      ray.distanceSqToPoint(c) < r * r && all.push({ far: ray.origin.distanceTo(c), ...what });
    if (u > 2.6) add(w.last.c, w.last.u.uR.value, { kind: 'last' });
    if (u < 1.8) w.table.globes.forEach(({ g }, i) => add(g.c, g.r, { kind: 'app', i }));
    if (u > 2.4)
      for (const kind of ['talks', 'posts'])
        w[kind].globes.forEach((g, i) => g.group.visible && add(g.c, g.r, { kind, i }));
    if (u > 1.4 && u < 2.5) {
      const i = w.store.crowd.hit(ray);
      if (i >= 0) all.push({ far: 40, kind: 'store', i });
    } else {
      const i = w.all.crowd.hit(ray);
      if (i >= 0) all.push({ far: 60, kind: 'wall', i });
    }
    return all.sort((a, b) => a.far - b.far)[0];
  }
  tap(ray, u) {
    const { w } = this;
    if (w.way.on) return;
    if (w.hand.open) {
      const g = w.hand.it.globe;
      if (ray.distanceSqToPoint(g.c) < g.r * g.r) w.hand.shake(1.2);
      else w.hand.back();
      return;
    }
    const it = this.find(ray, u);
    if (!it) return;
    if (it.kind === 'last') w.way.start();
    else if (it.kind === 'app') it.i === apps.at ? this.app() : apps.go(it.i);
    else if (it.kind === 'wall') w.hand.take(w.all.spots[it.i].tile);
    else if (it.kind === 'store') this.fromStore(it.i);
    else this.jolt(w[it.kind].globes[it.i]);
  }
  // the front globe on the turntable: the bomb in it goes off, if it is the one with the bomb
  app() {
    const { table } = this.w;
    if (apps.at === 0) table.light();
    else this.jolt(table.front.g);
  }
  jolt(globe) {
    globe.shake(1.3);
    noise('shake');
  }
  fromStore(i) {
    const { w } = this;
    const g = w.store.globes[i];
    w.store.ring(i);
    w.hand.take(g.tile, { c: V(g.x, g.y, g.z), r: g.r });
  }
  // Fetch goes for one you haven't been to, close enough to be seen doing it
  send() {
    const { w } = this;
    if (w.crew.run) return;
    const near = w.store.globes
      .map((g, i) => ({ ...g, i }))
      .filter((g) => g.y < -5.2 && g.x < -36 && g.x > -45);
    const want = w.hand.fresh();
    const g = near.find((o) => want.includes(o.tile)) ?? near[Math.floor(Math.random() * near.length)];
    noise('trot');
    w.crew.send(g, () => {
      noise('nose');
      w.store.ring(g.i);
      setTimeout(() => w.hand.take(g.tile, { c: V(g.x, g.y, g.z), r: g.r }), w.still ? 0 : 1100);
    });
  }
  press(e) {
    const what = e.target.closest?.('[data-do]')?.dataset.do;
    const { w } = this;
    const keys = e.detail === 0; // from the keyboard, so the focus goes along
    if (what === 'bang') w.table.light();
    else if (what === 'other') w.hand.other(keys);
    else if (what === 'back') w.hand.back();
    else if (what === 'find') this.send();
    else if (what === 'in') w.way.start();
    if (what && w.still) w.run(30);
  }
  // how far a hand has moved over the last globe: a shake, and it snows in the room, and in the room in the globe
  shaken(dt) {
    const { mouse, last, snow } = this.w;
    const was = this.was ?? [mouse.x, mouse.y];
    this.was = [mouse.x, mouse.y];
    if (!mouse.held || dt <= 0 || !last.hit(this.w.ray())) return;
    if (Math.hypot(mouse.x - was[0], mouse.y - was[1]) / dt > 900) {
      if (!snow.air) noise('shake');
      snow.fall();
      this.w.shake = 0.12;
    }
  }
  tick(dt, u) {
    const { w } = this;
    const on = w.mouse.on && w.mouse.idle < 3 && !w.hand.open && !w.way.on;
    const it = on ? this.find(w.ray(), u) : null;
    const at = it?.kind === 'wall' ? it.i : -1;
    if (at >= 0 && at !== this.at) noise('ting', Math.round(w.all.spots[at].c.x * 0.6 + 40));
    this.at = at;
    for (const kind of ['talks', 'posts']) {
      const i = it?.kind === kind ? it.i : -1;
      const { links } = w[kind];
      if (i >= 0) w[kind].warm = i;
      else w[kind].warm = links.findIndex((a) => a.matches(':hover, :focus-visible'));
      links.forEach((a, k) => a.classList.toggle('warm', k === i));
    }
    if (u > 4) this.shaken(dt);
    const hand = it ? 'pointer' : '';
    if (hand !== this.cursor) document.body.style.cursor = this.cursor = hand;
  }
}
