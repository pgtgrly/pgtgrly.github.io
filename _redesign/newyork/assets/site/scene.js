/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A walk through New York: a square at dusk after rain, a shop, the subway, a street in the snow, and the river at dawn.

import { start } from './kit/world.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { Stuff } from './city/stuff.js';
import { Signs } from './city/signs.js';
import { square } from './city/square.js';
import { Boards } from './city/boards.js';
import { Window, spot } from './city/shop.js';
import { station, Train, Rat } from './city/subway.js';
import { village, VX } from './city/village.js';
import { Touch } from './city/touch.js';
import { Noise } from './city/noise.js';
import { Water, motes } from './kit/nature.js';
import { bulbs, Cars, Crowd, steam, Birds, Flock } from './city/life.js';

const narrow = innerWidth < innerHeight * 0.9;
// everybody in the square, and everything on its roads
function evening(w, sq, { uL }) {
  const r = w.rand,
    G = sq.group,
    few = w.phone ? 0.6 : 1,
    cars = (w.cars = new Cars(w, G, uL, 40)),
    park = (w.parked = new Cars(w, G, uL, 30, true)),
    crowd = (w.crowd = new Crowd(w, G, uL, 46, { brolly: 1 }));
  for (const [lane, dir, n] of [
    [-29.4, -1, 5],
    [-26, -1, 5],
    [-22.8, -1, 4],
    [29.4, 1, 5],
    [26, 1, 5],
    [22.8, 1, 4],
  ])
    for (let i = 0; i < n; i++)
      cars.add(lane, dir < 0 ? 70 - i * 34 - r() * 14 : -190 + i * 46 + r() * 16, dir, {
        start: dir < 0 ? 92 : -260,
        end: dir < 0 ? -300 : 92,
        cab: r() < 0.55,
      });
  for (const x of [-31.4, -20.6, 20.6, 31.4])
    for (let z = -8; z > -82; z -= 6.2 + r() * 1.6)
      if (r() < 0.5 && !(x === -20.6 && z < -30 && z > -48)) park.add(x, z, x < 0 ? -1 : 1, { cab: false });
  park.draw();
  for (let i = 0; i < 34 * few; i++) {
    const k = i % 6,
      p = [
        [-17.4, -30, -17.4, 3, 2.2],
        [17.4, 3, 17.4, -86, 2.2],
        [-34.8, 40, -34.8, -86, 2.4],
        [34.8, 40, 34.8, -86, 2.4],
        [-13, 2.6, 13, 2.6, 1.6],
        [-17.4, -8, -17.4, 34, 2.6],
      ][k];
    crowd.add(p, { turn: k === 0, brolly: r() < 0.42 ? 1 : 0 });
  }
  const flock = (w.flock = new Flock(16, { mid: [-6, 12, 14], spread: 5, speed: 7, ring: 12, high: 8 })),
    birds = (w.birds = new Birds(w, 16, {
      span: 0.55,
      body: '#5e6674',
      wing: '#79808d',
      tip: '#22242a',
      long: 0.22,
    }));
  w.stuff.people(birds.mesh.material, uL);
  birds.mesh.castShadow = false;
  flock.all.forEach((b, i) => {
    const a = r() * 6.28,
      d = 1 + r() * 2.6;
    b.home = b.p.clone().set(-8.4 + Math.cos(a) * d * 1.5, 0.1, 17 + Math.sin(a) * d);
    b.p.copy(b.home);
    b.sat = 1;
    b.v.set(Math.cos(i * 3), 0, Math.sin(i * 3));
  });
  G.add(birds.mesh);
  G.add(
    (w.steam = steam(w, w.stackAt, { rise: 9, wide: 3, wind: [0.5, -0.2] })),
    steam(w, [-24.2, 0.1, -6], { n: 14, rise: 4, wide: 1.9, alpha: 0.22 }),
    steam(w, [25, 0.1, -20], { n: 14, rise: 5, wide: 2.2, alpha: 0.22 }),
  );
  sq.update = (dt) => {
    const c = w.t % 26,
      left = c < 15,
      right = c > 12 || c < 1;
    w.lightLeft = left;
    cars.update(dt, (q) => {
      const go = q.x < 0 ? left : right,
        line = q.x < 0 ? 12.5 : -4,
        d = (line - q.z) * q.dir;
      return go || d < 0 || d > 40 ? 99 : d;
    });
    crowd.update(dt);
    flock.update(dt, w.t);
    birds.begin();
    flock.draw(birds, 1.15);
    birds.end();
  };
}

