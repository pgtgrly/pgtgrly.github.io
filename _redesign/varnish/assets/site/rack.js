/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A board with letters pushed behind red tapes, painted so that you want to pull one out.
import * as T from './kit/three.min.js';
import { V, at, box, ball, turn, join, mesh, pipe, paint, painted, sheet, drawn, ring } from './kit/geo.js';
import { mix, noise, rng, smooth } from './kit/shape.js';
import { through } from './still.js';

// a hand that writes quickly and says nothing
function script(x, x0, y, len, size, r) {
  x.beginPath();
  let a = x0;
  x.moveTo(a, y);
  while (a < x0 + len) {
    const word = size * (2 + r() * 5),
      e = Math.min(a + word, x0 + len);
    while (a < e) {
      const up = r() < 0.22 ? 1.7 : r() < 0.12 ? -1.2 : 0.75,
        w = size * (0.35 + r() * 0.25);
      x.bezierCurveTo(
        a + w * 0.5,
        y - size * up * 0.2,
        a + w * 0.9,
        y - size * up,
        a + w * 0.45,
        y - size * up,
      );
      x.bezierCurveTo(a + w * 0.1, y - size * up, a + w * 0.3, y + size * 0.08, a + w, y);
      a += w;
    }
    a += size * 0.55;
    x.moveTo(a, y);
  }
  x.stroke();
}
export const LETTERS = [
  [-3.05, 1.72, 3.7, 1.95, 0.075],
  [1.05, 2.05, 3.8, 1.9, -0.06],
  [-3.25, -0.95, 3.6, 2.0, -0.05],
  [0.75, -0.55, 3.9, 2.0, 0.045],
  [-1.0, -3.05, 4.1, 1.75, -0.025],
]; // middle, size and lean of each folded letter

