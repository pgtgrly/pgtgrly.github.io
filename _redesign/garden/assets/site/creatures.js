/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Who else comes to the garden: a cat, a heron, a frog and Fizz.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth, noise, TAU, smin, egg, bone } from './kit/shape.js';
import { V, col, paint, painted, at, join, ball, mesh, bend, blob } from './kit/geo.js';
import { Limbs, Birds } from './kit/life.js';

const C = (c) => col(c);
/* The cat goes where it likes and leaves a print for every step */
export class Cat {
  constructor(w) {
    this.w = w;
    this.L = new Limbs(w, 130, { fur: 0.5, rough: 0.9 });
    this.mesh = this.L.mesh;
    this.size = 1.75;
    this.p = V(-99, 0, 0);
    this.dx = 1;
    this.dz = 0;
    this.ph = 0;
    this.go = 0;
    this.way = [];
    this.coat = C('#bd8450');
    this.dark = C('#8d5a33');
    this.face = C('#cfa06e');
    this.cream = C('#ead9bf');
    this.pink = C('#c9807a');
    this.feet = [0, 0, 0, 0];
    this.mode = 'away';
    this.hurry = 1;
  }
  walk(points, start = 0) {
    this.way = points.map((p) => [...p]);
    const [x, z] = this.way.shift();
    this.p.set(x, 0, z);
    const [a, b] = this.way[0];
    const l = Math.hypot(a - x, b - z);
    this.dx = (a - x) / l;
    this.dz = (b - z) / l;
    this.mode = 'walk';
    this.hurry = 1;
    this.stop = 0;
    for (let t = 0; t < start; t += 0.05) this.step(0.05, true);
  }
  sleep(x, y, z) {
    this.mode = 'sleep';
    this.p.set(x, y, z);
  }
  scare(x, z) {
    if (this.mode !== 'walk' || Math.hypot(x - this.p.x, z - this.p.z) > 1.6) return;
    this.hurry = 3.2;
    this.stop = 0;
  }
  print(s, e, x) {
    const { w, p, dx, dz, size: k } = this,
      hx = s * 0.055,
      hz = (e > 0 ? 0.16 : -0.19) + x;
    w.sand.mark(
      p.x + (-dz * hx + dx * hz) * k,
      p.z + (dx * hx + dz * hz) * k,
      Math.atan2(dx, dz),
      0.115,
      0.115,
      1,
      1,
      0,
    );
  }
  step(dt, blind) {
    const { w } = this;
    if (this.mode === 'walk') {
      if (this.stop > 0) {
        this.stop -= dt;
        this.go = Math.max(0, this.go - dt * 3);
      } else {
        const to = this.way[0];
        if (!to) {
          this.mode = 'away';
          this.p.x = -99;
        } else {
          const ax = to[0] - this.p.x,
            az = to[1] - this.p.z,
            l = Math.hypot(ax, az);
          if (l < 0.35) {
            this.way.shift();
            if (to[2]) this.stop = to[2];
          }
          const k = Math.min(1, dt * 2.6);
          this.dx += (ax / l - this.dx) * k;
          this.dz += (az / l - this.dz) * k;
          const d = Math.hypot(this.dx, this.dz) || 1;
          this.dx /= d;
          this.dz /= d;
          this.go = Math.min(1, this.go + dt * 3);
          const v = 0.92 * this.hurry * this.go * dt;
          this.p.x += this.dx * v;
          this.p.z += this.dz * v;
          const was = this.ph;
          this.ph += v / 0.875;
          [
            [-1, 1, 0],
            [1, 1, 0.5],
            [-1, -1, 0.75],
            [1, -1, 0.25],
          ].forEach(([s, e, o], i) => {
            const n = Math.floor(this.ph + o - 0.4);
            if (n > this.feet[i]) {
              if (this.feet[i] || was) this.print(s, e, 0.15);
              this.feet[i] = n;
            }
          });
        }
      }
    }
    if (blind) return;
    const { L } = this;
    L.begin();
    const show = this.mode !== 'away';
    this.mesh.visible = show;
    if (!show) return L.end();
    const t = w.t;
    if (this.mode === 'walk') {
      this.p.y = w.lift(this.p.x, this.p.z);
      this.body(t);
    } else {
      const b = 1 + 0.016 * Math.sin(t * 1.5);
      this.nap ||= this.curl();
      this.nap.position.copy(this.p);
      this.nap.scale.set(1.95 * b, 1.95 * (1 + 0.05 * Math.sin(t * 1.5)), 1.95 * b);
      this.nap.visible = true;
    }
    L.end();
  }
  body(t) {
    const { L, p, dx, dz, size: k, ph } = this,
      go = this.go,
      c = ph * TAU,
      bob = 0.006 * go * Math.sin(c * 2),
      way = (f) => 0.016 * go * Math.sin(c + f * 9) + (1 - go) * 0.01 * Math.sin(t * 0.9 + f * 5),
      P = (r, u, f) =>
        V(
          p.x + (-dz * (r + way(f)) + dx * f) * k,
          p.y + (u + bob) * k,
          p.z + (dx * (r + way(f)) + dz * f) * k,
        ),
      A = this.coat,
      D = this.dark,
      W = this.cream,
      add = (a, b, x, y, q) => L.add(a, b, x * k, y * k, q);
    const spine = [
      [-0.235, 0.235, 0.06],
      [-0.18, 0.245, 0.084],
      [-0.08, 0.232, 0.082],
      [0.03, 0.232, 0.086],
      [0.12, 0.24, 0.084],
      [0.19, 0.246, 0.066],
      [0.235, 0.262, 0.05],
    ];
    for (let i = 1; i < spine.length; i++) {
      const [f0, u0, r0] = spine[i - 1],
        [f1, u1, r1] = spine[i];
      add(P(0, u0, f0), P(0, u1, f1), r0, r1, A);
    }
    add(P(0, 0.2, -0.1), P(0, 0.2, 0.16), 0.072, 0.07, W);
    const turn = this.stop > 0 ? Math.sin(t * 0.8) * 0.9 : Math.sin(t * 0.5) * 0.3,
      nod = this.stop > 0 ? 0.05 : 0,
      sn = Math.sin(turn),
      cs = Math.cos(turn),
      Hd = (r, u, f) => P(r * cs + f * sn, 0.285 - nod + u, 0.3 + f * cs - r * sn);
    add(P(0, 0.262, 0.235), Hd(0, 0, 0), 0.05, 0.058, A);
    add(Hd(0, 0, -0.004), Hd(0, 0.002, 0.022), 0.066, 0.06, A);
    add(Hd(0, -0.018, 0.055), Hd(0, -0.022, 0.072), 0.036, 0.026, W);
    add(Hd(0, -0.008, 0.096), Hd(0, -0.009, 0.097), 0.009, 0.009, this.pink);
    for (const s of [-1, 1]) {
      add(Hd(s * 0.036, 0.038, -0.004), Hd(s * 0.05, 0.088, -0.01), 0.026, 0.006, D);
      add(Hd(s * 0.036, 0.046, 0.006), Hd(s * 0.046, 0.078, 0.004), 0.014, 0.004, this.pink);
      add(Hd(s * 0.016, 0.052, -0.045), Hd(s * 0.013, 0.056, 0.012), 0.006, 0.005, D);
    }
    let q = null;
    for (let i = 0; i <= 11; i++) {
      const n = i / 11,
        a = P(
          Math.sin(t * 1.9 + n * 3.4) * 0.085 * n * n * (1.4 - go * 0.6),
          0.25 + 0.17 * Math.sin(n * 2.1),
          -0.25 - 0.36 * n,
        );
      if (q) add(q, a, 0.023 - n * 0.006, 0.022 - n * 0.006, i > 9 || i % 3 === 2 ? D : A);
      q = a;
    }
    for (let i = 0; i < 8; i++) {
      const f = 0.185 - i * 0.052,
        r = 0.085 - 0.012 * Math.abs(i - 2) * 0.3;
      let a = null;
      for (const e of [-1, -0.5, 0, 0.5, 1]) {
        const g = e * 0.95,
          b = P(Math.sin(g) * r * 1.0, 0.234 + Math.cos(g) * r * 0.985, f - Math.abs(e) * 0.02);
        if (a) add(a, b, 0.0065 * (1.3 - Math.abs(e) * 0.5), 0.0065 * (1.3 - Math.abs(e) * 0.5), D);
        a = b;
      }
    }
    for (const [s, e, o] of [
      [-1, 1, 0],
      [1, 1, 0.5],
      [-1, -1, 0.75],
      [1, -1, 0.25],
    ]) {
      const a = (((ph + o) % 1) + 1) % 1,
        sw = a < 0.4,
        n = sw ? a / 0.4 : (a - 0.4) / 0.6,
        x = go * 0.15 * (sw ? mix(-1, 1, smooth(0, 1, n)) : mix(1, -1, n)),
        y = sw ? Math.sin(n * Math.PI) * 0.05 * go : 0,
        h = P(s * 0.052, 0.2, e > 0 ? 0.155 : -0.185),
        ft = P(s * 0.055, 0.018 + y, (e > 0 ? 0.16 : -0.19) + x),
        m = V();
      POLE.set(dx * (e > 0 ? -1 : 1), 0.1, dz * (e > 0 ? -1 : 1));
      bend(h, ft, 0.105 * k, 0.105 * k, POLE, m);
      add(h, m, e > 0 ? 0.038 : 0.05, 0.026, A);
      add(m, ft, 0.025, 0.018, e > 0 ? W : A);
      add(ft, P(s * 0.055, 0.014 + y, (e > 0 ? 0.16 : -0.19) + x + 0.028), 0.02, 0.018, W);
    }
  }
}
const POLE = V();

