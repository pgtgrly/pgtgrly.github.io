/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap rings the nearest globe. While the snow settles, the matching title glows.
import { apps } from '../apps.js';
import { V } from '../kit/geo.js';
import { noise } from './page.js';

export class Touch {
  constructor(w) {
    this.w = w;
    this.at = -1;
    this.until = 0;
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
    this.tapped = it;
    this.until = w.t + 2;
    if (it.kind === 'last') {
      w.snow.fall();
      noise('shake');
      if (u > 4.4) w.way.start();
    } else if (it.kind === 'app') it.i === apps.at ? this.app() : apps.go(it.i);
    else if (it.kind === 'wall') {
      noise('ting', Math.round(w.all.spots[it.i].c.x * 0.6 + 40));
      w.hand.take(w.all.spots[it.i].tile);
    } else if (it.kind === 'store') this.fromStore(it.i);
    else this.jolt(w[it.kind].globes[it.i]);
  }
  // the front globe on the turntable: the bomb in it goes off, if it is the one with the bomb
  app() {
    const { table } = this.w;
    if (table.fuse) table.light();
    else if (table.front) {
      this.jolt(table.front.g);
      if (this.w.still) table.rock();
    }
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
    if (!g) return;
    noise('trot');
    w.crew.send(g, () => {
      noise('nose');
      w.store.ring(g.i);
      const offer = () => {
        if (Math.abs(w.u - 2) > 0.4 || w.hand.open) return;
        w.hand.take(g.tile, { c: V(g.x, g.y, g.z), r: g.r });
        if (w.still) w.run(2);
      };
      setTimeout(offer, w.still ? 0 : 1100);
    });
  }
  press(e) {
    const what = e.target.closest?.('[data-do]')?.dataset.do;
    const { w } = this;
    const keys = e.detail === 0; // from the keyboard, so the focus goes along
    if (what === 'bang') {
      if (this.appFrame) return;
      this.appFrame = requestAnimationFrame(() => {
        this.appFrame = 0;
        this.app();
        if (w.still) w.run(0);
      });
      return;
    } else if (what === 'other') w.hand.other(keys);
    else if (what === 'back') w.hand.back();
    else if (what === 'find') this.send();
    else if (what === 'in') w.way.start();
    if (what && w.still) w.run(30);
  }
  tick() {
    const { w } = this;
    const it = w.t < this.until ? this.tapped : null;
    this.at = it?.kind === 'wall' ? it.i : -1;
    for (const kind of ['talks', 'posts']) {
      const row = w[kind],
        i = it?.kind === kind ? it.i : -1;
      if (row.warm === i) continue;
      row.warm = i;
      row.links.forEach((a, k) => a.classList.toggle('warm', k === i));
    }
  }
}
