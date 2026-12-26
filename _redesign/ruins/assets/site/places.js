/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The places you walk through, between the gate and the star.
import * as T from './kit/three.min.js';
import { mix, rng, noise, fbm, TAU } from './kit/shape.js';
import { V, at, can, pipe, turn, geo } from './kit/geo.js';
import { box, chip, faces } from './lean.js';
import {
  rect,
  ngon,
  cut,
  mould,
  cornice,
  arch,
  wall,
  plate,
  pane,
  ringOf,
  tracery,
  column,
  onion,
  gored,
  spire,
  ragged,
  rubble,
  stairs,
} from './shapes.js';
import { win } from './city.js';

const PI = Math.PI;
// an open iron arch, two rings with small rings between them, for a glass roof. Round, in x and y, standing on y = 0
export const ironArch = (r, { t = 0.12, gap = 0.9, n = 22, half = 1, plain = false } = {}) => {
  const L = [],
    ringA = (R, k) => new T.TorusGeometry(R, k, plain ? 3 : 4, plain ? 16 : 32, PI * half);
  L.push(ringA(r, t), ringA(r - gap, t * 0.8));
  for (let i = 0; i < n * half; i++) {
    const a = ((i + 0.5) / n) * PI;
    L.push(
      at(
        new T.TorusGeometry(gap * 0.33, t * 0.4, ...(plain ? [2, 4] : [3, 9])),
        Math.cos(a) * (r - gap / 2),
        Math.sin(a) * (r - gap / 2),
        0,
      ),
    );
  }
  return L;
};
// loose panes in a curved roof. miss(i, j) says which have gone
export function panes(r, len, ni, nj, y, miss, seed = 1) {
  const P = [],
    q = rng(seed * 17),
    p = (i, j) => {
      const a = (i / ni) * PI;
      return [Math.cos(a) * r, y + Math.sin(a) * r, (-j / nj) * len];
    };
  for (let i = 0; i < ni; i++)
    for (let j = 0; j < nj; j++) {
      const m = miss((i + 0.5) / ni, (j + 0.5) / nj);
      if (m > q() + 0.25) continue;
      const a = p(i, j),
        b = p(i + 1, j),
        c = p(i + 1, j + 1),
        d = p(i, j + 1);
      if (m > q()) {
        q() < 0.5 ? P.push(...a, ...b, ...d) : P.push(...b, ...c, ...d);
        continue;
      }
      P.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
  return geo(
    P,
    null,
    null,
    P.filter((_, i) => i % 3 < 2).map(() => 0),
  );
}

/* the road over the water, with the brass line let into it, all the way to the star */
export function road(bag, r) {
  for (let z = 187, i = 0; z > 15; z -= 2.6, i++) {
    const gone = noise(z * 0.13, 3, 1) > 0.38 && z < 170 && z > 70,
      t = (r() - 0.5) * 0.02;
    for (const s of [-1, 1]) {
      if (gone && r() < 0.55) continue;
      bag.put(
        'flagsT',
        at(
          chip(2.62, 0.7, 2.55, 0.06, true),
          s * 1.62,
          0.02 + (r() - 0.5) * 0.05,
          z - 1.3,
          t,
          0,
          (r() - 0.5) * 0.025,
        ),
      );
    }
    if (i % 2 === 0)
      for (const s of [-1, 1])
        if (r() > 0.22)
          bag.put(
            'pale',
            at(
              chip(0.5, 0.52, 5.0, 0.06, true),
              s * 3.15,
              0.32,
              z - 2.6,
              0,
              (r() - 0.5) * 0.03,
              (r() - 0.5) * 0.03,
            ),
          );
  }
  bag.put('line', at(faces(0.34, 0.2, 172, 'rltf'), 0, 0.36, 101));
  for (const s of [-1, 1]) bag.put('pale', at(faces(0.09, 0.22, 172, 'rltf'), s * 0.25, 0.355, 101));
  for (let z = 170; z > 24; z -= 24) {
    const rings = (a, b) =>
      [new T.TorusGeometry(1.5, 0.1, 4, a), new T.TorusGeometry(0.72, 0.08, 4, b)].map((g) =>
        at(g, 0, 0.37, z, PI / 2),
      );
    bag.pair('line', rings(40, 28), rings(14, 10));
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + 0.39;
      bag.put(
        'line',
        at(faces(0.74, 0.12, 0.09, 'tfk'), Math.cos(a) * 1.1, 0.36, z + Math.sin(a) * 1.1, 0, -a),
      );
    }
  }
  for (let z = 180; z > 20; z -= 12)
    for (const s of [-1, 1]) {
      if (r() < 0.16) {
        bag
          .in(s * 4.4, 0.2, z, r() * 3, 1, 0, PI / 2 - 0.1)
          .put('pale', at(can(0.2, 0.26, 3, 10, false), 0, 0, 0));
        continue;
      }
      const q = bag.in(s * 3.15, 0.5, z);
      q.put(
        'pale',
        mould(rect(0.62, 0.62), [
          [0.06, 0],
          [0.06, 0.4],
          [0, 0.5],
          [0, 1.5],
          [0.12, 1.62],
          [0.12, 1.8],
        ]),
      );
      q.in(0, 1.8, 0, 0, 0.3).pair('verd', gored(1, 1.5, 6, 0.1, 0.8, 5), gored(1, 1.5, 3, 0, 0.8, 3));
    }
}
// lanterns on wires over the street. They come back on when the star does
export function wires(bag, r, rows, half = 17) {
  const out = [];
  for (const [z, y] of rows) {
    const z2 = z + (r() - 0.5) * 6,
      sag = 2.6 + r(),
      pts = Array.from({ length: 13 }, (_, i) => {
        const t = i / 12;
        return V(mix(-half, half, t), y - sag * 4 * t * (1 - t), mix(z, z2, t));
      });
    bag.put('iron', pipe(pts, 0.035, 3, 24));
    for (const t of [0.22, 0.5, 0.78]) {
      if (r() < 0.12) continue;
      const p = V(mix(-half, half, t), y - sag * 4 * t * (1 - t), mix(z, z2, t)),
        q = bag.in(p.x, p.y - 1.15, p.z, r() * 3, 0.9);
      q.put('iron', at(box(0.03, 0.5, 0.03), 0, 1.0, 0));
      q.put(
        'verd',
        turn(
          [
            [0, 0.8],
            [0.12, 0.74],
            [0.34, 0.5],
            [0.3, 0.46],
          ],
          8,
        ),
        turn(
          [
            [0.24, -0.42],
            [0.16, -0.52],
            [0.05, -0.62],
            [0, -0.74],
          ],
          8,
        ),
      );
      for (let k = 0; k < 8; k++)
        q.near.put(
          'verd',
          at(
            faces(0.03, 0.92, 0.03, 'rlfk'),
            Math.cos((k / 8) * TAU) * 0.28,
            0.02,
            Math.sin((k / 8) * TAU) * 0.28,
          ),
        );
      q.put(
        'lamp',
        turn(
          [
            [0, -0.4],
            [0.23, -0.4],
            [0.27, 0],
            [0.23, 0.42],
            [0, 0.44],
          ],
          8,
        ),
      );
      out.push([p.x, p.y - 1.1, p.z]);
    }
  }
  return out;
}

