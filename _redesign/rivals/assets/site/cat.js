/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One cat, drawn twice: black with white lines, and white with black lines. Units: about 110 from the feet to the tips of the ears, y up, x forward.
import { TAU, clamp, mix, smooth, curve, shape, limb, stroke, dab, feather, wet } from './ink.js';

export const REST = {
  px: 0,
  py: 32,
  cx: 2,
  cy: 55,
  bend: 1.5,
  hx: 3,
  hy: 25.5,
  hr: 0,
  yaw: 0.45,
  hsx: 1,
  hsy: 1,
  a1x: -13,
  a1y: -21,
  a1b: -1,
  a2x: 14,
  a2y: -20,
  a2b: 1,
  l1x: -7,
  l1y: 0,
  l1r: 0,
  l2x: 8,
  l2y: 0,
  l2r: 0,
  k1: 1,
  k2: 1,
  eo: 1,
  lt: 0,
  lb: 0,
  ps: 1,
  lx: 0,
  ly: 0,
  sm: 0.3,
  mo: 0,
  mw: 1,
  e1: 0,
  e2: 0,
  ta: 2.5,
  tc: -0.12,
  puff: 0,
  sq: 1,
  rot: 0,
  w1: 0,
  w2: 0,
  wsk: 0,
};
const F = [
  [0, 18.6],
  [12, 17.2],
  [21, 10.5],
  [24.6, 1.5],
  [28.6, -3.6, 1],
  [24, -5.6, 1],
  [25.6, -11, 1],
  [15.5, -16],
  [0, -18.6],
  [-15.5, -16],
  [-25.6, -11, 1],
  [-24, -5.6, 1],
  [-28.6, -3.6, 1],
  [-24.6, 1.5],
  [-21, 10.5],
  [-12, 17.2],
];
const S = [
  [0, 19],
  [11, 16.8],
  [18.2, 10],
  [20.8, 3.6],
  [25.6, -0.4],
  [28.2, -4.6],
  [24, -12],
  [14, -16.4],
  [2, -17.6],
  [-8, -15.4],
  [-18.5, -14.6, 1],
  [-17, -8.6, 1],
  [-25, -5.4, 1],
  [-21.5, 2.5],
  [-18.6, 11],
  [-10, 17.2],
];
const EAR = [
    [
      [-21.5, 9],
      [-22, 33.5],
      [-5, 17.6],
    ],
    [
      [5, 17.6],
      [22, 33.5],
      [21.5, 9],
    ],
  ],
  EARS = [
    [
      [-17, 11],
      [-15, 36],
      [1.5, 18],
    ],
    [
      [3, 17.6],
      [10, 33],
      [14.5, 13],
    ],
  ];
const m2 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), t < 0.5 ? a[2] : b[2]];

