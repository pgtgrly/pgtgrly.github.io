/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Forty people, the way one confident hand would have painted them for a living: small heads, long legs, huge smiles.
// A body stands still for ever; a head can turn. Everyone faces +z and stands on y = 0.
import * as T from '../kit/three.min.js';
import { TAU, rng } from '../kit/shape.js';
import { at, ball, geo, pipe, turn, can, V, mesh } from '../kit/geo.js';
import { whole } from '../kit/detail.js';
import { INK, gouache } from '../paint.js';
import { dab } from './build.js';

const SKIN = ['#f7cba6', '#eeb58a', '#c98d62', '#94593f', '#f9d6b8'],
  HAIR = ['#4a2f45', '#7d4c48', '#e9b562', '#c5603f', '#2a2b4c', '#f3e6cc'];

const limb = (pts, r, ink, soft = 0.7) => dab(pipe(pts, r, 8, 12), ink, soft);
const taper =
  (a, b, m = (a + b) / 2) =>
  (t) =>
    t < 0.5 ? a + (m - a) * t * 2 : m + (b - m) * (t - 0.5) * 2;
// something round the body: heights, widths, depths
const shell = (rows, ink, soft = 0.6) => {
  const P = [],
    I = [],
    n = 16;
  rows.forEach(([y, w, d, z = 0, x = 0], j) => {
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU;
      P.push(x + Math.sin(a) * w, y, z + Math.cos(a) * d);
      if (i < n && j < rows.length - 1) {
        const o = j * (n + 1) + i;
        I.push(o, o + 1, o + n + 1, o + 1, o + n + 2, o + n + 1);
      }
    }
  });
  return dab(geo(P, null, I), ink, soft);
};

// kind: 'man', 'woman', 'boy', 'girl'. arms: for each hand where the elbow and the hand are, counted from its shoulder
export function body({
  kind = 'man',
  skin = 0,
  top = INK.coral,
  low = INK.navy,
  shoe = INK.plum,
  arms,
  step = 0.12,
  lean = 0,
  seat = false,
  held = null,
} = {}) {
  const small = kind === 'boy' || kind === 'girl',
    s = small ? 0.62 : kind === 'man' ? 1.04 : 0.97,
    dress = kind === 'woman' || kind === 'girl',
    c = SKIN[skin],
    hip = seat ? 0.52 : 1.02,
    out = [],
    chest = hip + 0.46,
    w = kind === 'man' ? 0.2 : 0.155;
  for (const k of [-1, 1]) {
    const x = k * 0.085,
      foot = seat ? [k * 0.11, 0.05, 0.5] : [k * (0.08 + step * 0.35), 0.05, k * step],
      knee = seat ? [k * 0.11, 0.52, 0.46] : [k * (0.085 + step * 0.16), 0.55, k * step * 0.35 + 0.03],
      bare = dress || small;
    out.push(
      limb(
        [[x, hip, 0], knee, foot],
        bare ? taper(0.085, 0.038, 0.055) : taper(0.112, 0.072, 0.085),
        bare ? c : low,
      ),
    );
    if (small && !dress)
      out.push(
        limb(
          [
            [x, hip, 0],
            [(x + knee[0]) / 2, (hip + knee[1]) / 2, (knee[2] || 0) / 2],
          ],
          taper(0.115, 0.12),
          low,
        ),
      );
    out.push(
      dab(at(ball(0.07, 10, 7), foot[0], 0.05, foot[2] + 0.05, 0, 0, 0, [0.85, 0.75, 1.9]), shoe, 0.6, 0.6),
    );
  }
  if (dress)
    out.push(
      shell(
        seat
          ? [
              [hip - 0.1, 0.3, 0.34, 0.24],
              [hip + 0.06, 0.3, 0.38, 0.2],
              [hip + 0.18, 0.115, 0.1],
            ]
          : [
              [0.5, 0.4, 0.37],
              [0.52, 0.41, 0.38],
              [0.8, 0.27, 0.24],
              [hip + 0.12, 0.13, 0.105],
            ],
        top,
        0.5,
      ),
      shell(
        [
          [hip + 0.08, 0.125, 0.1],
          [hip + 0.17, 0.122, 0.1],
        ],
        low,
        0.4,
      ),
    );
  else
    out.push(
      shell(
        [
          [hip - 0.06, 0.135, 0.11],
          [hip + 0.06, 0.15, 0.118],
        ],
        low,
        0.5,
      ),
    );
  out.push(
    shell(
      dress
        ? [
            [hip + 0.14, 0.12, 0.1],
            [hip + 0.3, 0.155, 0.135, 0.02],
            [chest + 0.02, 0.17, 0.115, 0.01],
            [chest + 0.1, 0.1, 0.08],
            [chest + 0.13, 0.05, 0.05],
          ]
        : [
            [hip + 0.02, 0.152, 0.12],
            [hip + 0.2, 0.165, 0.125],
            [chest - 0.02, 0.215, 0.13],
            [chest + 0.08, 0.175, 0.1],
            [chest + 0.14, 0.055, 0.055],
          ],
      top,
      0.6,
    ),
    limb(
      [
        [0, chest + 0.08, 0],
        [0, chest + 0.24, 0.01],
      ],
      0.047,
      c,
    ),
  );
  const pose = arms ?? [
    [
      [-0.06, -0.27, -0.05],
      [-0.03, -0.5, 0.06],
    ],
    [
      [0.06, -0.27, -0.05],
      [0.03, -0.5, 0.06],
    ],
  ];
  pose.forEach(([e, h], i) => {
    const k = i ? 1 : -1,
      a = [k * w, chest + 0.04, 0],
      p = (q) => [a[0] + q[0], a[1] + q[1], a[2] + q[2]],
      mid = [(a[0] + p(e)[0]) / 2, (a[1] + p(e)[1]) / 2, (a[2] + p(e)[2]) / 2];
    out.push(
      limb([a, p(e), p(h)], taper(0.058, 0.032, 0.043), c),
      limb([a, mid], taper(0.075, 0.07), top),
      dab(at(ball(0.05, 9, 7), ...p(h), 0, 0, 0, [0.9, 1.25, 0.7]), c, 0.7),
    );
    if (held && held.hand === i) out.push(...held.what.map((g) => at(g, ...p(h))));
  });
  const g = whole(out);
  if (lean) g.rotateX(lean);
  g.scale(s, s, s);
  g.userData.neck = V(0, chest + 0.23, 0.01)
    .applyAxisAngle(V(1, 0, 0), lean)
    .multiplyScalar(s);
  g.userData.size = s * (small ? 1.42 : 1);
  return g;
}

