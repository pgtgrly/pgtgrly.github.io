// The parts a clockmaker would need: toothed wheels that really fit each other, hands, dials, turned wooden figures.
import * as T from './kit/three.min.js';
import { rng, TAU, mix } from './kit/shape.js';
import { V, at, ball, can, join, turn, ring, pipe, paint, painted, mesh, drawn, geo } from './kit/geo.js';
import { write, ink } from './kit/strokes.js';

/* a wheel of N teeth. m is the module: pitch radius is m*N/2, so any two wheels with one module mesh */
export function wheel(N, m, { thick = 0.12, spokes = 5, rim = 0.13, bevel = 0.014 } = {}) {
  const r = (m * N) / 2,
    ro = r + m * 0.92,
    rr = r - m * 1.12,
    p = TAU / N,
    s = new T.Shape(),
    pts = [];
  for (let i = 0; i < N; i++)
    for (const [a, R] of [
      [-0.34, rr],
      [-0.27, r - m * 0.3],
      [-0.235, r],
      [-0.17, r + m * 0.5],
      [-0.1, ro],
      [0.1, ro],
      [0.17, r + m * 0.5],
      [0.235, r],
      [0.27, r - m * 0.3],
      [0.34, rr],
    ]) {
      const t = (i + a) * p;
      pts.push(new T.Vector2(Math.cos(t) * R, Math.sin(t) * R));
    }
  s.setFromPoints(pts);
  const hub = Math.max(0.13, r * 0.17),
    inn = rr - Math.max(0.07, r * rim);
  if (inn - hub > 0.16 && spokes)
    for (let k = 0; k < spokes; k++) {
      // crossings, cut out between the arms
      const w = Math.max(0.045, r * 0.052),
        a0 = (k * TAU) / spokes,
        a1 = a0 + TAU / spokes,
        h = [],
        arc = (R, x, y, n) => {
          for (let i = 0; i <= n; i++) {
            const t = mix(x, y, i / n);
            h.push(new T.Vector2(Math.cos(t) * R, Math.sin(t) * R));
          }
        },
        A = (R) => Math.asin(Math.min(0.9, w / R));
      arc(inn, a0 + A(inn), a1 - A(inn), 12);
      arc(hub, a1 - A(hub), a0 + A(hub), 5);
      s.holes.push(new T.Path(h));
    }
  const g = new T.ExtrudeGeometry(s, {
    depth: thick - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 1,
    curveSegments: 1,
  });
  g.translate(0, 0, -thick / 2 + bevel);
  const c = T.toCreasedNormals(g, 0.5);
  c.clearGroups();
  return c;
}
export const pinion = (N, m, d = 0.3) =>
  join([
    wheel(N, m, { thick: d, spokes: 0 }),
    at(can(m * N * 0.28, m * N * 0.28, d + 0.12, 16), 0, 0, 0, Math.PI / 2),
  ]);

/* A train of wheels. Every wheel is placed by the wheel that drives it, and turned so tooth meets gap. */
export class Train {
  constructor() {
    this.list = [];
  }
  root(x, y, z, N, m, o = {}) {
    const g = { x, y, z, N, m, rate: 1, phase: 0, ...o };
    this.list.push(g);
    return g;
  }
  drives(p, dir, N, o = {}) {
    const th = (dir * Math.PI) / 180,
      m = p.m,
      d = ((p.N + N) * m) / 2,
      a = ((th - p.phase) * p.N) / TAU,
      g = {
        x: p.x + Math.cos(th) * d,
        y: p.y + Math.sin(th) * d,
        z: p.z,
        N,
        m,
        rate: (-p.rate * p.N) / N,
        phase: th + Math.PI - (TAU / N) * (0.5 - a),
        ...o,
      };
    this.list.push(g);
    return g;
  }
  shares(p, N, m, dz, o = {}) {
    const g = { x: p.x, y: p.y, z: p.z + dz, N, m, rate: p.rate, phase: p.phase, same: true, ...o };
    this.list.push(g);
    return g;
  } // on the same arbor
}

/* enamel */
export const enamel = (map, o = {}) =>
  new T.MeshPhysicalMaterial({
    map,
    roughness: 0.16,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    ...o,
  });