export class Cat {
  constructor(white) {
    this.white = white;
    this.K = white ? '#fff' : '#000';
    this.L = white ? '#000' : '#fff';
    this.x = 0;
    this.y = 0;
    this.s = 1;
    this.face = white ? 1 : -1;
    this.pose = { ...REST };
    this.tail = Array.from({ length: 13 }, (_, i) => [-10 - i * 4, 24 + i * 2]);
    this.held = null;
    this.seed = white ? 3 : 8;
    this.soot = 0;
    this.hands = ['mitt', 'mitt'];
    this.front = [1, 0];
    this.lines = [];
    this.flat = 0;
    this.vx = 0;
    this.vy = 0;
  }
  // the tail is a chain that wants a curl but has weight: it arrives after the cat does
  wag(dt, settle = false) {
    const p = this.pose,
      T = this.tail,
      u = this.axis(),
      b = this.root(u),
      n = T.length - 1,
      seg = 5.6 + p.puff * 0.6 + (this.path ? 2 : 0);
    T[0] = b;
    let a = p.ta;
    for (let i = 1; i <= n; i++) {
      a = this.path
        ? this.path[i - 1]
        : a + p.tc * (0.5 + (i / n) * 1.1) + 0.05 * Math.sin((this.t || 0) * 2.1 - i * 0.55) * (i / n);
      const want = [T[i - 1][0] + Math.cos(a) * seg, T[i - 1][1] + Math.sin(a) * seg],
        k = settle ? 1 : 1 - Math.exp(-dt * mix(30, 9, i / n));
      const x = T[i][0] - this.vx * this.face * dt * 0.0 + (want[0] - T[i][0]) * k,
        y = T[i][1] + (want[1] - T[i][1]) * k,
        dx = x - T[i - 1][0],
        dy = y - T[i - 1][1],
        l = Math.hypot(dx, dy) || 1;
      T[i] = [T[i - 1][0] + (dx / l) * seg, T[i - 1][1] + (dy / l) * seg];
    }
  }
  drag(dx, dy) {
    for (let i = 1; i < this.tail.length; i++) {
      this.tail[i][0] -= (dx * i) / 12;
      this.tail[i][1] -= (dy * i) / 12;
    }
  } // the cat moved, the tail has not heard yet
  axis() {
    const p = this.pose,
      dx = p.cx - p.px,
      dy = p.cy - p.py,
      l = Math.hypot(dx, dy) || 1;
    return { x: dx / l, y: dy / l, l };
  }
  root(u) {
    const p = this.pose;
    return [p.px - u.x * 3 - u.y * 9, p.py - u.y * 3 + u.x * 9];
  }
  head() {
    const p = this.pose;
    return [p.cx + p.hx, p.cy + p.hy];
  }
  // a point of the cat in page units
  spot(x, y) {
    const p = this.pose,
      c = Math.cos(p.rot),
      s = Math.sin(p.rot),
      X = x * this.face,
      Y = y * p.sq,
      W = X / Math.sqrt(p.sq);
    return [this.x + (W * c - Y * s) * this.s, this.y - (W * s + Y * c) * this.s * (this.up || 1)];
  }

