/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pond at the second stop: where everything in it stands, and what happens when something touches the water.
import * as T from '../kit/three.min.js';
import { TAU, mix, noise, rng, smooth } from '../kit/shape.js';
import { at, geo, join, mesh, rock } from '../kit/geo.js';
import { Sparks } from '../kit/nature.js';
import { Bank, deep } from './bank.js';
import { Boards, TOP } from './boards.js';
import { Heron } from './heron.js';
import { Shoal } from './koi.js';
import { plants } from './plants.js';
import { Spout } from './spout.js';
import { Water } from './water.js';

const DROP = [0.75, 0.85, 0.88], // the colour of a drop
  RUN = 1.75; // how far a stone may stand from the next, in its own width

/* places round the pool, by the angle and the way to the shore, or along the arm that runs off to the right.
   rocks: [place, half width, height, half depth, seed]; moss: [place, half width, half depth] */
const wide = (rim, side) => ({
  rocks: [
    [rim(214, 0.62), 0.74, 1.1, 0.58, 3],
    [rim(268, 0.4), 0.4, 0.38, 0.34, 8],
    [rim(193, 0.3), 0.34, 0.28, 0.28, 5],
    [rim(140, 0.32), 0.34, 0.26, 0.3, 7],
    [side(0.6, -1, 0.36), 0.34, 0.3, 0.28, 2],
    [side(0.8, 1, 0.34), 0.4, 0.3, 0.32, 11],
  ],
  moss: [
    [rim(220, 0.5), 1.65, 1.15],
    [rim(126, 0.62), 1.75, 1.05],
    [side(0.63, -1, 0.3), 1.0, 0.5],
    [side(0.9, 1, 0.36), 1.6, 0.62],
    [side(0.93, -1, 0.4), 1.3, 0.55],
  ],
  spout: rim(240, 0.28),
  shore: rim(66, 0.62), // where Fetch sits
  fern: [
    rim(203, 0.72),
    rim(225, 1.1),
    rim(256, 0.62),
    rim(157, 0.52),
    side(0.66, -1, 0.52),
    side(0.74, 1, 0.44),
  ],
  iris: [
    rim(98, -0.1),
    rim(300, -0.08),
    side(0.13, -1, -0.08),
    side(0.42, -1, -0.1),
    side(0.55, 1, -0.06),
    side(0.76, -1, -0.12),
  ],
  pads: [
    [rim(118, -0.75), 0.85],
    [rim(300, -0.8), 0.7],
    [side(0.52, -1, -0.55), 0.75],
    [side(0.72, 1, -0.6), 0.7],
    [side(0.93, -1, -0.6), 0.7],
  ],
  heron: rim(173, -1.2),
  isle: rim(-28, -1),
});
const tall = (rim) => ({
  rocks: [
    [rim(218, 0.55), 0.62, 0.95, 0.5, 3],
    [rim(262, 0.34), 0.32, 0.3, 0.28, 8],
    [rim(197, 0.32), 0.3, 0.24, 0.26, 5],
    [rim(60, 0.5), 0.44, 0.34, 0.38, 7],
  ],
  moss: [
    [rim(222, 0.42), 1.25, 1.0],
    [rim(62, 0.72), 1.25, 0.85],
  ],
  spout: rim(234, 0.3),
  shore: rim(108, 0.5),
  fern: [rim(206, 0.75), rim(226, 1.0), rim(250, 0.55), rim(40, 0.62), rim(140, 0.42)],
  iris: [rim(160, -0.1), rim(312, -0.06), rim(66, -0.08), rim(20, -0.5)],
  pads: [
    [rim(140, -0.9), 0.75],
    [rim(318, -0.9), 0.7],
    [rim(75, -0.7), 0.6],
  ],
  heron: rim(186, -0.62),
  isle: rim(-30, -1.2),
});

