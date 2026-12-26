/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Ten small houses, each one built as a letter. A letter is a floor plan stood on its end: walls you can knock on, rooms you can look into.
import { HIGH, WIDE, plan } from '../art/letters.js';
import { P } from '../art/paints.js';
import { aerial, chimney, dish, door, lantern, pane, pot } from '../art/parts.js';
import { clump, flower, hang, mushroom, shrub } from '../art/plants.js';
import { hash } from '../art/sheet.js';
import { STUFF, tiles } from '../art/stuff.js';

const DEEP = 8; // how far a house goes back
const RISE = 0.42;
const EAVES = 5;

const ROOFS = {
  tile: tiles(P.tile, 4),
  slate: tiles(P.dusk, 3.8),
  teal: tiles(P.teal, 3),
  moss: (x, y, s) => [P.grass, 4.4 + (hash(x, y, s) - 0.5) * 2],
};

// the side wall and the roof, seen a little from the right
function depth(sheet, on, stuff, roof, seed) {
  for (let y = -16; y < HIGH; y++)
    for (let x = 0; x < WIDE + DEEP; x++) {
      if (on(x, y)) continue;
      for (let k = 1; k <= DEEP; k++) {
        const [u, v] = [x - k, Math.round(y + k * RISE)];
        if (!on(u, v)) continue;
        if (on(u, v - 1) || v >= HIGH - 1) {
          const [paint, light] = stuff(x, y + Math.round(k * RISE), seed + 3);
          sheet.put(x, y, paint, light - 1.9 - k * 0.12, 0.9, 0);
        } else {
          const [paint, light] = roof(x, y * 2, seed);
          sheet.put(x, y, paint, light + 0.5 - k * 0.1, 0.1, -1);
        }
        break;
      }
    }
}

function walls(sheet, on, stuff, seed) {
  for (let y = -16; y < HIGH; y++)
    for (let x = 0; x < WIDE; x++) {
      if (on(x, y) !== 1) continue;
      let [paint, light] = stuff(x, y, seed);
      const [l, r, u, d] = [on(x - 1, y), on(x + 1, y), on(x, y - 1), on(x, y + 1)];
      if (l !== 1) light += 1.1;
      if (r !== 1) light -= 1.3;
      if (d !== 1 && y < HIGH - 1) light -= 1.6;
      if (u === 2) light += 0.9;
      if (y > HIGH - 7) light -= (y - HIGH + 7) * 0.16;
      sheet.put(x, y, paint, light, l !== 1 ? -0.7 : r !== 1 ? 0.7 : 0, d !== 1 ? 0.6 : 0);
    }
}

// a roof along every top edge, hanging over a little, with the wall in its shadow
function eaves(sheet, on, roof, seed) {
  for (let x = -1; x <= WIDE; x++) {
    const u = Math.min(WIDE - 1, Math.max(0, x));
    for (let y = -16; y < HIGH; y++) {
      if (on(u, y) !== 1 || on(u, y - 1) !== 0) continue;
      for (let j = 0; j < EAVES; j++) {
        const [paint, light] = roof(x, j + 1, seed);
        sheet.put(
          x,
          y - 1 + j,
          paint,
          light + (j === 0 ? 1.2 : 0) - (j === EAVES - 1 ? 1.4 : 0),
          0,
          j === 0 ? -0.9 : -0.2,
        );
      }
      for (let j = 0; j < 3; j++)
        if (on(u, y + EAVES - 1 + j) === 1) sheet.shade(x, y + EAVES - 1 + j, -1.7 + j * 0.5);
    }
  }
}

// the room behind a hole in a letter: one lamp, and everything in it has two looks
function room(sheet, lamps, on, look, seed) {
  let [x0, y0, x1, y1] = [99, 99, -99, -99];
  for (let y = -16; y < HIGH; y++)
    for (let x = 0; x < WIDE; x++)
      if (on(x, y) === 2)
        [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
  if (x1 < x0) return null;
  const mid = (x0 + x1) >> 1;
  const lamp = lamps.add('room', [[mid, y0 + 8, 40, 2.4, 0]]);
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      if (on(x, y) !== 2) continue;
      const d = Math.hypot(x - mid, (y - y0 - 7) * 0.9);
      const board = (x - x0) % 5 === 4 ? -0.9 : 0;
      const floor = y > y1 - 3;
      const edge = on(x, y - 1) === 1 || on(x - 1, y) === 1 ? -1.4 : 0;
      lamps.put(
        lamp,
        x,
        y,
        [P.wood, floor ? 1.6 : 0.9 + board * 0.5],
        floor ? [P.wood, 6.4 - d * 0.08] : [P.lamp, 5.2 - d * 0.16 + board + edge],
      );
    }
  look({ sheet, lamps, lamp, x0, y0, x1, y1, mid, seed });
  // the lamp itself, on its wire
  sheet.line(mid, y0, mid, y0 + 3, P.wood, 1.4);
  lamps.box(lamp, mid - 3, y0 + 4, 7, 1, [P.tile, 2.4], [P.tile, 5.4]);
  lamps.box(lamp, mid - 2, y0 + 3, 5, 1, [P.tile, 2], [P.tile, 4.6]);
  lamps.box(lamp, mid - 2, y0 + 5, 5, 1, [P.ink, 3], [P.lamp, 7.9]);
  return lamp;
}

