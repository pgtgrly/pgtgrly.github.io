/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way in: a wall as big as a hillside. Egyptian in its slope, Moorish at the door, Gothic along its ribs, and stepped like a gopuram above.
import { at, turn } from './kit/geo.js';
import { box, faces } from './lean.js';
import {
  rect,
  mould,
  cornice,
  plinth,
  arch,
  wall,
  plate,
  pane,
  aside,
  ringOf,
  tracery,
  column,
  roof,
  brackets,
  gored,
  spire,
  ragged,
  tag,
} from './shapes.js';
import { edges } from './font.js';
import words from './words.js';

// the name comes from the one copy of the words, in two lines, cut as large as the wall allows
const said = (words.name || 'Pranav Garg')
    .normalize('NFD')
    .toUpperCase()
    .replace(/[^A-Z0-9 .'-]/g, '')
    .trim()
    .split(/ +/),
  half =
    said.length < 2
      ? 1
      : said.reduce((best, _, i) => {
          const d = (i) => Math.abs(said.slice(0, i).join(' ').length - said.slice(i).join(' ').length);
          return i && d(i) < d(best) ? i : best;
        }, 1);
export const GATE = 190,
  NAME = {
    h: 7.9,
    rows: [
      [said.slice(0, half).join(' '), 22.9],
      [said.slice(half).join(' '), 13.5],
    ].filter((r) => r[0]),
    gap: 2.45,
    room: innerWidth / innerHeight < 0.9 ? 45.5 : 48.6,
  };
// where each big letter stands: [letter, x of its left side, baseline]
export const letters = () =>
  NAME.rows.flatMap(([s, y]) => {
    const e = [...s].map((c) => (c === ' ' ? { wide: 3 } : edges(c))),
      wide = e.reduce((a, q) => a + q.wide, 0) + (s.length - 1) * NAME.gap,
      k = Math.min(NAME.h / 10, NAME.room / wide);
    let x = (-wide / 2) * k;
    return e
      .map((q, i) => {
        const o = { c: s[i], x, y: y + (NAME.h - k * 10) / 2, k, e: q };
        x += (q.wide + NAME.gap) * k;
        return o;
      })
      .filter((o) => o.c !== ' ');
  });

// a niche: a raised ring, and a window that has been dark for a long time
export function niche(
  b,
  kind,
  x,
  y,
  w,
  h,
  { ring = 0.22, deep = 0.22, stone = 'pale', id = 0, sill = 1 } = {},
) {
  const p = arch(kind, w, h, { n: 10, round: 5 }),
    back = pane(p).translate(x, y, 0.05);
  b.put('sand', tag(back, 1000, id || (x * 0.37 + y * 0.73) % 1));
  b.pair(stone, ringOf(p, ring, deep, x, y), ringOf(arch(kind, w, h, { n: 4, round: 2 }), ring, deep, x, y));
  if (sill) b.put(stone, at(faces(w + ring * 2.6, 0.16, deep * 1.7, 'rltbf'), x, y - 0.06, deep * 0.8));
}
// a little pavilion for a skyline: four posts, four arches, a ribbed dome and a pinnacle
export function kiosk(b, s = 1, kind = 'ogee', dome = 'verd', stone = 'sand') {
  const q = b.in(0, 0, 0, 0, s);
  q.put(
    stone,
    mould(rect(2.2, 2.2), [
      [0.15, 0],
      [0.13, 0.25],
      [0.03, 0.4],
    ]),
  );
  for (let i = 0; i < 4; i++) {
    const f = q.in(0, 0.4, 0, (i * Math.PI) / 2),
      hole = [{ p: arch(kind, 1.25, 1.95, { n: 4 }) }];
    f.near.put(stone, wall(2.1, 2.5, 0.3, hole, { bare: 'sides' }).translate(0, 0, 1.05));
  }
  q.far.put(stone, at(faces(1.9, 2.5, 1.9, 'rlfk'), 0, 1.65, 0));
  q.put(
    stone,
    mould(rect(2.1, 2.1), [
      [0, 2.9],
      [0.42, 3.05],
      [0.42, 3.18],
      [0, 3.45],
    ]),
  );
  q.pair(
    dome,
    at(gored(1.08, 1.5, 8, 0.1, 0.8, 5), 0, 3.42, 0),
    at(gored(1.08, 1.5, 4, 0, 0.8, 3), 0, 3.42, 0),
  );
  q.near.put(
    'gold',
    at(
      turn(
        [
          [0.16, 0.02],
          [0.07, 0.16],
          [0.2, 0.36],
          [0.06, 0.52],
          [0, 1.15],
        ],
        5,
      ),
      0,
      4.9,
      0,
    ),
  );
}

// the wall with the name and the door in it
const W = 60,
  H = 33.4;
function front(b, r) {
  const L = letters(),
    door = arch('horse', 12, 11.2, { n: 30 });
  /* the face, with the name cut out of it */
  const holes = [{ p: door }];
  for (const l of L) for (const o of l.e.outer) holes.push(o.map(([x, y]) => [l.x + x * l.k, l.y + y * l.k]));
  b.put('sand', wall(W, H, 9, holes, { bare: true }));
  for (const l of L) {
    const to = (o) => o.map(([x, y]) => [l.x + x * l.k, l.y + y * l.k]),
      G = edges(l.c, { grow: 0.27 });
    for (const h of l.e.holes) b.put('sand', plate([...to(h)].reverse(), 1.2, [], 0, true)); // the islands inside P, R and A
    G.outer.forEach((o, i) =>
      b.put('gold', plate(to(o), 0.5, [to(l.e.outer[i] || l.e.outer[0])], 0.05, true).translate(0, 0, 0.26)),
    );
    l.e.holes.forEach((h, i) => {
      if (G.holes[i])
        b.put('gold', plate([...to(h)].reverse(), 0.5, [to(G.holes[i])], 0.05, true).translate(0, 0, 0.26));
    });

    b.put(
      'shard',
      at(box((l.e.wide + 3) * l.k, NAME.h + 2.4, 0.2), l.x + (l.e.wide / 2) * l.k, l.y + l.k * 5, -1.05),
    );
  }
  b.in(0, 0, -8.9).put('sand', wall(W, H, 0.4, [{ p: door }]));
  {
    const q = b.in(0, 0, -9.3, Math.PI);
    q.put('pale', ringOf(door, 0.8, 0.5, 0, 0, 0.03));
    q.put('zell', at(box(46, 3, 0.2), 0, 27, 0.05));
    for (const x of [-22, -14, 14, 22]) niche(q, 'point', x, 4, 4, 14, { ring: 0.4, deep: 0.4 });
    for (let i = 0; i < 9; i++) niche(q, 'horse', (i - 4) * 5.4, 16.6, 2.6, 6.6, { ring: 0.3, deep: 0.3 });
  }
  /* a frame of carved relief round the name */
  const fr = (x0, y0, x1, y1, t) => {
    b.put(
      'carve',
      at(box(x1 - x0, t, 0.5, 0.05, 1), (x0 + x1) / 2, y1 + t / 2, 0.15),
      at(box(t, y1 - y0 + t, 0.5, 0.05, 1), x0 - t / 2, (y0 + y1) / 2, 0.15),
      at(box(t, y1 - y0 + t, 0.5, 0.05, 1), x1 + t / 2, (y0 + y1) / 2, 0.15),
    );
  };
  fr(-26.2, 12.6, 26.2, 31.4, 1.1);
  b.put('sand', at(box(54.8, 0.28, 0.8), 0, 32.6, 0.2));
  /* the door: rings inside rings, and a field of glazed stars */
  b.put('pale', ringOf(door, 0.55, 0.5, 0, 0, 0.03));
  b.put('zell', ringOf(aside(door, 0.6), 0.7, 0.22, 0, 0, 0.03));
  b.put('carve', ringOf(aside(door, 1.36), 0.5, 0.42, 0, 0, 0.03));
  const A = [
      [-11.4, 0],
      [11.4, 0],
      [11.4, 12.2],
      [-11.4, 12.2],
    ],
    hole = aside(door, 1.9);
  hole[0][1] = hole.at(-1)[1] = 0.012;
  b.put('zell', plate(A, 0.12, [hole], 0, true).translate(0, 0, 0.14));
  b.put('pale', at(box(23.6, 0.5, 0.7, 0.05, 1), 0, 12.35, 0.2));
  for (const s of [-1, 1]) b.put('pale', at(box(0.5, 12.4, 0.7, 0.05, 1), s * 11.6, 6.2, 0.2));
  /* giant bundled columns, two a side, and a buttress with a spire at each edge */
  for (const s of [-1, 1]) {
    b.in(s * 14.4, 0, 1.3).pair('pale', column('lotus', 12.4, 0.95, 1.2), column('lotus', 12.4, 0.95, 0));
    b.in(s * 24.2, 0, 1.3).pair('pale', column('stack', 12.4, 0.95, 1.2), column('stack', 12.4, 0.95, 0));
    b.put('carve', at(box(12.6, 1.0, 2.6, 0.06, 1), s * 19.3, 12.9 - 1.0 + 0.2, 1.2));
    const q = b.in(s * 19.3, 0, 0);
    niche(q, 'point', 0, 2.2, 4.2, 7.6, { ring: 0.4, deep: 0.4 });
    q.in(0, 2.2, 0.35).pair(
      'pale',
      tracery(4.2, 7.6, { t: 0.2, d: 0.25 }),
      tracery(4.2, 7.6, { t: 0.2, d: 0.25, plain: true }),
    );
    q.put('sand', at(box(6.4, 1.6, 1.2, 0.08, 1), 0, 0.8, 0.6));
  }
  for (const s of [-1, 1])
    for (const [x] of [[29.4, 0]]) {
      const q = b.in(s * x, 0, 0.6);
      q.put(
        'sand',
        mould(rect(4.4, 6), [
          [1.2, 0],
          [1.2, 4],
          [0.7, 5],
          [0.7, 15],
          [0.25, 16.4],
          [0.25, 26],
          [0, 27],
          [0, 34],
        ]),
      );
      q.put('carve', at(box(2.6, 10, 0.3), 0, 21, 3.2), at(box(3.2, 8, 0.3), 0, 10, 3.75));
      q.put('pale', mould(rect(4.4, 6), cornice(1.3, 0.6)).translate(0, 34, 0));
      q.in(0, 35.3, 0).pair('pale', spire(1.9, 11, 8), spire(1.9, 11, 8, 1));
    }
  /* the great cornice */
  b.in(0, H, -4.5).put('pale', mould(rect(W, 9), cornice(2.0, 1.4)));
  for (let x = -28.6; x < 29; x += 1.1)
    if (r() > 0.08) b.put('pale', at(faces(0.55, 0.62, 0.8, 'rltfk'), x, H + 0.55, 0.7));
}
/* above it, storey on storey, each a little smaller, with pavilions along every ledge */
function storeys(b, r) {
  let y = H + 2,
    ww = 50,
    dd = 9;
  for (let i = 0; i < 6; i++) {
    const h = 7.4 - i * 0.55,
      q = b.in(0, y, -5.5 - i * 0.3);
    q.put(
      i % 2 ? 'brick' : 'sand',
      mould(rect(ww, dd), [
        [0.5, 0],
        [0.5, 0.6],
        [0, 0.8],
        [-0.35, h - 1.1],
      ]),
    );
    q.put(
      'zell',
      mould(
        rect(ww - 0.5, dd - 0.5),
        [
          [0.16, h - 2.3],
          [0.16, h - 1.35],
        ],
        { cap: false },
      ),
    );
    q.put('pale', mould(rect(ww - 0.7, dd - 0.7), cornice(1.0, 0.9)).translate(0, h - 1.1, 0));
    const n = Math.floor(ww / 3.4) | 1;
    for (let k = 0; k < n; k++) {
      const x = ((k - (n - 1) / 2) * (ww - 3)) / n;
      if (k % 2 === 0)
        niche(q.in(0, 0, dd / 2 - 0.12), i % 2 ? 'horse' : 'ogee', x, 1.3, 1.5, h - 4.1, { stone: 'pale' });
      if (r() > 0.17)
        kiosk(
          q.in(x, h - 0.1, dd / 2 + 0.35 - 1.1, (r() - 0.5) * 0.05),
          0.62 + 0.06 * (k % 2),
          k % 2 ? 'ogee' : 'point',
          k % 3 ? 'verd' : 'gold',
          'pale',
        );
    }
    for (const s of [-1, 1]) {
      q.put('pale', at(faces(1.1, h, 1.5, 'rlf'), s * ww * 0.28, h / 2, dd / 2 + 0.3));
      q.in(s * ww * 0.28, h, dd / 2 + 0.3).put('pale', spire(0.7, 3.8, 4));
    }
    y += h;
    ww = ww * 0.8;
    dd *= 0.92;
  }
  const top = b.in(0, y, -7);
  top.put('pale', mould(rect(ww + 1, dd), plinth(1.4, 0.5)));
  top.in(0, 1.4, 0).pair('verd', gored(4.6, 7.4, 16, 0.1, 0.7), gored(4.6, 7.4, 8, 0, 0.7, 6));
  top.put(
    'gold',
    at(
      turn(
        [
          [0, 0],
          [0.9, 0.1],
          [0.4, 0.8],
          [1.1, 1.8],
          [0.35, 2.7],
          [0.16, 5.4],
          [0, 5.6],
        ],
        16,
      ),
      0,
      8.6,
      0,
    ),
  );
}
// left, a tower still standing; right, one that isn't. Each part is only drawn when it is in sight
export const gate = [front, storeys, (b) => tower(b.in(-41, 0, -6)), (b) => fallen(b.in(41, 0, -6))];
function tower(b) {
  b.put(
    'sand',
    mould(rect(17, 17), [
      [1.2, 0],
      [1.2, 1.4],
      [0.6, 2],
      [0, 22],
    ]),
  );
  b.put('pale', mould(rect(17, 17), cornice(1.6, 1.0)).translate(0, 22, 0));
  for (let i = 0; i < 4; i++) {
    const f = b.in(0, 0, 0, (i * Math.PI) / 2);
    niche(f.in(0, 0, 8.3), 'point', -4, 5, 3, 11, { ring: 0.35, deep: 0.4 });
    niche(f.in(0, 0, 8.3), 'point', 4, 5, 3, 11, { ring: 0.35, deep: 0.4 });
    for (const x of [-4, 4])
      f.in(x, 5, 8.7).pair('pale', tracery(3, 11, { t: 0.16 }), tracery(3, 11, { t: 0.16, plain: true }));
  }
  let y = 23.6,
    s = 15.4;
  for (let i = 0; i < 4; i++) {
    const h = 8 - i * 0.7;
    b.put(
      'conc',
      mould(rect(s, s), [
        [0, i ? y - 1.5 : y], // down into the roof below, or light comes through
        [0, y + h],
      ]),
    );
    for (let k = 0; k < 4; k++) {
      const f = b.in(0, y, 0, (k * Math.PI) / 2);
      for (const x of [-0.3, 0, 0.3])
        niche(f.in(0, 0, s / 2 - 0.1), 'foil', x * s, 1.5, s * 0.17, h - 3.4, { stone: 'pale' });
    }
    b.in(0, y + h - 1.6, 0).near.put('wood', brackets(s, s, 1.4, { gap: 1.5, out: 1.4 }));
    roof(b.in(0, y + h - 0.4, 0), s, s, { over: 3.2, rise: 2.6, curl: 1.3, topw: 0.74 });
    y += h + 1.4;
    s *= 0.86;
  }
  roof(b.in(0, y, 0), s, s, { over: 2.4, rise: 7, curl: 1.4, topw: 0.04, sag: 1.9 });
  b.in(0, y, 0).put(
    'gold',
    at(
      turn(
        [
          [0, 0],
          [0.8, 0.1],
          [0.3, 0.8],
          [0.9, 1.6],
          [0.25, 2.4],
          [0.12, 5],
          [0, 5.2],
        ],
        14,
      ),
      0,
      6.8,
      0,
    ),
  );
}
function fallen(b) {
  b.put(
    'sand',
    mould(rect(17, 17), [
      [1.2, 0],
      [1.2, 1.4],
      [0.6, 2],
      [0.2, 14],
    ]),
  );
  for (let i = 0; i < 4; i++) {
    const f = b.in(0, 14, 0, (i * Math.PI) / 2);
    const wall = (plain) =>
      ragged(17, 1.6, 13, 4 + i, {
        plain,
        keep: (x) => (i === 0 ? 1.15 - x * 0.75 : i === 3 ? 1.2 : 0.7),
      });
    f.in(0, 0, 7.6).pair('sand', wall(false), wall(true));
  }
  niche(b.in(0, 0, 8.6), 'point', 0, 3, 5, 9.4, { ring: 0.4, deep: 0.4 });
  b.in(0, 3, 9).pair(
    'pale',
    tracery(5, 9.4, { t: 0.2, lights: 3 }),
    tracery(5, 9.4, { t: 0.2, lights: 3, plain: true }),
  );
  b.in(0, 13.4, 0).put('brick', at(box(13, 1, 13), 0, 0, 0));
}
