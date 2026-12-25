// The creatures and the clothes. All of them face +z and stand on y = 0.
import * as T from './kit/three.min.js';
import { TAU, clamp, mix, smooth, rng } from './kit/shape.js';
import { V, at, ball, mesh, pipe, painted } from './kit/geo.js';
import { write } from './kit/strokes.js';
import { Knit, Strand, along } from './wool.js';
import { Thing, round, egg, cord, chart, button, pom, skin, ease } from './make.js';

const lin = (c) => new T.Color(c),
  UP = V(0, 1, 0),
  lay = (o) => o.set(o.x, -o.z, o.y),
  fine = { seg: 11, sides: 5, hairs: 9, joints: 2 },
  soft = { ...fine, hairs: 15, long: 0.85, thin: 0.021 }; // lay: a profile that stood up now lies along z
const eye = (r, at0, d, ...a) => {
  const b = button(r, ...a);
  b.position.copy(at0);
  b.quaternion.setFromUnitVectors(UP, d.clone().normalize());
  return b;
};
const limb = (r, len, c, tip, w = 0.34) => {
  const K = new Knit({ kind: 'crochet', ...soft }),
    core = round(
      K,
      (t) => {
        const y = -t * len,
          e = Math.min(t, 1 - t) * len;
        return [r * Math.sqrt(Math.max(0.05, 1 - (1 - Math.min(1, e / r)) ** 2)), y];
      },
      { w, c: w * 0.86, colour: (t) => (t > 0.68 ? tip : c) },
    );
  return [K, core];
};

/* a kitten in grey wool. It has a pose, and gets from one to the next by itself */
export function kitten() {
  const h = new Thing(),
    G = lin('#9aa0b4'),
    D = lin('#565b74'),
    M = lin('#f3e8d6'),
    P = lin('#f08a9a'),
    g = h.g,
    body = new T.Group(),
    head = new T.Group();
  g.add(body);
  body.add(head);
  head.rotation.order = 'YXZ';
  {
    const K = new Knit({ kind: 'crochet', ...soft });
    h.add(
      K,
      round(
        K,
        (t) => {
          const a = (t - 0.5) * Math.PI;
          return [1.14 * Math.cos(a) * (1 - 0.1 * Math.sin(a)) + 0.02, 1.95 * Math.sin(a)];
        },
        {
          w: 0.36,
          c: 0.31,
          warp: (o) => {
            lay(o);
            o.y = o.y * 0.94 + 0.16 * Math.cos(o.z * 0.8);
            return o;
          },
          see: UP,
          from: -0.55,
          colour: (t, a, j, o, n) =>
            n.y < -0.1 ? M : Math.sin(o.z * 4.6 + 0.5) > 0.38 && n.y > -0.05 ? D : G,
        },
      ),
      body,
    );
    body.position.y = 1.25;
  }
  {
    const K = new Knit({ kind: 'crochet', ...soft });
    h.add(
      K,
      round(
        K,
        (t) => {
          const [r, y] = egg(1.24, 1.08)(t);
          return [r, y];
        },
        {
          w: 0.36,
          c: 0.31,
          warp: (o) => {
            o.z *= 0.94;
            return o;
          },
          colour: (t, a, j, o, n) =>
            o.z > 0.55 && o.y < -0.12 && Math.abs(o.x) < 0.7
              ? M
              : o.y > 0.25 && Math.sin(o.x * 7.5) > 0.45 && o.z > -0.4
                ? D
                : G,
        },
      ),
      head,
    );
    head.position.set(0, 0.72, 1.72);
  }
  const M1 = new Knit({ kind: 'crochet', ...soft });
  h.add(M1, round(M1, egg(0.36, 0.3), { w: 0.26, c: 0.22, colour: () => M }), head);
  const mz = M1.g;
  mz.position.set(-0.24, -0.36, 1.08);
  const mz2 = mz.clone();
  mz2.position.x = 0.24;
  head.add(mz2);
  for (const s of [-1, 1]) {
    const E = new Knit({ kind: 'crochet', ...soft }),
      core = round(E, (t) => [mix(0.52, 0.04, t), t * 0.95], {
        w: 0.27,
        c: 0.24,
        warp: (o) => {
          o.z *= 0.42;
          return o;
        },
        colour: (t, a, j, o, n) => (n.z > 0.3 && t < 0.72 && Math.abs(o.x) < 0.3 ? P : G),
      }),
      e = new T.Group();
    h.add(E, core, e);
    e.position.set(s * 0.74, 0.74, 0.02);
    e.rotation.set(-0.12, s * -0.2, s * -0.42);
    e.userData.r = e.rotation.clone();
    head.add(e);
    head.userData[s < 0 ? 'l' : 'r'] = e;
    head.add(eye(0.3, V(s * 0.5, 0.2, 1.24), V(s * 0.36, 0.3, 1), '#17222a', '#8ed0c8'));
  }
  const nose = mesh(
    at(ball(1, 14, 10), 0, 0, 0, 0, 0, 0, [0.17, 0.12, 0.12]),
    new T.MeshStandardMaterial({ color: '#e8607a', roughness: 0.8 }),
  );
  nose.position.set(0, -0.16, 1.36);
  head.add(nose);
  const wh = new T.MeshStandardMaterial({ color: '#fff6e6', roughness: 0.8 });
  for (const s of [-1, 1])
    for (const k of [-1, 0, 1])
      head.add(
        mesh(
          pipe(
            [
              V(s * 0.42, -0.34 + k * 0.05, 1.2),
              V(s * 1.0, -0.3 + k * 0.16, 1.12),
              V(s * 1.55, -0.42 + k * 0.3, 0.85),
            ],
            0.014,
            4,
            10,
          ),
          wh,
          { cast: false },
        ),
      );
  const [L, lc] = limb(0.34, 1.36, G, M);
  const first = new T.Group();
  h.add(L, lc, first);
  const legs = [
    [-0.62, 1.15],
    [0.62, 1.15],
    [-0.68, -1.15],
    [0.68, -1.15],
  ].map(([x, z], i) => {
    const o = i ? new T.Group() : first;
    if (i) o.add(L.g.clone());
    o.position.set(x, -0.12, z);
    body.add(o);
    return o;
  });
  const tail = new Strand(26, 0.27, { sides: 8, colour: (t) => (Math.sin(t * 34) > 0.2 || t > 0.9 ? D : G) }),
    pts = new Float32Array(27 * 3);
  body.add(tail.mesh);
  const S = { x: 0, z: 0, a: 0, run: 0, sit: 1, look: V(0, 0, 1), jump: 0, blink: 0, tangle: 0 };
  h.pose = (t, dt) => {
    const { run, sit, jump } = S,
      q = t * 13,
      crouch = sit * 0.52;
    body.position.y = 1.32 - crouch + run * 0.22 * Math.abs(Math.sin(q)) + jump;
    body.rotation.x = run * 0.13 * Math.sin(q) - (jump > 0.05 ? 0.2 : 0);
    body.rotation.z = sit * 0.03 * Math.sin(t * 0.7);
    legs.forEach((l, i) => {
      const f = i < 2,
        s = Math.sin(q + (f ? 0 : 2.4) + (i & 1) * 0.35);
      l.rotation.x = run * s * 1.05 + sit * (f ? -1.32 : 0.0) + (jump > 0.05 ? (f ? -1.3 : 1.1) : 0);
      l.position.y = -0.12 - sit * (f ? 0.42 : -0.1);
      l.scale.setScalar(sit > 0.5 && !f ? 0.7 : 1);
    });
    const L1 = S.look,
      d = Math.hypot(L1.x - g.position.x, L1.z - g.position.z),
      want = d > 0.5 ? Math.atan2(L1.x - g.position.x, L1.z - g.position.z) - g.rotation.y : 0,
      a = clamp(Math.atan2(Math.sin(want), Math.cos(want)), -1.1, 1.1);
    const e = 1 - Math.exp(-dt * 7);
    head.rotation.y += (a - head.rotation.y) * e;
    head.rotation.x += (clamp(0.1 - run * 0.1 - (S.up || 0) * sit, -1.0, 0.5) - head.rotation.x) * e;
    head.rotation.z = Math.sin(t * 0.9) * 0.06 + a * 0.1;
    const tw = Math.max(0, Math.sin(t * 1.3) * 12 - 11.2);
    head.userData.l.rotation.z = head.userData.l.userData.r.z + tw * 0.4;
    head.userData.r.rotation.z =
      head.userData.r.userData.r.z - Math.max(0, Math.sin(t * 0.9 + 2) * 12 - 11.2) * 0.4;
    for (let i = 0; i < 27; i++) {
      const u = i / 26,
        w = Math.sin(t * (1.5 + run * 5) - u * 2.6) * u;
      pts[i * 3] = w * (0.75 + 0.3 * sit) + sit * 1.5 * u * u;
      pts[i * 3 + 1] = 0.15 + (1 - sit * 0.85) * 2.3 * u ** 1.35 - sit * 0.35 * u;
      pts[i * 3 + 2] = -1.7 - 2.3 * Math.sin(u * 1.45) + sit * u * u * 1.3;
    }
    tail.lay(pts, (u) => 0.27 * (u > 0.93 ? Math.sqrt(Math.max(0.04, 1 - ((u - 0.93) / 0.07) ** 2)) : 1));
  };
  h.S = S;
  h.pose(0, 1);
  return h;
}