/* a broken bridge high over the street: Roman arches with cusps in them, and a steel truss where they ran out of stone */
export function bridge(b, r) {
  const y = 17.5;
  for (const s of [-1, 1]) {
    const q = b.in(s * 11.2, 0, 0);
    q.put(
      'sand',
      wall(
        13.6,
        6.4,
        3.2,
        [-1, 1].map((k) => ({ x: k * 3.1, y: 0, p: arch('foil', 4.3, 4.9, { foils: 7 }) })),
      ).translate(0, y - 4.4, 1.6),
    );
    for (const k of [-1, 1])
      q.near.put('pale', ringOf(arch('foil', 4.3, 4.9), 0.3, 0.2).translate(k * 3.1, y - 4.4, 1.6));
    q.put('pale', at(box(13.9, 0.4, 3.9, 0.05, 1), 0, y + 2.1, 0));
    for (let i = 0; i < 13; i++)
      if (r() > 0.25)
        for (const z of [-1.7, 1.7])
          q.put('pale', at(faces(0.5, 1.1, 0.3, 'rltfk'), (i - 6) * 1.02, y + 2.9, z));
    q.in(-s * 6.6, y - 4.4, 0).put('sand', ragged(1.6, 3, 6.6, 7 + s, { bw: 0.8 }));
    q.put('sand', at(box(2.4, 13.6, 3.4), s * 0, 6.6, 0));
  }
  for (const z of [-1.4, 1.4]) {
    b.put(
      'iron',
      at(box(9, 0.3, 0.3), -1, y + 1.6, z, 0, 0, -0.05),
      at(box(6.4, 0.3, 0.3), -2.2, y - 0.6, z, 0, 0, -0.09),
    );
    for (let i = 0; i < 6; i++)
      b.put('iron', at(box(0.16, 2.6, 0.16), -4.6 + i * 1.25, y + 0.5, z, 0, 0, i % 2 ? 0.55 : -0.55));
  }
}

