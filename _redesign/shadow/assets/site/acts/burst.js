/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What comes out of the bang: smoke, and each time something else that nobody expected.
import { smooth as ease, TAU } from '../kit/shape.js';
import { bird } from '../cast/beasts.js';
import { single, thing } from '../cast/things.js';
import { near, rnd, spark } from './common.js';

const KINDS = ['parrots', 'umbrellas', 'fish', 'marigolds', 'children'],
  SIZE = { parrots: 0.8, umbrellas: 0.95, fish: 0.95, marigolds: 0.8, children: 1.3 },
  LASTS = 6.5; // seconds until the last of them has gone

const many = (n, make) => Array.from({ length: n }, (_, i) => make(i));
const child = () => {
  const p = single('tiny', undefined, { d: 0.2 });
  return p.add('l', thing('peg'), 'a', [-10, 24], { k: 22 }).add('r', thing('peg'), 'a', [10, 24], { k: 22 });
};
const flap = (p, t) => {
  const f = Math.sin(t * 15 + p.i) * 0.9;
  p.set('w', f + 0.2, 60).set('v', -f * 0.7 + 0.6, 60);
};
const fly = (p, dt) => {
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.turnTo = p.vx > 0 ? 0 : Math.PI;
};
// how each kind goes about it. a: how long it has been out
const WAYS = {
  parrots(p, dt, a, w) {
    p.vx += Math.cos(p.i * 2.4 + a) * dt * 2;
    p.y += Math.sin(a * 4 + p.i) * dt;
    fly(p, dt);
    flap(p, w.t);
  },
  umbrellas(p, dt, a) {
    p.vy = near(p.vy, -0.62, 2, dt);
    p.vx = near(p.vx, Math.sin(a * 1.3 + p.i) * 0.9, 1.5, dt);
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.a = -p.vx * 0.3;
  },
  fish(p, dt, a, w) {
    p.vx = near(p.vx, (p.i % 2 ? 1 : -1) * 1.7, 1, dt);
    p.vy = near(p.vy, Math.sin(a * 2 + p.i * 1.7) * 0.7, 2, dt);
    fly(p, dt);
    p.a = Math.sin(w.t * 9 + p.i) * 0.12;
  },
  marigolds(p, dt) {
    p.vy = (p.vy - 3.1 * dt) * (1 - dt * 0.9);
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.a += p.va * dt;
  },
  children(p, dt, a, w) {
    p.vy -= 9 * dt;
    fly(p, dt);
    const ground = w.floor + 0.32 * p.scale;
    if (p.y > ground) return;
    p.vy = 0;
    p.vx = near(p.vx, (p.i % 2 ? 1 : -1) * 0.9, 4, dt);
    p.y = ground + Math.abs(Math.sin(a * 11 + p.i)) * 0.07;
    p.set('l', Math.sin(a * 11) * 0.6, 30).set('r', -Math.sin(a * 11) * 0.6, 30);
  },
};

export class Burst {
  constructor() {
    this.turn = 0;
    this.puffs = many(7, (i) => single('puff', undefined, { d: 0.5 + i * 0.22 }));
    const of = (kind, n, make) => many(n, (i) => Object.assign(make(i), { kind }));
    this.out = [
      ...of('parrots', 9, bird),
      ...of('umbrellas', 7, (i) => single('brolly', i % 3)),
      ...of('fish', 10, (i) => single('fish', i % 3)),
      ...of('marigolds', 26, (i) => single('bloom', i % 4)),
      ...of('children', 6, child),
    ];
    this.out.forEach((p, i) => Object.assign(p, { i, show: false, grab: p.kind !== 'marigolds' }));
    for (const p of this.puffs) Object.assign(p, { show: false, grab: false });
  }
  lay(k) {
    this.k = k;
    for (const p of this.out) p.scale = k * SIZE[p.kind];
  }
  /** All of it, from one place. */
  go(w, { x, y }) {
    spark(w, x, y, 240, 8, { life: 0.9, size: 0.12, g: 6, drag: 1.2 });
    for (const p of this.puffs)
      Object.assign(p, {
        show: true,
        age: 0,
        x: x + (rnd() - 0.5) * 2,
        y: y + (rnd() - 0.5) * 2,
        vx: (rnd() - 0.5) * 5,
        vy: (rnd() - 0.3) * 3,
        va: (rnd() - 0.5) * 1.4,
        s0: this.k * (1 + rnd()),
        fade: 1,
      });
    const kind = KINDS[this.turn++ % KINDS.length];
    for (const p of this.out) {
      if (p.kind !== kind) continue;
      const a = rnd() * TAU,
        v = 1.5 + rnd() * 3;
      Object.assign(p, {
        show: true,
        age: 0,
        x: x + Math.cos(a) * 0.8,
        y: y + Math.sin(a) * 0.8,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v * 0.6 + (kind === 'marigolds' ? 4 : 1.6),
        va: (rnd() - 0.5) * 5,
        fade: 0,
        px: undefined,
      });
    }
  }
  step(w, dt) {
    for (const p of this.puffs) {
      if (!p.show) continue;
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 1 - dt * 1.4;
      p.vy *= 1 - dt * 1.1;
      p.scale = p.s0 * (0.4 + ease(0, 0.9, p.age) * 1.1);
      p.fade = 1 - ease(0.7, 2.2, p.age);
      p.lift = p.age * 0.9;
      p.a += p.va * dt;
      if (p.age > 2.2) p.show = false;
    }
    for (const p of this.out) {
      if (!p.show || p.held) continue;
      p.age += dt;
      WAYS[p.kind](p, dt, p.age, w);
      p.fade = Math.min(1, p.age * 3) * (1 - ease(LASTS - 1.3, LASTS - 0.1, p.age));
      if (p.age > LASTS) p.show = false;
    }
  }
}