// one thing in a room, typed as rows: # is dark wood, + is lighter, . is nothing, * shines
const thing = ({ lamps, lamp }, x, y, rows) =>
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const look = {
        '#': [
          [P.wood, 0.4],
          [P.wood, 1.7],
        ],
        '+': [
          [P.wood, 1.2],
          [P.wood, 4.2],
        ],
        o: [
          [P.teal, 0.8],
          [P.teal, 3],
        ],
        r: [
          [P.rose, 0.6],
          [P.rose, 3.2],
        ],
        w: [
          [P.cream, 0.8],
          [P.cream, 6],
        ],
        '*': [
          [P.ink, 3.4],
          [P.glow, 4.4],
        ],
      }[row[i]];
      if (look) lamps.put(lamp, x + i, y - rows.length + 1 + j, ...look);
    }
  });

const ROOMS = {
  study: (r) => {
    thing(r, r.x0 + 1, r.y1, ['.....', '***..', '***..', '#+...', '########', '#......#', '#......#']);
    thing(r, r.x1 - 4, r.y1, [
      '+r+o+',
      '+r+o+',
      '#####',
      'o+rw+',
      'o+rw+',
      '#####',
      '+o+r+',
      '+o+r+',
      '#####',
    ]);
  },
  kitchen: (r) => {
    thing(r, r.x0 + 1, r.y1, ['..w...', '.www.+', '.www++', '########', '#+++++.#', '#+++++.#', '########']);
    thing(r, r.x1 - 5, r.y1 - 9, ['w.o.r', 'w.o.r', '#####']);
  },
  bed: (r) => {
    thing(r, r.x0 + 1, r.y1, [
      '#...........',
      '#ww.........',
      '#wwoooooooo#',
      '#ooooooooo+#',
      '############',
      '#..........#',
    ]);
    thing(r, r.x1 - 3, r.y0 + 8, ['ww.', '.ww', '.ww', 'ww.']);
  },
  plants: (r) => {
    thing(r, r.x0 + 1, r.y1, ['.o.o..o', 'ooo.oo.', '.oo..o.', '.rr.rr.', '#######', '.#...#.']);
    thing(r, r.x1 - 5, r.y1, ['+..', '+++++', '#+++#', '#...#', '#...#']);
  },
  music: (r) => {
    thing(r, r.x0 + 1, r.y1, [
      '.......+',
      '......+.',
      '.wwww+..',
      '.w##w...',
      '.wwww...',
      '########',
      '#......#',
      '#......#',
    ]);
    thing(r, r.x1 - 5, r.y1, ['.rr.', 'rrrr', 'r..r', '####']);
  },
};

