// The way across: where the lens is, what the two moulds are doing, and which words stand over what. Scrolling is walking.
import { clamp, mix, smooth, rng } from './kit/shape.js';
import { mould } from './mould.js';
import { land, way } from './land.js';
const NEVER = 1e9,
  DIVE = 0.56; // how far into the dive this view takes over from the one from above

export function trek(gl, { small, soft, still, pinned }) {
  const $ = (s, e = document) => e.querySelector(s),
    $$ = (s, e = document) => [...e.querySelectorAll(s)],
    X = small ? 0.42 : 1,
    LX = small ? 1240 : 2500,
    LD = 6300,
    g = small ? 24 : 31,
    view = land(gl, { small, soft, full: pinned || still }),
    R = rng(23),
    segs = new Float32Array(8 * 14000);
  const talks = $('.talks'),
    posts = $('.posts-map'),
    last = $('.last'),
    me = { view },
    net = mould(LX, LD, g, 29),
    wx = (x) => x - LX / 2,
    nx = (x) => x + LX / 2;
  let W = 0,
    H = 0,
    t = 0,
    d = 0,
    q = 0,
    dim = 1,
    ptr = null,
    tideAt = 1500,
    redAt = 3300,
    given = [],
    salt = [],
    dust = [],
    cuts = [],
    cam = null,
    at = {},
    beatIn = 0,
    turn = 0,
    nV = 0,
    slide = 0,
    lamp = [0, 0];

  /* ---- what is on the ground ---- */
  const oat = (o, el) => ({
    cov: 0,
    seed: R() * 0.98 + ((R() * 31) | 0),
    tilt: 0.9,
    spin: 0,
    kin: 0,
    lift: 0,
    el,
    ...o,
  });
  const three = $$('.spot', talks).map((el, i) =>
    oat(
      {
        x: (small ? [255, -215, 120] : [205, -124, -560])[i] * X,
        d: (small ? [560, 800, 1120] : [600, 880, 1270])[i],
        r: [104, 128, 118][i] * (small ? 0.62 : 1),
        tilt: [1.05, 0.92, 1.16][i],
        spin: [0.42, -0.38, 0.22][i],
        seed: [2.13, 28.57, 5.82][i],
      },
      el,
    ),
  );
  // and a few more, fallen against them
  const props = [
    [0, -74, -74, 58, 0.3, 2.1, 7.31],
    [1, 118, -52, 84, 1.24, 0.72, 20.44],
    [1, -112, -58, 58, 0.24, 0.4, 11.9],
    [2, 150, -44, 86, 0.52, -0.8, 3.27],
    [2, -118, -30, 60, 1.18, -0.9, 25.66],
  ].map(([k, x, D, r, tilt, spin, seed]) =>
    oat({
      on: k,
      x: three[k].x + x * (small ? 0.62 : 1),
      d: three[k].d + D * (small ? 0.62 : 1),
      r: r * (small ? 0.62 : 1),
      tilt,
      spin,
      seed,
    }),
  );
  const miles = $$('.spot', posts).map((el, i) => {
    const D = 1640 + i * 420,
      s = i % 2 ? 1 : -1;
    return oat(
      {
        x: way(D, X) + s * 168 * X,
        d: D,
        r: small ? 34 : 50,
        tilt: 0.7 + 0.45 * R(),
        spin: (R() - 0.5) * 1.3,
        kin: s > 0 ? 1 : 0,
        side: s,
      },
      el,
    );
  });
  const FOREST = 1640 + 420 * 6 + 260,
    END = FOREST + 420;
  for (const o of [...three, ...miles])
    o.f = net.feed({ x: nx(o.x), y: o.d, far: 380, kin: o.kin, weight: 1.2, o }, true);
  for (let y = 420; y < FOREST + 260; y += small ? 150 : 210)
    for (let i = 0; i < (small ? 3 : 6); i++) {
      const x = (R() - 0.5) * LX * 0.94,
        D = y + R() * 190,
        r = D > 1480 && x > way(D, X) + 120 * X;
      if (Math.abs(x - way(D, X)) < 46 && D > 900) continue;
      net.feed({ x: nx(x), y: D, far: 420, kin: r ? 1 : 0, weight: 0.55 + 0.5 * R() }, true);
    }
  for (let y = FOREST + 260; y < LD - 200; y += 420)
    for (let i = 0; i < 2; i++)
      net.feed(
        {
          x: nx(way(y, X) + (i ? 1 : -1) * (120 + 300 * R()) * X),
          y: y + R() * 200,
          far: 420,
          kin: 0,
          weight: 0.5,
        },
        true,
      );
  net.spine((y) => nx(way(y, X)), 1080, LD - 80, 2.3);
  net.smell();

  /* ---- where things have got to, from how far down the page we are ---- */
  const key = () => {
    const y = scrollY,
      r = (e) => {
        const b = e.getBoundingClientRect();
        return [b.top + y, b.bottom + y];
      },
      [a0, a1] = r(talks),
      [b0, b1] = r(posts),
      [, c1] = r(last);
    at = {
      dive: a0 - H * 0.22,
      down: a0 + H * 0.72,
      talk: a0 + H * 0.8,
      talked: a1 - H,
      write: b0 + H * 0.1,
      wrote: b1 - H,
      end: c1 - H * 1.02,
    };
  };
  const STOP = [0, 250, 1290, 1640 + 420 * 5 - 250, END],
    road = (s) => {
      const K = [at.talk, at.talked, at.write, at.wrote, at.end];
      if (s <= K[0]) return 0;
      for (let i = 1; i < 5; i++)
        if (s < K[i]) {
          const u = (s - K[i - 1]) / (K[i] - K[i - 1]);
          return mix(STOP[i - 1], STOP[i], i === 2 ? smooth(0, 1, u) * 0.5 + u * 0.5 : u);
        }
      return END;
    };
  // the scroll position at which the lens is this far along
  me.find = (D) => {
    let a = at.talk,
      b = at.end;
    for (let i = 0; i < 24; i++) {
      const m = (a + b) / 2;
      road(m) < D ? (a = m) : (b = m);
    }
    return a;
  };
  me.size = (w, h, pw, ph) => {
    W = w;
    H = h;
    view.size(pw, ph);
    key();
  };
  me.over = (s) => smooth(DIVE - 0.16, DIVE + 0.06, clamp((s - at.dive) / (at.down - at.dive)));
  me.dive = (s) => clamp((s - at.dive) / (at.down - at.dive));
  me.stops = () => [
    at.talk + (at.talked - at.talk) * 0.8,
    me.find(miles[0].d - 330),
    me.find(miles[3].d - 330),
    me.find(FOREST - 330),
    1e7,
  ];

  const side = (x, D) =>
    D > 1480 && D < FOREST - 60 && x > way(D, X) + (70 + 26 * Math.sin(D * 0.011)) * X ? 1 : 0;
  const place = (s, dt) => {
    q = me.dive(s);
    d = road(s);
    const p = clamp((s - at.talk) / (at.talked - at.talk));
    dim = 0.35 + 0.65 * smooth(DIVE - 0.2, 0.82, q);
    // the tide comes on by itself, and faster when you do
    const want = d > 260 ? d - 240 : mix(1560, d + 190, Math.pow(p, 0.8)),
      creep =
        pinned || still
          ? want
          : Math.min(tideAt, Math.max(d + 190, tideAt - dt * (q > 0.8 ? 16 + 12 * Math.sin(t * 0.7) : 0)));
    tideAt =
      pinned || still ? want : Math.min(tideAt, mix(tideAt, Math.min(want, creep), 1 - Math.exp(-dt * 2.2)));
    redAt = Math.min(redAt, Math.max(1180, mix(3300, 1180, smooth(560, 1500, d))));
  };

  /* ---- the lens, at the mould's own height ---- */
  const look = () => {
    const e = smooth(0, 1, (q - 0.18) / 0.74),
      f = H * (small ? 0.92 : mix(1.08, 1.22, smooth(FOREST - 500, END, d))),
      end = smooth(FOREST - 420, END, d),
      dip = H < 480 ? 0.15 * (1 - end) : 0,
      hy =
        dip +
        (W < 833
          ? mix(mix(0.7, 0.61, smooth(300, 900, d)), 0.67, end)
          : mix(d < 700 ? mix(0.545, 0.5, smooth(300, 700, d)) : 0.5, 0.655, end)),
      pf = Math.atan(((hy - 0.5) * H) / f),
      z = mix(
        small ? 330 : 420,
        mix(50, 64, end) * (small ? 0.92 : 1) + (still ? 0 : Math.sin(t * 0.31) * 1.1),
        e,
      ),
      pitch = mix(-1.02, pf, e),
      sway = still ? 0 : Math.sin(t * 0.17) * 5 * e,
      Y = d - (1 - e) * 210;
    const x = way(d + 40, X) * 0.92 + (small ? 9 : 38) * smooth(260, 520, d) * (1 - end) + sway,
      yaw = clamp((way(d + 560, X) - way(d + 40, X)) / 560, -0.16, 0.16) * 0.8 * e,
      c = Math.cos(pitch),
      s = Math.sin(pitch),
      sy = Math.sin(yaw),
      cy = Math.cos(yaw);
    const E = [x, -Y, z],
      F = [sy * c, -cy * c, s],
      Rr = [cy, sy, 0],
      U = [-sy * s, cy * s, c];
    const low = Math.atan(H / 2 / f),
      near = Math.max(30, ((z - 34) / Math.tan(Math.max(0.12, low - pitch))) * 0.5);
    cam = {
      E,
      F,
      R: Rr,
      U,
      f,
      W,
      H,
      grid: [near, Math.log(Math.max(4200, near * 6) / near), (W / 2 / f / Math.max(0.4, c)) * 1.12, 0],
    };
    slide = x * 0.0012;
    me.cam = cam;
  };
  const show2 = (P) => {
    const v = [P[0] - cam.E[0], P[1] - cam.E[1], P[2] - cam.E[2]],
      z = v[0] * cam.F[0] + v[1] * cam.F[1] + v[2] * cam.F[2];
    return [
      W / 2 + ((v[0] * cam.R[0] + v[1] * cam.R[1]) * cam.f) / z,
      H / 2 - ((v[0] * cam.U[0] + v[1] * cam.U[1] + v[2] * cam.U[2]) * cam.f) / z,
      z,
    ];
  };
  // the spot on the ground under a finger
  me.ground = (x, y, z = 8) => {
    const a = (x - W / 2) / cam.f,
      b = -(y - H / 2) / cam.f,
      v = [0, 1, 2].map((i) => cam.F[i] + cam.R[i] * a + cam.U[i] * b);
    if (v[2] > -0.012) return null;
    const k = (z - cam.E[2]) / v[2];
    if (k > 2600) return null;
    return [cam.E[0] + v[0] * k, -(cam.E[1] + v[1] * k)];
  };

  /* ---- the veins, as smooth curves through the net ---- */
  const list = [];
  const draw = () => {
    let n = 0;
    const { x, y, wet, D, Q, ends, kin, cols, rows } = net,
      T = net.t,
      j0 = clamp(((d - 160) / g) | 0, 1, rows - 2),
      j1 = clamp(((d + 2900) / g) | 0, 1, rows - 2),
      NX = [
        [1, 0],
        [0, 1],
        [1, 1],
        [-1, 1],
      ];
    const rad = (e) => {
        const v = D[e];
        return v < 0.13
          ? 0
          : (small ? 11.5 : 14.5) * (0.18 + 0.82 * Math.pow(v / 1.35, 0.66)) * smooth(0.06, 0.24, v);
      },
      put = (ax, ay, bx, by, a, b, k, f) => {
        if (n < 14000) segs.set([wx(ax), -ay, wx(bx), -by, a, b, k, f], n++ * 8);
      };
    const bend = (ax, ay, px, py, bx, by, ra, rb, k, fa, fb, m) => {
      let X0 = ax,
        Y0 = ay,
        r0 = ra;
      for (let i = 1; i <= m; i++) {
        const u = i / m,
          v = 1 - u,
          X1 = v * v * ax + 2 * v * u * px + u * u * bx,
          Y1 = v * v * ay + 2 * v * u * py + u * u * by,
          r1 = mix(ra, rb, u);
        put(X0, Y0, X1, Y1, r0, r1, k, u < 0.5 ? fa : fb);
        X0 = X1;
        Y0 = Y1;
        r0 = r1;
      }
    };
    for (let j = j0; j <= j1; j++)
      for (let i = 0; i < cols; i++) {
        const a = j * cols + i;
        if (wet[a] >= NEVER) continue;
        list.length = 0;
        const young = smooth(0.1, 1.5, T - wet[a]);
        for (let k = 0; k < 4; k++) {
          let e = a * 4 + k,
            m = ends[e];
          if (m >= 0 && wet[m] < NEVER && kin[m] === kin[a]) {
            const r = rad(e);
            if (r) list.push([m, r * young, clamp(Q[e] * 2.2, -1, 1) || 0.02]);
          }
          const o = a - NX[k][0] - NX[k][1] * cols,
            oi = i - NX[k][0];
          if (
            oi >= 0 &&
            oi < cols &&
            o >= 0 &&
            ends[(e = o * 4 + k)] === a &&
            wet[o] < NEVER &&
            kin[o] === kin[a]
          ) {
            const r = rad(e);
            if (r) list.push([o, r * young, -clamp(Q[e] * 2.2, -1, 1) || -0.02]);
          }
        }
        if (!list.length) continue;
        list.sort((p, q) => q[1] - p[1]);
        const px = x[a],
          py = y[a],
          kd = kin[a],
          m = j * g - d < 700 ? 4 : 2,
          M = (l) => [(px + x[l[0]]) / 2, (py + y[l[0]]) / 2],
          A = list[0],
          ma = M(A);
        if (list.length === 1) {
          put(ma[0], ma[1], px, py, A[1], A[1] * 0.7, kd, -A[2]);
          continue;
        }
        const B = list[1],
          mb = M(B);
        bend(...ma, px, py, ...mb, A[1], B[1], kd, -A[2], B[2], m);
        for (let i = 2; i < list.length; i++) {
          const l = list[i],
            c = M(l),
            ux = c[0] - px,
            uy = c[1] - py,
            da = ux * (ma[0] - px) + uy * (ma[1] - py),
            db = ux * (mb[0] - px) + uy * (mb[1] - py),
            to = da < db ? ma : mb;
          bend(
            ...c,
            px,
            py,
            mix(px, to[0], 0.55),
            mix(py, to[1], 0.55),
            l[1],
            l[1] * 0.9,
            kd,
            -l[2],
            -l[2],
            m > 2 ? 3 : 2,
          );
        }
      }
    nV = n;
    view.veins(segs, n);
  };
  const salts = () => {
    const o = new Float32Array(20);
    salt
      .slice(-5)
      .forEach((s, i) =>
        o.set([s.x, -s.d, s.r, smooth(0, 1.6, t - s.born) * smooth(0, 3, s.end - t)], i * 4),
      );
    return o;
  };
  const bake = (which) => {
    const near = [...three, ...props, ...miles, ...given]
        .filter((o) => o.d > d - 150 && o.d < d + 2600 && o.cov > 0.02 && !(o.fall > 0))
        .sort((a, b) => a.d - b.d)
        .slice(0, 12),
      O = new Float32Array(48);
    near.forEach((o, i) => O.set([o.x, -o.d, o.r, (o.kin ? -1 : 1) * smooth(0, 0.4, o.cov)], i * 4));
    view.bake(
      [cam.E[0], cam.E[1]],
      [Math.sin(0) + cam.F[0], cam.F[1] < -0.3 ? -1 : cam.F[1]],
      {
        X,
        time: still ? 3 : t,
        lane: [cam.E[0], d, 1, small ? 70 : 88],
        yellow: [tideAt, 1100, d < 2600 ? 1 : 0, 150],
        red: [redAt, 70 * X, smooth(FOREST + 100, FOREST - 900, d), 0],
        oats: O,
        salt: salts(),
        edge: [0, 0, 0, 0],
      },
      which,
    );
  };

  /* ---- a beat of the two moulds ---- */
  const beat = (dt, fast) => {
    cuts = cuts.filter((c) => net.t < c);
    const n = salt.length;
    salt = salt.filter((s) => t < s.end);
    if (n !== salt.length)
      net.block(
        [],
        salt.map((s) => [nx(s.x), s.d, s.r]),
      );
    const y0 = Math.max(0, d - 160),
      y1 = d + 2700;
    net.wash(y0, y1, (a, D) => {
      const x = wx(a);
      if (D < tideAt + 120) return -1;
      const k = side(x, D);
      return k ? (D > redAt + 120 ? 1 : -1) : 0;
    });
    net.beat(dt, y0, y1, fast ? 40 : 15);
    for (const o of three) o.cov = Math.max(o.cov, smooth(o.d + o.r * 0.9, o.d - o.r * 1.5, tideAt));
    for (const o of props) o.cov = Math.max(o.cov, smooth(o.d + o.r, o.d - o.r * 1.7, tideAt));
    for (const o of miles)
      if (o.f && o.f.eaten < NEVER) o.cov = Math.max(o.cov, smooth(0, 5, net.t - o.f.eaten));
    for (const o of given) if (o.f.eaten < NEVER) o.cov = smooth(0, 4, net.t - o.f.eaten);
  };

  /* ---- the end: out of food, it stands up and lets go ---- */
  const clear = (b) => {
    const f = H * 1.22,
      z = b.d - END,
      R = ((b.h * b.w * 1.3) / z) * f,
      x = ((b.x - way(END + 40, X) * 0.92) / z) * f,
      y = H * 0.155 + (-(b.h * 1.08 - 64) / z) * f;
    return (
      Math.abs(x) - R - ((b.h * 0.2) / z) * f > (small ? W * 0.5 : W * 0.29) || H * 0.5 + y - R > H * 0.37
    );
  };
  const wood = () => {
    if (me.bodies) return me.bodies;
    const r = rng(31),
      L = [],
      C = [
        [-330, 270, 142],
        [232, 285, 150],
        [-190, 400, 104],
        [330, 390, 126],
        [-122, 520, 92],
        [152, 560, 100],
      ];
    for (const [x, z, h] of C) {
      const b = {
        x: way(END + 40, X) * 0.92 + x * (small ? 0.5 : 1),
        d: END + z,
        h: h * (small ? 0.74 : 1),
        s: r(),
        w: 0.2 + 0.07 * r(),
        late: r(),
      };
      for (let k = 0; k < 12 && !clear(b); k++) b.h *= 0.93;
      L.push(b);
    }
    for (let i = 0; i < 3000 && L.length < (small ? 90 : 170); i++) {
      const D = END + 240 + 1500 * Math.pow(r(), 1.5),
        x = way(D, X) + (r() - 0.5) * (small ? 900 : 2300) * (0.35 + (0.65 * (D - END)) / 1700);
      if (
        Math.abs(x - way(D, X)) < (small ? 34 : 70) + 26 * r() ||
        L.some((o) => Math.hypot(o.x - x, o.d - D) < (small ? 30 : 46))
      )
        continue;
      const s = r(),
        b = {
          x,
          d: D,
          h: (small ? 62 : 82) * (0.55 + 0.95 * s * s + 0.25 * r()),
          s: r(),
          w: 0.19 + 0.1 * r(),
          late: r(),
        };
      if (clear(b)) L.push(b);
    }
    return (me.bodies = L);
  };
  me.wood = wood;
  const up = (b) => smooth(0, 1, (d - (FOREST - 640) - b.late * 260 - clamp(b.d - END, 0, 900) * 0.18) / 420);
  let first = 0;
  me.first = () => {
    const w = wood();
    for (const [k, n, o] of [
      [4, 130, 1],
      [5, 70, -0.4],
      [2, 60, 0.7],
    ])
      for (let i = 0; i < n; i++) {
        const b = w[k],
          s = Math.random();
        dust.push({
          x: b.x + (Math.random() - 0.5) * 20,
          y: -b.d + 10,
          z: b.h * (1.05 + 0.25 * Math.random()),
          vx: o * (26 + 90 * s) + (Math.random() - 0.5) * 40,
          vy: 20 + Math.random() * 60,
          vz: 10 + Math.random() * 40 * (1 - s * 0.5),
          s: 1.1 + Math.random() * 2.4,
          a: 0,
          life: 8 + Math.random() * 8,
          c: [1, 0.58 + Math.random() * 0.2, 0.16],
        });
      }
  };
  me.puff = (b, n = 16) => {
    for (let i = 0; i < n && dust.length < 900; i++)
      dust.push({
        x: b.x,
        y: -b.d,
        z: b.h * 1.15,
        vx: (Math.random() - 0.5) * 46,
        vy: (Math.random() - 0.5) * 30,
        vz: 14 + Math.random() * 46,
        s: 1.6 + Math.random() * 3.4,
        a: 0,
        life: 5 + Math.random() * 5,
        c: [1, 0.6 + Math.random() * 0.2, 0.18],
      });
  };

  /* ---- hands ---- */
  me.give = (x, y, tool) => {
    for (const b of bugs)
      if (b.on && !b.gone && !b.vz) {
        const p = show2([at_(b), -b.d, 24]);
        if (
          p[2] > 0 &&
          Math.hypot(p[0] - x, p[1] - y) < (((90 * b.K * cam.f) / 1000) * 400) / Math.max(200, p[2])
        ) {
          me.scare(b);
          return;
        }
      }
    if (d > FOREST - 250) {
      const near = wood()
        .map((b) => [Math.hypot(...((p) => [p[0] - x, p[1] - y])(show2([b.x, -b.d, b.h]))), b])
        .filter((b) => show2([b[1].x, -b[1].d, 0])[2] > 60)
        .sort((a, b) => a[0] - b[0]);
      if (near[0]?.[0] < 260) {
        near.slice(0, 5).forEach((b) => me.puff(b[1], 14));
        return;
      }
    }
    const p = me.ground(x, y);
    if (!p) return;
    const far = Math.hypot(p[0] - cam.E[0], p[1] - d);
    if (tool === 'salt') {
      const s = { x: p[0], d: p[1], r: clamp(far * 0.1, 26, 70), end: t + 14, born: t, seed: Math.random() };
      salt.push(s);
      if (salt.length > 5) salt.shift();
      net.block(
        [],
        salt.map((s) => [nx(s.x), s.d, s.r]),
      );
      return;
    }
    const k = side(p[0], p[1]),
      o = oat({
        x: p[0],
        d: p[1],
        r: clamp(far * 0.055, 15, 40),
        tilt: 0.35 + 0.5 * Math.random(),
        spin: Math.random() * 6.28,
        kin: k,
        fall: 1,
        v: 0,
        lift: 190,
      });
    o.f = net.feed({ x: nx(o.x), y: o.d, far: 460, kin: k, loud: true });
    if (!o.f) return;
    given.push(o);
    if (given.length > 10) net.starve(given.shift().f);
  };
  me.slash = (ax, ay, bx, by) => {
    const p = me.ground(ax, ay, 12),
      r = me.ground(bx, by, 12);
    if (!p || !r) return;
    const hit = net.cut(nx(p[0]), p[1], nx(r[0]), r[1], 3.4);
    for (const h of hit.slice(0, 8))
      for (let i = 0; i < 9; i++)
        dust.push({
          x: wx(h[0]),
          y: -h[1],
          z: 12,
          vx: (Math.random() - 0.5) * 90,
          vy: (Math.random() - 0.5) * 90,
          vz: 30 + Math.random() * 60,
          s: 1.4 + Math.random() * 3,
          a: 0,
          life: 0.5 + Math.random() * 0.5,
          c: [1, 0.72, 0.1],
          drip: true,
        });
  };

  /* ---- two springtails, each on its own business: one ahead of the tide, one over the vein. Startle them and they are gone ---- */
  const bugs = (me.bugs = [
    {
      d: 392,
      x: 12 * X,
      u: small ? 0.28 : 0.16,
      way: small ? 300 : 620,
      K: small ? 0.5 : 0.74,
      dir: 1,
      on: false,
    },
    { d: 0, u: 0, way: small ? 330 : 760, K: small ? 0.56 : 0.84, dir: 1, on: false, vein: true },
  ]);
  for (const b of bugs) Object.assign(b, { gone: false, z: 0, vz: 0, spin: 0, step: 0, pace: 1 });
  const at_ = (b) => (b.vein ? way(b.d, X) : b.x) + (0.5 - b.u) * b.way;
  me.scare = (b) => {
    if (!b.on || b.gone || b.vz) return;
    b.vz = 640;
    for (let i = 0; i < 16; i++)
      dust.push({
        x: at_(b),
        y: -b.d,
        z: 6,
        vx: (Math.random() - 0.5) * 120,
        vy: (Math.random() - 0.5) * 120,
        vz: 30 + Math.random() * 80,
        s: 1 + Math.random() * 2.4,
        a: 0,
        life: 0.5 + Math.random() * 0.4,
        c: [0.8, 0.85, 0.95],
        drip: true,
      });
  };
  const creep = (dt) => {
    for (const b of bugs) {
      if (!b.on) {
        if (b.vein ? d > miles[5].d - 330 && d < FOREST - 120 : q > 0.5 && d < 240) {
          b.on = true;
          if (b.vein) b.d = d + 370;
        }
        continue;
      }
      if (b.gone) continue;
      if (b.vz) {
        b.z += b.vz * dt;
        b.vz -= 900 * dt;
        b.spin += dt * 11;
        b.u += dt * 0.35;
        if (b.z < 0) b.gone = true;
        continue;
      }
      const go = Math.sin(t * 0.9 + b.way) + 0.55 * Math.sin(t * 2.3 + 1) > -0.45 ? 1 : 0;
      b.pace = mix(b.pace, go, Math.min(1, dt * 6));
      b.u += (dt * b.pace) / (b.vein ? 15 : 26);
      b.step += dt * b.pace * 9;
      if (b.u > 1) b.gone = true;
      if (d > b.d - 150 || (!b.vein && tideAt < b.d + 95)) me.scare(b);
    }
  };
  const tail = () => {
    const o = [];
    for (const b of bugs) {
      if (!b.on || b.gone || Math.abs(b.d - d) > 900) continue;
      const K = b.K,
        a = Math.PI + 0.22 + 0.12 * Math.sin(t * 0.4),
        dir = [Math.cos(a), Math.sin(a) * 0.35],
        n = Math.hypot(...dir),
        f = [dir[0] / n, dir[1] / n],
        l = [-f[1], f[0]],
        x0 = at_(b),
        off = b.vein ? Math.abs(x0 - way(b.d, X)) : 99,
        over = off < 30 ? 21 * Math.sqrt(1 - (off / 30) ** 2) : 0,
        w = b.step,
        ca = Math.cos(b.spin),
        sa = Math.sin(b.spin);
      const P = (s, u, z) => {
          let q = z - 14;
          if (b.spin) {
            const s1 = s * ca - q * sa;
            q = s * sa + q * ca;
            s = s1;
          }
          return [
            x0 + (f[0] * s + l[0] * u) * K,
            -b.d + (f[1] * s + l[1] * u) * K,
            over + b.z + (q + 14) * K,
          ];
        },
        bone = (A, B, r, k) =>
          o.push(
            (A[0] + B[0]) / 2,
            (A[1] + B[1]) / 2,
            (A[2] + B[2]) / 2,
            r * K,
            (B[0] - A[0]) / 2,
            (B[1] - A[1]) / 2,
            (B[2] - A[2]) / 2,
            k,
          ),
        breath = 1 + 0.03 * Math.sin(t * 3);
      [
        [-37, 15, 6],
        [-29, 17, 9.4],
        [-19, 19, 11.4],
        [-8, 20, 11.8],
        [2, 19.5, 10.6],
        [11, 18, 9.2],
      ].forEach(([s, z, r]) => bone(P(s - 5, 0, z), P(s + 5, 0, z + 0.5), r * breath, 0));
      bone(P(20, 0, 16.5), P(27, 0, 15), 7.4, 0);
      for (const e of [-1, 1]) {
        bone(P(24, e * 5.6, 19), P(25.4, e * 5.8, 19), 1.9, 2);
        let A = P(29, e * 3.4, 18);
        for (let i = 0; i < 4; i++) {
          const h = 0.9 - i * 0.3 + 0.16 * Math.sin(t * 5 + e + i * 0.6),
            B = [
              A[0] + (f[0] * Math.cos(h) + l[0] * e * 0.36) * 9.5 * K,
              A[1] + (f[1] * Math.cos(h) + l[1] * e * 0.36) * 9.5 * K,
              A[2] + Math.sin(h) * 9.5 * K,
            ];
          bone(A, B, 1.75 - i * 0.24, 1);
          A = B;
        }
        for (let i = 0; i < 3; i++) {
          const ph = w + (i % 2 ? Math.PI : 0) + (e > 0 ? Math.PI : 0),
            s = [13, 4, -5][i],
            st = Math.cos(ph) * 5 + [7, 0, -7][i],
            up = Math.max(0, Math.sin(ph)) * 4 * b.pace,
            hip = P(s, e * 6, 12),
            knee = P(s + st * 0.5, e * 14, 14 + up),
            foot = P(s + st, e * 19, up - (over ? 3 : 0));
          bone(hip, knee, 2.1, 1);
          bone(knee, foot, 1.3, 1);
        }
        bone(P(-34, e * 2, 9), P(-14, e * 4.5, b.vz ? -8 : 4.5), 1.3, 1);
      }
    }
    return o;
  };

  /* ---- on the way down we fall past its own veins, strung across the air ---- */
  const FALL = 1500,
    strung = Array.from({ length: small ? 8 : 11 }, (_, i) => {
      const z = 170 + i * (small ? 132 : 102) + R() * 50,
        a = (i % 2 ? 1 : -1) * (0.12 + 0.62 * R()) + (i % 3 ? 0 : Math.PI),
        off =
          (i > (small ? 3 : 4) ? Math.sign(Math.cos(a)) * (0.55 + 0.6 * R()) : i % 2 ? 1 : -1) *
          (44 + 96 * R()) *
          (small ? 0.6 : 1),
        r = (small ? 0.6 : 1) * (6.5 + 8 * R() * R() + (i % 3 ? 0 : 5)),
        w = 26 + 30 * R(),
        o = { z, a, off, a0: a, r, up: (R() - 0.5) * 0.4, w, s: R() };
      return [
        o,
        {
          ...o,
          a: a + (i % 2 ? -1 : 1) * (0.45 + 0.6 * R()),
          r: r * (0.35 + 0.3 * R()),
          up: o.up + 0.3,
          s: R(),
        },
      ];
    }).flat();
  const cords = () => {
    const o = [];
    if (q <= 0 || q > 0.97) return o;
    const { E, F, R: A, U } = cam;
    for (const s of strung) {
      const z = s.z - FALL * q + 120;
      if (z < -60 || z > 1150) continue;
      const away = s.off * (1 + Math.max(0, 200 - z) / 130),
        x = away * 0.85 * Math.sin(s.a0),
        y = away * Math.cos(s.a0);
      o.push(...[0, 1, 2].map((i) => E[i] + F[i] * z + A[i] * x + U[i] * y), s.r, s.a, s.up, s.w, s.s);
    }
    return o;
  };

  /* ---- words stand over their oats ---- */
  const heads = [talks, posts, last].map((sec) => ({ sec, v: null }));
  let placed = 0;
  const words = [];
  const say = () => {
    if (!still && !pinned && placed < 3 && ++placed === 3) document.body.classList.add('placed');
    words.length = 0;
    const box = (heads[0].box = $('.say', talks).getBoundingClientRect()),
      pad = box.left;
    const [on, wr] = heads.map((o) => {
      const r = o.sec.getBoundingClientRect(),
        v = r.top < H * 0.02 && r.bottom > H * 0.98 && (o.sec !== talks || q > 0.9);
      if (v !== o.v) {
        o.v = v;
        o.sec.classList.toggle('here', v);
      }
      return v ? 1 : 0;
    });
    const shade = (el) => {
      const r = el.getBoundingClientRect();
      if (r.width && r.bottom > 0 && r.top < H)
        words.push((r.left - 14) / W, (r.top - 10) / H, (r.right + 14) / W, (r.bottom + 10) / H);
    };
    const put = [];
    const lay = (el, x, y, v, top) => {
      const w = el.offsetWidth,
        h = el.offsetHeight;
      const was = el.ok;
      el.ok = v > (was ? 0.3 : 0.5);
      if (was !== el.ok) {
        el.style.opacity = el.ok ? 1 : 0;
        el.classList.toggle('off', !el.ok);
      }
      if (el.ok || v > 0.02)
        put.push({ el, w, h, v, x: clamp(x(w), pad, W - w - pad), y: Math.max(y - h, top) });
    };
    // on a phone they are a list in the dark, under the heading
    const list = W < 833,
      under = heads[0].box.bottom;
    let foot = under + H * 0.022;
    three.forEach((o, i) => {
      const p = show2([o.x, -o.d, o.r * 1.62]),
        v = on * smooth(o.d - 150, o.d - 330, d);
      if (list) {
        lay(o.el, () => pad, foot + o.el.offsetHeight, v, foot);
        foot += o.el.offsetHeight + H * 0.016;
      } else
        lay(o.el, (w) => p[0] - w * 0.5, Math.min(p[1] - 8, H * 0.33), v, Math.max(H * 0.165, under + 8));
    });
    miles.forEach((o, i) => {
      const z = o.d - d,
        p = show2([o.x + o.side * 30 * X, -o.d, 118]),
        v = wr * smooth(860, 700, z) * smooth(150, 235, z);
      lay(
        o.el,
        (w) => (o.side > 0 ? p[0] - w * 0.12 : p[0] - w * 0.88),
        Math.min(p[1], H * 0.37),
        v,
        H * 0.165,
      );
    });
    for (let k = 0; k < 14; k++)
      for (let i = 0; i < put.length; i++)
        for (let j = i + 1; j < put.length; j++) {
          const a = put[i],
            b = put[j],
            gx = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + 26,
            gy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + 12;
          if (gx <= 0 || gy <= 0) continue;
          if (W < 833) {
            const low = a.y + a.h > b.y + b.h ? a : b;
            low.y += gy;
          } else {
            const s = a.x + a.w / 2 < b.x + b.w / 2 ? 1 : -1;
            a.x = clamp(a.x - (s * gx) / 2, pad, W - a.w - pad);
            b.x = clamp(b.x + (s * gx) / 2, pad, W - b.w - pad);
          }
        }
    for (const o of put) {
      o.el.style.transform = `translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px)`;
      if (o.el.ok) shade(o.el);
    }
    for (const el of $$('.stage .say', document))
      if (words.length < 32) {
        const r = el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < H) shade(el);
      }
    while (words.length < 32) words.push(0, 0, 0, 0);
    words.length = 32;
  };

  // the oat under a word stirs when you point at the word, and Tab walks to it
  for (const o of [...three, ...miles]) {
    const a = $('a', o.el);
    for (const [n, v] of [
      ['pointerenter', true],
      ['focus', true],
      ['pointerleave', false],
      ['blur', false],
    ])
      a.addEventListener(n, () => {
        o.hot = v;
      });
  }
  document.addEventListener('focusin', (e) => {
    const a = e.target;
    if (!a.matches?.(':focus-visible')) return;
    const o = [...three, ...miles].find((o) => o.el.contains(a));
    if (o) scrollTo(0, o.side ? me.find(o.d - 330) : at.talk + (at.talked - at.talk) * 0.8);
    else if (last.contains(a)) scrollTo(0, at.end);
  });

  // get ready a little at a time while nobody is looking yet
  let ready = 0;
  me.warm = () => {
    if (ready > 70) return;
    if (!cam) {
      place(at.dive + 1, 0);
      look();
    }
    if (view.wake()) return;
    for (let i = 0; i < 4; i++) beat(0.09, true);
    ready += 4;
    if (ready > 70) {
      draw();
      bake();
    }
  };
  // back at the top, it has all still to happen
  const start = tideAt,
    start2 = redAt;
  me.again = () => {
    if (tideAt === start) return;
    tideAt = start;
    redAt = start2;
    for (const o of [...three, ...props, ...miles]) o.cov = 0;
    for (const o of given) net.starve(o.f);
    given = [];
    dust = [];
    net.fresh();
    bugs.forEach((b, i) =>
      Object.assign(b, { on: false, gone: false, z: 0, vz: 0, spin: 0, u: i ? 0 : small ? 0.28 : 0.16 }),
    );
    cam = null;
    ready = 0;
  };

  me.settle = (s, beats = 70) => {
    place(s, 0);
    look();
    for (let i = 0; i < beats; i++) beat(0.09, true);
    for (const o of [...three, ...miles]) if (o.cov > 0) o.cov = Math.max(o.cov, 0);
    draw();
    bake();
  };
  me.drift = (dt) => {
    for (let i = dust.length - 1; i >= 0; i--) {
      const p = dust[i];
      p.life -= dt;
      if (p.life < 0 || p.z < 0) {
        dust.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const k = Math.exp(-dt * 1.6);
      p.vx *= k;
      p.vy *= k;
      p.vz = p.drip ? p.vz - 160 * dt : p.vz * Math.exp(-dt * 0.5);
      if (!p.drip) {
        p.vx += Math.sin(t * 1.3 + p.z * 0.03) * 14 * dt;
        p.vy += Math.cos(t + p.x * 0.02) * 9 * dt;
      }
      p.a = Math.min(p.a + dt * 3, clamp(p.life * 0.8) * 0.85);
    }
  };
  me.tick = (s, dt, real = dt) => {
    t += dt;
    place(s, dt);
    look();
    beatIn -= real;
    let b = 0;
    while (beatIn <= 0 && b++ < 4) {
      beatIn += 0.075;
      beat(0.075);
    }
    if (b) draw();
    bake(
      (soft || me.lite) && !pinned
        ? [turn % 4]
        : pinned
          ? undefined
          : [[0, 1], [0, 2], [1], [0, 3]][turn % 4],
    );
    turn++;
    for (const o of [...three, ...miles])
      if (o.hot || o.hop) {
        o.hop = clamp((o.hop || 0) + (o.hot ? 4 : -4) * dt);
        o.lift = 7 * o.hop * Math.abs(Math.sin(t * 5));
      }
    creep(dt);
    for (const o of given)
      if (o.fall > 0) {
        o.v += 620 * dt;
        o.lift -= o.v * dt;
        if (o.lift < 0) {
          o.lift = 0;
          if (o.v > 90) o.v *= -0.28;
          else o.fall = 0;
        }
      }
    me.drift(dt);
    if (d > END - 60 && !first) {
      first = 1;
      me.first();
    }
    if (d < FOREST) first = 0;
    if (d > FOREST + 100 && Math.random() < dt * 1.6) {
      const w = wood();
      me.puff(w[(Math.random() * w.length) | 0], 12);
    }
  };
  me.show = (s, mixed, dpr, dt) => {
    if (!cam) me.settle(s);
    if (mixed <= 0) {
      place(s, 0);
      look();
    }
    const a = ptr && t - ptr.t < 6 ? [(ptr.x / W - 0.5) * 420, 300] : [-190 + 60 * Math.sin(t * 0.21), 260];
    const k = dt ? 1 - Math.exp(-dt * 4) : 1;
    lamp = [mix(lamp[0], a[0], k), mix(lamp[1], a[1], k)];
    const E = cam.E;
    const S = show2([E[0] + 1000, E[1] - 1e4, E[2] + 420]),
      sun = [
        S[0] / W,
        1 - S[1] / H,
        S[2] > 0 ? 0.9 * smooth(0.6, 0.95, q) * 0.5 * (1 - 0.4 * smooth(FOREST - 500, END, d)) : 0,
        0,
      ];
    if (mixed <= 0) {
      words.length = 32;
      words.fill(0);
      view.show({
        cam,
        time: still ? 3 : t,
        light: [E[0] - 190, E[1] + 40, E[2] + 260],
        dim: 1,
        row: 0,
        slide,
        oats: [],
        flakes: [],
        bodies: [],
        few: [],
        beads: [],
        blobs: [],
        cubes: [],
        cords: cords(),
        dust: [],
        focus: 560,
        words,
        mixed,
        dpr,
        wide: 1.6,
      });
      return;
    }
    const os = [],
      fl = [],
      B = [],
      few = [],
      beads = [],
      cubes = [],
      P = [];
    for (const o of [...three, ...props, ...miles])
      if (o.d > d - 60 && o.d < d + 2600)
        (o.r > 40 * (small ? 0.6 : 1) && o.d < d + 1500 ? os : fl).push(
          o.x,
          -o.d,
          o.r,
          o.seed,
          o.cov,
          o.tilt,
          o.spin,
          o.lift,
        );
    for (const o of given) fl.push(o.x, -o.d, o.r, o.seed, o.cov, o.tilt, o.spin, o.lift);
    if (d > FOREST - 700)
      for (const b of wood()) {
        const z = b.d - d;
        if (z < 20) continue;
        const u = up(b);
        if (u < 0.01) continue;
        (z < 620 && B.length < 8 * 46 ? B : few).push(
          b.x,
          -b.d,
          b.h,
          b.s,
          u,
          b.w,
          smooth(1.2, 2.2, b.s * 1.4 + smooth(FOREST - 500, END, d)),
          0,
        );
        if ((b.s * 53) % 1 < 0.4 && z < 900)
          beads.push(b.x, -b.d, b.h, b.s, u, b.w, 2, 0.35 + ((b.s * 131) % 1) * 2.45);
      }
    for (const [x, D, r] of drops) if (D > d + 320 && D < d + 900) beads.push(x, -D, r, 0.5, 1, 1, 3, 0);
    for (const s of salt) {
      const n = rng((s.seed * 1e6) | 0),
        k = smooth(0, 0.3, t - s.born) * smooth(0, 3, s.end - t);
      for (let i = 0; i < 120; i++) {
        const a = n() * 6.283,
          q = Math.pow(n(), 0.62),
          r = s.r * (0.042 + 0.062 * n() * n()) * k,
          z = (1 - q) * s.r * 0.46 * n() * k;
        cubes.push(
          s.x + Math.cos(a) * q * s.r * 0.9,
          -s.d + Math.sin(a) * q * s.r * 0.9,
          z + r * 0.5,
          r,
          n() - 0.5,
          n() - 0.5,
          n() * 0.8 + 0.3,
          3,
        );
      }
    }
    for (const p of dust) P.push(p.x, p.y, p.z, p.s, ...p.c, p.a);
    say();
    view.show({
      cam,
      time: still ? 3 : t,
      light: [E[0] + lamp[0], E[1] - lamp[1] + 210, 360],
      dim,
      row: smooth(FOREST - 900, FOREST, d),
      slide,
      oats: os,
      flakes: fl,
      bodies: B,
      few,
      beads,
      blobs: tail(),
      cubes,
      cords: cords(),
      sun,
      wide: 1 + 0.6 * (1 - smooth(0.6, 0.95, q)),
      dust: P,
      focus: mix(d < 700 ? 560 : 360, 430, smooth(FOREST - 400, END, d)),
      words,
      mixed,
      dpr,
    });
  };
  const drops = [];
  for (let i = 0; i < 26; i++) {
    const D = END - 260 + R() * 900,
      s = 0.15 + 0.85 * Math.pow(R(), 3);
    drops.push([way(D, X) + (R() - 0.5) * (small ? 420 : 900), D, 1.6 + 7 * s]);
  }
  me.point = (x, y) => {
    ptr = { x, y, t };
  };
  Object.assign(me, { net, three, miles, FOREST, END });
  Object.defineProperties(me, {
    d: { get: () => d },
    from: { get: () => at.dive - H * 0.1 },
    given: { get: () => given },
    n: { get: () => nV },
    dust: { get: () => dust },
  });
  return me;
}
