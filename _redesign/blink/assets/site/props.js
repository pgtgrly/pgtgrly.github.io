// What is in the room, all of it made here: the coat stand, the chairs, the sheets, the toys, the door and the corridor.
import * as T from './kit/three.min.js';
import { at, join, paint, box, ball, can, turn, pipe, sheet, ring, mesh, drawn } from './kit/geo.js';
import { mix, smooth, noise, TAU } from './kit/shape.js';
import { bomb, BRAND } from './kit/studio.js';
import { body, font, loaded } from './faces.js';
await loaded;

const keys = (list, t) => {
  let i = 0;
  while (i < list.length - 2 && t > list[i + 1][0]) i++;
  const a = list[i],
    b = list[i + 1],
    k = smooth(a[0], b[0], t);
  return a.slice(1).map((v, j) => mix(v, b[j + 1], k));
};
// cloth that hangs: rings of an ellipse from the top down, with folds that deepen as they fall
function hang(rows, { n = 96, m = 70, folds = 9, deep = 0.03, seed = 1, open = 0 } = {}) {
  return sheet(n, m, (i, j) => {
    const a = -Math.PI / 2 + open + i * (TAU - open * 2),
      [y, rx, rf, rb, cx = 0, cz = 0] = keys(rows, j),
      s = Math.sin(a),
      c = Math.cos(a),
      f = j * j,
      w =
        Math.sin(a * folds + seed + noise(c * 2, j * 3, seed) * 3) * 0.6 +
        Math.sin(a * (folds * 2 + 1) + seed * 3 + j * 2) * 0.3 +
        noise(c * 3 + seed, s * 3, j * 4) * 0.9 -
        0.4,
      k = 1 + (deep * (0.15 + f * 1.3) * w) / Math.max(rx, 0.08);
    return [cx + c * rx * k, y + noise(c * 4, s * 4, seed) * 0.012 * f, cz - s * (s < 0 ? rf : rb) * k];
  });
}