export class Pond {
  constructor(w, S) {
    this.w = w;
    this.S = S;
    this.bank = new Bank(w);
    this.water = new Water(w);
    this.group = new T.Group();
    w.scene.add(this.group);
    this.splash = new Sparks(w, 260, { glow: false, gravity: -9, drag: 0.5, soft: 0.4, shape: 'a*=.8;' });
    this.splash.mesh.frustumCulled = false;
    w.scene.add(this.splash.mesh);
  }

  /* the ground plan: what the sand and the walkers have to know. plan: whoever keeps it */
  lay(box, keep, plan) {
    const { w, bank } = this;
    bank.plan({ tall: w.tall, box, keep, right: w.span / 2 });
    const { k, B } = bank,
      ROUND = 3,
      MOSS = 4,
      where = (this.where = (w.tall ? tall : wide)(
        (a, far) => bank.rim(a, far),
        (f, s, far) => bank.side(f, s, far),
      ));
    for (const [x, z, a, b] of B) plan.shape(x, z, a + 0.02, b + 0.02, ROUND);
    for (const [p, a, b] of where.moss) {
      // no wider than the words leave room for
      const room = keep
        .filter(([x, , half]) => Math.abs(p[0] - x) < half + a * k * 0.7)
        .map(([, z, , half]) => (Math.abs(p[1] - z) - half) / k + 0.1);
      const deep_ = Math.min(b, ...room);
      if (deep_ < 0.22) continue;
      w.isles.push([...p, a * k, deep_ * k]);
      plan.shape(...p, a * k, deep_ * k, MOSS);
    }
    where.rocks = where.rocks.filter(([p, a]) => bank.free(...p, a * k * 0.55));
    for (const [p, a, , b] of where.rocks) {
      plan.block(...p, a * k * 0.8, b * k * 0.8);
      plan.shape(...p, a * k * 0.97, b * k * 0.97, ROUND);
    }
    this.boards = new Boards(w, bank);
    for (const s of this.boards.steps) {
      plan.shape(...s, ROUND);
      plan.block(...s);
    }
    this.build();
  }
  // how high you stand there, or null if this is dry land
  lift(x, z) {
    if (this.boards.on(x, z)) return TOP;
    return this.bank.d(x, z) < -0.02 ? -0.105 : null;
  }
  // open water?
  wet(x, z) {
    return this.bank.d(x, z) < -0.03 && !this.boards.on(x, z);
  }

