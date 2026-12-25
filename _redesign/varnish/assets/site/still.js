// The table. Everything on it is a real shape in soft window light; the painter only ever sees it once.
import * as T from './kit/three.min.js';
import {
  V,
  at,
  box,
  ball,
  turn,
  join,
  mesh,
  Many,
  pipe,
  paint,
  painted,
  sheet,
  blob,
  drawn,
  can,
} from './kit/geo.js';
import { clamp, mix, noise, fbm, rng, smooth, smin, smax, egg, bone, TAU } from './kit/shape.js';
import { write, ink } from './kit/strokes.js';
import { bomb } from './kit/studio.js';
import { slab } from './roman.js';
import { tiles } from './words.js';

// a camera that looks straight ahead through a window [x0, y0, x1, y1] in the plane z = 0, so the ledge stays square to the picture
export function through(win, eye, far = 60) {
  const c = new T.PerspectiveCamera();
  c.position.set(...eye);
  c.near = 2;
  c.far = far;
  c.win = win;
  c.userData.far = far;
  c.updateProjectionMatrix = function () {
    const [x0, y0, x1, y1] = this.win || [-1, -1, 1, 1],
      n = this.near / this.position.z,
      v = this.view,
      w = x1 - x0,
      h = y1 - y0,
      jx = v?.enabled ? (v.offsetX / v.fullWidth) * w : 0,
      jy = v?.enabled ? (-v.offsetY / v.fullHeight) * h : 0;
    this.projectionMatrix.makePerspective(
      (x0 + jx - this.position.x) * n,
      (x1 + jx - this.position.x) * n,
      (y1 + jy - this.position.y) * n,
      (y0 + jy - this.position.y) * n,
      this.near,
      this.far,
    );
    this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
  };
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
  return c;
}
const colours = (g, f) => {
  const p = g.attributes.position,
    n = g.attributes.normal,
    C = new Float32Array(p.count * 3),
    M = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const c = f(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i));
    C.set(c.slice(0, 3), i * 3);
    M[i * 3] = c[3] ?? 0.7;
    M[i * 3 + 1] = c[4] ?? 0;
    M[i * 3 + 2] = c[5] ?? 0;
  }
  g.setAttribute('color', new T.BufferAttribute(C, 3));
  g.setAttribute('aM', new T.BufferAttribute(M, 3));
  return g;
};
const lin = (h) => {
    const c = new T.Color(h);
    return [c.r, c.g, c.b];
  },
  lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