/* the stair: a Mayan pyramid's, going up under a glass and iron roof held on Gothic piers */
export function hall(b, r) {
  const n = 25,
    sh = 0.42,
    sd = 0.6,
    Z0 = -5;
  b.in(0, 0, Z0).put('pale', stairs(10.4, n, sh, sd));
  for (let i = 0; i < n; i += 1)
    for (let k = -2; k <= 2; k++)
      if (r() > 0.12)
        b.near.put(
          'carve',
          at(faces(1.75, sh * 0.74, 0.1, 'rltbf'), k * 1.95, sh * (i + 0.5), Z0 - i * sd + 0.035),
        );
  for (const s of [-1, 1])
    for (let i = 0; i < 9; i++) {
      const h = (i + 1) * 3 * sh * 0.93 + 0.8,
        z = Z0 + 1 - i * sd * 2.78;
      b.put('sand', at(faces(2.2, h, sd * 2.9, 'rlfk'), s * 6.4, h / 2, z));
      b.near.put('carve', at(faces(1.7, 1.0, 0.16, 'rltbf'), s * 6.4, h - 0.62, z + sd * 1.45));
      b.put('pale', at(box(2.5, 0.24, sd * 3.1, 0.04, 1), s * 6.4, h, z));
    }
  const top = n * sh,
    Zt = Z0 - n * sd;
  b.put('sand', at(box(19, top, 14), 0, top / 2, Zt - 7));
  b.in(0, top, Zt - 3.5).put(
    'sand',
    wall(15, 12.4, 1.6, [
      { p: arch('step', 5, 8.4) },
      { x: -5.3, p: arch('horse', 2.4, 5) },
      { x: 5.3, p: arch('horse', 2.4, 5) },
    ]),
  );
  b.in(0, top, Zt - 3.4).put(
    'zell',
    plate(
      [
        [-3.5, 0],
        [-3.5, 9.6],
        [3.5, 9.6],
        [3.5, 0],
      ].reverse(),
      0.2,
      [[...arch('step', 5, 8.4)].map((p, i, a) => (i === 0 || i === a.length - 1 ? [p[0], 0.01] : p))],
    ),
  );
  for (const s of [-1, 1]) {
    for (const [x, kind, r] of [
      [3.2, 'lotus', 0.62],
      [7.2, 'twist', 0.55],
    ])
      b.in(s * x, top, Zt - 2.2).pair('pale', column(kind, 9.6, r), column(kind, 9.6, r, 0));
  }
  b.put('pale', mould(rect(16, 3), cornice(1.1, 0.8)).translate(0, top + 12.3, Zt - 4));
  for (let i = 0; i < 11; i++)
    b.put(
      'pale',
      at(box(0.8, 1.1, 0.7), (i - 5) * 1.4, top + 13.9, Zt - 3.4),
      at(box(0.36, 0.8, 0.6), (i - 5) * 1.4, top + 14.7, Zt - 3.4),
    );
  /* piers and side walls */
  const R = 9.6,
    Y = 12.6,
    len = 30.8,
    bays = 7,
    g = len / bays;
  for (const s of [-1, 1]) {
    for (let i = 0; i <= bays; i++) {
      const q = b.in(s * R, 0, -i * g);
      q.put(
        'brick',
        mould(cut(1.9, 1.9, 0.4), [
          [0.3, 0],
          [0.3, 1.2],
          [0, 1.6],
          [0, Y - 1.4],
          [0.35, Y - 0.8],
          [0.35, Y - 0.2],
          [0, Y],
        ]),
      );
      for (const [x, z] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        q.put('pale', at(can(0.2, 0.2, Y - 1.6, 7, true), x, Y / 2, z));
      q.in(0, Y, 0).pair('pale', spire(0.6, 3.4, 4), spire(0.6, 3.4, 4, 1));
    }
    for (let i = 0; i < bays; i++) {
      const q = b.in(s * R, 0, -(i + 0.5) * g, (s * -PI) / 2);
      q.put(
        'brick',
        wall(g - 1.6, Y, 0.7, [{ y: 1.6, p: arch('point', g - 2.3, Y - 3.0, { n: 14 }) }]).translate(
          0,
          0,
          0.35,
        ),
      );
      const bars = (plain) => tracery(g - 2.3, Y - 3.0, { t: 0.15, back: true, plain });
      if (r() > 0.25) q.in(0, 1.6, 0.1).pair('pale', bars(false), bars(true));
      q.put('zell', at(faces(g - 2, 1.2, 0.1, 'tf'), 0, 0.8, 0.42));
    }
  }
  /* the roof */
  for (let i = 0; i <= bays * 2; i++)
    if (i < 9 || r() > 0.3) {
      const o = { gap: i % 2 ? 0.5 : 0.95, n: i % 2 ? 12 : 20, t: i % 2 ? 0.07 : 0.12 };
      b.in(0, Y, (-i * g) / 2).pair('iron', ironArch(R, o), ironArch(R, { ...o, plain: true }));
    }
  for (let k = 1; k < 12; k++) {
    const a = (k / 12) * PI;
    b.put(
      'iron',
      at(
        box(0.12, 0.12, len * (k % 4 === 1 ? 0.7 : 1)),
        Math.cos(a) * R,
        Y + Math.sin(a) * R,
        -len * (k % 4 === 1 ? 0.35 : 0.5),
      ),
    );
  }
  b.put(
    'glass',
    panes(R - 0.05, len, 24, 28, Y, (u, v) => 0.3 + fbm(u * 6, v * 7, 2, 3) * 1.5, 3),
  );
  /* the fan at the street end */
  {
    const q = b.in(0, Y, 0.15);
    q.put(
      'iron',
      new T.TorusGeometry(R, 0.24, 6, 44, PI),
      new T.TorusGeometry(R * 0.66, 0.1, 4, 32, PI),
      new T.TorusGeometry(R * 0.3, 0.1, 4, 18, PI),
    );
    for (let i = 0; i <= 14; i++) {
      const a = (i / 14) * PI;
      if (i === 9 || i === 10) continue;
      q.put('iron', at(box(R * 0.7, 0.12, 0.12), Math.cos(a) * R * 0.65, Math.sin(a) * R * 0.65, 0, 0, 0, a));
    }
    for (let i = 0; i < 14; i++) {
      const a = ((i + 0.5) / 14) * PI;
      q.put(
        'iron',
        at(new T.TorusGeometry(R * 0.062, 0.06, 4, 12), Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9, 0),
      );
    }
    const P = [];
    for (let i = 0; i < 14; i++)
      for (const [a0, a1] of [
        [0.3, 0.66],
        [0.66, 1],
      ]) {
        if (r() < 0.42 || i === 9 || i === 10) continue;
        const A = (i / 14) * PI,
          B = ((i + 1) / 14) * PI,
          p = (a, k) => [Math.cos(a) * R * k, Math.sin(a) * R * k, 0];
        P.push(...p(A, a0), ...p(A, a1), ...p(B, a1), ...p(A, a0), ...p(B, a1), ...p(B, a0));
      }
    q.put('glass', geo(P, null, null, new Array((P.length / 3) * 2).fill(0)));
    q.put('iron', at(box(R * 2 + 1, 0.5, 0.5), 0, 0, 0));
    for (let i = 0; i < 26; i++)
      q.near.put('iron', at(new T.TorusGeometry(0.3, 0.05, 3, 10), (i - 12.5) * 0.74, -0.55, 0));
  }
  for (const s of [-1, 1]) {
    const q = b.in(s * (R + 1.6), 0, 1.2);
    q.put(
      'sand',
      mould(ngon(8, 2, PI / 8), [
        [0.5, 0],
        [0.5, 2],
        [0, 2.8],
        [0, 13],
        [0.4, 13.4],
        [0.4, 14.2],
        [0, 14.6],
        [0, 19],
        [0.5, 19.4],
        [0.5, 20.2],
        [0, 20.4],
      ]),
    );
    for (let i = 0; i < 8; i++)
      win(q.in(0, 0, 0, (i * PI) / 4).in(0, 0, 1.86), 'horse', 0, 15, 0.8, 3, 1, 'pale', 'sand', r);
    q.in(0, 20.4, 0).pair('verd', onion(2.1, 4.8, 20), onion(2.1, 4.8, 8, 7));
    q.in(0, 25, 0).put(
      'gold',
      turn(
        [
          [0, 0],
          [0.4, 0.1],
          [0.14, 0.6],
          [0.4, 1.1],
          [0.1, 1.6],
          [0.05, 3.4],
          [0, 3.5],
        ],
        8,
      ),
    );
  }
  return { top, Zt, sh, sd, Z0 };
}

/* the library: a court with ribs from the north, columns from the Nile and tile from the south, and a tree nobody planted. Middle at 0,0 */
export function court(b, r) {
  const S = 13,
    H = 7.4,
    n = 5,
    g = (S * 2) / n;
  for (let k = 0; k < 4; k++) {
    const f = b.in(0, 0, 0, (k * PI) / 2);
    const open = k === 3;
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * g;
      if (open && i > 0 && i < 4) continue;
      f.in(x, 0, -S).put(
        'sand',
        wall(g, 5.4, 0.9, [{ y: 0, p: arch('point', g * 0.74, 4.2, { n: 16 }) }]).translate(0, H - 0.4, 0.45),
      );
      const bars = (plain) => tracery(g * 0.74, 4.2, { t: 0.12, d: 0.25, back: true, plain }).slice(2);
      f.in(x, H - 0.4, -S + 0.47).near.put(
        'pale',
        ringOf(arch('point', g * 0.74, 4.2, { n: 16 }), 0.22, 0.16),
      );
      f.in(x, H - 0.3, -S + 0.1).pair('pale', bars(false), bars(true));
    }
    if (!open) {
      f.put('pale', at(box(S * 2 + 1.6, 0.7, 1.8, 0.06, 1), 0, H + 5.3, -S));
      f.put('carve', at(box(S * 2, 1.3, 0.2), 0, H + 4.2 + 0.1, -S + 0.55));
      for (let i = 0; i < 21; i++)
        if (r() > 0.22) f.put('pale', at(faces(0.34, 1.1, 0.34, 'rltfk'), (i - 10) * 1.24, H + 6.2, -S));
    }
    for (let i = 0; i <= n; i++) {
      const x = (i - n / 2) * g;
      if (open && i > 1 && i < 4) continue;
      if (i === n) continue;
      const kind = i % 2 ? 'lotus' : 'doric';
      f.in(x, 0, -S).pair('pale', column(kind, H, 0.62, 0.8), column(kind, H, 0.62, 0));
      if (!open)
        f.in(x, 0, -S).near.put(
          'pale',
          pipe(
            [V(0, H, 0.1), V(0, H + 2.4, -0.9), V(g * 0.28, H + 4.2, -2.6), V(g / 2, H + 4.8, -3.2)],
            0.14,
            4,
            8,
          ),
          pipe(
            [V(0, H, 0.1), V(0, H + 2.4, -0.9), V(-g * 0.28, H + 4.2, -2.6), V(-g / 2, H + 4.8, -3.2)],
            0.14,
            4,
            8,
          ),
        );
    }
    if (open) continue;
    const back = f.in(0, 0, -S - 5.4);
    back.put('sand', at(box(S * 2 + 11, 13.6, 0.8), 0, 6.6, -0.4));
    back.put('zell', at(faces(S * 2 + 9, 1.9, 0.12, 'tf'), 0, 1.6, 0.06));
    back.put('pale', at(faces(S * 2 + 9, 0.25, 0.3, 'tbf'), 0, 2.6, 0.1));
    f.put('wood', at(box(S * 2 + 11, 0.3, 6), 0, 12.9, -S - 2.8));
    f.put('conc', at(box(S * 2 + 11, 0.5, 5.6), 0, 0.02, -S - 2.8));
    /* shelves: cusped niches full of stone books */
    for (let i = 0; i < n + 1; i++) {
      const x = (i - n / 2) * g * 0.98;
      const p = arch('foil', 3.6, 7.4, { foils: 5, round: 5 });
      back
        .in(x, 2.9, 0.1)
        .pair('pale', ringOf(p, 0.3, 0.5), ringOf(arch('foil', 3.6, 7.4, { foils: 5, round: 2 }), 0.3, 0.5));
      back.in(x, 2.9, 0.04).put('dark', pane(p));
      for (let j = 0; j < 5; j++) {
        const y = 2.95 + j * 1.22;
        back.put('wood', at(faces(3.5, 0.12, 0.5, 'tbf'), x, y, 0.28));
        let u = -1.6;
        while (u < 1.5) {
          const t = 0.1 + r() * 0.16,
            h = 0.55 + r() * 0.42;
          if (r() > 0.24)
            back.near.put(
              ['carve', 'mud', 'gold', 'zell', 'pale', 'wood', 'mud'][Math.floor(r() * 7)],
              at(faces(t, h, 0.36, 'rltf'), x + u, y + 0.06 + h / 2, 0.3, 0, 0, r() < 0.12 ? 0.25 : 0),
            );
          u += t + 0.02;
        }
      }
    }
  }
  /* what is left of the dome */
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    if (i > 7 && i < 11) continue;
    const pts = [],
      m = i % 3 === 0 ? 8 : 5;
    for (let k = 0; k <= m; k++) {
      const t = ((k / 8) * PI) / 2;
      pts.push(
        V(
          Math.cos(a) * Math.cos(t) * S * 1.02,
          H + 5.6 + Math.sin(t) * 10,
          Math.sin(a) * Math.cos(t) * S * 1.02,
        ),
      );
    }
    b.put('iron', pipe(pts, 0.16, 5, 16));
  }
  b.put('iron', at(new T.TorusGeometry(S * 0.72, 0.1, 4, 40, 4.2), 0, H + 5.6 + 7, 0, PI / 2, 0, -2.4));
  /* floor and pool */
  for (let x = -4; x <= 4; x++)
    for (let z = -4; z <= 4; z++) {
      const d = Math.max(Math.abs(x), Math.abs(z));
      if (d < 3 && r() < 0.82) continue;
      b.put(
        (x + z) % 2 ? 'flagsT' : 'pale',
        at(
          chip(2.86, 0.6, 2.86, 0.05, true),
          x * 2.9,
          -0.12 + (r() - 0.5) * 0.08,
          z * 2.9,
          (r() - 0.5) * 0.02,
          0,
          (r() - 0.5) * 0.02,
        ),
      );
    }
  b.put(
    'carve',
    mould(
      ngon(12, 3.6),
      [
        [0.3, -0.5],
        [0.3, 0.5],
        [0, 0.7],
        [0, 1.2],
        [0.2, 1.25],
        [0.2, 1.5],
      ],
      {},
    ),
  );
}