  draw(x) {
    const p = this.pose,
      { K, L } = this;
    wet.id = this.seed * 1000;
    x.save();
    x.translate(this.x, this.y);
    x.scale(this.s, -this.s * (this.up || 1));
    x.rotate(p.rot);
    x.scale(this.face / Math.sqrt(p.sq), p.sq);
    x.lineJoin = 'round';
    x.lineCap = 'round';
    const lw = 1.5,
      ox = 0.7 * this.face,
      oy = -0.75 * (this.up || 1),
      group = (...ps) => {
        x.strokeStyle = L;
        for (const [w, a, b] of [
          [lw * 2, 0, 0],
          [lw * 2, ox, oy],
        ]) {
          x.save();
          x.translate(a, b);
          x.lineWidth = w;
          for (const q of ps) x.stroke(q);
          x.restore();
        }
        x.fillStyle = K;
        for (const q of ps) x.fill(q);
      },
      line = (q) => {
        x.fillStyle = L;
        x.fill(q);
      },
      patch = (a, b, r) => {
        x.fillStyle = K;
        x.beginPath();
        x.arc(a, b, r, 0, TAU);
        x.fill();
      };
    const u = this.axis(),
      n = [u.y, -u.x],
      w = clamp(Math.sqrt(25 / u.l), 0.62, 1.7),
      P = (a, b) => [p.px + u.x * a + n[0] * b, p.py + u.y * a + n[1] * b],
      C = (a, b) => [p.cx + u.x * a + n[0] * b, p.cy + u.y * a + n[1] * b],
      M = (b) => [(p.px + p.cx) / 2 + n[0] * (b + p.bend), (p.py + p.cy) / 2 + n[1] * (b + p.bend)],
      H = this.head();
    // tail
    const pf = p.puff;
    group(
      limb(
        new Path2D(),
        this.tail,
        (t) =>
          pf
            ? mix(3, 8.5, smooth(0, 0.5, t)) * (1 - smooth(0.75, 1.02, t) * 0.95)
            : mix(3.1, 4.3, smooth(0.3, 0.85, t)) * (1 - smooth(0.84, 1.02, t) * 0.93),
        pf ? 22 : 16,
        { spiky: pf * 0.55, cap: 1 },
      ),
    );
    // far leg and arm
    const leg = (jx, jy, fx, fy, r, k) => {
      const d = Math.hypot(fx - jx, fy + 5 - jy),
        l = 17.5,
        q = d < l * 2 ? Math.sqrt(l * l - (d * d) / 4) * 0.85 : 0,
        mx = (jx + fx) / 2 - ((fy + 5 - jy) / d) * q * k,
        my = (jy + fy + 5) / 2 + ((fx - jx) / d) * q * k,
        st = clamp(35 / Math.max(35, d), 0.55, 1),
        c = Math.cos(r),
        s = Math.sin(r),
        f = (a, b, e) => [fx + a * c - b * s, fy + a * s + b * c, e];
      const leg_ = limb(
          new Path2D(),
          [[jx, jy], [mx, my], f(0, 5)],
          (t) => mix(6.6, 3.3, smooth(0, 0.75, t)) * st,
          10,
        ),
        foot = shape([
          f(-6, 0.9),
          f(-5.4, 5),
          f(0, 7.4),
          f(7.5, 7.6),
          f(14, 6.4),
          f(16.6, 2.6),
          f(13.5, 0),
          f(-3, 0),
        ]),
        toes = new Path2D();
      stroke(toes, [f(9.6, 6), f(10.6, 3.8), f(10.2, 1.2)], 1.3, { tip: 0.3 });
      stroke(toes, [f(13.2, 5.2), f(13.9, 3.2), f(13.4, 1.1)], 1.2, { tip: 0.3 });
      group(leg_, foot);
      line(toes);
    };
    const arm = (jx, jy, hx, hy, k, kind, wr) => {
      const dx = hx - jx,
        dy = hy - jy,
        d = Math.hypot(dx, dy) || 1,
        l = 16,
        q = d < l * 2 ? Math.sqrt(l * l - (d * d) / 4) * 0.9 : 0,
        ex = (jx + hx) / 2 - (dy / d) * q * k,
        ey = (jy + hy) / 2 + (dx / d) * q * k,
        st = clamp(32 / Math.max(32, d), 0.5, 1),
        a = Math.atan2(hy - ey, hx - ex) + wr,
        c = Math.cos(a),
        s = Math.sin(a),
        f = (g, h, e) => [hx + g * c - h * s, hy + g * s + h * c, e],
        G = [
          limb(
            new Path2D(),
            [[jx, jy], [ex, ey], f(-1, 0)],
            (t) => mix(4.3, 2.9, smooth(0, 0.8, t)) * st,
            10,
          ),
        ],
        T = new Path2D();
      if (kind === 'mitt') {
        G.push(shape([f(-3, 4), f(3, 6.2), f(9, 4.6), f(11, 0), f(9, -4.6), f(3, -6), f(-3, -4)]));
        stroke(T, [f(10.4, 1.9), f(8, 2), f(5.6, 1.8)], 1.2, { tip: 0.3 });
        stroke(T, [f(10.2, -1.7), f(8, -1.7), f(5.6, -1.6)], 1.2, { tip: 0.3 });
      } else if (kind === 'fist') {
        G.push(shape([f(-2, 4.6), f(4, 6.6), f(9, 4.4), f(9.8, 0), f(9, -4.4), f(4, -6.6), f(-2, -4.6)]));
        for (const v of [2.6, 0, -2.6]) stroke(T, [f(9, v), f(6.8, v)], 1.1, { tip: 0.4 });
      } else {
        const g = (r, len, w) => {
            const R = a + r,
              X = hx + Math.cos(a) * 3,
              Y = hy + Math.sin(a) * 3;
            return [
              [X, Y],
              [X + Math.cos(R) * len * 0.6, Y + Math.sin(R) * len * 0.6],
              [X + Math.cos(R) * len, Y + Math.sin(R) * len],
              w,
            ];
          },
          fan =
            kind === 'point'
              ? [
                  [0.02, 15, 2.7],
                  [-0.75, 6, 3.4],
                  [-1.3, 5.5, 3.2],
                  [1.3, 7.5, 2.5],
                ]
              : [
                  [0.55, 10.5, 2.9],
                  [0, 12, 3],
                  [-0.55, 10.5, 2.9],
                  [1.45, 8.5, 2.6],
                ];
        G.push(dab(new Path2D(), hx + c * 2.5, hy + s * 2.5, 6, 5.6));
        for (const [r, len, w] of fan) {
          const [A, B, D] = g(r, len, w);
          G.push(limb(new Path2D(), [A, B, D], () => w, 4));
          if (kind === 'claw' && r !== 1.45) {
            const R = a + r;
            G.unshift(
              shape([
                [D[0] + Math.cos(R + 1.5) * 1.9, D[1] + Math.sin(R + 1.5) * 1.9, 1],
                [D[0] + Math.cos(R) * 5, D[1] + Math.sin(R) * 5],
                [D[0] + Math.cos(R - 0.5) * 9.5, D[1] + Math.sin(R - 0.5) * 9.5, 1],
                [D[0] + Math.cos(R - 1.5) * 1.9, D[1] + Math.sin(R - 1.5) * 1.9, 1],
              ]),
            );
          }
        }
      }
      group(...G);
      line(T);
    };
    const sh2 = C(1, 4.5 * w),
      sh1 = C(0, -4 * w),
      hip2 = P(-1, 5),
      hip1 = P(-1, -4),
      A1 = [p.cx + p.a1x, p.cy + p.a1y],
      A2 = [p.cx + p.a2x, p.cy + p.a2y];
    leg(hip2[0], hip2[1], p.l2x, p.l2y, p.l2r, p.k2);
    if (!this.front[1]) arm(sh2[0], sh2[1], A2[0], A2[1], p.a2b, this.hands[1], p.w2);
    // body
    const neck = limb(
      new Path2D(),
      [C(2, 0), [mix(p.cx, H[0], 0.5) + u.x * 1.5, mix(p.cy, H[1], 0.5) + u.y * 1.5], H],
      (t) => mix(6, 5.6, t),
      6,
    );
    group(
      shape([
        P(-9, 1),
        P(-6, 9.5 * w),
        P(1, 12.4 * w),
        M(10.2 * w),
        C(0, 7.6 * w),
        C(6.5, 4),
        C(6.5, -4),
        C(0, -7.6 * w),
        M(-8 * w),
        P(1, -11.4 * w),
        P(-6, -9.5 * w),
      ]),
      neck,
    );
    {
      const T = new Path2D();
      for (let i = 0; i < 3; i++) {
        const a = C(-3 - i * 3.6, (2.5 + i * 1.2) * w),
          b = C(-8 - i * 3.6, (4 + i * 0.8) * w);
        stroke(T, [a, [(a[0] + b[0]) / 2 + 1, (a[1] + b[1]) / 2], b], 1.7, { tip: 0.1, b: 0.4 });
      }
      line(T);
    }
    leg(hip1[0], hip1[1], p.l1x, p.l1y, p.l1r, p.k1);
    {
      const q = P(3, -3.5);
      patch(q[0], q[1], 6.6 * Math.min(w, 1.05));
      const T = new Path2D();
      feather(
        T,
        P(8, -8.4 * w),
        P(u.l + 1, -7.2 * w),
        7,
        5,
        [n[0] * 0.8 - u.x * 0.6, n[1] * 0.8 - u.y * 0.6],
        1.6,
        this.seed,
      );
      line(T);
    }
    if (this.held && !this.over) this.held(x, [(A1[0] + A2[0]) / 2, (A1[1] + A2[1]) / 2], this);
    if (this.front[0] === 0) {
      arm(sh1[0], sh1[1], A1[0], A1[1], p.a1b, this.hands[0], p.w1);
    }
    // collar
    {
      const c0 = [mix(p.cx, H[0], 0.27), mix(p.cy, H[1], 0.27)],
        hd = Math.atan2(H[1] - p.cy, H[0] - p.cx),
        q = (a, b) => [
          c0[0] + Math.cos(hd) * a - Math.sin(hd) * b,
          c0[1] + Math.sin(hd) * a + Math.cos(hd) * b,
        ];
      line(limb(new Path2D(), [q(1, 6.6), q(-0.6, 0), q(1, -6.6)], () => 1.5, 6));
      this.bell = q(-3.6, -3.6 * (p.yaw * 0.8 + 0.2));
    }
    this.face_(x, H, group, line, K, L);
    {
      const T = dab(new Path2D(), this.bell[0], this.bell[1], 3.5);
      x.strokeStyle = K;
      x.lineWidth = 1.6;
      x.stroke(T);
      line(T);
      const s = new Path2D();
      stroke(
        s,
        [
          [this.bell[0] - 2.2, this.bell[1] - 0.8],
          [this.bell[0], this.bell[1] - 1.2],
          [this.bell[0] + 2.2, this.bell[1] - 0.8],
        ],
        1.1,
        { tip: 0.5 },
      );
      x.fillStyle = K;
      x.fill(s);
    }
    if (this.held && this.over) this.held(x, [(A1[0] + A2[0]) / 2, (A1[1] + A2[1]) / 2], this);
    if (this.front[1]) arm(sh2[0], sh2[1], A2[0], A2[1], p.a2b, this.hands[1], p.w2);
    if (this.front[0] !== 0) {
      arm(sh1[0], sh1[1], A1[0], A1[1], p.a1b, this.hands[0], p.w1);
      const q = C(2, -2.5);
      patch(q[0], q[1], 4.1);
    }
    x.restore();
  }