export function coatStand(M) {
  const g = new T.Group(),
    wood = [
      can(0.017, 0.021, 1.8, 14).translate(0, 0.98, 0),
      ball(0.034, 16, 12).translate(0, 1.9, 0),
      ring(0.03, 0.008)
        .rotateX(Math.PI / 2)
        .translate(0, 1.62, 0),
    ];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.78,
      c = Math.cos(a),
      s = Math.sin(a);
    wood.push(
      pipe(
        [
          [0, 0.3, 0],
          [c * 0.09, 0.22, s * 0.09],
          [c * 0.2, 0.05, s * 0.2],
          [c * 0.27, 0.015, s * 0.27],
        ],
        0.016,
        8,
        14,
      ),
      pipe(
        [
          [0, 1.66, 0],
          [c * 0.09, 1.63, s * 0.09],
          [c * 0.14, 1.72, s * 0.14],
          [c * 0.12, 1.8, s * 0.12],
        ],
        0.011,
        8,
        14,
      ),
    );
  }
  g.add(mesh(join(wood), M.wood));
  const cloth = (g.coat = new T.Group());
  g.add(cloth);
  const body = hang(
    [
      [0, 1.67, 0.05, 0.05, 0.06],
      [0.045, 1.645, 0.13, 0.09, 0.09],
      [0.1, 1.58, 0.212, 0.115, 0.105],
      [0.25, 1.36, 0.2, 0.13, 0.11],
      [0.45, 1.08, 0.19, 0.13, 0.115],
      [0.75, 0.72, 0.235, 0.17, 0.14],
      [1, 0.38, 0.285, 0.2, 0.17],
    ],
    { folds: 7, deep: 0.034, seed: 2, open: 0.05 },
  );
  const arm = (s) =>
    pipe(
      [
        [s * 0.165, 1.6, 0.0],
        [s * 0.235, 1.5, 0.005],
        [s * 0.272, 1.28, 0.03],
        [s * 0.283, 1.04, 0.07],
        [s * 0.268, 0.84, 0.105],
      ],
      (t) => 0.066 - 0.012 * t + 0.006 * Math.sin(t * 34) * (1 - Math.abs(t - 0.55)),
      16,
      40,
    );
  const cuff = (s) => at(ring(0.05, 0.013, 18, 8), s * 0.268, 0.845, 0.104, Math.PI / 2 - 0.25);
  const lapel = (s) =>
    sheet(6, 14, (i, j) => [
      s * (0.012 + i * mix(0.075, 0.012, j) + 0.03 * (1 - j)),
      1.655 - j * 0.5,
      0.1 + 0.035 * Math.sin(i * 2.6) * (1 - j * 0.6) + (1 - j) * -0.02 + j * 0.035,
    ]);
  const collar = sheet(40, 5, (i, j) => {
    const a = -Math.PI / 2 + 0.35 + i * (TAU - 0.7);
    return [
      Math.cos(a) * (0.085 + j * 0.02),
      1.63 + j * 0.085 + 0.012 * Math.cos(a * 2),
      -Math.sin(a) * (0.075 + j * 0.02),
    ];
  });
  cloth.add(
    mesh(
      join(
        [body, arm(1), arm(-1), cuff(1), cuff(-1), lapel(1), lapel(-1), collar].map(
          (q) => (q.computeVertexNormals(), q),
        ),
      ),
      M.coat,
    ),
  );
  const scarf = join([
    sheet(10, 60, (i, j) => [
      0.055 + (i - 0.5) * 0.1 + 0.012 * Math.sin(j * 9),
      1.66 - j * 0.78,
      0.135 + 0.02 * Math.sin(i * 6 + j * 5) + 0.03 * j,
    ]),
    sheet(10, 46, (i, j) => [
      -0.075 + (i - 0.5) * 0.095 - 0.01 * Math.sin(j * 7),
      1.66 - j * 0.56,
      0.128 + 0.02 * Math.sin(i * 6 + 2 + j * 4) + 0.025 * j,
    ]),
    pipe(
      [
        [-0.1, 1.66, 0.1],
        [-0.11, 1.69, 0],
        [0, 1.7, -0.08],
        [0.11, 1.69, 0],
        [0.09, 1.66, 0.1],
        [0, 1.635, 0.135],
      ],
      0.036,
      10,
      40,
      true,
    ),
  ]);
  cloth.add(mesh(scarf, M.scarf));
  const hat = at(
    join([
      turn(
        [
          [0.001, 0.135],
          [0.05, 0.14],
          [0.085, 0.118],
          [0.098, 0.06],
          [0.104, 0.004],
        ],
        40,
      ),
      turn(
        [
          [0.1, 0.006],
          [0.15, 0.0],
          [0.19, 0.012],
          [0.196, 0.018],
          [0.19, 0.008],
          [0.15, -0.006],
          [0.1, 0],
        ],
        48,
      ),
    ]),
    0.0,
    1.845,
    0.01,
    0.1,
    0,
    0.05,
  );
  cloth.add(mesh(hat, M.felt));
  cloth.add(
    mesh(
      at(
        turn(
          [
            [0.1055, 0.008],
            [0.1025, 0.034],
            [0.101, 0.036],
          ],
          40,
        ),
        0,
        1.845,
        0.01,
        0.1,
        0,
        0.05,
      ),
      M.scarf,
    ),
  );
  return g;
}

export function chair(M) {
  const L = [],
    rail = (x, y, z, w, h, d, rx = 0) => L.push(at(box(w, h, d, 0.006), x, y, z, rx));
  rail(0, 0.45, 0, 0.43, 0.035, 0.42);
  for (const x of [-0.185, 0.185]) {
    L.push(
      pipe(
        [
          [x, 0, 0.18],
          [x, 0.24, 0.175],
          [x, 0.44, 0.17],
        ],
        (t) => 0.015 + 0.006 * t,
        10,
        8,
      ),
      pipe(
        [
          [x * 1.02, 0, -0.23],
          [x, 0.44, -0.185],
          [x, 0.75, -0.21],
          [x * 1.04, 1.0, -0.26],
        ],
        0.018,
        10,
        16,
      ),
    );
    rail(x, 0.2, 0, 0.018, 0.022, 0.36);
  }
  rail(0, 0.27, 0.175, 0.36, 0.022, 0.018);
  L.push(
    sheet(16, 4, (i, j) => [
      mix(-0.215, 0.215, i),
      0.9 + j * 0.11 + 0.03 * Math.sin(i * Math.PI) * j,
      -0.25 - 0.03 * Math.sin(i * Math.PI) - j * 0.018,
    ]),
  );
  L.push(
    sheet(16, 4, (i, j) => [
      mix(-0.215, 0.215, i),
      0.9 + j * 0.11 + 0.03 * Math.sin(i * Math.PI) * j,
      -0.235 - 0.03 * Math.sin(i * Math.PI) - j * 0.018,
    ]),
  );
  for (let i = 0; i < 5; i++)
    L.push(
      pipe(
        [
          [mix(-0.13, 0.13, i / 4), 0.46, -0.19],
          [mix(-0.14, 0.14, i / 4), 0.7, -0.215 - 0.012 * Math.sin((i / 4) * Math.PI)],
          [mix(-0.145, 0.145, i / 4), 0.93, -0.25 - 0.025 * Math.sin((i / 4) * Math.PI)],
        ],
        0.008,
        8,
        10,
      ),
    );
  for (const g of L) g.computeVertexNormals();
  return mesh(join(L), M.wood);
}

