/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The big find. It lies the way such animals are found, head and tail bent back, until somebody frees it.
import * as T from '../kit/three.min.js';
import { V, Many, paint, at, join, blob, bend } from '../kit/geo.js';
import { clamp, mix, smooth, smin, smax, egg, bone as cap, ball as orb, TAU } from '../kit/shape.js';
import { K, vertebra, long, rib } from './bones.js';
import { fine } from './state.js';

const PI = Math.PI,
  tone = ['#f0e2c2', '#e6d4ae', '#f6ecd2'];
function head() {
  const f = (x, y, z) => {
    const X = Math.abs(x);
    let d = egg(x, y, z, 0, 0.1, 0.06, 0.105, 0.16, 0.1);
    d = smin(d, cap(x, y, z, 0, 0.2, 0.055, 0, 0.84, 0.0, 0.1, 0.052), 0.1);
    d = smin(d, cap(X, y, z, 0.085, 0.06, -0.03, 0.06, 0.6, -0.035, 0.035, 0.03), 0.06);
    d = smin(d, cap(X, y, z, 0.075, 0.3, 0.115, 0.03, 0.78, 0.06, 0.018, 0.012), 0.04);
    d = smin(d, egg(x, y, z, 0, -0.04, 0.04, 0.1, 0.04, 0.07), 0.05);
    d = smax(d, -egg(X, y, z, 0.115, 0.25, 0.06, 0.07, 0.062, 0.06), 0.02);
    d = smax(d, -egg(X, y, z, 0.1, 0.44, 0.035, 0.065, 0.085, 0.045), 0.02);
    d = smax(d, -egg(X, y, z, 0.12, 0.09, 0.045, 0.06, 0.055, 0.05), 0.02);
    d = smax(d, -egg(X, y, z, 0.042, 0.84, 0.04, 0.02, 0.026, 0.02), 0.01);
    return smax(d, -egg(x, y, z, 0, 0.4, -0.1, 0.05, 0.5, 0.06), 0.03);
  };
  const g = [blob(f, [-0.2, -0.14, -0.12], [0.2, 0.92, 0.2], fine(0.0165))],
    j = [
      blob(
        (x, y, z) => {
          const X = Math.abs(x);
          return smin(
            cap(X, y, z, 0.09, 0, -0.03, 0.035, 0.74, -0.05, 0.032, 0.03),
            orb(x, y, z, 0, 0.77, -0.05, 0.032),
            0.05,
          );
        },
        [-0.16, -0.07, -0.12],
        [0.16, 0.86, 0.04],
        fine(0.0165),
      ),
    ];
  for (const s of [-1, 1])
    for (let i = 0; i < 12; i++) {
      const t = i / 11,
        w = mix(0.088, 0.04, t),
        l = 0.055 * (1.2 - 0.5 * Math.abs(t - 0.55));
      g.push(at(new T.ConeGeometry(0.012, l, 6), s * w, 0.24 + t * 0.6, -0.045 - l * 0.3, -PI / 2, 0, 0));
      j.push(at(new T.ConeGeometry(0.01, l * 0.8, 6), s * (w - 0.008), 0.22 + t * 0.54, -0.03, PI / 2, 0, 0));
    }
  return { skull: paint(join(g), tone[0], K.bone, 0.25), jaw: paint(join(j), tone[1], K.bone, 0.25) };
}
const hips = () =>
  blob(
    (x, y, z) => {
      const X = Math.abs(x);
      let d = smax(
        egg(X, y, z, 0.3, 0.05, 0.12, 0.1, 0.95, 0.42),
        -egg(X, y, z, 0.3, -0.05, -0.2, 0.3, 0.2, 0.16),
        0.1,
      );
      d = smin(d, cap(X, y, z, 0.22, 0.18, -0.1, 0.06, 0.62, -1.05, 0.11, 0.15), 0.15);
      d = smin(d, cap(X, y, z, 0.22, -0.25, -0.1, 0.06, -0.75, -0.85, 0.1, 0.07), 0.15);
      return smin(d, cap(x, y, z, 0, -0.5, 0.1, 0, 0.5, 0.1, 0.2, 0.2), 0.2);
    },
    [-0.6, -1.1, -1.35],
    [0.6, 1.15, 0.7],
    0.062,
  );