export const dome = (r, h = 0.06) => {
  const g = new T.RingGeometry(0.0005, r, 72, 10),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, h * (1 - (p.getX(i) ** 2 + p.getY(i) ** 2) / (r * r)));
  g.computeVertexNormals();
  return g;
};
const NAVY = '#14233a';
// a turned shape faces outwards whichever way its outline was written
export const lathe = (p, n) => turn(p[0][1] > p.at(-1)[1] ? [...p].reverse() : p, n);
export const small = (x, s, cx, cy, h, { width = h * 0.16, wide = 1, color = NAVY, turn: a = 0 } = {}) => {
  x.save();
  x.translate(cx, cy);
  x.rotate(a);
  x.strokeStyle = color;
  const t = write(String(s), { height: 1, gap: 0.32 });
  ink(x, t, 0, 0, h * wide, h, width);
  x.restore();
  return t.box.w * h * wide;
};
export function dialFace({ n, first = 0, label, every = 1, name, minor = 0, size = 1024 }) {
  return drawn(size, size, (x, W) => {
    const c = W / 2,
      R = c * 0.985,
      g = x.createRadialGradient(c * 0.8, c * 0.7, c * 0.1, c, c, c);
    g.addColorStop(0, '#fffdf5');
    g.addColorStop(0.8, '#fbf5e6');
    g.addColorStop(1, '#efe5cf');
    x.fillStyle = g;
    x.fillRect(0, 0, W, W);
    x.strokeStyle = NAVY;
    x.lineCap = 'butt';
    const circ = (r, w) => {
      x.lineWidth = w;
      x.beginPath();
      x.arc(c, c, r, 0, TAU);
      x.stroke();
    };
    circ(R * 0.955, 3);
    circ(R * 0.875, 3);
    const T0 = minor || n;
    for (let i = 0; i < T0; i++) {
      const a = (i / T0) * TAU - Math.PI / 2,
        big = i % ((T0 / n) * every) === 0;
      x.lineWidth = big ? 11 : 4;
      x.beginPath();
      x.moveTo(c + Math.cos(a) * R * 0.875, c + Math.sin(a) * R * 0.875);
      x.lineTo(c + Math.cos(a) * R * 0.955, c + Math.sin(a) * R * 0.955);
      x.stroke();
    }
    for (let i = 0; i < n; i += every) {
      const a = (i / n) * TAU,
        h = R * (n / every > 14 ? 0.115 : 0.17);
      small(x, label ? label(i) : i + first, c + Math.sin(a) * R * 0.745, c - Math.cos(a) * R * 0.745, h, {
        width: h * 0.19,
        wide: 0.92,
      });
    }
    small(x, name, c, c - R * 0.36, R * 0.085, { width: R * 0.014 });
  });
}
/* blued hands: a tapered blade with a ring in it, and a tail */
export function hand(L, w = 0.06, fancy = true) {
  const s = new T.Shape(),
    q = (...p) => p.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const R = w * 2.1,
    c = L * 0.68;
  if (fancy) {
    const pts = [
      [-w * 0.62, -L * 0.2],
      [-w * 0.42, 0],
      [-w * 0.5, c - R * 0.98],
    ];
    for (let i = 0; i <= 14; i++) {
      const a = -Math.PI * 0.5 - 0.28 - ((TAU - 0.56 - Math.PI) * i) / 14;
      pts.push([Math.cos(a) * R, c + Math.sin(a) * R]);
    }
    pts.push([-w * 0.28, c + R * 0.96], [0, L], [w * 0.28, c + R * 0.96]);
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * 0.5 - 0.28 - ((TAU - 0.56 - Math.PI) * i) / 14;
      pts.push([Math.cos(a) * R, c + Math.sin(a) * R]);
    }
    pts.push([w * 0.5, c - R * 0.98], [w * 0.42, 0], [w * 0.62, -L * 0.2]);
    q(...pts);
    const h = new T.Path();
    h.absarc(0, c, R * 0.56, 0, TAU, true);
    s.holes.push(h);
  } else
    q(
      [-w * 0.6, -L * 0.28],
      [-w * 0.22, 0],
      [-w * 0.12, L],
      [w * 0.12, L],
      [w * 0.22, 0],
      [w * 0.6, -L * 0.28],
    );
  const g = new T.ExtrudeGeometry(s, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelOffset: -0.01,
    bevelSegments: 2,
    curveSegments: 20,
  });
  return T.toCreasedNormals(g, 0.7);
}

