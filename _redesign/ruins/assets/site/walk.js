/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A dead city that ran on a small star, at the last light.
import { effectsButton } from './sound/button.js';
import * as T from './kit/three.min.js';
import { start } from './kit/world.js';
import { clamp, mix, smooth, noise, rng, TAU } from './kit/shape.js';
import { V, join, mesh } from './kit/geo.js';
import { Water, motes, ground } from './kit/nature.js';

import { GATE, STAR, land } from './place.js';
import { surfaces, U } from './stone.js';
import { eye, ways } from './sight.js';
import { banks } from './lean.js';
import { FINE, fetched } from './stones.js';
import { Plain } from './plain.js';
import { Green, roots, wood, lilies } from './green.js';
import { star, RINGS } from './star.js';
import { Waking, birds, beasts, studio } from './alive.js';
import { guide } from './guide.js';
import { built, kindle, kindled, shown } from './kindle.js';
import { know } from './font.js';
import { pace } from './pace.js';
import words from './words.js';

const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  Q = new URLSearchParams(location.search),
  say = (t) => {
    $('[data-say]').textContent = t;
  },
  PI = Math.PI;
let tall = innerWidth / innerHeight < 0.9;
const depth = eye.reach;
const UP = V(0, 1, 0);

/* where you stand and where you look at each stop: [stop, stand, look, lens, blur, exposure, shadow] */
const portrait = [
  [0, [0, 3.0, 338], [0, 24, 190], 40, 0.03, 1.05, 60],
  [0.42, [0, 3.2, 226], [0, 8, 150], 44, 0.1, 1.05, 60],
  [0.72, [0, 4, 186], [-1, 8, 120], 44, 0.1, 1.05, 50],
  [1, [1.2, 4.6, 171], [-0.6, 6.4, 130], 40, 0.03, 1.05, 48],
  [2, [12, 7, 124], [-30, 10, 114], 39, 0.02, 1.12, 40],
  [2.34, [4.5, 6.4, 119], [-7, 15, 50], 42, 0.04, 1.08, 60],
  [2.6, [5, 5.8, 106], [14, 13, 50], 42, 0.05, 1.08, 60],
  [3, [25, 4.2, 97], [46, 10.5, 99], 39, 0.02, 1.12, 34],
  [3.36, [10, 6, 93], [6, 14, 30], 42, 0.05, 1.08, 60],
  [3.62, [-1, 6, 73], [-14, 13, 20], 42, 0.05, 1.08, 60],
  [4, [-20, 5, 60], [-52, 13, 51.5], 39, 0.02, 1.1, 34],
  [4.5, [-9, 7, 78], [0, 16, 0], 40, 0.08, 1.05, 60],
  [5, [0, 4, 84], [0, 20, 0], 37.5, 0.02, 1.05, 60],
  [5.2, [10, 14, 62], [0, 20, 0], 39, 0.03, 1.02, 70],
  [5.4, [33, 30, 36], [0, 21, 0], 40, 0.03, 1, 80],
  [6, [-14, 86, -150], [0, 27, 60], 35, 0.02, 1.02, 150],
];
const wide = [
  [0, [0, 2.4, 268], [0, 2.4, 190], 36, 0.03, 1.05, 60],
  [0.45, [0, 3.0, 218], [0, 5.5, 150], 40, 0.1, 1.05, 60],
  [0.72, [0, 3, 186], [-1, 6.5, 120], 42, 0.1, 1.05, 50],
  [1, [2.4, 3.6, 171], [-8, 7.4, 130], 42, 0.03, 1.05, 48],
  [2, [11.5, 5, 119], [-30, 7.8, 113], 46, 0.02, 1.12, 40],
  [2.34, [4.5, 5.6, 117], [-8, 13, 60], 46, 0.04, 1.08, 60],
  [2.6, [5, 5, 106], [14, 11, 50], 46, 0.05, 1.08, 60],
  [3, [25, 3.6, 97], [46, 7.6, 91], 48, 0.02, 1.12, 34],
  [3.36, [10, 5.4, 93], [6, 13, 30], 46, 0.05, 1.08, 60],
  [3.62, [-1, 5.4, 73], [-14, 12, 20], 46, 0.05, 1.08, 60],
  [4, [-22, 4.4, 58.5], [-48, 6.4, 53.5], 48, 0.02, 1.1, 34],
  [4.5, [-9, 9, 74], [0, 18, 0], 42, 0.08, 1.05, 60],
  [5, [0, 4, 78], [-14, 17, 0], 44, 0.02, 1.05, 60],
  [5.2, [10, 13, 58], [-10, 18, 0], 45, 0.03, 1.02, 70],
  [5.4, [33, 30, 34], [-4, 21, 0], 44, 0.03, 1, 80],
  [6, [-14, 74, -150], [34, 24, 60], 40, 0.02, 1.02, 150],
];
// The words stand on the page and scroll with it. Turning the phone only changes how the picture is framed.
function reframe(w) {
  tall = w.W / w.H < 0.9;
  // Both routes were sampled when the camera was made, so this needs nothing new.
  plan.routes[0].to = tall ? 99 : -9;
  eye.reach = tall ? 45 : depth;
  w.studio?.move(tall);
}
// Between which heights the name fills, in metres. The picture of the gate has the same two: see --from and --to in site.css.
const NAME = [10.4, 33.2];