  face_(x, H, group, line, K, L) {
    const p = this.pose,
      y = Math.abs(p.yaw),
      sg = p.yaw < 0 ? -1 : 1,
      t = smooth(0, 1, y);
    x.save();
    x.translate(H[0], H[1]);
    x.rotate(p.hr);
    x.scale(p.hsx * sg, p.hsy);
    const out = F.map((a, i) => m2(a, S[i], t)),
      hd = shape(out),
      ears = [0, 1].map((i) => {
        const e = EAR[i].map((a, j) => m2(a, EARS[i][j], t)),
          fl = sg > 0 ? (i ? p.e2 : p.e1) : i ? p.e1 : p.e2,
          sd = i ? 1 : -1,
          back = mix(sd, -1, t),
          tip = [e[1][0] + fl * back * 11, e[1][1] - fl * 17],
          ia = [mix(e[0][0], e[2][0], 0.22), mix(e[0][1], e[2][1], 0.22)],
          ib = [mix(e[0][0], e[2][0], 0.78), mix(e[0][1], e[2][1], 0.78)],
          it = [mix(mix(e[0][0], e[2][0], 0.5), tip[0], 0.74), mix(mix(e[0][1], e[2][1], 0.5), tip[1], 0.74)];
        const bow = (a, b, k) => [
          mix(a[0], b[0], 0.5) + (b[1] - a[1]) * k,
          mix(a[1], b[1], 0.5) - (b[0] - a[0]) * k,
        ];
        return {
          o: shape([
            [...e[0], 1],
            bow(e[0], tip, -0.1),
            [...tip, 1],
            bow(tip, e[2], -0.07),
            [...e[2], 1],
            [mix(e[0][0], e[2][0], 0.5), mix(e[0][1], e[2][1], 0.5) - 6],
          ]),
          i: shape([[...ia, 1], bow(ia, it, -0.09), [...it, 1], bow(it, ib, -0.05), [...ib, 1]]),
        };
      });
    group(ears[0].o, ears[1].o, hd);
    line(ears[0].i);
    line(ears[1].i);
    {
      x.fillStyle = K;
      const T = new Path2D();
      ears.forEach((e, i) => {
        const b = m2(EAR[i][0], EARS[i][0], t),
          c = m2(EAR[i][2], EARS[i][2], t),
          tp = m2(EAR[i][1], EARS[i][1], t);
        for (const k of [0.36, 0.54, 0.7])
          stroke(
            T,
            [
              [mix(b[0], c[0], k), mix(b[1], c[1], k) - 1],
              [mix(mix(b[0], c[0], k), tp[0], 0.22), mix(mix(b[1], c[1], k), tp[1], 0.22)],
            ],
            1.5,
            { b: 0.2, tip: 0.05, n: 4 },
          );
      });
      x.fill(T);
    }
    x.save();
    x.clip(hd);
    // eyes: an oval, cut by the two lids
    const gl = p.lx * sg,
      eye = (cx, cy, rx, ry, side) => {
        const top = (q) =>
            mix(-ry * 0.9, ry * 1.05, p.eo) +
            p.lt * side * -(q / rx) * ry * 0.62 -
            Math.max(0, Math.abs(p.lt)) * ry * 0.12,
          bot = (q) => -ry * 1.02 + p.lb * ry * (1.1 - 0.5 * (q / rx) ** 2),
          o = [],
          u = [];
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * TAU,
            X = Math.cos(a) * rx,
            Y = Math.sin(a) * ry;
          o.push([cx + X, cy + Math.max(Math.min(Y, top(X)), bot(X))]);
        }
        const sl = this.dot ? 1 : 0.62,
          pr = rx * 0.6 * p.ps * sl,
          ph = ry * 0.74 * Math.min(1.1, p.ps ** 0.7),
          qx = gl * rx * 0.5,
          qy = p.ly * ry * 0.42;
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * TAU,
            X = clamp(qx + Math.cos(a) * pr, -rx * 0.93, rx * 0.93),
            Y = qy + Math.sin(a) * ph;
          u.push([cx + X, cy + Math.max(Math.min(Y, top(X) - 0.3), bot(X) + 0.3)]);
        }
        const O = new Path2D(),
          U = new Path2D();
        o.forEach((q, i) => (i ? O.lineTo(...q) : O.moveTo(...q)));
        O.closePath();
        u.forEach((q, i) => (i ? U.lineTo(...q) : U.moveTo(...q)));
        U.closePath();
        return [O, U];
      };
    const A = [mix(-9.2, 4.6, t), 4.4, mix(7.2, 6.2, t), 8.9, -1],
      B = [mix(9.2, 17.6, t) + 2.2 * t * (1 - t) * 4 * 0.5, 4.4, mix(7.2, 2.5, t), mix(8.9, 8, t), 1];
    if (this.dizzy) {
      for (const [cx, cy, rx] of [A, B]) {
        const q = [];
        for (let i = 0; i <= 26; i++) {
          const a = (i / 26) * TAU * 2.2 + (this.t || 0) * 9,
            r = (i / 26) * rx * 1.05;
          q.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
        }
        line(limb(new Path2D(), q, () => 0.75, 40));
      }
    } else if (p.eo < 0.07) {
      const T = new Path2D();
      for (const [cx, cy, rx, , sd] of [A, B])
        stroke(
          T,
          [
            [cx - rx, cy - 2.4 + p.lt * sd * 3 + (this.glad ? -2 : 1.6)],
            [cx, cy - 2.4 + (this.glad ? 2.6 : -1.6)],
            [cx + rx, cy - 2.4 - p.lt * sd * 3 + (this.glad ? -2 : 1.6)],
          ],
          2.4,
          { a: 0.15, b: 0.85, tip: 0.4 },
        );
      line(T);
    } else
      for (const e of [A, B]) {
        const [O, U] = eye(...e);
        line(O);
        x.fillStyle = K;
        x.fill(U);
      }
    // nose and mouth
    const N = [mix(0, 25.2, t), mix(-8.6, -2.2, t * t * t)],
      sm = p.sm * 5,
      T = new Path2D();
    curve(T, [
      [N[0] - 3.3 * mix(1, 0.8, t), N[1] + 1.9],
      [N[0], N[1] + 2.5],
      [N[0] + 3.3 * mix(1, 0.7, t), N[1] + 1.9],
      [N[0] + 0.3, N[1] - 1.8],
    ]);
    const mL = [mix(-9, 9.5, t) * p.mw, mix(-12, -11, t) + sm],
      mR = [mix(9, 26.4, t), mix(-12, -8.4, t * t) + sm * mix(1, 0.2, t)],
      mC = [mix(0, 22.6, t), mix(-11.9, -7.6, t * t)];
    if (p.mo > 0.04) {
      const d = p.mo * 13,
        w = mix(1, 0.8, t),
        hole = shape(
          [
            [mL[0], mL[1], 1],
            [mix(mL[0], mC[0], 0.5), mC[1] - 0.6],
            [...mC],
            [mix(mR[0], mC[0], 0.5), mC[1] - 0.6],
            [mR[0], mR[1], 1],
            [mix(mR[0], mC[0], 0.35) + (this.grit ? 1 : 0), mC[1] - d * (this.grit ? 0.75 : 0.8)],
            [mC[0], mC[1] - d],
            [mix(mL[0], mC[0], 0.35), mC[1] - d * (this.grit ? 0.75 : 0.8)],
          ],
          true,
        );
      x.restore();
      x.save();
      if (p.mo > 0.55)
        group(
          shape([
            [mL[0] - 1, mL[1] - 1],
            [mC[0] - 7 * w, mC[1] - d * 0.8 - 2.4],
            [mC[0], mC[1] - d - 3.4],
            [mC[0] + 6 * w, mC[1] - d * 0.8 - 2.4],
            [mR[0] + 0.5, mR[1] - 1],
            [mC[0], mC[1] + 3],
          ]),
        );
      line(hole);
      x.clip(hole);
      x.fillStyle = K;
      if (this.grit) {
        const g = new Path2D();
        limb(
          g,
          [
            [mL[0] - 2, (mL[1] + mC[1] - d) / 2 + 0.6],
            [mC[0], mC[1] - d * 0.5],
            [mR[0] + 2, (mR[1] + mC[1] - d) / 2 + 0.6],
          ],
          () => 0.45,
          6,
        );
        for (let i = -3; i <= 3; i++)
          limb(
            g,
            [
              [mC[0] + i * 3.4 * w, mC[1] + 5],
              [mC[0] + i * 3.2 * w, mC[1] - d - 2],
            ],
            () => 0.42,
            2,
          );
        x.fill(g);
      } else {
        const g = new Path2D();
        dab(g, mC[0] + 1, mC[1] - d * 1.02, 5.6 * w, d * 0.42);
        x.fill(g);
        const f = new Path2D();
        for (const s of [-1, 1])
          curve(f, [
            [mC[0] + s * 5.6 * w - 1.7, mC[1] + 2.5, 1],
            [mC[0] + s * 5.6 * w + 1.7, mC[1] + 2.5, 1],
            [mC[0] + s * 5.2 * w, mC[1] - 4.4, 1],
          ]);
        x.fill(f);
      }
    } else {
      stroke(
        T,
        [
          [N[0] - 0.1, N[1] - 1.4],
          [mix(N[0], mC[0], 0.6), mix(N[1], mC[1], 0.7)],
          [mC[0], mC[1]],
        ],
        1.4,
        { tip: 0.6 },
      );
      stroke(
        T,
        [
          [mC[0] + 0.3, mC[1]],
          [mix(mL[0], mC[0], 0.55), Math.min(mC[1], mL[1]) - 2.0],
          [mL[0], mL[1]],
        ],
        1.9,
        { a: 0.3, b: 0.6, tip: 0.25 },
      );
      stroke(
        T,
        [
          [mC[0] - 0.3, mC[1]],
          [mix(mR[0], mC[0], 0.55), Math.min(mC[1], mR[1]) - 1.9],
          [mR[0], mR[1]],
        ],
        1.9,
        { a: 0.3, b: 0.6, tip: 0.25 },
      );
    }
    line(T);
    x.restore();
    {
      const f = new Path2D();
      feather(f, [mix(-13, -14, t), 13.6], [mix(1, 1, t), 16.6], 6, 5, [0.16, -1], 1.4, this.seed + 4);
      line(f);
    }
    // whiskers turn over where they leave the fur
    x.globalCompositeOperation = 'difference';
    x.fillStyle = '#fff';
    {
      const W = new Path2D(),
        a = mix(-13, 10, t),
        b = mix(13, 24, t);
      for (let i = 0; i < 3; i++) {
        const dy = -8.4 - i * 2.9,
          sp = (i - 1) * 4.4 + p.wsk * 4;
        limb(
          W,
          [
            [a, dy],
            [a - 13, dy - 0.4 - sp * 0.4 + 1],
            [a - 27 + i, dy - sp - 1.6],
          ],
          (q) => 0.85 * (1 - q * 0.92),
          6,
          { cap: 0 },
        );
        limb(
          W,
          [
            [b, dy],
            [b + mix(13, 9, t), dy - 0.4 - sp * 0.4 + 1],
            [b + mix(27, 19, t) - i, dy - sp - 1.6],
          ],
          (q) => 0.85 * (1 - q * 0.92),
          6,
          { cap: 0 },
        );
      }
      x.fill(W);
    }
    x.restore();
  }
}