/* Fizz, in blue wool */
export function penguin() {
  const h = new Thing(),
    B = lin('#2a78e0'),
    B2 = lin('#1d55b8'),
    I = lin('#f6efdf'),
    O = lin('#f79a1e'),
    g = h.g,
    body = new T.Group();
  g.add(body);
  const K = new Knit({ kind: 'crochet', ...soft }),
    prof = (t) => {
      const y = t * 4.1,
        r =
          t < 0.14
            ? mix(1.12, 1.52, Math.sqrt(t / 0.14))
            : t < 0.5
              ? mix(1.52, 1.3, smooth(0.14, 0.5, t))
              : 1.3 * Math.sqrt(Math.max(0.0004, 1 - ((t - 0.5) / 0.5) ** 2.6));
      return [r, y];
    };
  h.add(
    K,
    round(K, prof, {
      w: 0.38,
      c: 0.33,
      colour: (t, a, j, o, n) =>
        (o.z > 0.35 && (o.x / 0.95) ** 2 + ((o.y - 1.45) / 1.35) ** 2 < 1) ||
        (o.z > 0.4 && ((Math.abs(o.x) - 0.46) / 0.5) ** 2 + ((o.y - 3.0) / 0.56) ** 2 < 1)
          ? I
          : B,
    }),
    body,
  );
  body.position.y = 0.22;
  for (const s of [-1, 1])
    body.add(eye(0.25, V(s * 0.46, 3.14, 1.22), V(s * 0.38, 0.34, 1), '#101623', '#f6efdf'));
  const A = new Knit({ kind: 'crochet', ...fine });
  h.add(
    A,
    round(A, (t) => [0.46 * (1 - t) ** 0.8 + 0.03, t * 0.9], {
      w: 0.24,
      c: 0.2,
      warp: (o) => {
        lay(o);
        o.y *= 0.62;
        o.z += 1.12;
        o.y += 2.72;
        return o;
      },
      colour: () => O,
    }),
    body,
  );
  const wings = [-1, 1].map((s) => {
    const W = new Knit({ kind: 'crochet', ...soft }),
      o = new T.Group();
    h.add(
      W,
      round(W, (t) => [0.52 * Math.sin(Math.PI * (0.12 + 0.86 * t)) + 0.02, -t * 1.9], {
        w: 0.3,
        c: 0.26,
        warp: (p) => {
          const x = p.x;
          p.x = p.z * 0.36;
          p.z = x;
          return p;
        },
        colour: () => B2,
      }),
      o,
    );
    o.position.set(s * 1.26, 2.45, 0.1);
    o.rotation.z = s * 0.32;
    body.add(o);
    return o;
  });
  for (const s of [-1, 1]) {
    const F = new Knit({ kind: 'crochet', ...fine });
    h.add(
      F,
      round(F, (t) => [0.62 * Math.sqrt(1 - t * t * 0.98), t * 0.3], {
        w: 0.26,
        c: 0.22,
        colour: () => O,
        warp: (o) => {
          o.z *= 1.35;
          return o;
        },
      }),
    );
    F.g.position.set(s * 0.66, 0.02, 0.72);
  }
  h.S = { hop: 0, flap: 0, turn: 0, wave: 0 };
  h.pose = (t) => {
    const { hop, flap, wave } = h.S;
    body.position.y = 0.22 + hop;
    body.rotation.z = 0.045 * Math.sin(t * 1.7);
    body.rotation.y = 0.16 * Math.sin(t * 0.63) + h.S.turn;
    body.rotation.x = -0.4;
    const f = flap * Math.sin(t * 21) * 0.55;
    wings[0].rotation.z = -0.32 - flap * 0.8 - f - wave * (1.7 + 0.3 * Math.sin(t * 9));
    wings[1].rotation.z = 0.32 + flap * 0.8 + f;
    body.scale.y = 1 + 0.012 * Math.sin(t * 2.6) - clamp(-h.S.squash || 0);
  };
  h.wings = wings;
  h.body = body;
  return h;
}