// waiting on the platform, and walking home in the snow
function below(w, part, uL) {
  const c = (w.waiters = new Crowd(w, part.group, uL, 9)),
    r = w.rand;
  for (const [x, z, a] of [
    [-16.6, -101, -1],
    [-17.2, -107.5, -1],
    [-22.4, -112, -0.3],
    [-18.5, -114, -1],
    [-22.2, -121, -0.2],
    [-20.5, -133, -0.5],
    [-17.6, -128, -1],
    [-22.3, -139, 0],
  ])
    c.add([x, z, x, z + 1, 0, -5.5], { s: 0, stay: true, face: [-1, a * 0.4 + r() * 0.3] });
  const t = (w.train = new Train(w, part.group, uL)),
    rat = (w.rat = new Rat(w, part.group, uL));
  part.update = (dt) => {
    t.update(dt);
    c.update(dt);
    rat.update(dt);
  };
}
function above(w, part, uL) {
  const c = (w.home = new Crowd(w, part.group, uL, 12, { brolly: 1 })),
    r = w.rand,
    park = (w.parked2 = new Cars(w, part.group, uL, 24, true));
  for (let i = 0; i < 9; i++)
    c.add(i % 3 ? [VX - 6, 40, VX - 6, -90, 1.2] : [VX + 5.6, -26, VX + 5.6, -92, 0.8], {
      turn: true,
      brolly: r() < 0.4 ? 1 : 0,
      v: 0.9 + r() * 0.4,
    });
  for (let z = 40; z > -84; z -= 6.4 + r() * 3) {
    if (r() < 0.75) park.add(VX - 3.5, z, 1, { cab: false });
    if (r() < 0.7 && (z > 4 || z < -30)) park.add(VX + 3.5, z, -1, { cab: false });
  }
  park.draw();
  const cab = (w.cab = new Cars(w, part.group, uL, 1));
  cab.add(VX - 3.4, -97.6, 1, { cab: true, turn: 1.15, v: 0 });
  cab.draw();
  const drive = new Cars(w, part.group, uL, 2);
  drive.add(VX - 1.3, -30, -1, { cab: true, v: 5, start: 90, end: -86 });
  part.update = (dt) => {
    c.update(dt);
    drive.update(dt);
  };
}

/* where you stand and what you look at. On a phone each board is a stand on the pavement, and the street goes on above it */
const S = (x, y, z) => spot(x, y, z),
  P0 = -3.75,
  at = (x, y, z) => [VX + x, y, z];
const ROUTE = narrow
  ? [
      [-0.2, [0, 1.75, 57], [0, 15, 0], 62, 0.16, 1, 30],
      [0, [0, 1.75, 56], [0, 15, 0], 62, 0.16, 1, 30],
      [0.3, [-14, 1.75, 22], [-17, 4, -10], 58, 0.2, 1, 30],
      [0.55, [-18.3, 1.75, 4], [-18, 2, -30], 40, 0.25, 1, 30],
      [0.8, [-18.9, 1.75, -20], [-15.5, 2, -38], 40, 0.3, 1, 30],
      [1, S(5.5, 1.95, 6.2), S(5.5, 1.95, 0), 38.9, 0.2, 1, 30],
      [1.28, S(3.4, 1.8, 6), S(-6, 1.6, 2), 38.9, 0.3, 1, 30],
    ]
  : [
      [-0.2, [-16, 1.75, 42.5], [-6.6, 9.3, 0], 38, 0.16, 1, 30],
      [0, [-16, 1.75, 41.5], [-6.6, 9.3, 0], 38, 0.16, 1, 30],
      [0.3, [-18.6, 1.75, 20], [-17.6, 4, -10], 44, 0.2, 1, 30],
      [0.55, [-18.3, 1.75, 4], [-18, 2.2, -30], 48, 0.25, 1, 30],
      [0.8, [-18.9, 1.75, -20], [-15.5, 2, -38], 52, 0.3, 1, 30],
      [1, S(5.6, 1.95, 5.9), S(5.6, 1.98, 0), 60, 0.12, 1, 30],
      [1.28, S(3, 1.8, 5), S(-7, 1.5, 2.2), 52, 0.3, 1, 30],
    ];