/* turned wood, painted by hand and chipped by years */
export const wood = () =>
  painted({
    coat: 0.75,
    head: 'float cn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);\n#define CQ(o) fract(sin(dot(i+o,vec3(12.9898,78.233,37.719)))*43758.5453)\nreturn mix(mix(mix(CQ(vec3(0)),CQ(vec3(1,0,0)),f.x),mix(CQ(vec3(0,1,0)),CQ(vec3(1,1,0)),f.x),f.y),mix(mix(CQ(vec3(0,0,1)),CQ(vec3(1,0,1)),f.x),mix(CQ(vec3(0,1,1)),CQ(vec3(1)),f.x),f.y),f.z);}',
    frag: 'float w1=cn(vO*9.),w2=cn(vO*34.+7.);diffuseColor.rgb*=.88+.2*w1;float chip=smoothstep(.735,.76,w1*.62+w2*.42)*step(vM.y,.01);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.2,.09)*(.7+.5*w2),chip);pr=mix(pr,.8,chip);',
    key: 'wood',
  });
const SK = '#8a5330',
  HAIR = '#17120f';
const face = (o = {}) => {
  const y = 0,
    eye = (s) => paint(at(ball(0.026, 10, 8), s * 0.095, 0.02 + y, 0.243), '#0f0d0c', 0.2),
    P = [
      paint(ball(0.26, 32, 24), o.skin || SK, 0.42),
      eye(1),
      eye(-1),
      paint(at(ball(0.04, 12, 10), 0, -0.035, 0.26), o.skin || SK, 0.4),
      ...[1, -1].map((s) =>
        paint(at(ball(0.05, 14, 10), s * 0.14, -0.075, 0.198, 0, s * 0.6, 0, [1, 0.8, 0.35]), '#b5492f', 0.5),
      ),
      ...[1, -1].map((s) =>
        paint(
          at(new T.CapsuleGeometry(0.0095, 0.06, 3, 8), s * 0.1, 0.083, 0.236, 0, 0, Math.PI / 2 + s * 0.22),
          HAIR,
          0.5,
        ),
      ),
    ];
  const m = [];
  for (let i = 0; i <= 8; i++) {
    const a = mix(-1, 1, i / 8);
    m.push(V(a * 0.062, -0.115 - 0.028 * (1 - a * a), 0.226));
  }
  P.push(paint(pipe(m, 0.0095, 6, 12), '#5a1512', 0.5));
  if (o.hair !== false)
    P.push(
      paint(
        at(new T.SphereGeometry(0.272, 30, 16, 0, TAU, 0, 1.25), 0, 0.012, -0.018, -0.42),
        o.hair || HAIR,
        0.5,
      ),
    );
  if (o.specs)
    for (const s of [1, -1])
      P.push(paint(at(ring(0.062, 0.008, 22, 6), s * 0.098, 0.018, 0.265), '#c79a45', 0.3, 1));
  return P;
};
export const HATS = {
  cap: (c) => [
    paint(at(new T.SphereGeometry(0.285, 30, 12, 0, TAU, 0, 1.35), 0, 0.06, -0.02, -0.12), c, 0.55),
    paint(at(can(0.17, 0.17, 0.025, 24), 0, 0.14, 0.22, 0.2, 0, 0, [1, 1, 0.8]), c, 0.55),
  ],
  top: (c) => [
    paint(at(can(0.36, 0.36, 0.03, 32), 0, 0.19, 0), c, 0.4),
    paint(at(can(0.235, 0.215, 0.34, 28), 0, 0.37, 0), c, 0.4),
    paint(at(can(0.226, 0.222, 0.07, 28), 0, 0.235, 0), '#a3231a', 0.5),
  ],
  pointy: (c) => [
    paint(
      at(
        lathe(
          [
            [0.275, 0],
            [0.29, 0.03],
            [0.25, 0.1],
            [0.12, 0.36],
            [0.03, 0.56],
            [0, 0.58],
          ],
          26,
        ),
        0,
        0.12,
        -0.02,
        -0.16,
      ),
      c,
      0.5,
    ),
    paint(at(ball(0.055, 14, 10), 0, 0.69, -0.13), '#e8b93e', 0.35, 0.6),
  ],
};
/* a peg doll: lathe-turned coat, ball head that turns, two arms that swing from the shoulder */
export function doll(
  mat,
  {
    coat = '#a3231a',
    trim = '#e8b93e',
    hat = null,
    arms = 1,
    base = true,
    bust = false,
    belly = 1,
    extra = [],
    armLen = 0.4,
    ...f
  } = {},
) {
  const g = new T.Group(),
    b = belly,
    prof = bust
      ? [
          [0, 0.66],
          [0.236, 0.661],
          [0.215, 0.78],
          [0.13, 0.87],
          [0.085, 0.9],
          [0, 0.9],
        ]
      : [
          [0, 0],
          [0.3 * b, 0],
          [0.315 * b, 0.04],
          [0.31 * b, 0.12],
          [0.255 * b, 0.3],
          [0.225 * b, 0.5],
          [0.235, 0.66],
          [0.215, 0.78],
          [0.13, 0.87],
          [0.085, 0.9],
          [0, 0.9],
        ],
    P = [
      paint(turn(prof, 36), coat, 0.42),
      ...(bust
        ? []
        : [
            paint(at(ring(0.312 * b, 0.02, 40, 8), 0, 0.08, 0, Math.PI / 2), trim, 0.35, 0.3),
            paint(at(ring(0.226 * b, 0.017, 40, 8), 0, 0.49, 0, Math.PI / 2), trim, 0.35, 0.3),
            ...[0.6, 0.7].map((y) => paint(at(ball(0.021, 10, 8), 0, y, 0.232), trim, 0.3, 0.7)),
          ]),
      ...extra,
    ];
  if (base) P.push(paint(at(can(0.36 * b, 0.38 * b, 0.07, 36), 0, -0.03, 0), '#3b2416', 0.5));
  g.add(mesh(join(P), mat));
  const head = new T.Group();
  head.position.y = 1.08;
  head.add(mesh(join([...face(f), ...(hat ? HATS[hat[0]](hat[1]) : [])]), mat));
  g.add(head);
  const arm = (s) => {
    const a = new T.Group();
    a.position.set(s * 0.225, 0.74, 0.02);
    a.add(
      mesh(
        join([
          paint(at(new T.CapsuleGeometry(0.062, armLen - 0.1, 6, 12), 0, -armLen / 2, 0), coat, 0.42),
          paint(at(ring(0.064, 0.014, 18, 6), 0, -armLen + 0.03, 0, Math.PI / 2), trim, 0.35, 0.3),
          paint(at(ball(0.07, 14, 12), 0, -armLen - 0.04, 0), f.skin || SK, 0.42),
        ]),
        mat,
      ),
    );
    g.add(a);
    return a;
  };
  return { g, head, L: arms ? arm(-1) : null, R: arms ? arm(1) : null };
}
/* Fizz the penguin, in turned wood */
export function penguin(mat) {
  const B = '#1f4fa8',
    g = new T.Group();
  g.add(
    mesh(
      join([
        paint(
          turn(
            [
              [0, 0],
              [0.3, 0],
              [0.38, 0.1],
              [0.42, 0.34],
              [0.37, 0.62],
              [0.3, 0.8],
              [0.27, 0.95],
              [0.2, 1.12],
              [0.08, 1.2],
              [0, 1.21],
            ],
            40,
          ),
          B,
          0.4,
        ),
        paint(at(ball(0.34, 28, 22), 0, 0.42, 0.125, 0, 0, 0, [1, 1.2, 0.92]), '#fbf8ef', 0.45),
        paint(at(ball(0.19, 24, 18), 0.075, 0.95, 0.135, 0, 0, 0, [0.8, 0.9, 0.75]), '#fbf8ef', 0.45),
        paint(at(ball(0.19, 24, 18), -0.075, 0.95, 0.135, 0, 0, 0, [0.8, 0.9, 0.75]), '#fbf8ef', 0.45),
        ...[1, -1].map((s) => paint(at(ball(0.03, 12, 10), s * 0.085, 0.99, 0.268), '#0d1830', 0.15)),
        ...[1, -1].map((s) => paint(at(ball(0.009, 8, 6), s * 0.092, 1.002, 0.293), '#ffffff', 0.2)),
        paint(
          at(new T.ConeGeometry(0.055, 0.15, 16), 0, 0.925, 0.33, Math.PI / 2, 0, 0, [1, 1, 0.7]),
          '#f5a623',
          0.35,
        ),
        ...[1, -1].map((s) =>
          paint(at(ball(0.13, 18, 10), s * 0.15, 0.02, 0.16, 0, 0, 0, [1, 0.35, 1.3]), '#f5a623', 0.4),
        ),
      ]),
      mat,
    ),
  );
  const w = (s) => {
    const a = new T.Group();
    a.position.set(s * 0.33, 0.78, 0);
    a.add(mesh(paint(at(ball(0.2, 20, 14), 0, -0.2, 0, 0, 0, 0, [0.28, 1.15, 0.7]), B, 0.4), mat));
    g.add(a);
    return a;
  };
  return { g, L: w(-1), R: w(1) };
}
/* a dove on a wire */
export function dove(mat, c = '#fbf7ec') {
  const g = new T.Group();
  g.add(
    mesh(
      join([
        paint(at(ball(0.16, 24, 16), 0, 0, 0, 0, 0, 0.15, [1.45, 0.92, 0.85]), c, 0.45),
        paint(at(ball(0.098, 18, 14), 0.2, 0.13, 0), c, 0.45),
        paint(at(new T.ConeGeometry(0.032, 0.1, 12), 0.315, 0.125, 0, 0, 0, -Math.PI / 2), '#e8963e', 0.4),
        ...[1, -1].map((s) => paint(at(ball(0.014, 8, 8), 0.245, 0.155, s * 0.078), '#111', 0.2)),
        paint(at(can(0.02, 0.1, 0.26, 14), -0.29, 0.0, 0, 0, 0, 1.35, [1, 1, 0.4]), c, 0.5),
      ]),
      mat,
    ),
  );
  const w = (s) => {
    const a = new T.Group();
    a.position.set(-0.01, 0.07, s * 0.1);
    a.add(
      mesh(
        paint(
          at(ball(0.15, 18, 12), -0.03, 0.0, s * 0.15, 0, s * 0.25, 0, [0.82, 0.13, 1.35]),
          '#d9e2ee',
          0.5,
        ),
        mat,
      ),
    );
    g.add(a);
    return a;
  };
  return { g, L: w(-1), R: w(1) };
}
/* an envelope, a bell */
export const letter = () =>
  join([
    paint(new T.BoxGeometry(0.24, 0.15, 0.012), '#fdf9ee', 0.7),
    paint(at(new T.BoxGeometry(0.13, 0.01, 0.016), -0.055, 0.038, 0, 0, 0, -0.55), '#c9bfa6', 0.7),
    paint(at(new T.BoxGeometry(0.13, 0.01, 0.016), 0.055, 0.038, 0, 0, 0, 0.55), '#c9bfa6', 0.7),
    paint(at(ball(0.022, 10, 8), 0, 0, 0.006, 0, 0, 0, [1, 1, 0.5]), '#a3231a', 0.3),
  ]);