// a dust sheet over a chair, and the same sheet when the chair isn't empty
export const covered = (M) =>
  mesh(
    hang(
      [
        [0, 1.02, 0.02, 0.02, 0.02, 0, -0.25],
        [0.03, 1.02, 0.2, 0.03, 0.03, 0, -0.25],
        [0.1, 0.97, 0.235, 0.04, 0.05, 0, -0.24],
        [0.3, 0.72, 0.235, 0.09, 0.07, 0, -0.22],
        [0.42, 0.52, 0.25, 0.4, 0.1, 0, -0.19],
        [0.55, 0.42, 0.26, 0.44, 0.11, 0, -0.19],
        [1, 0.02, 0.33, 0.52, 0.19, 0, -0.19],
      ],
      { folds: 8, deep: 0.045, seed: 4 },
    ),
    M.linen,
  );
export const occupied = (M) =>
  mesh(
    hang(
      [
        [0, 1.385, 0.012, 0.012, 0.012, 0, -0.08],
        [0.03, 1.375, 0.058, 0.062, 0.062, 0, -0.08],
        [0.075, 1.3, 0.098, 0.108, 0.1, 0, -0.08],
        [0.12, 1.2, 0.1, 0.1, 0.098, 0, -0.09],
        [0.155, 1.13, 0.118, 0.085, 0.09, 0, -0.11],
        [0.2, 1.07, 0.218, 0.1, 0.11, 0, -0.12],
        [0.3, 0.88, 0.24, 0.135, 0.13, 0, -0.12],
        [0.4, 0.66, 0.24, 0.22, 0.13, 0, -0.12],
        [0.47, 0.53, 0.25, 0.4, 0.15, 0, -0.13],
        [0.6, 0.4, 0.265, 0.46, 0.16, 0, -0.13],
        [1, 0.02, 0.34, 0.55, 0.22, 0, -0.13],
      ],
      { folds: 8, deep: 0.05, seed: 7, m: 100 },
    ),
    M.linen,
  );