// Somebody stands here and breathes, so the view is never quite at rest. It turns about the place it looks at.
// In radians, to the side and up.
const BREATH = [0.005, 0.0015];
function breathe(w, P, A) {
  if (w.still) return;
  const side = BREATH[0] * Math.sin(w.t * 0.43),
    up = BREATH[1] * Math.sin(w.t * 0.57);
  P.sub(A).applyAxisAngle(UP, side);
  P.y += P.length() * up;
  P.add(A);
}

const NIGHT = {
  zen: [0.01, 0.016, 0.045],
  hor: [0.1, 0.078, 0.085],
  low: [0.05, 0.04, 0.03],
  cloudC: [0.2, 0.15, 0.12],
  cloudD: [0.03, 0.03, 0.05],
  fog: [0.115, 0.088, 0.072],
  shade: [0.97, 0.99, 1.06],
  tint: [1.03, 1, 0.95],
};

// How many steps the city takes. A few more or less do no harm: the last one always lights the last tile.
const STEPS = 110;
// from the first stone to the last: the gate and what can be seen of it first, then the street
function* raise(w) {
  const { scene } = w;
  w.star2 = new Waking(w, say);
  w.redraw = () => w.run?.(2);
  w.lens = null;
  eye.cam = w.cam;
  if (tall) eye.reach = 45;
  w.onSize = () => reframe(w);
  const M = (w.M = surfaces(w));
  w.green = new Green(w);
  U.uTime = w.time;
  w.star = star(w, scene);
  // the foundry's fire. It's there from the start, because one light more or less means new programs for every stone
  w.forge = new T.PointLight('#ff9a4a', 0, 0, 1);
  scene.add(w.forge);
  w.water = new Water(w, {
    size: [1100, 1100],
    y: 0,
    deep: [0.012, 0.016, 0.01],
    shallow: [0.06, 0.07, 0.035],
    wave: 0.22,
    scale: 0.5,
    speed: 0.45,
    touch: 46,
    res: w.phone ? 0.4 : 0.55,
    sun: 0.6,
  });
  w.water.centre(0, 232);
  scene.add(w.water.mesh);
  w.motes = motes(w, {
    n: 300,
    box: [60, 24, 50],
    size: [0.02, 0.07],
    fall: [0.12, 0.05, 0],
    color: [1, 0.75, 0.4],
    alpha: 0.5,
  });
  scene.add(w.motes);
  /* the houses behind you are already between the gate and the sun: only its upper storeys still have any */
  {
    const dx = Math.sin((302 * PI) / 180),
      dz = Math.cos((302 * PI) / 180),
      q = rng(6),
      P = [];
    for (let i = -9; i < 9; i++) {
      const hh = 64 + (q() - 0.5) * 9 + (i % 4 === 0 ? 5 * q() : 0) - (i % 5 === 1 ? 5 : 0),
        x0 = i * 9,
        x1 = x0 + 9.1;
      P.push(x0, 0, 0, x1, 0, 0, x1, hh, 0, x0, 0, 0, x1, hh, 0, x0, hh, 0);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
    g.computeVertexNormals();
    const o = new T.Mesh(
      g,
      new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }),
    );
    o.castShadow = true;
    o.userData.noMirror = true;
    o.position.set(dx * 104, 0, GATE + dz * 104);
    o.rotation.y = Math.atan2(dx, dz);
    w.part({ to: 0.62 }).group.add(o);
  }
  w.aloft = birds(w, rng(44));
  yield;
  // Send all programs to the card before there is anything to draw. It works on them while the stones are unpacked.
  w.hour();
  scene.add(swatches(w));
  const tiles = M.paint.prepare();
  w.look.warm(scene, w.cam, [w.look.mRays]);
  yield;
  // the stones come ready-made. Only a changed name, or a browser that can't unpack them, has them carved here
  let cut = yield* quarry('gate');
  {
    const { high, ...size } = cut.extra.ground ?? { size: 900, n: 144, pack: 2.6, mid: [0, 120] };
    const lay = high
      ? net(
          high.map((y) => y / 200),
          size,
        )
      : ground(land, size);
    for (const [g, how] of banks(lay, size.n, 6)) scene.add(ways(mesh(g, M.flags, { cast: false }), how));
  }
  yield;
  const lay = (name, parent, reach) =>
    cut.lot(name).map((o) => {
      const m = new T.Mesh(o.g, M[o.m]);
      m.scale.setScalar(cut.unit);
      m.castShadow = m.receiveShadow = true;
      m.name = name + ' ' + o.m;
      parent.add(m);
      return ways(m, { ...o, reach, box: o.g.boundingBox });
    });
  const Gr = w.green,
    A0 = w.part({ to: 0.96 }),
    G = w.part({ to: 7 }).group;
  for (const name of ['front', 'storeys', 'tower', 'fallen']) {
    lay(name, G, 160);
    yield;
  }
  lay('square', G);
  {
    const down = [
      ...roots([0, 11, 8.8], -14, 9, { seed: 3, r0: 0.55, wide: 14 }),
      ...roots([-6, 12, 8.6], -14, 5, { seed: 6, r0: 0.4, wide: 8 }),
    ];
    const o = wood(join(down), M);
    o.position.set(41, 14, GATE - 6);
    G.add(o);
  }
  yield;
  lay('cage', scene);
  w.rings = RINGS.map(([, , tilt, sp], i) => {
    const [o] = lay('ring' + i, scene, 400);
    o.position.set(...STAR);
    o.rotation.set(tilt, tilt * 0.7, 0);
    o.userData = { tilt, sp };
    return o;
  });
  yield;
  /* what grew on the gate */
  const face = (x, y, W, H, z, f) => ({
    o: [x, y, z],
    u: [1, 0, 0],
    v: [0, 1, 0],
    n: [0, 0, 1],
    w: W,
    h: H,
    f,
  });
  A0.group.add(
    ...(yield* Gr.ivy(
      [
        face(-30, 0, 60, 34, GATE + 0.1, (a, b) => {
          const x = a * 60 - 30,
            y = b * 34,
            inN = Math.abs(x) < 25.5 && y > 12.6 && y < 31.4;
          return inN || (Math.abs(x) < 8 && y < 12.5)
            ? -2
            : 0.02 + smooth(20, 31, Math.abs(x)) * 0.22 + smooth(5, 0, y) * 0.2;
        }),
        face(-26, 31.4, 52, 3, GATE + 1.3, () => 0.1),
        face(33, 0, 17, 14, GATE + 3.4, () => 0.2),
      ],
      Math.round(20000 * w.detail),
      {},
    )),
  );
  yield;
  const r2 = rng(31),
    tops = [];
  for (let i = 0; i < 74; i++) {
    const x = (r2() - 0.5) * 58,
      n = noise(x * 0.21, 4, 2);
    if (n < -0.05 && Math.abs(x) < 24) continue;
    tops.push([x, 33.6, GATE + 1.6, 1.2 + r2() * (Math.abs(x) > 25 ? 9 : 2.0)]);
  }
  A0.group.add(...Gr.vines(tops, M));
  yield;
  const tg = new T.Group();
  tg.add(
    ...Gr.tree({ seed: 11, height: 17, girth: 0.9, lean: -0.12 }, M, {
      each: 5,
      size: [0.5, 1.0],
      max: 7000,
    }),
  );
  tg.position.set(40, 25, GATE - 1);
  A0.group.add(tg);
  yield;
  A0.group.add(
    ...Gr.grass(
      Math.round(6000 * w.detail),
      [0, 212],
      [60, 26],
      (x, z) => {
        const y = land(x, z);
        return y > -0.12 ? 0.25 + 0.75 * smooth(0.1, 0.5, noise(x * 0.2, z * 0.2, 1)) : y > -0.4 ? 0.1 : 0;
      },
      land,
      { tall: [0.4, 1.7] },
    ),
  );
  yield;
  /* the plain, full of houses */
  {
    const spots = [],
      q = rng(12),
      names = ['frame', 'gothic', 'deco', 'haus', 'mud', 'stave', 'mud', 'gothic', 'frame', 'cool'];
    for (let x = -330; x <= 330; x += 33)
      for (let z = -330; z <= 260; z += 33) {
        const X = x + (q() - 0.5) * 15,
          Z = z + (q() - 0.5) * 15,
          R = Math.hypot(X, Z);
        if (
          R < 74 ||
          (Math.abs(X) < 62 && Z > 10 && Z < 214) ||
          (Z > 176 && Math.abs(X) < 76) ||
          Math.hypot(X + 44, Z + 64) < 22
        )
          continue;
        if (q() < smooth(90, 420, Math.hypot(X, Z - 60)) * 0.82 + 0.06) continue;
        const k = names[Math.floor(q() * names.length)];
        spots.push([
          k,
          X,
          land(X, Z) - 0.6,
          Z,
          (Math.round(q() * 4) * PI) / 2 + (q() - 0.5) * 0.3,
          0.85 + q() * 0.5,
          0.8 + q() * 0.6,
        ]);
      }
    for (const [k, a, R] of [
      ['deco', 2.5, 82],
      ['gothic', 2.05, 78],
      ['stave', 3.6, 80],
      ['haus', 3.05, 84],
      ['cool', 4.35, 96],
      ['mud', 1.72, 74],
      ['frame', 4.0, 82],
      ['haus', 1.3, 88],
    ])
      spots.push([k, Math.sin(a) * R, -0.4, Math.cos(a) * R, a + PI, 1.05, 1]);
    w.plain = new Plain(M, scene, q, spots, (kind) => cut.lot('far ' + kind), cut.unit);
    yield* w.plain.make();
  }
  // the surfaces are painted as soon as their programs are ready
  yield tiles;
  yield* M.paint.paint();
  yield 'open';
  /* the street */
  const St = w.part({ from: 0.1 });
  cut = yield* quarry('street');
  lay('road', St.group);
  w.lamps = cut.extra.lamps;
  yield;
  {
    const v = [],
      q = rng(91);
    for (const [z, y] of [
      [156, 15],
      [104, 14.5],
      [74, 14.5],
    ])
      for (let i = 0; i < 7; i++) {
        const x = (q() - 0.5) * 30;
        v.push([x, y - 2.8 * (1 - (x / 17) ** 2), z + (q() - 0.5) * 0.6, 0.7 + q() * 2.6]);
      }
    for (let i = 0; i < 60; i++) {
      const s = q() < 0.5 ? -1 : 1,
        x = s * (4.6 + q() * 13),
        f = q() < 0.6;
      v.push([x, f ? 19.6 : 13.2, 138 + (q() < 0.75 ? 1.9 : -1.9), 1 + q() * q() * 7]);
    }
    St.group.add(...Gr.vines(v, M));
    yield;
    const spots = [];
    for (const [x, z, s] of [
      [-15.6, 172, 0.9],
      [15.2, 147, 0.8],
      [-15.4, 137, 0.85],
      [15.5, 113, 0.9],
      [-15.6, 101, 0.75],
      [15.3, 72, 0.9],
      [-15, 70, 0.85],
      [-34, 44, 1],
      [36, 40, 1.1],
      [-52, -24, 1.2],
      [52, 20, 1],
      [44, -36, 1.2],
      [-30, -50, 1.1],
      [14, -57, 1],
      [-58, 8, 1],
      [60, -10, 1.2],
    ])
      spots.push([x, land(x, z) - 0.2, z, s, q() * 6]);
    w.groves = Gr.grove(
      { seed: 5, height: 10, girth: 0.42 },
      spots.filter((_, i) => i % 2),
      M,
    );
    yield;
    w.groves.push(
      ...Gr.grove(
        { seed: 23, height: 12, girth: 0.5, spread: 0.75 },
        spots.filter((_, i) => i % 2 === 0),
        M,
      ),
    );
    scene.add(...w.groves);
    yield;
    w.lilies = lilies(w, Math.round(620 * w.detail), (r) => {
      if (r() < 0.55) return [(r() < 0.5 ? -1 : 1) * (4 + r() * 8.6), 66 + r() * 118];
      const a = r() * TAU,
        d = 17 + r() * 30;
      return [Math.sin(a) * d, Math.cos(a) * d];
    });
    St.group.add(...w.lilies.meshes);
    yield;
    St.group.add(
      ...Gr.grass(
        Math.round(5200 * w.detail),
        [0, 116],
        [22, 72],
        (x, z) => (Math.abs(x) > 13.3 ? 0.35 + 0.65 * smooth(0.0, 0.4, noise(x * 0.25, z * 0.25, 1)) : 0),
        land,
        { tall: [0.3, 1.2], seed: 9 },
      ),
    );
    yield;
  }
  // each house on its own, so that it is only drawn when it is in sight
  for (const name of ['frame', 'gothic']) lay(name, St.group);
  yield 1;
  for (const name of ['hall', 'deco', 'haus']) {
    lay(name, St.group);
    yield;
  }
  yield 2;
  for (const name of ['court', 'mud', 'claws']) {
    lay(name, St.group);
    yield;
  }
  {
    const g = new T.Group();
    g.add(
      ...Gr.tree({ seed: 17, height: 15, girth: 0.75, levels: 5, spread: 0.74, up: 0.06 }, M, {
        each: 5,
        size: [0.45, 0.85],
        max: Math.round(9000 * w.detail),
      }),
    );
    g.position.set(38, 1.4, 92);
    St.group.add(g);
  }
  yield 3;
  lay('works', St.group);
  yield;
  w.beasts = beasts(w, rng(21), w.water);
  yield;
  w.studio = yield* studio(w, rng(5), M, say, tall);
  document.documentElement.classList.add('forge');
  yield;
  w.guide = guide(w);
  yield 4;
  lay('terrace', scene);
  yield 6;
  w.star.lamp.shadow.camera.far = 330;
  w.star.lamp.shadow.needsUpdate = true;
  w.flies = motes(w, {
    n: 420,
    box: [46, 9, 46],
    size: [0.03, 0.075],
    fall: [0, 0.02, 0],
    drift: 1.4,
    color: [0.75, 1, 0.35],
    alpha: 1.4,
    twinkle: 0.9,
  });
  w.part({ from: 3.2 }).group.add(w.flies);
  yield 99;
}