const DOWN = [
    [1.5, [-17.2, 1.95, -61.4], [-17.2, -2.2, -70], 52, 0.3, 1, 30],
    [1.68, [-17.2, P0 + 0.1, -72.4], [-17.6, P0, -80], 52, 0.3, 1, 30],
    [1.8, [-18.6, P0, -79], [-21.5, P0, -92], 50, 0.3, 1, 30],
  ].map((k) => (narrow ? [k[0], k[1], k[2], 38, ...k.slice(4)] : k)),
  LEAVE = [
    [2.3, [-22.15, P0, -97.5], [-22.3, P0, -112], 50, 0.3, 1, 30],
    [2.44, [-20.4, P0, -110], [-19.4, P0 + 0.3, -122], 50, 0.3, 1, 30],
    [2.6, [-19.4, -1.7, -122.4], [-19.4, 1.9, -131], 50, 0.3, 1, 30],
  ].map((k) => (narrow ? [k[0], k[1], k[2], 38, ...k.slice(4)] : k));
const shift = [VX + 6.4 + 19.4, 0, 132],
  by = (p, o = shift) => p.map((v, i) => v + o[i]);
const RISE = [
  [2.54, by([-19.4, -3.6, -118.6]), by([-19.4, 0, -128]), 50, 0.3, 1, 30],
  [2.72, at(6.4, 1.75, 4), at(6, 2.2, -10), 50, 0.3, 1, 30],
].map((k) => (narrow ? [k[0], k[1], k[2], 38, ...k.slice(4)] : k));
// the other pages only get a strip of the square: the big letters say where you are, or it is just the street
function strip() {
  const c = document.querySelector('.world'),
    r = c?.getBoundingClientRect();
  if (c?.dataset.world !== 'band') return null;
  if (!c.dataset.word) return { u: 0, pos: [-18.2, 1.75, 15], look: [-22.6, 5.4, -40], fov: 38 };
  const low = narrow ? 10.9 : 8.5,
    tall = Math.max(narrow ? 24 : 18.4, (26 * r.height) / r.width),
    x = narrow ? -5 : -13;
  return {
    u: 0,
    pos: [x, 1.75, 40],
    look: [narrow ? 0 : -1.4, low + tall / 2, 0],
    fov: (2 * Math.atan(tall / 2 / 44) * 180) / Math.PI,
  };
}
const plan = {
  seed: 3,
  far: 1100,
  near: 0.1,
  shadows: false,
  shift: 0,
  sway: 0.35,
  settle: 30,
  lens: { ao: [1.2, 1.1, 90] },
  routes: [
    {
      to: 2.56,
      keys: [
        ...ROUTE,
        ...DOWN,
        narrow
          ? [2, [-21.5, -3.55, -93.4], [-21.5, -3.55, -100], 38.9, 0.14, 1, 30]
          : [2, [-21.7, P0, -90.4], [-21.75, P0 + 0.05, -100], 46, 0.12, 1, 30],
        ...LEAVE,
      ],
    },
    {
      from: 2.56,
      haze: true,
      keys: [
        ...RISE,
        ...(narrow
          ? [
              [3, at(4.5, 1.95, -14.5), at(4.5, 1.95, -30), 38.9, 0.14, 1, 30],
              [3.3, at(2.6, 1.8, -24), at(1.2, 2, -60), 38.9, 0.2, 1, 30],
              [3.62, at(0.6, 1.8, -66), at(0, 4, -110), 38.9, 0.2, 1, 30],
              [4, at(1.5, 1.95, -93.4), at(1.5, 1.95, -110), 38.9, 0.1, 1, 30],
            ]
          : [
              [3, at(4.35, 1.85, -14), at(4.3, 1.92, -24), 46, 0.12, 1, 30],
              [3.3, at(1.6, 1.8, -25), at(0.6, 2.3, -60), 46, 0.2, 1, 30],
              [3.62, at(0.5, 1.8, -66), at(-2, 7, -110), 48, 0.2, 1, 30],
              [4, at(1.4, 1.75, -90.2), at(1.2, 4.6, -112), 50, 0.1, 1, 30],
            ]),
        [9, at(1.4, 1.75, -90.4), at(1.2, 4.6, -112), narrow ? 38.9 : 50, 0.1, 1, 30],
      ],
    },
  ],
  offset: (w, u, tall) => {
    if (w.band) return [0, 0];
    if (!tall) {
      const b = w.boards?.list.find((b) => b.stop && Math.abs(b.stop - u) < 0.5);
      if (!b) return [0, 0];
      const near = smooth(0.3, 0.06, Math.abs(b.stop - u)),
        t = Math.tan((w.cam.fov * Math.PI) / 360) * w.dist0,
        r = b.reach / t / (w.W / w.H),
        high = 0.5 + (w.cam.position.y - b.o[1]) / (2 * t);
      // a board with a long list on it starts under the menu, not behind it
      return [(-near * Math.max(0, r - 0.93)) / 2, near * Math.min(0, high - 66 / w.H)];
    }
    const l = clamp(1.25 - Math.abs(u - Math.round(u) - 0.08) * 2.6) * (Math.round(u) > 0 ? 0.17 : 0),
      b = w.boards?.list.find((b) => b.stop && Math.abs(b.stop - u) < 0.5);
    if (!b) return [0, -l];
    const near = smooth(0.26, 0.05, Math.abs(b.stop - u)),
      low = 0.5 + (w.cam.position.y - b.o[1] + b.h) / (2 * w.dist0 * Math.tan((w.cam.fov * Math.PI) / 360));
    return [0, near * (low - 1 + 66 / w.H) - l];
  },
  light: [
    [
      0,
      {
        sun: [181, 2.4],
        sunC: [1, 0.5, 0.24],
        sunI: 1.6,
        zen: [0.065, 0.11, 0.33],
        hor: [0.38, 0.2, 0.27],
        low: [0.06, 0.04, 0.06],
        glow: [1.05, 0.42, 0.14],
        disc: [5, 2.4, 1],
        cloud: [0.55, 1.1, 0.003, 0.85],
        cloudC: [1, 0.45, 0.3],
        cloudD: [0.13, 0.1, 0.19],
        stars: 0.05,
        env: 0.8,
        fog: [0.18, 0.115, 0.17, 0.003],
        fogBase: 0,
        fogFall: 0.022,
        fogSun: 0.85,
        fogSky: 260,
        sunFog: [1.1, 0.46, 0.2],
        ao: [1.2, 1.1, 90],
        sat: 1.12,
        lit: 0.52,
        snow: 0,
        wet: 1,
        sunFrom: 62,
        skyIn: 1,
        rain: 0,
      },
    ],
    [
      1,
      {
        sunI: 0.9,
        zen: [0.035, 0.06, 0.2],
        hor: [0.24, 0.13, 0.22],
        glow: [0.6, 0.22, 0.1],
        fog: [0.11, 0.075, 0.13, 0.003],
        stars: 0.3,
      },
    ],
    [1.55, { skyIn: 0.6, sunI: 0.3 }],
    [1.75, { skyIn: 0, sunI: 0, env: 0.5, lit: 1, fog: [0.05, 0.055, 0.045, 0.006], fogSun: 0, sat: 1.06 }],
    [2.48, {}],
    [
      2.6,
      {
        sun: [185, -6],
        disc: [0, 0, 0],
        sunC: [1, 0.62, 0.36],
        glow: [0, 0, 0],
        zen: [0.022, 0.032, 0.075],
        hor: [0.075, 0.085, 0.15],
        low: [0.05, 0.05, 0.08],
        cloud: [0.9, 1.3, 0.004, 0.6],
        cloudC: [0.12, 0.12, 0.19],
        cloudD: [0.05, 0.055, 0.1],
        stars: 0,
        skyIn: 1,
        env: 1,
        lit: 0.5,
        snow: 1,
        wet: 0.25,
        fog: [0.085, 0.09, 0.15, 0.011],
        fogFall: 0.03,
        fogSun: 0,
        sunFrom: 20,
        sat: 1.08,
      },
    ],
    [3.15, {}],
    [
      3.6,
      {
        sun: [185, 0.5],
        zen: [0.09, 0.13, 0.33],
        hor: [0.5, 0.3, 0.36],
        glow: [0.7, 0.32, 0.2],
        disc: [1, 0.5, 0.3],
        fog: [0.3, 0.22, 0.3, 0.005],
        fogSun: 0.6,
        sunFog: [1.1, 0.55, 0.35],
        cloud: [0.6, 1.2, 0.003, 0.8],
        cloudC: [0.95, 0.5, 0.42],
        cloudD: [0.28, 0.24, 0.4],
        snow: 0.92,
      },
    ],
    [
      4,
      {
        sun: [185, 3.4],
        sunI: 3,
        zen: [0.16, 0.28, 0.62],
        hor: [1.05, 0.6, 0.42],
        glow: [2.3, 1.02, 0.4],
        disc: [16, 8.6, 3.6],
        fog: [0.56, 0.4, 0.42, 0.0019],
        fogSun: 1,
        sunFog: [2.3, 1.12, 0.5],
        cloudC: [1.7, 0.8, 0.5],
        cloudD: [0.44, 0.34, 0.52],
        lit: 0.3,
        snow: 0.9,
        sunFrom: 4,
      },
    ],
  ],
  band: strip(),
  *build(w) {
    w.boards = new Boards(w);
    w.stuff = new Stuff(w, (w.signs = new Signs()));
    const sq = w.part({ from: -9, to: 1.86 }),
      made = yield* square(w, w.signs);
    sq.group.add(made.city, made.ground);
    w.floors = [made.ground];
    w.sq = made;
    bulbs(w, sq.group, w.bulbs, made.uL);
    evening(w, sq, made);
    {
      const M = w.marquee,
        px = narrow ? 350 : 724,
        B = w.boards.lay('marquee', px, M.width);
      w.boards.hang(B, [0, M.at[1] - (M.high - B.h) / 2, M.at[2]], 0, 0, -1, 0.6);
    }
    const win = (w.win = new Window(w, sq.group, made.uL)),
      old = sq.update;
    sq.update = (dt, u, t) => {
      old(dt, u, t);
      win.update(dt);
    };
    w.pre.push((dt) => {
      const u = w.u ?? 0,
        k = w.cam.position.y < -1 ? 1 : u > 2.55 ? 2 : 0,
        S0 = w.stuff;
      S0.u.uStreet.value.set(
        ...(k === 2 ? [VX - 9.6, VX + 9.6, 9, 6] : k ? [-30.6, -15.4, -2, 0] : [-37, -15, 30, 40]),
      );
      w.dark ||= 0;
      w.look.skyU.uStars.value = Math.max(w.light.stars, w.dark * 1.6);
      S0.tick(w.light);
      if (k < 2) S0.mirror(k ? -5.5 : 0, w.floors, w.soft && !w.still ? 0.5 : 0.6);
      else if (w.river && u > 3.2) w.river.reflect(dt);
    });
    w.touch = new Touch(w, { group: w.scene });
    yield 'open';
    yield 1;
    const un = w.part({ from: 1.4, to: 2.56 }),
      st = station(w, w.signs);
    un.group.add(st.city, st.ground);
    w.floors.push(st.ground);
    below(w, un, st.uL);
    yield 2;
    const vi = w.part({ from: 2.56, to: 99 }),
      vl = yield* village(w, w.signs);
    vi.group.add(vl.city, vl.ground);
    w.floors.push(vl.ground);
    above(w, vi, vl.uL);
    vi.group.add(
      (w.snow = motes(w, {
        n: w.phone ? 1500 : 2600,
        box: [26, 14, 30],
        size: [0.012, 0.034],
        fall: [0.5, -1.15, 0.25],
        drift: 0.35,
        color: [0.95, 0.97, 1],
        alpha: 0.85,
        glow: false,
      })),
    );
    bulbs(w, vi.group, w.beads, vl.uL);
    const R = (w.river = new Water(w, {
      size: [1500, 620],
      y: -2.4,
      deep: [0.012, 0.03, 0.05],
      shallow: [0.05, 0.12, 0.16],
      wave: 0.3,
      scale: 0.22,
      res: 0.5,
    }));
    R.mesh.position.x = VX;
    R.mesh.position.z = -102 - 310;
    vi.group.add(R.mesh);
    yield 4;
  },
  tap(w, r, u) {
    w.touch?.tap(r, u);
  },
  camera(w, P, A, u) {
    if (w.boards) {
      const b = w.boards.list.find((b) => b.stop && Math.abs(b.stop - u) < 0.5);
      if (b) {
        const near = smooth(0.3, 0.06, Math.abs(b.stop - u)),
          D = Math.abs((P.x - b.o[0]) * b.n[0] + (P.z - b.o[2]) * b.n[2]),
          now = w.H / 720,
          want = Math.min(1, (w.H * 0.84) / (b.h / b.s)),
          k = narrow ? Math.max(1, b.h / b.s / (w.H - 122)) : now < want ? now / want : 1,
          f = mix(1, k, near);
        P.x -= b.n[0] * D * (1 - f);
        P.z -= b.n[2] * D * (1 - f);
        w.dist0 = D * f;
        b.reach = Math.abs((P.x - b.o[0]) * b.x[0] + (P.z - b.o[2]) * b.x[2] - b.m);
        // on a phone the shop's window is above its board: stand level with it, or the sill hides who is inside
        if (narrow && b.stop === 1 && w.shop) {
          const up = (w.shop.win[2] + 0.8 - P.y) * near;
          P.y += up;
          A.y += up;
        }
      }
    }
    const m = (w.turn ||= { y: 0, p: 0 });
    if (Math.abs(m.y) + Math.abs(m.p) > 0.001) {
      const d = A.clone().sub(P),
        l = d.length(),
        y = Math.atan2(d.x, -d.z) + m.y,
        p = clamp(Math.asin(d.y / l) + m.p, -1.1, 1.1);
      A.set(P.x + Math.sin(y) * Math.cos(p) * l, P.y + Math.sin(p) * l, P.z - Math.cos(y) * Math.cos(p) * l);
    }
  },
  tick(w, dt, u) {
    const m = (w.turn ||= { y: 0, p: 0 });
    if (!w.mouse.held) {
      const k = Math.exp(-dt * (Math.abs(w.moved || 0) > 0.02 ? 3 : 0.7));
      m.y *= k;
      m.p *= k;
    }
    w.moved = u - (w.was ?? u);
    w.was = u;
    if (w.snow) w.snow.userData.u.uA.value = 0.85 * (1 - 0.75 * smooth(3.5, 4, u));
    w.boards.update(u);
    w.noise?.tick(u);
    if (w.look && w.stuff) {
      const k = Math.min(1, dt * 5),
        e = w.stuff.u.uEye.value;
      e.x += (-w.mouse.px - e.x) * k;
      e.y += (-w.mouse.py - e.y) * k;
    }
    w.hint ||= document.querySelector('.hint');
    w.hint?.classList.toggle('off', u > 0.16);
  },
};
const world = await start(plan);
if (!world.band) {
  // drag to look round
  const m = world.mouse;
  let x = 0,
    y = 0;
  addEventListener(
    'pointerdown',
    (e) => {
      x = e.clientX;
      y = e.clientY;
    },
    { passive: true },
  );
  addEventListener(
    'pointermove',
    (e) => {
      if (!m.held || !world.turn) return;
      const k = 2.2 / Math.max(innerWidth, 700);
      world.turn.y = clamp(world.turn.y - (e.clientX - x) * k, -1.9, 1.9);
      if (e.pointerType === 'mouse') world.turn.p = clamp(world.turn.p + (e.clientY - y) * k, -0.7, 0.7);
      x = e.clientX;
      y = e.clientY;
    },
    { passive: true },
  );
  document.querySelector('[data-light]')?.addEventListener('click', () => {
    world.win?.light();
    if (world.still) world.run(60);
  });
  document.querySelector('[data-cab]').addEventListener('click', (e) => {
    e.preventDefault();
    world.touch?.ride();
  });
  const b = document.querySelector('[data-sound]');
  b.addEventListener('click', () => {
    const on = world.noise ? world.noise.toggle() : (world.noise = new Noise(world)).on;
    b.textContent = on ? 'Sound off' : 'Sound on';
    b.setAttribute('aria-pressed', on);
  });
  document.addEventListener('visibilitychange', () => {
    const c = world.noise?.c;
    if (c && world.noise.on) document.hidden ? c.suspend() : c.resume();
  });
}