// rolled up and asleep: one soft shape, with its fur painted on by place
Cat.prototype.curl = function () {
  // seen from above it is a ring: hips, back, shoulders, then the head coming round to rest on the tail
  const H = [0.118, 0.098, 0.118],
    yaw = -0.62,
    sn = Math.sin(yaw),
    cs = Math.cos(yaw),
    R0 = 0.128;
  const face = (x, y, z) => {
    const a = x - H[0],
      b = y - H[1],
      c = z - H[2],
      q = a * sn + c * cs,
      u = a * cs - c * sn;
    return [u, b * 0.93 + q * 0.36, q * 0.93 - b * 0.36];
  };
  const spine = [],
    tail = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16,
      a = mix(0.35, -3.75, t);
    spine.push([
      Math.cos(a) * R0,
      Math.sin(a) * R0 * 0.94,
      0.088 + 0.03 * smooth(0.1, 0.5, t) + 0.01 * smooth(0.6, 0.9, t) - 0.012 * smooth(0.92, 1, t),
    ]);
  }
  for (let i = 0; i <= 12; i++) {
    const t = i / 12,
      a = mix(2.75, 0.95, t),
      r = mix(0.2, 0.222, t);
    tail.push([Math.cos(a) * r, Math.sin(a) * r, mix(0.036, 0.025, t)]);
  }
  const fur = (x, y, z) => 0.0022 * noise(x * 70, y * 70, z * 70) + 0.004 * noise(x * 18, y * 18, z * 18);
  const f = (x, y, z) => {
    let d = 9,
      e = 9;
    for (const [a, b, r] of spine) d = Math.min(d, Math.hypot(x - a, (y - r * 0.92) * 1.04, z - b) - r);
    for (const [a, b, r] of tail) e = Math.min(e, Math.hypot(x - a, y - r, z - b) - r);
    d = smin(d, egg(x, y, z, 0, 0.03, 0, 0.1, 0.055, 0.1), 0.03);
    d = smin(d, egg(x, y, z, -0.135, 0.085, 0.075, 0.085, 0.082, 0.08), 0.02);
    d = smin(d, bone(x, y, z, 0.19, 0.028, 0.055, 0.115, 0.026, 0.195, 0.03, 0.025), 0.012);
    d = smin(d, e, 0.006);
    const [u, v, q] = face(x, y, z);
    let h = egg(u, v, q, 0, 0, 0, 0.088, 0.066, 0.08);
    h = smin(h, egg(u, v, q, 0, -0.016, 0.064, 0.036, 0.028, 0.032), 0.022);
    for (const s of [-1, 1]) {
      h = smin(h, egg(u, v, q, s * 0.03, -0.012, 0.042, 0.03, 0.026, 0.028), 0.02);
      let w = bone(u, v, q, s * 0.058, 0.03, -0.022, s * 0.098, 0.096, -0.04, 0.031, 0.003);
      h = smin(h, w, 0.008);
    }
    d = smin(d, h, 0.005);
    return Math.max(d + fur(x, y, z), 0.002 - y);
  };
  const g = blob(f, [-0.3, -0.02, -0.28], [0.3, 0.26, 0.3], 0.0095),
    p = g.attributes.position,
    c = new Float32Array(p.count * 3),
    M = new Float32Array(p.count * 3),
    k = C('#fff'),
    coat = C('#d08a45'),
    dark = C('#7d4420'),
    cream = C('#f3e3cb'),
    pink = C('#d99a8c');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      [u, v, q] = face(x, y, z),
      side = Math.abs(u),
      ear = v > 0.034 && Math.hypot(side - 0.078, q + 0.03) < 0.05,
      head = Math.hypot(u, v * 1.1, q - 0.012) < 0.098 || ear,
      a = Math.atan2(z, x),
      R = Math.hypot(x, z),
      n = noise(x * 14, y * 14, z * 14);
    let e = 9;
    for (const [m, b, r] of tail) e = Math.min(e, Math.hypot(x - m, y - r, z - b) - r);
    const onTail = !head && e < 0.01;
    let s = 0;
    k.copy(coat).lerp(cream, 0.06 + 0.08 * n);
    if (onTail) {
      s = smooth(0.05, 0.5, Math.sin(a * 19));
      if (a < 1.22) {
        k.copy(cream);
        s = 0;
      }
    } else if (!head) {
      const b = Math.sin(a * 9.5 + n * 1.5 + 2.4 * Math.abs(R - 0.15));
      s = smooth(0.15, 0.6, b) * smooth(0.075, 0.115, R) * smooth(0.03, 0.08, y);
      s = Math.max(s, 0.8 * smooth(0.016, 0.006, Math.abs(R - 0.142 + 0.008 * n)) * smooth(0.12, 0.16, y));
      k.lerp(cream, 0.75 * smooth(0.085, 0.045, R));
      if (y < 0.06 && Math.hypot(x - 0.14, z - 0.15) < 0.085) k.lerp(cream, 0.9);
    } else {
      s =
        (smooth(0.009, 0.004, Math.abs(side - 0.02)) + smooth(0.008, 0.003, side)) *
        smooth(0.018, 0.03, v) *
        smooth(0.052, 0.03, q);
      k.lerp(cream, smooth(0.026, 0.05, q) * smooth(0.022, 0.002, v));
      s = Math.max(
        s,
        1.3 *
          smooth(0.0065, 0.003, Math.abs(v - 0.006 + (side - 0.036) ** 2 * 14)) *
          smooth(0.021, 0.015, Math.abs(side - 0.036)) *
          smooth(0.02, 0.035, q),
      );
      if (ear && v > 0.042) {
        s = Math.max(s, 0.5 * smooth(-0.03, -0.04, q));
        if (q > -0.03) k.lerp(pink, 0.8);
      }
      if (side < 0.01 && Math.abs(v + 0.004) < 0.008 && q > 0.08) {
        k.copy(pink);
        s = 0;
      }
    }
    k.lerp(dark, Math.min(1, s * 0.78));
    const deep = head ? 1 : 0.55 + 0.45 * smooth(0.02, 0.1, Math.hypot(u, v * 0.6, q) - 0.085 + 0.03);
    c.set([k.r * deep, k.g * deep, k.b * deep], i * 3);
    M[i * 3] = 0.92;
  }
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  g.setAttribute('aM', new T.BufferAttribute(M, 3));
  // the hair lies along the back, not out from the middle
  const m = mesh(
    g,
    painted({
      key: 'nap',
      head: 'float fh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+vec2(1)),f.x),f.y);}',
      frag: 'float an=atan(vO.z,vO.x),ra=length(vO.xz),hd=smoothstep(.115,.09,length(vO-vec3(.118,.098,.118)));vec2 hq=vec2(vO.x*.58+vO.z*.81,vO.x*.81-vO.z*.58);float al=mix(fn(vec2(an*13.+ra*30.,(ra+vO.y*.7)*230.))*.6+fn(vec2(an*24.+ra*40.,(ra+vO.y*.7)*430.))*.4,fn(vec2(hq.x*420.,hq.y*70.)),hd);diffuseColor.rgb*=.66+.68*al;',
    }),
  );
  this.w.scene.add(m);
  return m;
};

