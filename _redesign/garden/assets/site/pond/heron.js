/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The heron stands on one leg and looks at one gold fish. It is always a moment late.
import * as T from '../kit/three.min.js';
import { clamp, mix, smooth } from '../kit/shape.js';
import { V, col } from '../kit/geo.js';
import { Birds, Limbs } from '../kit/life.js';

const GREY = col('#7e8a96'),
  PALE = col('#8c98a4'),
  NECK = col('#cfd2d0'),
  WHITE = col('#e8e8e2'),
  DARK = col('#1c2026'),
  BEAK = col('#c98a2e'),
  LEG = col('#5a5030');

export class Heron {
  constructor(w, pond, x, y, z) {
    this.w = w;
    this.pond = pond;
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
    this.group = new T.Group();
    this.group.add(this.L.mesh, this.B.mesh);
    this.up = 0;
    this.t = 0;
    this.ang = 1.75;
    this.eye = 0;
    this.jt = -1;
    this.wait = 3.4;
  }
  fly() {
    if (this.up) return;
    this.up = 1;
    this.t = 0;
    this.p = this.home.clone();
    this.p.y += 0.9;
    this.v = V(0.5, 1.6, 0.2);
    this.w.sound.play('wing', { pan: this.home.x / this.w.span });
  }
  strike(x, z) {
    const { pond, w } = this;
    pond.ring(x, z, 0.034);
    pond.spray(x, z, 26);
    pond.shoal.scare(x, z);
    w.sound.play('plop', { pan: x / w.span, pitch: 0.7 });
  }
  // may it come back? Not while somebody is at its place
  get quiet() {
    const { near } = this.pond.shoal,
      { home, w } = this;
    return (
      Math.abs(w.u - 1) < 0.6 &&
      !(near && w.t - near.t < 1.5 && Math.hypot(near.x - home.x, near.z - home.z) < 1.6)
    );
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
        this.pond.ring(a.x, a.z, 0.022);
        this.pond.spray(a.x, a.z, 12);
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
      else if (s > 10 && this.quiet) {
        this.up = 2;
        this.t = 0;
      }
    } else this.stand(L, t, dt);
    L.end();
    B.end();
  }
  // it looks at one fish, draws its neck in, and is always a moment late
  hunt(dt, a) {
    const q = this.pond.shoal.gold,
      p = this.home;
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
        this.strike(p.x + Math.sin(g) * 1.24, p.z + Math.cos(g) * 1.24);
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
      P = (r, u, f) => V(p.x + (c * r + s * f), p.y + u, p.z + (-s * r + c * f));
    const look = this.hunt(dt, a),
      J = this.jt,
      coil = J < 0 ? 0 : smooth(0, 1.0, J) * (1 - smooth(1.05, 1.14, J)),
      jab = J < 0 ? 0 : smooth(1.05, 1.17, J) * (1 - smooth(1.42, 2.2, J)),
      sl = Math.sin(look),
      cl = Math.cos(look);
    L.add(P(0.05, 0.02, 0), P(0.05, 0.47, -0.03), 0.017, 0.02, LEG);
    L.add(P(0.05, 0.47, -0.03), P(0.045, 0.86, 0.03), 0.02, 0.035, LEG);
    for (const q of [-0.6, 0, 0.6])
      L.add(P(0.05, 0.02, 0), P(0.05 + Math.sin(q) * 0.15, 0.012, Math.cos(q) * 0.15), 0.012, 0.008, LEG);
    L.add(P(-0.05, 0.84, 0.05), P(-0.05, 0.56, 0.12), 0.034, 0.02, LEG);
    L.add(P(-0.05, 0.56, 0.12), P(-0.03, 0.6, -0.1), 0.017, 0.012, LEG);
    L.add(P(0, 1.02, 0.26), P(0, 0.98, -0.08), 0.16, 0.185, GREY);
    L.add(P(0, 0.98, -0.08), P(0, 0.84, -0.48), 0.185, 0.07, GREY);
    L.add(P(0, 0.84, -0.48), P(0, 0.77, -0.66), 0.075, 0.03, DARK);
    for (const q of [-1, 1]) {
      L.add(P(q * 0.13, 1.04, 0.16), P(q * 0.09, 0.86, -0.46), 0.085, 0.03, PALE);
      L.add(P(q * 0.1, 0.92, -0.3), P(q * 0.05, 0.79, -0.62), 0.045, 0.02, DARK);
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
        F = f + 0.05 * i - coil * 0.055 * i,
        R = r + look * 0.035 * i * i * 0.4,
        U = u - 0.055 * i - coil * 0.05 * i;
      return P(mix(R, (g - 0.3) * sl, jab), mix(U, y, jab), mix(F, 0.3 + (g - 0.3) * cl, jab));
    });
    for (let i = 1; i < n.length; i++)
      L.add(n[i - 1], n[i], 0.078 - i * 0.009, 0.07 - i * 0.009, i < 4 ? NECK : WHITE);
    const h = n.at(-1),
      f = P(mix(look * 0.55, sl, jab), -0.32 - jab * 1.5, mix(1, cl, jab))
        .sub(P(0, 0, 0))
        .normalize(),
      e = h.clone().addScaledVector(f, 0.15);
    e.y -= 0.02;
    L.add(h, e, 0.062, 0.04, WHITE);
    const b = e.clone().addScaledVector(f, 0.34);
    b.y -= 0.05;
    L.add(e, b, 0.028, 0.006, BEAK, 0.4);
    const k = h.clone().addScaledVector(f, -0.26);
    k.y -= 0.02;
    L.add(h.clone().add(V(0, 0.035, 0)), k, 0.036, 0.008, DARK);
  }
}
