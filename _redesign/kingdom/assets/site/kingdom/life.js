/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything in the kingdom that moves. This file keeps the list of it, the clock, and the smoke and dust; each kind of thing has a file of its own.
import { clamp, mix, smooth, rng, TAU } from '../kit/shape.js';
import { Pen, groundAt, heightAt } from './engine.js';
import { V, C, CLOTHES, mixc } from './colours.js';
import { walkers, folk, king, sheep } from './folk.js';
import { wheels, yard, machines } from './yard.js';
import { sea } from './sea.js';
import { works, reset, light, bang } from './works.js';
import { crest, newCrest, showApp, ripple } from './crest.js';
import { Duo } from './duo.js';
import { fly, strike, visit } from './dragon.js';
import { birds, storm, weather, flowers, lanterns, clouds, carry } from './sky.js';
import { build, rebuild } from './mine.js';

export class Life {
  constructor(scene, land, w) {
    this.pen = new Pen(scene, {
      box: 2600,
      ball: 40,
      puff: 1100,
      bead: 900,
      can: 800,
      cone: 340,
      gable: 260,
      pyr: 60,
      disc: 12,
      who: 520,
    });
    Object.assign(this, {
      scene,
      land,
      w,
      t: 0,
      r: rng(3),
      puffs: [],
      burns: [],
      storms: [],
      flowers: [],
      lanterns: [],
      fires: 0,
    });
    this.people = [];
    for (const p of land.paths) {
      const L = [0];
      for (let i = 1; i < p.pts.length; i++)
        L.push(L[i - 1] + Math.hypot(p.pts[i][0] - p.pts[i - 1][0], p.pts[i][1] - p.pts[i - 1][1]));
      p.L = L;
      p.len = L.at(-1);
      for (let i = 0; i < p.people * (w.phone ? 0.7 : 1); i++)
        this.people.push({
          p,
          s: this.r() * p.len,
          v: (0.7 + this.r() * 0.6) * (this.r() < 0.5 ? -1 : 1) * (p.guard ? 0.4 : p.skate ? 2.2 : 0.85),
          off: (this.r() - 0.5) * (p.guard ? 0.3 : p.off || 1.5),
          c: p.guard ? CLOTHES[0] : CLOTHES[(this.r() * 8) | 0],
          k: this.r() * 9,
          load: !p.guard && !p.skate && this.r() < 0.2 ? (this.r() * 3) | 0 : -1,
          big: 0.94 + this.r() * 0.22,
          y: 0,
          hop: 0,
          on: 1.2 + this.r() * 0.9,
          hat: !p.guard && this.r() < 0.3 ? (this.r() * 3) | 0 : -1,
          skin: this.r(),
        });
    }
    this.sheep = Array.from({ length: 12 }, () => {
      let x,
        z,
        n = 0;
      do {
        x = -22.5 + this.r() * 6;
        z = -15 + this.r() * 12;
      } while ((groundAt(x, z) !== 1 || heightAt(x, z) > 1.1) && n++ < 60);
      return { x, z, X: x, Z: z, a: 0, hop: 0, wait: this.r() * 5, ok: n < 60 };
    }).filter((s) => s.ok);
    this.birds = Array.from({ length: 11 }, (_, i) => ({
      i: Math.ceil(i / 2),
      side: i % 2 ? 1 : -1,
      ph: this.r() * 6,
    }));
    this.boats = [
      [21, -28, 5, 6, 0.09, 0],
      [18, 24, 7, 6, 0.08, 1],
      [-34, -2, 5, 14, -0.07, 2],
      [-33, -25, 6, 6, 0.08, 3],
      [36, 24, 9, 7, -0.08, 4],
      [-32, 34, 6, 10, 0.07, 5],
      [8, -27, 5, 1.6, 0.1, 1],
    ];
    this.dragon = {
      p: V(-60, 22, -50),
      v: V(1, 0, 0),
      trail: [],
      mode: 'roam',
      wing: 0,
      size: 1,
      fire: 0,
      since: 0,
      aim: null,
    };
    for (let i = 0; i < 170; i++) this.dragon.trail.push(this.dragon.p.clone().add(V(-i * 0.3, 0, 0)));
    this.word = {
      ...land.spots.word,
      t: 0,
      state: 'short',
      next: 'long',
      away: 0,
      cells: land.spots.word.letters.map((_, k) => ({
        k,
        p: V(0, 0, 0),
        v: V(0, 0, 0),
        a: [0, 0, 0],
        w: [0, 0, 0],
      })),
    };
    this.bomb = { lit: false, t: 0, size: 1, high: 0, fall: 0, sunk: 0, away: false };
    this.thuds = land.thuds.map((a) => ({ a, done: false }));
    reset(this);
    const R = rng(8);
    this.drift = Array.from({ length: 11 }, (_, i) => ({
      x: R() * 130,
      z: R() * 120 - 70,
      y: 15 + R() * 4,
      n: 4 + ((R() * 3) | 0),
      s: 1.7 + R() * 1.4,
      seed: i * 13.1,
    }));
    this.rim = Array.from({ length: w.phone ? 70 : 130 }, (_, i) => {
      const a = (i / (w.phone ? 70 : 130)) * TAU;
      return { a, q: 60 + R() * 24, s: 9 + R() * 9 };
    });
    this.mine = [];
    this.made = null;
    this.crest = newCrest(land.spots.bomb);
    this.duo = new Duo(land.spots.duo, this);
    this.t0 = V(0, 0, 0);
    this.sky = new Pen(scene, { puff: 420 });
    this.sky.bags.puff.mesh.layers.set(1);
  }
  /* ---- what the visitor can do ---- */
  build(p) {
    return build(this, p);
  }
  rebuild() {
    rebuild(this);
  }
  storm(p) {
    storm(this, p);
  }
  strike(p) {
    strike(this, p);
  }
  visit() {
    return visit(this);
  }
  light() {
    if (this.bomb.away) return ripple(this);
    light(this);
  }
  bang() {
    bang(this);
  }
  ripple() {
    ripple(this);
  }
  // another of the studio's apps, or the featured one again
  show(app, featured) {
    showApp(this, app, featured);
  }
  carry(...a) {
    carry(this, ...a);
  }