export class Rig {
  // the parts, drawn as many copies
  constructor(mat, n = 1) {
    const h = head(),
      p = (g, i) => paint(g, tone[i], K.bone, 0.2),
      m = (this.m = {
        v: new Many(p(vertebra(fine(0.078)), 0), mat, 42 * n),
        r: new Many(
          p(
            rib(
              [
                [0, 0, 0],
                [0.5, -0.06, 0.06],
                [0.86, -0.2, -0.34],
                [0.8, -0.38, -0.92],
                [0.42, -0.52, -1.4],
              ],
              0.072,
              20,
              7,
            ),
            2,
          ),
          mat,
          24 * n,
        ),
        l: new Many(p(long(10, 1, 4, 0.3), 1), mat, 24 * n),
        s: new Many(h.skull, mat, n),
        j: new Many(h.jaw, mat, n),
        h: new Many(p(hips(), 1), mat, n),
      });
    this.g = new T.Group();
    for (const k in m) this.g.add(m[k].mesh);
  }
  clear() {
    for (const k in this.m) this.m[k].clear();
  }
  done() {
    for (const k in this.m) this.m[k].done();
  }
  set material(m) {
    for (const k in this.m) this.m[k].mesh.material = m;
  }
}
const X = V(),
  Y = V(),
  Z = V(),
  M = new T.Matrix4(),
  S = V(),
  C = V();
const lay = (many, p, along, up, sx, sy, sz) => {
  Y.copy(along).normalize();
  X.crossVectors(Y, up).normalize();
  Z.crossVectors(X, Y);
  M.makeBasis(X, Y, Z)
    .setPosition(p)
    .scale(S.set(sx, sy, sz));
  many.set(many.mesh.count, M);
};
const stick = (many, a, b, r, up = V(0, 0, 1)) => {
  const d = C.subVectors(b, a),
    l = d.length();
  if (l < 0.01) return;
  if (Math.abs(d.z) / l > 0.96) up = V(1, 0, 0);
  lay(many, a, d.clone(), up, r, l / 10, r);
};

const NB = 11,
  NN = 8,
  NT = 21; // vertebrae in back, neck and tail
