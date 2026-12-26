/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The people round us at the end. We stand among them, so they are seen from behind: coats, hoods, hats and hair, arms that go up, phones held over heads.
// Each is put together from a body, a head and two arms, so a few shapes give a whole crowd. The shapes are cut in a worker while the show runs.
import { rng, nets, smin, egg, bone } from './kit/shape.js';
import { figures, quick } from './figures.js';
import { LAND, HERE } from './land.js';
import { heads } from './heads.js';
import { limbs } from './limbs.js';
export { HELD };

// where a hand that holds a phone has it, seen from the shoulder
const HELD = [0.03, 0.625, 0.118];
const box = (x, y, z, cx, cy, cz, a, b, c, r) => {
  const p = Math.abs(x - cx) - a + r,
    q = Math.abs(y - cy) - b + r,
    s = Math.abs(z - cz) - c + r;
  return Math.hypot(Math.max(p, 0), Math.max(q, 0), Math.max(s, 0)) + Math.min(0, Math.max(p, q, s)) - r;
};

// parts: 0 coat, 1 skin, 2 hair, 3 hand, 4 wool, 5 hood, 6 fur, 7 felt, 8 bag, 9 curls
function shapes() {
  const { headAt, TIP } = figures(),
    ct = Math.cos(TIP),
    st = Math.sin(TIP),
    tip = (y, z) => [y * ct - (z + 0.01) * st, y * st + (z + 0.01) * ct];
  const { H } = heads({ headAt, tip });
  const trunk = (x, y, z) =>
      smin(
        bone(x, y, z, 0, 1.27, -0.015, 0, 0.72, 0, 0.17, 0.195),
        bone(x, y, z, -0.165, 1.375, -0.015, 0.165, 1.375, -0.015, 0.078, 0.078),
        0.13,
      ),
    scarf = (x, y, z) => Math.hypot(Math.hypot(x, z + 0.012) - 0.08, (y - 1.468) * 0.72) - 0.04;
  const B = {
    coat: [
      [0, trunk],
      [4, scarf],
    ],
    parka: [
      [0, trunk],
      [
        5,
        (x, y, z) =>
          smin(
            egg(x, y, z, 0, 1.44, -0.12, 0.15, 0.06, 0.078),
            egg(x, y, z, 0, 1.345, -0.165, 0.105, 0.105, 0.045),
            0.05,
          ),
      ],
    ],
    pack: [
      [
        0,
        (x, y, z) =>
          smin(trunk(x, y, z), Math.hypot(Math.hypot(x, z + 0.012) - 0.07, y - 1.455) - 0.028, 0.02),
      ],
      [
        8,
        (x, y, z) =>
          Math.min(
            smin(
              box(x, y, z, 0, 1.13, -0.255, 0.15, 0.215, 0.085, 0.055),
              box(x, y, z, 0, 1.03, -0.335, 0.112, 0.092, 0.035, 0.03),
              0.012,
            ),
            bone(Math.abs(x), y, z, 0.095, 1.31, -0.21, 0.125, 1.462, -0.03, 0.02, 0.022),
            Math.hypot(Math.hypot(x, y - 1.352) - 0.03, z + 0.255) - 0.008,
          ),
      ],
    ],
  };
  const { sleeve, UP, HOLD, open, point, mitt, grip } = limbs();
  const kid = (x, y, z) => {
    const s = Math.abs(x);
    return smin(
      bone(x, y, z, 0, 0.04, 0, 0, 0.25, 0, 0.118, 0.098),
      smin(
        bone(s, y, z, 0.075, 0.02, 0.03, 0.115, 0.02, 0.23, 0.064, 0.052),
        bone(s, y, z, 0.115, 0.02, 0.23, 0.12, -0.3, 0.25, 0.052, 0.048),
        0.02,
      ),
      0.03,
    );
  };
  return { H, B, UP, HOLD, sleeve, open, point, mitt, grip, kid };
}