export function head({ kind = 'man', skin = 0, hair = 0, style = 0, hat = null, smile = 1 } = {}) {
  const c = SKIN[skin],
    h = HAIR[hair],
    out = [
      dab(at(ball(0.098, 18, 14), 0, 0.12, 0, 0, 0, 0, [0.88, 1.16, 0.98]), c, 0.8),
      dab(at(ball(0.06, 12, 9), 0, 0.06, 0.02, 0, 0, 0, [1, 0.8, 1]), c, 0.8),
    ],
    on = (x, y, k = 1.02) => [
      x,
      y,
      0.096 * k * Math.sqrt(Math.max(0, 1 - (x / 0.0862) ** 2 - ((y - 0.12) / 0.1137) ** 2)),
    ];
  // hair is a cap that is open at the face
  const cap = ball(0.106, 18, 14),
    P = cap.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const [x, y, z] = [P.getX(i), P.getY(i), P.getZ(i)],
      open = z > 0.02 && y < 0.045 + 0.02 * Math.sin(x * 30 + style),
      down = kind === 'woman' || kind === 'girl' ? -0.09 : -0.035;
    if (open || (y < down && z > -0.02)) P.setXYZ(i, x * 0.72, y * 0.72, z * 0.72);
  }
  out.push(dab(at(cap, 0, 0.128, -0.006, 0, 0, 0, [0.93, 1.16, 1.02]), h, 0.75, 0.5));
  if (kind === 'woman' || kind === 'girl') {
    if (style % 3 === 0)
      out.push(
        dab(at(ball(0.06, 12, 9), 0, 0.2, -0.09), h, 0.8),
        dab(
          at(
            pipe(
              [
                [0, 0.19, -0.12],
                [0, 0.13, -0.17],
                [0, 0.03, -0.14],
              ],
              taper(0.045, 0.01),
              8,
              10,
            ),
            0,
            0,
            0,
          ),
          h,
          0.8,
        ),
      );
    else
      for (const s of [-1, 1])
        out.push(dab(at(ball(0.05, 10, 8), s * 0.082, 0.07, -0.02, 0, 0, 0, [0.8, 1.5, 1.2]), h, 0.8));
    out.push(
      dab(at(ball(0.012, 6, 5), 0.083, 0.095, 0.03), INK.butter, 1, 1),
      dab(at(ball(0.012, 6, 5), -0.083, 0.095, 0.03), INK.butter, 1, 1),
    );
  } else out.push(dab(at(ball(0.05, 10, 8), 0.015, 0.236, 0.045, 0.3, 0, 0.2, [1.5, 0.5, 1]), h, 0.75));
  for (const s of [-1, 1]) {
    out.push(dab(at(ball(0.0105, 8, 6), ...on(s * 0.034, 0.142), 0, 0, 0, [0.9, 1.5, 0.5]), INK.navy));
    out.push(
      dab(
        at(
          pipe(
            [on(s * 0.02, 0.172, 1.03), on(s * 0.036, 0.179, 1.03), on(s * 0.052, 0.17, 1.03)],
            0.0042,
            5,
            6,
          ),
          0,
          0,
          0,
        ),
        h,
      ),
    );
    out.push(dab(at(ball(0.02, 9, 7), ...on(s * 0.05, 0.1, 0.96), 0, 0, 0, [1, 0.8, 0.3]), INK.rose, 0.6));
    out.push(dab(at(ball(0.02, 8, 6), s * 0.088, 0.12, 0, 0, 0, 0, [0.5, 1, 0.8]), c, 0.8));
  }
  out.push(dab(at(ball(0.016, 9, 7), 0, 0.117, 0.1, 0, 0, 0, [0.8, 0.9, 1]), c, 0.8));
  // the smile: all teeth, and a red line under it
  const T1 = [],
    I = [],
    n = 12,
    w = 0.046 * smile;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * 2 - 1,
      up = 0.082 + t * t * 0.014,
      lo = 0.082 + t * t * 0.014 - 0.024 * (1 - t * t) * smile;
    T1.push(...on(t * w, up, 1.05), ...on(t * w, lo, 1.06));
    if (i < n) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  out.push(
    dab(geo(T1, null, I), '#fffaf0', 0),
    dab(
      pipe(
        Array.from({ length: 9 }, (_, i) =>
          on(
            (i / 4 - 1) * w,
            0.082 + (i / 4 - 1) ** 2 * 0.014 - 0.026 * (1 - (i / 4 - 1) ** 2) * smile,
            1.06,
          ),
        ),
        0.0045,
        5,
        12,
      ),
      INK.brick,
      0.3,
    ),
  );
  if (hat === 'straw')
    out.push(
      dab(can(0.19, 0.19, 0.014, 22).translate(0, 0.205, -0.01), INK.butter, 0.3),
      dab(can(0.098, 0.102, 0.08, 18).translate(0, 0.245, -0.01), INK.butter, 0.4),
      dab(can(0.104, 0.105, 0.032, 18).translate(0, 0.224, -0.01), INK.coral, 0.3),
    );
  if (hat === 'felt')
    out.push(
      dab(at(can(0.165, 0.165, 0.016, 22), 0, 0.2, 0, 0.06), INK.slate, 0.4),
      dab(
        turn(
          [
            [0.001, 0.29],
            [0.05, 0.3],
            [0.092, 0.275],
            [0.104, 0.2],
          ],
          18,
        ),
        INK.slate,
        0.5,
      ),
      dab(can(0.106, 0.107, 0.026, 18).translate(0, 0.216, 0), INK.navy, 0.3),
    );
  if (hat === 'sun')
    out.push(
      dab(
        turn(
          [
            [0.001, 0.285],
            [0.07, 0.275],
            [0.105, 0.215],
            [0.13, 0.2],
            [0.235, 0.165],
            [0.24, 0.158],
            [0.12, 0.185],
          ],
          26,
        ),
        INK.cream,
        0.6,
      ),
      dab(can(0.112, 0.118, 0.028, 20).translate(0, 0.214, 0), INK.teal, 0.3),
    );
  if (hat === 'cap')
    out.push(
      dab(
        turn(
          [
            [0.001, 0.262],
            [0.06, 0.255],
            [0.1, 0.21],
            [0.108, 0.17],
          ],
          18,
        ),
        INK.coral,
        0.6,
      ),
      dab(at(can(0.075, 0.075, 0.012, 16), 0, 0.182, 0.1, 0.15, 0, 0, [1, 1, 1.1]), INK.coral, 0.4),
    );
  return whole(out);
}

