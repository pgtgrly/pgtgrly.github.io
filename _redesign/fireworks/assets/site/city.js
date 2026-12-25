// Everything solid in the picture, built by code in metres: two banks of a river, a city on each, the bridge, the barges and the people watching.
// x runs along the river, y is up, z goes from the near bank (0) to the far one (560). A mesh is drawn many times; every copy has its own place, size and stuff.
import { rng, clamp, mix, smooth, TAU } from './kit/shape.js';
import { gather } from './crowd.js';
import { figures } from './figures.js';
import { LAND, HERE } from './land.js';

export const RIVER = 560,
  bend = (x) => {
    const a = Math.abs(x);
    return (-Math.sign(x) * 2.6e-4 * a * a) / (1 + a / 900);
  };
// The plan of the city. u runs along the river, v away from it; streets lie every 62 and 84 m on the plan, and the plan itself is bent
export const TOWN = { square: [-62, 236, 40], park: [218, 326, 156, 154], pond: [262, 390, 34] };
export const plan = (u, v, far) => {
  const k = smooth(20, 130, v),
    x = u + 30 * Math.sin(v / 150 + 0.6) * k,
    d = v + 24 * Math.sin(u / 170 + 1.1) * k;
  return [x, far ? RIVER + bend(x) + d : bend(x) - d];
};
export const STUFF = {
  stone: 0,
  house: 1,
  flood: 2,
  leaf: 3,
  person: 4,
  deck: 5,
  tube: 6,
  screen: 7,
  clock: 8,
  steel: 9,
  glow: 10,
  land: 11,
  train: 12,
  tile: 13,
  body: 14,
  arm: 15,
};
const S = STUFF;
// where things are, for the camera and for the firing plan
export const PLACE = {
  barge: [-20, 300, 46, 8],
  deck: 2.05,
  name: [0, 112],
  sign: [196, 176],
  more: [
    [-190, 352, 30, 6],
    [128, 372, 30, 6],
  ],
  bridge: { a: [352, -90], b: [6, 660] },
};

class Shapes {
  constructor() {
    this.v = [];
    this.i = [];
    this.list = {};
  }
  add(name, pos, nor, idx, part) {
    const base = this.v.length / 7;
    for (let k = 0; k < pos.length; k += 3)
      this.v.push(
        pos[k],
        pos[k + 1],
        pos[k + 2],
        nor[k],
        nor[k + 1],
        nor[k + 2],
        part ? part(pos[k], pos[k + 1], pos[k + 2]) : 0,
      );
    this.list[name] = { first: this.i.length, count: idx.length, copies: [] };
    for (const k of idx) this.i.push(k + base);
  }
  // a grid of points wrapped round something: f(u, v) gives position and normal
  skin(name, parts) {
    const P = [],
      N = [],
      I = [];
    for (const [nu, nv, f] of parts) {
      const b = P.length / 3;
      for (let j = 0; j <= nv; j++)
        for (let i = 0; i <= nu; i++) {
          const [p, n] = f(i / nu, j / nv),
            l = Math.hypot(...n) || 1;
          P.push(...p);
          N.push(n[0] / l, n[1] / l, n[2] / l);
        }
      for (let j = 0; j < nv; j++)
        for (let i = 0; i < nu; i++) {
          const a = b + j * (nu + 1) + i;
          I.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1);
        }
    }
    this.add(name, P, N, I);
  }
}
// one copy: a place, a size, a turn about the upright, what it is made of
const row = (x, y, z, sx, sy, sz, yaw, m) => {
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  return [c * sx, 0, s * sz, x, 0, sy, 0, y, -s * sx, 0, c * sz, z, ...m];
};

