/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The court: what stands where, in metres. The wall is at z = 0, the water runs in front of it, and the reader stands on the paving.
import * as T from './kit/three.min.js';
import { smooth, rng, noise, TAU } from './kit/shape.js';
import { V, at, can, pipe, sheet, join } from './kit/geo.js';

import { RH, RT, RING, PH, PT, rim, Chisel, HAAB, TZOL, LINTEL, STELA } from './carve.js';
import words from './words.js';
import { CELL } from './signs.js';
import { plate, block, leafy } from './stone.js';
import { slab, disc, stone } from './plates.js';
import { pieces, whole, strips, front, grid, every, lots } from './lots.js';

export const POOL = -0.1,
  WALL = 7.2,
  Y0 = 1.95,
  ZW = 0.56,
  XT = -(RT + RH) * 0.5 - 0.374,
  XH = XT + RT + RH,
  XM = XT + RT; // the wheels: middles, how far they stand out, and where they meet
export const PLAN = (tall) =>
  tall
    ? { lintel: [XM, 4.98, 1.02, 4.5, 2.96], cell: [0.6, 1.22], pitch: [0.665, 1.3], piers: [] }
    : { lintel: [0, 4.9, 1.02, 9.1, 2.52], cell: [1.2, 1.02], pitch: [1.3, 1.085], piers: [-4.72, 4.72] };