export function pear(bite = true) {
  // the core shows where somebody has had half of it
  const skin = lin('#b9a52c'),
    blush = lin('#a8432a'),
    flesh = lin('#f3e6b8'),
    body = (x, y, z) =>
      smin(egg(x, y, z, 0, 0.62, 0, 0.62, 0.6, 0.6), egg(x, y, z, 0.05, 1.32, 0, 0.33, 0.48, 0.33), 0.42) +
      0.012 * noise(x * 5, y * 5, z * 5),
    cut = (x, y, z) =>
      Math.min(
        ...[
          [0.78, 0.95, 0.42, 0.4],
          [0.8, 0.52, 0.46, 0.42],
          [0.62, 1.36, 0.4, 0.34],
          [0.48, 0.78, 0.74, 0.34],
        ].map(([a, b, c, r]) => Math.hypot(x - a, y - b, z - c) - r),
      );
  const g = blob(
    (x, y, z) => (bite ? Math.max(body(x, y, z), -cut(x, y, z)) : body(x, y, z)),
    [-0.8, -0.1, -0.8],
    [0.8, 2, 0.8],
    0.045,
  );
  colours(g, (x, y, z) => {
    const d = body(x, y, z),
      in_ = smooth(-0.012, -0.05, d);
    const s = lerp(
        skin,
        blush,
        smooth(-0.1, 0.7, -x * 0.7 + z * 0.3 + noise(x * 3, y * 3, z * 3) * 0.5) * 0.85,
      ),
      sp = noise(x * 26, y * 26, z * 26) > 0.55 ? 0.72 : 1;
    return [
      ...lerp(
        s.map((v) => v * sp),
        lerp(flesh, lin('#c98f45'), smooth(0.12, -0.02, d + 0.05 + noise(x * 9, y * 9, z * 9) * 0.03) * 0.22),
        in_,
      ),
      mix(0.42, 0.55, in_),
    ];
  });
  const parts = [
    g,
    paint(
      pipe(
        [
          [0.05, 1.72, 0],
          [0.08, 1.95, 0.02],
          [0.17, 2.2, -0.02],
        ],
        0.035,
        6,
        8,
      ),
      '#3b2412',
      0.8,
    ),
  ];
  if (bite)
    for (const [a, b] of [
      [0.44, 0.72],
      [0.5, 0.6],
    ])
      parts.push(paint(at(ball(1, 8, 6), a * 0.72, b, 0.3, 0, 0, 0.3, [0.035, 0.07, 0.03]), '#2a140a', 0.3));
  return join(parts);
}
export function penguin(look = 0, eyes = 1) {
  const blue = lin('#1c57b8'),
    dark = lin('#0d2a66'),
    white = lin('#f4ead4'),
    q = (x, y, z) => {
      let d = egg(x, y, z, 0, 1.05, 0, 0.68, 1.0, 0.6);
      d = smin(d, egg(x, y, z, 0, 2.08, 0.06, 0.5, 0.47, 0.48), 0.34);
      for (const s of [-1, 1]) {
        const u = s * x;
        d = smin(
          d,
          egg(u * 0.94 - (y - 1.2) * 0.3, (y - 1.2) * 0.95 + u * 0.3, z, 0.7, -0.06, -0.02, 0.12, 0.66, 0.27),
          0.1,
        );
      }
      return smin(d, egg(x, y, z, 0, 0.28, -0.62, 0.22, 0.12, 0.34), 0.16);
    };
  const g = blob(q, [-1.3, -0.1, -1.15], [1.3, 2.75, 0.8], 0.05);
  colours(g, (x, y, z, nx, ny, nz) => {
    const belly = smooth(1.06, 0.92, Math.hypot(x / 0.5, (y - 0.98) / 0.88)) * smooth(-0.02, 0.16, z),
      hx = x,
      face =
        Math.max(
          ...[-1, 1].map((s) => smooth(1.1, 0.9, Math.hypot((hx - s * 0.2) / 0.245, (y - 2.02) / 0.3))),
        ) * smooth(0.1, 0.25, z),
      chin = smooth(1.1, 0.9, Math.hypot(x / 0.3, (y - 1.82) / 0.22)) * smooth(0.1, 0.3, z),
      w = Math.max(belly, face, chin),
      fl = Math.abs(x) > 0.6 && y < 1.75;
    const b = lerp(
      blue,
      dark,
      smooth(0.2, 0.9, -nz * 0.5 + (fl ? 0.5 : 0) + noise(x * 6, y * 6, z * 6) * 0.3),
    );
    return [
      ...lerp(b, lerp(white, lin('#e7b45a'), smooth(1.62, 1.78, y) * smooth(1.98, 1.8, y) * 0.55), w),
      0.62,
    ];
  });
  const P = [
    g,
    paint(
      at(
        blob(
          (x, y, z) => egg(x, y + Math.max(0, z) * 0.22, z, 0, 0, 0, 0.135, 0.085, 0.26),
          [-0.2, -0.2, -0.3],
          [0.2, 0.15, 0.32],
          0.03,
        ),
        0,
        1.99,
        0.6,
      ),
      '#ee8a14',
      0.35,
    ),
  ];
  for (const s of [-1, 1]) {
    P.push(
      paint(
        at(
          ball(1, 16, 12),
          s * 0.19,
          2.13,
          0.475,
          0,
          s * 0.3,
          0,
          eyes ? [0.066, 0.078, 0.045] : [0.075, 0.014, 0.05],
        ),
        '#07070a',
        0.08,
      ),
    );
    if (eyes)
      P.push(
        paint(at(ball(0.018, 8, 6), s * 0.19 - 0.02 + look * 0.01, 2.165, 0.522), '#ffffff', 0.2, 0, 0.8),
      );
    for (const k of [-1, 0, 1])
      P.push(
        paint(
          at(
            ball(1, 10, 8),
            s * 0.28 + k * 0.11,
            0.06,
            0.5 + (k ? -0.02 : 0.05),
            0,
            k * 0.35,
            0,
            [0.075, 0.06, 0.26],
          ),
          '#ee8a14',
          0.5,
        ),
      );
  }
  return at(join(P), 0, 0, 0, 0, look);
}
function skull() {
  // what was there first
  const f = (x, y, z) => {
    let d = egg(x, y, z, 0, 1.25, -0.12, 0.82, 0.8, 0.98);
    d = smin(d, egg(x, y, z, 0, 0.72, 0.52, 0.5, 0.42, 0.4), 0.3);
    d = smin(d, bone(x, y, z, -0.42, 0.16, 0.4, 0.42, 0.16, 0.4, 0.17, 0.17), 0.16);
    d = smin(d, egg(x, y, z, 0, 0.14, 0.66, 0.32, 0.16, 0.16), 0.1);
    for (const s of [-1, 1]) {
      d = smin(d, bone(x, y, z, s * 0.6, 0.86, 0.44, s * 0.66, 0.8, -0.1, 0.11, 0.08), 0.1);
      d = smax(d, -egg(x, y, z, s * 0.31, 0.98, 0.82, 0.215, 0.2, 0.34), 0.07);
    }
    d = smax(d, -egg(x, y, z, 0, 0.68, 0.92, 0.1, 0.17, 0.2), 0.05);
    return smax(d, -egg(x, y, z, 0, 0.32, 0.95, 0.4, 0.035, 0.22), 0.03) + 0.01 * noise(x * 4, y * 4, z * 4);
  };
  return colours(blob(f, [-1.1, -0.1, -1.25], [1.1, 2.2, 1.2], 0.055), (x, y, z) => [0.72, 0.6, 0.38, 0.6]);
}
const pages = () => {
  const L = [];
  for (const s of [-1, 1])
    L.push(
      paint(
        sheet(18, 2, (u, v) => {
          const x = u * 2.5;
          return [
            s * x,
            0.12 + 0.42 * Math.sin(Math.min(1, u * 1.5) * Math.PI * 0.62) * (1 - u * 0.55),
            (v - 0.5) * 3.4,
          ];
        }),
        '#d9c79b',
        0.9,
      ),
      paint(at(box(2.6, 0.12, 3.6, 0.04), s * 1.3, 0.06, 0), '#4a2413', 0.7),
    );
  return join(L);
};