/* every shape, fine for the people beside us and coarser (its name ends in _) for those further on */
export function* pieces() {
  const s = shapes(),
    cut = (fs, lo, hi, cell) => {
      const m = nets(
          quick((x, y, z) => {
            let d = 9;
            for (const f of fs) {
              const e = f[1](x, y, z);
              if (e < d) d = e;
            }
            return d;
          }, cell * 3.2),
          lo,
          hi,
          cell,
        ),
        n = m.pos.length / 3,
        v = new Float32Array(n * 7);
      for (let a = 0; a < n; a++) {
        const q = a * 3,
          P = [m.pos[q], m.pos[q + 1], m.pos[q + 2]];
        let b = 9,
          k = 0;
        for (const [p, f] of fs) {
          const d = f(...P);
          if (d < b) {
            b = d;
            k = p;
          }
        }
        v.set([...P, m.nor[q], m.nor[q + 1], m.nor[q + 2], k], a * 7);
      }
      return { v, i: Uint32Array.from(m.idx) };
    };
  const both = (a, b) => {
    const v = new Float32Array(a.v.length + b.v.length),
      i = new Uint32Array(a.i.length + b.i.length),
      o = a.v.length / 7;
    v.set(a.v);
    v.set(b.v, a.v.length);
    i.set(a.i);
    i.set(
      b.i.map((k) => k + o),
      a.i.length,
    );
    return { v, i };
  };
  for (const [e, h, b, a, f] of [
    ['', 0.015, 0.03, 0.024, 0.0095],
    ['_', 0.031, 0.06, 0.048, 0.0185],
  ]) {
    for (const k in s.H) yield { name: k + e, ...cut(s.H[k], [-0.24, -0.22, -0.32], [0.24, 0.46, 0.28], h) };
    for (const k in s.B) yield { name: k + e, ...cut(s.B[k], [-0.3, 0.74, -0.42], [0.3, 1.62, 0.26], b) };
    const arm = (A, hand) =>
      both(
        cut([[0, s.sleeve(...A)]], [-0.12, -0.12, -0.12], [0.22, 0.56, 0.22], a),
        cut([[3, hand]], [-0.09, 0.44, -0.02], [0.16, 0.74, 0.22], f),
      );
    yield { name: 'open' + e, ...arm(s.UP, s.open) };
    yield { name: 'grip' + e, ...arm(s.HOLD, s.grip) };
    yield { name: 'mitt' + e, ...arm(s.UP, s.mitt) };
    yield { name: 'point' + e, ...arm(s.UP, s.point) };
    if (!e) {
      const v = [],
        i = [];
      for (const [n, u, w] of [
        [
          [0, 0, -1],
          [1, 0, 0],
          [0, 1, 0],
        ],
        [
          [0, 0, 1],
          [1, 0, 0],
          [0, 1, 0],
        ],
        [
          [1, 0, 0],
          [0, 0, 1],
          [0, 1, 0],
        ],
        [
          [-1, 0, 0],
          [0, 0, 1],
          [0, 1, 0],
        ],
        [
          [0, 1, 0],
          [1, 0, 0],
          [0, 0, 1],
        ],
        [
          [0, -1, 0],
          [1, 0, 0],
          [0, 0, 1],
        ],
      ]) {
        const b = v.length / 7;
        for (const [p, q] of [
          [-0.5, -0.5],
          [0.5, -0.5],
          [0.5, 0.5],
          [-0.5, 0.5],
        ])
          v.push(...[0, 1, 2].map((k) => n[k] * 0.5 + u[k] * p + w[k] * q + (k === 1 ? 0.5 : 0)), ...n, 0);
        i.push(b, b + 1, b + 2, b, b + 2, b + 3);
      }
      yield { name: 'phone', v: Float32Array.from(v), i: Uint32Array.from(i) };
    }
    yield { name: 'kid' + e, ...cut([[0, s.kid]], [-0.24, -0.42, -0.18], [0.24, 0.42, 0.36], b * 0.8) };
  }
}

// a copy: place, turn, lean to the side, tilt forward, size
const copies =
  (out) =>
  (name, [x, y, z], yaw, lean, tilt, [a, b, c], m) => {
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cl = Math.cos(lean),
      sl = Math.sin(lean),
      ct = Math.cos(tilt),
      st = Math.sin(tilt),
      X = [cy * cl, sl, -sy * cl],
      Y = [-cy * sl * ct + sy * st, cl * ct, sy * sl * ct + cy * st],
      Z = [cy * sl * st + sy * ct, -cl * st, -sy * sl * st + cy * ct];
    (out[name] ||= []).push(
      X[0] * a,
      Y[0] * b,
      Z[0] * c,
      x,
      X[1] * a,
      Y[1] * b,
      Z[1] * c,
      y,
      X[2] * a,
      Y[2] * b,
      Z[2] * c,
      z,
      ...m,
    );
    return (p, q, t) => [
      x + X[0] * a * p + Y[0] * b * q + Z[0] * c * t,
      y + X[1] * a * p + Y[1] * b * q + Z[1] * c * t,
      z + X[2] * a * p + Y[2] * b * q + Z[2] * c * t,
    ];
  };
