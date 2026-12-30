/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's stop: the armourer's corner. Botch has made a mask of himself and it is nearly right; Fetch has been dressed for battle;
// the studio's mark is the sign over the bench, and its fuse is real. The helmet wears the crest of the app that is being shown.
// This file builds it; what happens here is in studio.js.
import * as T from '../kit/three.min.js';
import { whole } from '../kit/detail.js';
import { at, ball, box, can, join, pipe, turn, V } from '../kit/geo.js';
import { GLYPH } from '../kit/strokes.js';
import { loops } from '../marks.js';
import { before, guest, tiles } from '../speller.js';
import { botch, dog } from './crew.js';
import { helmet, stand } from './helmet.js';
import { mark } from './mark.js';
import { mask } from './mask.js';
import { Mirror } from './mirror.js';
import { fade } from './name.js';
import { Spring } from './spring.js';
import { beam, clothed, cord, gilded, ironed, lacquered, matter, TONE, wooden } from './matter.js';

export const FLOOR = -330; // the platform he works on
const RAIL = 452; // the rail the tags hang from
const CORD = 92; // how much cord a tag hangs by
const CHEST = 128; // the box the helmet stands on
const STAND = 176 + CHEST;
const HAT = { x: 172, z: -130 };
const BENCH = -330;
const SIGN = { x: -462, y: 74, z: -330, wide: 214 };
const CREST = 178; // how high a crest is
const PEGS = { x: 452, y: 232, z: -398, step: 106, room: 520 }; // where the crests wait that nobody is wearing
export const PIN = { x: HAT.x, y: FLOOR + STAND + 14 + 34, z: HAT.z + 128 }; // the peg over the visor
const SPREAD = 860; // the most room the tags may take
const TAG = { wide: 88, high: 122 };

// a letter in raised gold, on a tag of red or black lacquer
function tag(letter, i, k) {
  const g = new T.Group(),
    [w, strokes] = GLYPH[letter] ?? GLYPH.O,
    wide = TAG.wide * k,
    high = TAG.high * k,
    H = high * 0.52,
    W = Math.min(w * H, wide * 0.6),
    y0 = -CORD - high * 0.55;
  const lines = strokes.map((s) =>
    gilded(
      pipe(
        s.map(([x, y]) => V((x / w - 0.5) * W, y0 + (y - 0.5) * H, 7)),
        4.6 * k,
        8,
        Math.max(8, s.length * 4),
      ),
    ),
  );
  const tone = i % 2 ? TONE.black : TONE.red;
  return {
    group: g,
    pieces: [
      lacquered(at(box(wide, high, 11, 5, 4), 0, -CORD - high / 2, 0), tone, 0.36),
      gilded(at(box(wide * 0.86, 1.6, 1, 0.4), 0, -CORD - high * 0.965, 6)),
      gilded(
        at(
          turn(
            [
              [3.4, 0],
              [8, 0],
              [8.6, 1.4],
              [3.4, 1.8],
            ],
            24,
          ),
          0,
          -CORD - 13 * k,
          5.4,
          Math.PI / 2,
        ),
      ),
      ...lines,
      cord([V(0, -CORD - 12 * k, 9), V(-5, -CORD + 14, 5), V(-2, -40, 2), V(0, 4, 8)], 2.6, '#b8521d'),
      cord([V(0, -CORD - 12 * k, 9), V(6, -CORD + 12, 5), V(3, -44, 2), V(0, 4, 8)], 2.6, '#b8521d'),
      clothed(at(ball(6, 12, 9), 0, -CORD + 20, 5, 0, 0, 0, [1.2, 0.8, 0.9]), '#b8521d'),
    ],
  };
}
// a toggle carved from ivory: the game's own penguin, on the end of the rail while his game is on show
function toggle() {
  return [
    cord([V(0, 8, 0), V(2, -40, 3), V(0, -86, 0)], 2.4, TONE.indigo),
    lacquered(at(ball(1, 24, 18), 0, -118, 0, 0, 0, 0, [23, 32, 20]), TONE.black, 0.2),
    lacquered(at(ball(1, 24, 18), 0, -122, 6, 0, 0, 0, [18, 26, 16]), TONE.ivory, 0.2),
    lacquered(at(ball(1, 20, 14), 0, -92, 1, 0, 0, 0, [17, 16, 16]), TONE.black, 0.2),
    lacquered(at(new T.ConeGeometry(5, 14, 12), 0, -94, 20, Math.PI / 2), TONE.orange, 0.2),
    ...[-1, 1].flatMap((s) => [
      lacquered(at(ball(4.4, 12, 9), s * 7, -87, 13), TONE.ivory, 0.2),
      lacquered(at(ball(2, 10, 8), s * 7.4, -87, 17), TONE.screen, 0.1),
      lacquered(at(ball(1, 14, 10), s * 9, -150, 7, 0, 0, 0, [8, 4, 12]), TONE.orange, 0.2),
    ]),
  ];
}