export class Walker {
  // L is its whole length, side is 1 if it lies with its back to the top of the page when it faces right
  constructor(L, x, y, face = 0, side = 1) {
    Object.assign(this, {
      L,
      x,
      y,
      face,
      side,
      lie: 1,
      fat: 1,
      d: 0,
      path: null,
      shake: 0,
      pts: [],
      ups: [],
      jaw: 0,
      turn: 0,
    });
    for (let i = 0; i < NB + NN + NT; i++) {
      this.pts.push(V());
      this.ups.push(V());
    }
    this.feet = [V(), V()];
    this.steps = [-1, -1];
  }
  route(pts) {
    this.path = new T.CatmullRomCurve3(
      pts.map((p) => V(...p, 0)),
      false,
      'centripetal',
    );
    this.path.arcLengthDivisions = 300;
    this.len = this.path.getLength();
    this.d = 0;
    this.steps = [-1, -1];
  }
  spot(d, out = V()) {
    const t = d / this.len;
    if (t < 0) {
      this.path.getPointAt(0, out);
      this.path.getTangentAt(0, C);
      return out.addScaledVector(C, d);
    }
    if (t > 1) {
      this.path.getPointAt(1, out);
      this.path.getTangentAt(1, C);
      return out.addScaledVector(C, d - this.len);
    }
    return this.path.getPointAt(t, out);
  }
  aim(d) {
    const a = this.spot(d - 4),
      b = this.spot(d + 4);
    return Math.atan2(b.y - a.y, b.x - a.x);
  }
  // where the feet are after walking d. A planted foot stays put
  foot(j, d, out) {
    const L = this.L,
      st = L * 0.235,
      c = d / st - j * 0.5,
      n = Math.floor(c),
      u = c - n,
      at1 = (k, o) => {
        const s = (k + j * 0.5) * st + st * 0.34,
          a = this.aim(s),
          p = this.spot(s, o),
          w = (j ? 1 : -1) * L * 0.045;
        p.x += -Math.sin(a) * w;
        p.y += Math.cos(a) * w;
        return p;
      };
    if (u < 0.6) {
      at1(n, out);
      out.z = 0;
      if (n !== this.steps[j]) {
        const old = this.steps[j];
        this.steps[j] = n;
        if (old !== -1 && this.onStep) this.onStep(out, this.aim((n + j * 0.5) * st + st * 0.34), j);
      }
    } else {
      const t = smooth(0, 1, (u - 0.6) / 0.4),
        a = at1(n, V());
      at1(n + 1, out);
      out.lerp(a, 1 - t);
      out.z = Math.sin(PI * t) * L * 0.055;
    }
    return out;
  }
  draw(rig, t, clock) {
    const { L, side, fat } = this,
      m = rig.m,
      e = this.lie,
      on = this.path && e < 0.999,
      h = on ? this.aim(this.d) : this.face,
      o = on ? this.spot(this.d) : V(this.x, this.y, 0),
      c = Math.cos(h),
      s = Math.sin(h),
      hipZ = L * 0.2,
      bob = on ? Math.sin((this.d / (L * 0.235)) * TAU * 2) * L * 0.006 : 0;
    const W = (f, l, z, out = V()) => out.set(o.x + c * f - s * l, o.y + s * f + c * l, z);
    const n = NB + NN + NT,
      P = this.pts,
      U = this.ups;
    const lieUp = V(-s * side, c * side, 0.16),
      gait = on ? (this.d / (L * 0.235)) * TAU : 0;
    // the backbone: 0 is the hip, positive goes to the head
    let fx = 0,
      fy = 0,
      bx = 0,
      by = 0;
    for (let i = 0; i < NB + NN; i++) {
      const back = i < NB,
        len = back ? (0.245 * L) / NB : (0.17 * L) / NN,
        u = back ? i / NB : (i - NB) / NN,
        a = back ? 0.12 + u * 0.3 : 0.42 + u * 1.75;
      fx += Math.cos(a) * len;
      fy += Math.sin(a) * len;
      const lp = W(fx, fy * side, L * 0.013),
        q = back ? u * 0.245 : 0.245 + 0.1 * Math.sin(u * 1.5),
        z = back ? hipZ + bob + L * 0.02 * u : hipZ + bob + L * (0.02 + 0.135 * smooth(0, 1, u));
      const f2 = q * L,
        tw =
          Math.sin(gait * 0.5 + u) * L * 0.006 * (back ? u : 1 + u * 2) + this.turn * f2 * (back ? 0.1 : 0.3);
      const sp = on && this.lie < 0.02 ? this.trail(f2, tw, z) : W(f2, tw, z);
      const k = smooth(0, 1, clamp(e * 1.5 - 0.25 * (i / 18)));
      P[i].lerpVectors(sp, lp, k);
      P[i].z += Math.sin(PI * k) * L * 0.03;
      U[i].set(0, 0, 1).lerp(lieUp, k);
    }
    for (let i = 0; i < NT; i++) {
      const u = (i + 1) / NT,
        len = (0.44 * L) / NT,
        a = PI - (-0.1 + u * 1.05);
      bx += Math.cos(a) * len;
      by += Math.sin(a) * len;
      const lp = W(bx, by * side, L * 0.012 * (1 - u * 0.6)),
        wv =
          Math.sin(gait * 0.5 - u * 3.4 + 0.4) * L * 0.062 * u * u +
          Math.sin(clock * 1.3 - u * 2) * L * 0.02 * u;
      const sp =
        on && this.lie < 0.02
          ? this.trail(-0.44 * L * u, wv, hipZ * (1 - 0.22 * u) + bob)
          : W(-0.44 * L * u, wv, hipZ * (1 - 0.22 * u));
      const k = smooth(0, 1, clamp(e * 1.5 - 0.25 * u));
      P[NB + NN + i].lerpVectors(sp, lp, k);
      P[NB + NN + i].z += Math.sin(PI * k) * L * 0.02;
      U[NB + NN + i].set(0, 0, 1).lerp(lieUp, k);
    }
    const roll = this.shake * Math.sin(clock * 34) * 0.75,
      D = V(),
      up = V(),
      sd = V();
    const tan = (i) => {
      const back = i >= NB + NN;
      if (back) {
        const a = i === NB + NN ? P[0] : P[i - 1],
          b = P[Math.min(n - 1, i + 1)];
        return D.subVectors(a, b);
      }
      return D.subVectors(P[Math.min(NB + NN - 1, i + 1)], i ? P[i - 1] : P[NB + NN]);
    };
    const size = (i) =>
      i < NB
        ? 0.0245 - 0.001 * Math.abs(i - 5)
        : i < NB + NN
          ? 0.019 - 0.0009 * (i - NB)
          : 0.0225 * Math.pow(1 - (i - NB - NN) / NT, 0.8) + 0.0028;
    for (let i = 0; i < n; i++) {
      tan(i).normalize();
      up.copy(U[i]);
      if (roll) {
        const q = roll * (i < NB ? 1 : i < NB + NN ? 1.4 : 0.8) * Math.sin(1 + i * 0.22);
        sd.crossVectors(D, up);
        up.addScaledVector(sd, q);
      }
      const r = size(i) * L * (0.4 + 0.6 * fat),
        l = L * (i < NB ? 0.0255 : i < NB + NN ? 0.0245 : 0.0235);
      lay(m.v, P[i], D, up, r, l * 1.02, r * 1.15);
      if (i > 1 && i < NB + 1) {
        const k = L * 0.078 * Math.sin(PI * clamp((i - 0.6) / (NB + 0.6))) ** 0.6;
        for (const q of [-1, 1]) lay(m.r, P[i], D, up, q * k * (1 - 0.28 * e), k, k * 1.05);
      }
    }
    // hips and head
    tan(0).normalize();
    up.copy(U[0]);
    sd.crossVectors(D, up);
    up.addScaledVector(sd, roll);
    lay(m.h, P[0], D, up, L * 0.062, L * 0.085, L * 0.075);
    const N = NB + NN - 1;
    D.subVectors(P[N], P[N - 1]).normalize();
    const hd = V();
    if (e < 0.5)
      hd.set(Math.cos(h + this.turn), Math.sin(h + this.turn), -0.12 + 0.1 * Math.sin(clock * 1.7));
    else hd.copy(D).applyAxisAngle(V(0, 0, 1), 0.5 * side);
    hd.normalize();
    up.copy(U[N]);
    sd.crossVectors(hd, up);
    up.addScaledVector(sd, roll * 1.4);
    const hp = P[N].clone().addScaledVector(D, L * 0.018),
      sc = L * 0.175 * (0.55 + 0.45 * fat);
    lay(m.s, hp, hd, up, sc, sc, sc);
    const jd = hd.clone().addScaledVector(up.normalize(), -(0.12 + 0.5 * this.jaw + 0.18 * e));
    lay(m.j, hp.clone().addScaledVector(up, -L * 0.008), jd, up, sc, sc * 0.96, sc);
    // legs
    const l1 = L * 0.155,
      l2 = L * 0.165,
      k = smooth(0, 1, clamp(e * 1.35));
    for (let j = 0; j < 2; j++) {
      const q = j ? 1 : -1,
        hip = P[0].clone().addScaledVector(sd.set(-s, c, 0), q * L * 0.032 * (1 - k)),
        foot = this.feet[j];
      if (on) this.foot(j, this.d, foot);
      else W(L * 0.03, q * L * 0.045, 0, foot);
      const a = on ? this.aim(this.d) : h,
        fwd = V(Math.cos(a), Math.sin(a), 0),
        ank = foot.clone().addScaledVector(fwd, -L * 0.045);
      ank.z += L * 0.078;
      const knee = bend(hip, ank, l1, l2, fwd);
      const g = j ? 1 : 0,
        lk = W(L * (0.075 + 0.05 * g), -side * L * (0.135 - 0.02 * g), L * 0.014 + j * L * 0.012),
        la = W(L * (-0.045 + 0.075 * g), -side * L * (0.235 + 0.02 * g), L * 0.012 + j * L * 0.008),
        lf = W(L * (0.028 + 0.09 * g), -side * L * (0.285 + 0.03 * g), L * 0.008);
      hip.z = mix(hip.z, L * 0.016, k * 0.6);
      knee.lerp(lk, k);
      ank.lerp(la, k);
      const ft = foot.clone().lerp(lf, k);
      stick(m.l, hip, knee, L * 0.0175 * fat);
      stick(m.l, knee, ank, L * 0.0135 * fat);
      stick(m.l, ank, ft.clone().setZ(ft.z + L * 0.012), L * 0.011 * fat);
      const ta = mix(a, h - side * 0.5, k);
      for (let i = -1; i < 2; i++) {
        const b = ta + i * 0.5,
          w = L * (i ? 0.058 : 0.072),
          tip = V(ft.x + Math.cos(b) * w, ft.y + Math.sin(b) * w, ft.z + L * 0.004);
        stick(m.l, V(ft.x, ft.y, ft.z + L * 0.012), tip, L * 0.0075 * fat);
      }
      const sh = P[NB - 1].clone();
      sh.z -= L * 0.05 * (1 - k);
      sh.addScaledVector(sd.set(-s, c, 0), q * L * 0.03 * (1 - k));
      const el = sh
          .clone()
          .addScaledVector(fwd, -L * 0.012)
          .add(V(0, 0, -L * 0.045)),
        ha = el
          .clone()
          .addScaledVector(fwd, L * 0.045 + Math.sin(gait + j * PI) * L * 0.008)
          .add(V(0, 0, -L * 0.01));
      el.lerp(W(L * (0.255 + 0.02 * j), side * L * (0.01 - 0.035 * j), L * 0.012), k);
      ha.lerp(W(L * (0.3 + 0.02 * j), side * L * (-0.03 - 0.03 * j), L * 0.01), k);
      stick(m.l, sh, el, L * 0.0085 * fat);
      stick(m.l, el, ha, L * 0.0065 * fat);
    }
  }
  trail(f, lat, z) {
    const d = this.d + f,
      a = this.aim(d),
      p = this.spot(d);
    return p.set(p.x - Math.sin(a) * lat, p.y + Math.cos(a) * lat, z);
  }
}