export const bellShape = (r = 0.6) =>
  at(
    lathe(
      [
        [0, 1.02],
        [0.2, 1.0],
        [0.36, 0.93],
        [0.46, 0.78],
        [0.52, 0.5],
        [0.62, 0.25],
        [0.82, 0.06],
        [0.98, 0],
        [1, -0.03],
        [0.93, -0.03],
        [0.78, 0.05],
        [0.56, 0.24],
        [0.46, 0.5],
        [0.4, 0.76],
        [0.3, 0.87],
        [0, 0.93],
      ],
      56,
    ),
    0,
    0,
    0,
    0,
    0,
    0,
    r,
  );
export const rounded = (x, y, w, h, r) => {
  const s = new T.Shape(),
    a = x - w / 2,
    b = x + w / 2,
    c = y - h / 2,
    d = y + h / 2;
  s.moveTo(a + r, c);
  s.lineTo(b - r, c);
  s.absarc(b - r, c + r, r, -Math.PI / 2, 0);
  s.lineTo(b, d - r);
  s.absarc(b - r, d - r, r, 0, Math.PI / 2);
  s.lineTo(a + r, d);
  s.absarc(a + r, d - r, r, Math.PI / 2, Math.PI);
  s.lineTo(a, c + r);
  s.absarc(a + r, c + r, r, Math.PI, Math.PI * 1.5);
  return s;
};
export const bezel = (x, y, w, h, r, z, t) => {
  const p = rounded(x, y, w, h, r).getPoints(8);
  const n = p.length - (p[0].distanceTo(p.at(-1)) < 1e-4 ? 1 : 0),
    P = [],
    N = [],
    I = [],
    S = 10;
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n],
      b = p[i],
      c = p[(i + 1) % n],
      d1 = b.clone().sub(a).normalize(),
      d2 = c.clone().sub(b).normalize(),
      d = d1.add(d2).normalize(),
      nx = d.y,
      ny = -d.x;
    for (let j = 0; j < S; j++) {
      const q = (j / S) * TAU,
        k = Math.cos(q),
        l = Math.sin(q);
      P.push(b.x + nx * k * t, b.y + ny * k * t, z + l * t);
      N.push(nx * k, ny * k, l);
    }
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < S; j++) {
      const a = i * S + j,
        b = ((i + 1) % n) * S + j,
        c = i * S + ((j + 1) % S),
        e = ((i + 1) % n) * S + ((j + 1) % S);
      I.push(a, b, c, c, b, e);
    }
  return geo(P, N, I);
};
// a barley-sugar column
export function barley(r, h, turns = 6) {
  const n = 120,
    s = 28,
    P = [],
    N = [],
    I = [];
  for (let i = 0; i <= n; i++) {
    const y = i / n,
      k = Math.min(1, Math.min(y, 1 - y) * 14),
      a = y * turns * TAU;
    for (let j = 0; j <= s; j++) {
      const q = (j / s) * TAU,
        R = r * (0.8 + 0.2 * k * Math.cos(2 * (q - a / 2)));
      P.push(Math.cos(q) * R, y * h, Math.sin(q) * R);
    }
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < s; j++) {
      const a = i * (s + 1) + j,
        b = a + s + 1;
      I.push(a, b, a + 1, a + 1, b, b + 1);
    }
  return geo(P, null, I);
}