// a chopping block with a stake to hammer on, tools, and a mug that has gone cold twice today
function bench() {
  const top = FLOOR + 150,
    list = [
      beam(at(can(92, 104, 150, 40), 0, FLOOR + 75, 0), TONE.pale),
      wooden(at(can(91, 92, 3, 40), 0, top + 1, 0), TONE.pale),
      ironed(
        at(
          turn(
            [
              [0, 0],
              [22, 0],
              [17, 10],
              [12, 40],
              [16, 62],
              [34, 72],
              [30, 88],
              [0, 94],
            ],
            28,
          ),
          -14,
          top,
          0,
        ),
      ),
    ];
  for (let i = 0; i < 5; i++)
    list.push(
      ironed(at(can(3.4, 2.2, 74 + i * 9, 10), 52 + i * 9 - 16, top + 6, 38 - i * 13, 1.45, i * 0.24, 0)),
    );
  const mug = [
    lacquered(
      at(
        turn(
          [
            [0, 0],
            [21, 0],
            [24, 3],
            [26, 52],
            [23.5, 52],
            [21, 8],
            [0, 6],
          ],
          36,
        ),
        -62,
        top + 2,
        40,
      ),
      TONE.black,
      0.12,
    ),
    lacquered(at(can(22.6, 22.6, 1.5, 30), -62, top + 45, 40), '#2a1208', 0.1),
    gilded(
      at(
        turn(
          [
            [25.4, 51],
            [26.6, 52],
            [25.4, 53.4],
            [23.6, 52],
          ],
          36,
        ),
        -62,
        top + 2,
        40,
      ),
    ),
    lacquered(
      pipe(
        [V(-87, top + 44, 44), V(-105, top + 40, 48), V(-106, top + 18, 48), V(-86, top + 14, 44)],
        4.2,
        10,
        20,
      ),
      TONE.black,
      0.12,
    ),
  ];
  return [...list, ...mug];
}

// a low chest of black lacquer with gilt corners, its top at y = 0
const chest = () => [
  lacquered(at(box(236, CHEST, 200, 6, 3), 0, -CHEST / 2, 0), TONE.black, 0.12),
  ...[-1, 1].flatMap((s) =>
    [-1, 1].map((k) => gilded(at(box(34, 20, 3, 1, 1), s * 102, -CHEST / 2 + k * (CHEST / 2 - 14), 100))),
  ),
];