  build() {
    const { w, S, group, bank, water, where } = this,
      R = rng(31),
      { k } = bank;
    for (const c of [...group.children]) {
      group.remove(c);
      c.traverse((o) => (o.geometry?.dispose(), o.dispose?.()));
    }
    group.add(water.bed(this.bed()), water.surface(bank.box));
    group.add(mesh(join([...this.rocks(), ...this.rim(R), ...this.sunk(R)]), S.granite));
    group.add(...this.boards.build(S, R));
    const full = (x, z, e = 0) =>
      this.boards.on(x, z) ||
      Math.hypot(x - where.heron[0], z - where.heron[1]) < (e && 0.55 + e) ||
      Math.hypot(x - where.isle[0], z - where.isle[1]) < (e && 0.5 * k + e);
    group.add(...plants(w, bank, water.u, where, full, R));
    this.spout = new Spout(w, S, where.spout, k, this);
    group.add(this.spout.group);
    this.shoal = new Shoal(w, bank, water, w.phone ? 7 : 11);
    group.add(this.shoal.mesh);
    const [x, z] = where.heron;
    this.heron?.group.removeFromParent();
    this.heron = new Heron(w, this, x, bank.floor(x, z), z);
    w.scene.add(this.heron.group);
    group.traverse((o) => (o.frustumCulled = false));
  }
  // the ground under the water
  bed() {
    const { bank } = this,
      { G, nx, nz, c } = bank.F,
      [X0, Z0] = bank.box,
      P = [],
      N = [],
      I = [],
      id = new Int32Array(nx * nz).fill(-1),
      s = 2,
      y = (x, z) => {
        const d = bank.d(x, z),
          e = d > 8 ? 1 : d;
        return deep(e) + (e < -0.1 ? 0.05 * noise(x * 1.9, z * 1.9, 2) * smooth(-0.1, -0.5, e) : 0);
      };
    for (let j = 0; j < nz; j += s)
      for (let i = 0; i < nx; i += s) {
        if (G[j * nx + i] > 0.22) continue;
        const x = X0 + i * c,
          z = Z0 + j * c,
          e = 0.05,
          a = y(x + e, z) - y(x - e, z),
          b = y(x, z + e) - y(x, z - e),
          l = Math.hypot(a, 2 * e, b);
        id[j * nx + i] = P.length / 3;
        P.push(x, y(x, z), z);
        N.push(-a / l, (2 * e) / l, -b / l);
      }
    for (let j = 0; j + s < nz; j += s)
      for (let i = 0; i + s < nx; i += s) {
        const q = [id[j * nx + i], id[(j + s) * nx + i], id[j * nx + i + s], id[(j + s) * nx + i + s]];
        if (q.every((n) => n >= 0)) I.push(q[0], q[1], q[2], q[2], q[1], q[3]);
      }
    return geo(P, N, I);
  }
  stone(x, z, a, h, b, y, seed, turn = seed) {
    const g = rock(seed, a > 0.3 ? 4 : a > 0.14 ? 2 : 1, a > 0.3 ? 0.42 : 0.34, 1);
    return at(at(g, 0, 0, 0, 0, seed * 1.7, 0, [a, h, b]), x, y, z, 0, turn, 0);
  }
  rocks() {
    const { k } = this.bank;
    return this.where.rocks.map(([[x, z], a, h, b, seed]) =>
      this.stone(x, z, a * k, h * k, b * k, h * k * 0.34, seed),
    );
  }
  // a broken line of small ones along the shore
  rim(R) {
    const { w, bank, where } = this,
      { k } = bank,
      list = [];
    let next = 0;
    bank.shore().forEach(([x, z, s], i) => {
      if (s < next) return;
      const a = mix(0.1, 0.27, Math.pow(R(), 1.6)) * (0.75 + 0.25 * k),
        turn = R() * 6;
      next = s + a * RUN;
      const gap =
        noise(x * 0.7, z * 0.7, 40) > 0.46 ||
        Math.hypot(x - where.shore[0], z - where.shore[1]) < 0.95 ||
        this.boards.on(x, z);
      if (gap || Math.abs(x) > w.span * 0.5 + 0.4) return;
      const [nx, nz] = bank.slope(x, z),
        o = (R() - 0.35) * 0.1;
      list.push(
        this.stone(
          x + nx * o,
          z + nz * o,
          a,
          a * mix(0.55, 0.85, R()),
          a * mix(0.7, 0.95, R()),
          a * 0.1 - 0.05,
          40 + (i % 9),
          turn,
        ),
      );
      if (R() > 0.3) return;
      const e = a * 0.5,
        far = a + 0.06;
      list.push(this.stone(x + nx * far, z + nz * far, e, e * 0.7, e * 0.8, 0, 50 + (i % 5), turn));
    });
    return list;
  }
  // and some in the water
  sunk(R) {
    const { w, bank, where } = this,
      { k } = bank,
      [x, z] = where.isle,
      list = [
        this.stone(x, z, 0.4 * k, 0.34 * k, 0.34 * k, bank.floor(x, z) * 0.42, 14),
        this.stone(x + 0.42 * k, z + 0.22 * k, 0.2 * k, 0.22 * k, 0.18 * k, -0.16, 4),
      ];
    for (let i = 0; i < (w.phone ? 15 : 26); i++) {
      const a = R() * TAU,
        f = R() * 1.2,
        X = bank.mid[0] + Math.cos(a) * f * 2,
        Z = bank.mid[1] + Math.sin(a) * f * 1.4,
        e = mix(0.06, 0.16, R());
      if (bank.d(X, Z) < -0.4)
        list.push(this.stone(X, Z, e, e * 0.6, e * 0.8, bank.floor(X, Z) + e * 0.2, 60 + (i % 7), R() * 6));
    }
    return list;
  }