const block = (letter, gold) => {
  const g = new T.Group(),
    m = mesh(paint(at(box(1, 1, 1, 0.11, 3), 0, 0.5, 0), gold ? '#e2a21f' : '#f1e6cb', 0.5), WOOD());
  g.add(m);
  const t = drawn(256, 256, (x, W) => {
      x.clearRect(0, 0, W, W);
      x.strokeStyle = '#14265c';
      const w = write(letter, { gap: 0 });
      ink(x, w, W / 2, W / 2, W * 0.56, W * 0.56, W * 0.145);
    }),
    mat = new T.MeshStandardMaterial({
      map: t,
      transparent: true,
      roughness: 0.6,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
  const f = new T.Mesh(new T.PlaneGeometry(0.84, 0.84), mat),
    s = f.clone(),
    u = f.clone();
  f.position.set(0, 0.5, 0.503);
  s.position.set(-0.503, 0.5, 0);
  s.rotation.y = -Math.PI / 2;
  u.position.set(0, 1.003, 0);
  u.rotation.x = -Math.PI / 2;
  g.add(f, s, u);
  return g;
};
let wood = null;
const WOOD = () =>
  (wood ||= painted({
    vary: 0,
    frag: 'float gn=sin(vO.y*26.+sin(vO.x*7.)*2.+sin(vO.z*5.)*2.);diffuseColor.rgb*=1.+.05*gn;',
    key: 'wd',
  }));

/* tall: the arrangement for a narrow screen. first: the idea underneath, in charcoal */
export function* still(w, { tall = false, first = false, words = null, win: strip = null } = {}) {
  const S = new T.Scene(),
    r = rng(12),
    hit = {},
    plain = painted({ side: T.DoubleSide, frag: 'diffuseColor.rgb*=1.;', key: 'pl' }),
    shiny = painted({ coat: 1, key: 'sh' }),
    put = (o, x, y, z, ry = 0, s = 1) => {
      o.position.set(x, y, z);
      o.rotation.y = ry;
      o.scale.setScalar(s);
      S.add(o);
      return o;
    };
  const win = strip || (tall ? [-4.9, -4.55, 4.9, 10.15] : [-8, -2.75, 8, 7.25]),
    eye = tall ? [0, 17, 27] : [0, 12.5, 25],
    cam = through(win, eye, 62),
    deep = tall ? 13 : 9.5;
  /* the ledge, with the name cut in it */
  const lines =
      words ||
      (tall
        ? [
            { s: 'PRANAV', size: 1.8, y: -1.32, gap: 0.085 },
            { s: 'GARG', size: 1.8, y: -3.42, gap: 0.12 },
          ]
        : [{ s: 'PRANAV GARG', size: 1.66, y: -1.4, gap: 0.045 }]),
    front = slab({
      w: tall ? 11.2 : 17.4,
      h: 2.75 + (tall ? 1.8 : 0) + 0.5,
      lines,
      cell: w.phone ? 0.024 : 0.017,
    });
  front.g.setAttribute('color', new T.BufferAttribute(front.C, 3));
  front.g.setAttribute(
    'aM',
    new T.BufferAttribute(
      new Float32Array(front.C.length).map((_, i) => (i % 3 ? 0 : 0.88)),
      3,
    ),
  );
  S.add(mesh(front.g, plain));
  const top = sheet(120, 60, (u, v) => {
    const x = (u - 0.5) * (tall ? 18 : 24),
      z = -(1 - v) * deep;
    return [
      x,
      noise(x * 1.3, z * 1.3, 2) * 0.02 -
        0.05 * smooth(0.35, 0, -z) * Math.max(0, noise(x * 1.7 + 9, 0, 1) + 0.3),
      z,
    ];
  });
  S.add(
    mesh(
      colours(top, (x, y, z) => {
        const n = 1 + fbm(x * 1.4, z * 1.4, 7) * 0.5;
        return [0.5 * n, 0.43 * n, 0.33 * n, 0.8];
      }),
      plain,
    ),
  );
  yield;
  /* the dark behind it, warmer where the window reaches */
  const wall = sheet(60, 40, (u, v) => [(u - 0.5) * 60, v * 34 - 6, -24]);
  const gx = tall ? 3 : 4,
    gy = tall ? 8 : 5;
  S.add(
    mesh(
      colours(wall, (x, y) => {
        const g = Math.exp(-(((x - gx) / 9) ** 2 + ((y - gy) / 6) ** 2)),
          n = 1 + fbm(x * 0.3, y * 0.3, 3) * 0.6;
        return lerp([0.012, 0.01, 0.007], [0.21, 0.155, 0.078], g)
          .map((v) => v * n)
          .concat(0.95);
      }),
      plain,
      { cast: false },
    ),
  );

  yield;
  if (!first) {
    /* towers of machines standing in the dark like the piers of a church, their lamps for candles */
    const steel = [],
      dots = [],
      X0 = tall ? -5.2 : -8.6;
    for (let k = 0; k < 6; k++)
      for (const s of [0, 1]) {
        const z = -11.5 - k * 2.4,
          x = X0 + (s ? 7.4 - k * 0.18 : 0.4 + k * 0.3),
          H = 15;
        steel.push(paint(at(box(1.9, H, 1.7, 0.03), x, H / 2 - 2, z), '#1a1c1e', 0.45, 0.6));
        for (let j = 0; j < 26; j++) {
          steel.push(
            paint(
              at(box(1.62, 0.3, 0.06), x, -1.4 + j * 0.5, z + 0.88),
              j % 4 ? '#0b0c0d' : '#26292b',
              0.35,
              0.7,
            ),
          );
          const n = 2 + ((r() * 5) | 0);
          for (let i = 0; i < n; i++) dots.push([x - 0.7 + i * 0.13, -1.4 + j * 0.5, z + 0.93, r()]);
        }
      }
    S.add(mesh(join(steel), plain));
    const D = new Many(ball(0.045, 8, 6), new T.MeshBasicMaterial({ color: '#fff' }), dots.length, {
      shadow: false,
      receive: false,
      colours: true,
    });
    dots.forEach(([x, y, z, k], i) => {
      D.put(x, y, z, 0, 0, 0, k > 0.9 ? 1.7 : 1);
      const c = k < 0.55 ? [1.0, 0.62, 0.18] : k < 0.9 ? [0.25, 1.0, 0.5] : [0.4, 0.75, 1];
      D.mesh.instanceColor.setXYZ(i, ...c.map((v) => v * (0.5 + 2.2 * k * k)));
    });
    S.add(D.done().mesh);
    const ribs = [];
    for (let k = 0; k < 6; k++) {
      const z = -11.5 - k * 2.4,
        a = X0 + 0.4 + k * 0.3,
        b = X0 + 7.4 - k * 0.18,
        m = (a + b) / 2;
      ribs.push(
        pipe(
          [
            [a, 6.4, z],
            [a + 0.25, 8.4, z],
            [m - 0.9, 10.6, z],
            [m, 11.6, z],
          ],
          0.22,
          7,
          16,
        ),
        pipe(
          [
            [b, 6.4, z],
            [b - 0.25, 8.4, z],
            [m + 0.9, 10.6, z],
            [m, 11.6, z],
          ],
          0.22,
          7,
          16,
        ),
      );
    }
    S.add(mesh(paint(join(ribs), '#2b2a26', 0.7), plain));
  }
  yield;
  /* a curtain, because there is always a curtain */
  {
    const cx = tall ? 4.6 : 8.3,
      W = tall ? 5.6 : 6.6,
      y1 = tall ? 13 : 9.6,
      y0 = tall ? 4.2 : 1.2,
      g = sheet(150, 90, (u, v) => {
        const y = mix(y1, y0 - 4, v),
          k = (y - y0) / (y1 - y0),
          tie = Math.exp(-(((y - y0) / 1.25) ** 2)),
          wide = W * mix(0.4 + 0.6 * smooth(-0.1, 1, k), 0.3, tie * 0.8),
          sag = Math.sin(clamp(k) * Math.PI) * 0.9 * (1 - u),
          x = cx - wide * (1 - u) + 1.2,
          f = Math.sin(u * 30 + Math.sin(v * 5) * 1.1 + noise(u * 5, v * 3, 2) * 2.2);
        return [
          x - sag * 0.5,
          y - (1 - u) * 1.2 * smooth(0.2, 1, k),
          -5.8 + f * 0.3 * (1 - tie * 0.5) + noise(u * 9, v * 4, 5) * 0.22 - tie * 0.2,
        ];
      });
    S.add(
      mesh(
        colours(g, (x, y, z) => {
          const n = noise(x * 2, y * 2, z * 2) * 0.16;
          return [0.52 + n, 0.022, 0.028, 0.62];
        }),
        painted({ side: T.DoubleSide, key: 'cl' }),
      ),
    );
    S.add(
      mesh(
        join([
          paint(
            pipe(
              [
                [cx - W * 0.25, y0 + 0.25, -4.9],
                [cx - 0.4, y0 - 0.1, -4.7],
                [cx + 1.4, y0 + 0.3, -5],
              ],
              0.12,
              8,
              20,
            ),
            '#d69a24',
            0.35,
            0.7,
          ),
          paint(
            at(
              turn(
                [
                  [0, 0],
                  [0.16, -0.1],
                  [0.2, -0.3],
                  [0.12, -0.4],
                  [0.24, -0.6],
                  [0.3, -1.4],
                  [0, -1.4],
                ],
                20,
              ),
              cx - W * 0.22,
              y0 + 0.1,
              -4.75,
            ),
            '#cf8f1e',
            0.5,
            0.4,
          ),
        ]),
        plain,
      ),
    );
  }

  yield;
  /* the laptop, or the book it was going to be */
  {
    const g = new T.Group();
    if (first) g.add(mesh(at(pages(), 0, 0.1, 0.2), painted({ side: T.DoubleSide, key: 'pg' })));
    else {
      const metal = [paint(at(box(4.8, 0.15, 3.3, 0.07), 0, 0.085, 0), '#c9c5ba', 0.32, 0.85)],
        keys = [];
      metal.push(paint(at(box(1.5, 0.01, 0.95), 0, 0.165, 1.08), '#b4b0a6', 0.3, 0.85));
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 14; i++)
          keys.push(
            paint(
              at(box(0.265, 0.05, 0.25, 0.03, 1), -1.98 + i * 0.305, 0.175, -1.12 + j * 0.3),
              '#17181b',
              0.5,
            ),
          );
      keys.push(paint(at(box(4.36, 0.012, 1.62), 0, 0.158, -0.52), '#232427', 0.5));
      g.add(mesh(join([...metal, ...keys]), plain));
      const lid = new T.Group();
      lid.add(
        mesh(
          join([
            paint(at(box(4.8, 3.2, 0.1, 0.05), 0, 1.6, 0), '#c3bfb4', 0.32, 0.85),
            paint(at(box(4.72, 3.12, 0.02), 0, 1.6, 0.055), '#050506', 0.15),
          ]),
          plain,
        ),
      );
      const code = drawn(1024, 660, (x, W, H) => {
        const q = x.createLinearGradient(0, 0, W, H);
        q.addColorStop(0, '#0f5a68');
        q.addColorStop(1, '#08303f');
        x.fillStyle = q;
        x.fillRect(0, 0, W, H);
        const R = rng(4),
          C = ['#ffd36b', '#ff7a4d', '#a8f0d8', '#e9fbff', '#6fd0ff'];
        x.lineCap = 'round';
        x.lineWidth = 17;
        for (let i = 0; i < 15; i++) {
          let a = 70 + [0, 1, 2, 2, 1, 2, 3, 3, 2, 1, 0, 0, 1, 2, 1][i] * 52;
          const n = 1 + ((R() * 4) | 0);
          for (let k = 0; k < n; k++) {
            const l = 40 + R() * 170;
            if (a + l > W - 60) break;
            x.strokeStyle = C[(R() * 5) | 0];
            x.beginPath();
            x.moveTo(a, 52 + i * 40);
            x.lineTo(a + l, 52 + i * 40);
            x.stroke();
            a += l + 38;
          }
        }
      });
      const s = new T.Mesh(
        new T.PlaneGeometry(4.5, 2.9),
        new T.MeshBasicMaterial({ map: code, color: new T.Color(1.35, 1.35, 1.35) }),
      );
      s.position.set(0, 1.62, 0.068);
      s.userData.glow = 1;
      lid.add(s);
      lid.position.set(0, 0.16, -1.62);
      lid.rotation.x = -0.3;
      g.add(lid);
      const p = new T.PointLight('#8fe0ff', 16, 9, 1.6);
      p.position.set(0, 1.5, 0.9);
      g.add(p);
    }
    tall ? put(g, -1.75, 1.42, -7.4, 0.3, 1.12) : put(g, -4.0, 0, -3.35, 0.4, 1.14);
    if (tall) {
      const B = [
        ['#5a2a17', 5.9, 0.55, 4.4, 0.1],
        ['#23402f', 5.6, 0.45, 4.2, 0.24],
        ['#7a5a22', 5.2, 0.42, 3.9, 0.34],
      ];
      let y = 0;
      for (const [c, a, h, d, ry] of B) {
        const q = join([
          paint(at(box(a, h * 0.16, d, 0.04), 0, h * 0.08, 0), c, 0.6),
          paint(at(box(a, h * 0.16, d, 0.04), 0, h * 0.92, 0), c, 0.6),
          paint(at(box(a - 0.25, h * 0.72, d - 0.25, 0.02), 0.05, h * 0.5, 0), '#d8c69a', 0.9),
          paint(at(box(0.18, h, d, 0.08), -a / 2 + 0.05, h / 2, 0), c, 0.55),
        ]);
        put(mesh(q, plain), -1.75, y, -7.4, ry);
        y += h;
      }
    }
  }
  yield;
  /* half a pear; or a whole one */
  put(
    mesh(pear(!first), plain),
    ...(tall ? [-0.35, 0, -3.5] : [-1.05, 0, -1.5]),
    first ? 0.4 : -0.25,
    tall ? 1.0 : 1.06,
  );
  yield;
  /* a cable, lying there like an eel */
  {
    const X = tall ? 3.75 : -6.95,
      d = tall ? -1 : 1,
      P = [],
      n = 46;
    P.push([X + d * 2.6, 0.1, -2.9], [X + d * 1.9, 0.1, -2.2]);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU * 2.6 + 1.0,
        q = 1.02 - (i / n) * 0.3;
      P.push([
        X + Math.cos(a) * q * 1.0,
        0.11 + (i / n) * 0.34 + 0.05 * Math.sin(i),
        -1.45 + Math.sin(a) * q * 0.8,
      ]);
    }
    const e = X - d * 0.52;
    if (tall) P.push([X - 0.2, 0.3, -0.45], [X - 0.75, 0.16, -0.38], [X - 1.25, 0.12, -0.55]);
    else
      P.push(
        [e, 0.4, -0.55],
        [e - d * 0.06, 0.16, -0.02],
        [e - d * 0.06, -0.16, 0.16],
        [e - d * 0.02, -0.36, 0.19],
        [e + d * 0.1, -0.52, 0.24],
      );
    const L = [
      paint(pipe(P, 0.092, 9, 300), '#101216', 0.22),
      ...(tall
        ? [
            paint(at(box(0.44, 0.24, 0.24, 0.07), X - 1.45, 0.14, -0.62, 0, 0.5), '#0c0d10', 0.3),
            ...[-1, 1].map((s) =>
              paint(
                at(box(0.26, 0.05, 0.05, 0.01), X - 1.77, 0.14, -0.8 + s * 0.07, 0, 0.5),
                '#d9cfae',
                0.2,
                1,
              ),
            ),
          ]
        : [
            paint(at(box(0.3, 0.44, 0.2, 0.07), e + d * 0.2, -0.68, 0.26, 0, 0, d * 0.5), '#0c0d10', 0.3),
            ...[-1, 1].map((s) =>
              paint(
                at(
                  box(0.045, 0.26, 0.05, 0.01),
                  e + d * 0.34 + s * 0.07,
                  -0.97 + s * d * 0.035,
                  0.26,
                  0,
                  0,
                  d * 0.5,
                ),
                '#d9cfae',
                0.2,
                1,
              ),
            ),
          ]),
    ];
    S.add(mesh(join(L), painted({ coat: 0.8, key: 'cb' })));
  }
  yield;
  /* white linen under the dish */
  {
    const cx = tall ? 1.7 : 1.5,
      cz = tall ? -4.6 : -2.9,
      a = tall ? 3.0 : 3.7,
      b = tall ? 2.6 : 2.5,
      h = (x, z) => {
        const u = x * 0.86 + z * 0.5,
          v = z * 0.86 - x * 0.5,
          q = 1 - Math.abs(noise(u * 1.05 + 3, v * 0.32, 5)),
          p = 1 - Math.abs(noise(u * 0.5 + 7, v * 1.3, 8)),
          m = Math.hypot(x / a, z / b),
          flat = smooth(0.42, 0.75, m);
        return 0.05 + flat * (Math.pow(q, 5) * 0.62 + Math.pow(p, 6) * 0.42) * smooth(1.08, 0.8, m);
      };
    const g = sheet(170, 130, (u, v) => {
      const X = (u - 0.5) * 2,
        Z = (v - 0.5) * 2,
        k = 1 + 0.12 * noise(X * 2, Z * 2, 9),
        sq = Math.max(Math.abs(X), Math.abs(Z)) || 1,
        m = Math.hypot(X, Z) / sq,
        x = (X / mix(1, m, 0.55)) * a * k,
        z = (Z / mix(1, m, 0.55)) * b * k;
      return [cx + x, Math.max(0.03, h(x, z)), cz + z];
    });
    S.add(
      mesh(
        colours(g, (x, y, z) => {
          const n = noise(x * 3, z * 3, 1) * 0.05;
          return [0.8 + n, 0.75 + n, 0.64 + n, 0.85];
        }),
        painted({ side: T.DoubleSide, key: 'ln' }),
      ),
    );
  }
  yield;
  /* a pewter dish, and somebody standing on it */
  {
    const [x, z] = tall ? [1.75, -4.7] : [1.35, -3.15],
      dish = turn(
        [
          [0, 0.1],
          [1.18, 0.1],
          [1.3, 0.15],
          [1.42, 0.3],
          [1.98, 0.4],
          [2.04, 0.45],
          [2.0, 0.48],
          [1.42, 0.39],
          [1.26, 0.26],
          [1.1, 0.2],
          [0, 0.2],
        ],
        72,
      );
    put(mesh(paint(dish, '#b9b5a8', 0.34, 0.45), plain), x, 0.06, z);
    if (!first) put(mesh(penguin(-0.18), plain), x, 0.24, z, -0.1, tall ? 1.36 : 1.4);
    else {
      const L = [];
      for (let i = 0; i < 5; i++)
        L.push(
          paint(
            at(ball(0.52, 20, 14), Math.cos(i * 1.4) * 0.62, 0.55, Math.sin(i * 1.4) * 0.5),
            '#c07a2a',
            0.5,
          ),
        );
      L.push(paint(at(ball(0.52, 20, 14), 0, 1.15, 0), '#c07a2a', 0.5));
      put(mesh(join(L), plain), x, 0.1, z);
    }
    hit.penguin = [x, 2, z];
  }
  yield;
  /* a lemon with its peel hanging over the edge */
  {
    const [x, z] = tall ? [1.95, -1.55] : [0.2, -0.95],
      yel = lin('#f0c010'),
      g = blob(
        (a, b, c) =>
          Math.max(
            smin(egg(a, b, c, 0, 0, 0, 0.66, 0.5, 0.5), egg(a, b, c, -0.62, 0, 0, 0.18, 0.13, 0.13), 0.16) +
              0.01 * noise(a * 16, b * 16, c * 16),
            a - 0.3,
          ),
        [-0.95, -0.6, -0.6],
        [0.5, 0.6, 0.6],
        0.04,
      );
    colours(g, (a, b, c) => {
      const cut = smooth(0.27, 0.295, a),
        q = Math.hypot(b, c),
        an = Math.atan2(c, b),
        seg = Math.abs(Math.sin(an * 4.5)),
        fl =
          q > 0.4
            ? lin('#f6eec8')
            : lerp(lin('#f2cf50'), lin('#fbf2c4'), smooth(0.22, 0.05, seg) * smooth(0.02, 0.1, q));
      return [...lerp(yel, fl, cut), mix(0.42, 0.3, cut)];
    });
    put(mesh(g, painted({ coat: 0.5, key: 'lm' })), x, 0.5, z, -0.55);
    const rib = (inner) =>
      sheet(90, 4, (u, v) => {
        const a = u * 7.5 + 0.6,
          k = smooth(0.0, 0.34, u),
          R = 0.5 * (1 - 0.15 * u),
          fall = Math.max(0, u - 0.3) * (tall ? 1.1 : 2.6),
          px = x + 0.52 + Math.cos(a) * R * 0.72 + u * 0.15,
          pz = Math.min(z + 0.3 + u * 2.4, 0.42) + Math.sin(a) * R * 0.55 * mix(1, 0.75, k),
          py = 0.42 - fall + (v - 0.5) * 0.26;
        return [
          px + (inner ? -Math.cos(a) * 0.03 : 0),
          Math.max(pz < -0.02 ? 0.06 : -9, py),
          pz + (inner ? -Math.sin(a) * 0.03 : 0),
        ];
      });
    if (!strip)
      S.add(
        mesh(
          join([paint(rib(false), '#eeb90e', 0.42), paint(rib(true), '#f4eac4', 0.8)]),
          painted({ side: T.DoubleSide, key: 'rb' }),
        ),
      );
  }
  yield;
  /* grapes, with a phone left among them */
  {
    const [x, z] = tall ? [3.6, -8.2] : [4.55, -4.3],
      G = new Many(
        ball(0.29, 22, 16),
        new T.MeshPhysicalMaterial({
          roughness: 0.22,
          clearcoat: 0.6,
          clearcoatRoughness: 0.3,
          color: '#fff',
        }),
        130,
        { colours: true },
      );
    const R = rng(31),
      P = [];
    for (let t = 0; t < 5000 && P.length < 104; t++) {
      const a = R() * TAU,
        q = Math.sqrt(R()),
        py = 0.27 + R() * 1.9,
        lim = 1.85 * (1 - py / 2.75),
        px = Math.cos(a) * q * lim * 1.18,
        pz = Math.sin(a) * q * lim * 0.85;
      if (P.every((o) => Math.hypot(o[0] - px, o[1] - py, o[2] - pz) > 0.43)) P.push([px, py, pz]);
    }
    P.forEach(([a, b, c], i) => {
      G.put(x + a, b, z + c, R() * 3, R() * 3, 0, 0.92 + R() * 0.2, 1 + R() * 0.12, 0.95);
      const dark = a + noise(a, b, c) * 0.8 > -0.1;
      G.tint(
        i,
        new T.Color().setRGB(
          ...(dark
            ? [0.055 + R() * 0.06, 0.012, 0.055 + R() * 0.05]
            : [0.42 + R() * 0.12, 0.5 + R() * 0.1, 0.07]),
        ),
      );
    });
    S.add(G.done().mesh);
    S.add(
      mesh(
        paint(
          pipe(
            [
              [x, 1.9, z],
              [x + 0.1, 2.4, z - 0.1],
              [x + 0.5, 2.75, z - 0.2],
              [x + 0.95, 2.7, z - 0.3],
            ],
            0.055,
            7,
            12,
          ),
          '#4a3216',
          0.8,
        ),
        plain,
      ),
    );
    const leaf = (s, lx, ly, lz, ry, rx, c) => {
      const g = sheet(26, 26, (u, v) => {
        const a = (u - 0.5) * TAU,
          rr = v * (0.62 + 0.3 * Math.abs(Math.cos(a * 2.5)) ** 0.8 + 0.07 * Math.sin(a * 17));
        return [Math.sin(a) * rr, Math.cos(a) * rr + 0.2, -0.25 * rr * rr + 0.06 * Math.cos(a * 5) * v];
      });
      return at(paint(g, c, 0.55), lx, ly, lz, rx, ry, 0, s);
    };
    S.add(
      mesh(
        join([
          leaf(1.25, x - 1.0, 2.0, z + 0.5, -0.4, -0.5, '#3f6a1c'),
          leaf(1.0, x + 1.25, 1.7, z + 0.5, 0.6, -0.7, '#7d7a1e'),
          leaf(0.9, x + 0.4, 2.55, z - 0.1, 0.2, -0.3, '#527a24'),
        ]),
        painted({ side: T.DoubleSide, key: 'lf' }),
      ),
    );
    if (!first) {
      const g = new T.Group();
      g.add(mesh(join([paint(box(1.06, 2.1, 0.11, 0.09, 3), '#0d0e11', 0.15, 0.3)]), shiny));
      const t = drawn(256, 520, (q, W, H) => {
        const l = q.createLinearGradient(0, 0, 0, H);
        l.addColorStop(0, '#ff8f5a');
        l.addColorStop(0.5, '#e7466f');
        l.addColorStop(1, '#4b2a86');
        q.fillStyle = l;
        q.fillRect(0, 0, W, H);
        q.fillStyle = 'rgba(255,248,235,.94)';
        q.beginPath();
        q.roundRect(20, 118, W - 40, 88, 22);
        q.fill();
        q.fillStyle = '#ff5a1f';
        q.beginPath();
        q.arc(62, 162, 24, 0, 7);
        q.fill();
        q.fillStyle = '#5a4a44';
        q.fillRect(100, 142, 110, 11);
        q.fillRect(100, 166, 78, 11);
      });
      const s = new T.Mesh(
        new T.PlaneGeometry(0.94, 1.95),
        new T.MeshBasicMaterial({ map: t, color: new T.Color(1.15, 1.15, 1.15) }),
      );
      s.position.z = 0.058;
      s.userData.glow = 1;
      g.add(s);
      g.rotation.set(-0.32, -0.22, 0.16);
      const o = new T.Group();
      o.add(g);
      put(o, x - 0.25, 1.72, z + 1.02);
    }
  }
  yield;
  /* the bomb from the studio; there was a skull in that corner before it */
  {
    const [x, z] = tall ? [-3.0, -3.7] : [6.35, -2.75],
      s = tall ? 1.22 : 1.28;
    if (first) put(mesh(skull(), plain), x, 0, z, tall ? 0.35 : -0.35, 1.12);
    else {
      const b = bomb({ fine: 1.4 }),
        g = new T.Group();
      g.add(
        mesh(join([paint(b.body, '#0a0b0e', 0.16), paint(b.cap, '#15171c', 0.28, 0.5)]), shiny),
        mesh(join([paint(b.fuse, '#b98a4e', 0.85), paint(b.crack, '#f4f0e6', 0.5)]), plain),
      );
      const st = new T.Mesh(b.star, new T.MeshBasicMaterial({ color: new T.Color(3.2, 2.5, 1.5) }));
      st.geometry.translate(-b.end.x, -b.end.y, 0);
      st.scale.setScalar(1.15);
      st.position.copy(b.end);
      st.userData.glow = 1;
      g.add(st);
      const l = new T.PointLight('#ffb45a', 9, 6, 1.6);
      l.position.copy(b.end).add(V(0, 0.1, 0.3));
      g.add(l);
      put(g, x, s, z, tall ? 0.2 : -0.35, s);
      hit.bomb = [x, s, z];
      hit.spark = [x + b.end.x * s * 0.94, s + b.end.y * s, z];
    }
  }
  yield;
  /* the word game's letter blocks. The late ones were painted out: only a cleaning or a bang shows them */
  {
    const n = tiles.length,
      few = Math.min(1, 5 / Math.max(1, n)),
      mid = tall ? -1.505 : 4.605,
      z = tall ? -0.95 : -0.85;
    S.userData.er = new T.Group();
    hit.late = [];
    tiles.forEach(({ letter, late }, i) => {
      const b = block(letter, i % 2 === 1),
        x = mid + (i - (n - 1) / 2) * 1.1225 * few;
      b.position.set(x, 0, z + (i % 2 ? 0.08 : 0));
      b.rotation.y = [0.16, -0.12, 0.1, -0.17, 0.12][i % 5];
      b.scale.setScalar(few);
      (late ? S.userData.er : S).add(b);
      if (late) hit.late.push([x, 0.5 * few, z]);
    });
    hit.block = few; // how big they are: 1 is the size of five in a row
    S.add(S.userData.er);
    S.userData.er.visible = first;
  }
  /* a brass candlestick, just put out */
  if (!tall) {
    const g = join([
      paint(
        turn(
          [
            [0, 0],
            [0.72, 0],
            [0.78, 0.07],
            [0.7, 0.16],
            [0.24, 0.3],
            [0.14, 0.5],
            [0.26, 0.66],
            [0.13, 0.84],
            [0.1, 1.5],
            [0.22, 1.72],
            [0.12, 1.9],
            [0.17, 2.2],
            [0.42, 2.34],
            [0.44, 2.42],
            [0.16, 2.44],
            [0, 2.44],
          ],
          36,
        ),
        '#d9a23c',
        0.24,
        1,
      ),
      paint(at(can(0.145, 0.155, 1.5, 18), 0, 3.15, 0), '#ece0be', 0.6),
      paint(
        pipe(
          [
            [0, 3.88, 0],
            [0.01, 4.0, 0],
            [0.05, 4.1, 0.01],
          ],
          0.018,
          5,
          5,
        ),
        '#120d08',
        0.9,
      ),
    ]);
    put(mesh(g, plain), -7.25, 0, -5.0);
  }
  const sun = new T.DirectionalLight('#fff1da', 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(w.phone ? 1536 : 2048, w.phone ? 1536 : 2048);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -11, near: 1, far: 80 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  sun.target.position.set(0, 1.5, -4);
  S.add(sun, sun.target);
  const lights = [];
  S.traverse((o) => {
    if (o.isPointLight || o.userData.glow) lights.push(o);
  });
  S.environment = w.room;
  return {
    scene: S,
    cam,
    sun,
    win,
    A: (win[2] - win[0]) / (win[3] - win[1]),
    H: win[3] - win[1],
    hit,
    er: S.userData.er,
    lit: (k) => {
      S.environmentIntensity = k ? 0.75 : 0;
      for (const o of lights) o.visible = k;
    },
  };
}
// what shines in the pewter: a tall window on the left, a dark room behind you
export function room(look) {
  const s = new T.Scene(),
    m = (c, k = 1) =>
      new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }),
    b = new T.Mesh(
      new T.BoxGeometry(20, 14, 20),
      new T.MeshBasicMaterial({ color: new T.Color(0.028, 0.021, 0.014), side: T.BackSide }),
    );
  s.add(b);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 2; i++) {
      const p = new T.Mesh(new T.PlaneGeometry(2.1, 2.3), m('#e9f1ff', 9));
      p.position.set(-9.6, -0.6 + j * 2.6, 1.2 + i * 2.4);
      p.rotation.y = Math.PI / 2;
      s.add(p);
    }
  const f = new T.Mesh(new T.PlaneGeometry(16, 10), m('#5a3a1c', 0.22));
  f.position.set(0, -6.8, 0);
  f.rotation.x = -Math.PI / 2;
  s.add(f);
  return look.pm.fromScene(s, 0.015, 0.1, 60).texture;
}