// A folding crest guard. The lacquer changes colour where each rib catches the light.
// Model it once, with all the gold leaf, and hinge it on the helmet behind the cut-out.
function guard() {
  const ribs = 16,
    a = (i) => (i / ribs - 0.5) * 2.24,
    point = (i, r, z) => V(Math.sin(a(i)) * r, Math.cos(a(i)) * r, z);
  const parts = [];
  for (let i = 0; i < ribs; i++) {
    const p = [point(i, 24, 0), point(i, 300, 0), point(i + 1, 300, 0), point(i + 1, 24, 0)];
    const shape = new T.Shape(p.map(({ x, y }) => new T.Vector2(x, y)));
    parts.push(
      lacquered(
        new T.ExtrudeGeometry(shape, { depth: 2, bevelEnabled: false }),
        i % 2 ? TONE.indigo : TONE.black,
        0.33,
      ),
    );
  }
  for (let i = 0; i <= ribs; i++) {
    const edge = i === 0 || i === ribs;
    parts.push(
      gilded(pipe([point(i, 22, 1), point(i, edge ? 306 : 300, 1)], edge ? 3 : 0.9, 6, 1), TONE.copper),
    );
  }
  for (const r of [285, 299]) {
    const rim = Array.from({ length: ribs + 1 }, (_, i) => point(i, r, 3));
    parts.push(gilded(pipe(rim, r === 285 ? 1.2 : 3, 6, ribs * 2)));
  }
  return join(parts);
}

// an app's picture as a crest: gilt copper, thick at the rim, with the tongue that goes behind the peg of a helmet
function crestOf(app) {
  const lines = loops(app, 2.4).map((l) => ({
    l,
    area: l.reduce((a, [x, y], i) => a + x * l[(i + 1) % l.length][1] - l[(i + 1) % l.length][0] * y, 0),
  }));
  const inside = ([x, y], l) =>
    l.reduce((c, [ax, ay], i) => {
      const [bx, by] = l[(i + 1) % l.length];
      return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !c : c;
    }, false);
  // a line inside another is a hole in it, one inside that is solid again
  const deep = lines.map((a) => lines.filter((b) => b !== a && inside(a.l[0], b.l)).length),
    big = (l) => l.map(([x, y]) => new T.Vector2(x * CREST, y * CREST));
  const list = lines.flatMap(({ l }, i) => {
    if (deep[i] % 2) return [];
    const s = new T.Shape(big(l));
    lines.forEach(
      (b, j) => deep[j] === deep[i] + 1 && inside(b.l[0], l) && s.holes.push(new T.Path(big(b.l))),
    );
    return [
      gilded(
        at(
          new T.ExtrudeGeometry(s, {
            depth: 5,
            bevelEnabled: true,
            bevelThickness: 2.4,
            bevelSize: 1.8,
            bevelSegments: 3,
          }),
          0,
          CREST / 2,
          0,
        ),
      ),
      lacquered(
        at(new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }), 0, CREST / 2, -3.6),
        TONE.red,
      ),
    ];
  });
  return join([
    ...list,
    gilded(at(box(26, 46, 4, 1.6, 2), 0, -6, -4)),
    gilded(at(ball(4.6, 12, 8), 0, -14, 0)),
  ]);
}