// The name in a bold slab letter, drawn here point by point: only the seven shapes it needs. Each is a brass body with a pillow of white enamel let into its face.
const SLAB = {
  P: {
    w: 0.9,
    o: [
      [0, 1],
      [0.5, 1],
      ['c', 0.74, 1, 0.88, 0.9, 0.88, 0.715],
      ['c', 0.88, 0.53, 0.74, 0.43, 0.5, 0.43],
      [0.385, 0.43],
      [0.385, 0.11],
      [0.51, 0.11],
      [0.51, 0],
      [0, 0],
      [0, 0.11],
      [0.12, 0.11],
      [0.12, 0.89],
      [0, 0.89],
    ],
    i: [
      [0.385, 0.89],
      [0.385, 0.54],
      [0.46, 0.54],
      ['c', 0.56, 0.54, 0.605, 0.6, 0.605, 0.715],
      ['c', 0.605, 0.83, 0.56, 0.89, 0.46, 0.89],
    ],
  },
  R: {
    w: 1,
    o: [
      [0, 1],
      [0.52, 1],
      ['c', 0.75, 1, 0.88, 0.91, 0.88, 0.74],
      ['c', 0.88, 0.61, 0.81, 0.53, 0.69, 0.495],
      ['c', 0.81, 0.465, 0.85, 0.39, 0.85, 0.27],
      [0.85, 0.17],
      ['c', 0.85, 0.13, 0.87, 0.11, 0.9, 0.11],
      [1, 0.11],
      [1, 0],
      [0.76, 0],
      ['c', 0.64, 0, 0.585, 0.06, 0.585, 0.17],
      [0.585, 0.28],
      ['c', 0.585, 0.38, 0.54, 0.43, 0.45, 0.43],
      [0.385, 0.43],
      [0.385, 0.11],
      [0.5, 0.11],
      [0.5, 0],
      [0, 0],
      [0, 0.11],
      [0.12, 0.11],
      [0.12, 0.89],
      [0, 0.89],
    ],
    i: [
      [0.385, 0.89],
      [0.385, 0.54],
      [0.47, 0.54],
      ['c', 0.57, 0.54, 0.61, 0.6, 0.61, 0.715],
      ['c', 0.61, 0.83, 0.57, 0.89, 0.47, 0.89],
    ],
  },
  A: {
    w: 1.08,
    o: [
      [0.41, 1],
      [0.67, 1],
      [0.98, 0.11],
      [1.08, 0.11],
      [1.08, 0],
      [0.56, 0],
      [0.56, 0.11],
      [0.655, 0.11],
      [0.61, 0.24],
      [0.302, 0.24],
      [0.255, 0.11],
      [0.36, 0.11],
      [0.36, 0],
      [0, 0],
      [0, 0.11],
      [0.095, 0.11],
    ],
    i: [
      [0.345, 0.36],
      [0.455, 0.665],
      [0.568, 0.36],
    ],
  },
  N: {
    w: 1.1,
    o: [
      [0, 1],
      [0.37, 1],
      [0.82, 0.36],
      [0.82, 0.89],
      [0.69, 0.89],
      [0.69, 1],
      [1.1, 1],
      [1.1, 0.89],
      [0.97, 0.89],
      [0.97, 0],
      [0.75, 0],
      [0.28, 0.67],
      [0.28, 0.11],
      [0.41, 0.11],
      [0.41, 0],
      [0, 0],
      [0, 0.11],
      [0.13, 0.11],
      [0.13, 0.89],
      [0, 0.89],
    ],
  },
  V: {
    w: 1.06,
    o: [
      [0, 1],
      [0.5, 1],
      [0.5, 0.89],
      [0.405, 0.89],
      [0.585, 0.36],
      [0.77, 0.89],
      [0.67, 0.89],
      [0.67, 1],
      [1.06, 1],
      [1.06, 0.89],
      [0.96, 0.89],
      [0.645, 0],
      [0.4, 0],
      [0.09, 0.89],
      [0, 0.89],
    ],
  },
  G: {
    w: 1.03,
    o: [
      [0.88, 1],
      [0.88, 0.63],
      [0.775, 0.63],
      ['c', 0.75, 0.8, 0.67, 0.905, 0.54, 0.905],
      ['c', 0.38, 0.905, 0.3, 0.76, 0.3, 0.5],
      ['c', 0.3, 0.24, 0.38, 0.095, 0.54, 0.095],
      ['c', 0.62, 0.095, 0.68, 0.115, 0.715, 0.16],
      [0.715, 0.36],
      [0.58, 0.36],
      [0.58, 0.47],
      [1.03, 0.47],
      [1.03, 0.36],
      [0.945, 0.36],
      [0.945, 0],
      [0.84, 0],
      [0.79, 0.07],
      ['c', 0.72, 0.01, 0.62, -0.02, 0.52, -0.02],
      ['c', 0.22, -0.02, 0.02, 0.19, 0.02, 0.5],
      ['c', 0.02, 0.81, 0.22, 1.02, 0.5, 1.02],
      ['c', 0.62, 1.02, 0.71, 0.985, 0.77, 0.925],
      [0.8, 1],
    ],
  },
};
const KERN = { AV: -0.13, RA: -0.02, AN: 0.015, PR: 0.03, RG: 0.02, GA: 0.0, NA: 0.015, AR: 0.015 };
export function slab(word, height, brass, enamel) {
  const out = [];
  let x = 0;
  const trace = (s, p) => {
    p.forEach((q, i) => (q[0] === 'c' ? s.bezierCurveTo(...q.slice(1)) : s[i ? 'lineTo' : 'moveTo'](...q)));
    s.closePath();
    return s;
  };
  [...word].forEach((c, i) => {
    const L = SLAB[c];
    if (i) x += 0.045 + (KERN[word[i - 1] + c] || 0);
    const s = trace(new T.Shape(), L.o);
    if (L.i) s.holes.push(trace(new T.Path(), L.i));
    const mk = (depth, size, thick, off, z) => {
      const g = new T.ExtrudeGeometry(s, {
        depth: depth / height,
        bevelEnabled: true,
        bevelSize: size,
        bevelThickness: thick,
        bevelOffset: off,
        bevelSegments: 5,
        curveSegments: 14,
      });
      g.translate(-L.w / 2, -0.5, 0);
      g.scale(height, height, height);
      g.translate(0, 0, z);
      return T.toCreasedNormals(g, 0.7);
    };
    const g = new T.Group();
    g.add(mesh(mk(0.2, 0.014, 0.012, 0, 0), brass), mesh(mk(0.03, 0.016, 0.018, -0.03, 0.19), enamel));
    out.push({ g, x: (x + L.w / 2) * height });
    x += L.w;
  });
  for (const l of out) l.x -= (x * height) / 2;
  out.width = x * height;
  return out;
}