/* sheep. Mostly loops */
export function sheep(c = '#f3e7d0', seed = 1, bare = 0) {
  const h = new Thing(),
    r = rng(seed * 7 + 1),
    g = h.g,
    F = lin('#3a2a2c'),
    W = lin(c),
    body = new T.Group(),
    A = V(),
    B = V(),
    N = V(),
    O = V();
  g.add(body);
  body.position.y = 1.9;
  const K = new Knit({
      kind: 'crochet',
      ...soft,
      seg: 14,
      hairs: 8,
      long: 0.3,
      thin: 0.014,
      k: [-0.24, 0.74, 0.3, 0.21],
    }),
    n = 210,
    q = new T.Color();
  for (let i = 0; i < n; i++) {
    const z = 1 - (2 * (i + 0.5)) / n,
      a = i * 2.39996,
      e = Math.sqrt(1 - z * z);
    N.set(Math.cos(a) * e, Math.sin(a) * e, z);
    if (N.y < -0.55) continue;
    O.set(N.x * 1.45, N.y * 1.28, N.z * 1.95);
    if (z > 1 - bare * 2) continue;
    N.set(N.x / 1.45, N.y / 1.28, N.z / 1.95).normalize();
    A.set(r() - 0.5, r() - 0.5, r() - 0.5)
      .cross(N)
      .normalize();
    B.crossVectors(N, A);
    K.put(
      O,
      A.clone().multiplyScalar(0.62 + r() * 0.2),
      B.clone().multiplyScalar(0.52),
      q.copy(W).multiplyScalar(0.86 + r() * 0.22),
    );
  }
  h.add(
    K,
    skin(
      16,
      12,
      (u, v, o) => {
        const a = v * Math.PI,
          e = Math.sin(a),
          b = u * TAU;
        return o.set(Math.cos(b) * e * 1.42, Math.sin(b) * e * 1.25, -Math.cos(a) * 1.92);
      },
      () => (bare ? '#e9b9a6' : W),
      bare ? 0.5 : 0.45,
    ),
    body,
  );
  if (bare) {
    const P = new Knit({ kind: 'crochet', ...fine, hairs: 5 }),
      c0 = lin('#f0b9a8');
    h.add(
      P,
      round(P, egg(1.42, 1.92), {
        w: 0.34,
        c: 0.29,
        warp: (o) => {
          lay(o);
          o.y *= 0.88;
          return o;
        },
        see: UP,
        from: -0.75,
        colour: (t, a, j, o) => (o.z > 1.95 * (1 - bare * 2) - 0.35 ? c0 : null),
      }),
      body,
    );
  }
  const head = new T.Group(),
    H = new Knit({ kind: 'crochet', ...fine });
  h.add(
    H,
    round(H, egg(0.62, 0.84, -0.14), {
      w: 0.29,
      c: 0.25,
      warp: (o) => {
        lay(o);
        return o;
      },
      colour: () => F,
    }),
    head,
  );
  head.position.set(0, 0.75, 2.2);
  body.add(head);
  for (const s of [-1, 1]) {
    head.add(eye(0.15, V(s * 0.34, 0.32, 0.52), V(s * 0.6, 0.6, 0.7), '#f6efdf', '#15131a', 2));
    const E = new Knit({ kind: 'crochet', ...fine, hairs: 5 }),
      o = new T.Group();
    h.add(
      E,
      round(E, (t) => [0.24 * Math.sin(Math.PI * (0.1 + 0.88 * t)) + 0.02, t * 0.8], {
        w: 0.24,
        c: 0.22,
        warp: (p) => {
          p.z *= 0.4;
          return p;
        },
        colour: () => F,
      }),
      o,
    );
    o.position.set(s * 0.5, 0.18, -0.12);
    o.rotation.z = -s * 1.75;
    head.add(o);
  }
  const top = new Knit({
    kind: 'crochet',
    ...soft,
    seg: 14,
    hairs: 8,
    long: 0.3,
    thin: 0.014,
    k: [-0.24, 0.74, 0.3, 0.21],
  });
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4,
      e = Math.sqrt(i / 16) * 0.45;
    O.set(Math.cos(a) * e, 0.52 - e * 0.35, Math.sin(a) * e - 0.25);
    top.put(
      O,
      V(Math.cos(a * 3), 0, Math.sin(a * 3)).multiplyScalar(0.5),
      V(-Math.sin(a * 3), 0, Math.cos(a * 3)).multiplyScalar(-0.45),
      W,
    );
  }
  h.add(top, [], head);
  const [L, lc] = limb(0.24, 1.1, F, F, 0.28),
    first = new T.Group();
  h.add(L, lc, first);
  const legs = [
    [-0.72, 1.0],
    [0.72, 1.0],
    [-0.72, -1.05],
    [0.72, -1.05],
  ].map(([x, z], i) => {
    const o = i ? new T.Group() : first;
    if (i) o.add(L.g.clone());
    o.position.set(x, -0.82, z);
    body.add(o);
    return o;
  });
  const ph = r() * 9;
  h.S = { hop: 0, eat: 0 };
  h.pose = (t) => {
    const e = smooth(0.2, 0.8, Math.sin(t * 0.5 + ph)) * (h.S.hop ? 0 : 1);
    head.rotation.x = e * 0.75;
    head.position.y = 0.75 - e * 0.75;
    head.rotation.y = Math.sin(t * 0.4 + ph * 2) * 0.5 * (1 - e);
    head.rotation.z = e * Math.sin(t * 7) * 0.04;
    body.position.y = 1.9 + h.S.hop;
    legs.forEach(
      (l, i) => (l.rotation.x = h.S.hop ? (i < 2 ? -0.8 : 0.8) : Math.sin(t * 0.7 + ph + i) * 0.06),
    );
  };
  h.head = head;
  return h;
}