  /* ---- a frame ---- */
  tick(dt, view) {
    const t = (this.t += dt);
    const S = this.land.spots;
    const near = (x, z, m = 1) =>
      Math.abs(x - z - (view.x - view.z)) < view.wide * m &&
      Math.abs(x + z - (view.x + view.z)) < view.deep * m;
    this.view = view;
    this.pen.wipe();
    walkers(this, dt, t, near);
    folk(this, dt, t, near);
    wheels(this, dt, t, near);
    yard(this, dt, t, near);
    king(this, t, near);
    sheep(this, dt, t, near);
    birds(this, t, view);
    sea(this, t, dt, near);
    machines(this, dt, t, near);
    if (near(S.bomb[0], S.bomb[2], 1.5)) {
      crest(this, dt, t);
      works(this, dt, t);
      this.duo.tick(dt, t);
    }
    fly(this, dt, t, view);
    weather(this, dt, t, near);
    flowers(this, t, near);
    this.smoke(dt);
    lanterns(this, dt, t, view, near);
    clouds(this, dt, t, view, near);
    this.pen.sent();
  }
  // smoke, sparks and dust
  smoke(dt) {
    let n = 0;
    for (const p of this.puffs) {
      if (dt) {
        p.t += dt;
        p.v.y += p.g * dt;
        p.p.addScaledVector(p.v, dt);
        if (!p.g) p.v.multiplyScalar(1 - dt * 1.4);
      }
      if (p.t < p.life) {
        this.puffs[n++] = p;
        if (p.p.y < 0 && p.g) continue;
        const k = p.t / p.life,
          s = p.s * (1 + p.grow * k) * smooth(1, 0.55, k) * smooth(-0.1, 0.12, k);
        this.pen.put(
          s < 0.5 ? 'bead' : 'puff',
          p.p.x,
          p.p.y,
          p.p.z,
          s,
          s,
          s,
          p.kind === 22 ? mixc(p.c, C.red, k) : p.c,
          p.kind,
        );
      }
    }
    this.puffs.length = n;
  }

  /* ---- help for all of them ---- */
  // a sound, from the side of the picture that (x, z) is on
  say(name, x, z, o = {}) {
    const v = this.view;
    const pan = v && x != null ? clamp((x - z - (v.x - v.z)) / (v.wide || 1), -0.8, 0.8) : 0;
    this.w.say?.(name, { pan, ...o });
  }
  along(p, s, off = 0) {
    let i = 1;
    while (i < p.L.length - 1 && s > p.L[i]) i++;
    const [a, b] = p.pts[i - 1],
      [c, d] = p.pts[i],
      l = p.L[i] - p.L[i - 1] || 1,
      k = (s - p.L[i - 1]) / l;
    return [mix(a, c, k) - ((d - b) / l) * off, mix(b, d, k) + ((c - a) / l) * off, Math.atan2(c - a, d - b)];
  }
  rodIn(p, a, b) {
    const L = Math.hypot(b[1] - a[1], b[2] - a[2]);
    p.put('box', ...a, 0.035, L, 0.035, C.cream, 2, 0, Math.atan2(b[2] - a[2], b[1] - a[1]));
  }
  rod(a, b, w, c, kind = 2) {
    const A = V(...a),
      Y = V(...b).sub(A),
      L = Y.length();
    Y.normalize();
    const X = V(Y.z, 0, -Y.x + 0.001).normalize();
    this.pen.span('box', A, X, Y, X.clone().cross(Y), w, L, w, c, kind);
  }
  cheer(x, z, r) {
    for (const q of this.people)
      if (q.X != null && Math.hypot(q.X - x, q.Z - z) < r) q.hop = 1 + this.r() * 0.8;
    for (const s of this.sheep) if (Math.hypot(s.x - x, s.z - z) < r * 0.6) s.hop = 1;
  }
  puff(x, y, z, o) {
    if (this.puffs.length > 620) this.puffs.shift();
    this.puffs.push({
      p: V(x, y, z),
      v: V(0, 1, 0),
      s: 1,
      c: C.smoke,
      life: 2,
      g: 0,
      t: 0,
      kind: 21,
      grow: 1.4,
      ...o,
    });
  }
  dust(x, y, z, n, c = C.wool) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      this.puff(x + Math.cos(a), y, z + Math.sin(a), {
        v: V(Math.cos(a) * 2.2, 0.8 + this.r(), Math.sin(a) * 2.2),
        s: 0.5 + this.r() * 0.4,
        c,
        life: 0.8 + this.r() * 0.4,
      });
    }
  }
}