export function toy(M) {
  // Fizz, as a soft toy
  const B = '#1d55c4',
    W = '#f1ede2',
    O = '#f28a1a',
    K = '#0b0c10',
    p = (g, c, r = 0.95) => paint(g, c, r),
    L = [];
  const body = ball(1, 40, 30),
    P = body.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i),
      k = 1 - 0.2 * smooth(-0.1, 0.9, y);
    P.setXYZ(i, P.getX(i) * 0.15 * k, 0.2 + y * 0.205, P.getZ(i) * 0.132 * k);
  }
  body.computeVertexNormals();
  const c = new Float32Array(P.count * 3),
    m = new Float32Array(P.count * 3),
    b = new T.Color(B),
    w = new T.Color(W);
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i),
      y = P.getY(i),
      z = P.getZ(i),
      belly = z > 0.02 && Math.hypot(x / 0.1, (y - 0.15) / 0.125) < 1,
      face =
        z > 0.02 &&
        Math.min(
          Math.hypot((x - 0.038) / 0.05, (y - 0.315) / 0.055),
          Math.hypot((x + 0.038) / 0.05, (y - 0.315) / 0.055),
        ) < 1,
      q = belly || face ? w : b;
    c.set([q.r, q.g, q.b], i * 3);
    m.set([0.95, 0, 0], i * 3);
  }
  body.setAttribute('color', new T.BufferAttribute(c, 3));
  body.setAttribute('aM', new T.BufferAttribute(m, 3));
  L.push(body);
  for (const s of [-1, 1])
    L.push(
      p(at(ball(1, 20, 14), s * 0.15, 0.2, 0.01, 0, 0, s * 0.42, [0.022, 0.092, 0.05]), B),
      p(at(ball(1, 18, 12), s * 0.062, 0.018, 0.06, 0, 0, 0, [0.05, 0.02, 0.068]), O),
      p(at(ball(1, 18, 12), s * 0.037, 0.322, 0.113, 0, 0, 0, [0.0155, 0.0185, 0.009]), K, 0.12),
      p(at(ball(0.004, 8, 6), s * 0.037 + 0.005, 0.329, 0.1215), '#fff', 0.3),
    );
  L.push(
    p(at(ball(1, 18, 12), 0, 0.288, 0.122, 0.2, 0, 0, [0.026, 0.014, 0.032]), O),
    p(
      at(
        pipe(
          [
            [-0.01, 0, 0],
            [0, 0.02, 0],
            [0.012, 0.035, 0],
          ],
          (t) => 0.007 * (1 - t * 0.7),
          6,
          8,
        ),
        0,
        0.4,
        0,
      ),
      B,
    ),
  );
  for (let i = 0; i < 9; i++)
    L.push(
      p(
        at(can(0.0014, 0.0014, 0.014, 5), 0, 0.08 + i * 0.02, 0.135 - Math.abs(i - 3.4) * 0.0032, 0, 0, 1.4),
        '#2a2a2a',
      ),
    );
  return mesh(join(L), M.toy);
}

export function table(M) {
  return mesh(
    join([
      turn(
        [
          [0.001, 0.74],
          [0.25, 0.74],
          [0.262, 0.73],
          [0.262, 0.716],
          [0.25, 0.706],
          [0.05, 0.7],
          [0.034, 0.66],
          [0.028, 0.5],
          [0.05, 0.4],
          [0.055, 0.33],
          [0.03, 0.27],
          [0.036, 0.2],
          [0.06, 0.15],
          [0.001, 0.14],
        ],
        48,
      ),
      ...[0, 1, 2].map((i) => {
        const a = (i / 3) * TAU + 0.5,
          c = Math.cos(a),
          s = Math.sin(a);
        return pipe(
          [
            [0, 0.2, 0],
            [c * 0.1, 0.17, s * 0.1],
            [c * 0.2, 0.05, s * 0.2],
            [c * 0.26, 0.012, s * 0.26],
          ],
          (t) => 0.024 - 0.008 * t,
          10,
          14,
        );
      }),
    ]),
    M.wood,
  );
}
export function lamp(M) {
  const g = new T.Group();
  g.add(
    mesh(
      paint(
        turn(
          [
            [0.001, 0],
            [0.085, 0],
            [0.09, 0.012],
            [0.06, 0.03],
            [0.024, 0.045],
            [0.018, 0.08],
            [0.05, 0.13],
            [0.058, 0.17],
            [0.04, 0.215],
            [0.014, 0.24],
            [0.012, 0.3],
            [0.001, 0.3],
          ],
          40,
        ),
        '#b98a3c',
        0.3,
        0.9,
      ),
      M.solid,
    ),
  );
  g.shade = mesh(
    turn(
      [
        [0.155, 0.27],
        [0.15, 0.33],
        [0.12, 0.42],
        [0.092, 0.475],
      ],
      48,
    ),
    M.shade,
    { cast: false, receive: false },
  );
  g.add(g.shade);
  g.add(
    mesh(
      paint(
        join([
          ring(0.156, 0.004, 48, 8)
            .rotateX(Math.PI / 2)
            .translate(0, 0.27, 0),
          ring(0.093, 0.004, 48, 8)
            .rotateX(Math.PI / 2)
            .translate(0, 0.475, 0),
        ]),
        '#3a2413',
        0.8,
      ),
      M.solid,
      { cast: false },
    ),
  );
  return g;
}