/* the moth */
export function moth() {
  const h = new Thing(),
    g = h.g,
    C = lin('#e9d3a4'),
    D = lin('#8a6238'),
    P = lin('#f2a4b8'),
    K = new Knit({ kind: 'crochet', ...soft, hairs: 20 });
  h.add(
    K,
    round(K, egg(0.42, 0.95), { w: 0.24, c: 0.21, warp: lay, colour: (t, a, j) => (j % 3 === 1 ? D : C) }),
  );
  g.children[0].position.y = 0.5;
  const wings = [-1, 1].map((s) => {
    const W = new Knit({ kind: 'crochet', ...soft, hairs: 8 }),
      o = new T.Group();
    h.add(
      W,
      round(W, (t) => [mix(1.05, 0.04, t), 0.02 + 0.04 * t], {
        w: 0.28,
        c: 0.26,
        warp: (p) => {
          const x = p.x,
            z = p.z;
          p.x = s * (1.05 + x * 1.0);
          p.z = z * (1.0 + 0.25 * x) - 0.25 + 0.22 * x;
          return p;
        },
        colour: (t, a, j) => (t > 0.72 ? D : t > 0.5 ? P : j < 1 ? D : C),
      }),
      o,
    );
    o.position.set(s * 0.2, 0.62, 0.1);
    g.add(o);
    return o;
  });
  for (const s of [-1, 1]) {
    g.add(eye(0.13, V(s * 0.2, 0.72, 0.82), V(s * 0.7, 0.5, 0.7), '#15131a', '#fff', 2));
    g.add(
      mesh(
        pipe(
          [V(s * 0.1, 0.7, 0.9), V(s * 0.3, 1.1, 1.3), V(s * 0.75, 1.3, 1.45), V(s * 0.8, 1.1, 1.4)],
          0.035,
          5,
          14,
        ),
        (painted.m ||= new T.MeshStandardMaterial({ color: '#5a3d22', roughness: 1 })),
      ),
    );
  }
  h.S = { fly: 0 };
  h.pose = (t) => {
    const f = h.S.fly,
      a = f > 0.02 ? 0.35 + Math.sin(t * 30) * 0.85 : 0.1 + Math.max(0, Math.sin(t * 2.1)) * 0.22;
    wings[0].rotation.z = -a;
    wings[1].rotation.z = a;
    g.children[0].position.y = 0.5;
  };
  return h;
}