const BODY = 14,
  ARM = 15,
  REST = 9;
// arms: what the right and the left one do. Down unless the crowd cheers; up always; pointing; holding a phone upright or on its side
const somebody =
  ({ r, pick, put, plain }) =>
  (
    x,
    d,
    {
      s = 0.95 + 0.11 * r(),
      yaw = (r() - 0.5) * 0.5,
      head = pick([
        'short',
        'long',
        'tail',
        'bun',
        'curls',
        'pom',
        'knit',
        'knit',
        'hood',
        'hood',
        'cap',
        'brim',
        'short',
        'long',
      ]),
      body = pick(['coat', 'parka', 'coat', 'pack', 'parka']),
      arms = ['down', 'down'],
      look = (r() - 0.5) * 0.7,
      id = r() * 0.999,
      kid,
      lift = 0,
    } = {},
  ) => {
    const e = d > 3.9 ? '_' : '',
      at = put(
        (head === 'hood' && body === 'parka' ? 'coat' : body) + e,
        [HERE.x + x, LAND + lift, HERE.z + d],
        yaw,
        0,
        0,
        [s, s, s],
        [BODY, id, 0, 0],
      );
    put(head + e, at(0, 1.468, 0), yaw + look, (r() - 0.5) * 0.12, 0, [s, s, s], [BODY, id, 1, 0]);
    arms.forEach((a, k) => {
      const m = k ? -1 : 1,
        from = at(m * 0.205, 1.372, -0.012),
        up = a === 'up' || a === 'point' || a === 'phone' || a === 'wide',
        name = a === 'phone' || a === 'wide' ? 'grip' : a === 'point' ? 'point' : r() < 0.3 ? 'mitt' : 'open';
      if (up && a !== 'phone' && a !== 'wide')
        put(
          name + e,
          from,
          yaw,
          -m * (0.04 + 0.16 * r()),
          0.1 + 0.22 * r(),
          [m * s, s, s],
          [ARM, id, 0, REST],
        );
      else if (up) {
        const l = a === 'wide' ? m * 0.175 : m * 0.12 * r(),
          t = -0.04 - 0.06 * r(),
          hand = put('grip' + e, from, yaw, l, -t, [m * s, s, s], [ARM, id, 0, REST]);
        if (a === 'phone')
          put(
            'phone',
            hand(HELD[0], HELD[1] - 0.087, HELD[2]),
            yaw,
            0,
            -0.12,
            [0.086, 0.176, 0.01],
            [7, id, 0, 2],
          );
        else if (!k)
          put('phone', at(0, 1.372 + 0.57, 0.115), yaw, 0, -0.12, [0.182, 0.088, 0.01], [7, id, 0, 2]);
      } else
        put(
          name + e,
          from,
          yaw,
          -m * 0.06,
          a === 'hold' ? 1.05 : 2.62 + 0.25 * r(),
          [m * s, s, s],
          [ARM, id, a === 'hold' ? 1.05 : 2.62, a === 'hold' ? REST : r()],
        );
    });
    if (kid) {
      const i = 1 + r() * 0.999,
        c = 0.93,
        sit = put('kid' + e, at(0, 1.53, -0.095), yaw + 0.06, 0, 0, [c, c, c], [BODY, i, 0, 0]);
      put(kid + e, sit(0, 0.335, 0), yaw + 0.25, 0.04, 0, [c * 0.94, c * 0.94, c * 0.94], [BODY, i, 1, 0]);
      put(
        'point' + e,
        sit(0.105, 0.285, 0),
        yaw + 0.1,
        -0.3,
        0.42,
        [c * 0.66, c * 0.66, c * 0.66],
        [ARM, i, 0, REST],
      );
      put(
        'mitt' + e,
        sit(-0.105, 0.285, 0),
        yaw,
        0.25,
        2.0,
        [-c * 0.62, c * 0.62, c * 0.62],
        [ARM, i, 2.0, 0.3],
      );
    }
    plain.push([
      kid ? 'carry' : arms.includes('phone') ? 'high' : arms.includes('point') ? 'point' : 'rest',
      HERE.x + x,
      HERE.z + d,
      s,
      yaw,
      id,
      !!kid,
    ]);
  };