// each house: what it is made of, what is behind its hole, where its windows are, and what else is on it
const STREET = [
  {
    stuff: 'timber',
    roof: 'tile',
    room: 'study',
    panes: [
      [4, 60, 7, 9, 0],
      [4, 19, 7, 8, 0],
    ],
    more: (h) => {
      chimney(h.sheet, 33, 0, 10);
      h.smoke(36, -13);
      door(h.sheet, 3, 88);
      h.ivy(46, 6, 16);
      h.ivy(1, 8, 30);
      pot(h.sheet, 21, 88, 3);
      lantern(h.sheet, h.lamps, 20, 58);
    },
  },
  {
    stuff: 'peach',
    roof: 'tile',
    room: 'plants',
    panes: [
      [4, 58, 7, 8, 1],
      [37, 66, 7, 9, 1],
      [4, 18, 7, 9, 1],
      [4, 74, 7, 7, 1],
    ],
    more: (h) => {
      aerial(h.sheet, 10, 0, 17);
      h.ivy(16, 52, 18);
      h.ivy(44, 48, 14);
      h.box(4, 68);
      h.box(37, 77);
    },
  },
  {
    stuff: 'stone',
    roof: 'slate',
    room: 'kitchen',
    panes: [
      [4, 32, 7, 9, 2],
      [37, 34, 7, 9, 2],
      [4, 72, 7, 8, 2],
      [37, 72, 7, 8, 2],
    ],
    more: (h) => {
      chimney(h.sheet, 36, 2, 13);
      h.smoke(39, -14);
      h.ivy(2, 20, 26);
      h.ivy(22, 64, 12);
      lantern(h.sheet, h.lamps, 24, 68);
      h.sheet.line(24, 64, 24, 67, P.wood, 3);
    },
  },
  {
    stuff: 'casing',
    roof: 'moss',
    panes: [
      [4, 50, 7, 9, 2, 1],
      [36, 20, 8, 7, 2, 1],
      [36, 70, 8, 8, 2],
      [4, 10, 7, 8, 2],
    ],
    more: (h) => {
      dish(h.sheet, 40, 0, 6, 4);
      stairs(h.sheet, 15, 26, 33, 68);
      door(h.sheet, 3, 88, 9, 15, P.tile);
      h.ivy(46, 4, 40);
      h.ivy(3, 2, 12);
    },
  },
  {
    stuff: 'clay',
    roof: 'teal',
    room: 'bed',
    panes: [
      [4, 34, 7, 8, 0],
      [37, 32, 7, 9, 0],
      [4, 72, 7, 9, 0],
      [37, 72, 7, 9, 0],
    ],
    more: (h) => {
      vane(h.sheet, 24, -11);
      h.ivy(44, 18, 36);
      h.ivy(25, 64, 9);
      h.box(4, 82);
    },
  },
  {
    stuff: 'iron',
    roof: 'tile',
    panes: [
      [4, 12, 7, 8, 1],
      [37, 12, 7, 8, 1],
      [20, 72, 8, 8, 1],
      [11, 36, 6, 7, 1],
    ],
    more: (h) => {
      aerial(h.sheet, 5, 0, 22, true);
      h.ivy(12, 34, 30);
      h.ivy(42, 6, 18);
      legs(h.sheet);
      lantern(h.sheet, h.lamps, 24, 34);
      h.sheet.line(9, 26, 39, 26, P.wood, 4);
      h.sheet.line(24, 26, 24, 32, P.wood, 3);
    },
  },
  {
    stuff: 'brick',
    roof: 'slate',
    panes: [
      [4, 24, 7, 9, 0],
      [4, 50, 7, 9, 0],
      [22, 77, 7, 7, 0],
      [36, 60, 7, 8, 0],
    ],
    more: (h) => {
      chimney(h.sheet, 14, 0, 12);
      h.smoke(17, -15);
      balcony(h.sheet, 17, 41);
      h.ivy(3, 8, 20);
      h.ivy(45, 24, 12);
      h.ivy(18, 74, 0);
      pot(h.sheet, 20, 74, 8);
      lantern(h.sheet, h.lamps, 21, 22);
      h.sheet.line(21, 14, 21, 21, P.wood, 3);
    },
  },
  {
    stuff: 'casing',
    roof: 'tile',
    room: 'music',
    panes: [
      [4, 32, 7, 9, 1],
      [37, 34, 7, 8, 1],
      [4, 70, 7, 9, 1],
      [37, 70, 7, 9, 1],
    ],
    more: (h) => {
      chimney(h.sheet, 8, 5, 14);
      h.smoke(11, -12);
      h.ivy(46, 18, 26);
      h.box(37, 80);
      h.box(4, 80);
      h.sheet.line(24, 64, 24, 67, P.wood, 3);
      lantern(h.sheet, h.lamps, 24, 68);
    },
  },
  {
    stuff: 'slats',
    roof: 'moss',
    room: 'study',
    panes: [
      [4, 58, 7, 9, 0],
      [37, 68, 7, 9, 0],
      [4, 18, 7, 8, 0],
    ],
    more: (h) => {
      dish(h.sheet, 12, 0, 5, 9);
      aerial(h.sheet, 34, 0, 12);
      h.ivy(2, 4, 14);
      h.ivy(40, 50, 12);
      door(h.sheet, 3, 88, 9, 14, P.rose);
    },
  },
  {
    stuff: 'timber',
    roof: 'teal',
    panes: [
      [4, 22, 7, 9, 1],
      [4, 46, 7, 9, 1],
      [20, 77, 8, 7, 1],
      [36, 62, 7, 8, 1],
    ],
    more: (h) => {
      balcony(h.sheet, 17, 41);
      h.ivy(44, 4, 22);
      h.ivy(2, 60, 20);
      lantern(h.sheet, h.lamps, 21, 22);
      h.sheet.line(21, 14, 21, 21, P.wood, 3);
      pot(h.sheet, 40, 41, 5);
      vane(h.sheet, 12, -1);
    },
  },
];