/* The heron stands on one leg until you come too close */
export class Heron {
  constructor(w, x, y, z) {
    this.w = w;
    this.home = V(x, y, z);
    this.L = new Limbs(w, 60, { rough: 0.8, a: 14, b: 7, fur: 0.34 });
    this.B = new Birds(w, 1, {
      span: 4.4,
      body: '#8d98a3',
      wing: '#98a4b0',
      tip: '#23272e',
      belly: '#e3e4e0',
      beak: '#d79a35',
      long: 1.15,
      neck: 0.25,
      chord: 0.62,
      tail: 0.22,
    });
    this.g = new T.Group();
    this.g.add(this.L.mesh, this.B.mesh);
    this.up = 0;
    this.t = 0;
    this.ang = 2.45;
    this.eye = 0;
    this.prey = null;
    this.jt = -1;
    this.wait = 3.4;
    this.hit = null;
  }
  fly() {
    if (this.up) return;
    this.up = 1;
    this.t = 0;
    this.p = this.home.clone();
    this.p.y += 0.9;
    this.v = V(0.5, 1.6, 0.2);
    this.w.sound?.wing();
  }
  step(dt) {
    const { w, L, B } = this,
      t = w.t;
    L.begin();
    B.begin();
    if (this.up === 2) {
      // home again, after a look round
      this.t += dt;
      const k = clamp(this.t / 3),
        e = 1 - (1 - k) * (1 - k),
        q = (this.q ||= V()),
        a = this.home;
      q.copy(this.p);
      this.p.set(a.x + 8.5 * (1 - e), a.y + 0.95 + 5 * (1 - e) * (1 - e), a.z - 5.5 * (1 - e));
      const s = 1 - k;
      B.add(
        this.p,
        -8.5,
        -1.2 * s,
        5.5,
        1,
        Math.sin(this.t * 6.4) * (0.3 + 0.5 * smooth(0.6, 1, k)) + 0.15,
        smooth(0.94, 1, k) * 0.5,
        0.25 * smooth(0.7, 1, k),
      );
      if (k >= 1) {
        this.up = 0;
        this.wait = 6;
        this.landed?.(a.x, a.z);
      }
    } else if (this.up) {
      this.t += dt;
      const s = this.t;
      this.v.x += dt * (1.3 + s * 0.3);
      this.v.z -= dt * (0.9 + s * 0.5);
      this.v.y += dt * (s < 1.2 ? 1.2 : -0.35);
      this.p.addScaledVector(this.v, dt);
      if (s < 9)
        B.add(
          this.p,
          this.v.x,
          this.v.y * 0.4,
          this.v.z,
          1,
          Math.sin(s * 7.2) * 0.75 + 0.15,
          clamp(0.35 - s) * 1.5,
          -0.25 * smooth(0.6, 2, s),
        );
      if (s > 9 && Math.abs(this.home.z - w.zc) > 12) this.up = 0;
      else if (s > 10 && !this.busy?.()) {
        this.up = 2;
        this.t = 0;
      }
    } else this.stand(L, t, dt);
    L.end();
    B.end();
  }
  // it looks at one fish, draws its neck in, and is always a moment late
  hunt(dt, a) {
    const q = this.prey,
      p = this.home;
    if (!q) return Math.sin(this.w.t * 0.5) * 0.5 + Math.sin(this.w.t * 0.17) * 0.4;
    const x = q.x - p.x,
      z = q.z - p.z,
      d = Math.hypot(x, z),
      e = Math.atan2(Math.sin(Math.atan2(x, z) - a), Math.cos(Math.atan2(x, z) - a));
    if (this.jt < 1.05)
      this.eye += (clamp(e, -1.15, 1.15) - this.eye) * Math.min(1, dt * (this.w.still ? 20 : 3.2));
    if (this.jt >= 0) {
      const was = this.jt;
      this.jt += dt;
      if (was < 1.17 && this.jt >= 1.17) {
        const g = a + this.eye;
        this.hit?.(p.x + Math.sin(g) * 1.24, p.z + Math.cos(g) * 1.24);
      }
      if (this.jt > 2.4) {
        this.jt = -1;
        this.wait = 9 + Math.random() * 8;
      }
    } else if (!this.w.still && d > 0.7 && d < 1.9 && Math.abs(e) < 1.1 && (this.wait -= dt) < 0) this.jt = 0;
    return this.eye;
  }
  stand(L, t, dt = 0.016) {
    const p = this.home,
      a = this.ang + 0.12 * Math.sin(t * 0.21),
      s = Math.sin(a),
      c = Math.cos(a),
      P = (r, u, f) => V(p.x + (c * r + s * f), p.y + u, p.z + (-s * r + c * f)),
      G = C('#7e8a96'),
      W = C('#e8e8e2'),
      D = C('#1c2026'),
      Y = C('#c98a2e'),
      K = C('#5a5030');
    const look = this.hunt(dt, a),
      J = this.jt,
      coil = J < 0 ? 0 : smooth(0, 1.0, J) * (1 - smooth(1.05, 1.14, J)),
      jab = J < 0 ? 0 : smooth(1.05, 1.17, J) * (1 - smooth(1.42, 2.2, J)),
      peck = this.prey ? 0 : smooth(0.86, 0.97, Math.sin(t * 0.33 + 1)),
      low = this.prey ? 1 : 0,
      sl = Math.sin(look),
      cl = Math.cos(look);
    L.add(P(0.05, 0.02, 0), P(0.05, 0.47, -0.03), 0.017, 0.02, K);
    L.add(P(0.05, 0.47, -0.03), P(0.045, 0.86, 0.03), 0.02, 0.035, K);
    for (const q of [-0.6, 0, 0.6])
      L.add(P(0.05, 0.02, 0), P(0.05 + Math.sin(q) * 0.15, 0.012, Math.cos(q) * 0.15), 0.012, 0.008, K);
    L.add(P(-0.05, 0.84, 0.05), P(-0.05, 0.56, 0.12), 0.034, 0.02, K);
    L.add(P(-0.05, 0.56, 0.12), P(-0.03, 0.6, -0.1), 0.017, 0.012, K);
    L.add(P(0, 1.02, 0.26), P(0, 0.98, -0.08), 0.16, 0.185, G);
    L.add(P(0, 0.98, -0.08), P(0, 0.84, -0.48), 0.185, 0.07, G);
    L.add(P(0, 0.84, -0.48), P(0, 0.77, -0.66), 0.075, 0.03, D);
    for (const q of [-1, 1]) {
      L.add(P(q * 0.13, 1.04, 0.16), P(q * 0.09, 0.86, -0.46), 0.085, 0.03, C('#8c98a4'));
      L.add(P(q * 0.1, 0.92, -0.3), P(q * 0.05, 0.79, -0.62), 0.045, 0.02, D);
    }
    const n = [
      [0, 1.08, 0.34],
      [0, 1.18, 0.5],
      [0, 1.36, 0.5],
      [0, 1.55, 0.36],
      [0, 1.72, 0.34],
      [0, 1.82, 0.42],
    ].map(([r, u, f], i) => {
      const g = [0.34, 0.6, 0.84, 1.02, 1.14, 1.22][i],
        y = [1.06, 0.96, 0.76, 0.54, 0.34, 0.2][i],
        F = f + peck * 0.09 * i + low * (0.05 * i) - coil * 0.055 * i,
        R = r + look * 0.035 * i * i * 0.4,
        U = u - peck * 0.13 * i - low * 0.055 * i - coil * 0.05 * i;
      return P(mix(R, (g - 0.3) * sl, jab), mix(U, y, jab), mix(F, 0.3 + (g - 0.3) * cl, jab));
    });
    for (let i = 1; i < n.length; i++)
      L.add(n[i - 1], n[i], 0.078 - i * 0.009, 0.07 - i * 0.009, i < 4 ? C('#cfd2d0') : W);
    const h = n.at(-1),
      f = P(mix(look * 0.55, sl, jab), -low * 0.32 - jab * 1.5, mix(1, cl, jab))
        .sub(P(0, 0, 0))
        .normalize(),
      e = h.clone().addScaledVector(f, 0.15);
    e.y -= 0.02 + peck * 0.06;
    L.add(h, e, 0.062, 0.04, W);
    const b = e.clone().addScaledVector(f, 0.34);
    b.y -= 0.05 + peck * 0.1;
    L.add(e, b, 0.028, 0.006, Y, 0.4);
    const k = h.clone().addScaledVector(f, -0.26);
    k.y -= 0.02;
    L.add(h.clone().add(V(0, 0.035, 0)), k, 0.036, 0.008, D);
  }
}