const plan = {
  seed: 4,
  far: 1300,
  shift: 0,
  settle: 40,
  near: 0.15,
  // The shared drift turns about whatever the view looks at. See breathe().
  sway: 0,
  camera: breathe,
  at: (u) => pace(u),
  sunFar: 420,
  routes: [
    { from: -9, to: tall ? 99 : -9, keys: portrait },
    { from: -9, keys: wide },
  ],
  light: [
    [
      0,
      {
        sun: [302, 11],
        sunC: [1, 0.56, 0.26],
        sunI: 9.5,
        zen: [0.035, 0.06, 0.15],
        hor: [0.34, 0.23, 0.22],
        low: [0.08, 0.065, 0.06],
        disc: [0, 0, 0],
        glow: [0.16, 0.07, 0.02],
        cloud: [0.6, 0.7, 0.006, 1],
        cloudC: [0.62, 0.46, 0.36],
        cloudD: [0.075, 0.095, 0.145],
        env: 0.75,
        fog: [0.075, 0.055, 0.075, tall ? 0.0026 : 0.0042],
        fogFall: 0.02,
        sunFog: [1, 0.55, 0.28],
        fogSun: 0.35,
        fogSky: 260,
        ao: [1.6, 1.25, 160],
        sat: 1.12,
        vignette: 1.05,
        bloom: 1.1,
        shade: [0.96, 0.99, 1.07],
        tint: [1.03, 1, 0.96],
        grain: 0.025,
      },
    ],
    // through the door and into what is left of the sun
    [
      1,
      {
        sun: [300, 13],
        sunC: [1, 0.64, 0.34],
        sunI: 8.4,
        zen: [0.085, 0.125, 0.21],
        hor: [0.5, 0.41, 0.36],
        low: [0.16, 0.12, 0.08],
        cloud: [1, 0.7, 0.006, 1],
        env: 1.05,
        fog: [0.43, 0.36, 0.33, 0.0022],
      },
    ],
    [
      2,
      {
        sun: [283, 17],
        sunC: [1, 0.6, 0.28],
        sunI: 11,
        disc: [30, 16, 6],
        glow: [0.7, 0.33, 0.11],
        cloud: [0.55, 0.7, 0.006, 1],
        fog: [0.36, 0.28, 0.25, 0.0012],
        rays: 0.45,
      },
    ],
    [2.5, { rays: 0.15 }],
    [
      3,
      {
        sun: [276, 20],
        sunC: [1, 0.54, 0.24],
        sunI: 8.6,
        glow: [0.6, 0.3, 0.1],
        cloud: [0.9, 0.7, 0.006, 1],
        fog: [0.43, 0.36, 0.33, 0.0022],
        rays: 0,
      },
    ],
    [
      4,
      {
        sun: [268, 13],
        disc: [16, 6, 2],
        glow: [0.6, 0.22, 0.08],
        sunC: [1, 0.44, 0.18],
        sunI: 6,
        hor: [0.46, 0.3, 0.27],
        zen: [0.07, 0.09, 0.17],
        fog: [0.34, 0.25, 0.25, 0.0024],
        env: 0.95,
      },
    ],
    [4.5, { stars: 0.06 }],
    [
      5,
      {
        sun: [262, 5],
        disc: [8, 2.4, 0.7],
        glow: [0.5, 0.14, 0.05],
        sunC: [1, 0.34, 0.14],
        sunI: 3.4,
        hor: [0.42, 0.22, 0.2],
        zen: [0.04, 0.055, 0.13],
        cloudC: [0.6, 0.28, 0.18],
        cloudD: [0.05, 0.06, 0.11],
        fog: [0.23, 0.16, 0.18, 0.0026],
        env: 0.8,
        stars: 0.14,
      },
    ],
    [6, { sun: [258, 4], stars: 0.22 }],
  ],
  focus: (w, u, d) => {
    const k = clamp(1 - Math.abs(u - Math.round(u)) * 3) * (u > 0.5);
    return mix(d, u > 1.5 && u < 2.5 ? 27 : 17, k);
  },
  // The words are in the lower half of an upright screen, so what there is to see stands above them.
  offset: (w, u) => [0, tall ? 0.13 * smooth(0.4, 0.95, u) : mix(-0.27, 0, smooth(0, 0.7, u))],
  title: () => ({ w: tall ? 1 : 47, h: 1 }),
  // Each step of the work is a little more light in the name.
  *build(w) {
    let n = 0;
    for (const step of raise(w)) {
      kindle(0.3 + (0.63 * n++) / STEPS);
      if (step === 'open') w.fill = shown();
      yield step;
    }
    built();
  },
  tap(w, ray, u) {
    if (w.star2.press(w.mouse.x, w.mouse.y)) return;
    if (w.studio && u > 3.5 && u < 4.6 && ray.intersectsSphere(new T.Sphere(w.studio.bomb.position, 2.2))) {
      w.studio.light();
      return;
    }
    w.beasts?.startle();
    if (u < 1 && ray.direction.z < 0) {
      const t = (GATE + 1 - ray.origin.z) / ray.direction.z;
      w.flocks[0].scare(ray.origin.x + ray.direction.x * t, ray.origin.y + ray.direction.y * t, GATE + 1, 22);
    }
    const p = w.floor(ray, 0);
    if (p && p.distanceTo(w.P) < 60) {
      w.water.drop(p.x, p.z, 1, 0.014);
      for (const f of w.flocks) f.scare(p.x, p.y, p.z, 14);
    }
  },
  tick(w, dt, u) {
    w.star2.update(dt);
    const k = U.uWake.value,
      L = w.light,
      s = w.look.skyU,
      l = w.look.lens,
      S = w.star;
    if (!S) return;
    w.lilies?.open(mix(0.12, 1, smooth(0.2, 1, k)));
    for (const o of w.rings || []) {
      const q = o.userData;
      o.rotation.z = w.t * q.sp * (0.05 + k * 2) + q.tilt;
    }
    U.uWalk.value = mix(w.P.z - 15, -60, Math.max(U.uFeed.value, k));
    // outside, in the shade, the star is the brightest thing there is, and it comes and goes like a breath
    const out = smooth(0.8, 0.35, u) * (0.86 + 0.14 * Math.sin(w.t * 1.1) * Math.sin(w.t * 0.37 + 1));
    // the living gate goes on filling the name where the picture of it stopped, and flares up once when it's full
    if (w.fill < 1 || w.flare == null) {
      w.fill = Math.min(kindled(), w.fill + dt * Math.max(0.35, (kindled() - w.fill) * 3));
      if (w.still) w.fill = 1;
      if (w.fill >= 1 && w.flare == null) {
        w.flare = w.still ? 0 : 1;
        if (u < 0.3) w.aloft.all();
      }
      U.uFill.value = mix(...NAME, w.fill);
    }
    w.flare = w.flare == null ? null : Math.max(0, w.flare - dt / 1.6);
    U.uGate.value = out * (1 - k) * (1 + 1.1 * (w.flare || 0));
    if (Q.has('fire')) [U.uGate.value, U.uFill.value] = [+Q.get('fire'), 999]; // for the first picture: _src/dusk.mjs
    S.g.position.y = STAR[1] - (tall ? 4 * smooth(0.8, 0.35, u) : 0); // so that a phone sees all of it through the door
    if (k > 0) {
      const n = (a, b) => a.map((v, i) => mix(v, b[i], k));
      for (const [un, nm] of [
        ['uZen', 'zen'],
        ['uHor', 'hor'],
        ['uLow', 'low'],
        ['uCloudC', 'cloudC'],
        ['uCloudD', 'cloudD'],
      ])
        s[un].value.set(...n(L[nm], NIGHT[nm]));
      s.uGlow.value.multiplyScalar(1 - k);
      s.uStars.value = mix(L.stars, 0.5, k);
      s.uDisc.value.multiplyScalar(1 - k);
      l.rays = L.rays * (1 - k);
      w.sun.intensity = mix(L.sunI, 1.5, k);
      w.sun.color.setRGB(...n(L.sunC, [0.34, 0.48, 0.95]));
      const f = n(L.fog, NIGHT.fog);
      f[3] = L.fog[3];
      l.fog = f;
      l.fogSun = L.fogSun * (1 - k);
      l.low = n(L.shade, NIGHT.shade);
      if (k > 0.4) {
        w.scene.environment = w.look.envFor('awake');
      }
      w.scene.environmentIntensity = mix(L.env, 1.3 + 1.5 * smooth(0.8, 0.3, u), k);
    }
    S.lamp.color.setRGB(1, mix(0.2, 0.64, k), mix(0.05, 0.31, k));
    S.lamp.intensity = mix(46, 430, k) * (1 + U.uFeed.value * (1 - k) * 2 + U.uGate.value * 5);
    if (!tall && w.W / w.H < 1.54) {
      w.cam.fov =
        (Math.atan(Math.tan((w.cam.fov * PI) / 360) * mix(1, (1.54 * w.H) / w.W, smooth(0.5, 0.9, u))) *
          360) /
        PI;
      w.cam.updateProjectionMatrix();
    }
    w.plain?.look(w.cam);
    if (w.water) w.water.centre(w.P.x * 0.7 + w.A.x * 0.3, u < 0.4 ? 232 : w.P.z - 12);
  },
};

