/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A hill near Bangalore: granite, tall grass, a village tank, and people out at night.
import {
  Mesh,
  MAT,
  M,
  SIT,
  TAU,
  rng,
  mix,
  clamp,
  smooth,
  fbm,
  noise,
  tree,
  palm,
  person,
  unit,
  sub,
  add,
  mul,
  cross,
} from '../make.js';
import { camp, survey } from '../camp.js';
import { RAD, at, ground, grass, plume, Lights, bands } from './shared.js';

export function hill({
  lampAt = -100,
  lampFar = 9.4,
  penTall = 6.8,
  penAt = -270,
  north = 200,
  crewAt = 32,
  crewFar = 2.9,
  crewUp = 0.2,
  crewSize = 1.05,
  rich = 1,
}) {
  const m = new Mesh(260000),
    r = rng(5),
    L = new Lights(),
    TANK = -40,
    domes = [
      [-25, 1900, 235, 470],
      [-9, 3300, 190, 620],
      [9, 3600, 235, 700],
      [27, 2300, 215, 460],
      [42, 2300, 330, 600],
      [-46, 2100, 310, 560],
      [62, 1500, 170, 420],
      [-72, 1900, 190, 520],
      [96, 2600, 210, 800],
      [150, 2300, 230, 640],
      [-120, 2100, 240, 700],
      [-150, 2700, 300, 600],
      [120, 3300, 260, 700],
    ],
    T = at(north, 120),
    pond = (x, y) =>
      ((x - 14) / 215) ** 2 + ((y - 262) / 142) ** 2 + (fbm(x / 60 + 9, y / 60, 4, 3) - 0.5) * 0.55;
  const h = (x, y) => {
    const R = Math.hypot(x, y),
      f = y / (R + 1e-6),
      front = smooth(0.1, 0.75, f),
      n = fbm(x / 7 + 30, y / 7 + 30, 2, 4) - 0.5,
      top =
        -0.42 -
        0.115 * Math.min(R, 26) * front -
        0.012 * Math.min(R, 40) * (1 - front) +
        n * 0.9 * smooth(2, 12, R),
      plain = -47 + 12 * (fbm(x / 240 + 4, y / 240 + 4, 6, 4) - 0.4),
      t = mix(smooth(40, 230, R), smooth(5, 112, y), front);
    let z = mix(top, plain, t);
    const e = pond(x, y);
    if (e < 2.4 && y > 60) z = e < 1 ? TANK - 3 * smooth(1, 0.7, e) : Math.min(z, TANK + (e - 1) * 13);
    const q = Math.hypot(x - T[0], y - T[1]) / 62;
    if (q < 2) z = Math.max(z, mix(-60, 13.2 + n * 0.7, Math.exp(-(q ** 3.4) * 1.25)));
    if (R > 500) {
      z = Math.max(z, -47 + bands([x, y], R, domes) * (0.74 + 0.52 * fbm(x / 210, y / 210, 8, 5)));
    }
    return z;
  };
  const look = (x, y, z, n, R) => {
    const g = fbm(x / 3, y / 3, 21, 3),
      dome = Math.hypot(x - T[0], y - T[1]) < 78,
      rock =
        R > 500
          ? smooth(0.16, 0.5, 1 - n[2] + g * 0.3)
          : dome
            ? smooth(0.35, 0.55, g + 0.12)
            : smooth(0.7, 0.8, g) * smooth(3, 7, R) * 0.9,
      c = [mix(58, 96, g), mix(78, 104, g), mix(48, 60, g)];
    return [c.map((v, i) => mix(v, [128, 120, 112][i], rock)), rock, clamp(0.62 + g * 0.4)];
  };
  ground(m, h, look, { water: TANK, fine: rich });
  // granite lying about
  m.col('#8d857c');
  m.mat = MAT.rock;
  m.glow = 0;
  const stone = (az, d, a, b, c, s, o) => {
    const [x, y] = at(az, d);
    m.seed = r();
    m.rock(x, y, h(x, y), a, b, c, { seed: s, ...o });
    return [x, y, h(x, y) + 2 * c * 0.75];
  };
  stone(30, 7.2, 0.9, 0.7, 0.4, 9);
  stone(38, 8.6, 1.5, 1.1, 0.7, 3);
  stone(47, 10.5, 1.2, 1.5, 0.85, 12);
  stone(-33, 9.5, 1.5, 1.1, 0.5, 5);
  stone(-44, 7.5, 0.7, 0.8, 0.4, 6);
  stone(3.5, 6.1, 0.34, 0.26, 0.15, 14, { n: 12 });
  for (let i = 0; i < 26; i++) {
    const a = r() * 360,
      d = 16 + r() * 50,
      s = 0.4 + r() * 1.6;
    if (Math.abs(((a + 180) % 360) - 180) < 34 && d > 26) continue;
    stone(a, d, s, s * 0.8, s * 0.6, 20 + i, { n: 12 });
  }
  // the tent, with a lamp and a reader inside it
  const tp = at(15, 7.3),
    tz = h(...tp) - 0.06,
    tw = 15 * RAD,
    TM = M.all(M.at(tp[0], tp[1], tz), M.rz(-tw - 0.34));
  m.m = TM;
  m.mat = MAT.tent;
  const dome = (u, v) => {
    const a = u * TAU,
      e = (v * Math.PI) / 2,
      k = Math.cos(e) ** 0.82,
      sag = 1 - 0.055 * Math.abs(Math.sin(a * 2)) * Math.sin(v * Math.PI);
    return [Math.cos(a) * 1.62 * k * sag, Math.sin(a) * 1.18 * k * sag, 1.24 * Math.sin(e) ** 0.92 * sag];
  };
  {
    const A = 72,
      B = 20,
      id = [];
    for (let j = 0; j <= B; j++) {
      id.push([]);
      for (let i = 0; i <= A; i++) {
        const p = dome(i / A, j / B),
          e = 0.004,
          a = dome(i / A + e, j / B),
          b = dome(i / A, Math.min(0.999, j / B + e)),
          N = unit(cross(sub(a, p), sub(b, p))),
          s = Math.floor((((i + 0.5) / A) * 8 + 1) % 8),
          two = s === 6 || s === 5;
        m.seed = two ? 0.9 : 0.2;
        id[j].push(m.put(p, j === B ? [0, 0, 1] : N, 1, two ? [226, 206, 168] : [208, 128, 66]));
      }
      if (j) for (let i = 0; i < A; i++) m.quad(id[j - 1][i], id[j - 1][i + 1], id[j][i + 1], id[j][i]);
    }
  }
  m.mat = MAT.plain;
  m.col('#3a3230');
  for (const o of [0.125, 0.375]) {
    const P = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28,
        p = dome(o + (t > 0.5 ? 0.5 : 0), t > 0.5 ? 2 - 2 * t : 2 * t);
      P.push(mul(p, 1.012));
    }
    m.pipe(P, 0.012, { n: 5 });
  }
  for (let i = 0; i < 6; i++) {
    const a = ((i + 0.5) / 6) * TAU,
      p = dome((i + 0.5) / 6, 0.55),
      g = [Math.cos(a) * 2.6, Math.sin(a) * 2.1, 0.02];
    m.pipe([p, g], 0.005, { n: 3 });
  }
  m.m = null;
  const inTent = (p) => M.point(TM, p),
    lamp = inTent([0.1, 0.6, 0.3]);
  // Botch and Fetch have a flat rock of their own, with a lantern on it
  const [cx, cy] = at(crewAt, crewFar),
    CM = M.all(M.at(cx, cy, h(cx, cy) + crewUp), M.rz(-crewAt * RAD), M.size(crewSize)),
    onRock = (x, y) => (x / 1.02) ** 2 + (y / 0.62) ** 2;
  {
    const edge = (i) => 1 + (noise(i * 0.9, 3, 8) - 0.5) * 0.2;
    m.m = CM;
    m.mat = MAT.rock;
    m.col('#938a80');
    m.ao = 0.9;
    m.loft(
      [
        [-0.5, 1.16, 0.74],
        [-0.13, 1.12, 0.7],
        [-0.035, 1.07, 0.66],
        [0, 0.98, 0.58],
      ].map(([z, x, y]) => ({ p: [0, 0, z], x, z: y, s: [1, 0, 0], f: [0, 1, 0] })),
      { n: 34, sq: 0.25, wob: edge },
    );
    m.m = null;
    m.ao = 1;
  }
  const crew = {
    ...camp(),
    at: CM,
    ground: survey((x, y) => {
      const p = M.point(CM, [x, y, 0]);
      return onRock(x, y) < 1 ? 0 : (h(p[0], p[1]) - CM[11]) / crewSize;
    }),
  };
  // trees on the brow and round the tank, coconut palms on the far bank
  const grow = (az, d, o) => {
    const [x, y] = at(az, d);
    return tree(m, x, y, h(x, y), o);
  };
  grow(33, 12.5, { seed: 4, h: 5.6, n: 11000 * rich, leaf: 0.13, kind: 'umbrella' });
  grow(-50, 25, { seed: 9, h: 7, n: 7000 * rich, leaf: 0.17, kind: 'umbrella' });
  for (let i = 0; i < 9; i++)
    grow(60 + i * 34 + r() * 14, 36 + r() * 34, {
      seed: 30 + i,
      h: 6 + r() * 5,
      n: 1500 * rich,
      leaf: 0.34,
      kind: r() < 0.4 ? 'gum' : 'umbrella',
    });
  for (let i = 0; i < 46; i++) {
    const t = r() * TAU,
      k = 1.1 + r() * 0.28,
      x = 14 + Math.cos(t) * 215 * k,
      y = 262 + Math.sin(t) * 142 * k;
    if (y < 150 || pond(x, y) < 1.03) continue;
    i % 3
      ? palm(m, x, y, h(x, y), {
          seed: 60 + i,
          h: 11 + r() * 8,
          lean: (r() - 0.5) * 5,
          turn: r() * 6,
          rich: 0.4,
        })
      : tree(m, x, y, h(x, y), { seed: 60 + i, h: 8 + r() * 6, n: 420, leaf: 0.75, kind: 'umbrella' });
  }
  // the village on the far bank, and one round boat with a lamp in it
  for (let i = 0; i < 15; i++) {
    const x = -120 + i * 19 + r() * 12,
      y = 262 + 142 * Math.sqrt(Math.max(0.05, 1 - ((x - 14) / 215) ** 2)) * 1.12 + 14 + r() * 24,
      z = h(x, y),
      w = 5 + r() * 4;
    m.mat = MAT.plain;
    m.col(['#a89478', '#9a8f86', '#b58e6a'][i % 3]);
    m.box(x - w / 2, y, z, w, 6, 3.2);
    m.col('#6a4638');
    m.flat(
      [x - w / 2 - 0.5, y - 0.5, z + 3.1],
      [x + w / 2 + 0.5, y - 0.5, z + 3.1],
      [x + w / 2, y + 3, z + 4.9],
      [x - w / 2, y + 3, z + 4.9],
    );
    if (r() < 0.7) {
      m.mat = MAT.glow;
      m.col('#ffb45a');
      m.glow = 0.8;
      m.flat(
        [x - 0.5, y - 0.04, z + 0.8],
        [x + 0.5, y - 0.04, z + 0.8],
        [x + 0.5, y - 0.04, z + 2.1],
        [x - 0.5, y - 0.04, z + 2.1],
      );
      m.glow = 0;
      L.add([x, y - 0.4, z + 1.7], 2.2, r() < 0.8 ? '#ffb05c' : '#d8e6ff', [0, 0], 0.2);
    }
  }
  const boat = [26, 168, TANK];
  m.mat = MAT.wood;
  m.col('#4c3a28');
  m.bone = 1;
  m.turned(
    ...boat,
    [
      [0.02, 0.9],
      [0.42, 1.25],
      [0.46, 1.2],
      [0.12, 0.8],
    ],
    { n: 14 },
  );
  person(
    m,
    boat[0] - 0.3,
    boat[1] + 0.2,
    boat[2] + 0.1,
    1.2,
    { ...SIT },
    { coat: '#d8d2c2', legs: '#d8d2c2', hat: '#c9b48a', bones: {} },
  );
  m.bone = 0;
  L.add([boat[0] + 0.4, boat[1] - 0.3, boat[2] + 1.1], 2.6, '#ffc274', [0, 0], 0.5);
  // the boulder somebody climbed, to look for things with a lamp
  const up = at(lampAt, lampFar),
    uz = h(...up);
  m.mat = MAT.rock;
  m.col('#938a80');
  m.seed = 0.3;
  m.rock(up[0], up[1], uz, 2.5, 1.9, 1.25, { seed: 41, n: 34, rough: 0.2 });
  stone(lampAt + 14, lampFar - 0.8, 1.0, 0.8, 0.5, 44);
  stone(lampAt - 17, lampFar + 1.2, 1.4, 1.1, 0.8, 45, { n: 16 });
  let rz = -9;
  for (let i = 0; i < m.n; i++) {
    const f = i * 6;
    if (m.u8[i * 24 + 15] === MAT.rock && Math.hypot(m.f[f] - up[0], m.f[f + 1] - up[1]) < 0.42)
      rz = Math.max(rz, m.f[f + 2]);
  }
  const seeker = person(
      m,
      up[0],
      up[1],
      rz - 0.02,
      lampAt * RAD + 0.35,
      {
        legL: [0.05, 0.13],
        legR: [-0.03, 0.13],
        head: [-0.72, -0.12, 0],
        armL: [0.2, 0.16],
        armR: [0.1, 0.18],
        elbL: 0.5,
        elbR: 0.45,
        lean: -0.08,
      },
      { coat: '#b5562e', legs: '#2f3a4a', hat: '#2c4a5c', long: 0.14, tall: 1.76 },
    ),
    lampOn = add(seeker.head, seeker.look, 0.06);
  // the tree somebody writes under
  const pa = at(penAt, 9.4),
    pz = h(...pa);
  tree(m, pa[0], pa[1], pz, {
    seed: 17,
    h: penTall,
    n: 13000 * rich,
    leaf: 0.14,
    kind: 'umbrella',
    girth: 1.5,
    lean: 0.5,
  });
  const ps = at(penAt - 6.5, 7.6),
    qz = h(...ps);
  person(
    m,
    ps[0],
    ps[1],
    qz,
    penAt * RAD + 2.2,
    { ...SIT, lean: 0.22, head: [0.42, 0.1, 0], armR: [1.0, 0.02], elbR: 0.85, armL: [0.8, 0.1], elbL: 1.1 },
    { coat: '#3f6472', legs: '#6a5a48', bun: true, long: 0.1 },
  );
  m.mat = MAT.plain;
  m.col('#efe6cf');
  {
    const q = at(penAt - 5.7, 7.25);
    m.flat(
      [q[0] - 0.17, q[1] - 0.12, qz + 0.4],
      [q[0] + 0.17, q[1] - 0.12, qz + 0.4],
      [q[0] + 0.17, q[1] + 0.12, qz + 0.5],
      [q[0] - 0.17, q[1] + 0.12, qz + 0.5],
    );
  }
  const pl = at(penAt - 2.0, 7.3),
    lz = h(...pl);
  m.col('#2b2a2c');
  m.turned(
    pl[0],
    pl[1],
    lz - 0.02,
    [
      [0, 0.09],
      [0.05, 0.09],
      [0.07, 0.05],
    ],
    { n: 10 },
  );
  m.turned(
    pl[0],
    pl[1],
    lz + 0.24,
    [
      [0, 0.07],
      [0.03, 0.075],
      [0.09, 0.02],
    ],
    { n: 10 },
  );
  m.mat = MAT.glow;
  m.col('#ffd08a');
  m.glow = 1;
  m.turned(
    pl[0],
    pl[1],
    lz + 0.05,
    [
      [0, 0.05],
      [0.09, 0.062],
      [0.19, 0.05],
    ],
    { n: 10 },
  );
  m.glow = 0;
  // an old stone pavilion on the next rock, with a flame in it, under the pole
  {
    const z = h(...T) - 0.3,
      f = -north * RAD;
    m.m = M.all(M.at(T[0], T[1], z), M.rz(f), M.size(1.55));
    m.mat = MAT.rock;
    m.col('#a69a8a');
    m.ao = 0.8;
    m.box(-4, -3, 0, 8, 6, 0.55);
    m.box(-3.6, -2.7, 0.55, 7.2, 5.4, 0.3);
    for (const x of [-3, -1, 1, 3])
      for (const y of [-2.1, 0, 2.1]) {
        m.box(x - 0.2, y - 0.2, 0.85, 0.4, 0.4, 0.5);
        m.turned(
          x,
          y,
          1.3,
          [
            [0, 0.17],
            [0.5, 0.15],
            [0.55, 0.21],
            [0.7, 0.21],
            [0.75, 0.15],
            [1.5, 0.15],
            [1.55, 0.24],
            [1.75, 0.28],
          ],
          { n: 8 },
        );
        m.box(x - 0.42, y - 0.3, 3.0, 0.84, 0.6, 0.22);
      }
    m.box(-3.9, -2.9, 3.2, 7.8, 5.8, 0.35);
    m.box(-4.4, -3.4, 3.5, 8.8, 6.8, 0.18);
    for (let i = 0; i < 4; i++)
      m.box(-1.9 + i * 0.4, -1.9 + i * 0.4, 3.68 + i * 0.55, 3.8 - i * 0.8, 3.8 - i * 0.8, 0.56);
    m.turned(
      0,
      0,
      5.85,
      [
        [0, 0.5],
        [0.25, 0.72],
        [0.6, 0.55],
        [0.8, 0.2],
        [1.2, 0.04],
      ],
      { n: 12 },
    );
    m.m = null;
    m.ao = 1;
  }
  const flame = add([T[0], T[1], h(...T)], mul(unit([T[0], T[1], 0]), -0.4));
  flame[2] += 2.4;
  L.add(flame, 3.4, '#ffb258', [0, 0], 0.6);
  // the city, beyond the plain
  for (let i = 0; i < 2600 * rich; i++) {
    const a = (62 - (360 - north) + (r() + r() + r() - 1.5) * 62) * RAD,
      d = 5200 + r() ** 1.4 * 15000,
      x = Math.sin(a) * d,
      y = Math.cos(a) * d;
    L.add(
      [x, y, -44 + r() * r() * 34],
      9 + r() * 15,
      r() < 0.62 ? '#ffb469' : r() < 0.7 ? '#fff0d8' : '#cfe0ff',
      [0, 0],
      0.5,
    );
  }
  // stems right beside your face
  const pr = rng(12);
  for (let i = 0; i < 80; i++) {
    const s = pr() < 0.5 ? -1 : 1,
      a = pr() < 0.7 ? s * (34 + pr() * 40) : pr() * 360,
      d = 1.2 + pr() * 2.4,
      [x, y] = at(a, d);
    if ([lampAt, penAt, crewAt].some((b) => Math.abs(((a - b + 540) % 360) - 180) < 24)) continue;
    plume(m, x, y, h(x, y), 0.5 + pr() * 0.5, {
      lean: [(pr() - 0.5) * 0.7 - s * 0.12, (pr() - 0.5) * 0.4],
      r: pr,
    });
  }
  const clear = (x, y) => {
    const d = (p, q) => Math.hypot(x - p[0], y - p[1]) - q;
    return Math.min(d(tp, 1.75), d(up, 1.6), d(pl, 0.4), d([cx, cy], 0.95 * crewSize)) > 0 ? 1 : 0;
  };
  return {
    m,
    grass: grass(h, Math.round(52000 * rich), {
      r1: 34,
      tall: 0.3,
      keep: (x, y, q) => clear(x, y) * mix(0.34, 1, smooth(0.25, 0.8, Math.abs(Math.atan2(x, y)))),
    }),
    lights: L.bytes(),
    water: TANK,
    calm: 1,
    haze: 3000,
    blade: [
      [0.05, 0.085, 0.042],
      [0.2, 0.235, 0.105],
    ],
    lamps: [
      { p: lamp, c: [1, 0.52, 0.19], k: 3.4, id: 'tent' },
      { p: [pl[0], pl[1], lz + 0.28], c: [1, 0.62, 0.27], k: 2.6, id: 'pen' },
      { p: lampOn, c: [0.75, 0.88, 1], k: 0.5, id: 'seek' },
      { p: [flame[0], flame[1], flame[2] + 0.8], c: [1, 0.55, 0.2], k: 60, id: 'flame' },
    ],
    tent: { m: TM, lamp: [0.1, 0.6, 0.3] },
    boat,
    seek: lampOn,
    crew,
    near: 62,
  };
}
