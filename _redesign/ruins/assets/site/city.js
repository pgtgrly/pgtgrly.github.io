/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The rest of the city. No house here belongs to one country: each was begun by one people and finished by two others.
import * as T from './kit/three.min.js';
import { clamp, rng, TAU } from './kit/shape.js';
import { V, at, can, pipe, turn } from './kit/geo.js';
import { Bag, pack } from './bag.js';
import { EVERYWHERE, inSight, ways } from './sight.js';
import { box, faces } from './lean.js';
import {
  rect,
  ngon,
  starfoot,
  mould,
  block,
  cornice,
  plinth,
  arch,
  wall,
  plate,
  ringOf,
  column,
  pane,
  eave,
  roof,
  brackets,
  onion,
  gored,
  spire,
  tag,
  shaft,
} from './shapes.js';
import { kiosk } from './gate.js';

// a dark opening that can light up again. From far away its surround is a line of stone above and below
export function win(b, kind, x, y, w, h, lod, stone = 'pale', back = 'sand', r = Math.random) {
  const p = arch(kind, w, h, { n: lod ? 8 : 4, foils: 5, round: lod ? 5 : 2 }),
    lines = [
      at(faces(w * 1.25, 0.16, 0.2, 'tf'), x, y - 0.06, 0.08),
      at(faces(w * 1.25, 0.16, 0.2, 'bf'), x, y + h + 0.04, 0.08),
    ];
  b.put(back, tag(pane(p).translate(x, y, 0.04), 1000, r()));
  if (!lod) return b.near.put(stone, lines);
  const sill = at(faces(w * 1.4, 0.14, 0.3, 'rltbf'), x, y - 0.05, 0.12);
  return b.pair(stone, [ringOf(p, w * 0.13, 0.16, x, y), sill], lines);
}
// the four sides of a house, the second one turned away from the street
const four = (b, f, w, d, lod) => {
  for (let i = 0; i < 4; i++) {
    const q = b.in(0, 0, 0, [0, Math.PI, Math.PI / 2, -Math.PI / 2][i]);
    f(i === 1 && lod ? q.hind : q, i < 2 ? w : d, i < 2 ? d : w, i);
  }
};
// the water leaves out what is small on a house far away
const small = (b, lod) => (lod ? b : b.near);
// a cornice seen from far away
const lip = (h, o) => [
  [0, 0],
  [o, h * 0.66],
  [o, h],
];
const dome = (b, r, h, ribs, sharp, lod) => {
  const far = gored(r, h, ribs, 0.1, sharp, 6);
  lod ? b.pair('verd', gored(r, h, ribs, 0.1, sharp, 10), far) : b.put('verd', far);
};
// a wooden bay that leans out over the street
export function bay(b, x, y, z, lod, r) {
  const q = b.in(x, y, z),
    w = 2.1,
    h = 2.7;
  small(q, lod).put(
    'pale',
    mould(rect(w * 0.9, 0.9), [
      [-0.45, -0.9],
      [0, 0],
      [0.08, 0.05],
      [0.08, 0.22],
      [0, 0.26],
    ]),
  );
  (lod ? q.far : q).put('wood', at(faces(w * 0.84, h, 0.8, 'rltf'), 0, h / 2, 0));
  if (lod) screens(q.near, w, h, r);
}
// the carved screens of a bay, the dark behind them and its little roof
function screens(q, w, h, r) {
  q.put('wood', at(faces(w * 0.84, 0.8, 0.84, 'rltbf'), 0, 0.6, 0));
  for (const s of [-0.4, -0.13, 0.13, 0.4])
    q.put('wood', at(faces(0.11, 1.5, 0.11, 'rlf'), s * w, 1.7, 0.38));
  for (const [s] of [
    [1, 1],
    [-1, -1],
  ])
    q.put('wood', at(faces(0.1, 1.5, 0.8, 'rlf'), s * 0.42 * w, 1.7, 0));
  q.put('sand', tag(at(faces(w * 0.74, 1.5, 0.5, 'rlf'), 0, 1.7, 0), 1000, r()));
  for (const s of [-0.265, 0, 0.265])
    q.in(s * w, 1.75, 0.44).put(
      'pale',
      plate(
        [
          [-0.29, 0.72],
          [-0.29, 0],
          ...arch('ogee', 0.44, 0.62, { n: 4 })
            .slice(1, -1)
            .map((p) => [p[0], p[1]]),
          [0.29, 0],
          [0.29, 0.72],
        ].reverse(),
        0.08,
        [],
        0,
        true,
      ),
    );
  const e = eave(w, 0.9, { over: 0.35, rise: 0.55, curl: 0.16, topw: 0.5, nu: 6, nv: 3, thick: 0.06 }),
    t = q.in(0, h - 0.22, 0);
  t.put('verd', e.roof);
  t.put('wood', e.under);
}