  /* what touches the water */
  ring(x, z, power, delay) {
    this.water.ring(x, z, power, delay);
  }
  drop(x, y, z, vx, vy, vz, long, size) {
    this.splash.add(x, y, z, vx, vy, vz, long, size, ...DROP);
  }
  // water thrown up all round, so many drops, this hard
  spray(x, z, n, hard = 1) {
    const { w } = this,
      r = w.random;
    if (w.still) return;
    for (let i = 0; i < n; i++) {
      const a = r() * TAU,
        s = (0.4 + r() * 1.1) * hard;
      this.drop(
        x,
        0,
        z,
        Math.cos(a) * s,
        (1.2 + r() * 1.6) * hard,
        Math.sin(a) * s,
        0.3 + r() * 0.25 * hard,
        0.012 + r() * 0.018 * hard,
      );
    }
  }
  pour(x, y, z, [dx, dz]) {
    const r = this.w.random;
    for (let i = 0; i < 4; i++)
      this.drop(
        x + (r() - 0.5) * 0.1,
        y,
        z + (r() - 0.5) * 0.1,
        dx * (0.5 + r() * 0.4),
        -0.6 - r(),
        dz * (0.5 + r() * 0.4),
        0.26,
        0.012 + r() * 0.016,
      );
  }
  // a finger in it: a ring runs out, and whoever it reaches comes to see
  tap(x, z) {
    const { w, water, shoal } = this;
    if (water.frozen) return w.sound.play('knock', { pan: x / w.span, pitch: 1.5 });
    this.ring(x, z, 0.058);
    this.spray(x, z, 9, 0.6);
    shoal.ring(x, z);
    w.sound.play('plop', { pan: x / w.span });
  }
  // a finger drawn through it
  trail(x, z) {
    const { last, shoal, w } = this;
    if (last && Math.hypot(last[0] - x, last[1] - z) < 0.3) return;
    this.last = [x, z];
    this.ring(x, z, 0.014);
    if (shoal.call) Object.assign(shoal.call, { x, z, t: Math.max(shoal.call.t, w.t - 1.5) });
  }
  // something big falls in
  plunge(x, z) {
    const { w, shoal, heron } = this;
    this.ring(x, z, 0.09);
    this.ring(x + 0.2, z, 0.06, 0.18);
    this.spray(x, z, 70, 1.7);
    shoal.scare(x, z, 3);
    heron.fly();
    w.sound.play('splash', { pan: x / w.span });
  }
  // somewhere clear in the open water, for people who press the button and for whoever wants to jump in
  open() {
    const { bank, boards, where } = this,
      [mx, mz] = bank.mid,
      { k } = bank;
    let best = bank.mid,
      most = -9;
    for (let x = -1.6; x <= 1.9; x += 0.1)
      for (let z = -1.6; z <= 1.6; z += 0.1) {
        const X = mx + x * k,
          Z = mz + z * k,
          away = ([a, b], far) => Math.hypot(X - a, Z - b) - far,
          room = Math.min(-bank.d(X, Z) - 0.1, away(where.heron, 0.7), away(where.isle, 0.45 * k), 0.5),
          good = boards.on(X, Z) || boards.on(X, Z - 0.35) ? -1 : room - 0.06 * Math.hypot(x, z);
        if (good > most) [most, best] = [good, [X, Z]];
      }
    return best;
  }

  /* one moment */
  step(dt) {
    const { w, bank, group, heron, shoal } = this,
      seen = w.near(bank.zc, bank.half + w.deep * 0.5 + 0.8);
    group.visible = this.splash.mesh.visible = seen;
    heron.group.visible = seen || heron.up > 0;
    if (!seen) return;
    this.water.step();
    this.spout.step(dt);
    shoal.legs = heron.up ? null : [[heron.home.x, heron.home.z]];
    shoal.step(dt);
    heron.step(dt);
  }
}
