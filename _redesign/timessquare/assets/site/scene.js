/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One spot in Times Square, at night, after rain. You stand on the red steps; scrolling turns you round and, at the end, lifts you off your feet.
import { start } from './kit/world.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { V, painted } from './kit/geo.js';
import { Stuff } from './square/stuff.js';
import { Signs } from './square/signs.js';
import { Boards } from './square/boards.js';
import { Ads, AD } from './square/ads.js';
import { square, plan as size, WALL, Z0, BACK } from './square/place.js';
import { Name, Studio, Drop, phones } from './square/show.js';
import { robot, fetch } from './kit/mascot.js';
import { Cars, Crowd, steam, Birds, Flock } from './square/life.js';
import { Touch } from './square/touch.js';
import { Noise } from './square/noise.js';
import { bookmark } from './reader.js';
import { dwell } from './dwell.js';
import { apps } from './apps.js';
import { spelling } from './words.js';

const narrow = innerWidth < innerHeight * 0.9,
  el = document.querySelector('.world'),
  band = el?.dataset.world === 'band',
  word = el?.dataset.word || '';
function evening(w, { uL }) {
  const r = w.rand,
    G = w.scene,
    few = w.phone ? 0.6 : 1,
    cars = (w.cars = new Cars(w, G, uL, 46)),
    crowd = (w.crowd = new Crowd(w, G, uL, 64, { brolly: 1 }));
  w.phones = phones(w, 60);
  w.phones.mesh.userData.noMirror = false;
  G.add(w.phones.mesh);
  for (const [lane, dir, n] of [
    [-25.2, 1, 6],
    [-21.8, 1, 5],
    [21.8, -1, 6],
    [25.2, -1, 6],
  ])
    for (let i = 0; i < n; i++)
      cars.add(lane, dir > 0 ? -46 - i * 27 - r() * 12 : 50 - i * 34 - r() * 14, dir, {
        start: dir > 0 ? -290 : 74,
        end: dir > 0 ? 74 : -290,
        cab: r() < 0.5,
      });
  for (let i = 0; i < 14; i++) {
    const s = i % 2 ? 1 : -1;
    cars.add(s * (i % 4 < 2 ? 21.8 : 25.2), -70 - i * 13, -s, {
      start: s < 0 ? -290 : 74,
      end: s < 0 ? 74 : -290,
      cab: r() < 0.6,
    });
  }
  // knots of people looking up, most of them with a phone in the air
  for (const [cx, cz, n, look] of [
    [-7, -9.5, 4, 0.1],
    [-2.4, -13.5, 3, 0],
    [4.6, -11.5, 4, -0.15],
    [8.4, -6.2, 3, -0.4],
    [-9.6, -3.4, 3, 0.3],
    [1.2, -17.2, 4, 0],
    [-4.6, -5.4, 2, 0.2],
  ])
    for (let i = 0; i < Math.ceil(n * few); i++) {
      const a = (i / n) * 6.28 + r(),
        d = 0.55 + r() * 0.5;
      crowd.add(
        [cx + Math.cos(a) * d, cz + Math.sin(a) * d, cx + Math.cos(a) * d, cz + Math.sin(a) * d + 1, 0],
        { s: 0, stay: true, off: 0, face: [look + (r() - 0.5) * 0.7, -1], phone: r() < 0.62, lookUp: 1 },
      );
    }
  // the ones sitting on the steps below you
  {
    const S = w.stairs;
    for (const [x, k] of [
      [-5.6, 5],
      [-4.7, 5],
      [-2.2, 3],
      [2.9, 4],
      [3.7, 4],
      [6.4, 6],
      [-7, 8],
      [5.4, 2],
    ].slice(0, w.phone ? 5 : 8)) {
      const y = 0.15 + S.rise * (k + 1);
      crowd.add([x, S.z1 + S.run * (k + 0.4), x, S.z1 + S.run * (k + 0.4) + 1, 0, y - 0.3], {
        s: 0,
        stay: true,
        off: 0,
        face: [(r() - 0.5) * 0.5, -1],
        sit: 1,
        phone: r() < 0.4,
      });
    }
  }
  for (let i = 0; i < 30 * few; i++)
    crowd.add(
      [
        [-30, 48, -30, -96, 2.6],
        [30, 48, 30, -96, 2.6],
        [-12, -21.6, 12, -21.6, 1.6],
        [-27, -26.6, -13, -26.6, 2.4],
        [13, -26.6, 27, -26.6, 2.4],
        [-11.2, 40, -11.2, -21, 1.4],
        [11.2, 40, 11.2, -21, 1.4],
      ][i % 7],
      { turn: true, brolly: r() < 0.22 ? 1 : 0 },
    );
  const flock = (w.flock = new Flock(12, { mid: [0, 15, -8], spread: 6, speed: 7, ring: 15, high: 9 })),
    birds = (w.birds = new Birds(w, 12, {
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
      d = 0.4 + r() * 1.7;
    b.home = b.p.clone().set(5.2 + Math.cos(a) * d * 1.6, 0.19, -3.2 + Math.sin(a) * d);
    b.p.copy(b.home);
    b.sat = 1;
    b.v.set(Math.cos(i * 3), 0, Math.sin(i * 3));
  });
  G.add(birds.mesh);
  G.add(
    steam(w, w.stackAt, { rise: 9, wide: 3, wind: [0.5, 0.2], tint: [0.62, 0.5, 0.56] }),
    steam(w, [9.6, 1.2, -15.5], { n: 14, rise: 3, wide: 1, alpha: 0.26, tint: [0.7, 0.6, 0.5] }),
    steam(w, [24, 0.1, -52], { n: 16, rise: 7, wide: 3, alpha: 0.3 }),
  );
  // Botch, waving at everybody, and Fetch, who has never seen so many people
  const mat = w.stuff.people(painted({ coat: 0.2 }), uL),
    bot = robot({ mat, mug: false }).pose('wave'),
    dog = fetch({ mat }),
    suit = (w.suit = bot.group);
  suit.scale.setScalar(0.92);
  dog.group.scale.setScalar(0.8);
  dog.group.position.set(-4.1, 0.15, -14.0);
  dog.group.rotation.y = 0.7;
  G.add(dog.group);
  suit.position.set(-5.2, 0.15, -14.4);
  G.add(suit);
  w.every((dt0) => {
    const dt = dt0 * (w.fast || 1),
      c = w.t % 24,
      go = c < 14;
    cars.update(dt, (q) => {
      const line = q.dir > 0 ? -43 : -20.4,
        d = (line - q.z) * q.dir;
      return go || d < 0 || d > 60 ? 99 : d;
    });
    w.phones.clear();
    crowd.avoid = w.name?.out;
    crowd.update(dt, (q) => q.path[1] === -26.6 && go && Math.abs(q.s - 0.5) > 0.46);
    w.phones.done();
    flock.update(dt, w.t);
    birds.begin();
    flock.draw(birds, 1.15);
    birds.end();
    suit.rotation.set(0, 0.35 + Math.sin(w.t * 0.5) * 0.5, Math.sin(w.t * 3.2) * 0.03);
    bot.tick(dt0);
    dog.pose(w.t % 11 > 8 ? 'bow' : 'stand').tick(dt0);
    suit.position.y = 0.15 + Math.abs(Math.sin(w.t * 3.2)) * 0.09;
  });
}
/* every screen can go out, flicker and change its picture. Everything it lights changes with it */
function screens(w) {
  const U = w.stuff.u,
    G = U.uSg.value,
    N = U.uSn.value,
    C = U.uSc.value,
    base = (w.base = Array.from(G)),
    film = N.map((n) => n.w);
  w.gain = base.map(() => 1);
  w.wave = null;
  const set = (i, f) => {
    N[i].w = f;
    if (w.ads.busy) w.ads.at = f - 1;
  };
  w.blast = (c) => {
    w.wave = { t: 0, x: c.x, z: c.z };
  };
  // A second readout on the sign keeps the count in reach on short screens.
  const digits = document.querySelector('[data-count]');
  w.calm = () => {
    if (digits) digits.textContent = '';
    film.forEach((f, i) => {
      set(i, f);
    });
    w.wave = null;
    w.ads.busy = false;
    w.gain.fill(1);
  };
  w.count = (n, last) => {
    if (digits) {
      digits.textContent = String(n);
      digits.classList.toggle('year', !!last);
    }
    w.ads.busy = true;
    w.ads.at = 14;
    w.ads.number(n, last ? '#ffb21a' : '#e4141c', last ? '#1a0d02' : '#ffffff');
    for (let i = 2; i < C.length; i++) if (i < 13 || last || i - 13 === n % 5) set(i, AD.number);
  };
  w.swap = (i) => {
    const all = [AD.silk, AD.soda, AD.smoke, AD.gem, AD.sunset, AD.gold, AD.card],
      k = all[(all.indexOf(N[i].w) + 1) % all.length];
    film[i] = k;
    w.gain[i] = 0;
    set(i, k);
  };
  w.every((dt) => {
    const W = w.wave;
    // The neon pulse ends by itself. The fuse has its own, longer cue.
    if (W && w.display?.other && W.t > 7) w.calm();
    if (w.wave) {
      W.t += dt;
      const t = W.t;
      w.ads.busy = true;
      let on = 0;
      for (let i = 2; i < C.length; i++) {
        const d = Math.hypot(C[i].x - W.x, C[i].z - W.z) + C[i].y * 0.3,
          a = t - d / 95;
        w.gain[i] =
          a < 0
            ? 1
            : a < 0.35
              ? Math.random() < 0.5
                ? 0.1
                : 2.2
              : a < 2.6
                ? 0.02
                : a < 3.3
                  ? Math.random() < 0.5
                    ? 0.05
                    : 1.3
                  : 1;
        if (i > 12) {
          const k = i - 13,
            b = t - 3.2 - k * 0.24;
          if (b > 0) set(i, AD.C + k);
          w.gain[i] =
            b < 0
              ? Math.min(w.gain[i], a > 0.35 ? 0.02 : 9)
              : b < 0.25
                ? Math.random() < 0.5
                  ? 0.2
                  : 2
                : 1.15;
        }
        on += w.gain[i];
      }
      U.uPower.value += (Math.min(1, 0.12 + on / (C.length - 2)) - U.uPower.value) * Math.min(1, dt * 9);
    } else {
      U.uPower.value += (1 - U.uPower.value) * Math.min(1, dt * 4);
      for (let i = 2; i < C.length; i++) w.gain[i] += (1 - w.gain[i]) * Math.min(1, dt * 5);
    }
    for (let i = 0; i < C.length; i++) G[i] = base[i] * w.gain[i];
    if (w.name) w.name.room.u.uGo.value = Math.max(0.12, U.uPower.value);
  });
}

const E = [0, 5.2, 15.5],
  F = [0, 5, 12.5],
  LOOK = narrow
    ? [
        [-0.2, E, [0, 14.4, Z0], 57, 0.16, 1, 30],
        [0, E, [0, 14.4, Z0], 57, 0.16, 1, 30],
        [0.5, E, [30, 17, -34], 40, 0.3, 1, 30],
        [1, E, [WALL, 14, 15.5], 38.9, 0.14, 1, 30],
        [1.5, E, [26, 14, 48], 38.9, 0.3, 1, 30],
        [2, E, [0, 18, BACK], 38.9, 0.14, 1, 30],
        [2.5, E, [-26, 15, 46], 38.9, 0.3, 1, 30],
        [3, E, [-WALL, 14, 15.5], 38.9, 0.14, 1, 30],
        [3.45, [0, 22, 14], [-14, 24, -40], 38.9, 0.3, 1, 30],
        [4, [0, 66, 16], [0, 57, Z0], 38.9, 0.14, 1, 30],
        [9, [0, 66, 16], [0, 57, Z0], 38.9, 0.14, 1, 30],
      ]
    : [
        [-0.2, F, [0, 11.6, Z0], 41, 0.2, 1, 30],
        [0, F, [0, 11.6, Z0], 41, 0.2, 1, 30],
        [0.5, E, [31, 14, -36], 42, 0.3, 1, 30],
        [1, E, [WALL, 16.2, -4.2], 38, 0.14, 1, 30],
        [1.5, E, [30, 16, 46], 42, 0.3, 1, 30],
        [2, E, [0, 14.4, BACK], 38, 0.14, 1, 30],
        [2.5, E, [-30, 15, 46], 42, 0.3, 1, 30],
        [3, E, [-WALL, 14.6, 12.6], 40, 0.14, 1, 30],
        [3.45, [0, 24, 10], [-15, 22, -42], 48, 0.3, 1, 30],
        [4, [0, 64.5, 11], [0, 53.4, Z0], 50, 0.12, 1, 30],
        [9, [0, 64.5, 11], [0, 53.4, Z0], 50, 0.12, 1, 30],
      ];
const sky = {
  sun: [180, -20],
  sunI: 0,
  sunC: [0, 0, 0],
  disc: [0, 0, 0],
  glow: [0, 0, 0],
  zen: [0.012, 0.012, 0.03],
  hor: [0.15, 0.075, 0.11],
  low: [0.05, 0.035, 0.05],
  cloud: [0.8, 1.2, 0.004, 0.7],
  cloudC: [0.19, 0.095, 0.12],
  cloudD: [0.045, 0.026, 0.05],
  stars: 0,
  env: 1,
  fog: [0.105, 0.062, 0.1, 0.0032],
  fogBase: 0,
  fogFall: 0.016,
  fogSun: 0,
  fogSky: 300,
  sunFog: [0, 0, 0],
  ao: [1.2, 1.1, 90],
  sat: 1.12,
  vignette: 1.15,
  bloom: 1.25,
  grain: 0.035,
  haze: [0.15, 0.1, 0.145],
  lit: 0.52,
  snow: 0,
  wet: 1,
  sunFrom: 60,
  skyIn: 1,
  rain: 0,
};
function strip() {
  if (!band) return null;
  const r = el.getBoundingClientRect(),
    k = r.width / r.height,
    high = word ? Math.max(26, (narrow ? 33 : 50) / k) : 24;
  return {
    u: 0,
    pos: [0, 5.2, 15.5],
    look: word
      ? [0, size(narrow).lo + (size(narrow).hi - size(narrow).lo) / 2 - (k > 2 ? 0 : 1), Z0]
      : [7, 15, Z0],
    fov: (2 * Math.atan(high / 2 / 56) * 180) / Math.PI,
  };
}
const marquee = document.querySelector('.marquee');
const titles = [...document.querySelectorAll('[data-stop]')].map(
  (el) => el.querySelector('h1,h2')?.textContent,
);
const plan = {
  at: (u) => dwell(Math.min(u, 4), 0.29),
  seed: 5,
  far: 700,
  near: 0.1,
  shadows: false,
  shift: 0,
  sway: 0.22,
  settle: 10,
  lens: { ao: [1.2, 1.1, 90] },
  routes: [{ keys: LOOK }],
  light: [
    [0, sky],
    [3, {}],
    [4, { fog: [0.1, 0.06, 0.1, 0.0024] }],
  ],
  band: strip(),
  fov: (w, fov) => (w.cue ? mix(fov, 56, w.cue) : fov),
  offset: (w, u, tall, shift, lift) => {
    if (w.band) return [0, 0];
    const R = w.rise || 0,
      X = -(w.slide || 0),
      b = w.boards?.list.find((b) => b.stop && Math.abs(b.stop - u) < 0.5);
    if (!b) return [X, -R];
    if (w.cue) {
      const { x, y } = w.boards.screen;
      return [mix(X, x / w.W - 0.5 - shift, w.cue), mix(-R, 0.5 - y / w.H - lift, w.cue)];
    }
    if (b.free) return [X, -R];
    if (!tall) {
      const near = smooth(0.3, 0.06, Math.abs(b.stop - u)),
        t = Math.tan((w.cam.fov * Math.PI) / 360) * w.dist0,
        r = (b.reach || 0) / t / (w.W / w.H);
      return [X - (Math.abs(X) > 0.02 ? 0 : (near * Math.max(0, r - 0.93)) / 2), -R];
    }
    const l = clamp(1.25 - Math.abs(u - Math.round(u) - 0.08) * 2.6) * (Math.round(u) > 0 ? 0.17 : 0);
    return [X, -l + mix(-R, w.low[1], w.low[0])];
  },
  *build(w) {
    w.stuff = new Stuff(w, (w.signs = new Signs()));
    w.boards = new Boards(w);
    w.ads = new Ads(w);
    w.stuff.u.uAds.value = w.ads.rt.texture;
    w.ads.update(0, true);
    yield;
    const made = yield* square(w, w.signs),
      { uL } = made;
    w.uL = uL;
    w.scene.add(made.city, made.ground);
    w.floors = [made.ground];
    {
      const Z = w.zip,
        B = w.boards.lay('zip', narrow ? 330 : 640, Z.width);
      if (B.el) {
        const top = Z.at[1] - Math.max(0, (Z.high - B.h) / 2),
          m = w.boards.painted(B, '#ffe9c2');
        m.position.set(0, top - B.h / 2, Z.at[2] + 0.05);
        w.scene.add(m);
        w.boards.hang(B, [0, top, Z.at[2]], 0, 0, -1, 0.55);
      }
    }
    const name = document.querySelector('[data-stop="name"] h1')?.textContent || '';
    const lines = name
      .normalize('NFD')
      .toUpperCase()
      .replace(/[^A-Z\s]/g, '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    w.name = new Name(w, uL, word ? [word] : lines, w.shape);
    yield;
    evening(w, made);
    screens(w);
    w.every((dt) => {
      w.name.update(w.fast > 1 ? 0 : dt);
    });
    yield 'open';
    yield 1;
    if (!w.band) {
      w.display = new Studio(w, uL);
      w.display.choose(apps.app);
      w.every((dt) => w.display.update(dt));
      w.drop = new Drop(w, uL);
      w.every((dt) => w.drop.update(dt));
      w.touch = new Touch(w);
    }
    yield 4;
  },
  bounds(control) {
    const program = control.closest('.split .program');
    return {
      top: document.querySelector('.top a:last-child').getBoundingClientRect().bottom + 4,
      bottom: innerHeight - (innerWidth / innerHeight < 0.9 ? 68 : 10),
      group: program || control.closest('.apps'),
    };
  },
  unfold(w) {
    if (w.band) return;
    const restore = bookmark();
    return () => {
      w.onSize = () => w.boards.fit(narrow);
      w.onSize();
      restore((index) => scrollTo({ top: w.scrollFor(index), behavior: 'instant' }));
    };
  },
  opened(w) {
    w.pre.push((dt) => {
      w.ads.update(dt, w.still);
      w.stuff.tick(w.light);
      w.stuff.mirror(0, w.floors, w.soft && !w.still ? 0.5 : 0.6);
    });
  },
  tap(w, r, u) {
    w.touch?.tap(r, u);
  },
  // walk up to a board, or away from it, until its words fill the picture and can be read
  camera(w, P, A, u, dt, pose) {
    if (w.boards && !w.band) {
      const b = w.boards.list.find((b) => b.stop && Math.abs(b.stop - u) < 0.5);
      if (b && !b.free) {
        const near = smooth(0.34, 0.06, Math.abs(b.stop - u)),
          D = Math.abs((P.x - b.o[0]) * b.n[0] + (P.z - b.o[2]) * b.n[2]),
          t = Math.tan(((narrow ? 62 : w.route.keys.find((k) => k[0] === b.stop)[3]) * Math.PI) / 360),
          px = (w.H / (2 * D * t)) * b.s,
          want = narrow
            ? Math.min((w.W - 26) / (b.m / b.s), (w.H - 190) / (b.h / b.s))
            : Math.min(1, (w.H * 0.84) / (b.h / b.s), b.stop === 1 ? (0.455 * w.W) / (b.m / b.s) : 1),
          f = mix(1, narrow ? px / want : Math.min(1, px / want), near);
        P.x -= b.n[0] * D * (1 - f);
        P.z -= b.n[2] * D * (1 - f);
        w.dist0 = D * f;
        b.reach = Math.abs((P.x - b.o[0]) * b.x[0] + (P.z - b.o[2]) * b.x[2] - b.m);
      }
    }
    w.cue = 0;
    // Shift the lens instead of tilting the buildings.
    if (!w.band) {
      const near = (k) => smooth(0.5, 0.1, Math.abs(u - k)),
        free = 1,
        up = (0.9 - 0.5 * smooth(3.1, 3.8, u)) * free,
        side = (narrow ? 0 : 0.5 * near(1) + 0.85 * near(3)) * free,
        fov = narrow ? 62 : pose[6],
        t = Math.tan((fov * Math.PI) / 360),
        D = A.clone().sub(P),
        wall = Math.round(u) === 1 ? Math.PI / 2 : -Math.PI / 2,
        yaw = Math.atan2(D.x, -D.z),
        l = Math.hypot(D.x, D.z),
        y = yaw + (wall - yaw) * side,
        h = (D.y / l) * (1 - up),
        f = V(Math.sin(y), h, -Math.cos(y)).normalize(),
        r = V(-f.z, 0, f.x).normalize(),
        q = r.clone().cross(f),
        z = D.dot(f);
      w.slide = D.dot(r) / z / t / (w.W / w.H) / 2;
      w.rise = D.dot(q) / z / t / 2;
      if (!narrow && w.boards) {
        const S = w.boards.list.find((b) => b.stop === 1),
          d = S && V(S.o[0] + S.x[0] * S.m, S.o[1], S.o[2] + S.x[2] * S.m).sub(P),
          k = d ? 0.5 + d.dot(r) / d.dot(f) / t / (w.W / w.H) / 2 - w.slide : 0;
        if (S && d.dot(f) > 0) w.slide += near(1) * free * clamp(k - 0.965, 0, 0.08);
      }
      const at = (x, y, z) => {
          const d = V(x, y, z).sub(P);
          return 0.5 - d.dot(q) / d.dot(f) / t / 2;
        },
        B = narrow && w.boards?.list.find((b) => b.stop && Math.abs(b.stop - u) < 0.5);
      w.low = B
        ? [
            smooth(0.34, 0.06, Math.abs(B.stop - u)),
            B.stop === 4
              ? at(0, w.roof + (w.H < 740 ? 9.64 : 14.6), Z0 - 5) - 78 / w.H
              : at(B.o[0] + (B.x[0] * B.m) / 2, B.o[1] - B.h, B.o[2] + (B.x[2] * B.m) / 2) - (1 - 70 / w.H),
          ]
        : [0, 0];
      A.copy(P).addScaledVector(f, D.length());
      // The screen keeps its place on the wall. If we turn the phone,
      // turn to face the cast where there is room beside the words.
      const screen = w.boards?.screen;
      if (screen && Math.abs(u - 1) < 0.4) {
        const { lo, hi, z } = w.studio;
        const k = (w.cue = smooth(0.4, 0.07, Math.abs(u - 1)));
        const x = WALL - 5,
          y = (lo + hi) / 2;
        P.lerp(V(x - screen.d, y, z), k);
        A.lerp(V(x, y, z), k);
      }
    }
  },
  tick(w, dt, u) {
    if (marquee) {
      const distance = Math.abs(Math.round(u) - u);
      const towards = (w.nextBoard = u > w.lastBoard ? 1 : u < w.lastBoard ? -1 : (w.nextBoard ?? 1));
      w.lastBoard = u;
      const i = towards > 0 ? Math.ceil(u) : Math.floor(u);
      const close = distance < 0.25 || !titles[i];
      marquee.hidden = close;
      if (!close && marquee.textContent !== titles[i]) marquee.textContent = titles[i];
    }
    w.boards?.update(u);
    w.noise?.tick(u);
    w.hint ||= document.querySelector('.hint');
    w.hint?.classList.toggle('off', u > 0.16);
  },
};
await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1800))]); // the boards are cut to fit their words
const world = await start(plan);
if (!world.band && !world.signal.aborted) {
  const { signal } = world;
  const say = (s) => world.touch?.tell(s);
  const bulb = document.querySelector('[data-light]');
  function label(app) {
    if (bulb) bulb.textContent = spelling(app).before ? 'Light the fuse' : 'Light the sign';
  }
  label(apps.app);
  const unlabel = apps.on(({ app }) => label(app));
  const unpaint = apps.onFrame(({ app }) => {
    world.display?.choose(app);
    world.ads?.change();
    if (world.still && world.display) world.run(0);
  });
  bulb?.addEventListener(
    'click',
    () => {
      world.display?.light();
      if (world.still) world.run(1);
    },
    { signal },
  );
  const drop = () => {
    if (!world.drop?.start()) return;
    if (world.still) world.run(1);
    else say('Ten seconds.');
  };
  document.querySelector('[data-drop]').addEventListener('click', drop, { signal });
  // at midnight on New Year's Eve, wherever you are, it goes by itself
  {
    const d = new Date(),
      y1 = new Date(d.getFullYear() + 1, 0, 1),
      left = y1 - d - 1e4;
    if (left > 0 && left < 864e5) {
      const midnight = setTimeout(drop, left);
      signal.addEventListener('abort', () => clearTimeout(midnight), { once: true });
    }
  }
  const b = document.querySelector('[data-sound]');
  b.addEventListener(
    'click',
    () => {
      const on = world.noise ? world.noise.toggle() : (world.noise = new Noise(world)).on;
      b.textContent = on ? 'Sound off' : 'Sound on';
      b.setAttribute('aria-pressed', on);
    },
    { signal },
  );
  document.addEventListener(
    'visibilitychange',
    () => {
      const c = world.noise?.c;
      if (c && world.noise.on) document.hidden ? c.suspend() : c.resume();
    },
    { signal },
  );
  signal.addEventListener(
    'abort',
    () => {
      unlabel();
      unpaint();
      if (marquee) marquee.hidden = true;
      world.noise?.stop();
      world.noise = null;
    },
    { once: true },
  );
}