const DD = ['down', 'down'],
  NEAR = [
    // close beside us, on the same step, at the edges of the picture
    [-1.02, 1.22, { head: 'hood', body: 'coat', s: 1.05, yaw: 0.1, look: 0.1, id: 0.13, lift: 0.34 }],
    [1.36, 1.3, { head: 'long', body: 'parka', s: 1.0, yaw: -0.12, look: -0.36, id: 0.62, lift: 0.36 }],
    // the one who films it, and the child on somebody's shoulders
    [
      -0.6,
      1.95,
      { head: 'pom', body: 'parka', s: 0.98, yaw: 0.05, look: 0, id: 0.41, arms: ['phone', 'down'] },
    ],
    [
      0.66,
      2.15,
      {
        head: 'cap',
        body: 'coat',
        s: 1.03,
        yaw: -0.05,
        look: 0.1,
        id: 0.27,
        arms: ['hold', 'hold'],
        kid: 'bear',
      },
    ],
    [-1.95, 1.9, { head: 'curls', body: 'coat', s: 1.0, id: 0.83, look: 0.3 }],
    [2.05, 2.0, { head: 'knit', body: 'pack', s: 1.05, id: 0.55, look: -0.2 }],
    // two who look at each other for a moment
    [-1.62, 2.8, { head: 'tail', body: 'coat', s: 0.96, yaw: 0.5, look: 0.95, id: 0.335, arms: DD }],
    [-1.0, 2.86, { head: 'short', body: 'pack', s: 1.03, yaw: -0.5, look: -0.95, id: 0.72, arms: DD }],
    [0.02, 2.78, { head: 'bun', body: 'coat', s: 0.92, id: 0.47, look: 0.1 }],
    [1.42, 2.85, { head: 'brim', body: 'coat', s: 0.97, id: 0.215, arms: ['phone', 'down'] }],
    [2.55, 2.75, { head: 'pom', body: 'parka', s: 0.97, id: 0.91 }],
    [-2.75, 2.75, { head: 'hood', body: 'coat', s: 1.0, id: 0.05, arms: ['wide', 'wide'] }],
    [-2.25, 3.5, { head: 'knit', body: 'coat', id: 0.67, arms: ['up', 'down'] }],
    [-0.52, 3.55, { head: 'hood', body: 'coat', s: 0.98, id: 0.38 }],
    [0.62, 3.5, { head: 'long', body: 'coat', s: 0.95, id: 0.87, arms: ['down', 'up'] }],
    [1.98, 3.55, { head: 'short', body: 'pack', s: 1.04, id: 0.31 }],
    [3.25, 3.45, { head: 'cap', id: 0.59, arms: ['up', 'up'] }],
    [-3.45, 3.5, { head: 'long', id: 0.74 }],
  ];
/* who stands where. The nearest are placed by hand, so that we look between them at the river; the rest fill the terrace down to the rail */
export function gather() {
  const r = rng(4417),
    out = {},
    plain = [],
    pick = (a) => a[(r() * a.length) | 0],
    person = somebody({ r, pick, put: copies(out), plain });
  for (const [x, d, o] of NEAR) person(x, d, o);
  for (const [d, w] of [
    [4.25, 6.4],
    [4.95, 7.6],
    [5.65, 8.8],
    [6.35, 10],
  ])
    for (let x = -w + r() * 0.4; x < w; x += 0.55 + 0.22 * r() + (r() < 0.08 ? 0.5 : 0)) {
      const q = r();
      if (d > 5.5 && (Math.abs(x / d - 0.02) < 0.075 || Math.abs(x / d - 0.56) < 0.08)) continue;
      person(x, d + (r() - 0.5) * 0.24, {
        arms:
          q < 0.13
            ? ['phone', 'down']
            : q < 0.19
              ? ['wide', 'wide']
              : q < 0.26
                ? ['down', 'up']
                : q < 0.31
                  ? ['up', 'up']
                  : q < 0.34
                    ? ['point', 'down']
                    : ['down', 'down'],
        kid: q > 0.965 ? pick(['bear', 'pom']) : 0,
        look: r() < 0.07 ? 1.2 : (r() - 0.5) * 0.7,
      });
    }
  return { out, plain };
}