/* a sock with something to say */
export function puppet(i) {
  const h = new Thing(),
    g = h.g,
    pal = [
      ['#e8543a', '#f6d9a0', '#7d1f2f'],
      ['#f2b233', '#2d6f8f', '#a8372c'],
      ['#7fc6a4', '#e0457b', '#f3e9d2'],
    ][i].map(lin),
    side = V(1, 0, 0),
    see = V(0, 0.55, 0.83),
    H = [4.6, 5.5, 4.0][i],
    R = 1.15,
    K = new Knit({ ...fine, seg: 12, hairs: 9 }),
    neck = new T.Group();
  g.add(neck);
  const p = [
      [0, 0, 0],
      [0, H * 0.35, -0.12],
      [0, H * 0.7, -0.18],
      [0, H * 0.92, 0.05],
      [0, H + 0.35, 0.55],
      [0, H + 0.42, 1.25],
      [0, H + 0.22, 2.35],
    ].map((a) => V(...a)),
    up = new T.CatmullRomCurve3(p).getSpacedPoints(60);
  const pat = [
    (t, a, j) =>
      t < 0.1 ? (j % 2 ? pal[1] : pal[2]) : t > 0.86 ? pal[2] : Math.floor(t * 15) % 2 ? pal[0] : pal[1],
    (t, a, j) =>
      t < 0.12
        ? pal[1]
        : t > 0.84
          ? pal[2]
          : (Math.floor(a * 9 + 0.2) + Math.floor(t * 12)) % 3 === 0 && t < 0.8
            ? pal[1]
            : pal[0],
    (t, a, j) =>
      t < 0.1
        ? pal[2]
        : t > 0.86
          ? pal[1]
          : t > 0.3 && t < 0.62 && Math.abs(((a * 6 + 0.5) % 1) - 0.5) < Math.abs(((t * 9) % 1) - 0.5)
            ? pal[2]
            : pal[0],
  ][i];
  h.add(
    K,
    cord(K, up, R, {
      w: 0.4,
      c: 0.33,
      side,
      see,
      from: -0.42,
      tip: [0, 1],
      colour: pat,
      rad: (t) => R * (t < 0.08 ? 1.1 : t > 0.7 ? mix(1, 0.96, (t - 0.7) / 0.3) : 1),
    }).core,
    neck,
  );
  const jaw = new T.Group(),
    J = new Knit({ ...fine, seg: 12, hairs: 9 }),
    jp = [V(0, 0.1, -0.7), V(0, 0, 0.3), V(0, -0.05, 1.0), V(0, 0.05, 1.62)];
  h.add(
    J,
    cord(J, new T.CatmullRomCurve3(jp).getSpacedPoints(20), 0.86, {
      w: 0.38,
      c: 0.31,
      side,
      see: V(0, 0, 1),
      from: -0.9,
      tip: [1, 1],
      colour: (t) => (t > 0.72 ? pal[2] : pal[0]),
    }).core,
    jaw,
  );
  jaw.children[0].scale.y = 0.62;
  jaw.position.set(0, H - 1.02, 0.55);
  neck.add(jaw);
  const lip = mesh(
      at(ball(1, 24, 12), 0, 0, 0, 0, 0, 0, [0.92, 0.16, 1.15]),
      new T.MeshStandardMaterial({ color: '#4a0f1c', roughness: 1 }),
    ),
    tongue = mesh(
      at(ball(1, 18, 10), 0, 0, 0, 0, 0, 0, [0.45, 0.12, 0.75]),
      new T.MeshStandardMaterial({ color: '#e8607a', roughness: 0.9 }),
    );
  lip.position.set(0, 0.42, 0.75);
  tongue.position.set(0, 0.58, 0.95);
  jaw.add(lip, tongue);
  const ey = [
    [0.58, 0.34],
    [0.5, 0.44],
    [0.6, 0.3],
  ][i];
  for (const s of [-1, 1]) {
    const w =
      i === 1
        ? mesh(ball(0.52, 24, 16), new T.MeshStandardMaterial({ color: '#fbf3e2', roughness: 0.8 }))
        : pom(0.5, i ? '#fff8ea' : '#fdf1d8');
    const by = H + 1.42,
      bz = 1.3;
    w.position.set(s * ey[0], by, bz);
    neck.add(w);
    neck.add(
      eye(
        ey[1] * 0.8,
        V(s * ey[0], by + 0.22, bz + 0.42),
        V(s * 0.1, 0.55, 1),
        ['#17222a', '#c2281e', '#1b3a6b'][i],
        '#fff4dd',
        i === 1 ? 2 : 4,
      ),
    );
  }
  {
    const o = pom([0.36, 0.46, 0.34][i], ['#f6b52c', '#f3d9a4', '#ffd45a'][i]);
    o.position.set(0, H + 0.52, 2.42);
    neck.add(o);
  }
  if (i === 0)
    for (let k = 0; k < 5; k++) {
      const o = pom(0.42, ['#f6b52c', '#f08a24', '#f6d9a0'][k % 3]);
      o.position.set((k - 2) * 0.42, H + 1.55 - Math.abs(k - 2) * 0.16, -0.15 - (k % 2) * 0.2);
      neck.add(o);
    }
  if (i === 1) {
    const o = pom(0.62, '#2d6f8f');
    o.position.set(0, H + 1.9, 0.1);
    neck.add(o);
  }
  if (i === 2)
    for (let k = 0; k < 9; k++) {
      const q = (k - 4) * 0.22,
        y = H + 1.2;
      const s = new Strand(14, 0.11, { sides: 6, colour: () => pal[1] });
      s.lay(
        along(
          [
            V(q, y, 0.5),
            V(q * 1.5, y + 0.55 - Math.abs(q) * 0.3, 0.15),
            V(q * 2.1, y + 0.1, -0.5),
            V(q * 2.3 + 0.1, y - 1.3, -0.7 + (k % 3) * 0.1),
            V(q * 2.2, y - 2.3, -0.5),
          ],
          14,
        ),
      );
      neck.add(s.mesh);
    }
  h.S = { say: 0, look: 0, nod: 0 };
  const ph = i * 2.1;
  h.pose = (t) => {
    const s = h.S;
    jaw.rotation.x = 0.1 + s.say * 0.62;
    neck.rotation.set(
      -0.3 + s.nod * 0.1 + 0.03 * Math.sin(t * 1.1 + ph),
      s.look + 0.12 * Math.sin(t * 0.7 + ph),
      0.05 * Math.sin(t * 0.9 + ph),
    );
    neck.position.y = -0.06 + 0.06 * Math.sin(t * 1.9 + ph) + s.say * 0.1;
  };
  return h;
}

