// Everything in the kingdom that moves.
import { clamp, mix, smooth, noise, rng, TAU } from '../kit/shape.js';
import {
  T,
  U,
  VIEW,
  Pen,
  Island,
  hex,
  heightAt,
  groundAt,
  stamp,
  lamp,
  measured,
  touched,
} from './engine.js';
import { house, tower, tree, marks } from './land.js';

const V = (x, y, z) => new T.Vector3(x, y, z),
  C = Object.fromEntries(
    Object.entries({
      white: '#ffffff',
      cloud: '#fff7f4',
      ink: '#1b1d26',
      tile: '#efdfba',
      letter: '#1d2450',
      ivory: '#f4f0e6',
      orange: '#ff5a1f',
      red: '#e2383f',
      deep: '#b02338',
      gold: '#ffc93c',
      sun: '#ffd257',
      wood: '#9a6547',
      darkwood: '#6b4438',
      skin: '#f3c7a5',
      skin2: '#b97a55',
      skin3: '#7d4b36',
      cream: '#fffdf5',
      sky: '#7cc6f2',
      blue: '#2f6fd0',
      navy: '#20356e',
      grey: '#8d8fa3',
      smoke: '#e9e2ea',
      soot: '#5a5364',
      wool: '#fffaf2',
      face: '#3c3444',
      green: '#4e9f4a',
      pink: '#ff94ad',
      lamp: '#fff0c9',
      whale: '#3d5f9e',
    }).map(([k, v]) => [k, hex(v)]),
  );