export function rack(w) {
  const S = new T.Scene(),
    r = rng(21),
    win = [-5.8, -4.6, 5.8, 4.6],
    cam = through(win, [0, 0, 26], 40),
    plain = painted({ side: T.DoubleSide, key: 'rk' });
  // pine boards with knots
  {
    const L = [];
    for (let i = 0; i < 6; i++) {
      const x0 = -6.3 + i * 2.1,
        k = 0.92 + r() * 0.16,
        kn = Array.from({ length: 3 }, () => [x0 + 0.4 + r() * 1.3, (r() - 0.5) * 9]);
      const g = sheet(60, 220, (u, v) => {
          const e = Math.min(u, 1 - u),
            x = x0 + u * 2.08,
            y = (v - 0.5) * 10.5;
          return [x, y, -0.06 * smooth(0.03, 0, e) + 0.012 * noise(x * 14, y * 0.8, i)];
        }),
        p = g.attributes.position,
        C = new Float32Array(p.count * 3),
        M = new Float32Array(p.count * 3);
      for (let n = 0; n < p.count; n++) {
        const x = p.getX(n),
          y = p.getY(n);
        let q = x * 5 + noise(x * 1.2, y * 0.25, i * 7) * 3.2,
          dark = 0;
        for (const [a, b] of kn) {
          const d = Math.hypot((x - a) * 1.0, (y - b) * 0.42);
          q += 0.9 / (d + 0.16);
          dark = Math.max(dark, smooth(0.17, 0.06, Math.hypot(x - a, (y - b) * 0.8)));
        }
        const gr = 0.5 + 0.5 * Math.sin(q * 3.1),
          c = [mix(0.44, 0.6, gr) * k, mix(0.235, 0.345, gr) * k, mix(0.095, 0.15, gr) * k];
        C.set(
          c.map((v, j) => mix(v, [0.1, 0.042, 0.018][j], dark * 0.85)),
          n * 3,
        );
        M[n * 3] = 0.62;
      }
      g.setAttribute('color', new T.BufferAttribute(C, 3));
      g.setAttribute('aM', new T.BufferAttribute(M, 3));
      L.push(g);
    }
    S.add(mesh(join(L), plain));
  }
  // folded letters
  LETTERS.forEach(([x, y, W, H, a], i) => {
    const t = drawn(900, Math.round((900 * H) / W), (c, cw, ch) => {
      c.fillStyle = ['#efe2c0', '#e9dab2', '#f3e8cc', '#ecdfba', '#f0e4c6'][i];
      c.fillRect(0, 0, cw, ch);
      for (let k = 0; k < 900; k++) {
        c.fillStyle = `rgba(${(110 + r() * 60) | 0},80,30,${r() * 0.05})`;
        c.fillRect(r() * cw, r() * ch, 2 + r() * 16, 1 + r() * 3);
      }
      c.strokeStyle = 'rgba(58,34,16,.88)';
      c.lineWidth = 3.4;
      c.lineCap = 'round';
      script(c, 120, ch * 0.36, cw * 0.62, 26, r);
      script(c, 170, ch * 0.56, cw * 0.5, 24, r);
      script(c, 230, ch * 0.75, cw * 0.34, 22, r);
      c.strokeStyle = 'rgba(90,60,30,.35)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, ch * 0.04);
      c.lineTo(cw, ch * 0.055);
      c.stroke();
    });
    const g = sheet(30, 14, (u, v) => {
      const X = (u - 0.5) * W,
        Y = (v - 0.5) * H,
        e = noise(X * 3 + i * 9, Y * 3, i) * 0.012;
      return [
        X + e,
        Y + e,
        0.1 +
          0.1 * Math.sin(u * 3.14) * Math.sin(v * 2.2 + 0.5) +
          0.05 * noise(u * 3, v * 3, i * 5) +
          0.1 * smooth(0.85, 1, u) * smooth(0.6, 1, v),
      ];
    });
    const m = mesh(g, new T.MeshStandardMaterial({ map: t, roughness: 0.9, side: T.DoubleSide })),
      b = mesh(
        paint(
          sheet(8, 4, (u, v) => [(u - 0.5) * W + 0.05, (v - 0.5) * H - 0.045, 0.055]),
          '#d8c69a',
          0.9,
        ),
        plain,
      );
    m.position.set(x, y, 0);
    b.position.set(x, y, 0);
    m.rotation.z = b.rotation.z = a;
    S.add(m, b);
    const seal = at(
      turn(
        [
          [0, 0.1],
          [0.17, 0.1],
          [0.2, 0.075],
          [0.23, 0.1],
          [0.3, 0.085],
          [0.335, 0.03],
          [0.32, 0],
          [0, 0],
        ],
        40,
      ),
      0,
      0,
      0,
      Math.PI / 2,
    );
    {
      const p = seal.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const an = Math.atan2(p.getY(k), p.getX(k)),
          q = 1 + 0.1 * noise(Math.cos(an) * 2 + i, Math.sin(an) * 2, 3);
        p.setXY(k, p.getX(k) * q, p.getY(k) * q);
      }
      seal.computeVertexNormals();
    }
    const star = join(
        [0, 1, 2].map((k) =>
          at(new T.CapsuleGeometry(0.026, 0.17, 4, 8), 0, 0, 0.115, 0, 0, (k * Math.PI) / 3),
        ),
      ),
      q = mesh(
        join([paint(seal, i % 2 ? '#a3161a' : '#8f1016', 0.25), paint(star, '#c22a26', 0.25)]),
        painted({ coat: 0.6, key: 'wx' }),
      );
    const c = Math.cos(a),
      s = Math.sin(a),
      lx = W * 0.36,
      ly = -H * 0.2;
    q.position.set(x + lx * c - ly * s, y + lx * s + ly * c, 0.2);
    S.add(q);
  });
  // red tapes with brass studs
  {
    const T1 = [
        [
          [-5.6, 3.25],
          [5.6, 3.05],
        ],
        [
          [-5.6, 0.42],
          [5.6, 0.28],
        ],
        [
          [-5.6, -2.35],
          [5.6, -2.2],
        ],
        [
          [-4.9, 4.4],
          [-0.2, -4.4],
        ],
        [
          [4.9, 4.4],
          [0.6, -4.4],
        ],
        [
          [-4.95, -4.4],
          [-0.4, 4.4],
        ],
        [
          [4.95, -4.4],
          [0.4, 4.4],
        ],
      ],
      L = [],
      B = [];
    T1.forEach(([[a, b], [c, d]], k) => {
      const l = Math.hypot(c - a, d - b),
        nx = -(d - b) / l,
        ny = (c - a) / l;
      L.push(
        paint(
          sheet(80, 4, (u, v) => {
            const x = mix(a, c, u),
              y = mix(b, d, u),
              q = (v - 0.5) * 0.21,
              h = LETTERS.some(([X, Y, W, H]) => Math.abs(x - X) < W / 2 && Math.abs(y - Y) < H / 2)
                ? 0.27
                : 0.12;
            return [x + nx * q, y + ny * q, h + 0.02 * Math.sin(v * 3.14) + k * 0.006];
          }),
          '#a81c1c',
          0.55,
        ),
      );
      for (const u of [0.012, 0.33, 0.66, 0.988])
        B.push(
          paint(
            at(ball(1, 16, 10), mix(a, c, u), mix(b, d, u), 0.27 + k * 0.006, 0, 0, 0, [0.085, 0.085, 0.05]),
            '#e0a93a',
            0.2,
            1,
          ),
        );
    });
    S.add(mesh(join(L), plain), mesh(join(B), plain));
  }
  // things people push into a rack: a quill, scissors, spectacles, a memory stick, a yellow note
  {
    const q = [
      [3.55, -3.9, 0.34],
      [4.0, -2.2, 0.4],
      [4.55, 0.1, 0.42],
      [4.95, 2.5, 0.36],
    ];
    const c = new T.CatmullRomCurve3(q.map((p) => V(...p)));
    S.add(
      mesh(
        join([
          paint(
            pipe(q, (t) => 0.045 * (1 - t * 0.6), 7, 30),
            '#efe3c4',
            0.5,
          ),
          paint(
            sheet(60, 10, (u, v) => {
              const t = 0.3 + u * 0.7,
                p = c.getPointAt(t),
                d = c.getTangentAt(t),
                s = (v - 0.5) * 2,
                wd =
                  0.52 *
                  Math.pow(Math.sin(Math.PI * Math.pow(u, 0.55)), 0.7) *
                  (s > 0 ? 1 : 0.62) *
                  (1 - 0.1 * Math.abs(Math.sin(u * 70)));
              return [
                p.x - d.y * s * wd,
                p.y + d.x * s * wd + Math.abs(s) * 0.25,
                p.z + 0.1 * (1 - s * s) + 0.02 * Math.sin(v * 40 + u * 9),
              ];
            }),
            '#f7f1e2',
            0.85,
          ),
          paint(
            at(
              turn(
                [
                  [0, -0.32],
                  [0.035, -0.05],
                  [0.04, 0],
                ],
                8,
              ),
              3.52,
              -3.95,
              0.34,
              0,
              0,
              -0.3,
            ),
            '#1b130c',
            0.4,
          ),
        ]),
        plain,
      ),
    );
    const sc = [],
      cx = -4.55,
      cy = -3.2;
    for (const s of [-1, 1]) {
      sc.push(
        paint(
          at(box(0.13, 1.75, 0.045, 0.02), s * 0.17, 0.78, 0.2 + s * 0.03, 0, 0, s * -0.2),
          '#c3c0b8',
          0.22,
          1,
        ),
        paint(
          at(ring(0.24, 0.045, 24, 8), s * -0.32, -0.62, 0.2 + s * 0.03, 0, 0, 0, [0.85, 1.15, 1]),
          '#c3c0b8',
          0.25,
          1,
        ),
        paint(
          pipe(
            [
              [s * -0.03, -0.05, 0.2 + s * 0.03],
              [s * -0.12, -0.25, 0.2 + s * 0.03],
              [s * -0.24, -0.4, 0.2 + s * 0.03],
            ],
            0.05,
            7,
            8,
          ),
          '#c3c0b8',
          0.25,
          1,
        ),
      );
    }
    sc.push(paint(at(ball(0.07, 12, 8), 0, 0, 0.27), '#e0a93a', 0.2, 1));
    S.add(mesh(at(join(sc), cx, cy, 0.06, 0, 0, 0.35), plain));
    const gl = [],
      ink = '#5a2c12';
    for (const s of [-1, 1])
      gl.push(
        paint(at(ring(0.4, 0.045, 40, 8), s * 0.52, 0, 0.32), ink, 0.3),
        paint(
          pipe(
            [
              [s * 0.92, 0.1, 0.32],
              [s * 1.05, 0.3, 0.34],
              [s * 0.7, 0.9, 0.28],
              [s * 0.2, 1.15, 0.26],
            ],
            0.03,
            6,
            20,
          ),
          ink,
          0.3,
        ),
      );
    gl.push(
      paint(
        pipe(
          [
            [-0.13, 0.06, 0.32],
            [0, 0.14, 0.36],
            [0.13, 0.06, 0.32],
          ],
          0.04,
          6,
          10,
        ),
        ink,
        0.3,
      ),
    );
    S.add(mesh(at(join(gl), 4.05, 0.95, 0.06, 0, 0, -0.22), plain));
    const lens = new T.MeshPhysicalMaterial({
      transparent: true,
      opacity: 0.22,
      color: '#dfeee8',
      roughness: 0.05,
      clearcoat: 1,
    });
    for (const s of [-1, 1]) {
      const m = new T.Mesh(at(ball(1, 24, 12), 0, 0, 0, 0, 0, 0, [0.38, 0.38, 0.04]), lens);
      const a = -0.22;
      m.position.set(4.05 + s * 0.52 * Math.cos(a), 0.95 + s * 0.52 * Math.sin(a), 0.37);
      S.add(m);
    }
    S.add(
      mesh(
        at(
          join([
            paint(at(box(0.34, 1.0, 0.13, 0.05), 0, 0, 0), '#ff5a1f', 0.3),
            paint(at(box(0.22, 0.32, 0.085, 0.01), 0, -0.63, 0), '#cfccc4', 0.2, 1),
            paint(at(box(0.045, 0.05, 0.1), -0.05, -0.66, 0.0), '#22201d', 0.5),
            paint(at(box(0.045, 0.05, 0.1), 0.05, -0.66, 0.0), '#22201d', 0.5),
          ]),
          -4.95,
          2.6,
          0.24,
          0,
          0,
          0.32,
        ),
        painted({ coat: 0.5, key: 'us' }),
      ),
    );
    const note = drawn(256, 256, (c, W) => {
      c.fillStyle = '#ffd735';
      c.fillRect(0, 0, W, W);
      c.strokeStyle = '#14265c';
      c.lineWidth = 9;
      c.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const y = 62 + i * 62;
        c.strokeRect(30, y - 18, 34, 34);
        c.beginPath();
        c.moveTo(88, y);
        c.lineTo(150 + r() * 70, y);
        c.stroke();
        if (i < 2) {
          c.beginPath();
          c.moveTo(34, y);
          c.lineTo(46, y + 13);
          c.lineTo(72, y - 24);
          c.stroke();
        }
      }
    });
    const n = mesh(
      sheet(12, 12, (u, v) => [
        (u - 0.5) * 1.5,
        (v - 0.5) * 1.5,
        0.16 + 0.3 * Math.pow(1 - v, 2.4) * (0.5 + u),
      ]),
      new T.MeshStandardMaterial({ map: note, roughness: 0.85, side: T.DoubleSide }),
    );
    n.position.set(3.05, -2.95, 0.12);
    n.rotation.z = -0.1;
    S.add(n);
  }
  const sun = new T.DirectionalLight('#fff0d8', 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: 1, far: 60 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.012;
  S.add(sun, sun.target);
  S.environment = w.room;
  return {
    scene: S,
    cam,
    sun,
    win,
    A: (win[2] - win[0]) / (win[3] - win[1]),
    from: [-0.66, 0.6, 0.6],
    lit: (k) => {
      S.environmentIntensity = k ? 0.8 : 0;
    },
  };
}