/* A frog lives in the moss. Rake too near and it goes to look for another place */
export class Frog {
  constructor(w, spots) {
    this.w = w;
    this.spots = spots;
    this.L = new Limbs(w, 30, { rough: 0.35, a: 8, b: 4 });
    this.mesh = this.L.mesh;
    this.i = 0;
    this.p = V(...spots[0]);
    this.a = 2.4;
    this.hop = 0;
    this.left = 0;
  }
  scare(x, z) {
    if (this.hop || this.left) return;
    if (Math.hypot(x - this.p.x, z - this.p.z) < 1.1) {
      this.i = (this.i + 1) % this.spots.length;
      this.go();
    }
  }
  go() {
    const s = this.spots[this.i],
      d = Math.hypot(s[0] - this.p.x, s[2] - this.p.z);
    this.left = Math.max(1, Math.round(d / 1.1));
    this.next();
  }
  next() {
    const s = this.spots[this.i];
    this.a0 = this.p.clone();
    this.b0 = this.p.clone().lerp(V(...s), 1 / this.left);
    if (this.left > 1) this.b0.y = this.w.lift(this.b0.x, this.b0.z);
    this.a = Math.atan2(this.b0.x - this.a0.x, this.b0.z - this.a0.z);
    this.hop = 0.001;
    this.w.sound?.plop();
  }
  step(dt) {
    const { w, L } = this;
    if (this.hop) {
      this.hop += dt * 2.6;
      const k = Math.min(1, this.hop);
      this.p.lerpVectors(this.a0, this.b0, k);
      this.p.y += Math.sin(k * Math.PI) * 0.55;
      if (k >= 1) {
        this.hop = 0;
        this.left--;
        if (this.b0.y < 0.06) w.sand.mark(this.p.x, this.p.z, this.a, 0.1, 0.1, 1, 0.8, 0);
        this.wait = 0.16;
      }
    } else if (this.left && (this.wait -= dt) < 0) this.next();
    L.begin();
    const s = Math.sin(this.a),
      c = Math.cos(this.a),
      j = this.hop ? Math.sin(Math.min(1, this.hop) * Math.PI) : 0,
      b = 0.012 * Math.sin(w.t * 5),
      P = (r, u, f) =>
        V(this.p.x + (c * r + s * f) * 1.35, this.p.y + u * 1.35, this.p.z + (-s * r + c * f) * 1.35),
      G = C('#6f8a3a'),
      D = C('#3f5426'),
      Y = C('#cfcf8e');
    L.add(P(0, 0.08, -0.1), P(0, 0.11 + b * 0.5, 0.08), 0.075, 0.088, G, 0.5);
    L.add(P(0, 0.1, 0.08), P(0, 0.1, 0.17), 0.082, 0.05, G, 0.5);
    L.add(P(0, 0.055, 0.02), P(0, 0.07 + b, 0.13), 0.07, 0.066, Y, 0.5);
    L.add(P(-0.03, 0.165, -0.08), P(-0.028, 0.172, 0.06), 0.016, 0.018, D, 0.5);
    L.add(P(0.03, 0.165, -0.08), P(0.028, 0.172, 0.06), 0.016, 0.018, D, 0.5);
    for (const q of [-1, 1]) {
      L.add(P(q * 0.055, 0.165, 0.125), P(q * 0.058, 0.17, 0.13), 0.028, 0.028, Y, 1);
      L.add(P(q * 0.066, 0.175, 0.138), P(q * 0.066, 0.175, 0.14), 0.017, 0.017, C('#0b0b08'), 1);
      const kx = q * mix(0.16, 0.09, j),
        kz = mix(0.03, -0.22, j),
        fz = mix(-0.08, -0.42, j);
      L.add(P(q * 0.06, 0.06, -0.1), P(kx, 0.07, kz), 0.042, 0.034, D, 0.5);
      L.add(P(kx, 0.07, kz), P(q * 0.13, 0.02, fz), 0.03, 0.018, G, 0.5);
      L.add(P(q * 0.13, 0.02, fz), P(q * 0.17, 0.014, fz + mix(0.1, -0.08, j)), 0.018, 0.012, G, 0.5);
      L.add(P(q * 0.065, 0.07, 0.1), P(q * 0.11, 0.015, 0.14 + j * 0.05), 0.024, 0.016, G, 0.5);
    }
    L.end();
  }
}

