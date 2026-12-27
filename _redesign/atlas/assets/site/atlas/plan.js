/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything lies on the sheet. One unit is a quarter of a height cell; on a wide window one unit is about one pixel, on a phone it is less than half.
import { write } from '../kit/strokes.js';
import { clamp } from '../kit/shape.js';
import words from '../words.js';
const [first, ...family] = words.name.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase().split(' '),
  last = family.join(' ');
const PROJECT = (words.project || 'Search').toUpperCase(); // the range by the talks is named after the work
const width = (t, h, gap) => write([t], { height: h, gap }).box.w;
export function plan(W, H) {
  const small = W < 700 || H > W * 1.05,
    k = small ? W / 975 : Math.min(W / 1440, Math.max(H / 660, W / 1920)),
    Hu = H / k,
    Wu = W / k,
    SW = small ? 1320 : Math.max(1920, Math.ceil(Wu / 4) * 4),
    M = small ? 34 : 46,
    top = small ? 128 : Math.max(62, 54 / k),
    rim = small ? 10 : 14,
    vx = small ? -34 : Wu > 1500 ? Math.min(-60, (SW - Wu) / 2) : -60,
    L = {};
  const put = (id, x, y, w, o = {}) => {
      L[id] = { x, y, w, ...o };
    },
    P = { cell: 4, small };
  let B, C, D, E, F, G, SH;
  const fit = (t, room, h, half, gap) => {
    const w0 = width(t, h, gap);
    return { t: [t], h, half, gap, sx: (room - half * 2) / w0, w: room };
  };
  if (!small) {
    const f = clamp((Hu - top - rim - 92) / 716, 0.68, 1.3),
      h = 236 * f,
      half = 47 * Math.min(1.08, Math.sqrt(f)),
      a = fit(first, 1300, h, half, 0.27),
      y1 = 16 + half + h / 2,
      y2 = y1 + h + half * 2 + 6,
      w = width(last, h, 0.27) * a.sx + half * 2;
    B = Math.ceil((y2 + h / 2 + half + 120) / 4) * 4;
    a.x = 12 + 650;
    a.y = y1;
    const b = { ...a, t: [last], x: 12 + w / 2, y: y2 },
      bx = Math.min(12 + w + 26, 940);
    P.name = {
      box: [0, 0, SW, B],
      lines: [a, b],
      sea: [
        [bx + 262, y2 + 20 * f, 300, 172 * f],
        [SW / 2, B + 34, SW * 0.8, 116],
      ],
      hills: [
        [1590, y1 + 10, 190, 190 * f],
        [1720, y2 - 20, 190, 160 * f],
      ],
    };
    put('hello', bx + 44, y2 - 122 * f, Math.min(400, 1366 - bx - 44));
    put('rose', k < 0.93 ? 1494 : bx + 326, y2 + 108 * f, 0);
    put('word', 64, B + 48, 900);
    P.word = { box: [0, B, 1480, B + 660], x: 706, y: B + 400, room: 1232, high: 236, half: 45 };
    P.hello = { t: ['HELLO'], x: 1690, y: B + 330, h: 104 };
    C = B + 700;
    P.vol = [300, C + 350, 250];
    put('studio', 596, C + 44, 354);
    put('game', 1000, C + 44, 344);
    P.isle = { x: 1190, y: C + 672, r: 116, box: [1010, C + 530, 1374, C + 816] };
    P.slots = [
      [672, C + 440],
      [816, C + 424],
      [960, C + 442],
      [1104, C + 426],
      [1248, C + 440],
    ];
    P.half = 63;
    P.floe = [960, C + 462, 500, 250];
    P.dog = [1120, C + 416, 742, C + 612];
    D = C + 940;
    E = D;
    put('work', 60, E + 184, 430);
    const T = [
      [735, E + 215],
      [1016, E + 372],
      [742, E + 610],
    ];
    F = E + 940;
    const Q = [
      [120, F + 90],
      [560, F + 210],
      [150, F + 430],
      [700, F + 520],
      [1050, F + 690],
    ];
    put('posts', 1050, F + 92, 330);
    G = F + 900;
    const S = [
      [120, G + 150],
      [420, G + 260],
      [712, G + 130],
      [990, G + 262],
      [1284, G + 140],
    ];
    put('links', 64, G + 470, 430);
    SH = Math.ceil((G + 640) / 4) * 4;
    P.places = { talk: T, post: Q, stop: S };
    T.forEach((p, i) => put('talk' + i, p[0] + 26, p[1] - 22, 316));
    Q.forEach((p, i) => put('post' + i, p[0] + 22, p[1] - 20, 300));
    S.forEach((p, i) => put('stop' + i, p[0] - 75, p[1] + 20, 150));
    const flat = (l, r, w) =>
      l.flatMap((p) => [
        [p[0], p[1], r],
        [p[0] + w, p[1] + 10, r],
        [p[0] + w * 2, p[1] + 20, r],
      ]);
    P.land = {
      box: [0, E - 60, SW, SH],
      sea: [
        [SW / 2, E - 90, SW, 130],
        [270, E + 320, 310, 205],
        [1220, F + 190, 270, 170],
        [500, G + 610, 1100, 190],
      ],
      hills: [
        [1600, E + 430, 300, 380, 1],
        [430, E + 780, 440, 190, 0.9],
        [1120, E + 740, 280, 190, 0.85],
        [390, F + 330, 330, 190, 0.8],
        [900, F + 330, 160, 230, 0.9],
        [1620, F + 420, 280, 420, 1],
        [430, F + 700, 420, 160, 0.85],
        [1500, G + 280, 330, 170, 0.7],
      ],
      flat: [...flat(T, 84, 130), ...flat(Q, 74, 120), ...flat(S, 92, 0)],
      lakes: [
        [950, E + 520, 74, 1.7],
        [1290, E + 540, 40, 1.4],
        [330, F + 560, 66, 1.6],
      ],
      roads: [],
    };
    P.names = [
      [
        PROJECT,
        [
          [70, E + 790],
          [440, E + 726],
          [850, E + 800],
        ],
        38,
        'land',
      ],
      [
        'RUBY HILLS',
        [
          [190, F + 366],
          [420, F + 290],
          [690, F + 372],
        ],
        32,
        'land',
      ],
      [
        'ICE SEA',
        [
          [600, C + 590],
          [780, C + 616],
          [960, C + 590],
        ],
        26,
        'water',
      ],
      [
        'LOW WATER ONLY',
        [
          [1540, B + 470],
          [1690, B + 490],
          [1840, B + 460],
        ],
        17,
        'water',
      ],
    ];
    P.ship = [
      [200, B + 640],
      [760, B + 672],
      [1300, B + 664],
      [1660, B + 620],
      [1790, C + 240],
      [1700, C + 560],
      [1540, C + 300],
      [1400, C - 24],
      [860, B + 690],
    ];
    P.whale = [380, C + 742];
    P.light = [1660, C + 760];
  } else {
    const f = clamp((Hu - top - 340) / 1640, 0.62, 1.15),
      h1 = 328 * Math.min(1, f * 1.05),
      h2 = 424 * f,
      a = fit(first, 892, h1, 33, 0.34),
      b = fit(last, 900, h2, 50, 0.29);
    b.sx = Math.min(b.sx, 1.35);
    b.w = width(last, h2, 0.29) * b.sx + 100;
    a.x = 462;
    a.y = 40 + 34 + h1 / 2;
    b.x = 10 + b.w / 2;
    b.y = a.y + h1 / 2 + 34 + 26 + 50 + h2 / 2;
    const e = b.y + h2 / 2 + 54;
    B = Math.ceil(Math.max(e + 640, Hu - top - 250) / 4) * 4;
    P.name = {
      box: [0, 0, SW, B],
      lines: [a, b],
      sea: [[470, (e + B) / 2 + 44, 1100, (B - e) / 2 + 26]],
      hills: [
        [1140, a.y + 60, 150, 260],
        [1120, b.y + 40, 150, 200],
      ],
    };
    put('hello', 44, e + 124, 850);
    put('rose', 1130, e + 400, 0);
    put('word', 44, B + 40, 840);
    P.word = { box: [0, B, 960, B + 960], x: 452, y: B + 640, room: 880, high: 300, half: 44 };
    P.hello = { t: ['HELLO'], x: 1130, y: B + 500, h: 100 };
    C = B + 990;
    P.vol = [292, C + 214, 216];
    P.isle = { x: 760, y: C + 270, r: 118, box: [592, C + 100, 936, C + 450] };
    put('studio', 44, C + 470, 850);
    P.slots = [
      [116, C + 1062],
      [286, C + 1048],
      [456, C + 1064],
      [626, C + 1050],
      [796, C + 1062],
    ];
    P.half = 74;
    P.floe = [470, C + 1080, 700, 230];
    P.dog = [716, C + 1040, 852, C + 1404];
    P.row = [800, C + 62];
    put('game', 44, C + 1194, 800);
    D = C + 1770;
    E = D;
    put('work', 44, E + 170, 850);
    const T = [
      [70, E + 900],
      [150, E + 1370],
      [70, E + 1820],
    ];
    F = E + 2210;
    const Q = [0, 1, 2, 3, 4].map((i) => [i % 2 ? 170 : 70, F + 480 + i * 360]);
    put('posts', 44, F + 50, 700);
    G = F + 2260;
    const S = [
      [150, G + 170],
      [560, G + 330],
      [190, G + 560],
      [640, G + 720],
      [270, G + 960],
    ];
    put('links', 44, G + 1230, 850);
    SH = Math.ceil((G + 1640) / 4) * 4;
    P.places = { talk: T, post: Q, stop: S };
    T.forEach((p, i) => put('talk' + i, p[0] + 40, p[1] - 40, 740));
    Q.forEach((p, i) => put('post' + i, p[0] + 36, p[1] - 38, 660));
    S.forEach((p, i) => put('stop' + i, p[0] + 34, p[1] - 56, 300));
    const flat = (l, r, w) =>
      l.flatMap((p) => [
        [p[0], p[1], r],
        [p[0] + w, p[1] + 26, r],
        [p[0] + w * 2, p[1] + 40, r],
        [p[0] + w * 3, p[1] + 40, r],
      ]);
    P.land = {
      box: [0, E - 60, SW, SH],
      sea: [
        [480, E + 330, 1100, 330],
        [420, F + 160, 620, 190],
        [480, G + 1450, 1200, 330],
      ],
      hills: [
        [1080, E + 1000, 260, 420, 1],
        [520, E + 1185, 420, 90, 0.9],
        [560, E + 1660, 460, 90, 0.9],
        [960, E + 1800, 300, 260, 1],
        [1130, F + 600, 230, 460, 1],
        [600, F + 680, 420, 90, 0.9],
        [520, F + 1030, 420, 90, 0.9],
        [600, F + 1400, 420, 90, 0.9],
        [520, F + 1750, 420, 90, 0.9],
        [1120, F + 1500, 240, 600, 1],
        [420, G + 10, 420, 90, 0.8],
        [1080, G + 640, 260, 420, 1],
      ],
      flat: [...flat(T, 120, 190), ...flat(Q, 116, 180), ...flat(S, 120, 60)],
      lakes: [
        [820, E + 1500, 70, 1.6],
        [640, G + 520, 60, 1.6],
      ],
      roads: [],
    };
    P.names = [
      [
        PROJECT,
        [
          [80, E + 1212],
          [460, E + 1160],
          [860, E + 1216],
        ],
        52,
        'land',
      ],
      [
        'RUBY HILLS',
        [
          [120, F + 1035],
          [460, F + 980],
          [800, F + 1040],
        ],
        48,
        'land',
      ],
      [
        'LOW WATER ONLY',
        [
          [990, B + 630],
          [1130, B + 650],
          [1280, B + 620],
        ],
        17,
        'water',
      ],
    ];
    P.ship = [
      [200, B + 900],
      [700, B + 930],
      [980, C - 30],
      [1160, C + 300],
      [1150, C + 900],
      [1180, C + 1500],
      [1070, C + 1000],
      [1090, C + 100],
    ];
    P.whale = [1100, C + 640];
    P.light = [1130, C + 1240];
  }
  const { talk: T, post: Q, stop: S } = P.places;
  P.land.roads = [
    [T[0], T[1]],
    [T[1], T[2]],
    [T[2], Q[0]],
    [Q[0], Q[1]],
    [Q[1], Q[2]],
    [Q[1], Q[3]],
    [Q[3], Q[4]],
    [Q[4], S[2]],
    ...S.slice(1).map((s, i) => [S[i], s]),
  ];
  P.rail = 8;
  P.land.towns = [
    ...T.map((p) => [...p, small ? 110 : 64]),
    ...Q.map((p) => [...p, small ? 90 : 50]),
    ...S.map((p) => [...p, small ? 60 : 34]),
  ];
  P.gw = SW / 4;
  P.gh = SH / 4;
  const stops = [
    -top - rim,
    B - (small ? 60 : 40),
    C - (small ? 60 : 20),
    E - (small ? 60 : 20),
    F - (small ? 80 : 40),
    G - (small ? 90 : 10),
  ];
  return {
    P,
    L,
    k,
    small,
    W,
    H,
    Wu,
    Hu,
    SW,
    SH,
    M,
    top,
    rim,
    vx,
    stops,
    tail: small ? 330 : 130,
    sheet: [-M, -top, SW + M, SH + M],
    fold: small ? [(SW + M * 2) / 3, 1000] : [(SW + M * 2) / 5, 640],
  };
}
// how a typed word is set: as big as the open sea allows
export function setting(t, z) {
  const one = [t],
    words = t.split(' '),
    two =
      words.length > 1 && t.length > 9
        ? (() => {
            let best = null;
            for (let i = 1; i < words.length; i++) {
              const a = words.slice(0, i).join(' '),
                b = words.slice(i).join(' '),
                d = Math.max(a.length, b.length);
              if (!best || d < best[1]) best = [[a, b], d];
            }
            return best[0];
          })()
        : null;
  let out = null;
  for (const l of [one, two]) {
    if (!l) continue;
    const gap = 0.27,
      w = write(l, { height: 1, gap, lead: 1.42 }).box.w,
      h = Math.min(z.high / (l.length > 1 ? 1.55 : 1), z.room / (w + 0.4)),
      half = Math.min(z.half, h * 0.19),
      sx = Math.min(1.25, (z.room - half * 2) / (w * h));
    if (!out || h > out.h * 0.85) out = { t: l, h, half, gap, sx, lead: 1.42 };
  }
  return out;
}