/* a jumper with the day job knitted into it */
export function jumper(text) {
  const h = new Thing(),
    g = h.g,
    N = lin('#23407c'),
    I = lin('#f7ecd2'),
    R = lin('#d8321f'),
    S = lin('#f2b233'),
    w = 0.42,
    c = 0.355,
    cols = 41,
    rows = 45,
    half = (cols * w) / 2,
    z0 = (rows * c) / 2,
    body = new Knit({ ...fine, seg: 13, sides: 6, hairs: 10, joints: 2, long: 0.65 }),
    word = chart(text, cols - 5, 15, 0.52),
    y = (x, z) =>
      0.25 +
      1.05 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x / half), 3.2)), 0.6) +
      0.1 * Math.sin(x * 0.9 + z * 0.5) * Math.sin(z * 0.7 - x * 0.2);
  const inBody = (i, j) => {
      const x = Math.abs(i - (cols - 1) / 2);
      if (j > 27) {
        const e = (j - 27) / 17,
          lim = cols / 2 - 0.5 - 3.2 * Math.min(1, e * 4) - (j > 38 ? (j - 38) * 1.35 : 0);
        if (x > lim) return false;
      }
      if (j > 37 && x < 4.4 + (j - 37) * 0.28) return false;
      return true;
    },
    at0 = (i, j, o) => {
      const x = (i - (cols - 1) / 2) * w * (1 - 0.02 * Math.sin(j * 0.12)),
        z = z0 - (j + 0.5) * c;
      return o.set(x, y(x, z), z);
    };
  const dye = (i, j) => {
    if (!inBody(i, j)) return null;
    if (j < 5) return i % 2 ? R : lin('#a8221a');
    if (j === 5 || j === 7) return S;
    const q = j - 10;
    if (word.ok && q >= 0 && q < 15) return word.on(i - 2.5, q) ? I : N;
    if (!word.ok && q >= 0 && q < 15) return (i + q) % 8 === 0 || (i - q + 40) % 8 === 0 ? I : N;
    const b = j - 27;
    if (b >= 0 && b < 10) {
      const m = (((i - (cols - 1) / 2) % 6) + 6) % 6;
      if (b === 0 || b === 9) return I;
      if (b === 1 || b === 8) return i % 2 ? I : R;
      if (b >= 3 && b <= 6) {
        const d = Math.min(m, 6 - m);
        return d === (b < 5 ? b - 3 : 6 - b) + 0 ? I : d === 3 ? S : R;
      }
      return R;
    }
    return N;
  };
  body.over(cols, rows, at0, dye);
  h.add(
    body,
    skin(
      20,
      24,
      (u, v, o) => {
        const j = v * (rows - 1),
          lim =
            j > 27
              ? 1 -
                (3.2 / (cols / 2)) * Math.min(1, ((j - 27) / 17) * 4) -
                (j > 38 ? ((j - 38) * 1.35) / (cols / 2) : 0)
              : 1;
        at0(((u - 0.5) * lim * 0.97 + 0.5) * (cols - 1), j, o);
        o.y -= 0.22;
        return o;
      },
      () => N,
    ),
  );
  const collar = new Knit({ ...fine, hairs: 9 }),
    ring = Array.from({ length: 40 }, (_, k) => {
      const a = (k / 39) * TAU + Math.PI / 2;
      return V(Math.cos(a) * 2.15, 1.12 - 0.35 * Math.abs(Math.cos(a)), -z0 + 2.0 + Math.sin(a) * 1.05);
    });
  h.add(
    collar,
    cord(collar, ring, 0.42, {
      w: 0.34,
      c: 0.28,
      tip: [0, 0],
      colour: (t, a, j) => (j % 2 ? R : lin('#a8221a')),
    }).core,
  );
  const sleeve = (s) => {
    const o = new T.Group(),
      K = new Knit({ ...fine, seg: 13, sides: 6, hairs: 10, joints: 2, long: 0.65 }),
      p = new T.CatmullRomCurve3([
        V(0, 0, 0),
        V(s * 1.9, 0.1, 0.9),
        V(s * 3.4, 0.05, 3.1),
        V(s * 3.9, 0.0, 6.0),
        V(s * 3.6, 0, 8.6),
      ]).getSpacedPoints(50),
      k = cord(K, p, 1.5, {
        w,
        c,
        from: -0.25,
        tip: [0, 0],
        rad: (t) => mix(1.72, 1.12, t),
        colour: (t, a, j) =>
          t > 0.88
            ? j % 2
              ? R
              : lin('#a8221a')
            : t > 0.82 && t < 0.85
              ? S
              : t < 0.22 && t > 0.04
                ? j % 2
                  ? R
                  : I
                : N,
      });
    h.add(K, k.core, o);
    o.position.set(s * 6.9, 0.95, -5.0);
    const hole = mesh(
      at(ball(1, 18, 10), 0, 0, 0, 0, 0, 0, [1.0, 0.8, 0.25]),
      new T.MeshStandardMaterial({ color: '#0d1730', roughness: 1 }),
    );
    hole.position.set(s * 3.6, 0, 8.6);
    o.add(hole);
    g.add(o);
    return o;
  };
  const L = sleeve(-1),
    Rr = sleeve(1);
  h.S = { wave: 0 };
  h.pose = (t) => {
    const v = h.S.wave;
    Rr.rotation.y = v * (1.75 + 0.34 * Math.sin(t * 5.2));
    Rr.position.y = 0.95 + v * 0.5;
    Rr.rotation.z = v * 0.12;
    L.rotation.y = -0.04 * Math.sin(t * 0.8);
  };
  h.size = [26, 17.5];
  return h;
}