export async function workshop(flame, x, apps) {
  const group = new T.Group(),
    stuff = matter(flame);
  group.position.x = x;
  const bot = botch(flame),
    pup = dog(flame),
    self = await mask(flame, 'self', {
      coat: 'orange',
      pegs: false,
      hair: { lip: { dye: 'black', y: -62 } },
    });
  bot.group.position.set(-112, FLOOR, 40);
  bot.group.rotation.y = 0.12;
  pup.group.position.set(392, FLOOR, 150);
  pup.group.rotation.y = -0.72;
  // the helmet, and every app's crest: one on it, the others on pegs along the wall behind
  const hat = new T.Group(),
    foot = new T.Mesh(whole([stand(STAND - CHEST), ...chest()]), stuff);
  hat.add(helmet(flame, { tone: '#241410', ear: TONE.orange, dye: (d) => fade(d), bare: true }));
  hat.position.set(HAT.x, FLOOR + STAND + 14, HAT.z);
  foot.position.set(HAT.x, FLOOR + CHEST, HAT.z);
  const fan = apps.length > (before ? 1 : 0) ? new T.Mesh(guard(), stuff) : null;
  if (fan) {
    fan.position.set(0, 34, 108);
    fan.visible = false;
    hat.add(fan);
  }
  const crests = apps.map((app, i) => {
    const mesh = new T.Mesh(crestOf(app), stuff),
      home = V(
        PEGS.x + (i - (apps.length - 1) / 2) * Math.min(PEGS.step, PEGS.room / apps.length),
        PEGS.y,
        PEGS.z,
      );
    group.add(mesh);
    return { app, mesh, home, on: new Spring({ stiff: 46, loss: 11.5, at: i ? 0 : 1 }) };
  });
  // the studio's mark is the sign over the bench. Its spark is a real fuse
  const { solid, spark, at: tip } = mark(SIGN.wide),
    sign = new T.Group(),
    star = new T.Mesh(spark, stuff),
    bow = cord(
      [
        V(-46, SIGN.wide - 6, 2),
        V(-24, SIGN.wide + 44, -4),
        V(0, SIGN.wide + 70, -10),
        V(24, SIGN.wide + 44, -4),
        V(46, SIGN.wide - 6, 2),
      ],
      3.4,
      '#8a4a1c',
    );
  sign.add(
    new T.Mesh(
      whole([
        ...solid,
        bow,
        beam(at(can(7, 9, 60, 16), 0, SIGN.wide + 62, -36, Math.PI / 2 - 0.12), TONE.pale),
      ]),
      stuff,
    ),
    star,
  );
  sign.position.set(SIGN.x, SIGN.y, SIGN.z);
  const pegs = crests.map((c) =>
    beam(at(can(5, 6.5, 44, 14), c.home.x, c.home.y + 4, c.home.z - 26, Math.PI / 2 - 0.12), TONE.pale),
  );
  const things = join([...bench().map((g) => at(g, BENCH, 0, 10)), ...pegs]);
  const mirror = new Mirror(flame, { wide: 1700, deep: 900, x: x + 40, y: FLOOR, z: 130 });
  // the rail, and the tags on it
  const rail = new T.Group(),
    hung = [],
    k = Math.min(1, SPREAD / (tiles.length * (TAG.wide + 14) || 1));
  if (tiles.length) {
    rail.add(
      new T.Mesh(
        whole([
          beam(at(can(7, 7, 980, 16), 0, RAIL, 0, 0, 0, Math.PI / 2), TONE.wood),
          ...[-1, 1].map((s) => gilded(at(ball(11, 16, 12), s * 492, RAIL, 0))),
        ]),
        stuff,
      ),
    );
    for (const { letter, i, late } of tiles) {
      const t = tag(letter, i, k);
      t.group.add(new T.Mesh(whole(t.pieces), stuff));
      t.group.position.set(0, RAIL, 0);
      rail.add(t.group);
      hung.push({
        group: t.group,
        i,
        late,
        swing: new Spring({ stiff: 58, loss: 1.7 }),
        place: new Spring({ stiff: 60, loss: 13 }),
        drop: new Spring({ stiff: 70, loss: 9, at: late ? 1 : 0 }),
      });
    }
    if (guest === 'fizz') {
      const g = new T.Group();
      g.add(new T.Mesh(whole(toggle()), stuff));
      g.position.set(455, RAIL, 0);
      rail.add(g);
      hung.push({
        group: g,
        toy: true,
        swing: new Spring({ stiff: 58, loss: 1.2 }),
        place: new Spring({ at: 455 }),
        drop: new Spring(),
      });
    }
  }
  rail.position.set(20, 0, 20);
  group.add(bot.group, pup.group, self.group, hat, foot, sign, new T.Mesh(things, stuff), rail);
  // where each tag hangs before and after: always in the middle of the rail
  const place = (n, snap) =>
    hung.forEach((t) => {
      if (t.toy) return;
      t.place.to = (t.i - (n - 1) / 2) * (TAG.wide + 14) * k;
      if (snap || t.drop.at > 0.9) t.place.snap();
    });
  place(before.length, true);
  return {
    group,
    bot,
    pup,
    self,
    hat,
    crests,
    fan,
    sign,
    star,
    mirror,
    rail,
    railAt: RAIL,
    hung,
    place,
    tip: tip.add(sign.position),
  };
}