// one crumb of everything that is going to be drawn, never seen, so that its program can be made ready
function swatches(w) {
  const g = new T.BoxGeometry(),
    all = new T.Group(),
    { M, green } = w,
    one = (m) => all.add(new T.Mesh(g, m)),
    many = (m) => all.add(new T.InstancedMesh(g, m, 1));
  for (const m of Object.values(M)) if (m.isMaterial) one(m);
  for (const m of [M.far('sand'), M.far('roof'), M.bark, green.ivyM, green.vineM, green.treeM, green.grassM])
    many(m);
  all.visible = false;
  return all;
}
// the name the way the gate says it, to compare with the name the stones were cut for
const spoken = () =>
  (words.name || 'Pranav Garg')
    .normalize('NFD')
    .toUpperCase()
    .replace(/[^A-Z0-9 .'-]/g, '')
    .trim()
    .split(/ +/)
    .join(' ');
// The stones of one load. Either they are there, or the code that carves them is fetched and does it now, lot by lot.
function* quarry(load) {
  const made = {};
  yield fetched(load).then((it) => (made.it = it));
  if (made.it && !(load === 'gate' && made.it.extra.said !== spoken())) {
    if (made.it.extra.edges) for (const e of made.it.extra.edges) know(...e);
    return { unit: 1 / FINE, extra: made.it.extra, lot: made.it.lot };
  }
  yield import('./masonry.js').then((it) => (made.carve = it.carve));
  const work = made.carve(load);
  let step;
  while (!(step = work.next()).done) yield;
  const { lots, extra } = step.value;
  for (const lot of Object.values(lots)) for (const o of lot) o.g.computeBoundingBox();
  return { unit: 1, extra, lot: (name) => lots[name] };
}
// the ground, from the heights that were worked out before. Close to the middle its points lie closer together
function net(high, { size, n, pack, mid }) {
  const wide = n + 1,
    at = Array.from({ length: wide }, (_, i) => {
      const k = (i / n) * 2 - 1;
      return (Math.sign(k) * Math.pow(Math.abs(k), pack) * size) / 2;
    }),
    P = [],
    N = [];
  for (let j = 0; j < wide; j++)
    for (let i = 0; i < wide; i++) {
      const [l, r, f, b] = [Math.max(0, i - 1), Math.min(n, i + 1), Math.max(0, j - 1), Math.min(n, j + 1)],
        x = (high[j * wide + l] - high[j * wide + r]) / (at[r] - at[l]),
        z = (high[f * wide + i] - high[b * wide + i]) / (at[b] - at[f]),
        k = Math.hypot(x, 1, z);
      P.push(mid[0] + at[i], high[j * wide + i], mid[1] + at[j]);
      N.push(x / k, 1 / k, z / k);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  return g;
}
export async function go() {
  if (Q.has('wake')) {
    U.uWake.value = +Q.get('wake') || 1;
    U.uWave.value = 900 * U.uWake.value;
  }
  const w = await start(plan);
  if (!Q.has('lab') && !w.signal.aborted) {
    const bound = { signal: w.signal };
    $('[data-wake]').addEventListener('click', () => w.star2.toggle(), bound);
    $('[data-fuse]').addEventListener('click', () => w.studio?.light(), bound);
    w.star2.words();
    w.star2.ears.push((on) => {
      if (!on) return;
      w.aloft.all();
      w.beasts?.startle(true);
      for (let i = 0; i < 6; i++)
        w.water.drop(w.P.x + (Math.random() - 0.5) * 30, w.P.z - 12 + (Math.random() - 0.5) * 24, 1, 0.03);
    });
    effectsButton(
      $('[data-sound]'),
      () => import('./hum.js'),
      ({ hum }) => hum(w),
      false,
      w.signal,
    );
    for (const a of $$('a[href="#top"]'))
      a.addEventListener(
        'click',
        (e) => {
          e.preventDefault();
          scrollTo({ top: 0, behavior: w.still ? 'instant' : 'smooth' });
        },
        bound,
      );
  }
}
