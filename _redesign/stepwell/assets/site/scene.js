// A year in a stepwell, from the rim to the bottom.
import * as T from './kit/three.min.js';
import { start } from './kit/world.js';
import { stuff } from './kit/look.js';
import { clamp, mix, smooth, rng, TAU } from './kit/shape.js';
import { V, at, box, ball, turn, join, mesh, Many, sheet, drawn, face } from './kit/geo.js';
import { solid } from './kit/letters.js';
import { Water, motes, Sparks, beam } from './kit/nature.js';
import { bomb, BRAND } from './kit/studio.js';
import { afloat } from './crew.js';
import { Limbs, Birds, Flock, Fish, person } from './kit/life.js';
import { R, N, DH, HALL, FLOOR, half, carve, stone, well, names, U } from './well.js';
import { land } from './land.js';
import { langur, troop } from './langur.js';
import { falls } from './falls.js';
import { before, tiles as letters } from './words.js';
const TALL = innerWidth < innerHeight * 0.9;
const plan = {
  at: (p) => (p <= 2 ? p : p < 3 ? p * 2 - 2 : p + 1),
  page: (u) => (u <= 2 ? u : u < 4 ? u / 2 + 1 : u - 1), // the page has one stop fewer than the year has places: April goes by on the way down
  seed: 5,
  far: 700,
  shift: 0,
  settle: 60,
  routes: [
    {
      from: -9,
      to: 7.42,
      haze: true,
      keys: [
        [-0.2, [0, 5.4, 24], [0, -7.2, -20], 39, 0.2, 1, 34],
        [0, [0, 4.8, 23], [0, -7.2, -20], 39, 0.2, 1, 34],
        [0.5, [-3, 1.6, 9], [0, -6.6, -20], 40, 0.3, 1, 32],
        [1, [-13, -1.2, -8.4], [4.6, -6.2, -20], 42, 0.4, 1, 24],
        [1.35, [-9, -3, -7], [-10, -6, -20], 40, 0.45, 1, 24],
        [1.7, [-3, -5.2, -5], [-19, -9.4, -7], 38, 0.5, 1.05, 20],
        [2, [0.4, -4.8, 1.6], [-16, -10, -7.6], 37, 0.5, 1, 19],
        [2.4, [-2, -6.4, -1], [-16.6, -11, -10], 36, 0.5, 1.05, 17],
        [2.7, [2, -9, 4], [-3, -14, -14], 40, 0.4, 1, 24],
        [3, [-2.4, -9.4, 1.4], [-7.4, -11.4, -14], 40, 0.5, 1.05, 18],
        [3.45, [-1, -9.2, 4], [-6, -10, -14], 42, 0.45, 1, 22],
        [4, [-4.5, -7.4, 9], [-9, -7.8, -14], 44, 0.5, 0.95, 26],
        [4.35, [0, -9.6, 9.6], [6, -9, -14], 44, 0.5, 1, 26],
        [4.7, [11.6, -11.6, 4.6], [0, -8.8, -10], 44, 0.3, 1, 28],
        [5, [16.6, -12.3, 5.57], [2.6, -10.3, -8.4], 49, 0.14, 1.2, 28],
        [5.4, [15.6, -12.2, 4.6], [1, -9.6, -10], 47, 0.16, 1.15, 28],
        [5.75, [5, -8.4, 3], [2, -8.4, -16], 42, 0.4, 1.1, 24],
        [6, [3.6, -8.2, -7.4], [7.9, -8.2, -17], 40, 0.4, 1.15, 16],
        [6.4, [4.4, -8.4, -8.2], [8.4, -8.4, -17], 38, 0.4, 1.15, 16],
        [6.75, [3, -4.4, 8], [0, -7.4, -14], 40, 0.4, 1, 24],
        [7, [1, -5.6, 7.6], [-0.6, -6.9, -9], 43, 0.35, 0.95, 24],
        [7.3, [0, -6.4, 5.6], [-0.6, -7.6, -9], 44, 0.4, 0.95, 22],
        [7.42, [0, -8.8, 3], [-1, -11, -11], 44, 0.4, 1, 20],
      ],
    },
    {
      from: 7.42,
      to: 8.6,
      keys: [
        [7.42, [0, -9.6, 6], [-1, -11.6, -11], 52, 0.3, 1.1, 20],
        [8, [-1, -14.6, 5.4], [-4.6, -12.4, -13], 54, 0.2, 1.75, 22],
        [8.4, [-1, -15.2, 4], [-3, -11.8, -12], 54, 0.2, 1.7, 22],
        [8.6, [-1, -13, 6], [-1, -8, -6], 54, 0.3, 1.3, 18],
      ],
    },
    {
      from: 8.6,
      haze: true,
      keys: [
        [8.6, [1, -9, 13], [0, -10, -14], 46, 0.3, 1.1, 26],
        [9, [1, 2.2, 23], [0, -8.7, -14], 47, 0.1, 1.15, 32],
        [9.5, [0, 2.8, 23.2], [0, -8.7, -14], 47, 0.1, 1.15, 32],
        [10, [0, 4, 23.6], [0, -8.4, -14], 47, 0.1, 1.1, 34],
      ],
    },
  ],
  light: [
    [
      0,
      {
        sun: [52, 36],
        sunC: [1, 0.86, 0.66],
        sunI: 6.2,
        zen: [0.075, 0.22, 0.58],
        hor: [0.4, 0.62, 0.9],
        low: [0.3, 0.24, 0.17],
        glow: [0.3, 0.22, 0.12],
        cloud: [0.18, 0.8, 0.003, 0.75],
        cloudC: [1.2, 1.12, 1.02],
        cloudD: [0.55, 0.6, 0.7],
        fog: [0.62, 0.74, 0.88, 0.0006],
        fogFall: 0.02,
        fogSun: 0.3,
        sunFog: [1.2, 0.95, 0.7],
        env: 0.62,
        ao: [0.9, 1.25, 90],
        sat: 1.12,
      },
    ],
    [1, { sun: [50, 34] }],
    [2, { sun: [58, 40], sunC: [1, 0.9, 0.74] }],
    [3, { sun: [38, 58], sunC: [1, 0.95, 0.86] }],
    [3.7, { sun: [50, 50], sunI: 4 }],
    [
      4,
      {
        sun: [56, 46],
        sunC: [1, 0.6, 0.28],
        sunI: 3.4,
        zen: [0.62, 0.34, 0.14],
        hor: [0.86, 0.5, 0.24],
        low: [0.3, 0.16, 0.08],
        disc: [2, 1.2, 0.5],
        cloud: [1, 1.4, 0.05, 0.7],
        cloudC: [0.95, 0.6, 0.32],
        cloudD: [0.55, 0.32, 0.16],
        fog: [0.74, 0.42, 0.19, 0.0105],
        fogFall: 0.0,
        fogSun: 0.4,
        env: 0.8,
        fogSky: 70,
      },
    ],
    [4.5, { fog: [0.8, 0.55, 0.32, 0.003], fogFall: 0.02, fogSky: 200 }],
    [
      4.9,
      {
        sun: [-58, 34],
        sunC: [1, 0.8, 0.56],
        sunI: 6.4,
        zen: [0.09, 0.24, 0.56],
        hor: [0.58, 0.7, 0.84],
        low: [0.3, 0.22, 0.15],
        glow: [0.35, 0.24, 0.13],
        disc: [12, 10, 7],
        cloud: [0.3, 0.8, 0.003, 0.8],
        cloudC: [1.15, 1, 0.88],
        cloudD: [0.5, 0.5, 0.58],
        fog: [0.62, 0.72, 0.84, 0.0008],
        env: 0.55,
      },
    ],
    [5.4, {}],
    [
      5.72,
      {
        sun: [30, 48],
        sunC: [0.75, 0.84, 0.95],
        sunI: 1.7,
        zen: [0.15, 0.21, 0.27],
        hor: [0.42, 0.5, 0.56],
        low: [0.08, 0.09, 0.08],
        disc: [0, 0, 0],
        glow: [0, 0, 0],
        cloud: [1, 0.9, 0.012, 1],
        cloudC: [0.4, 0.46, 0.52],
        cloudD: [0.08, 0.11, 0.15],
        fog: [0.3, 0.38, 0.43, 0.0075],
        fogFall: 0,
        fogSun: 0,
        fogSky: 90,
        env: 1,
        sat: 1.18,
      },
    ],
    [6.4, {}],
    [
      6.85,
      {
        sun: [44, 38],
        sunC: [1, 0.9, 0.74],
        sunI: 6,
        zen: [0.06, 0.21, 0.58],
        hor: [0.55, 0.74, 0.92],
        low: [0.2, 0.2, 0.14],
        disc: [12, 11, 9],
        glow: [0.3, 0.24, 0.16],
        cloud: [0.55, 0.9, 0.006, 1],
        cloudC: [1.25, 1.2, 1.12],
        cloudD: [0.42, 0.5, 0.6],
        fog: [0.62, 0.76, 0.88, 0.0008],
        fogSun: 0.3,
        fogSky: 300,
        env: 0.7,
        sat: 1.16,
      },
    ],
    [7.4, {}],
    [
      7.43,
      {
        cut: 1,
        sun: [24, 58],
        sunC: [0.62, 1, 0.72],
        sunI: 4.6,
        zen: [0.07, 0.3, 0.22],
        hor: [0.04, 0.19, 0.14],
        low: [0.01, 0.05, 0.035],
        disc: [0, 0, 0],
        glow: [0, 0, 0],
        cloud: [0, 1, 0, 0],
        fog: [0.01, 0.085, 0.078, 0.024],
        fogFall: 0,
        fogSun: 0.35,
        sunFog: [0.2, 0.55, 0.34],
        fogSky: 60,
        env: 1,
        rays: 0,
        ao: [1, 1, 40],
        vignette: 1.3,
        sat: 1.12,
      },
    ],
    [8.58, {}],
    [
      8.61,
      {
        cut: 1,
        sun: [320, 40],
        sunC: [0.42, 0.54, 0.9],
        sunI: 0.42,
        zen: [0.008, 0.014, 0.04],
        hor: [0.03, 0.045, 0.1],
        low: [0.008, 0.008, 0.014],
        stars: 0.55,
        moon: [0.95, 1, 1.1],
        moonD: [-0.35, 0.42, -0.8],
        cloud: [0.25, 0.8, 0.002, 0.4],
        cloudC: [0.05, 0.06, 0.1],
        cloudD: [0.01, 0.014, 0.03],
        disc: [0, 0, 0],
        fog: [0.02, 0.028, 0.06, 0.0015],
        fogSun: 0,
        fogSky: 200,
        env: 0.9,
        sat: 1.12,
        bloom: 1.6,
        vignette: 1.2,
        ao: [0.8, 1, 60],
      },
    ],
  ],
  offset: (w, u, tall) =>
    tall ? [0, 0] : [mix(0.13 * smooth(0.45, 0.95, u), 0.175, smooth(8.6, 8.95, u)), 0], // the wall of words is on the left
  title: (w) =>
    w.word ? { w: names()[0].width + 2, h: 8 } : w.W < w.H * 0.9 ? { w: 1, h: 1 } : { w: 38, h: 13 },
  camera(w, P, A, u, dt) {
    day(w, u, dt);
    if (!w.band && w.W >= w.H * 0.9 && w.W < w.H * 1.55 && u > 6.4 && u < 7.42) {
      P.sub(A)
        .multiplyScalar(mix(1, 1.6 / (w.W / w.H), smooth(6.4, 6.8, u)))
        .add(A);
      A.x -= 0.9;
      P.x -= 0.9;
    }
    if (w.band) {
      const q = names()[0],
        h = Math.tan((w.cam.fov * Math.PI) / 360),
        d = Math.max(36, (q.width * 0.56) / ((h * w.W) / w.H));
      P.set(0, 5.5 + (d - 36) * 0.3, -22 + d);
      A.set(0, q.y1 + d * h * 0.6, -22);
      return;
    }
    if (w.W < w.H * 0.9 && !w.band && u < 1) {
      const k = 1 - smooth(0.05, 0.7, u),
        t = (Math.tan((w.cam.fov * Math.PI) / 360) * w.W) / w.H,
        d = (names()[0].width / 2 + 3.1) / t;
      X.set(0, -10 + d * 0.4, -18.5 + d * 0.91);
      P.lerp(X, k);
      A.lerp(Y.set(0, -11, -18.5), k);
    }
  }, // on a phone, stand further back
  band: { u: 0, look: [0, 2.6, -25], pos: [0, 3.4, 14], fov: 26 },

  *build(w) {
    const { look, scene } = w,
      r = rng(9),
      D = w.detail;
    U.uT = w.time;
    const tall = w.narrow && !w.band;
    carve(
      w.word
        ? [{ text: w.word, top: 0, floors: 3, width: w.word.length * 7, weight: 1.45, gap: 1 }]
        : tall
          ? [
              { text: 'PRANAV', top: 0, floors: 5, width: 33, weight: 1.55, gap: 0.62, skip: 1 },
              { text: 'GARG', top: 5, floors: 5, width: 23, weight: 1.6, gap: 0.7, skip: 1 },
            ]
          : [
              { text: 'PRANAV', top: 1, floors: 3, width: 36, weight: 1.2, gap: 0.95 },
              { text: 'GARG', top: 5, floors: 3, width: 26, weight: 1.25, gap: 1.05 },
            ],
    );
    yield* well(w);
    yield* land(w);
    const mat = w.stoneMat,
      letterMat = w.letterMat,
      flights = w.flights;
    w.birds = new Birds(w, w.phone ? 90 : 190, {
      span: 0.62,
      long: 0.3,
      chord: 0.17,
      body: '#7b8492',
      wing: '#a2aab5',
      tip: '#3a3e47',
      belly: '#8d95a1',
    });
    w.birds.mesh.receiveShadow = false;
    scene.add(w.birds.mesh);
    w.flock = new Flock(w.phone ? 80 : 170, {
      mid: [0, 6, -10],
      spread: 20,
      speed: 8.5,
      ring: 15,
      high: 4,
      room: 1.1,
    });
    w.flock.all.forEach((b, i) => {
      b.home = w.homes[(i * 7) % w.homes.length];
      b.free = 0;
      if (i % 10 < 7) {
        b.p.copy(b.home);
        b.sat = 1;
        b.v.set(Math.sin(i * 5), 0, Math.cos(i * 3));
      }
    });
    const water = (w.water = new Water(w, {
      tone: 1,
      size: [44, 44],
      y: -17,
      deep: [0.012, 0.035, 0.02],
      shallow: [0.05, 0.13, 0.07],
      wave: 0.16,
      scale: 0.5,
      speed: 0.7,
      touch: 22,
      res: w.phone ? 0.5 : 0.6,
      extra:
        'c+=mir*vec3(.10,.13,.10)*uHas*step(vW.y,cameraPosition.y);if(cameraPosition.y<vW.y){vec3 q=refract(-v,-n,1.33);float k=dot(q,q)>0.?1.:0.;vec3 s=mix(vec3(.5,.75,.62),vec3(1.1,1.35,1.1),clamp(q.y,0.,1.))*(1.+1.6*pow(max(dot(q,uSunD),0.),24.));c=mix(uDeep*1.6+uShal*(.3+.5*h),s,k*pow(max(dot(-v,vec3(0.,1.,0.)),0.),1.2));}',
    }));
    scene.add(water.mesh);
    yield 'open';

    /* the gallery on the shaded side */
    const arch = (W, H, sp, cusps = 5) => {
      const s = new T.Shape(
          [
            [-W / 2, 0],
            [W / 2, 0],
            [W / 2, H],
            [-W / 2, H],
          ].map((p) => new T.Vector2(...p)),
        ),
        h = [],
        a = W / 2 - 0.28,
        rise = H - sp - 0.45;
      h.push([-a, 0], [-a, sp]);
      for (let i = 1; i < 50; i++) {
        const t = i / 50,
          x = -a + 2 * a * t,
          d = Math.abs(t * 2 - 1),
          y = sp + rise * Math.pow(1 - Math.pow(d, 2.2), 0.62),
          c = Math.abs(Math.sin(t * Math.PI * cusps)) * 0.16;
        h.push([x * (1 - c * 0.3), y - 0.2 + c]);
      }
      h.push([a, sp], [a, 0]);
      s.holes.push(new T.Path(h.map((p) => new T.Vector2(...p))));
      return new T.ExtrudeGeometry(s, {
        depth: 0.42,
        bevelEnabled: true,
        bevelSize: 0.03,
        bevelThickness: 0.03,
        bevelSegments: 1,
      });
    };
    const col = join([
        at(box(0.62, 0.5, 0.62, 0.03), 0, 0.25, 0),
        at(
          turn(
            [
              [0.27, 0.5],
              [0.3, 0.6],
              [0.24, 0.68],
              [0.24, 1.1],
              [0.28, 1.16],
              [0.24, 1.22],
              [0.2, 1.3],
              [0.2, 1.95],
              [0.26, 2.02],
              [0.22, 2.1],
              [0.3, 2.26],
              [0.36, 2.36],
            ],
            12,
          ),
        ),
        at(box(0.8, 0.22, 0.66, 0.03), 0, 2.46, 0),
      ]),
      hall = [],
      columns = [],
      lampsIn = [];
    for (let s = 0; s < 5; s++) {
      const y = FLOOR + s * 4,
        x = half(N) + 0.2 + s * 2.7,
        w5 = 18;
      hall.push(
        at(box(5.2, 0.4, w5 + 1.2, 0.05), x + 2, y - 0.2, 0),
        at(box(0.3, 4, w5 + 1, 0.05), x + 4.4, y + 2, 0),
      );
      for (const e of [-1, 1]) hall.push(at(box(4.8, 4, 0.5, 0.05), x + 2.3, y + 2, e * (w5 / 2 + 0.2)));
      for (let i = 0; i < 5; i++) {
        const z = (i - 2) * 3.6;
        hall.push(at(arch(3.6, 3.7, 2.35), x + 0.2, y, z, 0, -Math.PI / 2));
        if (s % 2 === 0) hall.push(at(arch(3.6, 3.7, 2.35), x + 2.6, y, z, 0, -Math.PI / 2));
        lampsIn.push([x + 3.9, y + 1.5, z]);
      }
      for (let i = 0; i <= 5; i++)
        for (const q of s % 2 === 0 ? [-0.12, 2.3] : [-0.12]) columns.push([x + q, y, (i - 2.5) * 3.6]);
      hall.push(
        at(
          sheet(24, 3, (u, v) => [-v * 1.1, -v * 0.38 + 0.02 * Math.sin(u * 190), (u - 0.5) * (w5 + 1.6)]),
          x + 0.15,
          y + 3.98,
          0,
        ),
        at(box(1.1, 0.12, w5 + 1.6, 0.03), x - 0.3, y + 3.72, 0),
      );
      for (let i = 0; i <= 10; i++)
        hall.push(at(box(0.7, 0.3, 0.16, 0.03), x - 0.25, y + 3.5, (i - 5) * 1.8, 0, 0, 0.5));
      for (let i = 0; i < 26; i++)
        hall.push(at(box(0.09, 0.55, 0.09, 0.02, 1), x - 0.25, y + 0.28, (i - 12.5) * 0.7));
      hall.push(at(box(0.16, 0.1, w5, 0.02, 1), x - 0.25, y + 0.6, 0));
      yield;
    }
    for (const z of [-5.4, 5.4]) {
      const jh = [
        at(box(2, 0.3, 2.4, 0.05), 0, 0, 0),
        at(
          turn(
            [
              [1.25, 0],
              [1.3, 0.1],
              [1, 0.55],
              [0.55, 0.95],
              [0.2, 1.2],
              [0.1, 1.5],
              [0.02, 1.7],
            ],
            20,
          ),
          0,
          3.05,
          0,
        ),
        at(box(2.5, 0.12, 2.9, 0.03), 0, 3, 0),
      ];
      for (const [a, b] of [
        [-0.85, -1.05],
        [-0.85, 1.05],
        [0.85, -1.05],
        [0.85, 1.05],
      ])
        jh.push(at(col.clone(), a, 0.15, b, 0, 0, 0, [0.5, 1.1, 0.5]));
      hall.push(at(join(jh), half(N) + 0.2 + 3 * 2.7 - 1, FLOOR + 12 + 0.1, z));
    }
    scene.add(mesh(join(hall), mat));
    const cm = new Many(col, mat, columns.length);
    columns.forEach((c) => cm.put(...c));
    scene.add(cm.done().mesh);
    w.lampsIn = lampsIn;
    yield 3;

    /* langurs, and two women with pots */
    const limbs = (w.limbs = troop(w, w.phone ? 14 : 24));
    scene.add(limbs.mesh);
    w.mob = Array.from({ length: w.phone ? 14 : 24 }, (_, i) => ({
      p: V(-15 - r() * 2, 0, -14 + r() * 13),
      d: V(0, 0, 1),
      ph: r() * 9,
      go: 0,
      wait: r() * 3,
      to: null,
      size: 0.82 + r() * 0.55,
      look: 0,
      i,
    }));
    w.goal = null;
    const free = (x, z) =>
        w.mob.every(
          (o) =>
            Math.hypot(o.p.x - x, o.p.z - z) > 1.25 && (!o.to || Math.hypot(o.to.x - x, o.to.z - z) > 1.25),
        ),
      spot = (gx, gz) => {
        for (let i = 0; i < 30; i++) {
          const k = 3 + Math.floor(r() * 5),
            x = gx == null ? -half(k) + 0.5 + r() * 0.5 : gx + (r() - 0.5) * 5,
            z = gz == null ? -14 + r() * 14 : gz + (r() - 0.5) * 5;
          if (Math.abs(z) < half(k) - 0.5 && (free(x, z) || i > 26)) return V(x, 0, z);
        }
        return V(-15, 0, -8);
      };
    w.part({
      from: 1.3,
      to: 2.75,
      update(dt) {
        limbs.begin();
        for (const m of w.mob) {
          m.wait -= dt;
          if (!m.to && m.wait < 0) {
            m.to = w.goal ? spot(w.goal.x, w.goal.z) : spot();
          }
          let run = 0;
          if (m.to) {
            const dx = m.to.x - m.p.x,
              dz = m.to.z - m.p.z,
              l = Math.hypot(dx, dz);
            if (l < 0.25) {
              m.to = null;
              m.wait = 1 + r() * (w.goal ? 2 : 6);
            } else {
              run = 1;
              let ax = dx / l,
                az = dz / l;
              for (const o of w.mob)
                if (o !== m) {
                  const ex = m.p.x - o.p.x,
                    ez = m.p.z - o.p.z,
                    e = Math.hypot(ex, ez) + 0.01;
                  if (e < 1.5) {
                    ax += (ex / e) * (1.5 - e) * 1.4;
                    az += (ez / e) * (1.5 - e) * 1.4;
                  }
                }
              const al = Math.hypot(ax, az) || 1,
                k = Math.min(1, dt * 6);
              m.d.x = mix(m.d.x, ax / al, k);
              m.d.z = mix(m.d.z, az / al, k);
              const v = 3.6 * dt;
              m.p.x += m.d.x * v;
              m.p.z += m.d.z * v;
              m.ph += dt * 1.9;
            }
          }
          m.go = mix(m.go, run, Math.min(1, dt * 7));
          const gy = stone(m.p.x, m.p.z);
          if (m.p.y === 0) m.p.y = gy;
          m.vy = m.vy || 0;
          if (m.p.y > gy + 0.02) {
            m.vy -= 11 * dt;
            m.p.y = Math.max(gy, m.p.y + m.vy * dt);
            if (m.p.y === gy) m.vy = 0;
          } else {
            m.p.y = mix(m.p.y, gy, Math.min(1, dt * 13));
            m.vy = 0;
          }
          m.look = mix(m.look, m.go > 0.3 ? 0 : Math.sin(w.t * 0.5 + m.i * 2) * 0.9, Math.min(1, dt * 2));
          langur(limbs, m, m.go, w.t);
        }
        limbs.end();
      },
      tap(ray) {
        const h = w.hit([flights.mesh], ray);
        if (!h) return;
        w.goal = h.point;
        for (const m of w.mob) {
          m.to = null;
          m.wait = r() * 0.7;
        }
        setTimeout(() => (w.goal = null), 6000);
        return true;
      },
    });
    const skin = new T.Color(0.2, 0.095, 0.05),
      brass = new T.Color(0.75, 0.42, 0.1),
      women = [
        { s: 0, top: new T.Color(0.62, 0.06, 0.03), legs: new T.Color(0.85, 0.3, 0.02) },
        { s: 1.7, top: new T.Color(0.05, 0.22, 0.3), legs: new T.Color(0.7, 0.05, 0.22) },
        { s: 3.6, top: new T.Color(0.7, 0.4, 0.03), legs: new T.Color(0.03, 0.3, 0.2) },
      ],
      walkers = new Limbs(w, 120);
    const wg = w.part({
      to: 1.75,
      update(dt, u, t) {
        walkers.begin();
        for (const q of women) {
          const x = ((t * 0.85 + q.s * 1.4) % 30) - 15;
          person(walkers, V(-x, -10, -half(4) + 0.92), -1, 0, {
            size: 1.05,
            ph: (t * 0.85) / 1.25 + q.s,
            go: 1,
            skin,
            top: q.top,
            legs: q.legs,
            dress: 'sari',
            pot: brass,
          });
        }
        walkers.end();
      },
    });
    wg.group.add(walkers.mesh);
    yield 3;

    /* the studio's bombs. They bounce, then go off in festival colour */
    const bm = bomb({ fine: 0.8 }),
      RB = 0.74,
      tiles = [],
      parts = [
        [
          bm.body,
          new T.MeshPhysicalMaterial({
            color: '#0b0b0d',
            roughness: 0.32,
            clearcoat: 1,
            clearcoatRoughness: 0.12,
          }),
        ],
        [bm.cap, new T.MeshPhysicalMaterial({ color: '#17181c', roughness: 0.4, metalness: 0.4 })],
        [bm.fuse, new T.MeshStandardMaterial({ color: '#c9a477', roughness: 0.95 })],
        [
          bm.crack,
          new T.MeshStandardMaterial({
            color: BRAND.ivory,
            roughness: 0.6,
            emissive: '#ff5a1f',
            emissiveIntensity: 0.6,
          }),
        ],
        [
          bm.star,
          new T.MeshStandardMaterial({ color: BRAND.ivory, emissive: '#ffd9a0', emissiveIntensity: 3 }),
        ],
      ].map(([g, m]) => new Many(g, m, 14));
    const puff = new Sparks(w, 500, { glow: false, gravity: -1.5, drag: 2.5, soft: 0.9 }),
      gulal = new Sparks(w, w.phone ? 2600 : 6000, { glow: false, gravity: -0.55, drag: 1.9, soft: 1 }),
      fizz = new Sparks(w, 900, { gravity: -4, drag: 1, soft: 0.8 }),
      HUES = [
        [1, 0.22, 0.03],
        [0.95, 0.03, 0.28],
        [1, 0.62, 0.02],
        [0.12, 0.55, 0.16],
        [0.05, 0.3, 0.75],
        [0.5, 0.05, 0.6],
      ],
      live = [];
    {
      const m = gulal.mesh.material;
      m.vertexShader = m.vertexShader.replace('s=aC.w*(1.-k*k)', 's=aC.w*(.35+2.1*sqrt(k))');
      m.fragmentShader = m.fragmentShader.replace('min(1.,vC.a*2.)', 'vC.a*vC.a*.62');
    }
    let hue = 0;
    const toss = (x, y, z, vx, vy, vz) => {
        if (live.length >= 14) return;
        live.push({
          p: V(x, y, z),
          v: V(vx, vy, vz),
          q: new T.Quaternion(),
          s: V(r() - 0.5, r() - 0.5, r() - 0.5),
          hits: 0,
          t: 0,
          c: HUES[hue++ % HUES.length],
        });
      },
      turnQ = new T.Quaternion(),
      SM = new T.Matrix4(),
      one = V(1, 1, 1).multiplyScalar(RB);
    const burst = (b) => {
      const { p, c } = b,
        n = w.phone ? 260 : 560;
      for (let i = 0; i < n; i++) {
        const a = r() * TAU,
          z = r() * 1.3 - 0.3,
          k = Math.sqrt(Math.max(0, 1 - z * z)),
          v = (2 + r() * 7.5) * (i % 3 ? 1 : 0.45),
          l = 0.75 + r() * 0.5;
        gulal.add(
          p.x,
          p.y + 0.1,
          p.z,
          Math.cos(a) * k * v,
          z * v + 1.4,
          Math.sin(a) * k * v,
          2.6 + r() * 3.4,
          0.12 + r() * r() * 0.75,
          c[0] * l + 0.03,
          c[1] * l + 0.02,
          c[2] * l + 0.02,
        );
      }
      for (let i = 0; i < 40; i++) {
        const a = r() * TAU,
          v = 4 + r() * 9;
        fizz.add(p.x, p.y, p.z, Math.cos(a) * v, r() * 9, Math.sin(a) * v, 0.5 + r() * 0.5, 0.05, 5, 2.6, 1);
      }
      w.shake = Math.min(1, w.shake + 0.55);
      {
        const i = (w.dyed = ((w.dyed ?? -1) + 1) % 8),
          z = Math.max(-half(0), Math.min(p.z, -12));
        U.uDye.value[i].set(p.x, p.y + 0.4, p.z, 2.6 + r() * 1.6);
        U.uDyeC.value[i].set(c[0] * 0.8 + 0.02, c[1] * 0.8 + 0.02, c[2] * 0.8 + 0.02, 1);
      }
      w.flock.scare(p.x, p.y, p.z, 14);
      for (const g of tiles) {
        const d = Math.hypot(g.position.x - p.x, g.position.y - p.y, g.position.z - p.z);
        if (d < 9) {
          const k = 1 - d / 9;
          g.roll += (r() - 0.5) * 5 * k;
          g.tip -= 3.4 * k;
          g.hop += 3 * k;
          if (k > 0.3) {
            g.face.color.setRGB(c[0] * 0.8, c[1] * 0.8, c[2] * 0.8);
            g.dye = 1;
          }
        }
      }
    };
    const bp = w.part({
      from: 6.45,
      to: 7.42,
      update(dt) {
        w.tossed = (w.tossed || 0) - dt;
        if (w.tossed < 0) {
          w.tossed = 1.25;
          toss(
            -9 + r() * 14,
            -r() * 3,
            -R + 2.6 + r() * 4,
            (r() - 0.5) * 2.6,
            1.5 + r() * 2.2,
            2.8 + r() * 1.8,
          );
        }
        for (const m of parts) m.clear();
        for (const b of live) {
          b.t += dt;
          for (let s = 0; s < 3; s++) {
            const h = dt / 3,
              p = b.p,
              v = b.v,
              ox = p.x,
              oz = p.z;
            v.y -= 9.8 * h;
            p.addScaledVector(v, h);
            const g = stone(p.x, p.z) + RB;
            if (p.y < g) {
              const side = stone(ox, p.z) + RB,
                front = stone(p.x, oz) + RB,
                sp = v.length();
              if (g - p.y > 0.2 && (side <= p.y + 0.1 || front <= p.y + 0.1)) {
                if (side <= p.y + 0.1) {
                  v.x *= -0.6;
                  p.x = ox;
                }
                if (front <= p.y + 0.1) {
                  v.z *= -0.6;
                  p.z = oz;
                }
              } else {
                p.y = g;
                if (Math.abs(v.y) > 1) b.hits++;
                v.y = Math.abs(v.y) * (Math.abs(v.y) > 0.7 ? 0.68 : 0);
                v.x *= 0.93;
                v.z *= 0.93;
                b.s.set(v.z / RB, 0, -v.x / RB);
              }
              if (sp > 2.4)
                for (let q = 0; q < 4; q++)
                  puff.add(
                    p.x,
                    p.y - RB,
                    p.z,
                    (r() - 0.5) * 1.8,
                    r() * 0.9,
                    (r() - 0.5) * 1.8,
                    0.7 + r() * 0.5,
                    0.12 + r() * 0.18,
                    0.6,
                    0.38,
                    0.24,
                  );
            }
          }
          turnQ.set(b.s.x * dt * 0.5, b.s.y * dt * 0.5, b.s.z * dt * 0.5, 1).normalize();
          b.q.premultiply(turnQ).normalize();
          SM.compose(b.p, b.q, one);
          for (const m of parts) m.set(m.mesh.count, SM);
          const e = X.copy(bm.end).multiplyScalar(RB).applyQuaternion(b.q).add(b.p);
          for (let i = 0; i < 2; i++)
            fizz.add(
              e.x,
              e.y,
              e.z,
              (r() - 0.5) * 2.4,
              r() * 2.4,
              (r() - 0.5) * 2.4,
              0.25 + r() * 0.3,
              0.028,
              4.5,
              2.3,
              0.8,
            );
        }
        for (let i = live.length; i--;) {
          const b = live[i];
          if (b.t > 3.1 || b.hits > 4 || b.p.y < U.uLevel.value) {
            burst(b);
            if (b.p.y < U.uLevel.value + 0.4) water.drop(b.p.x, b.p.z, 1.4, 0.03);
            live.splice(i, 1);
          }
        }
        for (const m of parts) m.done();
      },
      tap(ray) {
        const p = ray.origin,
          d = ray.direction;
        toss(p.x + d.x * 2, p.y + d.y * 2 + 0.3, p.z + d.z * 2, d.x * 11, d.y * 11 + 3, d.z * 11);
        return true;
      },
    });
    bp.group.add(...parts.map((m) => m.mesh), puff.mesh, gulal.mesh, fizz.mesh);
    yield 3;

    /* anything that pours down the stairs: sand in May, water in July */
    const sand = falls(w, {
        cover: 0.5,
        wide: [0.5, 1.5],
        speed: 2,
        color: [0.92, 0.58, 0.28],
        grain: 1,
        seed: 6,
        reach: 0.1,
      }),
      storm = motes(w, {
        n: Math.round(2600 * D),
        box: [34, 18, 34],
        size: [0.012, 0.05],
        fall: [9, -0.6, 2.4],
        drift: 0.8,
        color: [0.95, 0.6, 0.32],
        alpha: 0.5,
        glow: false,
        streak: 0.035,
        near: 0.6,
      }),
      sp = w.part({
        from: 3.45,
        to: 4.8,
        update(dt, u) {
          sand.userData.u.uAmt.value = smooth(3.5, 3.9, u) * smooth(4.8, 4.4, u);
          sand.light(w.light);
          storm.userData.u.uA.value = 0.55 * sand.userData.u.uAmt.value;
        },
      });
    sp.group.add(sand, storm);
    w.shake = 0;
    yield 4;

    /* lamps and dusty light in the gallery */
    const flameG = turn(
        [
          [0.0, 0],
          [0.018, 0.02],
          [0.026, 0.055],
          [0.02, 0.11],
          [0.009, 0.17],
          [0, 0.22],
        ],
        8,
      ),
      flameM = new T.ShaderMaterial({
        uniforms: { uT: w.time, uOn: { value: 1 } },
        vertexShader:
          'uniform float uT;varying float vY;void main(){vY=position.y/.25;vec3 p=position;float k=instanceMatrix[3].x*3.1+instanceMatrix[3].z*5.7;p.x+=vY*vY*.03*sin(uT*7.+k);p.z+=vY*vY*.03*sin(uT*5.3+k*2.);p.y*=1.+.16*sin(uT*11.+k);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}',
        fragmentShader:
          'uniform float uOn;varying float vY;void main(){gl_FragColor=vec4(mix(vec3(9.,4.4,1.1),vec3(7.,1.8,.2),vY)*uOn,1.);}',
      }),
      clay = new T.MeshStandardMaterial({ color: '#8a4326', roughness: 0.85 }),
      cup = turn(
        [
          [0, 0],
          [0.07, 0],
          [0.12, 0.045],
          [0.13, 0.08],
          [0.11, 0.08],
          [0.09, 0.05],
          [0, 0.045],
        ],
        12,
      );
    w.flameG = flameG;
    w.flameM = flameM;
    const hp = w.part({
        from: 4.3,
        to: 5.7,
        update(dt, u, t) {
          lampL.intensity = 26 * (0.9 + 0.1 * Math.sin(t * 9));
        },
      }),
      hf = new Many(flameG, flameM, 40, { shadow: false }),
      hc = new Many(cup, clay, 40);
    for (const [x, y, z] of lampsIn) {
      hf.put(x, y + 0.07, z, 0, 0, 0, 1.3);
      hc.put(x, y, z, 0, 0, 0, 1.4);
    }
    const lampL = new T.PointLight('#ff9a45', 26, 11, 2);
    lampL.position.set(half(N) + 8.6, FLOOR + 9.4, -1);
    const dust = motes(w, {
      n: Math.round(420 * D),
      box: [16, 9, 16],
      size: [0.008, 0.024],
      fall: [0.02, -0.03, 0],
      drift: 0.5,
      color: [1, 0.74, 0.42],
      alpha: 0.75,
      near: 0.8,
    });
    hp.group.add(hf.done().mesh, hc.done().mesh, lampL, dust);
    for (const z of [-5.4, -1.8, 1.8]) {
      const b = beam(w, { from: 0.5, to: 1.1, length: 13, color: [1, 0.66, 0.34], power: 0.06 });
      b.position.set(4, -7.2, z);
      b.rotation.set(0, 0, 1.02);
      hp.group.add(b);
    }
    yield 5;

    /* the monsoon */
    const wet = falls(w, { cover: 0.74, wide: [1, 2.8], speed: 3.3, color: [0.86, 0.95, 1] }),
      rain = motes(w, {
        n: Math.round(3600 * D),
        box: [26, 20, 26],
        size: [0.004, 0.009],
        fall: [-1.2, -17, 0.8],
        drift: 0.05,
        color: [0.72, 0.8, 0.86],
        alpha: 0.34,
        glow: false,
        streak: 0.028,
        near: 0.5,
      }),
      splash = new Sparks(w, 900, { glow: false, gravity: -9, drag: 0.4, soft: 0.7 });
    const feather = drawn(256, 512, (x, W, H) => {
        x.clearRect(0, 0, W, H);
        for (let i = 0; i < 150; i++) {
          const y = H * (1 - i / 160),
            l = W * 0.5 * Math.sin(Math.PI * Math.min(1, (i / 150) * 0.75 + 0.2));
          x.strokeStyle = `hsl(${95 + r() * 50} 55% ${20 + r() * 22}%)`;
          x.lineWidth = 2.2;
          for (const s of [-1, 1]) {
            x.beginPath();
            x.moveTo(W / 2, y);
            x.quadraticCurveTo(W / 2 + s * l * 0.5, y - 24, W / 2 + s * l * (0.75 + r() * 0.25), y - 46);
            x.stroke();
          }
        }
        x.strokeStyle = '#c8b98a';
        x.lineWidth = 4;
        x.beginPath();
        x.moveTo(W / 2, H);
        x.lineTo(W / 2, 60);
        x.stroke();
        for (const [c, a, b, dy] of [
          ['#8a5a14', 84, 92, 0],
          ['#1f8f6b', 70, 76, 4],
          ['#b97a1c', 56, 60, 8],
          ['#0aa0b8', 42, 44, 10],
          ['#101a5c', 27, 26, 20],
        ]) {
          x.fillStyle = c;
          x.beginPath();
          x.ellipse(W / 2, 104 + dy, a, b, 0, 0, TAU);
          x.fill();
        }
      }),
      fg = sheet(2, 5, (a, b) => [
        (a - 0.5) * 0.42 * (0.5 + b * 0.6),
        b * 1.5,
        -0.16 * b * b + Math.abs(a - 0.5) * 0.05,
      ]),
      fm = new T.MeshPhysicalMaterial({
        map: feather,
        alphaTest: 0.35,
        side: T.DoubleSide,
        roughness: 0.4,
        sheen: 1,
        sheenColor: new T.Color('#1fb5a0'),
        sheenRoughness: 0.3,
        emissive: '#1b6a4c',
        emissiveIntensity: 0.12,
        emissiveMap: feather,
      }),
      fan = new Many(fg, fm, 84),
      pea = new Limbs(w, 60, { rough: 0.4, sheen: 1 }),
      blue = new T.Color(0.01, 0.06, 0.34),
      teal = new T.Color(0.01, 0.16, 0.12),
      PP = V(8.9, -10, -15.3);
    const rp = w.part({
      from: 5.5,
      to: 6.95,
      update(dt, u, t) {
        const k = smooth(5.5, 5.85, u) * smooth(6.95, 6.6, u);
        wet.userData.u.uAmt.value = k;
        wet.light(w.light);
        rain.userData.u.uA.value = 0.4 * k;
        for (let i = 0; i < 9 * k; i++) {
          const x = (r() - 0.5) * 26,
            z = -half(3 + Math.floor(r() * 3)) + r() * 1.3,
            y = stone(x, z);
          splash.add(
            x,
            y + 0.02,
            z,
            (r() - 0.5) * 0.9,
            1 + r() * 1.2,
            (r() - 0.5) * 0.9,
            0.3,
            0.014,
            0.8,
            0.88,
            0.92,
          );
        }
        for (let i = 0; i < 2; i++) water.drop((r() - 0.5) * 20, (r() - 0.5) * 20, 0.25, 0.006);
        if (r() < dt * 0.16 && !w.still) w.flash = 1;
        w.flash = (w.flash || 0) * Math.exp(-dt * 6);
        w.sun.intensity += w.flash * 5;
        const open = smooth(5.62, 5.95, u),
          turnA = -0.5 + Math.sin(t * 0.35) * 0.5,
          sh = Math.sin(t * 24) * 0.012 * open,
          dx = Math.sin(turnA),
          dz = Math.cos(turnA),
          P = V(PP.x, PP.y, PP.z);
        fan.clear();
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 28; i++) {
            const a = (i / 27 - 0.5) * Math.PI * 1.12 * open + sh * (i % 2 ? 1 : -1),
              l = (1 + j * 0.26) * mix(0.75, 1, open),
              up = mix(-0.12, 1, open),
              q = V(Math.sin(a) * dz, Math.cos(a) * up + (1 - open) * 0.05, -Math.sin(a) * dx),
              b = V(q.x - dx * mix(1.4, 0.22, open), q.y, q.z - dz * mix(1.4, 0.22, open)).normalize();
            X.set(dx, 0, dz);
            Y.copy(b);
            Z.copy(X).addScaledVector(Y, -X.dot(Y)).normalize();
            X.copy(Y).cross(Z);
            B.makeBasis(X.multiplyScalar(l), Y.multiplyScalar(l), Z.multiplyScalar(l)).setPosition(
              P.x - dx * (0.2 + j * 0.02),
              P.y + 0.62,
              P.z - dz * (0.2 + j * 0.02),
            );
            fan.set(j * 28 + i, B);
          }
        fan.done();
        pea.begin();
        const f = (a, b, c) => V(P.x + dz * a + dx * c, P.y + b, P.z - dx * a + dz * c),
          step = Math.sin(t * 3) * 0.04 * open;
        pea.add(f(0, 0.56, -0.2), f(0, 0.62, 0.14), 0.13, 0.17, blue, 0.3);
        pea.add(f(0, 0.7, 0.2), f(0, 1.06, 0.27 + step), 0.1, 0.05, blue, 0.4);
        pea.add(f(0, 1.08, 0.27 + step), f(0, 1.12, 0.3 + step), 0.065, 0.055, blue, 0.4);
        pea.add(f(0, 1.1, 0.34 + step), f(0, 1.07, 0.43 + step), 0.024, 0.008, HORNY);
        for (let i = -2; i <= 2; i++) {
          const a = f(i * 0.025, 1.17, 0.28 + step),
            b = f(i * 0.05, 1.31, 0.26 + step);
          pea.add(a, b, 0.004, 0.004, blue);
          pea.add(b, b, 0.016, 0.016, teal, 0.4);
        }
        for (const s of [-1, 1]) {
          pea.add(f(s * 0.035, 1.11, 0.335 + step), f(s * 0.035, 1.11, 0.335 + step), 0.014, 0.014, WHITE, 1);
          pea.add(f(s * 0.07, 0.5, 0.02), f(s * 0.08, 0.26 + step * s, 0.06), 0.035, 0.02, HORNY);
          pea.add(f(s * 0.08, 0.26 + step * s, 0.06), f(s * 0.08, 0.03, 0.0), 0.018, 0.016, HORNY);
          pea.add(f(s * 0.08, 0.02, 0), f(s * 0.1, 0.02, 0.12), 0.014, 0.01, HORNY);
          pea.add(f(s * 0.15, 0.62, -0.05), f(s * 0.13, 0.55, -0.36), 0.09, 0.03, BROWN);
        }
        pea.end();
      },
    });
    rp.group.add(wet, rain, splash.mesh, fan.mesh, pea.mesh);
    yield 6;

    /* the short word, or wait for the long one: its last letters come up out of the water when it falls, and the bombs rock them */
    const last = letters.length - 1,
      size = Math.min(1, 5 / Math.max(1, letters.length)), // five blocks at full size, or more of them smaller
      apart = (last - before.length + 1) / 2; // how far the short word sits from its place in the long one
    tiles.push(
      ...letters.map(({ letter: c }) => {
        const g = new T.Group(),
          l = solid(c, { height: 1.55, weight: 0.135, depth: 0.16, bevel: 0.02 }),
          b = mesh(box(2.3, 2.3, 0.8, 0.13, 3), letterMat),
          f = mesh(l.letters[0].g, new T.MeshStandardMaterial({ color: '#7e2a12', roughness: 0.8 }));
        f.position.set(0, 0, 0.42);
        g.add(b, f);
        g.scale.setScalar(0.8 * size);
        return Object.assign(g, { face: f.material, roll: 0, tip: 0, hop: 0, a: 0, b: 0, c: 0, dye: 0 });
      }),
    );
    const clayRed = new T.Color('#7e2a12'),
      wp = w.part({
        from: 6.5,
        to: 7.45,
        update(dt, u, t) {
          tiles.forEach((g, i) => {
            for (const [v, q, k] of [
              ['roll', 'a', 9],
              ['tip', 'b', 12],
              ['hop', 'c', 16],
            ]) {
              g[v] += (-g[q] * k - g[v] * 1.3) * dt;
              g[q] += g[v] * dt;
            }
            g.dye = Math.max(0, g.dye - dt * 0.12);
            if (g.dye < 0.4) g.face.color.lerp(clayRed, Math.min(1, dt));
            const { late } = letters[i],
              rise = late ? smooth(-0.25, 0.55, Math.sin(t * 0.42 - (i - before.length) * 0.22 - 0.9)) : 1,
              x =
                (i -
                  last / 2 +
                  (late ? 0 : (1 - smooth(-0.25, 0.3, Math.sin(t * 0.42 - 0.9))) * apart * 0.66)) *
                  1.98 *
                  size +
                0.1;
            g.position.set(
              x,
              U.uLevel.value + mix(-1.5, 0.78, rise) + Math.sin(t * 1.1 + i) * 0.07 + g.c * 0.5,
              -8.6,
            );
            g.rotation.set(
              Math.sin(t * 0.8 + i) * 0.04 + g.b * 0.4,
              Math.sin(i * 7) * 0.09,
              Math.sin(t * 0.7 + i * 2) * 0.045 + g.a * 0.5,
            );
            if (late && rise > 0.05 && rise < 0.95) water.drop(x + (r() - 0.5) * 2, -8.2 + r(), 0.5, 0.016);
          });
        },
        tap(ray) {
          const p = w.floor(ray, U.uLevel.value);
          if (p)
            for (let i = 0; i < 5; i++)
              water.drop(p.x + (r() - 0.5) * 0.6, p.z + (r() - 0.5) * 0.6, 1.1, 0.02);
          return true;
        },
      });
    wp.group.add(...tiles);
    const bowl = afloat({ phone: w.phone, level: U.uLevel, drop: (x, z) => water.drop(x, z, 0.35, 0.02) });
    bowl.part = w.part({ from: 6.5, to: 7.45, update: (dt, u, t) => bowl.tick(dt, t, w.shake) });
    bowl.part.group.add(bowl.group);
    yield 7;

    /* under the water: fish, a turtle, light */
    const fish = new Fish(w, 160, {
        long: 0.62,
        tall: 0.34,
        thick: 0.19,
        top: '#5d6a35',
        belly: '#d9c48c',
        tail: 0.2,
        fin: 0.12,
        metal: 0.15,
        pattern:
          'c=mix(c,vec3(.75,.32,.05),smoothstep(.55,.7,sin(vF.z*9.+vI.r*20.)*.5+.5)*.35*step(vI.w,.5));',
      }),
      shoal = new Flock(w.phone ? 60 : 120, {
        mid: [-1, -12.4, -7.4],
        spread: 6,
        speed: 1.4,
        room: 0.6,
        ring: 3,
        high: 1.5,
        turn: 1.1,
      }),
      silt = motes(w, {
        n: Math.round(700 * D),
        box: [18, 10, 18],
        size: [0.006, 0.022],
        fall: [0.05, 0.02, 0.03],
        drift: 0.7,
        color: [0.4, 0.75, 0.45],
        alpha: 0.4,
        near: 0.6,
      }),
      tl = new Limbs(w, 60, { rough: 0.5 }),
      shell = mesh(
        at(ball(1, 28, 18), 0, 0, 0, 0, 0, 0, [0.52, 0.24, 0.64]),
        stuff(
          look.tile({
            size: 256,
            bump: 0.5,
            height: 'vec3 k=cells(p,5.);h=-.03*smoothstep(.12,.0,k.x)+.01*k.z;id=k;',
            colour:
              'c=mix(vec3(.11,.1,.035),vec3(.24,.2,.07),id.z);c=mix(c,vec3(.03,.03,.015),smoothstep(.1,.0,id.x));rough=.45;',
          }),
          { scale: 0.8, local: true, key: 'shell' },
        ),
      ),
      olive = new T.Color(0.17, 0.19, 0.07),
      pale = new T.Color(0.5, 0.45, 0.2),
      TP = V(),
      TD = V();
    const shafts = [];
    for (let i = 0; i < 9; i++) {
      const b = beam(w, {
        from: 0.2 + r() * 0.4,
        to: 0.7 + r(),
        length: 15,
        color: [0.42, 0.9, 0.5],
        power: 0.05 + r() * 0.06,
      });
      b.position.set((r() - 0.6) * 15, -7.6, -2 - r() * 11);
      b.rotation.set(0.22, 0, 0.12 + r() * 0.1);
      b.material.fragmentShader = b.material.fragmentShader.replace(
        'vU.y*vU.y',
        'vU.y*vU.y*smoothstep(1.,.8,vU.y)',
      );
      shafts.push(b);
    }
    const up = w.part({
      from: 7.42,
      to: 8.6,
      update(dt, u, t) {
        fish.begin();
        shoal.update(dt, t);
        for (const b of shoal.all) {
          if (b.p.y > -9.6) b.v.y -= dt * 3;
          const g = stone(b.p.x, b.p.z) + 0.5;
          if (b.p.y < g) {
            b.p.y = mix(b.p.y, g, 0.1);
            b.v.x -= b.p.x * dt * 0.4;
            b.v.z -= b.p.z * dt * 0.4;
          }
          fish.add(
            b.p,
            b.v.x,
            b.v.y * 0.5,
            b.v.z,
            0.7 + b.sp * 0.7,
            b.ph * 3,
            0.8 + b.sp * 0.2,
            0.85,
            0.75 + (b.i % 5) * 0.1,
          );
        }
        fish.end();
        const a = t * 0.13;
        TP.set(1.4 + Math.cos(a) * 2.2, -12.3 + Math.sin(a * 2.3) * 0.5, -4.4 + Math.sin(a) * 1.8);
        TD.set(-Math.sin(a), Math.cos(a * 2.3) * 0.25, Math.cos(a)).normalize();
        shell.position.copy(TP);
        face(shell.quaternion, TD.x, TD.y, TD.z);
        tl.begin();
        const f = (x, y, z) => V(x, y, z).applyQuaternion(shell.quaternion).add(TP),
          s = t * 2;
        tl.add(f(0, 0.02, 0.5), f(0, 0.1, 0.86), 0.1, 0.13, olive, 0.3);
        for (const e of [-1, 1]) {
          tl.add(f(e * 0.09, 0.15, 0.93), f(e * 0.09, 0.15, 0.93), 0.025, 0.025, BLACK, 1);
          const q = Math.sin(s) * 0.5;
          let o = f(e * 0.4, 0, 0.34);
          for (const [d, wd] of [
            [0.3, 0.1],
            [0.6, 0.075],
            [0.86, 0.03],
          ]) {
            const n = f(
              e * (0.4 + d * Math.cos(q * d)),
              Math.sin(q * d * 1.4) * d * 0.8,
              0.34 - d * d * 0.45,
            );
            tl.add(o, n, wd * 1.15, wd, olive, 0.3);
            o = n;
          }
          tl.add(
            f(e * 0.3, 0, -0.42),
            f(e * 0.5, -0.05, -0.72 + Math.sin(s + e) * 0.08),
            0.085,
            0.04,
            olive,
            0.3,
          );
        }
        tl.add(f(0, -0.1, 0.3), f(0, -0.1, -0.3), 0.3, 0.26, pale, 0.2);
        tl.end();
        for (const [i, b] of shafts.entries())
          b.userData.u.uP.value = 0.05 + 0.05 * Math.sin(t * 0.6 + i * 2) ** 2;
      },
      tap(ray) {
        shoal.scare(0, 0, 0, 0);
        for (const b of shoal.all) {
          const d = ray.distanceToPoint(b.p);
          if (d < 3) {
            b.v.addScaledVector(X.copy(b.p).sub(ray.origin).normalize(), 5);
          }
        }
        return true;
      },
    });
    up.group.add(fish.mesh, silt, tl.mesh, shell, ...shafts);
    yield 8;

    /* one night: a lamp for every step */
    const spots = [];
    for (let k = 0; k < N; k++)
      for (let s = 0; s < 4; s++) {
        const a = half(k) - 0.98,
          y = -(k + 1) * DH;
        if (y < -16.4) continue;
        const q = s ? null : names().find((n) => k + 1 >= n.top && k < n.top + n.floors);
        for (let x = -Math.floor(a / 1.2) * 1.2 + 0.6; x < a; x += 1.2) {
          if ((s === 1 && Math.abs(x) < HALL + 0.6) || (q && Math.abs(x) < q.width / 2 + 0.3)) continue;
          if (s === 2 && k < 3) continue;
          const p = [
            [x, -a],
            [a, x],
            [x, a],
            [-a, x],
          ][s];
          spots.push([p[0], y, p[1]]);
        }
      }
    spots.push(...w.steps);
    const lf2 = new Many(flameG, flameM, spots.length, { shadow: false, receive: false }),
      lc2 = new Many(cup, clay, spots.length, { shadow: false });
    for (const [x, y, z] of spots) {
      lf2.put(x, y + 0.06, z);
      lc2.put(x, y, z);
    }
    const FL = w.phone ? 60 : 130,
      ff = new Many(flameG, flameM, FL, { shadow: false }),
      fc = new Many(
        join([
          cup.clone(),
          at(
            sheet(16, 2, (u, v) => {
              const q = u * TAU,
                d = 0.1 + v * 0.2 * (0.7 + 0.3 * Math.abs(Math.sin(q * 4)));
              return [Math.cos(q) * d, 0.02 + v * v * 0.05, Math.sin(q) * d];
            }),
            0,
            0,
            0,
          ),
        ]),
        new T.MeshStandardMaterial({ color: '#c8571e', roughness: 0.7, side: T.DoubleSide }),
        FL,
      ),
      float = Array.from({ length: FL }, () => ({
        x: -11.5 + r() * 21,
        z: (r() - 0.5) * 23,
        vx: 0,
        vz: 0,
        k: r() * 9,
      })),
      glowG = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      pools = new Many(
        glowG,
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          vertexShader:
            'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
          fragmentShader:
            'varying vec2 vU;void main(){float d=dot(vU,vU);gl_FragColor=vec4(vec3(.6,.2,.04)*exp(-d*5.)*max(0.,1.-d),1.);}',
        }),
        FL,
        { shadow: false },
      ),
      folk = new Limbs(w, 420),
      fl = [0, 1, 2].map(() => new T.PointLight('#ff8a3a', 9, 9, 2)),
      sit = [
        [-7.4, 0],
        [-3.1, 1],
        [1.4, 2],
        [5.6, 0],
        [9, 1],
      ];
    const np = w.part({
      from: 8.6,
      to: 99,
      update(dt, u, t) {
        const y = U.uLevel.value;
        ff.clear();
        fc.clear();
        pools.clear();
        for (const f of float) {
          f.vx += Math.sin(t * 0.1 + f.k) * dt * 0.05;
          f.vz += Math.cos(t * 0.13 + f.k * 2) * dt * 0.05;
          const a = half(7) - 1.8,
            m = Math.exp(-dt * 0.5);
          f.vx *= m;
          f.vz *= m;
          if (Math.abs(f.x) > a) f.vx -= Math.sign(f.x) * dt;
          if (Math.abs(f.z) > a) f.vz -= Math.sign(f.z) * dt;
          if (f.x > 9.6) f.vx -= dt * 2;
          f.x += f.vx * dt;
          f.z += f.vz * dt;
          const h = y + 0.01 + Math.sin(t * 1.3 + f.x + f.z) * 0.012;
          ff.put(f.x, h + 0.06, f.z, 0, 0, 0, 0.8);
          fc.put(f.x, h, f.z, 0, f.k);
          pools.put(f.x, h + 0.012, f.z, 0, 0, 0, 1.9);
        }
        ff.done();
        fc.done();
        pools.done();
        if (r() < dt * 1.2) water.drop((r() - 0.5) * 20, (r() - 0.5) * 20, 0.12);
        fl.forEach((l, i) => {
          l.position.set(-3 + i * 3.4, y + 0.8, 1 - i * 3);
          l.intensity = 7 + Math.sin(t * 8 + i * 2);
        });
        folk.begin();
        for (const [i, [x, c]] of sit.entries()) {
          const q = women[c],
            z = -half(4) + 1.05,
            k = Math.sin(t * 0.7 + i * 2) * 0.5 + 0.5;
          person(folk, V(x, -10, z), Math.sin(i) * 0.25, 1, {
            size: 1,
            sit: 1,
            skin,
            top: q.top,
            legs: q.legs,
            dress: 'sari',
            lean: 0.5 + k * 0.25,
            look: Math.sin(i * 3 + t * 0.2) * 0.8,
            tilt: 0.5,
            arms: [V(x - 0.16, -9.62 + k * 0.1, z + 0.7), V(x + 0.16, -9.62 + k * 0.1, z + 0.7)],
          });
        }
        folk.end();
      },
      tap(ray) {
        const p = w.floor(ray, U.uLevel.value);
        if (!p) return;
        for (let i = 0; i < 6; i++) water.drop(p.x + (r() - 0.5) * 0.5, p.z + (r() - 0.5) * 0.5, 1.2, 0.02);
        for (const f of float) {
          const dx = f.x - p.x,
            dz = f.z - p.z,
            d = Math.hypot(dx, dz) + 0.2;
          if (d < 7) {
            f.vx += ((dx / d) * 2.2) / (1 + d);
            f.vz += ((dz / d) * 2.2) / (1 + d);
          }
        }
        return true;
      },
    });
    np.group.add(lf2.done().mesh, lc2.done().mesh, ff.mesh, fc.mesh, pools.mesh, folk.mesh, ...fl);
  },
  tick(w, dt, u) {
    const t = w.t,
      L = U.uLevel,
      last = names().at(-1),
      base = last && names().length > 1 ? last.y1 : -16,
      dark = u > 8.6 ? 0.1 : 1,
      words = smooth(6.6, 6.95, u) * smooth(7.5, 7.4, u);
    L.value =
      u < 5.4
        ? mix(base - 1.2, -20.6, smooth(0, 3, u))
        : u < 7.42
          ? mix(mix(-20.6, -11.6, smooth(5.5, 6.3, u)), -10.2 + 1.9 * Math.sin(t * 0.3 + 0.6), words)
          : u < 8.6
            ? -8.7
            : base - 0.75;
    w.water.u.uShal.value.set(0.05, 0.13, 0.07).multiplyScalar(dark);
    w.water.u.uDeep.value.set(0.012, 0.035, 0.02).multiplyScalar(dark);
    w.water.u.uWave.value = u > 8.6 ? 0.07 : 0.16;
    w.water.y = w.water.mesh.position.y = L.value;
    U.uWet.value = smooth(5.5, 5.8, u) * mix(1, 0.35, smooth(6.7, 7.1, u)) * smooth(8.8, 8.5, u);
    U.uGreen.value = smooth(5.8, 7, u) * mix(1, 0.3, smooth(8.5, 8.7, u));
    U.uLamp.value = smooth(8.55, 8.7, u);
    U.uSunny.value = u > 7.42 && u < 8.6 ? 1 : smooth(0.5, 6, w.light.sunI) * (u > 8.6 ? 0 : 1);
    for (const c of U.uDyeC.value) c.w = u > 7.42 || u < 6.3 ? 0 : Math.max(0, c.w - dt * 0.012);
    U.uDust.value = smooth(3.5, 4, u) * smooth(5.9, 5.5, u);
    const f = w.flock,
      on = u < 2.4 || (u > 6.7 && u < 7.42);
    w.birds.mesh.visible = on;
    if (on) {
      if (w.pointing() && u < 1.5) {
        const r = w.ray();
        for (const b of f.all)
          if (b.sat && r.distanceToPoint(b.p) < 1.5) {
            b.sat = 0;
            b.free = 5 + w.rand() * 8;
            b.v.set(w.rand() - 0.5, 1.2, 0.8 + w.rand()).multiplyScalar(5);
          }
      }
      if (w.rand() < dt * 0.12 && u < 1.8) {
        const h = w.homes[Math.floor(w.rand() * w.homes.length)];
        f.scare(h.x, h.y, h.z, 5);
      }
      f.update(dt, t);
      w.birds.begin();
      f.draw(w.birds);
      w.birds.end();
    }
  },
  tap(w, ray, u) {
    if (u < 1.6) {
      for (const b of w.flock.all)
        if (b.sat && ray.distanceToPoint(b.p) < 6) {
          b.sat = 0;
          b.free = 6 + w.rand() * 8;
          b.v.set(w.rand() - 0.5, 1.4, 0.6 + w.rand()).multiplyScalar(5);
        }
    }
  },
  log(w, u) {
    const d = Math.max(0, Math.round(w.P.y - U.uLevel.value));
    return [
      u < 0.6
        ? 'January'
        : u < 1.6
          ? 'February'
          : u < 2.6
            ? 'March'
            : u < 3.5
              ? 'April'
              : u < 4.6
                ? 'May'
                : u < 5.5
                  ? 'June'
                  : u < 6.6
                    ? 'July'
                    : u < 7.42
                      ? 'August'
                      : u < 8.6
                        ? 'September'
                        : 'November',
      u > 7.42 && u < 8.6 ? 'under the water' : d < 1 ? 'at the water' : d + ' m above the water',
    ];
  },
};
const X = V(),
  Y = V(),
  Z = V(),
  B = new T.Matrix4(),
  HORNY = new T.Color(0.3, 0.25, 0.18),
  WHITE = new T.Color(0.8, 0.8, 0.75),
  BROWN = new T.Color(0.3, 0.2, 0.1),
  BLACK = new T.Color(0.01, 0.01, 0.01);

