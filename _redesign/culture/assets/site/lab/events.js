/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What happens on the bench: the studio's bomb and what grows back, the dishes for the posts, and the one that shines.

import { apps } from '../apps.js';
import { dots } from '../marks.js';
import { rng, smooth, TAU } from '../kit/shape.js';
import { V } from '../kit/geo.js';
import { Sparks } from '../kit/nature.js';
import { LAMP } from './skin.js';
import { TOP } from './bench.js';
import { word, strays } from './plant.js';
import { speller, before, after, tiles } from '../speller.js';

// A sample of pond life for the two observers if there is no app to grow.
const sample = {
  motion: 'pour',
  mark:
    'M45 6Q67 3 69 23Q88 16 94 37Q99 50 84 60Q93 79 74 88Q65 94 52 85Q37 101 21 86Q11 78 16 63Q-2 55 6 37Q12 21 29 24Q27 9 45 6Z' +
    'M36 48A14 14 0 1 0 64 48A14 14 0 1 0 36 48Z' +
    'M42 22A6 6 0 1 0 54 22A6 6 0 1 0 42 22Z' +
    'M17 43A5 5 0 1 0 27 43A5 5 0 1 0 17 43Z' +
    'M25 71A7 7 0 1 0 39 71A7 7 0 1 0 25 71Z' +
    'M62 70A6 6 0 1 0 74 70A6 6 0 1 0 62 70Z' +
    'M69 42A6 6 0 1 0 81 42A6 6 0 1 0 69 42Z',
};

const KINDS = [
    ['mat', 'violet'],
    ['dome', 'teal'],
    ['dome', 'indigo'],
  ],
  // the short word in three colours, and the letters that come later in gold beads
  WAYS = tiles.map(({ i, late }) => (late ? ['beads', 'gold'] : KINDS[i % 3])),
  ROW = [[after, Math.min(7.3, 1.5 * after.length), 2.5, 0]];