/* the studio's bomb, crocheted, on its orange round */
export function bomb() {
  const h = new Thing(),
    g = h.g,
    R = 3.5,
    K = new Knit({ kind: 'crochet', ...soft, seg: 12, sides: 6, hairs: 12 }),
    A = lin('#3a3846'),
    B = lin('#2a2833'),
    up = V(0.5, 0.8, -0.33).normalize(),
    all = new T.Group();
  g.add(all);
  h.add(
    K,
    round(K, egg(R, R * 0.97), {
      w: 0.52,
      c: 0.44,
      see: V(0, 0.72, 0.69),
      from: -0.3,
      colour: (t, a, j) => (j % 2 ? A : B),
    }),
    all,
  );
  all.position.y = R * 0.93;
  const cap = new T.Group(),
    C = new Knit({ kind: 'crochet', ...soft });
  h.add(
    C,
    round(C, (t) => (t < 0.7 ? [1.08, (t / 0.7) * 1.0] : [mix(1.08, 0.25, (t - 0.7) / 0.3), 1.0]), {
      w: 0.4,
      c: 0.34,
      colour: (t, a, j) => lin(j === 2 ? '#8f8d9c' : '#5a5868'),
    }),
    cap,
  );
  cap.position.copy(up).multiplyScalar(R * 0.93);
  cap.quaternion.setFromUnitVectors(UP, up);
  all.add(cap);
  const cr = [
      [-1.9, 1.5],
      [-1.0, 0.75],
      [-1.55, 0.1],
      [-0.2, -0.35],
      [-0.75, -1.05],
      [0.55, -1.75],
      [0.1, -2.3],
    ].map(([x, y]) => {
      const v = V(x, y + 0.95, Math.sqrt(Math.max(0, R * R - x * x - (y + 0.95) ** 2)));
      return v.setLength(R + 0.16);
    }),
    pts = [];
  cr.forEach((p, i) => {
    if (i)
      for (let k = 0; k < 10; k++)
        pts.push(
          cr[i - 1]
            .clone()
            .lerp(p, k / 10)
            .setLength(R + 0.18),
        );
  });
  pts.push(cr.at(-1));
  const line = new Strand(90, 0.24, { sides: 8, colour: () => lin('#f4f0e6') });
  line.lay(
    along(
      pts.filter((_, i) => i % 5 === 0 || i === pts.length - 1),
      90,
    ),
  );
  all.add(line.mesh);
  // the end of the strand is the fuse, and its frayed end is the star
  const star = new T.Group();
  for (let k = 0; k < 3; k++) {
    const S = new Knit({ ...fine, hairs: 22, long: 1.0, thin: 0.02 }),
      a = (k * Math.PI) / 3 + 0.26,
      d = V(Math.cos(a), Math.sin(a), 0).multiplyScalar(1.55),
      q = cord(
        S,
        Array.from({ length: 13 }, (_, i) => d.clone().multiplyScalar(i / 6 - 1)),
        0.3,
        { w: 0.27, c: 0.23, side: V(0, 0, 1), from: -2, colour: () => lin('#f7f1e2') },
      );
    h.add(S, q.core, star);
  }
  const heart = pom(0.42, '#fff6e2');
  star.add(heart);
  all.add(star);
  const F = new Strand(60, 0.26, {
      sides: 8,
      colour: (t) => (t > 0.9 ? '#ff5a1f' : t > 0.8 ? '#f6b52c' : '#e8543a'),
    }),
    o0 = up.clone().multiplyScalar(R * 0.93 + 1.0);
  all.add(F.mesh);
  h.fuse = (t) => {
    const k = clamp(t),
      end = V(4.6, 5.0, -0.4),
      P = [
        o0.clone().addScaledVector(up, -0.4),
        o0.clone().addScaledVector(up, 0.7),
        V(3.3, 4.9, -2.0),
        V(4.4, 5.7, -1.4),
        end,
      ],
      c = new T.CatmullRomCurve3(P),
      out = new Float32Array(61 * 3),
      v = V();
    for (let i = 0; i <= 60; i++) {
      c.getPoint((i / 60) * mix(0.12, 1, k), v);
      out.set([v.x, v.y, v.z], i * 3);
    }
    F.lay(out);
    star.position.copy(v).add(V(0.35, 0.35, 0.3));
  };
  h.fuse(1);
  const M = new Knit({ kind: 'crochet', ...fine, seg: 12, hairs: 9 }),
    R0 = 6.2,
    OR = lin('#ff5a1f'),
    IV = lin('#f4f0e6');
  h.add(
    M,
    round(M, (t) => [mix(R0, 0.42, t), 0.26 + 0.06 * Math.sin(t * 40)], {
      w: 0.62,
      c: 0.52,
      see: UP,
      from: -1,
      colour: (t, a, j) => (j < 2 ? IV : OR),
    }),
  );
  const mat = h.parts.at(-1);
  h.again = (p) => {
    h.grow(p);
    if (p > 0) {
      mat.K.N.value = 1e9;
      mat.K.g.visible = true;
      mat.c.forEach((o) => o.m.geometry.setDrawRange(0, 1e9));
    }
  };
  h.S = { squash: 0, gone: 0, shake: 0 };
  h.all = all;
  h.star = star;
  h.R = R;
  h.pose = (t) => {
    const s = h.S;
    const q = s.squash;
    all.scale.set(1 + q * 0.5, 1 - q, 1 + q * 0.5).multiplyScalar(Math.max(0.001, 1 - s.gone));
    all.position.y = R * 0.93 * (1 - q) * (1 - s.gone) + 0.1;
    all.rotation.z = s.shake * 0.06 * Math.sin(t * 43);
    all.rotation.y = 0.06 * Math.sin(t * 0.8);
    star.rotation.set(-0.55, 0, t * 0.4);
    star.scale.setScalar(1 + 0.1 * Math.sin(t * 5) + s.shake * 0.3);
    heart.rotation.y = t;
  };
  h.size = [13, 13];
  return h;
}