export function theBomb(M) {
  const g = new T.Group(),
    b = bomb(),
    R = 0.19,
    turnIt = (q) => q.scale(R, R, R).translate(0, R, 0);
  for (const [k, c, r, m] of [
    ['body', '#0b0c0e', 0.24, 0.1],
    ['cap', '#1b1c20', 0.4, 0.3],
    ['fuse', '#8a6b43', 0.95, 0],
    ['crack', BRAND.ivory, 0.6, 0],
  ]) {
    const q = turnIt(b[k]);
    g.add(mesh(paint(q, c, r, m), M.solid, { cast: k !== 'fuse' }));
  }
  g.star = new T.Mesh(turnIt(b.star), M.spark);
  g.add(g.star);
  g.tip = b.end.clone().multiplyScalar(R);
  g.tip.y += R;
  g.plate = new T.Group();
  g.plate.add(
    mesh(paint(at(can(0.42, 0.42, 0.02, 72), 0, 0, 0, Math.PI / 2), BRAND.ivory, 0.35), M.solid),
    mesh(paint(at(can(0.365, 0.365, 0.024, 72), 0, 0, 0.003, Math.PI / 2), BRAND.orange, 0.35), M.solid),
  );
  return g;
}

const LETTER = { C: 1, A: 0, T: 1, E: 0, R: 1 }; // gold, or white
export function block(M, ch, small = false) {
  const t = drawn(256, 256, (x, w) => {
    const gold = !LETTER[ch];
    x.fillStyle = gold ? '#f3b01c' : '#f3efe4';
    x.fillRect(0, 0, w, w);
    x.strokeStyle = gold ? '#c77f0b' : '#8fb2d6';
    x.lineWidth = 9;
    x.strokeRect(17, 17, w - 34, w - 34);
    x.globalAlpha = 0.1;
    x.strokeStyle = '#4a2a10';
    x.lineWidth = 1.4;
    for (let i = 0; i < 26; i++) {
      x.beginPath();
      const y = i * 10 + noise(i, 1, 1) * 9;
      x.moveTo(0, y);
      x.bezierCurveTo(80, y + noise(i, 2, 5) * 14, 170, y - noise(i, 3, 3) * 14, w, y + 4);
      x.stroke();
    }
    x.globalAlpha = 1;
    x.fillStyle = '#12245c';
    x.font = font(176, 700, body);
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';
    x.fillText(ch, w / 2, 192);
    x.globalCompositeOperation = 'destination-out';
    x.globalCompositeOperation = 'source-over';
    x.globalAlpha = 0.5;
    x.fillStyle = gold ? '#e2a01a' : '#d9d2c0';
    for (let i = 0; i < 40; i++)
      x.fillRect(noise(i, 4, 1) * w, noise(i, 9, 2) * w, 2 + noise(i, 3, 8) * 9, 1.6);
  });
  const g = box(0.3, 0.3, 0.3, 0.022, 3),
    A = g.attributes,
    u = A.uv;
  for (let i = 0; i < u.count; i++) {
    const n = [A.normal.getX(i), A.normal.getY(i), A.normal.getZ(i)],
      [x, y, z] = [A.position.getX(i), A.position.getY(i), A.position.getZ(i)],
      k = n.map(Math.abs).indexOf(Math.max(...n.map(Math.abs))),
      s = Math.sign(n[k]) || 1,
      [a, b] = k === 0 ? [-z * s, y] : k === 1 ? [x, -z * s] : [x * s, y];
    u.setXY(i, a / 0.3 + 0.5, b / 0.3 + 0.5);
  }
  return mesh(
    g,
    new T.MeshPhysicalMaterial({ map: t, roughness: 0.45, clearcoat: 0.25, clearcoatRoughness: 0.4 }),
  );
}

// a picture frame round a rectangle, and a sheet of paper with a pin in it
export function frame(M, w, h) {
  const g = new T.Group(),
    b = 0.045,
    L = [
      [0, h / 2 + b / 2, w + b * 2, b],
      [0, -h / 2 - b / 2, w + b * 2, b],
      [-w / 2 - b / 2, 0, b, h],
      [w / 2 + b / 2, 0, b, h],
    ].flatMap(([x, y, a, c]) => [
      at(box(a, c, 0.034, 0.008), x, y, 0.022),
      at(box(a > c ? a - 0.02 : a * 0.4, a > c ? c * 0.4 : c, 0.046, 0.008), x, y, 0.024),
    ]);
  g.add(
    mesh(paint(join(L), '#7d5a22', 0.38, 0.75), M.solid),
    mesh(new T.PlaneGeometry(w, h).translate(0, 0, 0.012), M.card),
  );
  return g;
}
export function paper(M, w, h, s) {
  const g = new T.Group();
  g.add(
    mesh(
      sheet(14, 12, (i, j) => {
        const x = (i - 0.5) * w,
          y = (0.5 - j) * h,
          c = smooth(0.55, 1.5, (s % 2 ? i : 1 - i) + j);
        return [x, y + c * 0.01, 0.006 + c * c * 0.05 + j * j * 0.012];
      }),
      M.card,
    ),
  );
  g.add(mesh(paint(at(ball(0.013, 14, 10), 0, h / 2 - 0.035, 0.02), '#b51217', 0.3), M.solid));
  return g;
}