/* Fizz, on its stomach, with two letters to deliver. up: 0 lying, 1 standing and looking at you */
export function fizz() {
  const g = new T.Group(),
    blue = '#2f7fd0',
    deep = '#173f86',
    m = painted({ coat: 0.35, vary: 0.04 }),
    E = (x, y, z, a, b, c, k, r = 0.45, ry = 0) =>
      paint(at(ball(1, 28, 20), x, y, z, 0, ry, 0, [a, b, c]), k, r);
  g.add(
    mesh(
      join([
        E(0, 0.36, 0, 0.4, 0.36, 0.58, blue),
        E(0, 0.245, 0.04, 0.315, 0.275, 0.47, '#f6f8fb'),
        E(-0.17, 0.16, -0.56, 0.12, 0.16, 0.05, '#f79a1c', 0.4),
        E(0.17, 0.16, -0.56, 0.12, 0.16, 0.05, '#f79a1c', 0.4),
        E(0, 0.46, -0.55, 0.11, 0.05, 0.13, deep),
      ]),
      m,
    ),
  );
  const head = new T.Group();
  head.position.set(0, 0.46, 0.56);
  head.add(
    mesh(
      join([
        E(0, 0, 0, 0.32, 0.3, 0.3, blue),
        E(-0.112, 0.02, 0.185, 0.135, 0.15, 0.125, '#f6f8fb'),
        E(0.112, 0.02, 0.185, 0.135, 0.15, 0.125, '#f6f8fb'),
        E(-0.1, 0.055, 0.292, 0.052, 0.066, 0.034, '#0d1526', 0.1),
        E(0.1, 0.055, 0.292, 0.052, 0.066, 0.034, '#0d1526', 0.1),
        E(-0.086, 0.08, 0.32, 0.016, 0.018, 0.01, '#ffffff', 0.1),
        E(0.114, 0.08, 0.32, 0.016, 0.018, 0.01, '#ffffff', 0.1),
        E(0, -0.045, 0.34, 0.08, 0.045, 0.11, '#f79a1c', 0.35),
      ]),
      m,
    ),
  );
  g.add(head);
  const wing = (s) => {
    const q = new T.Group();
    q.add(
      mesh(paint(at(ball(1, 20, 12), s * 0.24, 0, -0.1, 0, s * -0.5, 0, [0.27, 0.045, 0.13]), deep, 0.45), m),
    );
    q.position.set(s * 0.33, 0.36, 0.16);
    g.add(q);
    return q;
  };
  const wings = [wing(-1), wing(1)];
  g.userData.pose = (up, flap) => {
    g.rotation.set(-1.3 * up, mix(-Math.PI / 2, -0.28, up), 0, 'YXZ');
    head.rotation.x = 1.02 * up;
    g.position.y += up * 0.6 * g.scale.x;
    wings.forEach((q, i) => {
      const s = i ? 1 : -1;
      q.rotation.set(0, s * (0.15 + flap * 1.0) * up, s * (1 - up) * 0.15);
    });
  };
  return g;
}