const CLOTHES = ['#ff5a5f', '#3f63d8', '#ffc93c', '#fff3ee', '#3e9d7b', '#8a5bc7', '#f58a5c', '#2b3a67'].map(
  hex,
);
const mixc = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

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
      fire: 0,
      aim: null,
      up: 0,
    };
    for (let i = 0; i < 90; i++) this.dragon.trail.push(this.dragon.p.clone().add(V(-i * 0.3, 0, 0)));
    this.word = {
      ...land.spots.word,
      t: 0,
      state: 'short',
      next: 'long',
      cells: land.spots.word.letters.map((_, k) => ({
        k,
        p: V(0, 0, 0),
        v: V(0, 0, 0),
        a: [0, 0, 0],
        w: [0, 0, 0],
      })),
    };
    this.bomb = { lit: false, t: 0, size: 1, high: 0, fall: 0 };
    this.thuds = land.thuds.map((a) => ({ a, done: false }));
    this.reset(false);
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
    this.t0 = V(0, 0, 0);
    this.sky = new Pen(scene, { puff: 420 });
    this.sky.bags.puff.mesh.layers.set(1);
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
  hat(x, y, z, s, k, c) {
    const p = this.pen;
    if (k === 0)
      p.put('can', x, y + 0.83 * s, z, 0.5 * s, 0.05, 0.5 * s, hex('#f0cf7a'), 2).put(
        'can',
        x,
        y + 0.86 * s,
        z,
        0.27 * s,
        0.14,
        0.27 * s,
        hex('#f0cf7a'),
        2,
      );
    else if (k === 1) p.put('cone', x, y + 0.82 * s, z, 0.36 * s, 0.34, 0.36 * s, mixc(c, C.ink, 0.25), 2);
    else p.put('can', x, y + 0.84 * s, z, 0.34 * s, 0.13, 0.34 * s, C.cream, 2);
  }
  zed(x, y, z, t) {
    const p = this.pen,
      c = U.uNight.value > 0.5 ? C.lamp : C.navy,
      D = VIEW.d;
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.28 + i / 3) % 1,
        s = (0.18 + 0.3 * k) * smooth(0, 0.15, k) * smooth(1, 0.8, k),
        o = V(x, y, z)
          .addScaledVector(VIEW.u, 0.3 + k * 1.7)
          .addScaledVector(VIEW.r, 0.2 + 0.5 * k + 0.1 * Math.sin(k * 9)),
        a = VIEW.r,
        b = VIEW.u,
        w = 0.07 + 0.05 * k,
        at = (u, v) =>
          o
            .clone()
            .addScaledVector(a, u * s)
            .addScaledVector(b, v * s),
        bar = (A, B) => {
          const Y = B.clone().sub(A),
            L = Y.length();
          Y.normalize();
          p.span('box', A, Y.clone().cross(D), Y, D, w, L, 0.04, c, 22);
        };
      if (s < 0.03) continue;
      bar(at(-0.5, 0.5), at(0.5, 0.5));
      bar(at(0.45, 0.5), at(-0.45, -0.5));
      bar(at(-0.5, -0.5), at(0.5, -0.5));
    }
  }
  /* people who have something to do */
  folk(dt, t, near) {
    const p = this.pen,
      w = this.w;
    for (const a of this.land.acts) {
      if (!near(a.x, a.z)) continue;
      const on = clamp((w.age(a.id) - a.t) / 0.2);
      if (!on) continue;
      a.skin ??= (a.ph * 7.31) % 1;
      const s = 1.12 * on,
        f = t * (a.k === 'work' ? 7 : 3) + a.ph,
        c = CLOTHES[a.c % 8],
        ph = ((f % TAU) + TAU) % TAU,
        sn = Math.sin(a.ry),
        cs = Math.cos(a.ry),
        at = (r, h, q) => [a.x + r * cs + q * sn, a.y + h, a.z - r * sn + q * cs];
      if (a.k === 'sleep') {
        const b = 1 + 0.05 * Math.sin(t * 1.7 + a.ph);
        p.at(a.x, a.y + 0.17, a.z, a.ry, s, -Math.PI / 2 + 0.08).put(
          'who',
          0,
          -0.4,
          0,
          1,
          1,
          b,
          c,
          20,
          0,
          0,
          0,
          50,
          a.skin,
        );
        p.home();
        const h = at(0, 0.3, -0.4);
        if (a.book)
          p.put('gable', a.x - sn * 0.3 * s, a.y + 0.42, a.z - cs * 0.3 * s, 0.3, 0.12, 0.4, C.red, 2, a.ry);
        this.zed(h[0], h[1] + 0.2, h[2], t + a.ph);
        continue;
      }
      const sit = a.k === 'sit' || a.k === 'fish' || a.k === 'read',
        bob =
          a.k === 'wave'
            ? Math.abs(Math.sin(f * 1.4)) * 0.12
            : a.k === 'stand'
              ? Math.abs(Math.sin(f * 0.5)) * 0.03
              : 0,
        pose = a.k === 'work' ? 10 + ph : a.k === 'wave' ? 20 + ph : sit ? 30 : a.k === 'stand' ? 50 : 40,
        lean = a.k === 'push' ? 0.3 + 0.05 * Math.sin(f) : a.k === 'work' ? 0.08 + 0.06 * Math.sin(f) : 0;
      p.put(
        'who',
        a.x,
        a.y + bob - (sit ? 0.2 : 0),
        a.z,
        s,
        s,
        s,
        c,
        20,
        a.ry + (a.k === 'stand' ? 0.25 * Math.sin(f * 0.3) : 0),
        lean,
        0,
        pose,
        a.skin,
      );
      if (a.c % 3 === 0 || a.k === 'work')
        this.hat(
          a.x + lean * 0.8 * sn,
          a.y + bob - (sit ? 0.2 : 0),
          a.z + lean * 0.8 * cs,
          s,
          a.k === 'work' ? 2 : a.c % 2,
          c,
        );
      if (a.k === 'work') {
        const g = -1.7 - Math.sin(ph),
          h = at(0.21 * s, (0.57 - 0.3 * Math.cos(g)) * s, -0.3 * Math.sin(g) * s);
        p.put('box', h[0], h[1] - 0.06, h[2], 0.1, 0.4, 0.1, C.darkwood, 6, a.ry, g + Math.PI / 2 + 0.3).put(
          'bead',
          h[0] + sn * 0.2,
          h[1] + 0.28 * Math.sin(-g - 0.4),
          h[2] + cs * 0.2,
          0.22,
          0.18,
          0.22,
          C.grey,
          2,
        );
        if (dt && Math.sin(ph) < -0.96 && this.r() < 0.3)
          this.puff(h[0] + sn * 0.4, h[1], h[2] + cs * 0.4, {
            v: V(sn, 0.8, cs),
            s: 0.2,
            c: C.wool,
            life: 0.5,
          });
      } else if (a.k === 'carry') {
        const h = at(0, 0.5 * s, 0.36);
        p.put('box', ...h, 0.46, 0.36, 0.4, C.wood, 6, a.ry);
      } else if (a.k === 'read') {
        const h = at(0, 0.42, 0.34);
        for (const q of [-1, 1])
          p.put(
            'box',
            h[0] + q * 0.1 * cs,
            h[1],
            h[2] - q * 0.1 * sn,
            0.22,
            0.04,
            0.3,
            C.cream,
            2,
            a.ry,
            0.5,
            q * 0.25,
          );
      } else if (a.k === 'fish') {
        const h = at(0.1, 0.5, 0.3),
          e = at(0.1, 1.3, 1.6),
          b = [e[0], Math.max(0.05, 0.06 + 0.05 * Math.sin(t * 2 + a.ph)), e[2]];
        this.rod(h, e, 0.04, C.darkwood);
        this.rod(e, b, 0.015, C.cream);
        p.put('bead', ...b, 0.14, 0.14, 0.14, C.red, 2);
      }
    }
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
  /* carts and cranes */
  wheels(dt, t, near) {
    const p = this.pen,
      w = this.w;
    for (const [i, c] of this.land.carts.entries()) {
      const q = c.p;
      if (dt) {
        c.s += c.v * dt;
        if (c.s < 0 || c.s > q.len) {
          c.v *= -1;
          c.s = clamp(c.s, 0, q.len);
        }
      }
      const [x, z, a] = this.along(q, c.s, 0.28 * Math.sign(c.v));
      if (!near(x, z) || w.born(x, z) < 1.7) continue;
      const y = groundAt(x, z);
      if (y < 0.2) continue;
      const ry = a + (c.v < 0 ? Math.PI : 0),
        g = t * 6 * Math.abs(c.v);
      c.y = c.y == null || Math.abs(c.y - y) > 2 ? y : c.y + (y - c.y) * 0.2;
      c.ry =
        c.ry == null
          ? ry
          : c.ry + Math.atan2(Math.sin(ry - c.ry), Math.cos(ry - c.ry)) * Math.min(1, dt * 5 || 1);
      p.at(x, c.y, z, c.ry, 1);
      const fur = [hex('#a08472'), hex('#8d8fa3'), hex('#6d4c3d'), hex('#c9a27c')][i % 4];
      p.put('puff', 0, 0.62 + 0.02 * Math.sin(g * 2), 1.35, 0.46, 0.46, 0.95, fur, 20)
        .put('bead', 0, 0.98, 1.86, 0.26, 0.32, 0.46, fur, 20)
        .put('bead', 0, 0.9, 2.06, 0.2, 0.2, 0.22, C.cream, 20)
        .put('box', 0, 0.74, 1.78, 0.16, 0.3, 0.18, fur, 20);
      for (const s of [-1, 1]) {
        p.put('cone', s * 0.09, 1.08, 1.74, 0.1, 0.3, 0.1, fur, 20);
        for (const e of [1.05, 1.62])
          p.put(
            'can',
            s * 0.14,
            0,
            e + 0.1 * Math.sin(g + (s > 0 ? 0 : Math.PI) + e * 4),
            0.1,
            0.5,
            0.1,
            fur,
            20,
          );
        p.put('box', s * 0.3, 0.5, 0.95, 0.05, 0.05, 1.1, C.darkwood, 6);
        for (const e of [-0.42]) {
          p.put('can', s * 0.56, 0.34, e, 0.68, 0.08, 0.68, C.darkwood, 6, 0, g, Math.PI / 2);
          p.put('can', s * 0.6, 0.34, e, 0.2, 0.1, 0.2, C.gold, 2, 0, 0, Math.PI / 2);
          p.put('box', s * 0.61, 0.34, e, 0.04, 0.3, 0.07, C.wood, 6, 0, g).put(
            'box',
            s * 0.61,
            0.34,
            e,
            0.04,
            0.3,
            0.07,
            C.wood,
            6,
            0,
            g + Math.PI,
          );
        }
        p.put('box', s * 0.46, 0.52, -0.35, 0.06, 0.34, 1.5, C.wood, 6);
      }
      p.put('box', 0, 0.46, -0.35, 0.96, 0.08, 1.5, C.wood, 6);
      if (c.load === 0)
        for (let k = 0; k < 4; k++)
          p.put(
            'can',
            ((k % 2) - 0.5) * 0.44,
            0.54,
            -0.65 + (k >> 1) * 0.5,
            0.42,
            0.56,
            0.42,
            hex('#a8683f'),
            6,
          ).put('can', ((k % 2) - 0.5) * 0.44, 0.7, -0.65 + (k >> 1) * 0.5, 0.45, 0.07, 0.45, C.soot, 2);
      else if (c.load === 1)
        p.put('puff', 0, 0.82, -0.4, 1.05, 0.9, 1.4, hex('#ecc354'), 7).put(
          'puff',
          0.1,
          1.16,
          -0.5,
          0.7,
          0.5,
          0.9,
          hex('#f6d876'),
          7,
        );
      else if (c.load === 2)
        for (let k = 0; k < 5; k++)
          p.put(
            'box',
            ((k % 2) - 0.5) * 0.44,
            0.54 + (k > 3 ? 0.42 : 0),
            -0.72 + ((k % 4) >> 1) * 0.5,
            0.42,
            0.42,
            0.42,
            k % 3 ? C.cream : C.gold,
            11,
            k * 0.2,
          );
      else
        for (let k = 0; k < 9; k++)
          p.put(
            'bead',
            ((k % 3) - 1) * 0.27,
            0.7 + (k > 5 ? 0.16 : 0),
            -0.8 + ((k / 3) | 0) * 0.32,
            0.34,
            0.3,
            0.34,
            k % 2 ? hex('#ff8a3c') : hex('#f5a53c'),
            2,
          );
      p.put('who', 0, 0.58, 0.42, 1.05, 1.05, 1.05, CLOTHES[(i * 3 + 1) % 8], 20, 0, 0, 0, 30, (i * 0.3) % 1)
        .put('can', 0, 1.46, 0.42, 0.5, 0.05, 0.5, hex('#f0cf7a'), 2)
        .put('can', 0, 1.49, 0.42, 0.27, 0.14, 0.27, hex('#f0cf7a'), 2);
      p.home();
      if (dt && this.r() < dt * 3)
        this.puff(x, y + 0.1, z, { s: 0.22, c: C.wool, life: 0.7, v: V(0, 0.4, 0) });
    }
    for (const c of this.land.cranes) {
      if (!near(c.x, c.z)) continue;
      const on = clamp((w.age(c.id) - c.t) / 0.3);
      if (!on) continue;
      const h = c.h * on,
        k = 0.5 + 0.5 * Math.sin(t * 0.35 + c.ph),
        a = mix(c.a0, c.a1, smooth(0, 1, k)),
        drop = 1.2 + (h - 2.6) * (0.5 + 0.5 * Math.sin(t * 0.7 + c.ph * 2)) * 0.7,
        L = hex('#c98d52');
      p.put('box', c.x, c.y, c.z, 1.5, 0.3, 1.5, C.wood, 6).put('box', c.x, c.y, c.z, 0.34, h, 0.34, L, 6);
      for (const [i, j] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        this.rod([c.x + i * 0.7, c.y + 0.2, c.z + j * 0.7], [c.x, c.y + 2, c.z], 0.12, C.wood, 6);
      p.at(c.x, c.y + h, c.z, a);
      p.put('box', 0, 0, c.r / 2 - 0.6, 0.26, 0.26, c.r + 1.4, L, 6)
        .put('box', 0, 0, 0, 0.22, 1.2, 0.22, L, 6)
        .put('box', 0, -0.34, -1.1, 0.7, 0.6, 0.5, C.grey, 3)
        .put('can', 0, 0.1, c.r, 0.3, 0.14, 0.3, C.darkwood, 6, 0, 0, Math.PI / 2)
        .put('box', 0, -drop, c.r, 0.04, drop, 0.04, C.cream, 2)
        .put('box', 0, -drop - 0.7, c.r, 0.8, 0.7, 0.8, hex(c.c), c.crate ? 6 : 3);
      p.home();
      this.rod(
        [c.x, c.y + h + 1.15, c.z],
        [c.x + Math.sin(a) * (c.r - 0.4), c.y + h + 0.25, c.z + Math.cos(a) * (c.r - 0.4)],
        0.05,
        C.cream,
      );
      this.rod(
        [c.x, c.y + h + 1.15, c.z],
        [c.x - Math.sin(a) * 1.1, c.y + h + 0.25, c.z - Math.cos(a) * 1.1],
        0.05,
        C.cream,
      );
    }
  }
  /* the thump of each storey, the fountain, the belt of letter tiles, a sledge */
  yard(dt, t, near) {
    const S = this.land.spots,
      p = this.pen,
      w = this.w,
      r = this.r;
    for (const h of this.thuds)
      if (!h.done) {
        const [id, at, x, y, z, q] = h.a,
          a = w.age(id);
        if (a < at) continue;
        h.done = true;
        if (a > at + 1 || !dt) continue;
        for (let i = 0; i < 12; i++) {
          const e = (i / 12) * TAU;
          this.puff(x + Math.cos(e) * q, y + 0.2, z + Math.sin(e) * q, {
            v: V(Math.cos(e) * 2.4, 0.7 + r(), Math.sin(e) * 2.4),
            s: 0.5 + r() * 0.5,
            c: C.wool,
            life: 0.7 + r() * 0.5,
          });
        }
        this.cheer(x, z, 9);
      }
    if (S.water && dt && near(S.water[0], S.water[2]) && w.age(0) > 1.8 && r() < dt * 26) {
      const a = r() * TAU;
      this.puff(...S.water, {
        v: V(Math.cos(a) * 1.1, 2.6, Math.sin(a) * 1.1),
        s: 0.17,
        c: r() < 0.5 ? C.white : C.sky,
        life: 0.75,
        g: -8,
        grow: 0,
        kind: 2,
      });
    }
    if (S.belt && near(S.belt[0], S.belt[2]) && w.age(1) > 1.5)
      for (let i = 0; i < 4; i++) {
        const k = (t * 0.16 + i / 4) % 1;
        p.put(
          'box',
          S.belt[0],
          S.belt[1] + (k > 0.94 ? -(k - 0.94) * 6 : 0),
          mix(S.belt[2], S.belt[3], k),
          0.54,
          0.54,
          0.54,
          i % 2 ? C.gold : C.cream,
          11,
        );
      }
    if (S.sled && near(...S.sled[0]) && w.age(3) > 2) {
      const [A, B] = S.sled,
        k = (t * 0.16) % 1,
        q = k < 0.3 ? (k / 0.3) ** 1.6 : k < 0.4 ? 1 : 1 - (k - 0.4) / 0.6,
        x = mix(A[0], B[0], q),
        z = mix(A[1], B[1], q),
        y = mix(heightAt(...A), 1, q);
      this.sy =
        this.sy == null
          ? y
          : Math.max(
              groundAt(x, z),
              this.sy + (Math.max(y, groundAt(x, z)) - this.sy) * Math.min(1, dt * 12 || 1),
            );
      const a = Math.atan2(B[0] - A[0], B[1] - A[1]) + (k > 0.4 ? Math.PI : 0);
      const d = k < 0.4;
      p.at(x, this.sy, z, a, 1, k < 0.3 ? 0.3 : 0)
        .put('box', 0, d ? 0.1 : 1.02, 0, 0.5, 0.1, 1, C.red, 6)
        .put(
          'who',
          0,
          0,
          d ? -0.1 : 0,
          0.95,
          0.95,
          0.95,
          C.gold,
          20,
          0,
          0,
          0,
          d ? 32 : 20 + ((t * 5) % TAU),
          0.2,
        );
      p.home();
    }
  }
  /* what you have built */
  rebuild() {
    if (this.made) {
      this.scene.remove(this.made.group);
      this.made.group.children.forEach((m) => {
        m.geometry.dispose();
        m.dispose();
      });
    }
    const I = (this.made = new Island(4, 0)),
      seen = new Set();
    for (const b of this.mine) {
      I.now = b.t;
      const R = rng(Math.round(b.x * 31 + b.z * 17) || 5);
      if (b.land)
        for (let i = -2; i <= 2; i++)
          for (let j = -2; j <= 2; j++)
            if (Math.abs(i) + Math.abs(j) < 4) {
              const k = `${b.x + i},${b.z + j}`;
              if (seen.has(k)) continue;
              seen.add(k);
              const e = Math.abs(i) + Math.abs(j) > 2;
              I.put(
                'box',
                b.x + i,
                -1.4,
                b.z + j,
                1,
                e ? 1.9 : 2.4,
                1,
                e ? '#f5dfa9' : ['#8cc957', '#9fd463'][(i + j) & 1],
                e ? 1 : 0,
                (Math.abs(i) + Math.abs(j)) * 0.07,
              );
            }
      const y = b.y,
        L = b.n;
      if (L === 0) tree(I, b.x, b.z, y, 1.3, b.land ? 'tall' : 'blossom', 0.5, R);
      else if (L < 3)
        house(I, b.x, b.z, y, {
          w: 1.9 + (L - 1) * 0.5,
          d: 2.2 + (L - 1) * 0.4,
          h: 1.2 + (L - 1) * 1.3,
          roof: ['#ff6b5e', '#3f63d8', '#ffcf56', '#8a5bc7'][(R() * 4) | 0],
          wall: '#fff3ee',
          t: 0,
          turn: R() < 0.5,
          beam: L > 1,
          r: R,
          mark: false,
        });
      else if (L === 3) {
        tower(I, b.x, b.z, y, 1.1, 4.6, { t: 0, flagged: '#ff5a5f' });
        stamp(b.x - 1.1, b.z - 1.1, b.x + 1.1, b.z + 1.1, y + 1);
      } else {
        tower(I, b.x, b.z, y, 1.5, 6.4, { t: 0, flagged: '#ffd257', roof: '#ff6b5e' });
        for (const [a, c] of [
          [-1.7, 0.6],
          [1.6, -0.8],
          [0.7, 1.7],
        ])
          tower(I, b.x + a, b.z + c, y, 0.7, 3 + a * 0.5, { t: 0.15 });
      }
    }
    this.scene.add(I.done());
    if (this.w.save) this.w.save(this.mine.map((b) => [b.x, b.z, b.n, b.land ? 1 : 0, b.y]));
  }
  build(p, quiet) {
    const near = this.mine.filter((b) => Math.hypot(b.x - p.x, b.z - p.z) < 1.9)[0],
      t = this.t;
    if (near) {
      near.n = near.n >= 4 ? 1 : near.n + 1;
      near.t = t;
      this.dust(near.x, near.y + 0.4, near.z, 10);
      this.cheer(near.x, near.z, 9);
      this.rebuild();
      return near;
    }
    const x = Math.round(p.x) + 0.5,
      z = Math.round(p.z) + 0.5,
      g = groundAt(x, z);
    if (this.mine.length > 70) this.mine.shift();
    if (g < 0.1) {
      const b = { x: Math.round(p.x), z: Math.round(p.z), y: 1, n: 0, land: true, t };
      for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++)
          if (Math.abs(i) + Math.abs(j) < 4)
            stamp(
              b.x + i - 0.5,
              b.z + j - 0.5,
              b.x + i + 0.5,
              b.z + j + 0.5,
              Math.abs(i) + Math.abs(j) > 2 ? 0.5 : 1,
              true,
            );
      this.mine.push(b);
      measured();
      for (let i = 0; i < 16; i++)
        this.puff(x, 0.3, z, {
          v: V((this.r() - 0.5) * 5, 3 + this.r() * 3, (this.r() - 0.5) * 5),
          s: 0.45,
          c: C.white,
          life: 0.9,
          g: -9,
          kind: 21,
        });
      this.rebuild();
      return b;
    }
    if (heightAt(x, z) > g + 0.6) {
      this.cheer(x, z, 12);
      this.dust(p.x, p.y, p.z, 5, C.pink);
      return null;
    }
    const b = { x, z, y: g, n: 1, t };
    this.mine.push(b);
    stamp(x - 1, z - 1, x + 1, z + 1, g + 1.2);
    lamp(x + 1.6, z + 1.6, 4, 0.8);
    touched();
    this.dust(x, g + 0.3, z, 9);
    this.cheer(x, z, 8);
    this.rebuild();
    return b;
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
  storm(p) {
    const s = { x: p.x, z: p.z, t: this.t, hit: false };
    this.storms.push(s);
    if (this.storms.length > 4) this.storms.shift();
    const b = U.uRain.value;
    b[(this.rainN = (this.rainN || 0) + 1) % 4].set(p.x, p.z, 7, this.t + 0.5);
  }
  burn(x, z, r = 3) {
    U.uBurn.value[(this.burnN = (this.burnN || 0) + 1) % 6].set(x, z, r, this.t);
    this.burns.push({ x, z, r, t: this.t });
    if (this.burns.length > 6) this.burns.shift();
    const hit = this.mine.filter((b) => Math.hypot(b.x - x, b.z - z) < r * 0.8 && b.n > 0);
    if (hit.length) {
      for (const b of hit) {
        b.n = b.land ? 0 : Math.max(1, b.n - 1);
        b.t = this.t + 0.6;
      }
      this.rebuild();
    }
  }
  strike(p) {
    const d = this.dragon;
    d.mode = 'strike';
    d.aim = V(p.x, Math.max(p.y, 0.5), p.z);
    d.fire = 0;
    d.since = this.t;
  }

  /* the bomb that is the studio's mark, and the word it hits */
  home(c, long) {
    const w = this.word,
      wait = c.k >= w.first && !long;
    return [
      w.x + (c.k + 0.5) * w.pitch + (wait ? w.gap : 0),
      w.y + w.size / 2 + (wait ? 0.38 : 0),
      w.z - 0.36,
    ];
  } // the middle of a tile. the late ones wait on their cart until the bang
  reset() {
    const w = this.word;
    w.state = 'short';
    w.next = 'long';
    w.t = 0;
    for (const c of w.cells) {
      c.p.set(...this.home(c, false));
      c.v.set(0, 0, 0);
      c.a = [0, 0, 0];
      c.w = [0, 0, 0];
    }
    this.bomb.size = 1;
    this.bomb.high = 0;
  }
  light() {
    this.w.rung = true;
    if (this.bomb.lit || this.word.state === 'fly' || this.bomb.high > 0.5) return;
    this.bomb.lit = true;
    this.bomb.t = 0;
  }
  bang() {
    const [x, y, z] = this.land.spots.bomb,
      w = this.word;
    this.bomb.lit = false;
    this.bomb.size = 0;
    this.bomb.gone = this.t;
    w.next = w.state === 'long' ? 'short' : 'long';
    w.state = 'fly';
    w.t = 0;
    this.w.shake = 1;
    U.uRing.value.set(x, z, this.t, 13);
    this.cheer(x, z, 26);
    for (let i = 0; i < 60; i++) {
      const a = this.r() * TAU,
        q = this.r();
      this.puff(x + Math.cos(a) * 3 * q, y + 1 + this.r() * 3.5, z + Math.sin(a) * 3 * q, {
        v: V(Math.cos(a) * (3 + 9 * q), 2 + this.r() * 9, Math.sin(a) * (3 + 9 * q)),
        s: 1 + this.r() * 1.7,
        c: i % 3 ? [C.orange, C.gold, C.red][i % 3] : C.ivory,
        life: 0.7 + this.r() * 0.7,
        g: -4,
        kind: i % 3 ? 22 : 21,
      });
      if (i < 34)
        this.puff(x + Math.cos(a) * 3, y + this.r() * 2, z + Math.sin(a) * 3, {
          v: V(Math.cos(a) * (4 + 6 * this.r()), 1 + this.r() * 6, Math.sin(a) * (4 + 6 * this.r())),
          s: 1 + this.r() * 1.5,
          c: i % 2 ? C.soot : C.smoke,
          life: 2 + this.r() * 1.6,
        });
    }
    for (let i = 0; i < 40; i++) {
      const a = this.r() * TAU;
      this.puff(x, y + 2, z, {
        v: V(Math.cos(a) * (2 + this.r() * 8), 10 + this.r() * 10, Math.sin(a) * (2 + this.r() * 8)),
        s: 0.34,
        c: [C.orange, C.ivory, hex('#c0f79e'), C.ink][i % 4],
        life: 2.6,
        g: -14,
        grow: 0,
        kind: 2,
      });
    }
    for (const c of w.cells) {
      const dx = c.p.x - x,
        dz = c.p.z - z,
        d = Math.hypot(dx, dz);
      c.v.set((dx / d) * (1.5 + this.r() * 3), 13 + this.r() * 7, (dz / d) * (0.5 + this.r() * 2.5));
      c.w = [(this.r() - 0.5) * 9, (this.r() - 0.5) * 7, (this.r() - 0.5) * 9];
    }
  }

  tick(dt, view) {
    const t = (this.t += dt),
      { pen, land, r } = this,
      S = land.spots,
      near = (x, z, m = 1) =>
        Math.abs(x - z - (view.x - view.z)) < view.wide * m &&
        Math.abs(x + z - (view.x + view.z)) < view.deep * m;
    pen.wipe();
    /* people */
    for (const q of this.people) {
      const p = q.p;
      if (dt) {
        let run = 1;
        for (const b of this.burns)
          if (t - b.t < 5 && q.X != null && Math.hypot(q.X - b.x, q.Z - b.z) < 9) run = 3.2;
        q.s += q.v * dt * run;
        if (p.skate) q.s = (q.s + p.len) % p.len;
        else {
          if (q.s < 0) {
            q.s = 0;
            q.v *= -1;
          }
          if (q.s > p.len) {
            q.s = p.len;
            q.v *= -1;
          }
        }
        q.hop = Math.max(0, q.hop - dt * 0.9);
        q.go = run;
      }
      const [X, Z, a] = this.along(p, q.s, q.off * Math.sign(q.v));
      q.X = X;
      q.Z = Z;
      if (!near(X, Z)) continue;
      const on = clamp((this.w.born(X, Z) - q.on) / 0.2);
      if (!on) continue;
      const g = p.y ?? groundAt(X, Z);
      if (g < 0.2) continue;
      q.y += (g - q.y) * (dt ? Math.min(1, dt * 9) : 1);
      if (Math.abs(q.y - g) > 3) q.y = g;
      const ph = t * 8 * Math.abs(q.v) * q.go + q.k * 7,
        y =
          q.y +
          (q.hop > 0
            ? Math.abs(Math.sin(q.hop * 9)) * 0.55 * Math.min(1, q.hop)
            : p.skate
              ? 0
              : Math.abs(Math.sin(ph)) * 0.05),
        s = q.big * 1.12 * on,
        ry = a + (q.v < 0 ? Math.PI : 0),
        up = q.load === 0 || q.load === 1;
      pen.put(
        'who',
        X,
        y,
        Z,
        s,
        s,
        s,
        q.c,
        20,
        ry,
        p.skate ? 0.16 : 0,
        0,
        q.hop > 0 || up ? 20 + (ph % TAU) : p.skate ? 50 : (ph % TAU) + 0.001,
        q.skin,
      );
      if (q.hat >= 0) this.hat(X, y, Z, s, q.hat, q.c);
      if (p.guard)
        pen
          .put('can', X + 0.24, y, Z + 0.16, 0.05, 1.5, 0.05, C.gold, 2)
          .put('cone', X, y + 0.86 * s, Z, 0.32, 0.3, 0.32, C.gold, 2);
      else if (q.load === 0) pen.put('box', X, y + 0.98 * s, Z, 0.56, 0.34, 0.46, C.wood, 6, ry);
      else if (q.load === 1) {
        pen.put('can', X, y + 0.98 * s, Z, 0.56, 0.16, 0.56, C.wood, 6);
        for (let i = 0; i < 4; i++)
          pen.put(
            'bead',
            X + Math.cos(i * 1.6) * 0.13,
            y + 1.17 * s,
            Z + Math.sin(i * 1.6) * 0.13,
            0.2,
            0.2,
            0.2,
            i % 2 ? C.red : C.gold,
            2,
          );
      } else if (q.load === 2) {
        pen.put('can', X + 0.24, y + 0.3, Z, 0.045, 1.3, 0.045, C.darkwood, 2);
        pen.put('box', X + 0.5, y + 1.24, Z, 0.5, 0.32, 0.05, q.c, 9, 0, 0, 0, 0.05);
      }
    }
    this.folk(dt, t, near);
    this.wheels(dt, t, near);
    this.yard(dt, t, near);
    if (S.king && near(S.king[0], S.king[2])) {
      const [x, y, z] = S.king,
        on = clamp((this.w.born(x, z) - 1.5) / 0.25),
        h = Math.abs(Math.sin(t * 3)) * 0.06 + (this.kingT > t ? Math.abs(Math.sin(t * 9)) * 0.4 : 0),
        s = 1.3 * on;
      if (on) {
        pen
          .put('who', x, y + h, z, s * 1.15, s, s * 1.1, C.red, 20, 0.5, 0, 0, 20 + ((t * 5) % TAU), 0.1)
          .put('can', x, y + 0.9 * s + h, z, 0.34, 0.2, 0.34, C.gold, 2)
          .put('box', x - 0.1, y + 0.1 + h, z - 0.24, 0.6, 0.9 * s, 0.06, C.deep, 9, 0.5);
        for (let i = 0; i < 4; i++)
          pen.put(
            'cone',
            x + Math.cos(i * 1.57) * 0.13,
            y + 0.9 * s + h + 0.18,
            z + Math.sin(i * 1.57) * 0.13,
            0.1,
            0.16,
            0.1,
            C.gold,
            2,
          );
      }
    }
    /* sheep, birds, boats */
    for (const s of this.sheep) {
      if (dt) {
        s.wait -= dt;
        s.hop = Math.max(0, s.hop - dt * 1.4);
        if (s.wait < 0) {
          const a = r() * TAU,
            x = s.x + Math.cos(a) * 2.4,
            z = s.z + Math.sin(a) * 2.4;
          s.wait = 2 + r() * 6;
          if (groundAt(x, z) === 1 && heightAt(x, z) < 1.1) {
            s.X = x;
            s.Z = z;
            s.a = Math.atan2(x - s.x, z - s.z);
          }
        }
        const d = Math.hypot(s.X - s.x, s.Z - s.z);
        if (d > 0.05) {
          s.x += ((s.X - s.x) / d) * dt * 0.8;
          s.z += ((s.Z - s.z) / d) * dt * 0.8;
          s.go = 1;
        } else s.go = 0;
      }
      if (!near(s.x, s.z) || this.w.born(s.x, s.z) < 1.6) continue;
      pen
        .at(
          s.x,
          1 +
            Math.abs(Math.sin(s.hop * 6)) * 0.8 * s.hop +
            (s.go ? Math.abs(Math.sin(t * 9 + s.x)) * 0.06 : 0),
          s.z,
          s.a,
          0.95,
        )
        .put('puff', 0, 0.5, 0, 0.72, 0.62, 0.95, C.wool, 7)
        .put('bead', 0, 0.62, 0.52, 0.34, 0.36, 0.4, C.face, 20);
      for (const [a, b] of [
        [-0.2, 0.28],
        [0.2, 0.28],
        [-0.2, -0.28],
        [0.2, -0.28],
      ])
        pen.put('can', a, 0, b, 0.1, 0.3, 0.1, C.face, 20);
      pen.home();
    }
    {
      const a = t * 0.06,
        bx = view.x + Math.cos(a) * 20,
        bz = view.z + Math.sin(a * 1.3) * 20,
        h = Math.atan2(-Math.sin(a), 1.3 * Math.cos(a * 1.3));
      for (const b of this.birds) {
        const f = Math.sin(t * 7 + b.ph),
          x = bx - Math.sin(h) * b.i * 0.75 + Math.cos(h) * b.i * b.side * 0.75,
          z = bz - Math.cos(h) * b.i * 0.75 - Math.sin(h) * b.i * b.side * 0.75,
          o = V(x, 11 + 0.3 * Math.sin(t + b.ph), z),
          fw = V(Math.sin(h), 0, Math.cos(h));
        for (const s of [-1, 1]) {
          const out = V(Math.cos(h) * s, f * 0.6, -Math.sin(h) * s).normalize();
          pen.span('gable', o, fw, out, fw.clone().cross(out), 0.26, 0.55, 0.04, C.white, 24);
        }
      }
    }
    for (const [i, [x, z, rx, rz, v, ph]] of this.boats.entries()) {
      const a = t * v + ph,
        X = x + Math.cos(a) * rx,
        Z = z + Math.sin(a) * rz;
      if (!near(X, Z) || heightAt(X, Z) > 0) continue;
      this.boat(X, Z, Math.atan2(-Math.sin(a) * rx * v, Math.cos(a) * rz * v), 0.8, CLOTHES[i % 6]);
    }
    for (const [i, [x, z]] of S.ships.entries())
      if (near(x, z) && this.w.age(2) > 0.5)
        this.ship(x, z, i, this.w.lift?.[i] || 0, smooth(0.5, 1.7, this.w.age(2) - i * 0.2));
    if (near(0, -28, 1)) {
      const k = (t % 13) / 5,
        X = this.w.narrow ? -9 : -2.6,
        Z = this.w.narrow ? -29 : -26.6;
      if (k < 1) {
        const y = Math.sin(k * Math.PI) * 3.1 - 2.1,
          a = 0.8;
        pen
          .at(X + k * 3, y, Z - k * 1.4, 2, 0.8, mix(-0.4, 0.5, k))
          .put('puff', 0, 0, 0, 2.7, 2.1, 5.6, C.whale, 24)
          .put('puff', 0, -0.22, 0.55, 2.6, 1.8, 4.9, hex('#c9d8ee'), 24)
          .put('puff', 0, 0.1, -2.7, 1.1, 0.8, 2.2, C.whale, 24);
        for (const s of [-1, 1])
          pen
            .put('bead', s * 1.12, 0.16, 1.35, 0.22, 0.26, 0.26, C.white, 22)
            .put('bead', s * 1.2, 0.16, 1.4, 0.14, 0.17, 0.15, C.ink, 22)
            .put('puff', s * 0.85, 0.3 + 0.15 * Math.sin(t * 2), -3.8, 1.7, 0.22, 0.95, C.whale, 24, s * -0.5)
            .put('puff', s * 1.5, -0.5, 0.6, 0.9, 0.2, 0.6, C.whale, 24, 0, 0, s * -0.5);
        pen.home();
        if (dt && k > 0.3 && k < 0.6 && r() < 0.6)
          this.puff(X + k * 3 + a, y + 1.4, Z - k * 3 - a, {
            v: V(r() - 0.5, 5 + r() * 2, r() - 0.5),
            s: 0.4,
            c: C.white,
            life: 1,
            g: -8,
          });
      }
    }
    /* machines */
    if (S.mill && near(...[S.mill[0], S.mill[1]])) {
      const [x, z] = S.mill;
      const on = clamp((this.w.age(0) - 1.5) / 0.3);
      if (on) {
        pen.at(x, 4.9, z + 1.2, 0, on, 0, t * 0.7).put('bead', 0, 0, 0, 0.4, 0.4, 0.4, C.gold, 2);
        pen.home();
        for (let i = 0; i < 4; i++) {
          pen
            .at(x, 4.9, z + 1.2, 0, on, 0, t * 0.7 + (i * Math.PI) / 2)
            .put('box', 0, 0, 0, 0.12, 2.9, 0.08, C.darkwood, 6)
            .put('box', 0.32, 0.7, 0, 0.6, 2.1, 0.05, C.cream, 6);
        }
        pen.home();
      }
    }
    if (S.clock && near(S.clock[0], S.clock[2], 1.2) && this.w.age(1) > 1.4) {
      const [x, y, z] = S.clock,
        a = Math.floor(t * 1.4) * 0.7 + 0.7 * smooth(0, 0.25, (t * 1.4) % 1) + (this.bomb.lit ? t * 9 : 0);
      for (let i = 0; i < 3; i++) {
        pen
          .at(x + 0.08, y, z, Math.PI / 2, 1, 0, a + (i * Math.PI) / 3)
          .put('box', 0, -0.78, 0, 0.24, 1.56, 0.08, i ? C.ink : C.orange, 2);
      }
      pen.home();
    }
    if (S.light && near(S.light[0], S.light[2], 2) && this.w.age(2) > 1.8 && U.uNight.value > 0.4) {
      const a = t * 0.5,
        o = V(...S.light);
      this.w.beam.position.copy(o);
      this.w.beam.rotation.y = a;
      this.w.beam.visible = true;
    } else this.w.beam.visible = false;
    if (dt)
      for (const [x, y, z, big] of land.smoke)
        if (r() < dt * (big ? 3 : 0.7) && near(x, z) && this.w.born(x, z) > 2.2)
          this.puff(x, y, z, {
            v: V(0.5 + r() * 0.3, big ? 1.6 : 0.9, -0.2),
            s: big ? 0.8 : 0.26,
            c: big ? C.soot : C.smoke,
            life: big ? 3.4 : 2.6,
            kind: 21,
          });
    if (near(S.bomb[0], S.bomb[2], 1.5)) this.works(dt, t);
    this.fly(dt, t, view);
    this.weather(dt, t, near);
    for (const f of this.flowers)
      if (near(f.x, f.z)) {
        const k = smooth(0, 0.5, t - f.t),
          s = k * f.s;
        pen
          .put('can', f.x, f.y, f.z, 0.06, 0.5 * s, 0.06, C.green, 2)
          .put('bead', f.x, f.y + 0.58 * s, f.z, 0.34 * s, 0.26 * s, 0.34 * s, f.c, 2, 0, 0, 0, 0.02)
          .put('bead', f.x + 0.04, f.y + 0.68 * s, f.z + 0.04, 0.14 * s, 0.12 * s, 0.14 * s, C.gold, 2);
      }
    /* smoke, sparks, dust */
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
        pen.put(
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
    /* lanterns let go at night */
    if (U.uNight.value < 0.2) this.full = false;
    else if (U.uNight.value > 0.5 && !this.full) {
      this.full = true;
      for (let i = 0; i < (this.w.phone ? 46 : 74); i++) {
        const a = r() * 2 - 1,
          b = r() * 2 - 1,
          h = 3 + r() * 21,
          X = view.x + a * view.half * 1.1 - b * view.half * 0.9,
          Z = view.z - a * view.half * 1.1 - b * view.half * 0.9;
        this.lanterns.push({ x: X, y: h, z: Z, s: 0.4 + r() * 0.24, k: r() * 9, t: 3 });
      }
    } // the sky is already full of them when you get there
    if (U.uNight.value > 0.5) {
      if (dt && this.lanterns.length < (this.w.phone ? 90 : 170) && r() < dt * 14) {
        const q = land.lamps[(r() * land.lamps.length) | 0];
        if (near(q[0], q[2]))
          this.lanterns.push({ x: q[0], y: q[1], z: q[2], s: 0.34 + r() * 0.2, k: r() * 9, t: 0 });
      }
    }
    n = 0;
    for (const l of this.lanterns) {
      if (dt) {
        l.t += dt;
        l.y += dt * (0.7 + l.s);
        l.x += dt * (0.35 + 0.3 * Math.sin(t * 0.4 + l.k));
        l.z -= dt * 0.2;
      }
      if (l.y < 44 && U.uNight.value > 0.2) {
        this.lanterns[n++] = l;
        const s = l.s * smooth(0, 1, l.t) * 1.3;
        pen
          .put('box', l.x, l.y, l.z, s, s * 1.3, s, C.gold, 8, l.k)
          .put(
            'pyr' in pen.bags ? 'pyr' : 'cone',
            l.x,
            l.y + s * 1.3,
            l.z,
            s * 1.1,
            s * 0.4,
            s * 1.1,
            C.gold,
            8,
            l.k,
          );
      }
    }
    this.lanterns.length = n;
    this.clouds(dt, t, view, near);
    pen.sent();
  }
  /* the clouds that carry the words: they sit in front of everything, right under the text wherever it is on the page */
  carry(list, eye, W, H, t) {
    const p = this.sky,
      k = (2 * eye.half) / H,
      ox = (eye.off[0] + 0.5) * W,
      oy = (eye.off[1] + 0.5) * H,
      c = C.cloud;
    p.wipe();
    for (const [i, b] of list.entries()) {
      const w = b.w,
        h = b.h,
        R = clamp(Math.min(w, h) * 0.26, 18, W < H ? 30 : 36),
        nx = Math.max(2, Math.ceil(w / (R * 1.05))),
        ny = Math.max(1, Math.ceil(h / (R * 1.05)));
      for (let y = 0; y <= ny; y++)
        for (let x = 0; x <= nx; x++) {
          const n = x * 7.3 + y * 13.7 + i * 5.1,
            e = x === 0 || x === nx || y === 0 || y === ny,
            sz = R * (e ? 1.06 + 0.42 * Math.sin(n * 2.1) : 1.5) * b.k,
            X = b.x + (w * x) / nx + (e ? Math.sin(n) * R * 0.16 : 0) + Math.sin(t * 0.4 + n) * R * 0.035,
            Y =
              b.y +
              (h * y) / ny +
              (e ? Math.cos(n * 1.7) * R * 0.14 : 0) +
              Math.sin(t * 0.31 + n * 2) * R * 0.035,
            o = (this.o ??= new T.Vector3());
          o.copy(eye.to)
            .addScaledVector(VIEW.r, (X - W + ox) * k - (ox - W / 2) * 0)
            .addScaledVector(VIEW.u, -(Y - H + oy) * k)
            .addScaledVector(VIEW.d, 130 - (e ? sz * k * 0.8 : 0) + Math.sin(n * 3) * 0.2);
          const s = sz * 2 * k;
          p.put('puff', o.x, o.y, o.z, s * 1.12, s * 0.92, s * 1.12, c, e ? 23 : 25);
        }
    }
    p.sent();
  }
  boat(x, z, a, s, c) {
    const b = Math.sin(this.t * 1.5 + x) * 0.07;
    this.pen
      .at(x, b, z, a, s, b * 0.6, b)
      .put('box', 0, -0.2, 0, 1.1, 0.7, 2.2, C.wood, 6)
      .put('gable', 0, -0.2, 1.1, 1.1, 0.9, 0.7, C.wood, 6, 0, Math.PI / 2)
      .put('box', 0, 0.46, -0.1, 1.2, 0.1, 2.4, C.cream, 2)
      .put('can', 0, 0.4, 0.2, 0.1, 2.6, 0.1, C.darkwood, 2)
      .put('box', 0.06, 0.9, -0.35, 0.06, 1.9, 1.2, c, 9, 0, 0, 0, 0.03)
      .put('who', 0, 0.3, -0.8, 1.1, 1.1, 1.1, C.navy, 20, 0, 0, 0, 30, 0.4);
    this.pen.home();
  }
  ship(x, z, i, lift, on) {
    if (!on) return;
    const t = this.t,
      b = Math.sin(t * 1.1 + i * 2) * 0.09,
      c = [CLOTHES[0], C.blue, C.gold][i],
      p = this.pen;
    p.at(
      x - 0.4 - (1 - on) * 9,
      b - 0.1 + lift * 0.7,
      z,
      Math.PI / 2,
      0.98 * Math.min(1, on * 3),
      -lift * 0.14 + Math.sin(t * 0.8 + i) * 0.02,
      Math.sin(t * 0.9 + i) * 0.035,
    );
    p.put('box', 0, -0.4, 0, 2.2, 1.5, 5, C.wood, 6)
      .put('gable', 0, -0.4, 2.5, 2.2, 1.9, 1.5, C.wood, 6, 0, Math.PI / 2)
      .put('box', 0, 0.72, 0, 2.3, 0.3, 5.1, c, 2)
      .put('box', 0, 1.05, -2, 2.3, 1.2, 1.5, C.wood, 6)
      .put('box', 0, 2.2, -2, 2.5, 0.2, 1.7, C.cream, 2)
      .put('box', 0, 1.35, -2.78, 1.4, 0.5, 0.06, C.sun, 5);
    for (const [mz, h] of [
      [1.1, 5.6],
      [-1, 6.4],
    ]) {
      p.put('can', 0, 1, mz, 0.16, h, 0.16, C.darkwood, 2);
      for (const [y0, H, wd] of [
        [1.75 + h * 0.1, h * 0.36, 3],
        [1.75 + h * 0.5, h * 0.27, 2.3],
      ]) {
        p.put('box', 0, y0 + H, mz + 0.1, wd + 0.3, 0.12, 0.12, C.darkwood, 6);
        for (let k = 0; k < 6; k++) {
          const q = (k - 2.5) / 3,
            z = mz + 0.14 + 0.42 * (1 - q * q);
          p.put('box', (q * wd) / 2, y0, z, wd / 6 + 0.03, H, 0.06, C.cream, 26, q * 1.05);
          if (wd > 2.9)
            p.put('box', (q * wd) / 2, y0, z + 0.02, wd / 6 + 0.03, H * 0.2, 0.06, c, 26, q * 1.05);
          else
            p.put('box', (q * wd) / 2, y0 + H * 0.7, z + 0.02, wd / 6 + 0.03, H * 0.3, 0.06, c, 26, q * 1.05);
        }
      }
      this.rodIn(p, [0, h + 0.9, mz], [0, 1, mz > 0 ? 3.7 : -2.9]);
      p.put('box', 0, 0.95 + h, mz - 0.5, 0.06, 0.5, 1.1 + lift, c, 9, 0, 0, 0, 0.06);
    }
    {
      const Z = 1.72,
        k = C.navy,
        Y = 3.5,
        bar = (X, y, w, h, r = 0) => p.put('box', X, y, Z, w, h, 0.06, k, 2, 0, 0, r);
      if (i === 0) {
        for (let j = 0; j < 7; j++) {
          const a = j * 0.78 + 0.3;
          bar(Math.cos(a) * 0.5, Y + Math.sin(a) * 0.5 - 0.13, 0.16, 0.42, a);
        }
        p.put('gable', 0.56, Y + 0.02, Z, 0.46, 0.34, 0.06, k, 2, 0, 0, Math.PI);
      } else if (i === 1)
        for (const s of [-1, 1]) {
          bar(s * 0.3, Y + 0.3, 0.26, 0.13);
          bar(s * 0.3, Y - 0.5, 0.26, 0.13);
          bar(s * 0.42, Y + 0.02, 0.13, 0.32);
          bar(s * 0.42, Y - 0.45, 0.13, 0.32);
          bar(s * 0.53, Y - 0.13, 0.18, 0.15);
        }
      else {
        for (let j = 0; j < 4; j++) bar(-0.66 + j * 0.44, Y - 0.5, 0.28, [0.35, 0.75, 0.55, 1.05][j]);
        bar(0, Y - 0.62, 1.9, 0.1);
      }
    } // each sail says what the talk was about
    p.put('who', 0.4, 0.87, 0.4, 1, 1, 1, CLOTHES[i + 1], 20, 1.2, 0, 0, 20 + ((t * 4) % TAU), 0.3 * i)
      .put('who', -0.4, 2.3, -2, 1, 1, 1, C.navy, 20, 0.4, 0, 0, 50, 0.5)
      .put('can', -0.4, 3.22, -2, 0.4, 0.12, 0.4, C.ink, 2);
    for (const s of [-1, 1])
      for (const q of [-1.4, 0, 1.4]) p.put('box', s * 1.12, 0.2, q, 0.06, 0.32, 0.36, C.ink, 2);
    p.home();
  }
  works(dt, t) {
    const p = this.pen,
      b = this.bomb,
      w = this.word,
      [x, y, z] = this.land.spots.bomb,
      age = this.w.age(1),
      k = 2.45,
      up = smooth(1.1, 1.45, age);
    if (!up) return;
    if (dt) {
      if (!b.size && t - b.gone > 1.5) {
        b.size = 1;
        b.high = 26;
        b.fall = 0;
      }
      if (b.high > 0 || b.fall < 0) {
        b.fall += 34 * dt;
        b.high -= b.fall * dt;
        if (b.high <= 0) {
          b.high = 0;
          if (b.fall > 7) {
            b.fall *= -0.3;
            b.high = 0.01;
            this.dust(x, y, z, 12);
            this.w.shake = Math.max(this.w.shake, 0.25);
          } else b.fall = 0;
        }
      }
      if (b.lit) {
        b.t += dt;
        if (b.t > 3) this.bang();
      }
    }
    if (b.size > 0.01) {
      const e = up * (1 + (b.lit ? 0.03 * Math.sin(b.t * 30) * smooth(1.4, 3, b.t) : 0)),
        R = k * e,
        c = V(x, y + R * 0.96 + b.high, z),
        on = (a, h, out = 1.0) =>
          c
            .clone()
            .addScaledVector(VIEW.r, a * R)
            .addScaledVector(VIEW.u, h * R)
            .addScaledVector(VIEW.d, Math.sqrt(Math.max(0, 1 - a * a - h * h)) * R * out);
      p.put('ball', c.x, c.y, c.z, R * 2, R * 2, R * 2, mixc(C.ink, [0.2, 0.2, 0.27], 0.5), 24);
      const zig = [
          [-0.36, 0.56],
          [-0.6, 0.16],
          [-0.24, 0.12],
          [-0.44, -0.22],
          [-0.08, -0.24],
          [-0.26, -0.56],
        ],
        W = [0.2, 0.26, 0.27, 0.24, 0.16];
      for (let i = 1; i < zig.length; i++) {
        const A = on(...zig[i - 1], 1.01),
          B = on(...zig[i], 1.01),
          Y = B.clone().sub(A),
          L = Y.length();
        Y.normalize();
        const Z = VIEW.d.clone().addScaledVector(Y, -VIEW.d.dot(Y)).normalize(),
          X = Y.clone().cross(Z);
        p.span('box', A.addScaledVector(Y, -0.06), X, Y, Z, W[i - 1] * e, L + 0.12, 0.16, C.ivory, 22);
      }
      const n = VIEW.r.clone().multiplyScalar(0.55).addScaledVector(VIEW.u, 0.83).normalize(),
        nz = VIEW.d.clone().addScaledVector(n, -VIEW.d.dot(n)).normalize();
      p.span(
        'can',
        c.clone().addScaledVector(n, R * 0.9),
        n.clone().cross(nz),
        n,
        nz,
        1.5 * e,
        0.85 * e,
        1.5 * e,
        hex('#3b3e47'),
        2,
      );
      const f = b.lit ? 1 - smooth(0, 3, b.t) : 1,
        F = (q) =>
          c
            .clone()
            .addScaledVector(n, R * 1.2 + q * 0.85 * e)
            .addScaledVector(VIEW.r, q * q * 1.15 * e);
      for (let i = 0; i <= 8 * f; i++) {
        const q = F(i / 8);
        p.put('bead', q.x, q.y, q.z, 0.4 * e, 0.4 * e, 0.4 * e, i % 2 ? C.ivory : hex('#d9cdb4'), 2);
      }
      const tip = F(Math.max(0.05, f)),
        a = t * (b.lit ? 5 : 0.4) + 0.5;
      for (const back of [1, 0])
        for (let i = 0; i < 3; i++) {
          const q = a + (i * Math.PI) / 3,
            Y = VIEW.r.clone().multiplyScalar(Math.cos(q)).addScaledVector(VIEW.u, Math.sin(q)),
            X = Y.clone().cross(VIEW.d),
            s = (1.9 + back * 0.34) * e * (1 + (b.lit ? 0.2 * Math.sin(t * 23) : 0.04 * Math.sin(t * 2)));
          p.span(
            'box',
            tip
              .clone()
              .addScaledVector(Y, -s / 2)
              .addScaledVector(VIEW.d, 0.6 - back * 0.25),
            X,
            Y,
            VIEW.d.clone(),
            (0.36 + back * 0.34) * e,
            s,
            0.2,
            back ? C.ink : b.lit ? C.gold : C.ivory,
            22,
          );
        }
      p.put('bead', tip.x + 0.5, tip.y + 0.5, tip.z + 0.5, 0.42 * e, 0.42 * e, 0.42 * e, C.orange, 22);
      if (b.lit && dt)
        for (let i = 0; i < 2; i++)
          this.puff(tip.x, tip.y, tip.z, {
            v: V((this.r() - 0.5) * 6, this.r() * 5, (this.r() - 0.5) * 6),
            s: 0.24,
            c: C.gold,
            life: 0.5,
            g: -9,
            grow: 0,
            kind: 22,
          });
    }
    w.t += dt;
    for (const c of w.cells) {
      const extra = c.k >= w.first,
        T = w.size;
      if (dt) {
        const h = this.home(c, w.state === 'fly' ? w.next === 'long' : w.state === 'long'),
          d = 1.15 + c.k * 0.22;
        if (w.state === 'fly' && w.t < d) {
          c.v.y -= 26 * dt;
          c.p.addScaledVector(c.v, dt);
          for (let i = 0; i < 3; i++) c.a[i] += c.w[i] * dt;
          const g = groundAt(c.p.x, c.p.z) + T * 0.5;
          if (c.p.y < g) {
            c.p.y = g;
            c.v.y = Math.abs(c.v.y) * 0.4;
            c.v.x *= 0.6;
            c.v.z *= 0.6;
            c.w = c.w.map((v) => v * 0.4);
          }
          if (w.t + dt >= d) c.a = c.a.map((v) => Math.atan2(Math.sin(v), Math.cos(v)));
        } else {
          const e = 1 - Math.exp(-dt * 9);
          c.p.x += (h[0] - c.p.x) * e;
          c.p.y += (h[1] - c.p.y) * e;
          c.p.z += (h[2] - c.p.z) * e;
          for (let i = 0; i < 3; i++) c.a[i] *= 1 - e;
        }
      }
      const q = smooth(0.5 + c.k * 0.12, 0.8 + c.k * 0.12, age);
      if (!q) continue;
      p.at(c.p.x, c.p.y - (T / 2) * (1 - q), c.p.z, c.a[1], q, c.a[0], c.a[2])
        .put('box', 0, -T / 2, 0, T, T, 0.72, extra ? C.gold : C.tile, 11)
        .put(
          'box',
          0,
          -T / 2 + 0.09,
          0.02,
          T - 0.18,
          T - 0.18,
          0.72,
          extra ? hex('#ffd466') : hex('#fff9ea'),
          26,
        );
      const u = T * 0.072,
        W = Math.max(...w.letters[c.k].map((b) => b.x + b.w));
      for (const b of w.letters[c.k])
        p.put('box', (b.x + b.w / 2 - W / 2) * u, (b.y - 5) * u, 0.38, b.w * u, b.h * u, 0.1, C.letter, 26);
      p.home();
    }
    if (w.state === 'fly' && w.t > 2.9) {
      w.state = w.next;
      w.t = 0;
      this.w.onword?.();
    }
    if (w.fizz) {
      const g = smooth(1.3, 1.5, age),
        h = w.state === 'fly' ? clamp(w.t / 2.7) : 1,
        X = w.x + (w.first ? w.first - 0.5 : 1.5) * w.pitch,
        Y =
          w.y +
          (w.first ? w.size : 0) +
          4 * 8 * h * (1 - h) +
          (h === 1 ? Math.abs(Math.sin(t * 3.2)) * 0.22 : 0),
        Z = w.z - 0.36,
        S = 1.12 * g;
      if (g) {
        p.at(X, Y, Z, Math.PI / 4 + 0.25 * Math.sin(t) + (h < 1 ? w.t * 9 : 0), S)
          .put('puff', 0, 0.75, 0, 1.15, 1.5, 1.05, C.blue, 24)
          .put('puff', 0, 0.68, 0.2, 0.84, 1.1, 0.8, C.white, 24)
          .put('bead', -0.2, 1.13, 0.46, 0.24, 0.28, 0.16, C.white, 22)
          .put('bead', 0.2, 1.13, 0.46, 0.24, 0.28, 0.16, C.white, 22)
          .put('bead', -0.18, 1.13, 0.54, 0.11, 0.15, 0.08, C.ink, 22)
          .put('bead', 0.18, 1.13, 0.54, 0.11, 0.15, 0.08, C.ink, 22)
          .put('cone', 0, 0.9, 0.5, 0.26, 0.36, 0.26, C.gold, 24, 0, 1.5)
          .put('bead', -0.25, 0.03, 0.2, 0.34, 0.14, 0.5, C.gold, 24)
          .put('bead', 0.25, 0.03, 0.2, 0.34, 0.14, 0.5, C.gold, 24);
        for (const s of [-1, 1])
          p.put(
            'puff',
            s * 0.6,
            0.72,
            0,
            0.2,
            0.8,
            0.46,
            C.blue,
            24,
            0,
            0,
            s * (0.4 + 0.5 * Math.abs(Math.sin(t * (h < 1 ? 22 : 6.4)))),
          );
        p.home();
      }
    }
  }

  /* the dragon */
  fly(dt, t, view) {
    const d = this.dragon,
      w = this.w;
    if (dt) {
      const P = w.pointer,
        to = V(0, 0, 0);
      if (d.mode === 'strike') {
        const a = d.aim;
        to.set(a.x - 5, a.y + 7, a.z - 1);
        const far = d.p.distanceTo(to);
        if (far < 9 && !d.fire) {
          d.fire = t;
          this.burn(a.x, a.z, 3.4);
          this.cheer(a.x, a.z, 3);
        }
        if (d.fire && t - d.fire > 1.8) {
          d.mode = 'heel';
          d.fire = 0;
        }
      }
      if (d.mode === 'heel') {
        const a = t * 0.8;
        to.set(P ? P.x : view.x, 0, P ? P.z : view.z);
        to.x += Math.cos(a) * 6 - 4;
        to.z += Math.sin(a) * 6 - 4;
        to.y = 10 + Math.sin(t * 0.7) * 1.5;
        if (w.tool !== 'dragon') d.mode = 'roam';
      } else if (d.mode === 'roam') {
        const a = t * 0.16 + 2.4;
        to.set(
          view.x + Math.cos(a) * view.wide * 0.55 - 5,
          12 + 2 * Math.sin(t * 0.4),
          view.z + Math.sin(a * 1.31) * view.wide * 0.5 - 5,
        );
        {
          const s = (to.x - to.z) * 0.7071,
            v = to.y * 0.866 - (to.x + to.z) * 0.3536;
          let up = 0;
          for (const m of marks)
            if (s > m[0] - 5 && s < m[1] + 5 && v > m[2] - 3 && v < m[3] + 4) up = Math.max(up, m[3] + 4 - v);
          to.x -= up * 1.414;
          to.z -= up * 1.414;
        }
        if (w.tool === 'dragon') d.mode = 'heel';
      }
      const go = d.mode === 'roam' ? 9 : d.mode === 'heel' ? 15 : 24,
        want = to.sub(d.p),
        L = want.length();
      want.multiplyScalar((go * Math.min(1, L / 3 + 0.5)) / (L || 1));
      d.v.lerp(want, 1 - Math.exp(-dt * (d.mode === 'roam' ? 0.9 : 2.4)));
      if (d.v.length() < 4) d.v.setLength(4);
      d.p.addScaledVector(d.v, dt);
      if (d.p.distanceTo(view.p) > 160) d.p.copy(view.p).add(V(-view.wide * 0.7, 16, -view.wide * 0.7));
      d.wing += dt * (d.mode === 'roam' ? 4.4 : 7);
      const T0 = d.trail;
      if (d.p.distanceTo(T0[0]) > 12)
        for (let i = 0; i < T0.length; i++) T0[i].copy(d.p).addScaledVector(d.v, (-i * 0.3) / d.v.length());
      while (d.p.distanceTo(T0[0]) > 0.3) {
        const q = T0.pop();
        q.copy(T0[0]).add(d.p.clone().sub(T0[0]).setLength(0.3));
        T0.unshift(q);
      }
    }
    const p = this.pen,
      N = 30,
      G = w.narrow ? 0.46 : 0.6,
      B = (i) => d.trail[Math.min(88, Math.round(i * 2.4 * G))];
    for (let i = 0; i < N; i++) {
      const q = B(i),
        k = i / N,
        s =
          i < 2
            ? 0.85
            : (0.75 + 0.75 * Math.sin(Math.min(1, k * 2.1) * Math.PI * 0.62)) *
              (1 - smooth(0.35, 1.06, k) * 0.92) *
              1.5 *
              G,
        y = q.y + 0.35 * Math.sin(t * 3 - i * 0.4) * k;
      p.put('puff', q.x, y, q.z, s, s, s, i % 2 ? C.red : hex('#ee4a45'), 24);
      if (i > 1 && i < N - 3 && i % 1 === 0)
        p.put('cone', q.x, y + s * 0.36, q.z, s * 0.3, s * 0.62, s * 0.3, C.gold, 24);
    }
    {
      const q = B(N),
        a = B(N - 2),
        f = a.clone().sub(q).setY(0).normalize(),
        o = V(f.z, 0, -f.x);
      p.span('gable', q, o, f.clone().multiplyScalar(-1), V(0, 1, 0), 1.5 * G, 1.7 * G, 0.12, C.gold, 24);
    }
    const f = d.v.clone().normalize(),
      side = V(f.z, 0, -f.x).normalize(),
      up = side.clone().cross(f).multiplyScalar(-1);
    if (up.y < 0) up.multiplyScalar(-1);
    const h = d.p.clone(),
      put = (sh, a, b, c, sx, sy, sz, col, kind = 24, Y = up, Z = f) =>
        p.span(
          sh,
          h
            .clone()
            .addScaledVector(side, a * G)
            .addScaledVector(up, b * G)
            .addScaledVector(f, c * G),
          Y === up ? side : Y.clone().cross(Z).normalize(),
          Y,
          Z,
          sx * G,
          sy * G,
          sz * G,
          col,
          kind,
        );
    put('puff', 0, 0.1, 0.5, 1.3, 1.15, 1.5, C.red);
    put('puff', 0, 0, 1.4, 0.85, 0.62, 1.4, hex('#ee4a45'));
    put('puff', 0, -0.38, 1.2, 0.7, 0.3, 1.2, C.deep);
    for (const s of [-1, 1]) {
      put('puff', s * 0.42, 0.42, 0.95, 0.36, 0.42, 0.36, C.sun, 22);
      put('puff', s * 0.48, 0.44, 1.08, 0.16, 0.3, 0.16, C.ink, 22);
      put('puff', s * 0.24, 0.2, 2, 0.16, 0.14, 0.16, C.deep);
      put(
        'cone',
        s * 0.4,
        0.5,
        0.1,
        0.34,
        1.5,
        0.34,
        C.gold,
        24,
        up.clone().addScaledVector(f, -1.4).normalize(),
        side,
      );
    }
    {
      const o = B(5),
        g = B(3).clone().sub(B(8)).normalize(),
        S2 = V(g.z, 0, -g.x).normalize(),
        fl = Math.sin(d.wing);
      for (const s of [-1, 1]) {
        const a = fl * 0.75 + 0.12,
          out = S2.clone()
            .multiplyScalar(s * Math.cos(a))
            .add(V(0, Math.sin(a), 0))
            .addScaledVector(g, -0.18)
            .normalize(),
          n1 = g.clone().cross(out).normalize();
        const gx = out.clone().cross(n1).normalize(),
          root = o.clone().addScaledVector(S2, s * 0.4 * G);
        p.span('gable', root, gx, out, n1, 3.6 * G, 5.4 * G, 0.1, C.deep, 24);
        const tip = root.clone().addScaledVector(out, 2.7 * G),
          a2 = a - 0.5 * Math.cos(d.wing) - 0.25,
          o2 = S2.clone()
            .multiplyScalar(s * Math.cos(a2))
            .add(V(0, Math.sin(a2), 0))
            .addScaledVector(g, -0.75)
            .normalize(),
          n2 = g.clone().cross(o2).normalize();
        p.span(
          'gable',
          tip.addScaledVector(g, 0.35 * G),
          o2.clone().cross(n2).normalize(),
          o2,
          n2,
          2.5 * G,
          4.4 * G,
          0.08,
          C.red,
          24,
        );
        p.span(
          'can',
          root.clone().addScaledVector(g, G),
          gx,
          out,
          n1,
          0.24 * G,
          4.4 * G,
          0.24 * G,
          C.gold,
          24,
        );
      }
    }
    if (dt && d.fire && t - d.fire < 1.6)
      for (let i = 0; i < 7; i++) {
        const m = d.p.clone().addScaledVector(f, 2),
          a = d.aim.clone().sub(m),
          L = a.length();
        a.multiplyScalar(17 / L).add(V((this.r() - 0.5) * 4, (this.r() - 0.5) * 3, (this.r() - 0.5) * 4));
        this.puff(m.x, m.y, m.z, {
          v: a,
          s: 0.5 + this.r() * 0.5,
          c: i % 2 ? C.gold : C.orange,
          life: (L / 17) * (0.8 + this.r() * 0.5),
          grow: 2.6,
          kind: 22,
          g: -0.01,
        });
      }
    if (dt)
      for (const b of this.burns) {
        const e = t - b.t;
        if (e > 0.5 && e < 7 && this.r() < dt * 16) {
          const a = this.r() * TAU,
            q = Math.sqrt(this.r()) * b.r * 0.8,
            X = b.x + Math.cos(a) * q,
            Z = b.z + Math.sin(a) * q;
          this.puff(X, Math.max(0.2, heightAt(X, Z)), Z, {
            v: V(0.4, 2.4, -0.2),
            s: 0.5,
            c: this.r() < 0.6 ? C.orange : C.soot,
            life: 1.1,
            kind: this.r() < 0.6 ? 22 : 21,
          });
        }
      }
  }

  weather(dt, t, near) {
    let n = 0;
    const p = this.pen;
    for (const s of this.storms) {
      const e = t - s.t;
      if (e > 7) continue;
      this.storms[n++] = s;
      const k = smooth(0, 0.7, e) * smooth(6.8, 5.4, e),
        c = mixc([0.42, 0.44, 0.6], [0.72, 0.74, 0.86], smooth(5, 6.4, e));
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          q = i ? 2.6 + (i % 3) * 0.7 : 0,
          z = (3.6 - (i % 3) * 0.5) * k;
        p.put(
          'puff',
          s.x + Math.cos(a) * q,
          13 + (i % 2) * 0.7,
          s.z + Math.sin(a) * q,
          z * 1.3,
          z * 0.85,
          z * 1.3,
          c,
          23,
        );
      }
      if (e > 0.6 && e < 5.4)
        for (let i = 0; i < 70; i++) {
          const a = i * 2.39996,
            q = Math.sqrt(i / 70) * 5,
            y = 12.5 - ((t * 19 + i * 1.37) % 12.5);
          p.put('box', s.x + Math.cos(a) * q, y, s.z + Math.sin(a) * q, 0.05, 0.8, 0.05, C.sky, 22);
        }
      if (e > 2 && !s.hit) {
        s.hit = true;
        this.w.flash = 1;
        const g = heightAt(s.x, s.z);
        s.y = g;
        this.dust(s.x, g, s.z, 8, C.gold);
        this.cheer(s.x, s.z, 9);
      }
      if (e > 2 && e < 2.22) {
        let a = V(s.x, 12.5, s.z);
        const R = rng((s.t * 97) | 0);
        for (let i = 0; i < 6; i++) {
          const y = mix(12.5, s.y, (i + 1) / 6),
            b = V(s.x + (i < 5 ? (R() - 0.5) * 2.4 : 0), y, s.z + (i < 5 ? (R() - 0.5) * 2.4 : 0)),
            Y = b.clone().sub(a),
            L = Y.length();
          Y.normalize();
          const X = V(1, 0, 0).cross(Y).normalize();
          p.span('box', a, X.clone().cross(Y), Y, X, 0.24, L, 0.24, C.lamp, 22);
          a = b;
        }
      }
      if (dt && e > 3 && e < 6 && this.r() < dt * 9 && this.flowers.length < 160) {
        const a = this.r() * TAU,
          q = Math.sqrt(this.r()) * 5.4,
          x = s.x + Math.cos(a) * q,
          z = s.z + Math.sin(a) * q,
          y = groundAt(x, z);
        if (y > 0.4 && heightAt(x, z) < y + 0.2)
          this.flowers.push({
            x,
            y,
            z,
            t,
            s: 0.8 + this.r() * 0.8,
            c: [C.pink, C.white, C.red, CLOTHES[5], C.gold][(this.r() * 5) | 0],
          });
      }
    }
    this.storms.length = n;
  }

  off(x, y, z) {
    const s = (x - z) * 0.7071,
      v = y * 0.866 - (x + z) * 0.3536;
    let d = 99;
    for (const m of marks)
      d = Math.min(d, Math.hypot(Math.max(0, m[0] - s, s - m[1]), Math.max(0, m[2] - v, v - m[3])));
    return d;
  } // how far a thing is from the nearest word made of buildings, as you see it
  clouds(dt, t, view, near) {
    const p = this.pen;
    for (const c of this.drift) {
      const x = ((c.x + t * 0.7) % 130) - 62,
        z = c.z - ((t * 0.12) % 30);
      if (!near(x, z, 1.3)) continue;
      const R = c.s * (c.n * 0.55 + 1),
        dim = this.w.calm(x, z, c.y) * smooth(R, R + 3, this.off(x, c.y, z));
      if (dim < 0.05) continue;
      for (let i = 0; i < c.n; i++) {
        const s = c.s * dim * (i === 1 ? 1.5 : 1.05 + 0.3 * Math.sin(c.seed + i));
        p.put(
          'puff',
          x + (i - 1.4) * c.s * 0.85,
          c.y + (i % 2) * 0.4,
          z - (i - 1.4) * c.s * 0.7 + Math.sin(c.seed * i) * 0.8,
          s * 1.2,
          s * 0.8,
          s * 1.2,
          C.cloud,
          23,
        );
      }
    }
    if (view.half > 17 || this.w.end > 0.2)
      for (const c of this.rim) {
        const x = 4 + Math.cos(c.a) * c.q + Math.sin(t * 0.1 + c.s) * 2,
          z = -5 + Math.sin(c.a) * c.q,
          s = c.s;
        if (near(x, z, 1.4)) p.put('puff', x, 2, z, s * 1.3, s * 0.7, s * 1.3, C.cloud, 23);
      }
  }
}