// a door in four panels, hinged on its left edge
export function door(M, w, h) {
  const L = [at(box(w, h, 0.04, 0.004), w / 2, h / 2, 0)],
    pw = (w - 0.3) / 2;
  for (const [y, k] of [
    [h * 0.24, h * 0.33],
    [h * 0.7, h * 0.42],
  ])
    for (const x of [0.1 + pw / 2, w - 0.1 - pw / 2])
      for (const z of [-0.02, 0.02])
        L.push(
          at(box(pw, k, 0.02, 0.009), x, y, z * 1.05),
          at(box(pw - 0.09, k - 0.09, 0.03, 0.012), x, y, z * 1.1),
        );
  const g = new T.Group();
  g.add(mesh(join(L), M.wood));
  g.knob = mesh(
    paint(
      join([
        at(ball(0.03, 20, 14), 0, 0, 0.075, 0, 0, 0, [1, 1, 0.8]),
        at(can(0.011, 0.011, 0.06, 12), 0, 0, 0.045, Math.PI / 2),
        at(can(0.035, 0.035, 0.008, 24), 0, 0, 0.024, Math.PI / 2),
      ]),
      '#b98a3c',
      0.3,
      0.9,
    ),
    M.solid,
  );
  g.knob.position.set(w - 0.06, h * 0.46, 0);
  g.add(g.knob);
  return g;
}

// the corridor behind the wall: d metres long, w wide, centred on x = 0, going away from you
export function corridor(M, w, d, H) {
  const g = new T.Group(),
    z = -0.16,
    wall = (x, ry) => {
      const q = mesh(new T.PlaneGeometry(d, H), M.hall, { cast: false });
      q.rotation.y = ry;
      q.position.set(x, H / 2, z - d / 2);
      g.add(q);
    };
  wall(-w / 2, Math.PI / 2);
  wall(w / 2, -Math.PI / 2);
  const f = mesh(
      new T.PlaneGeometry(w, d + 0.2).rotateX(-Math.PI / 2).translate(0, 0.001, z - d / 2 + 0.1),
      M.floor,
      { cast: false },
    ),
    c = mesh(new T.PlaneGeometry(w, d).rotateX(Math.PI / 2).translate(0, H, z - d / 2), M.dark, {
      cast: false,
    });
  g.add(
    f,
    c,
    mesh(
      new T.PlaneGeometry(w * 0.62, d + 0.1, 1, 1).rotateX(-Math.PI / 2).translate(0, 0.008, z - d / 2),
      M.carpet,
      { cast: false },
    ),
  );
  const L = [];
  for (const s of [-1, 1]) {
    L.push(
      at(box(0.03, 0.16, d, 0.005), s * (w / 2 - 0.012), 0.08, z - d / 2),
      at(box(0.035, 0.05, d, 0.01), s * (w / 2 - 0.014), 0.92, z - d / 2),
    );
    for (let i = 0; i < 3; i++) {
      const q = z - 1.5 - i * 2.4 - (s > 0 ? 0.9 : 0);
      if (q < z - d + 0.6) continue;
      L.push(
        at(box(0.05, 2.12, 0.1, 0.006), s * (w / 2 - 0.02), 1.06, q - 0.46),
        at(box(0.05, 2.12, 0.1, 0.006), s * (w / 2 - 0.02), 1.06, q + 0.46),
        at(box(0.05, 0.1, 1.02, 0.006), s * (w / 2 - 0.02), 2.1, q),
        at(box(0.02, 2.05, 0.84, 0.004), s * (w / 2 + 0.0), 1.03, q),
        at(box(0.03, 0.7, 0.3, 0.01), s * (w / 2 - 0.006), 1.5, q - 0.2),
        at(box(0.03, 0.7, 0.3, 0.01), s * (w / 2 - 0.006), 1.5, q + 0.2),
        at(box(0.03, 0.6, 0.66, 0.01), s * (w / 2 - 0.006), 0.5, q),
      );
    }
  }
  const e = z - d;
  L.push(
    at(box(w, 0.84, 0.04), 0, 0.42, e + 0.02),
    at(box(w, H - 2.25, 0.04), 0, (H + 2.25) / 2, e + 0.02),
    at(box((w - 0.8) / 2, 1.5, 0.04), -(w + 0.8) / 4, 1.55, e + 0.02),
    at(box((w - 0.8) / 2, 1.5, 0.04), (w + 0.8) / 4, 1.55, e + 0.02),
    at(box(0.05, 1.42, 0.05, 0.005), 0, 1.54, e + 0.05),
    at(box(0.8, 0.045, 0.05, 0.005), 0, 1.72, e + 0.05),
    at(box(0.96, 0.05, 0.12, 0.008), 0, 0.84, e + 0.06),
  );
  for (const x of [-0.4, 0.4]) L.push(at(box(0.07, 1.5, 0.07, 0.006), x, 1.55, e + 0.05));
  L.push(at(box(0.96, 0.08, 0.08, 0.006), 0, 2.26, e + 0.05));
  for (const q of L) q.computeVertexNormals();
  g.add(mesh(join(L), M.wood));
  g.pane = new T.Mesh(new T.PlaneGeometry(0.84, 1.5).translate(0, 1.55, e - 0.02), M.pane);
  g.add(g.pane);
  return g;
}