/* The day. On the rim you hold the sun: it follows the pointer from one side of the sky to the other, and left alone it goes on slowly by itself. */
let sunAt = -0.5,
  sunTo = -0.5;
function day(w, u, dt) {
  const k = 1 - smooth(0.7, 1.25, u),
    L = w.light;
  if (w.band) return;
  if (w.pointing()) sunTo = clamp(w.mouse.px, -1, 1);
  else if (!w.still) sunTo = mix(sunTo, -0.5 * Math.cos(w.t * 0.06), Math.min(1, dt * 0.5));
  sunAt = w.t < 0.1 ? sunTo : mix(sunAt, sunTo, Math.min(1, dt * 1.6));
  if (k <= 0) return;
  const s = sunAt,
    side = Math.abs(s),
    az = Math.sign(s) * mix(14, 76, side),
    el = mix(56, 21, Math.pow(side, 1.3)),
    a = (mix(L.sun[0], az, k) * Math.PI) / 180,
    e = (mix(L.sun[1], el, k) * Math.PI) / 180,
    low = smooth(0.55, 1, side) * k;
  w.dir.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
  w.look.skyU.uSun.value.copy(w.dir);
  w.look.U.uSunD.value.copy(w.dir);
  w.sun.color.setRGB(1, mix(L.sunC[1], 0.68, low), mix(L.sunC[2], 0.38, low));
  w.sun.intensity = L.sunI * mix(1, 0.92, low);
}
if (TALL)
  for (const r of plan.routes)
    for (const k of r.keys) {
      if (k[0] < 0.6) k[3] = 62;
      const o = {
        7: [
          [0.6, -4.8, 10.4],
          [0, -11.4, -9],
        ],
        7.3: [
          [0.4, -5.4, 9],
          [0, -11.6, -9],
        ],
        8: [
          [-1, -13.6, 7],
          [-3, -17, -13],
        ],
        8.4: [
          [-1, -14.4, 6],
          [-2, -16.4, -12],
        ],
        9: [
          [0, 9, 35],
          [0, -18.5, -16],
        ],
        9.5: [
          [0, 10, 36],
          [0, -18.5, -16],
        ],
        10: [
          [0, 11, 38],
          [0, -17, -16],
        ],
      }[k[0]];
      if (o) {
        if (o[0]) k[1] = o[0];
        k[2] = o[1];
      }
    } // on a phone the words lie under the picture, so the picture looks lower
start(plan);