export const KINDS = {
  // poured concrete, a frame and nothing else; then somebody hung balconies on it and gave it a pagoda's roofs
  frame(b, { w = 18, d = 16, n = 9, r = rng(1), lod = 0 } = {}) {
    const fh = 3.8;
    let W = w,
      D = d,
      y = 0;
    b.put('conc', block(rect(w + 1.6, d + 1.6), -2, 0.9));
    for (let i = 0; i < n; i++) {
      if (i && i % 3 === 0) {
        if (lod)
          b.in(0, y - 1.35, 0).near.put('wood', brackets(W - 0.4, D - 0.4, 1.3, { gap: 2.2, out: 1.6 }));
        roof(b.in(0, y - 0.25, 0), W, D, { over: 2.7, rise: 1.9, curl: 1.15, topw: 0.82 }, { fine: lod });
        y += 1.4;
        W *= 0.84;
        D *= 0.84;
        if (lod) b.far.put('conc', at(faces(W, 1.6, D, 'rlfk'), 0, y - 0.8, 0)); // or light comes through under the roof
      }
      b.put('conc', at(faces(W * 0.74, fh, D * 0.74, 'rlbfk'), 0, y + fh / 2, 0));
      b.put('conc', at(box(W, 0.5, D), 0, y + fh - 0.25, 0));
      four(
        b,
        (f, a, c, side) => {
          const m = Math.max(3, Math.round(a / 4.6)),
            g = a / m;
          for (let k = 0; k <= m; k++) {
            if (k === m) continue;
            f.put(
              'conc',
              at(
                faces(0.7, fh - 0.4, 0.9, lod ? 'rlfk' : 'rlf'),
                -a / 2 + g * k + 0.35,
                y + fh / 2 - 0.2,
                c / 2 - 0.45,
              ),
            );
          }
          if (side === 1 && !lod) return;
          for (let k = 0; k < m; k++) {
            const x = -a / 2 + g * (k + 0.5),
              q = r();
            if (q < 0.28 && i) bay(f, x, y + 0.5, c / 2 - 0.1, lod, r);
            else {
              if (q < 0.75)
                small(f, lod).put('conc', at(faces(g - 0.7, 1.15, 0.22, 'tfk'), x, y + 0.55, c / 2 - 0.15));
              f.put(
                'conc',
                tag(
                  at(new T.PlaneGeometry(g * 0.62, 2.3), x, y + 1.7, c * 0.37 + 0.03).toNonIndexed(),
                  1000,
                  r(),
                ),
              );
            }
          }
        },
        W,
        D,
        lod,
      );
      y += fh;
    }
    if (lod) b.in(0, y - 1.35, 0).near.put('wood', brackets(W - 0.4, D - 0.4, 1.3, { gap: 2.2, out: 1.6 }));
    roof(
      b.in(0, y - 0.2, 0),
      W,
      D,
      { over: 2.6, rise: 6.4, curl: 1.35, topw: 0.05, sag: 1.9 },
      { fine: lod },
    );
    b.in(0, y + 5.9, 0).put(
      'gold',
      turn(
        [
          [0, 0],
          [0.7, 0.1],
          [0.25, 0.8],
          [0.8, 1.5],
          [0.2, 2.3],
          [0.1, 4.6],
          [0, 4.7],
        ],
        lod ? 12 : 6,
      ),
    );
    return y + 10;
  },
  // a temple gate from the south, but its windows are pointed and its corners are a cathedral's
  gothic(b, { w = 20, d = 16, n = 7, r = rng(2), lod = 0 } = {}) {
    let y = 0,
      W = w,
      D = d;
    b.put('sand', mould(starfoot(W + 1.4, D + 1.4, 0.1), plinth(3, 1)));
    y = 3;
    for (let i = 0; i < n; i++) {
      const h = 6.6 - i * 0.42;
      b.put(
        i % 2 ? 'brick' : 'sand',
        mould(
          starfoot(W, D, 0.1),
          [
            [0, y],
            [-0.25, y + h - 0.9],
          ],
          { cap: false },
        ),
      );
      const foot = [starfoot(W - 0.5, D - 0.5, 0.1), rect(W - 0.5, D - 0.5)],
        edge = [cornice(0.9, 0.9), lip(0.9, 0.9)];
      b.in(0, y + h - 0.9, 0).pair(
        'pale',
        mould(foot[0], edge[lod ? 0 : 1]),
        mould(foot[lod ? 0 : 1], edge[1]),
      );
      four(
        b,
        (f, a, c) => {
          const m = Math.max(1, Math.round(a / 5) | 1);
          for (let k = 0; k < m; k++)
            win(
              f.in(0, 0, c / 2 - 0.16),
              'point',
              ((k - (m - 1) / 2) * a * 0.74) / m,
              y + 0.8,
              ((a * 0.74) / m) * 0.44,
              h - 2.9,
              lod,
              'pale',
              'sand',
              r,
            );
          for (const s of [-1, 1])
            if (r() > 0.15)
              small(f, lod)
                .in(s * a * 0.43, y + h, c * 0.43)
                .put('pale', spire(0.55, 2.7 - i * 0.15, 4, !lod));
          if (lod)
            for (let k = 0; k < m; k++)
              kiosk(
                f.in(((k - (m - 1) / 2) * a * 0.74) / m, y + h - 0.1, c / 2 - 1.2),
                0.5,
                'point',
                'verd',
                'pale',
              );
          else f.near.put('verd', at(gored(0.9, 1.6, 3, 0, 1, 2), 0, y + h, c / 2 - 1.2));
        },
        W,
        D,
        lod,
      );
      y += h;
      W *= 0.84;
      D *= 0.84;
    }
    b.put('pale', mould(ngon(8, W * 0.5, Math.PI / 8), plinth(1.6, 0.5)).translate(0, y, 0));
    dome(b.in(0, y + 1.5, 0), W * 0.46, W * 0.72, 12, 0.7, lod);
    b.in(0, y + 1.5 + W * 0.7, 0).put(
      'gold',
      turn(
        [
          [0, 0],
          [0.6, 0.1],
          [0.2, 0.7],
          [0.7, 1.3],
          [0.18, 2],
          [0.08, 4],
          [0, 4.1],
        ],
        lod ? 12 : 6,
      ),
    );
    return y + W;
  },
  // setbacks and fins from a city of lifts and jazz, a glazed belt from one of gardens, a drum and ribbed dome from one of deserts
  deco(b, { w = 20, d = 20, r = rng(3), lod = 0, h = 46 } = {}) {
    let y = 0;
    b.put(
      'pale',
      mould(rect(w + 1, d + 1), [
        [0.8, -2],
        [0.8, 1.2],
        [0, 2],
        [0, 7.6],
        [0.5, 7.8],
        [0.5, 8.5],
        [0, 8.8],
      ]),
    );
    four(
      b,
      (f) => {
        const m = 3;
        for (let k = 0; k < m; k++)
          win(
            f.in(0, 0, d / 2 + 0.5),
            'horse',
            (k - 1) * w * 0.3,
            0.2,
            w * 0.19,
            6.3,
            lod,
            'sand',
            'pale',
            r,
          );
      },
      w,
      d,
      lod,
    );
    y = 8.8;
    let W = w,
      D = d;
    for (const [k, t] of [
      [1, 0.36],
      [0.78, 0.26],
      [0.56, 0.2],
    ]) {
      const H = h * t;
      W = w * k;
      D = d * k;
      b.put('conc', block(rect(W - 0.8, D - 0.8), y, y + H));
      four(
        b,
        (f, a, c, side) => {
          const m = Math.round(a / 2.5);
          for (let i = 0; i <= m; i++)
            f.put(
              'pale',
              at(
                faces(0.55, H + (i % 2 ? 0.4 : 1.3), 0.8, 'rltf'),
                -a / 2 + 0.28 + ((a - 0.56) * i) / m,
                y + H / 2 + 0.3,
                c / 2 - 0.4,
              ),
            );
          for (let i = 0; i < m; i++) {
            const x = -a / 2 + (a / m) * (i + 0.5);
            for (let j = 0; j * 3.3 < H - 2; j++)
              if (r() > 0.08)
                f.put(
                  'conc',
                  tag(
                    at(new T.PlaneGeometry(1.1, 2.1), x, y + 1.7 + j * 3.3, c / 2 - 0.36).toNonIndexed(),
                    1000,
                    r(),
                  ),
                );
            if (lod)
              for (let j = 0; j * 3.3 < H - 2; j++)
                f.near.put(
                  'verd',
                  at(faces(a / m - 0.5, 0.7, 0.12, 'tbf'), x, y + 0.2 + j * 3.3, c / 2 - 0.3),
                );
          }
          f.put('zell', at(faces(a - 0.7, 1.5, 0.16, 'tbf'), 0, y + H - 1.6, c / 2 - 0.2));
        },
        W,
        D,
        lod,
      );
      y += H;
      b.put('pale', at(box(W - 0.2, 0.5, D - 0.2), 0, y, 0));
    }
    const R = W * 0.44;
    b.put(
      'sand',
      mould(ngon(lod ? 24 : 12, R), [
        [0.3, 0],
        [0.3, 0.6],
        [0, 0.8],
        [0, 5.4],
        [0.5, 5.7],
        [0.5, 6.3],
        [0, 6.5],
      ]).translate(0, y, 0),
    );
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      win(b.in(0, y, 0, a).in(0, 0, R * 0.985), 'horse', 0, 1.2, R * 0.28, 3.4, lod, 'pale', 'sand', r);
    }
    dome(b.in(0, y + 6.4, 0), R * 1.03, R * 1.05, 16, 0.8, lod);
    b.in(0, y + 6.3 + R, 0).put(
      'gold',
      turn(
        [
          [0, 0],
          [0.9, 0.1],
          [0.3, 0.8],
          [0.5, 1.8],
          [0.12, 2.6],
          [0.08, 7],
          [0, 7.1],
        ],
        lod ? 12 : 6,
      ),
    );
    return y + 14;
  },
  // tall windows, long balconies and a zinc roof; the street floor is a row of cusped arches and the bays came from Rajasthan
  haus(b, { w = 26, d = 14, n = 5, r = rng(4), lod = 0 } = {}) {
    const g = 5.8;
    b.put('pale', at(box(w, g, d - 3), 0, g / 2, -1.5));
    const m = Math.round(w / 5.2),
      s = w / m;
    if (lod) {
      b.in(0, 0, d / 2).put(
        'sand',
        wall(
          w,
          g,
          1,
          Array.from({ length: m }, (_, i) => ({
            x: (i - (m - 1) / 2) * s,
            p: arch('foil', s * 0.68, g * 0.84),
          })),
        ),
      );
      for (let i = 0; i <= m; i++)
        b.in(-w / 2 + i * s, 0, d / 2 + 0.3).pair(
          'pale',
          column('twist', g - 0.4, 0.3, 0.6),
          column('twist', g - 0.4, 0.3, 0),
        );
    } else {
      b.put('sand', at(box(w, g, 0.8), 0, g / 2, d / 2 - 0.4));
      for (let i = 0; i < m; i++)
        win(b.in(0, 0, d / 2), 'round', (i - (m - 1) / 2) * s, 0, s * 0.68, g * 0.84, 0, 'pale', 'sand', r);
    }
    b.put('pale', mould(rect(w, d), cornice(0.8, 0.7)).translate(0, g - 0.1, 0));
    let y = g + 0.6;

    for (let f = 0; f < n; f++) {
      const h = 3.7 - f * 0.12;
      b.put('pale', at(box(w, h, d), 0, y + h / 2, 0));
      for (const [q, W, D] of [
        [b, w, d],
        [b.in(0, 0, 0, Math.PI / 2), d, w],
        [b.in(0, 0, 0, -Math.PI / 2), d, w],
      ]) {
        const c = Math.round(W / 2.6),
          e = W / c;
        for (let i = 0; i < c; i++) {
          const x = (i - (c - 1) / 2) * e;
          if (f && f < n - 1 && r() < 0.16) bay(q, x, y + 0.5, D / 2 + 0.3, lod, r);
          else
            win(
              q.in(0, 0, D / 2),
              f === n - 1 ? 'round' : 'flat',
              x,
              y + 0.35,
              1.15,
              h - 1.05,
              lod,
              'sand',
              'pale',
              r,
            );
        }
        if (f % 2 === 1 || f === 0) {
          q.put('pale', at(box(W + 0.2, 0.28, 1.3), 0, y + 0.05, D / 2 + 0.5));
          if (lod) {
            q.near.put(
              'iron',
              at(faces(W, 0.07, 0.07, 'tbfk'), 0, y + 1.2, D / 2 + 1.06),
              at(faces(W, 0.05, 0.05, 'tbfk'), 0, y + 0.35, D / 2 + 1.06),
            );
            for (let i = 0; i < W / 0.5; i++)
              if (r() > 0.1)
                q.near.put(
                  'iron',
                  at(
                    faces(0.045, 0.95, 0.045, 'rlfk'),
                    -W / 2 + 0.25 + i * 0.5,
                    y + 0.72,
                    D / 2 + 1.06,
                    0,
                    0,
                    (r() - 0.5) * 0.1,
                  ),
                );
          }
        }
      }
      y += h;
    }
    b.put('pale', mould(rect(w, d), cornice(1.1, 1)).translate(0, y - 0.1, 0));
    y += 0.9;
    b.in(0, y, 0).put(
      'verd',
      mould(rect(w - 0.4, d - 0.4), [
        [0, 0],
        [-0.9, 3.9],
        [-1.1, 4.3],
        [-3.6, 5.4],
      ]),
    );
    for (let i = 0; i < m; i++) {
      const q = b.in((i - (m - 1) / 2) * s, y + 0.3, d / 2 - 0.5);
      q.put('pale', at(faces(1.9, 2.6, 1.4, 'rlf'), 0, 1.3, 0));
      win(q.in(0, 0, 0.7), 'round', 0, 0.3, 1.1, 1.9, lod, 'sand', 'pale', r);
      q.put('verd', at(can(1.05, 1.05, 1.5, lod ? 10 : 6, false), 0, 2.55, 0, Math.PI / 2));
    }
    for (const s of [-1, 1]) {
      const q = b.in(s * (w / 2 - 1), 0, d / 2 - 1);
      q.put(
        'sand',
        mould(ngon(lod ? 16 : 8, 2.3), [
          [0, g],
          [0.2, g + 0.5],
          [0, g + 1],
          [0, y + 1],
          [0.5, y + 1.4],
          [0.5, y + 2],
          [0, y + 2.2],
        ]),
      );
      const top = q.in(0, y + 2, 0);
      lod ? top.pair('verd', onion(2.3, 5, 20), onion(2.3, 5, 8, 7)) : top.put('verd', onion(2.3, 5, 8, 7));
      q.in(0, y + 6.8, 0).put(
        'gold',
        turn(
          [
            [0, 0],
            [0.3, 0.1],
            [0.1, 0.5],
            [0.05, 2.2],
            [0, 2.3],
          ],
          6,
        ),
      );
    }
    return y + 7;
  },
  // a tower of earth, as in Shibam, with a merchant's windows from the lagoon and beams from the Sahel left in it for the plasterers
  mud(b, { w = 13, d = 12, h = 34, r = rng(5), lod = 0 } = {}) {
    b.put(
      'mud',
      mould(rect(w, d), [
        [0.9, -2],
        [0.7, 3],
        [0, 4],
        [-1.1, h],
      ]),
    );
    four(
      b,
      (f, a, c) => {
        for (let y = 5, j = 0; y < h - 4; y += 4.5, j++) {
          const k = clamp((y - 4) / (h - 4)) * 1.1,
            m = a > 10 ? 3 : 2;
          for (let i = 0; i < m; i++)
            if (r() > 0.12)
              win(
                f.in(0, 0, c / 2 - k + 0.02),
                j % 3 === 2 ? 'ogee' : 'point',
                ((i - (m - 1) / 2) * (a - 3)) / m,
                y,
                1.25,
                2.5,
                lod,
                'pale',
                'mud',
                r,
              );
          for (let i = 0; i < 6; i++)
            if (lod && r() > 0.2)
              f.put(
                'wood',
                at(
                  can(0.09, 0.09, 1.5, 4, true),
                  ((i - 2.5) * a) / 6.6,
                  y + 3.6,
                  c / 2 - k + 0.3,
                  Math.PI / 2,
                  0,
                  (r() - 0.5) * 0.2,
                ),
              );
          if (j % 2) f.put('pale', at(faces(a - k * 2 + 0.1, 0.35, 0.2, 'rltbf'), 0, y - 0.75, c / 2 - k));
        }
      },
      w,
      d,
      lod,
    );
    const W = w - 2.2,
      D = d - 2.2;
    b.put(
      'pale',
      mould(rect(W, D), [
        [0, h - 2.2],
        [0.12, h - 2.1],
        [0.12, h - 1.1],
        [0, h - 1],
      ]),
    );
    four(
      b,
      (f, a, c) => {
        if (lod)
          for (let i = 0; i < 6; i++)
            f.put(
              'pale',
              at(box((a / 6) * 0.66, 0.8, 0.5), ((i - 2.5) * a) / 6, h + 0.4, c / 2 - 0.25),
              at(box((a / 6) * 0.3, 0.7, 0.5), ((i - 2.5) * a) / 6, h + 1.1, c / 2 - 0.25),
            );
      },
      W,
      D,
      lod,
    );
    b.put(
      'mud',
      mould(rect(4.4, 4.4), [
        [0, h],
        [-0.3, h + 4],
      ]),
    );
    b.in(0, h + 4, 0).put('pale', gored(2.1, 2.8, 8, 0.1, 1, lod ? 12 : 5));
    return h + 7;
  },
  // roofs of split pine, steep enough for snow, on walls fitted so close a knife won't go in
  stave(b, { w = 15, d = 15, r = rng(6), lod = 0 } = {}) {
    b.put(
      'pale',
      mould(rect(w, d), [
        [1.7, -2],
        [0.2, 9],
        [0.6, 9.2],
        [0.6, 10],
        [0, 10.2],
      ]),
    );
    four(
      b,
      (f, a, c) => {
        win(f.in(0, 0, c / 2 + 0.5), 'step', 0, 0.4, 3.4, 5.6, lod, 'sand', 'pale', r);
        for (const s of [-1, 1])
          win(f.in(0, 0, c / 2 + 0.45), 'step', s * a * 0.32, 3.4, 1.4, 2.9, lod, 'sand', 'pale', r);
      },
      w,
      d,
      lod,
    );
    let y = 10,
      W = w * 0.92,
      D = d * 0.92;
    for (let i = 0; i < 5; i++) {
      const h = 3.6 - i * 0.2;
      b.put('wood', block(rect(W, D), y, y + h + 1));
      four(
        b,
        (f, a, c) => {
          const m = Math.max(2, Math.round(a / 2.2));
          for (let k = 0; k < m; k++)
            win(
              f.in(0, 0, c / 2),
              'round',
              ((k - (m - 1) / 2) * a) / m,
              y + 0.7,
              (a / m) * 0.5,
              h - 1.6,
              0,
              'wood',
              'wood',
              r,
            );
        },
        W,
        D,
        lod,
      );
      roof(
        b.in(0, y + h - 0.5, 0),
        W,
        D,
        { over: 1.5, rise: 4.4 + i * 0.5, curl: 0.35, topw: 0.5, sag: 1.35, thick: 0.1 },
        { m: 'wood', fine: lod },
      );
      y += h + 2.3;
      W *= 0.69;
      D *= 0.69;
    }
    b.in(0, y, 0).pair('wood', spire(W * 0.9, 9, 4), spire(W * 0.9, 9, 4, 1));
    return y + 9;
  },
  // the tower that kept the star cool: a waist of concrete with a tiled hem and somebody's lattice on top
  cool(b, { R = 13, h = 58, r = rng(7), lod = 0 } = {}) {
    const P = (t) => R * Math.sqrt(1 + Math.pow((t - 0.72) / 0.62, 2)) * 0.72,
      m = lod ? 48 : 20;
    const rings = Array.from({ length: 12 }, (_, j) => [P(j / 11), 6 + ((h - 6) * j) / 11]);
    const g = shaft(rings, (a, t) => 1, { n: m });
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++)
      if (p.getY(i) > h - 0.1)
        p.setY(
          i,
          h -
            1.5 -
            5.5 * Math.pow(Math.max(0, Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 1.5 + 1)), 3) -
            1.6 * Math.abs(Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 11)),
        );
    const q = g.clone();
    {
      const I = q.index;
      if (I) {
        const A = I.array;
        for (let i = 0; i < A.length; i += 3) {
          const t = A[i];
          A[i] = A[i + 1];
          A[i + 1] = t;
        }
      } else {
        const A = q.attributes.position.array;
        for (let i = 0; i < A.length; i += 9)
          for (let k = 0; k < 3; k++) {
            const t = A[i + k];
            A[i + k] = A[i + 3 + k];
            A[i + 3 + k] = t;
          }
      }
      q.computeVertexNormals();
    }
    b.put('conc', g);
    b.near.put('conc', q);
    b.put(
      'zell',
      shaft(
        [
          [P(0.02) + 0.15, 7],
          [P(0.09) + 0.15, 11.5],
        ],
        () => 1,
        { n: m },
      ),
    );
    b.put(
      'pale',
      shaft(
        [
          [P(0) + 0.3, 5.4],
          [P(0) + 0.6, 6.4],
          [P(0.01) + 0.2, 7],
        ],
        () => 1,
        { n: m },
      ),
    );
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU,
        c = ((i + 0.5) / 16) * TAU,
        e = P(0) + 0.1,
        o = P(0) + 1.6;
      for (const [u, v] of [
        [a, c],
        [c + TAU / 32, c],
      ])
        b.put(
          'conc',
          pipe([V(Math.cos(u) * o, -2, Math.sin(u) * o), V(Math.cos(v) * e, 6, Math.sin(v) * e)], 0.42, 5, 1),
        );
    }
    return h;
  },
};
/* one of each, far enough away to be simple, repeated all over the plain. Only the ones in view are drawn, and none that stands behind the gate */
export class Plain {
  constructor(M, parent, r, spots) {
    Object.assign(this, { M, parent, sets: {} });
    const fix = (x, y, z, a, s, k = 1) =>
      new T.Matrix4().compose(
        V(x, y, z),
        new T.Quaternion().setFromEuler(new T.Euler((r() - 0.5) * 0.03, a, (r() - 0.5) * 0.03)),
        V(s, s * k, s),
      );
    for (const [kind, ...p] of spots)
      (this.sets[kind] ||= { all: [], os: [] }).all.push({ m: fix(...p), box: new T.Box3() });
  }
  *make() {
    for (const kind in this.sets) {
      const { all, os } = this.sets[kind],
        b = new Bag(),
        size = new T.Box3();
      KINDS[kind](b, { r: rng(kind.length * 7) });
      for (const m in b.lists) {
        const [g, close, plain] = pack(b.lists[m]),
          o = new T.InstancedMesh(g, this.M.far(m), all.length);
        g.computeBoundingBox();
        size.union(g.boundingBox);
        o.frustumCulled = false;
        o.receiveShadow = true;
        o.castShadow = false;
        o.name = 'city ' + kind + ' ' + m;
        all.forEach((e, i) => o.setMatrixAt(i, e.m));
        this.parent.add(ways(o, { close, plain, box: EVERYWHERE }));
        os.push(o);
      }
      for (const e of all) e.box.copy(size).applyMatrix4(e.m).min.y = -90; // the water shows them too, upside down
      yield;
    }
  }
  look(cam) {
    for (const k in this.sets) {
      const { all, os } = this.sets[k],
        seen = all.filter((e) => inSight(cam, e.box));
      for (const o of os) {
        seen.forEach((e, i) => o.setMatrixAt(i, e.m));
        o.count = seen.length;
        o.visible = seen.length > 0;
        o.instanceMatrix.needsUpdate = true;
      }
    }
  }
}