export class Studio {
  constructor(w, c, x) {
    this.w = w;
    this.c = c;
    this.x = x;
    this.t = -1;
    this.bomb = w.bench.bomb(x, TOP + 0.02, 0, 0.82);
    this.crew = w.bench.crew(x + 3.7, 4.25, 0.82);
    this.pal = this.crew.group;
    this.face = -0.2;
    this.pal.rotation.order = 'YXZ';
    this.pal.rotation.x = -0.42;
    this.pal.rotation.y = this.face;
    this.hop = 0;
    this.sp = new Sparks(w, 900, { gravity: -7, drag: 1.1, stretch: 0.05 });
    w.bench.g.add(this.sp.mesh);
    this.action = document.querySelector('[data-light]');
    this.change();
    w.signal.addEventListener(
      'abort',
      apps.onFrame(() => this.change(true)),
    );
  }
  change(wake = false) {
    const { w, c } = this;
    this.t = this.last = -1;
    this.wait = false;
    this.done = false;
    this.hop = wake ? 0.95 : 0;
    this.stroke = 0;
    this.until = 0;
    this.flip = 0;
    this.bomb.g.visible = false;
    this.bomb.g.scale.setScalar(this.bomb.r);
    this.sp.mesh.visible = false;
    this.app = !apps.app ? sample : apps.app === speller ? null : apps.app;
    c.clean();
    if (this.app) {
      this.seeds = dots(this.app, 88);
      this.plant();
    } else {
      this.sp.mesh.visible = true;
      this.lawn(!wake || w.still);
    }
    if (this.action) this.action.textContent = this.app ? 'Change the dye' : 'Light the fuse';
    if (wake && w.still) w.run(1);
  }
  plant() {
    this.c.stencil(this.app, this.flip);
    this.until = this.w.t + 1.5;
    this.hop = 1;
    this.w.noise?.grow(this.flip ? [9, 7, 5] : [0, 4, 7]);
  }
  bloom(dt) {
    const { w, c } = this;
    c.u.uWave.value.setY(w.still ? 0 : w.t).setZ(smooth(0, 1, this.until - w.t));
    if (w.t > this.stroke && this.seeds.length) {
      this.stroke = w.t + 0.43;
      const [x, y] = this.seeds[Math.floor(w.rand() * this.seeds.length)];
      c.poke(x * 7.1, y * 7.1, 0.25);
    }
    c.fresh = true;
    this.pals(dt);
  }
  lawn(now) {
    const { c } = this;
    c.wipe();
    c.sow([[0, 0, 0, 0]], { kind: 'lawn', ink: 'flame', family: 0.3, rad: 99, reach: 9 });
    c.u.uBlast.value.set(0, 0, 1.02, 1);
    this.done = false;
    this.bomb.g.visible = true;
    if (now) c.step(this.w.pre0);
  }
  light() {
    if (this.app) {
      this.flip ^= 1;
      this.plant();
      if (this.w.still) this.w.run(1);
      return;
    }
    if (this.t >= 0 && this.t < 9) return;
    if (this.done) {
      this.lawn();
      this.t = -2.2;
    } else this.t = 0;
    this.w.noise?.fuse(Math.max(0, -this.t));
    this.wait = true;
  }
  update(dt) {
    if (this.app) return this.bloom(dt);
    const { w, c, bomb: b, x } = this,
      e = V(b.end.x, b.end.y, b.end.z).applyMatrix4(b.g.matrixWorld),
      B = c.u.uBlast.value;
    if (this.t < -1) {
      this.t += dt;
      if (this.t >= -1.05 && this.wait) {
        this.t = 0;
      }
    } else if (this.t >= 0) this.t += dt;
    const t = this.t;
    b.star.scale.setScalar(t >= 0 ? 1.1 + 0.4 * Math.sin(w.t * 31) : 0.8 + 0.06 * Math.sin(w.t * 5));
    if (t >= 0 && t < 2.3) {
      for (let i = 0; i < 3; i++) {
        const a = w.rand() * TAU,
          s = 1 + w.rand() * 2.4;
        this.sp.add(
          e.x,
          e.y,
          e.z,
          Math.cos(a) * s,
          1 + w.rand() * 2.6,
          Math.sin(a) * s,
          0.35 + w.rand() * 0.3,
          0.035,
          5,
          2.6,
          0.6,
        );
      }
      b.g.scale.setScalar(b.r * (1 + 0.05 * smooth(1.5, 2.3, t) * (1 + Math.sin(w.t * 38))));
    }
    if (t >= 2.3 && this.wait) {
      this.wait = false;
      b.g.visible = false;
      b.g.scale.setScalar(b.r);
      w.shake = 1.1;
      LAMP.uFlash.value = 1.6;
      w.trip = 1;
      w.noise?.bang();
      this.hop = 1.5;
      for (let i = 0; i < 420; i++) {
        const a = w.rand() * TAU,
          q = w.rand(),
          s = 4 + w.rand() * 13;
        this.sp.add(
          x,
          TOP + 0.7,
          0,
          Math.cos(a) * s * (1 - q * 0.6),
          2 + q * 10,
          Math.sin(a) * s * (1 - q * 0.6),
          0.5 + w.rand() * 1.1,
          0.03 + w.rand() * 0.06,
          6,
          2.2 + w.rand() * 2,
          0.5,
        );
      }
    }
    if (t >= 2.3 && t < 4.4) B.set(0, 0, 1 + 4.6 * smooth(0, 1.25, t - 2.3), 1);
    else if (t >= 4.4 && t < 5) B.w = 0;
    const at = (k, f) => {
      if (t >= k && this.last < k) f();
    };
    at(6, () => {
      if (after) word(c, ROW, { ways: WAYS, seed: 6, only: (i) => i < before.length, fat: 1.15 });
      w.noise?.grow([0, 2, 4]);
    });
    at(10.4, () => {
      if (after) word(c, ROW, { ways: WAYS, seed: 6, only: (i) => i >= before.length, fat: 1.15 });
      w.noise?.grow([7, 9, 12]);
      this.hop = 1;
    });
    at(12, () => {
      this.done = true;
      if (after) w.say?.(`${before} grew back first. Then the gold ones made it ${after}.`);
    });
    this.last = t;
    if (t > 14) this.t = -1;
    this.pals(dt);
  }
  pals(dt) {
    const { w } = this;
    this.hop = Math.max(0, this.hop - dt * 0.8);
    this.crew.tick(dt, this.hop);
    this.pal.position.y = Math.abs(Math.sin(w.t * 7)) * this.hop * 0.8;
    this.pal.rotation.y +=
      ((this.t >= 0 ? -0.8 : this.face + 0.2 * Math.sin(w.t * 0.5)) - this.pal.rotation.y) *
      Math.min(1, dt * 4);
  }
}
const D5 = 2.74;
export const FIVE = [
  [-D5, D5],
  [D5, D5],
  [0, 0],
  [-D5, -D5],
  [D5, -D5],
].map(([x, y]) => [x, y, 1.81]);
export class Five {
  // one kind of growth for each post
  constructor(w, c, x) {
    this.w = w;
    this.c = c;
    this.x = x;
    this.up = [0, 0, 0, 0, 0];
    this.lift = [0, 0, 0, 0, 0, 0];
    this.on = -1;
    this.turn = 0;
    for (let i = 0; i < 5; i++) this.plant(i);
  }
  plant(i) {
    const { c } = this,
      [x, y] = FIVE[i],
      k = i + this.turn * 5,
      dot = [[x, y, x, y]],
      r = rng(k + 40);
    if (i === 0) c.sow(dot, { kind: 'rings', ink: 'coral', family: 0.95, rad: 0.09, reach: 1.5 });
    else if (i === 1) {
      c.sow(dot, { kind: 'fan', ink: 'gold', family: r(), rad: 0.2, reach: 1.46 });
    } else if (i === 2) {
      c.sow(dot, { kind: 'dome', ink: 'indigo', family: 0.2, rad: 0.06, reach: 0.1 });
      c.sow(dot, { kind: 'branch', ink: 'indigo', family: 0.2, rad: 0.19, reach: 1.86 });
    } else if (i === 3) c.sow(dot, { kind: 'mat', ink: 'orange', family: r(), rad: 0.1, reach: 1.38 });
    else {
      const ks = ['red', 'gold', 'teal', 'violet', 'pink', 'lime', 'sky', 'orange'],
        put = [];
      for (let j = 0; j < 400 && put.length < 34; j++) {
        const a = r() * TAU,
          q = Math.sqrt(r()) * 1.6,
          s = 0.07 + 0.3 * Math.pow(r(), 1.8),
          X = x + Math.cos(a) * q,
          Y = y + Math.sin(a) * q;
        if (q + s > 1.7 || put.some((p) => Math.hypot(p[0] - X, p[1] - Y) < p[2] + s + 0.05)) continue;
        put.push([X, Y, s]);
        c.sow([[X, Y, X, Y]], {
          kind: 'dome',
          ink: ks[Math.floor(r() * 8)],
          family: r(),
          rad: 0.04,
          reach: s,
        });
      }
    }
  }
  again(i) {
    this.turn++;
    const [x, y, r] = FIVE[i];
    this.c.wipe(x, y, r);
    this.plant(i);
    this.w.noise?.pop();
  }
  update(dt) {
    for (let i = 0; i < 5; i++) {
      this.up[i] += ((this.on === i ? 1 : 0) - this.up[i]) * Math.min(1, dt * 9);
      this.lift[i] = this.up[i] * 0.75;
      const o = this.w.five.walls[i];
      o.position.y = this.lift[i];
    }
  }
}
export class Shine {
  // they only light up together, and a touch runs through the lot
  constructor(w, c, x) {
    this.w = w;
    this.c = c;
    this.x = x;
    this.t = 0;
    const o = [[0, 0, 0, 0]];
    c.sow(o, { kind: 'dome', ink: 'ice', family: 0.4, rad: 0.16, reach: 0.16 });
    c.sow(o, { kind: 'branch', ink: 'ice', family: 0.4, rad: 0.42, reach: 4.1 });
    strays(c, { seed: 31, n: 26, R: 4.35, big: 0.8, keep: (X, Y, s) => Math.hypot(X, Y) < 3.55 + s });
  }
  update(dt) {
    this.t -= dt;
    if (this.t < 0) {
      this.t = 2.4;
      this.c.poke(0, 0, 0.3);
    }
  }
}