/* the foundry: a wall of earth with beams left in it, a saw-tooth roof, and a crane that still holds a word */
export function works(b, r) {
  const W = 24,
    D = 22,
    H = 9;
  b.put('conc', at(box(W + 2, 0.6, D + 4), 0, 0.1, -D / 2));
  b.in(0, 0, -D).put(
    'brick',
    wall(
      W,
      H + 1,
      0.9,
      Array.from({ length: 5 }, (_, i) => ({
        x: (i - 2) * 4.6,
        y: 1.8,
        p: arch('point', 3.2, 6.6, { n: 14 }),
      })),
    ),
  );
  for (let i = 0; i < 5; i++) {
    const q = b.in((i - 2) * 4.6, 1.8, -D - 0.2);
    const bars = (plain) => tracery(3.2, 6.6, { t: 0.1, d: 0.2, back: true, plain });
    q.pair('pale', bars(false), bars(true));
    for (let k = 1; k < 5; k++) q.put('iron', at(faces(3.1, 0.06, 0.06, 'tbfk'), 0, k * 0.95, -0.1));
  }
  for (const s of [-1, 1]) {
    const q = b.in((s * W) / 2, 0, -D / 2, (s * -PI) / 2);
    q.put(
      'mud',
      mould(rect(D, 1.5), [
        [0.5, -0.5],
        [0.3, 1.5],
        [0, 3],
        [-0.12, H + 1],
      ]),
    );
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 3; j++)
        if (r() > 0.15)
          q.put(
            'wood',
            at(can(0.1, 0.1, 1.7, 5, false), (i - 3) * 3, 2.7 + j * 2.6, 0.7, PI / 2, 0, (r() - 0.5) * 0.2),
          );
    for (let i = 0; i < 3; i++)
      win(q.in(0, 0, 0.72), 'ogee', (i - 1) * 6, 3.6, 1.7, 3.4, 1, 'pale', 'mud', r);
    q.put('pale', at(box(D, 0.5, 1.8), 0, H + 1, 0));
    for (let i = 0; i < 12; i++)
      q.put(
        'pale',
        at(box(1, 1, 0.8), (i - 5.5) * 1.8, H + 1.7, 0),
        at(box(0.5, 0.7, 0.7), (i - 5.5) * 1.8, H + 2.4, 0),
      );
  }
  /* saw-tooth: steep side glass, long side sheet */
  const teeth = 4,
    t = D / teeth,
    h = 3.6;
  for (let i = 0; i < teeth; i++) {
    const z = -i * t;
    for (let k = 0; k <= 6; k++) {
      const x = ((k - 3) * (W - 1)) / 6;
      b.put(
        'iron',
        at(box(0.22, 0.22, t * 1.18), x, H + 1.2 + h / 2, z - t / 2, Math.atan2(h, t) * 1, 0, 0),
        at(box(0.2, h, 0.2), x, H + 1.2 + h / 2, z - t + 0.1),
        at(box(0.22, 0.22, t), x, H + 1.1, z - t / 2),
      );
    }
    b.put(
      'iron',
      at(box(W - 1, 0.3, 0.3), 0, H + 1.1, z),
      at(box(W - 1, 0.2, 0.2), 0, H + 1.2 + h, z - t + 0.1),
    );
    const a = Math.atan2(h, t),
      L = Math.hypot(h, t);
    for (let k = 0; k < 16; k++) {
      if (r() < 0.34 + 0.2 * noise(k * 0.5, i, 3)) continue;
      const x = ((k - 7.5) * (W - 1)) / 16,
        P = [],
        N = 9;
      for (let m = 0; m < N; m++) {
        const x0 = x - 0.75 + (m / N) * 1.5,
          x1 = x0 + 1.5 / N,
          y0 = 0.05 * Math.cos(m * PI),
          y1 = -y0;
        P.push(x0, y0, -L / 2, x1, y1, L / 2, x1, y1, -L / 2, x0, y0, -L / 2, x0, y0, L / 2, x1, y1, L / 2);
      }
      const g = geo(P, null, null, new Array((P.length / 3) * 2).fill(0));
      b.put('sheet', at(g, 0, H + 1.4 + h / 2, z - t / 2, a, 0, 0));
    }
    const P = [];
    for (let k = 0; k < 18; k++)
      if (r() > 0.4) {
        const x = ((k - 8.5) * (W - 1)) / 18,
          w = ((W - 1) / 18) * 0.46;
        P.push(
          x - w,
          H + 1.3,
          z - t + 0.1,
          x + w,
          H + 1.3,
          z - t + 0.1,
          x + w,
          H + 1.1 + h,
          z - t + 0.1,
          x - w,
          H + 1.3,
          z - t + 0.1,
          x + w,
          H + 1.1 + h,
          z - t + 0.1,
          x - w,
          H + 1.1 + h,
          z - t + 0.1,
        );
      }
    if (P.length) b.put('glass', geo(P, null, null, new Array((P.length / 3) * 2).fill(0)));
  }
  for (const x of [-W / 2 + 1.2, W / 2 - 1.2])
    for (const z of [0, -D * 0.5])
      b.in(x, 0.4, z).pair('pale', column('lotus', H + 0.6, 0.6, 0.8), column('lotus', H + 0.6, 0.6, 0));
  /* wheels, benches, and shelves of letters nobody set */
  const gear = (R, n, t = 0.5) => {
    const P = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        e = TAU / n;
      for (const [k, q] of [
        [0, 0.9],
        [0.22, 1],
        [0.48, 1],
        [0.7, 0.9],
      ])
        P.push([Math.cos(a + k * e) * R * q, Math.sin(a + k * e) * R * q]);
    }
    const hole = Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * TAU;
        return [Math.cos(a) * R * 0.74, Math.sin(a) * R * 0.74];
      }),
      L = [plate(P, t, [hole], 0.04)];
    for (let i = 0; i < 6; i++)
      L.push(
        at(
          box(R * 0.8, R * 0.11, t * 0.6),
          Math.cos((i / 6) * TAU) * R * 0.42,
          Math.sin((i / 6) * TAU) * R * 0.42,
          -t / 2,
          0,
          0,
          (i / 6) * TAU,
        ),
      );
    L.push(at(can(R * 0.17, R * 0.17, t * 1.5, 16, false), 0, 0, -t / 2, PI / 2));
    return L;
  };
  for (let j = 0; j < 4; j++) {
    b.put('wood', at(box(5.2, 0.14, 1), -W / 2 + 3.6, 1.2 + j * 1.35, -D + 1.6));
    for (let i = 0; i < 5; i++)
      if (r() > 0.2)
        b.put(
          r() < 0.5 ? 'pale' : 'mud',
          at(
            box(0.72, 0.8, 0.7, 0.06, 1),
            -W / 2 + 1.7 + i * 0.95,
            1.7 + j * 1.35,
            -D + 1.6,
            0,
            (r() - 0.5) * 0.3,
          ),
        );
  }
  for (const x of [-W / 2 + 1, -W / 2 + 6.2]) b.put('wood', at(box(0.16, 5.6, 1), x, 3, -D + 1.6));
  return { W, D, H, gear };
}