export function court(r, { tall, fine = 1, soft = false }) {
  const plan = PLAN(tall),
    R = rng(41),
    things = {},
    all = [],
    scene = new T.Group(),
    chisel = new Chisel(r, { cell: Math.round(224 * fine) }),
    steps = soft ? 12 : 22;
  const add = (name, g, m, o = {}) => {
    if (!g.userData.cuts) whole(g, o.plain);
    const x = new T.Mesh(g, m);
    x.name = name;
    x.lit = m;
    x.casts = o.casts !== false;
    x.frustumCulled = false;
    Object.assign(x, o.set || {});
    scene.add(x);
    all.push(x);
    things[name] = x;
    return x;
  };
  const tex = (n) => Math.round((n * fine) / 64) * 64;
  /* the wheels */
  const SH = 2 * (RH + 0.12),
    ST = 2 * (RT + 0.12),
    haab = chisel.plate(tex(2560), tex(2560), HAAB, { uSize: { value: SH } }, 1.15),
    tzol = chisel.plate(tex(2048), tex(2048), TZOL, { uSize: { value: ST } }, 1.1),
    ang = { value: V() };
  const wash = { red: [0.24, 0.036, 0.02], blue: [0.03, 0.16, 0.19] },
    W = { wheel: true, steps, moss: 0.55, paint: 0.85 };
  const year = add(
    'year',
    disc(0, (a) => rim(RH, 73, a, PH), 73 * 12, 118 * fine, 0.34),
    plate(haab, SH, SH, { ...W, wash: wash.red, wash2: wash.red }),
  );
  year.position.set(XH, Y0, ZW);
  const T3 = [
    [0, () => RING[1] - 0.004, 260, 34],
    [RING[1] + 0.004, () => RING[2] - 0.004, 300, 26],
    [RING[2] + 0.004, () => RING[3] - 0.004, 420, 32],
    [RING[3] + 0.004, (a) => rim(RT, 52, a, PT), 52 * 12, 14],
  ];
  // the middle and the numbers are one stone, then the signs, then the toothed rim
  const days = [[T3[0], T3[1]], [T3[2]], [T3[3]]].map((parts, i) => {
    const m = plate(tzol, ST, ST, {
      ...W,
      rings: true,
      own: i,
      ang,
      wash: wash.blue,
      wash2: i ? wash.red : wash.blue,
    });
    return parts.map((p, k) => {
      const x = add('days' + i + k, disc(p[0], p[1], p[2], Math.max(8, p[3] * fine), 0.34), m);
      x.position.set(XT, Y0, ZW);
      return x;
    });
  });
  /* the lintel with the name, and today at both ends of its second row */
  const L = plan.lintel,
    [first, last] = words.name.toUpperCase().split(/\s+/),
    // Six carvings and four, with space at either end for the two wheels.
    row = (s = '', n) => Array.from({ length: n }, (_, i) => CELL.letter[s[i]] ?? -9),
    uWord = [...row(first, 6), -1, ...row(last, 4), -2],
    uDay = { value: new T.Vector4(11, 16, 9, 13) };
  const beam = chisel.plate(
    tex(tall ? 1344 : 2560),
    tex(tall ? 896 : 704),
    LINTEL,
    {
      uSize: { value: new T.Vector2(L[3], L[4]) },
      uCell: { value: new T.Vector2(...plan.cell) },
      uPitch: { value: new T.Vector2(...plan.pitch) },
      uWord: { value: uWord },
      uDay,
    },
    1,
  );
  add(
    'lintel',
    slab(L[3], L[4], 0.8, (tall ? 250 : 430) * fine, (tall ? 170 : 124) * fine, [tall ? 2 : 4, 1]),
    plate(beam, L[3], L[4], {
      steps: steps + 4,
      wash: [0.008, 0.11, 0.165], // the old blue, kept fresh behind the name
      wash2: [0.007, 0.09, 0.14],
      paint: 0.55,
      moss: 0.45,
      wipe: 1,
      lime: 0.9,
    }),
  ).position.set(L[0], L[1], L[2]);
  /* the stela with the long count */
  const uCount = { value: [13, 0, 14, 3, 16] },
    SZ = [1.62, 4.55],
    post = chisel.plate(tex(768), tex(2176), STELA, { uSize: { value: new T.Vector2(...SZ) }, uCount }, 1),
    stela = add(
      'stela',
      slab(...SZ, 0.55, 96 * fine, 270 * fine, [1, 5]),
      plate(post, ...SZ, { steps, wash: wash.red, wash2: wash.blue, paint: 0.8, moss: 0.9 }),
    );
  stela.position.set(tall ? 4.6 : 6.95, SZ[1] / 2 - 0.12, tall ? 2.0 : 2.15);
  stela.rotation.y = tall ? -0.3 : -0.46;
  /* the piers that carry the lintel */
  const PW = 0.92,
    PH0 = 3.7,
    pier = chisel.plate(
      tex(384),
      tex(1536),
      `uniform vec2 uSize;void main(){vec2 p=(vUv-.5)*uSize;float E=-bx(p,uSize*.5-.012,.04),h=.10*smoothstep(0.,.035,E),m=0.,I=-bx(p,uSize*.5-.10,.03);if(I>0.){h=mix(h,.025,smoothstep(0.,.018,I));float y=(p.y+uSize.y*.5-.14)/.69,k=floor(y);vec2 q=vec2(p.x/.66+.5,(fract(y)-.5)*.69/.66+.5);if(k>=0.&&k<5.){float c=mod(k,2.)<.5?${CELL.fret}.:mod(k,4.)<1.5?${CELL.flower}.:${CELL.scroll}.;vec2 o=sg(c,mod(k,4.)>2.5?vec2(1.-q.x,q.y):q);h=max(h,.025+.10*o.x);m=o.y*(mod(k,2.)<.5?.5:1.);}}gl_FragColor=vec4(h,m,0.,1.);}`,
      { uSize: { value: new T.Vector2(PW, PH0) } },
      1,
    );
  plan.piers.forEach((x, i) =>
    add(
      'pier' + i,
      slab(PW, PH0, 0.7, 56 * fine, 220 * fine, [1, 4]),
      plate(pier, PW, PH0, { steps, wash: wash.red, wash2: wash.blue, paint: 0.7, wipe: 1 }),
    ).position.set(x, PH0 / 2 - 0.06, ZW + 0.4),
  );
  /* building stone */
  const wall = [],
    low = [],
    paving = [];
  let y = -0.8;
  while (y < WALL) {
    const h = 0.5 + R() * 0.22,
      ragged = y > WALL - 2;
    let x = -11 - R();
    while (x < 11) {
      const w = 0.75 + R() * 0.85;
      if (!(ragged && noise(x * 0.5, y * 0.8, 3) > 0.35 - (y - WALL + 2) * 0.3))
        wall.push(
          stone(w - 0.022, h - 0.022, 0.7, x + w / 2, y + h / 2, -0.36 + (R() - 0.5) * 0.07, R, {
            r: 0.045,
            wear: 0.016,
            turnY: (R() - 0.5) * 0.02,
            tilt: (R() - 0.5) * 0.008,
          }),
        );
      x += w;
    }
    y += h;
  }
  for (const x of [XT, XH]) wall.push(at(can(0.3, 0.34, 0.5, 40), x, Y0, ZW - 0.5, Math.PI / 2)); // the axles
  // the pillar the two wheels meet over, the ledge the blocks stand on, the kerb
  low.push(stone(0.66, 1.5, 0.56, XM + 0.02, -0.1, 1.12, R));
  low.push(stone(3.35, 0.52, 0.66, XM - 0.02, -0.03, 1.42, R, { wear: 0.018 }));
  for (let x = -11; x < 11;) {
    const w = 0.9 + R() * 0.8;
    low.push(stone(w - 0.02, 0.46, 0.52, x + w / 2, -0.17, 2.36 + (R() - 0.5) * 0.03, R, { wear: 0.014 }));
    x += w;
  }
  for (let z = 2.64; z < 11.5;) {
    const d = 0.7 + R() * 0.5;
    for (let x = -11 - R(); x < 11;) {
      const w = 0.8 + R() * 0.9;
      paving.push(
        stone(w - 0.03, 0.4, d - 0.03, x + w / 2, -0.205 + (R() - 0.5) * 0.035, z + d / 2, R, {
          r: 0.045,
          wear: 0.012,
          tilt: (R() - 0.5) * 0.012,
          hid: 'y',
        }),
      );
      x += w;
    }
    z += d;
  }
  low.push(
    stone(1.2, 0.5, 0.9, stela.position.x, -0.02, stela.position.z - 0.05, R, {
      r: 0.06,
      turnY: stela.rotation.y,
    }),
  );
  add('wall', pieces(wall, strips('y')), block({ moss: 1, wipe: 1, tone: [0.94, 0.95, 0.93] }));
  add('low', pieces(low, strips('z')), block({ moss: 0.9 }));
  add('floor', pieces(paving, strips('z')), block({ flat: 1, moss: 0.62, tone: [0.9, 0.9, 0.88] }));
  /* the roots of a tree that has the top of the wall, and what grows out of the joints */
  const roots = [],
    edge = tall ? 1.9 : 5.6;
  for (let i = 0; i < 15; i++) {
    const s = i < 10 ? 1 : -1,
      x0 = s * (edge + R() * 2.6),
      pts = [V(x0 + s * R() * 1.5, WALL + 0.8, -0.4)];
    let x = x0,
      yy = WALL - 0.1;
    while (yy > -0.3) {
      const over = !tall && Math.abs(x) < 5.35 && Math.abs(yy - 4.9) < 1.5;
      pts.push(V(x, yy, over ? 1.12 : 0.06 + 0.05 * R()));
      yy -= 0.5 + R() * 0.45;
      x += (R() - 0.5) * 0.55;
    }
    const thick = 0.035 + R() * R() * 0.13,
      long = pts.length * 6,
      g = pipe(pts, (t) => thick * (1.25 - 0.65 * t) * (1 + 0.12 * Math.sin(t * 40 + i)), 9, long);
    g.userData.plain = front(g, grid(9, [0, 3, 6, 9], every(long, 3)));
    g.setIndex(front(g, Array.from(g.index.array)));
    roots.push(g);
  }
  add('roots', pieces(roots, strips('y')), block({ moss: 0.75, tone: [0.44, 0.36, 0.28] }));
  // folded once along the middle; its shadow is not
  const blade = (w, l, bend, n = 7) => {
    const g = sheet(2, n, (a, b) => {
      const k = Math.sin(Math.PI * Math.pow(b, 0.62)) * w * 0.5 + 0.004,
        x = (a - 0.5) * 2;
      return [x * k, b * l * (1 - 0.18 * bend * b), Math.abs(x) * 0.22 * k - b * b * bend * l * 0.5];
    });
    g.userData.plain = grid(2, [0, 2], every(n, 1));
    return g;
  };
  const frond = (n, l, w, bend) => {
    const parts = [],
      up = (t) => V(0, l * t * (1 - 0.25 * bend * t), -bend * l * 0.55 * t * t);
    for (let i = 1; i < n; i++)
      for (const s of [-1, 1]) {
        const t = i / n,
          p = up(t),
          k = Math.sin(Math.PI * Math.pow(t, 0.7)) * w,
          g = blade(0.16 * w * 1.2, k, 0.5, 3);
        at(g, 0, 0, 0, 0, 0, -s * (1.25 - 0.5 * t));
        g.translate(p.x, p.y, p.z);
        const uv = g.attributes.uv;
        for (let q = 0; q < uv.count; q++) uv.setY(q, t * 0.7 + 0.3 * uv.getY(q));
        parts.push(g);
      }
    const stem = pipe([up(0), up(0.33), up(0.66), up(1)], (q) => 0.01 * l * (1.1 - q), 4, 8);
    stem.userData.plain = grid(4, [0, 2, 4], [0, 4, 8]);
    return pieces([...parts, stem]);
  };
  const many = (name, g, list, tone, sway = 1, casts = true) => {
    const mat = leafy({ tone, sway }),
      X = V(),
      Y = V(),
      Z = V(),
      put = list.map(([p, d, s, up = V(0, 1, 0)]) => {
        Y.copy(d).normalize();
        X.crossVectors(Y, up).normalize();
        if (X.lengthSq() < 0.01) X.set(1, 0, 0);
        Z.crossVectors(X, Y);
        return new T.Matrix4()
          .makeBasis(X.multiplyScalar(s), Y.clone().multiplyScalar(s), Z.multiplyScalar(s))
          .setPosition(p);
      });
    for (const { own, box } of lots(g, put)) {
      const m = new T.InstancedMesh(g, mat, own.length);
      own.forEach((at, i) => m.setMatrixAt(i, at));
      m.userData.box = box;
      m.name = name;
      m.lit = mat;
      m.casts = casts;
      m.frustumCulled = false;
      scene.add(m);
      all.push(m);
    }
  };
  const F = [],
    B = [],
    C = [],
    K = [],
    tuft = (x, y, z, n, s, out = 0.7) => {
      for (let i = 0; i < n; i++) {
        const a = ((i + R() * 0.7) / n) * TAU;
        F.push([
          V(x, y, z),
          V(Math.cos(a) * 0.8, 0.55 + R() * 0.5, Math.abs(Math.sin(a)) * out + 0.25),
          s * (0.7 + R() * 0.5),
        ]);
      }
    };
  const E = tall ? 2.0 : 5.0;
  for (const [x, y, z, n, s] of [
    [L[0] - L[3] / 2 + 0.3, L[1] + L[4] / 2 + 0.02, 0.8, 9, 0.75],
    [L[0] + L[3] / 2 - 0.4, L[1] + L[4] / 2 + 0.02, 0.8, 11, 0.9],
    [L[0] + L[3] * 0.18, L[1] + L[4] / 2, 0.7, 6, 0.5],
    [-E - 0.5, 2.9, 0.1, 7, 0.7],
    [E + 0.7, 3.4, 0.1, 8, 0.8],
    [E + 1.3, 1.5, 0.1, 6, 0.6],
    [-E - 0.9, 0.9, 0.15, 7, 0.8],
    [XM + 0.5, -0.05, 1.0, 5, 0.32],
    [-E - 0.3, 0.05, 2.25, 8, 0.75],
    [E + 0.2, 0.05, 2.3, 9, 0.85],
    [E + 0.4, 0.3, 1.5, 7, 0.7],
  ])
    tuft(x, y, z, n, s);
  for (let i = 0; i < 26; i++) {
    const s = i % 2 ? 1 : -1;
    tuft(s * (E * 0.5 + R() * 6.5), WALL - 0.7 + R() * 0.9, 0.1 + R() * 0.4, 5, 0.55 + R() * 0.5);
  }
  // big leaves in the corners, close to the eye
  const big = (x, y, z, n, s, lean) => {
    for (let i = 0; i < n; i++) {
      const a = R() * TAU;
      B.push([
        V(x + (R() - 0.5) * 0.7, y + R() * 0.3, z + (R() - 0.5) * 0.5),
        V(Math.cos(a) * 0.7 + lean, 0.9 + R() * 0.5, Math.sin(a) * 0.6 + 0.1),
        s * (0.7 + R() * 0.6),
        V(0, 0.2, 1),
      ]);
    }
  };
  if (!tall) {
    big(-5.9, -0.1, 3.3, 9, 1.15, 0.35);
    big(6.0, -0.1, 3.6, 9, 1.2, -0.4);
    big(-7.4, 0, 2.0, 9, 1.4, 0.1);
    big(8.6, 0, 1.6, 8, 1.4, -0.1);
  } else {
    big(-3.4, -0.1, 3.4, 8, 1.0, 0.3);
    big(2.0, -0.1, 3.6, 8, 1.0, -0.3);
    big(6.2, 0, 1.7, 7, 1.2, -0.1);
  }
  // the leaves of the tree over the wall, and vines that hang from it
  for (let i = 0; i < (tall ? 420 : 760); i++) {
    const s = R() < 0.5 ? -1 : 1,
      x = s * (1.5 + R() * 9),
      h = WALL + 0.2 + R() * 3.6 * smooth(0.5, 7, Math.abs(x));
    C.push([V(x, h, -0.8 - R() * 3), V(R() - 0.5, R() * 0.6 - 0.1, R() * 0.9), 0.42 + R() * 0.5]);
  }
  for (let i = 0; i < 22; i++) {
    const s = i % 2 ? 1 : -1,
      x = s * (tall ? 1.7 + R() * 3 : 4.4 + R() * 3.4),
      top = WALL - 0.2 + R() * 0.6,
      len = 1.2 + R() * 3.4,
      z = Math.abs(x) < 5.1 && !tall ? 1.28 : 0.22 + R() * 0.3;
    for (let q = 0; q < len; q += 0.085) {
      const a = q * 9;
      K.push([
        V(x + 0.1 * Math.sin(q * 2.2 + i), top - q, z + 0.05 * Math.cos(q * 3)),
        V(Math.cos(a) * 0.8, -0.55, Math.abs(Math.sin(a)) * 0.8 + 0.2),
        0.085 + R() * 0.075,
      ]);
    }
  }
  // a big tree past the broken end of the wall, and ferns on its steps
  if (!tall) {
    const R = rng(41),
      trunk = (x, z, r, h, lean) => {
        const g = sheet(46, 40, (a, b) => {
          const t = a * TAU,
            y = Math.pow(b, 1.6) * h,
            flare = Math.exp(-y * 1.05),
            fin = Math.pow(Math.abs(Math.sin(t * 2.5 + 0.6)), 3),
            q =
              r *
              (1 - 0.35 * b) *
              (1 + flare * (0.5 + 2.1 * fin)) *
              (1 + 0.05 * noise(Math.cos(t) * 3, y * 0.9, Math.sin(t) * 3 + x));
          return [x + Math.sin(-t) * q + lean * b * b * h, y - 0.4, z + Math.cos(t) * q];
        });
        return g;
      };
    add(
      'trees',
      join([
        trunk(14.1, -2.2, 0.62, 13, 0.05),
        trunk(19.5, -7, 0.7, 16, -0.04),
        trunk(11.9, -8, 0.5, 15, 0.02),
        trunk(-14.6, -2.6, 0.6, 13, -0.04),
      ]),
      block({ moss: 0.8, tone: [0.62, 0.58, 0.5] }),
    );
    for (let i = 0; i < 230; i++) {
      const s = i < 190 ? 1 : -1,
        x = s * (9.6 + R() * 8.5),
        over = R();
      C.push([
        V(x, 6.3 + R() * 3.6 - 1.6 * smooth(12.5, 17, Math.abs(x)) * over, -1.2 - R() * 3.4 + over * 2.4),
        V(R() - 0.5, R() * 0.5 - 0.35, R() * 0.9),
        0.55 + R() * 0.55,
      ]);
    }
    for (const [x, y, z, n, s] of [
      [9.3, 6.0, 0.1, 8, 0.8],
      [10.0, 5.2, 0.1, 7, 0.7],
      [10.6, 4.1, 0.1, 7, 0.6],
      [10.9, 2.6, 0.15, 7, 0.7],
      [11.3, 0.1, 0.6, 9, 1.0],
      [12.6, -0.1, 1.6, 9, 1.0],
      [14.2, 0.0, 0.2, 9, 1.2],
      [9.4, 0.0, 0.9, 8, 0.7],
    ])
      for (let i = 0; i < n; i++) {
        const a = ((i + R() * 0.7) / n) * TAU;
        F.push([
          V(x, y, z),
          V(Math.cos(a) * 0.8, 0.55 + R() * 0.5, Math.abs(Math.sin(a)) * 0.7 + 0.25),
          s * (0.7 + R() * 0.5),
        ]);
      }
    for (const [x, z, s] of [
      [10.6, 2.6, 1.2],
      [13.0, 1.4, 1.4],
    ])
      for (let i = 0; i < 8; i++) {
        const a = R() * TAU;
        B.push([
          V(x + (R() - 0.5) * 0.9, -0.1 + R() * 0.3, z + (R() - 0.5) * 0.6),
          V(Math.cos(a) * 0.7, 0.9 + R() * 0.5, Math.sin(a) * 0.6 + 0.1),
          s * (0.7 + R() * 0.6),
          V(0, 0.2, 1),
        ]);
      }
  }
  many('ferns', frond(13, 1, 0.42, 0.9), F, [1.0, 1.1, 0.9]);
  const broad = sheet(10, 16, (a, b) => {
    const k = (Math.sin(Math.PI * Math.pow(b, 0.52)) * 0.3 + 0.004) * (1 + 0.05 * Math.sin(b * 30)),
      x = (a - 0.5) * 2;
    return [
      x * k,
      b * 1.05 * (1 - 0.15 * b),
      Math.abs(x) * 0.3 * k -
        b * b * 0.42 +
        0.012 * Math.sin(b * 42 - Math.abs(x) * 7) * Math.abs(x) +
        0.01 * Math.sin(b * 11 + x * 3),
    ];
  });
  broad.userData.plain = grid(10, [0, 5, 10], every(16, 2));
  many('broad', pieces([broad]), B, [0.85, 0.95, 0.9], 0.6);
  many('crown', pieces([blade(0.36, 0.9, 0.5, 5)]), C, [0.9, 1, 0.8], 1);
  many('vines', pieces([blade(0.9, 1, 0.4, 3)]), K, [1.15, 1.2, 0.8], 1.4);
  return {
    scene,
    all,
    things,
    plan,
    chisel,
    year,
    days,
    ang,
    uDay,
    uCount,
    again(day) {
      beam.again();
      post.again();
    },
    stela,
    wheels: [year, ...days.flat()],
    add,
    many,
    R,
    tex,
    steps,
    blade,
  };
}