export function world({ rich = true } = {}) {
  const g = new Shapes(),
    r = rng(1207),
    lamps = [],
    crowd = [],
    face = [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ];
  {
    const P = [],
      N = [],
      I = [];
    for (const n of face) {
      const b = P.length / 3,
        u = n[1] ? [1, 0, 0] : [n[2], 0, -n[0]],
        v = n[1] ? [0, 0, 1] : [0, 1, 0];
      for (const [a, c] of [
        [-0.5, -0.5],
        [0.5, -0.5],
        [0.5, 0.5],
        [-0.5, 0.5],
      ]) {
        P.push(
          n[0] * 0.5 + u[0] * a + v[0] * c,
          n[1] * 0.5 + v[1] * c + 0.5,
          n[2] * 0.5 + u[2] * a + v[2] * c,
        );
        N.push(...n);
      }
      I.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    g.add('box', P, N, I);
  }
  const wheel = (u) => [Math.cos(u * TAU), Math.sin(u * TAU)];
  g.skin('drum', [
    [
      12,
      1,
      (u, v) => {
        const [c, s] = wheel(u);
        return [
          [c * 0.5, v, s * 0.5],
          [c, 0, s],
        ];
      },
    ],
    [
      12,
      1,
      (u, v) => {
        const [c, s] = wheel(u);
        return [
          [c * 0.5 * v, 1, s * 0.5 * v],
          [0, 1, 0],
        ];
      },
    ],
  ]);
  g.skin('tube', [
    [
      14,
      1,
      (u, v) => {
        const [c, s] = wheel(u);
        return [
          [c * 0.5, v, s * 0.5],
          [c, 0, s],
        ];
      },
    ],
    [
      14,
      1,
      (u, v) => {
        const [c, s] = wheel(u),
          q = mix(0.5, 0.4, v);
        return [
          [c * q, 1, s * q],
          [0, 1, 0],
        ];
      },
    ],
    [
      14,
      1,
      (u, v) => {
        const [c, s] = wheel(u);
        return [
          [c * 0.4, mix(1, 0.55, v), s * 0.4],
          [-c, 0, -s],
        ];
      },
    ],
    [
      14,
      1,
      (u, v) => {
        const [c, s] = wheel(u);
        return [
          [c * 0.4 * v, 0.56, s * 0.4 * v],
          [0, 1, 0],
        ];
      },
    ],
  ]);
  g.skin('ball', [
    [
      8,
      5,
      (u, v) => {
        const [c, s] = wheel(u),
          a = v * Math.PI,
          q = Math.sin(a),
          y = -Math.cos(a);
        return [
          [c * q * 0.5, y * 0.5 + 0.5, s * q * 0.5],
          [c * q, y, s * q],
        ];
      },
    ],
  ]);
  g.skin('dome', [
    [
      20,
      7,
      (u, v) => {
        const [c, s] = wheel(u),
          a = (v * Math.PI) / 2,
          q = Math.cos(a),
          y = Math.sin(a);
        return [
          [c * q * 0.5, y, s * q * 0.5],
          [c * q, y * 0.6, s * q],
        ];
      },
    ],
  ]);
  {
    const P = [],
      N = [],
      I = [];
    for (let k = 0; k < 4; k++) {
      const [c, s] = wheel(k / 4 + 0.125),
        [c2, s2] = wheel(k / 4 + 0.375),
        q = Math.SQRT1_2,
        b = P.length / 3;
      P.push(c * q, 0, s * q, c2 * q, 0, s2 * q, 0, 1, 0);
      const n = [(c + c2) / 2, 0.5, (s + s2) / 2],
        l = Math.hypot(...n);
      for (let j = 0; j < 3; j++) N.push(...n.map((v) => v / l));
      I.push(b, b + 1, b + 2);
    }
    g.add('spire', P, N, I);
  }
  {
    const P = [],
      N = [],
      I = [],
      q = [
        [-0.5, 0, -0.5],
        [0.5, 0, -0.5],
        [0.5, 0, 0.5],
        [-0.5, 0, 0.5],
        [-0.5, 1, 0],
        [0.5, 1, 0],
      ];
    for (const [f, n] of [
      [
        [3, 2, 5, 4],
        [0, 0.5, 1],
      ],
      [
        [1, 0, 4, 5],
        [0, 0.5, -1],
      ],
      [
        [0, 3, 4],
        [-1, 0, 0],
      ],
      [
        [2, 1, 5],
        [1, 0, 0],
      ],
    ]) {
      const b = P.length / 3,
        l = Math.hypot(...n);
      for (const k of f) {
        P.push(...q[k]);
        N.push(n[0] / l, n[1] / l, n[2] / l);
      }
      I.push(b, b + 1, b + 2);
      if (f.length > 3) I.push(b, b + 2, b + 3);
    }
    g.add('gable', P, N, I);
  }
  const { POSE, person, kid } = figures();
  for (const k in POSE) {
    const [m, p] = person(k, rich ? 0.064 : 0.074);
    g.add(k, m.pos, m.nor, m.idx, p);
  }
  {
    const [m, p] = kid(rich ? 0.056 : 0.064);
    g.add('kid', m.pos, m.nor, m.idx, p);
  }

  const put = (mesh, x, y, z, sx, sy, sz, stuff, { yaw = 0, id = r(), tone = 0.3, glow = 0 } = {}) => {
      const c = g.list[mesh].copies;
      c.push(...row(x, y, z, sx, sy, sz, yaw, [stuff, id, tone, glow]));
    },
    lamp = (x, y, z, size, c, phase = r()) => lamps.push(x, y, z, size, ...c, phase),
    WARM = [1, 0.56, 0.2],
    BULB = [1, 0.72, 0.38],
    COLD = [0.75, 0.87, 1],
    RED = [1, 0.06, 0.03];
  // a bar from one place to another
  const bar = (a, b, w, h, stuff, o = {}, mesh = 'box') => {
    const d = b.map((v, i) => v - a[i]),
      L = Math.hypot(...d),
      f = d.map((v) => v / L),
      q = Math.hypot(f[0], f[2]),
      R = q > 1e-4 ? [f[2] / q, 0, -f[0] / q] : [1, 0, 0],
      U = [f[1] * R[2] - f[2] * R[1], f[2] * R[0] - f[0] * R[2], f[0] * R[1] - f[1] * R[0]];
    g.list[mesh].copies.push(
      R[0] * w,
      f[0] * L,
      U[0] * h,
      a[0],
      R[1] * w,
      f[1] * L,
      U[1] * h,
      a[1],
      R[2] * w,
      f[2] * L,
      U[2] * h,
      a[2],
      stuff,
      o.id ?? r(),
      o.tone ?? 0.3,
      o.glow ?? 0,
    );
  };

  /* the land: two plates with a wall down to the water, following the river's bend */
  {
    const P = [],
      N = [],
      I = [],
      X = [];
    for (let x = -4200; x <= 4200; x += Math.abs(x) < 900 ? 50 : 150) X.push(x);
    const strip = (f, n) => {
      const b = P.length / 3;
      X.forEach((x, i) => {
        for (const p of f(x)) {
          P.push(...p);
          N.push(...n);
        }
        if (i) {
          const a = b + i * 2;
          I.push(a - 2, a - 1, a, a - 1, a + 1, a);
        }
      });
    };
    strip(
      (x) => [
        [x, LAND, bend(x)],
        [x, LAND, bend(x) - 3400],
      ],
      [0, 1, 0],
    );
    strip(
      (x) => [
        [x, LAND, bend(x) + RIVER],
        [x, LAND, bend(x) + RIVER + 4200],
      ],
      [0, 1, 0],
    );
    strip(
      (x) => [
        [x, -0.5, bend(x)],
        [x, LAND, bend(x)],
      ],
      [0, 0, 1],
    );
    strip(
      (x) => [
        [x, -0.5, bend(x) + RIVER],
        [x, LAND, bend(x) + RIVER],
      ],
      [0, 0, -1],
    );
    g.add('land', P, N, I);
    put('land', 0, 0, 0, 1, 1, 1, S.land, { tone: 0.2 });
  }

  /* the city: streets every 62 m one way and 84 m the other, and houses on what is left */
  const B = PLACE.bridge,
    onBridge = (x, z, m = 26) => {
      const t = (z - B.a[1]) / (B.b[1] - B.a[1]);
      return Math.abs(x - mix(B.a[0], B.b[0], t)) < m;
    };
  const tall = (x, d, far) =>
    far
      ? 13 +
        15 * r() +
        118 * Math.exp(-(((x - 250) / 210) ** 2) - ((d - 300) / 190) ** 2) * (0.25 + 0.75 * r()) +
        64 * Math.exp(-(((x + 470) / 150) ** 2) - ((d - 380) / 170) ** 2) * (0.4 + 0.6 * r())
      : 12 + 13 * r() + clamp(d / 900) * 34 * r();
  // a house: walls with windows, and a roof of its own: gravel, tiles, a garden, a pool, a stack of smaller floors
  const house = (x, z, w, t, h, yaw) => {
    const o = { yaw, tone: 0.16 + 0.3 * r() },
      c = Math.cos(yaw),
      s = Math.sin(yaw),
      at = (a, b) => [x + c * a + s * b, z - s * a + c * b],
      q = r();
    if (h > 20 && h < 46 && w > 34 && q < 0.3) {
      for (const [a, b, wa, tb] of [
        [0, -t * 0.34, w, t * 0.32],
        [-w * 0.36, t * 0.16, w * 0.28, t * 0.68],
        [w * 0.36, t * 0.16, w * 0.28, t * 0.68],
      ]) {
        const [X, Z] = at(a, b);
        put('box', X, LAND, Z, wa, h, tb, S.house, { ...o, id: r() });
      }
      return;
    }
    put('box', x, LAND, z, w, h, t, S.house, o);
    if (h > 44 && r() < 0.8) {
      let W2 = w,
        T2 = t;
      for (let i = 0; i < 2 + (h > 90); i++) {
        W2 *= 0.62 + 0.2 * r();
        T2 *= 0.62 + 0.2 * r();
        const e = h * (0.07 + 0.12 * r());
        put('box', x, LAND + h, z, W2, e, T2, S.house, { yaw, tone: 0.2 + 0.2 * r() });
        h += e;
      }
      if (r() < 0.3)
        put('spire', x, LAND + h, z, W2, 9 + 9 * r(), T2, S.flood, { yaw, tone: 0.4, glow: 0.25 });
    }
    if (h > 70) {
      bar([x, LAND + h, z], [x, LAND + h + 12, z], 0.5, 0.5, S.steel);
      lamp(x, LAND + h + 12.5, z, 1.1, RED, -1);
    } else if (h < 30 && q < 0.55) {
      const along = w > t;
      put('gable', x, LAND + h, z, (along ? w : t) * 1.03, 3.4 + r() * 4, (along ? t : w) * 1.03, S.tile, {
        yaw: yaw + (along ? 0 : Math.PI / 2),
        tone: 0.3 + 0.3 * r(),
      });
    } else
      for (let i = 0; i < 3; i++)
        if (r() < 0.75) {
          const [X, Z] = at((r() - 0.5) * w * 0.66, (r() - 0.5) * t * 0.66),
            k = r();
          put(k < 0.25 ? 'drum' : 'box', X, LAND + h, Z, 2 + r() * 4, 1.2 + r() * 2.4, 2 + r() * 4, S.steel, {
            yaw,
            tone: 0.3 + 0.25 * r(),
          });
        }
  };
  const near2 = ([u, v, q], U, Vv) => Math.hypot(U - u, Vv - v) < q,
    inPark = (u, v) =>
      u > TOWN.park[0] - 4 &&
      u < TOWN.park[0] + TOWN.park[2] - 6 &&
      v > TOWN.park[1] - 26 &&
      v < TOWN.park[1] + TOWN.park[3] - 10,
    tree = (x, z, s = 5 + r() * 5) =>
      put('ball', x, LAND + s * 0.22, z, s, s * (0.95 + 0.4 * r()), s, S.leaf);
  for (const far of [true, false]) {
    const rows = far ? 15 : 9,
      wide = far ? 27 : 20;
    for (let j = 0; j < rows; j++)
      for (let i = -wide; i < wide; i++) {
        const u0 = i * 62,
          v0 = 30 + j * 84,
          cu = u0 + 31,
          cv = v0 + 42,
          [cx, cz] = plan(cu, cv, far);
        if (
          (far &&
            j === 0 &&
            [
              [-118, 40],
              [84, 26],
              [-352, 26],
              [330, 26],
            ].some(([a, w]) => Math.abs(cx - a) < w + 8)) ||
          (onBridge(cx, cz, 26) && j < 2)
        ) {
          for (let k = 0; k < 26; k++) {
            const [x, z] = plan(u0 + 9 + r() * 44, v0 + 9 + r() * 66, far);
            if (
              onBridge(x, z, 13) ||
              [
                [-118, 34],
                [84, 20],
              ].some(([a, q]) => far && !j && Math.abs(x - a) < q)
            )
              continue;
            tree(x, z);
          }
          continue;
        }
        if (far && inPark(cu, cv)) continue;
        const park = !(i * 7 + j * 3 + 40) % 9 || (r() < 0.05 && j);
        if (!far && j === 0 && Math.abs(cx) < 170) {
          for (let k = 0; k < 7; k++) {
            const [x, z] = plan(u0 + 4 + r() * 54, v0 - 4 + r() * 50, false),
              h = 3.4 + r() * 2;
            bar([x, LAND, z], [x, LAND + h + 1, z], 0.5, 0.5, S.steel, { tone: 0.12 });
            for (let i = 0; i < 5; i++) {
              const [c, q] = wheel(i / 5 + r() * 0.1),
                m = i ? 1.7 : 0,
                w = 2.2 + r() * 1.3;
              put(
                'ball',
                x + c * m,
                LAND + h + (i ? 0.8 + r() * 1.6 : 2.9),
                z + q * m,
                w,
                w * 0.85,
                w,
                S.leaf,
              );
            }
          }
          continue;
        }
        if (park) {
          for (let k = 0; k < 22; k++) tree(...plan(u0 + 9 + r() * 44, v0 + 9 + r() * 66, far));
          continue;
        }
        const nx = r() < 0.55 ? 2 : 1,
          nd = r() < 0.72 ? 2 : r() < 0.5 ? 1 : 3;
        for (let a = 0; a < nx; a++)
          for (let b = 0; b < nd; b++) {
            const w = 46 / nx - 1.5,
              t = 68 / nd - 2,
              u = u0 + 8 + ((a + 0.5) * 46) / nx,
              v = v0 + 8 + ((b + 0.5) * 68) / nd;
            if (
              far &&
              (near2([...TOWN.square.slice(0, 2), TOWN.square[2] + 9 + Math.max(w, t) * 0.45], u, v) ||
                inPark(u, v))
            )
              continue;
            const [x, z] = plan(u, v, far),
              [x2, z2] = plan(u + 4, v, far),
              yaw = -Math.atan2(z2 - z, x2 - x);
            house(x, z, w * (0.8 + 0.16 * r()), t * (0.8 + 0.16 * r()), tall(cx, cv, far), yaw);
          }
      }
  }
  {
    const [u, v, q] = TOWN.square,
      [x, z] = plan(u, v, true);
    put('drum', x, LAND, z, 9, 1.2, 9, S.stone, { tone: 0.5 });
    put('drum', x, LAND + 1.2, z, 3, 26, 3, S.flood, { tone: 0.6, glow: 0.9 });
    put('ball', x, LAND + 27, z, 3.4, 3.4, 3.4, S.flood, { glow: 1 });
    for (let i = 0; i < 22; i++) {
      const [c, s] = wheel(i / 22);
      tree(x + c * (q - 7), z + s * (q - 7), 5.4);
      lamp(x + c * (q - 14), LAND + 5, z + s * (q - 14), 0.8, WARM);
    }
  }
  {
    const [u, v, w, t] = TOWN.park,
      [pu, pv, pr] = TOWN.pond;
    for (let k = 0; k < 330; k++) {
      const a = u + r() * (w - 14),
        b = v - 10 + r() * (t - 6),
        n = Math.sin(a * 0.06 + 2) + Math.sin(b * 0.07) + Math.sin((a + b) * 0.035);
      if (
        Math.hypot(a - pu, b - pv) < pr + 5 ||
        n < -0.1 ||
        Math.abs(Math.sin((a - pu) * 0.035 + (b - pv) * 0.02)) < 0.1
      )
        continue;
      tree(...plan(a, b, true));
    }
    for (let i = 0; i < 18; i++) {
      const [c, s] = wheel(i / 18),
        [x, z] = plan(pu + c * (pr + 4), pv + s * (pr + 4), true);
      lamp(x, LAND + 4, z, 0.6, WARM);
    }
  }
  // street lamps, along the water and into the nearer streets
  for (const far of [true, false]) {
    const e = far ? 1 : -1,
      z0 = (x) => bend(x) + (far ? RIVER : 0);
    for (let x = -1500; x <= 1500; x += 17) {
      if (!far && Math.abs(x) < 62) continue;
      if (!far && Math.abs(x - HERE.x) < 22) {
        r();
        r();
        continue;
      }
      const z = z0(x) + e * 3.5;
      lamp(x, LAND + 5.2, z, 0.62, WARM);
      if (Math.abs(x) < 520) bar([x, LAND, z], [x, LAND + 5.2, z], 0.14, 0.14, S.steel);
    }
    for (let j = 0; j < (far ? 9 : 5); j++)
      for (let x = -900; x <= 900; x += 31)
        if (!(j === 0 && !far && Math.abs(x) < 60)) {
          const v = 30 + j * 84 + (j % 2 ? 4 : -4),
            u = x + (j % 2) * 15;
          if (far && inPark(u, v)) continue;
          const [X, Z] = plan(u, v, far);
          lamp(X, LAND + 7, Z, 0.7, WARM);
        }
    for (let x = -1200; x < 1200; x += 7 + r() * 14) {
      const s = 4.4 + r() * 4,
        d = 9 + r() * 12;
      if ((!far && Math.abs(x) < 64) || onBridge(x, z0(x) + e * d, 20)) continue;
      put('ball', x, LAND + 1.4, z0(x) + e * d, s, s * 1.12, s, S.leaf);
      bar([x, LAND, z0(x) + e * d], [x, LAND + 2.4, z0(x) + e * d], 0.4, 0.4, S.leaf);
    }
  }
  // a domed church, a clock tower and two spires, floodlit from below
  {
    const Z = (x) => RIVER + bend(x) + 52,
      st = (m, x, y, sx, sy, sz, glow, tone = 0.5, z = 0) =>
        put(m, x, LAND + y, Z(x) + z, sx, sy, sz, S.flood, { tone, glow });
    st('box', -118, 0, 46, 19, 60, 0.5);
    for (let i = 0; i < 9; i++) st('drum', -138 + i * 5, 0, 1.6, 17, 1.6, 0.9, 0.6, -31);
    st('spire', -118, 19, 48, 8, 62, 0.25);
    st('drum', -118, 19, 24, 15, 24, 0.7);
    for (let i = 0; i < 16; i++) {
      const [c, s] = wheel(i / 16);
      st('drum', -118 + c * 12.6, 19, 1.1, 13, 1.1, 0.9, 0.6, s * 12.6);
    }
    st('dome', -118, 34, 23, 15, 23, 0.3);
    st('drum', -118, 48, 4, 7, 4, 0.8);
    st('spire', -118, 55, 4, 9, 4, 0.5);
    st('box', 84, 0, 10, 54, 10, 0.5);
    st('box', 84, 46, 11.4, 12, 11.4, 0.5);
    st('spire', 84, 58, 11, 17, 11, 0.4);
    put('drum', 84, LAND + 52, Z(84) - 5.8, 8.4, 8.4, 0.4, S.clock);
    for (const x of [-352, 330]) {
      st('box', x, 0, 8, 36, 8, 0.45);
      st('spire', x, 36, 8.6, 30, 8.6, 0.35);
      st('box', x + 16, 0, 26, 14, 12, 0.35);
    }
  }

  /* the bridge, from bank to bank, with a bulb every few metres of cable */
  {
    const a = B.a,
      b = B.b,
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      f = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      n = [f[1], -f[0]],
      y = 17,
      at = (s, o, h) => [a[0] + f[0] * s + n[0] * o, h, a[1] + f[1] * s + n[1] * o],
      T = [L * 0.27, L * 0.73],
      top = 74,
      low = 23,
      mid = L / 2,
      half = L * 0.23,
      cable = (s) => {
        const q = Math.abs(s - mid);
        return q < half
          ? low + (top - low) * (q / half) ** 2
          : top - (top - y - 2) * clamp((q - half) / (L * 0.27)) ** 0.86;
      };
    B.L = L;
    B.f = f;
    B.n = n;
    B.y = y;
    B.at = at;
    for (let s = 0; s < L; s += 12) {
      bar(at(s, 0, y), at(s + 12, 0, y), 17, 1.1, S.steel, { tone: 0.34 });
      for (const o of [-8.6, 8.6]) {
        bar(at(s, o, y - 1.2), at(s + 12, o, y - 1.2), 0.5, 3.2, S.steel, { tone: 0.4 });
        bar(at(s, o, y + 1.7), at(s + 12, o, y + 1.7), 0.16, 0.16, S.steel, { tone: 0.5 });
      }
      if (s % 24 === 0)
        for (const o of [-7.6, 7.6]) {
          bar(at(s, o, y), at(s, o, y + 6.5), 0.2, 0.2, S.steel);
          lamp(...at(s, o * 0.92, y + 6.7), 0.7, WARM);
        }
    }
    for (const s of T) {
      for (const o of [-10, 10]) {
        bar(at(s, o, -1), at(s, o * 0.86, top + 2), 3.4, 3.8, S.flood, { tone: 0.5, glow: 0.55 });
        put('dome', ...at(s, o * 0.86, top + 2), 3.6, 2.4, 3.6, S.flood, { glow: 0.5 });
        lamp(...at(s, o * 0.86, top + 5.4), 1.3, RED, -1);
      }
      for (const h of [34, 52, 70])
        bar(at(s, -9.4, h), at(s, 9.4, h), 2.4, 2.6, S.flood, { tone: 0.55, glow: 0.4 });
      put('box', ...at(s, 0, -1), 13, 6, 30, S.stone, { yaw: Math.atan2(f[0], f[1]), tone: 0.3 });
    }
    for (const o of [-9, 9]) {
      for (let s = 0; s < L; s += 9) {
        bar(at(s, o, cable(s)), at(s + 9, o, cable(s + 9)), 0.42, 0.42, S.steel, { tone: 0.5 });
        if (cable(s) > y + 3) bar(at(s, o, y), at(s, o, cable(s)), 0.11, 0.11, S.steel, { tone: 0.4 });
      }
      for (let s = 2; s < L; s += 4.5) lamp(...at(s, o, cable(s) + 0.4), 0.46, BULB, r());
    }
  }

  /* the barges: a hull, a deck of planks, racks of tubes, fuses, a crew */
  const D = PLACE.deck,
    tubes = (PLACE.tubes = []);
  const barge = ([cx, cz, L, W], own) => {
    put('box', cx, -0.4, cz, 2 * L, D + 0.2, 2 * W, S.steel, { tone: 0.2, id: 0.1 });
    put('box', cx, D - 0.34, cz, 2 * L + 0.5, 0.3, 2 * W + 0.5, S.steel, { tone: 0.34, id: 0.2 });
    put('box', cx, D - 0.1, cz, 2 * L - 0.6, 0.13, 2 * W - 0.6, S.deck, { tone: 0.3 });
    for (const e of [-1, 1]) {
      for (let x = -L + 1; x < L; x += 6)
        put('drum', cx + x, D, cz + e * (W - 0.4), 0.28, 0.55, 0.28, S.steel, { tone: 0.3 });
      for (const q of [-1, 1]) {
        bar(
          [cx + q * (L - 0.6), D, cz + e * (W - 0.7)],
          [cx + q * (L - 0.6), D + 3.4, cz + e * (W - 0.7)],
          0.1,
          0.1,
          S.steel,
        );
        lamp(cx + q * (L - 0.6), D + 3.5, cz + e * (W - 0.7), 0.34, q < 0 ? RED : [0.2, 1, 0.35], -1);
      }
    }
    // racks: six tubes in a frame, a pale fuse tying them together
    const step = own ? 2.3 : 5;
    for (let x = own ? -L + 9 : -L + 5; x < L - 7; x += step)
      for (const e of [-1, 1]) {
        const big = r() < 0.22,
          n = big ? 3 : 6,
          wd = big ? 0.46 : 0.24,
          h = big ? 1.75 : 0.95 + r() * 0.35,
          z0 = cz + e * 2.1,
          gap = big ? 0.86 : 0.5,
          end = z0 + e * gap * (n - 0.2),
          id = r();
        if (own && x > -L + 13 && r() < 0.12) {
          for (let i = 0; i < 7; i++)
            put(
              'ball',
              cx + x + (r() - 0.5) * 1.5,
              D + (i > 4 ? 0.3 : 0),
              z0 + e * (0.6 + (i % 5) * 0.56),
              0.95,
              0.4,
              0.56,
              S.stone,
              { tone: 0.3 + 0.1 * r(), yaw: r() * 3 },
            );
          continue;
        }
        for (const y of [0.18, h * 0.72])
          for (const o of [-1, 1])
            bar(
              [cx + x + o * (wd * 0.5 + 0.05), D + y, z0 - e * 0.3],
              [cx + x + o * (wd * 0.5 + 0.05), D + y, end],
              0.05,
              0.13,
              S.deck,
              { tone: 0.42 },
            );
        for (const z of [z0 - e * 0.3, end])
          put('box', cx + x, D, z, wd + 0.42, h * 0.8, 0.07, S.deck, { tone: 0.4 });
        for (let i = 0; i < n; i++) {
          const z = z0 + e * (i * gap + 0.12),
            hh = h * (0.96 + 0.06 * r());
          put('tube', cx + x, D, z, wd, hh, wd, S.tube, { id, tone: 0.4 });
          if (own || i === 1) tubes.push([cx + x, D + hh, z, own ? 1 : 0]);
          if (own && i)
            bar(
              [cx + x + wd * 0.5, D + hh * 0.93, z - e * gap],
              [cx + x + wd * 0.5, D + hh * 0.93, z],
              0.035,
              0.035,
              S.stone,
              { tone: 0.75 },
            );
        }
        if (own) {
          bar(
            [cx + x + wd * 0.5, D + h * 0.9, z0],
            [cx + x + 0.2, D + 0.05, cz + e * 0.75],
            0.04,
            0.04,
            S.stone,
            { tone: 0.75 },
          );
        }
      }
    if (own) {
      for (const e of [-1, 1])
        for (let x = -L + 4; x < L - 7; x += 2.4)
          bar(
            [cx + x, D + 0.03, cz + e * (0.75 + 0.05 * Math.sin(x * 1.7))],
            [cx + x + 2.4, D + 0.03, cz + e * (0.75 + 0.05 * Math.sin((x + 2.4) * 1.7))],
            0.045,
            0.045,
            S.stone,
            { tone: 0.7 },
          );
    }
    put('box', cx + L - 3.6, D, cz, 4.4, 2.7, 6, S.steel, { tone: 0.42, id: 0.5 });
    put('box', cx + L - 3.6, D + 2.7, cz, 5, 0.16, 6.6, S.steel, { tone: 0.5 });
    for (const z of [-1.7, 1.7])
      put('box', cx + L - 5.85, D + 1.25, cz + z, 0.06, 0.8, 1.6, S.glow, { glow: 0.8 });
  };
  barge(PLACE.barge, true);
  for (const b of PLACE.more) barge(b, false);
  {
    const [cx, cz, L] = PLACE.barge,
      x = cx - L; // the firing desk near the stern, and two of the crew
    put('box', x + 6.1, D, cz - 1.75, 0.7, 0.86, 1.1, S.steel, { tone: 0.3, id: 0.7 });
    put('box', x + 6.1, D + 0.86, cz - 1.75, 0.82, 0.07, 1.2, S.steel, { tone: 0.5, id: 0.7 });
    for (let i = 0; i < 12; i++)
      put(
        'box',
        x + 5.93 + (i % 3) * 0.19,
        D + 0.93,
        cz - 2.18 + (i >> 2) * 0.28,
        0.09,
        0.025,
        0.13,
        S.glow,
        { glow: i % 4 ? 0.9 : 0.25 },
      );
    for (const [a, z, p] of [
      [14.5, 0.5, 'point'],
      [31, -0.35, 'rest'],
      [47, 0.3, 'near'],
    ]) {
      put(p, x + a, D, cz + z, 1.02, 1.02, 1.02, S.person, { yaw: 1.2 + r(), id: 0.93 });
      put('drum', x + a, D, cz + z, 0.34, 0.8, 0.26, S.person, { id: 0.93 });
      put('dome', x + a, D + 1.7, cz + z, 0.27, 0.16, 0.31, S.steel, { tone: 0.9, id: 0.6 });
    }
  }
  // the float the name stands on, and the one under the studio's sign
  {
    const [x, z] = PLACE.name;
    for (let i = -2; i <= 2; i++) {
      put('box', x + i * 41, -0.3, z, 34, 1.3, 6, S.steel, { tone: 0.2, id: 0.1 });
      put('box', x + i * 41, 1, z, 34.4, 0.14, 6.4, S.deck, { tone: 0.25 });
      for (const e of [-1, 1]) lamp(x + i * 41 + e * 16.6, 1.5, z - 3, 0.2, i % 2 ? [0.2, 1, 0.35] : RED, -1);
    }
  }

  /* the near bank: steps full of people, all looking up */
  const TIER = (PLACE.tier = [0.36, 0.8, 9]);
  for (let k = 0; k < TIER[2]; k++) {
    const last = k === TIER[2] - 1 ? 7 : 0;
    put(
      'box',
      0,
      LAND - 0.6,
      -0.75 - k * TIER[1] - TIER[1] / 2 - last / 2,
      118,
      0.6 + k * TIER[0],
      TIER[1] + last,
      S.stone,
      { tone: 0.1 },
    );
  }
  for (let x = -59; x <= 59; x += 2) bar([x, LAND, -0.5], [x, LAND + 1.0, -0.5], 0.05, 0.05, S.steel);
  bar([-59, LAND + 1.02, -0.5], [59, LAND + 1.02, -0.5], 0.05, 0.05, S.steel, { tone: 0.3 });
  for (let x = -54; x < 54; x += 13.5) {
    bar([x, LAND, -17], [x, LAND + 8.4, -17], 0.12, 0.12, S.steel, { tone: 0.2 });
    for (let i = 0; i < 14; i++) {
      const t = i / 14;
      lamp(x + t * 13.5, LAND + 8.3 - 4 * t * (1 - t) * 1.7, -17, 0.11, BULB, -1);
    }
  }
  const kinds = [
    'rest',
    'film',
    'awe',
    'near',
    'point',
    'high',
    'film',
    'carry',
    'rest',
    'cheer',
    'awe',
    'film',
  ];
  for (let k = 0; k < TIER[2]; k++)
    for (
      let x = -19 - (k % 2) * 0.3, n = k * 5;
      x < 19;
      x += 0.54 + 0.2 * r() + (r() < 0.05 ? 0.4 : 0), n += 1 + (r() < 0.4)
    ) {
      const p = kinds[n % kinds.length],
        s = 0.92 + 0.13 * r(),
        y = LAND + k * TIER[0],
        z = -0.95 - k * TIER[1] - 0.14 - r() * 0.3,
        yaw = (r() - 0.5) * 0.7,
        id = r(),
        c = Math.cos(yaw),
        q = Math.sin(yaw),
        at = (a, b, d) => [x + (c * a + q * d) * s, y + b * s, z + (c * d - q * a) * s];
      if (k === TIER[2] - 1 && Math.abs(x) < 2.2) continue;
      put(p, x, y, z, s, s, s, S.person, { yaw, id, tone: r() });
      put('drum', x, y - 0.02, z, 0.3 * s, 0.8 * s, 0.24 * s, S.person, { yaw, id });
      if (p === 'carry')
        put('kid', ...at(0, 1.52, -0.09), 0.92, 0.92, 0.92, S.person, {
          yaw: yaw + (r() - 0.5) * 0.3,
          id: r(),
          tone: 2 + r() * 0.9,
        });
      if (p === 'film' || p === 'high') {
        const flat = r() < 0.4,
          [py, pz] = p === 'film' ? [1.62, 0.405] : [1.98, 0.265];
        put(
          'box',
          ...at(0, py - (flat ? 0.04 : 0.078), pz),
          (flat ? 0.158 : 0.078) * s,
          (flat ? 0.078 : 0.158) * s,
          0.01,
          S.screen,
          { yaw, glow: 1 },
        );
        crowd.push(at(0, py, pz));
        if (r() < 0.5) lamp(...at(0.02, py + 0.05, pz + 0.03), 0.035, COLD, 2 + r());
      }
    }
  // to the sides of the steps the quay is just as full, only further off
  for (let k = 0; k < 420; k++) {
    const e = k % 2 ? 1 : -1,
      x = e * (19.5 + 38 * (k / 420) + r() * 0.8),
      t = (r() * TIER[2]) | 0,
      s = 0.9 + 0.2 * r(),
      y = LAND + t * TIER[0],
      z = -1.1 - t * TIER[1] - r() * 0.4;
    put('drum', x, y, z, 0.44, 1.42 * s, 0.3, S.person);
    put('ball', x, y + 1.42 * s, z, 0.2, 0.27, 0.22, S.person, { id: 0.5 });
    if (r() < 0.3) lamp(x, y + 1.6 * s, z + 0.3, 0.07, COLD, 2 + r());
  }
  for (let k = 0; k < 900; k++) {
    const far = k % 2,
      x = (r() * 2 - 1) * (far ? 640 : 460),
      z = far ? bend(x) + RIVER + 1.2 + r() * 5 : bend(x) - 1.2 - r() * 6;
    if ((!far && (Math.abs(x) < 60 || Math.abs(x - HERE.x) < 24)) || onBridge(x, z, 14)) continue;
    const s = 0.9 + 0.2 * r();
    put('drum', x, LAND, z, 0.44, 1.42 * s, 0.3, S.person);
    put('ball', x, LAND + 1.42 * s, z, 0.2, 0.27, 0.22, S.person, { id: 0.5 });
    if (r() < 0.34) lamp(x, LAND + 1.55 * s, z + (far ? -0.3 : 0.3), 0.13, COLD, 2 + r());
  }
  // boats that came to watch
  for (const [x, z, L, a] of [
    [-92, 214, 11, 0.3],
    [-240, 150, 9, -0.5],
    [66, 238, 8, 0.9],
    [-330, 300, 12, 0.1],
    [300, 330, 10, -0.7],
    [-128, 86, 7, 0.7],
    [430, 210, 11, 0.3],
    [-560, 210, 12, 0],
    [150, 74, 6.5, -0.2],
  ]) {
    const c = Math.cos(a),
      s = Math.sin(a),
      p = (u, v = 0) => [x + c * u + s * v, z - s * u + c * v];
    put('box', x, -0.2, z, L * 2, 1.7, L * 0.5, S.steel, { yaw: a, tone: 0.5 });
    put('box', ...[p(-L * 0.15)[0], 1.5, p(-L * 0.15)[1]], L * 1.1, 1.9, L * 0.36, S.train, {
      yaw: a,
      tone: 0.5,
      glow: 0.6,
    });
    put('box', p(-L * 0.15)[0], 3.4, p(-L * 0.15)[1], L * 1.2, 0.14, L * 0.42, S.steel, {
      yaw: a,
      tone: 0.6,
    });
    for (let u = -L; u <= L; u += 1.6) {
      const [q, w] = p(u, L * 0.24);
      lamp(q, 2.3, w, 0.16, BULB, -1);
      const [q2, w2] = p(u, -L * 0.24);
      lamp(q2, 2.3, w2, 0.16, BULB, -1);
    }
  }
  // the rail in front of the terrace
  {
    const at = (x) => bend(x) - 0.6;
    for (let x = HERE.x - 24; x <= HERE.x + 24; x += 2) {
      bar([x, LAND, at(x)], [x, LAND + 1.0, at(x)], 0.05, 0.05, S.steel, { tone: 0.2 });
      for (const h of [0.35, 0.68, 1.0])
        bar(
          [x, LAND + h, at(x)],
          [x + 2, LAND + h, at(x + 2)],
          h > 0.9 ? 0.075 : 0.03,
          h > 0.9 ? 0.05 : 0.03,
          S.steel,
          { tone: 0.3 },
        );
    }
  }
  const T = (PLACE.train = { f: B.f, first: 0 });
  T.first = g.list.box.copies.length / 16;
  for (let i = 0; i < 7; i++)
    bar(B.at(i * 15.6, 0, B.y + 2.3), B.at(i * 15.6 + 15, 0, B.y + 2.3), 3, 3.5, S.train, {
      tone: 0.4,
      glow: 1,
      id: 0.99,
    });
  const sets = [];
  for (const k in g.list) {
    const m = g.list[k],
      one = (copies, part) => {
        if (copies?.length)
          sets.push({
            name: k,
            part,
            first: m.first,
            count: m.count,
            n: copies.length / 16,
            data: new Float32Array(copies),
          });
      };
    const split = [[], [], []];
    for (let i = 0; i < m.copies.length; i += 16) {
      const c = m.copies.slice(i, i + 16),
        z = c[11];
      split[c[13] === 0.99 ? 1 : z < -20 ? 0 : z > 440 ? 2 : 1].push(c);
    }
    split.forEach((s, i) => one(s.flat(), i));
  }
  // the people round us at the end stand on the flat, further along, behind a low rail. Until their own shapes arrive they borrow the plain ones
  {
    const kin = {};
    for (const [p, x, z, s, yaw, id, up] of gather().plain) {
      (kin[p] ||= []).push(...row(x, LAND, z, s, s, s, yaw, [S.person, id, 0.4, 0]));
      (kin.drum ||= []).push(...row(x, LAND, z, 0.3 * s, 0.8 * s, 0.24 * s, yaw, [S.person, id, 0.4, 0]));
      if (up)
        (kin.kid ||= []).push(
          ...row(x, LAND + 1.52 * s, z - 0.09, 0.92, 0.92, 0.92, yaw, [S.person, id, 2.4, 0]),
        );
    }
    for (const k in kin)
      sets.push({
        name: k,
        end: 'plain',
        part: 1,
        first: g.list[k].first,
        count: g.list[k].count,
        n: kin[k].length / 16,
        data: new Float32Array(kin[k]),
      });
  }
  return {
    stride: 28,
    v: new Float32Array(g.v),
    i: new Uint32Array(g.i),
    sets,
    lamps: new Float32Array(lamps),
    crowd,
  };
}