// A plate of enamel as it comes out of the kiln and then hangs in a hall for years: domed, with a painted line around it, hairlines in the glaze and a few chips down to the black iron.
export const pillow = (w, h, d = 0.022) => {
  const g = new T.PlaneGeometry(w, h, 28, 28),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs((p.getX(i) / w) * 2),
      y = Math.abs((p.getY(i) / h) * 2),
      e = (Math.min(1 - x, ((1 - y) * h) / w) * w) / 2,
      k = Math.min(1, e / 0.11);
    p.setZ(i, d * (1 - (1 - k) ** 2.4));
  }
  g.computeVertexNormals();
  return g;
};
export function kiln(w, h, seed, { size = 512, line = '#1c4b6e', chips = 5 } = {}) {
  const r = rng(seed);
  return drawn(size, Math.round((size * h) / w), (c, W, H) => {
    const k = W / w;
    c.fillStyle = '#f8f1df';
    c.fillRect(0, 0, W, H);
    const v = c.createRadialGradient(W * 0.42, H * 0.34, W * 0.1, W * 0.5, H * 0.5, Math.hypot(W, H) * 0.56);
    v.addColorStop(0, '#fffdf4');
    v.addColorStop(0.6, '#fffdf400');
    v.addColorStop(1, '#8c714055');
    c.fillStyle = v;
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) {
      const x = r() * W,
        y = r() * H,
        s = k * (0.05 + r() * 0.3),
        g = c.createRadialGradient(x, y, 0, x, y, s);
      g.addColorStop(0, r() < 0.5 ? '#c9a86422' : '#ffffff33');
      g.addColorStop(1, '#ffffff00');
      c.fillStyle = g;
      c.fillRect(x - s, y - s, s * 2, s * 2);
    }
    c.lineWidth = Math.max(0.6, k * 0.0022);
    for (let i = 0; i < 34; i++) {
      let x = r() * W,
        y = r() * H,
        a = r() * 6.3;
      c.strokeStyle = `rgba(92,72,40,${0.1 + r() * 0.16})`;
      c.beginPath();
      c.moveTo(x, y);
      for (let j = 0; j < 14; j++) {
        a += (r() - 0.5) * 0.9;
        x += Math.cos(a) * k * 0.035;
        y += Math.sin(a) * k * 0.035;
        c.lineTo(x, y);
      }
      c.stroke();
    }
    c.strokeStyle = line;
    const m = k * 0.055,
      q = k * 0.13,
      box = (e, b) => {
        c.lineWidth = b;
        const i = m + e,
          z = q;
        c.beginPath();
        c.moveTo(i + z, i);
        c.lineTo(W - i - z, i);
        c.arcTo(W - i - z, i + z, W - i, i + z, z);
        c.lineTo(W - i, H - i - z);
        c.arcTo(W - i - z, H - i - z, W - i - z, H - i, z);
        c.lineTo(i + z, H - i);
        c.arcTo(i + z, H - i - z, i, H - i - z, z);
        c.lineTo(i, i + z);
        c.arcTo(i + z, i + z, i + z, i, z);
        c.closePath();
        c.stroke();
      };
    box(0, k * 0.017);
    box(k * 0.03, k * 0.005);
    const chip = (x, y, s) => {
      const pts = Array.from({ length: 11 }, (_, i) => {
          const a = (i / 11) * 6.283,
            d = s * (0.6 + r() * 0.55);
          return [x + Math.cos(a) * d * 1.25, y + Math.sin(a) * d];
        }),
        path = (z) => {
          c.beginPath();
          pts.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](x + (a - x) * z, y + (b - y) * z));
          c.closePath();
        };
      path(1.32);
      c.fillStyle = '#d9c9a4';
      c.fill();
      path(1.14);
      c.fillStyle = '#6d6f73';
      c.fill();
      path(1);
      c.fillStyle = '#17191c';
      c.fill();
      path(0.62);
      c.fillStyle = '#3a2417';
      c.fill();
    };
    for (let i = 0; i < chips; i++) {
      const e = (r() * 4) | 0,
        s = k * (0.008 + r() * 0.021),
        t = r();
      chip(e < 2 ? (e ? W - s : s) : t * W, e < 2 ? t * H : e > 2 ? H - s : s, s);
    }
  });
}