/* above the city: a roof garden with a broken rail, a Mughal kiosk with a Chinese hat, where you can look back */
export function terrace(b, r) {
  for (let x = -4; x < 4; x++)
    for (let z = -3; z < 5; z++)
      b.put(
        'flagsT',
        at(
          chip(2.5, 0.6, 2.5, 0.05, true),
          (x + 0.5) * 2.55,
          -0.3 + (r() - 0.5) * 0.05,
          z * 2.55,
          (r() - 0.5) * 0.02,
          0,
          (r() - 0.5) * 0.02,
        ),
      );
  b.put(
    'sand',
    mould(
      rect(20.6, 20.8),
      [
        [0.4, -40],
        [0.4, -4],
        [0.9, -3],
        [0.9, -2.2],
        [0.2, -1.4],
        [0.2, -0.5],
      ],
      { cap: false },
    ).translate(0, 0, 1.3),
  );
  const rail = (x0, x1) => {
    const n = Math.round((x1 - x0) / 0.62);
    for (let i = 0; i < n; i++)
      if (r() > 0.16)
        b.in(x0 + (i + 0.5) * 0.62, 0, 11.2).put(
          'pale',
          turn(
            [
              [0.2, 0],
              [0.2, 0.1],
              [0.1, 0.16],
              [0.17, 0.42],
              [0.09, 0.72],
              [0.18, 0.84],
              [0.18, 0.92],
            ],
            10,
          ),
        );
    b.put('pale', at(box(x1 - x0, 0.24, 0.56, 0.04, 1), (x0 + x1) / 2, 1.03, 11.2, 0, 0, (r() - 0.5) * 0.02));
    for (const x of [x0, x1]) {
      const q = b.in(x, 0, 11.2);
      q.put(
        'carve',
        mould(rect(0.8, 0.8), [
          [0.08, 0],
          [0.08, 0.3],
          [0, 0.4],
          [0, 1.4],
          [0.12, 1.5],
          [0.12, 1.7],
        ]),
      );
      q.in(0, 1.7, 0).put('verd', gored(0.42, 0.7, 8, 0.1, 0.8, 5));
    }
  };
  rail(-9.4, -4.4);
  b.in(-2.6, 0.16, 10.4, 0.5, 1, 0, 0.05).put('pale', at(box(2.6, 0.24, 0.56, 0.04, 1), 0, 0, 0));
  b.put('sand', rubble(12, [3, 1.6], [0.2, 0.7], 8, [-2.2, 9.6]));
}