// the panelling along the bottom of the wall, from a to b
export function panels(M, a, b, top) {
  const L = [
      at(box(b - a, 0.15, 0.034, 0.006), (a + b) / 2, 0.075, 0.017),
      at(box(b - a, 0.05, 0.02, 0.008), (a + b) / 2, 0.17, 0.012),
      at(box(b - a, 0.035, 0.062, 0.012), (a + b) / 2, top, 0.03),
      at(box(b - a, 0.04, 0.036, 0.012), (a + b) / 2, top - 0.035, 0.018),
      at(box(b - a, top, 0.012), (a + b) / 2, top / 2, 0.0),
    ],
    n = Math.max(1, Math.round((b - a) / 0.56)),
    w = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const x = a + w * (i + 0.5),
      h = top - 0.33;
    L.push(
      at(box(w - 0.13, h, 0.014, 0.006), x, 0.2 + h / 2 + 0.02, 0.007),
      at(box(w - 0.2, h - 0.07, 0.03, 0.013), x, 0.2 + h / 2 + 0.02, 0.006),
    );
  }
  return mesh(join(L), M.wood, { cast: false });
}
export const casing = (M, w, h) =>
  mesh(
    join([
      at(box(0.11, h + 0.1, 0.05, 0.01), -w / 2 - 0.05, (h + 0.1) / 2, 0.025),
      at(box(0.11, h + 0.1, 0.05, 0.01), w / 2 + 0.05, (h + 0.1) / 2, 0.025),
      at(box(w + 0.26, 0.13, 0.06, 0.012), 0, h + 0.075, 0.03),
      at(box(w + 0.32, 0.035, 0.09, 0.01), 0, h + 0.15, 0.04),
      at(box(0.03, h, 0.2), -w / 2 - 0.008, h / 2, -0.08),
      at(box(0.03, h, 0.2), w / 2 + 0.008, h / 2, -0.08),
      at(box(w, 0.03, 0.2), 0, h + 0.01, -0.08),
    ]),
    M.wood,
  );

// a low chest for the blocks to stand on
export const chest = (M, w, h, d) =>
  mesh(
    join([
      at(box(w, 0.05, d, 0.012), 0, h - 0.025, 0),
      at(box(w - 0.06, h - 0.09, d - 0.06, 0.006), 0, h / 2 + 0.01, 0),
      at(box(w - 0.02, 0.06, d - 0.02, 0.01), 0, 0.03, 0),
      ...[-1, 0, 1].flatMap((i) => [
        at(box((w - 0.3) / 3, h - 0.2, 0.03, 0.012), (i * (w - 0.16)) / 3, h / 2 + 0.01, d / 2 - 0.03),
      ]),
    ]),
    M.wood,
  );