const paintbox = gouache();
// one person: a mesh that never moves and a head that may. look(x, y, z) turns the head to a point, as far as a neck goes
const drawn = new Map(); // somebody who is on every card is only painted once
export function person(spec, x = 0, y = 0, z = 0, turnTo = 0) {
  const key = JSON.stringify(spec);
  if (!drawn.has(key)) drawn.set(key, [body(spec), head(spec)]);
  const [b, face] = drawn.get(key),
    group = new T.Group(),
    h = mesh(face, paintbox);
  h.position.copy(b.userData.neck);
  h.scale.setScalar(b.userData.size);
  group.add(mesh(b, paintbox), h);
  group.position.set(x, y, z);
  group.rotation.y = turnTo;
  const v = V();
  group.userData = {
    head: h,
    look(px, py, pz, far = 1.25) {
      group.updateMatrixWorld();
      group.worldToLocal(v.set(px, py, pz)).sub(h.position);
      h.rotation.set(0, Math.max(-far, Math.min(far, Math.atan2(v.x, v.z))), 0, 'YXZ');
      h.rotation.x = -Math.max(-0.5, Math.min(0.5, Math.atan2(v.y - 0.12, Math.hypot(v.x, v.z))));
    },
  };
  return group;
}

// somebody new each time: clothes, hair and hat out of the same drawer
export function anyone(seed) {
  const r = rng(seed * 131 + 7),
    pick = (l) => l[(r() * l.length) | 0],
    kind = pick(['man', 'woman', 'man', 'woman', 'boy', 'girl']),
    lady = kind === 'woman' || kind === 'girl';
  return {
    kind,
    skin: (r() * 5) | 0,
    hair: (r() * 6) | 0,
    style: (r() * 9) | 0,
    top: pick([INK.coral, INK.butter, INK.mint, INK.cream, INK.teal, INK.rose, INK.orange]),
    low: pick(lady ? [INK.cream, INK.navy, INK.coral] : [INK.navy, INK.sand, INK.slate, INK.cream]),
    hat: r() < 0.36 ? (lady ? 'sun' : pick(['straw', 'felt'])) : null,
    step: r() * 0.16,
  };
}