function stairs(sheet, x0, y0, x1, y1) {
  const n = x1 - x0;
  for (let i = 0; i <= n; i += 3) {
    const y = Math.round(y0 + ((y1 - y0) * i) / n);
    sheet.box(x0 + i - 3, y, 7, 1, P.wood, 5.6, 0, -0.9);
    sheet.box(x0 + i - 3, y + 1, 7, 1, P.wood, 2.4);
  }
}

function balcony(sheet, x, y) {
  sheet.box(x, y, 9, 2, P.wood, 5, 0, -0.8);
  sheet.box(x, y + 2, 9, 1, P.wood, 2);
  for (let i = 0; i < 9; i += 2) sheet.box(x + i, y - 5, 1, 5, P.wood, 4);
  sheet.box(x, y - 6, 9, 1, P.wood, 6, 0, -0.8);
}

function vane(sheet, x, y) {
  sheet.line(x, y, x, y - 10, P.metal, 4.4);
  sheet.line(x - 4, y - 8, x + 5, y - 8, P.metal, 5);
  sheet.stamp(x - 3, y - 14, ['a.....a', '.a.aaa.', '.aaaaab', '..aaa..', '..a.a..'], {
    a: [P.lamp, 4.6],
    b: [P.lamp, 6],
  });
  sheet.put(x + 5, y - 9, P.metal, 5);
  sheet.put(x + 5, y - 7, P.metal, 5);
}

function legs(sheet) {
  for (const [x0, x1] of [
    [16, 8],
    [31, 39],
  ]) {
    sheet.line(x0, 66, x1, HIGH, P.wood, 4.4, 2);
    sheet.line(x0 + 1, 67, x1 + 1, HIGH, P.wood, 2.4);
  }
  sheet.line(11, 80, 37, 80, P.wood, 4);
}

// build house number i as this letter, its left foot at x and its floor at y
export function house(sheet, lamps, letter, i, x, y) {
  const look = STREET[i % STREET.length];
  const seed = 11 + i * 17;
  const here = plan(letter);
  const seen = new Map();
  const on = (u, v) => {
    if (u < 0 || u >= WIDE || v < -16 || v >= HIGH) return 0;
    const k = u * 200 + v + 20;
    if (!seen.has(k)) seen.set(k, here(u, v));
    return seen.get(k);
  };
  const [stuff, roof] = [STUFF[look.stuff], ROOFS[look.roof]];
  sheet.from(x, y - HIGH);
  const puffs = [];
  const h = {
    sheet,
    lamps,
    smoke: (u, v) => puffs.push([x + u, y - HIGH + v]),
    ivy: (u, v, long) => {
      clump(sheet, u, v, 5.5, seed + u, { squash: 0.7 });
      if (long) hang(sheet, u, v + 2, long, seed + u + 1);
    },
    box: (u, v) => {
      sheet.box(u - 1, v + 1, 9, 2, P.tile, 3.4);
      for (let k = 0; k < 4; k++) flower(sheet, u + k * 2, v, k + i);
    },
  };
  depth(sheet, on, stuff, roof, seed);
  walls(sheet, on, stuff, seed);
  const rooms = room(sheet, lamps, on, ROOMS[look.room] || ROOMS.study, seed);
  eaves(sheet, on, roof, seed);
  const panes = look.panes
    .filter(
      ([u, v, w, t]) =>
        on(u, v) === 1 && on(u + w - 1, v + t - 1) === 1 && on(u + w - 1, v) === 1 && on(u, v + t - 1) === 1,
    )
    .map(([u, v, w, t, frame, cool], k) =>
      pane(sheet, lamps, u, v, w, t, { seed: seed + k * 5, frame, cool: !!cool }),
    );
  sheet.from(x, y - HIGH);
  look.more(h);
  // the foot of the house, in the grass
  for (let u = -2; u < WIDE + 4; u += 5)
    if (hash(u, 2, seed) > 0.45) shrub(sheet, u, HIGH + 1, 2 + hash(u, 3, seed) * 3, seed + u);
  if (i % 3 === 1) mushroom(sheet, WIDE - 6, HIGH, true);
  sheet.from(0, 0);
  return { letter, x, y, panes, room: rooms, puffs };
}