/* granny squares, each with one letter */
export function granny(c, gold, S = 4.3) {
  const h = new Thing(),
    K = new Knit({ kind: 'crochet', ...soft, seg: 12, sides: 6, hairs: 9 }),
    pal = (
      gold
        ? ['#e8543a', '#7fc6a4', '#fff3d6', '#f0a92b', '#f0a92b']
        : ['#f6b52c', '#ee7b9a', '#4fa7c9', '#f7f0df', '#f7f0df']
    ).map(lin),
    d = V(),
    s = V(),
    O = V(),
    rounds = 5;
  for (let k = 0; k < rounds; k++) {
    const e = ((((k + 0.6) / rounds) * S) / 2) * 0.93,
      n = 2 + k * 3 + (k > 3 ? 1 : 0),
      w = (e * 2) / n;
    for (let side = 0; side < 4; side++) {
      d.set([0, 1, 0, -1][side], 0, [1, 0, -1, 0][side]);
      s.crossVectors(d, UP);
      for (let i = 0; i < n; i++) {
        const f = ((i + 0.5) / n) * 2 - 1;
        if (k && k < 4 && i % 4 === 3) continue;
        O.copy(d)
          .multiplyScalar(e)
          .addScaledVector(s, f * e);
        O.y = 0.22 + 0.05 * Math.sin(k * 2 + i);
        K.put(
          O,
          s.clone().multiplyScalar(w * 1.12),
          d.clone().multiplyScalar((S / 2 / rounds) * 1.22),
          pal[k],
        );
      }
    }
  }
  h.add(
    K,
    skin(
      2,
      2,
      (u, v, o) => o.set((u - 0.5) * S * 0.86, 0.04, (v - 0.5) * S * 0.86),
      () => pal[2],
    ),
  );
  const L = new Knit({ ...fine, seg: 11, hairs: 12 }),
    t = write([c], { height: 1 }),
    z = S * 0.6,
    cores = t.strokes.map(
      (q, i) =>
        cord(
          L,
          ease(
            q.map(([x, y]) => [x * z, -y * z]),
            0.3,
          ).map(([x, y]) => V(x, 0.52 + i * 0.12, y)),
          0.33,
          { w: 0.27, c: 0.22, colour: () => lin('#16305c') },
        ).core,
    );
  h.add(L, cores);
  h.S = S;
  return h;
}

/* a bobble hat */
export function hat(a = '#f3e9d2', b = '#d8321f', c = '#f6b52c') {
  const h = new Thing(),
    K = new Knit({ ...fine, seg: 12, hairs: 11 }),
    A = lin(a),
    B = lin(b),
    C = lin(c),
    R = 1.75;
  h.add(
    K,
    round(
      K,
      (t) =>
        t < 0.22
          ? [R * 1.05, t * 4]
          : [R * Math.sqrt(Math.max(0.01, 1 - ((t - 0.22) / 0.78) ** 2.2)), 0.88 + ((t - 0.22) / 0.78) * 2.0],
      {
        w: 0.36,
        c: 0.3,
        colour: (t, q, j) =>
          t < 0.22 ? (Math.floor(q * 30) % 2 ? B : C) : j % 6 < 2 ? A : j % 6 === 3 ? C : B,
      },
    ),
  );
  const p = pom(0.72, a);
  p.position.y = 3.2;
  h.g.add(p);
  h.pom = p;
  return h;
}

/* a square of knitting, which something has been at */
export function swatch(w = 9.4, d = 7.6) {
  const h = new Thing(),
    a = 0.56,
    c = 0.47,
    cols = Math.round(w / a),
    rows = Math.round(d / c),
    K = new Knit({ ...fine, seg: 13, sides: 6, hairs: 11, loose: 0.85 }),
    pal = ['#f3e4c4', '#e0457b', '#f6b52c', '#2d8f97'].map(lin),
    at0 = (i, j, o) => {
      const x = (i - (cols - 1) / 2) * a,
        z = (rows / 2 - j - 0.5) * c;
      return o.set(x, 0.42 + 0.08 * Math.sin(x * 0.8) * Math.sin(z * 0.9), z);
    };
  const ids = K.over(cols, rows, at0, (i, j) => {
    const e = i < 2 || j < 2 || i > cols - 3 || j > rows - 3,
      k = Math.floor(j / 3) % 4;
    return e ? pal[3] : j % 3 === 1 && i % 2 ? pal[0] : pal[k === 3 ? 0 : k];
  });
  h.add(K);
  K.full = 5e7;
  const first = K.I.slice(),
    eaten = new Set();
  const orig = K.A.aC.array.slice();
  h.cols = cols;
  h.rows = rows;
  h.spot = (i, j, o) => at0(i, j, o);
  h.eat = (i, j) => {
    const id = ids[j]?.[i];
    if (id == null || id < 0 || eaten.has(id) || i < 2 || j < 2 || i > cols - 3 || j > rows - 3) return false;
    eaten.add(id);
    K.A.aI.array[id * 4] = 9e8;
    for (const n of [ids[j - 1]?.[i]]) if (n != null) K.A.aI.array[n * 4 + 1] = 6e7;
    K.A.aI.needsUpdate = true;
    return true;
  };
  h.eaten = eaten;
  const D = lin('#ff5a1f'),
    D2 = lin('#ffd45a');
  h.darn = (n) => {
    let k = 0;
    for (const id of [...eaten].sort((x, y) => x - y)) {
      if (k++ >= n) break;
      eaten.delete(id);
      K.A.aI.array[id * 4] = first[id * 4];
      const c1 = (Math.floor(id / cols) + id) & 1 ? D : D2;
      K.tint(id, c1);
      for (let q = 0; q < K.n; q++) if (first[q * 4 + 1] === id) K.A.aI.array[q * 4 + 1] = first[q * 4 + 1];
      h.last = id;
    }
    K.A.aI.needsUpdate = true;
    return eaten.size;
  };
  h.where = (id, o) => K.where(id, o);
  h.reset = () => {
    K.A.aC.array.set(orig);
    K.A.aC.needsUpdate = true;
  };
  h.size = [w + 0.4, d + 0.4];
  h.grow = (p) => {
    h.g.visible = p > 0;
    K.N.value = p >= 1 ? 5e7 : p * K.n;
  };
  return h;
}
