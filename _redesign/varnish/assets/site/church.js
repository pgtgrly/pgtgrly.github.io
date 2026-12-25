// The inside of a very tall white church on a bright morning, except that the piers are racks of machines and somebody is giving a talk.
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
  drawn,
  can,
} from './kit/geo.js';
import { mix, noise, rng, smooth, TAU } from './kit/shape.js';
import { Limbs, person, beast, sized } from './kit/life.js';
import { through } from './still.js';

const tint = (g, f) => {
  const p = g.attributes.position,
    C = new Float32Array(p.count * 3),
    M = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const c = f(p.getX(i), p.getY(i), p.getZ(i));
    C.set(c.slice(0, 3), i * 3);
    M[i * 3] = c[3] ?? 0.85;
    M[i * 3 + 1] = c[4] ?? 0;
    M[i * 3 + 2] = c[5] ?? 0;
  }
  g.setAttribute('color', new T.BufferAttribute(C, 3));
  g.setAttribute('aM', new T.BufferAttribute(M, 3));
  return g;
};
const arch = (x0, x1, y, rise, n = 10) => {
  const P = [],
    m = (x0 + x1) / 2,
    w = (x1 - x0) / 2;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      a = t * Math.PI * 0.5;
    P.push([x0 + w * (1 - Math.cos(a)) * 1.0, y + rise * Math.sin(a) * (1 - 0.08 * t)]);
  }
  for (let i = n - 1; i >= 0; i--) {
    const [px, py] = P[i];
    P.push([2 * m - px, py]);
  }
  return P;
}; // two curves that meet in a point

export function church(w) {
  const S = new T.Scene(),
    r = rng(8),
    plain = painted({
      side: T.DoubleSide,
      head: '',
      frag: 'float cn=fract(sin(dot(floor(vWp*7.),vec3(12.98,78.23,37.7)))*43758.5);diffuseColor.rgb*=.97+.05*cn;',
      key: 'ch',
    }),
    win = [-4.75, -0.55, 4.75, 11.6],
    cam = through(win, [-1.05, 2.0, 11.5], 90),
    BAY = 5.6,
    N = 8,
    X = 3.75,
    H = 7.0,
    side = 8.6,
    DIR = V(-0.8, 0.56, -0.2).normalize(),
    soft = [];
  // the floor, black and white, running away
  {
    const P = [],
      n = 26;
    for (let j = 0; j < 44; j++)
      for (let i = -n; i < n; i++) {
        const s = 1.06,
          x = i * s,
          z = 1.5 - j * s,
          dark = (i + j) & 1,
          k = 0.92 + r() * 0.16;
        if (Math.abs(x) > 10) continue;
        P.push(
          paint(
            at(box(s * 0.985, 0.05, s * 0.985), x + s / 2, -0.025, z),
            new T.Color().setRGB(
              ...(dark ? [0.075 * k, 0.078 * k, 0.085 * k] : [0.66 * k, 0.58 * k, 0.45 * k]),
            ),
            dark ? 0.28 : 0.38,
          ),
        );
      }
    S.add(mesh(join(P), plain));
  }
  // racks for piers, with a white shaft and ribs growing out of the top
  const steel = [],
    white = [],
    dots = [],
    lime = [0.88, 0.77, 0.57];
  for (let k = 0; k < N; k++)
    for (const s of [-1, 1]) {
      const z = -1.8 - k * BAY,
        x = s * X;
      for (const [dx, dz, h] of [
        [-0.36, 0.36, H],
        [0.36, 0.36, H - 0.3],
        [-0.36, -0.36, H - 0.15],
        [0.36, -0.36, H],
      ]) {
        steel.push(paint(at(box(0.69, h, 0.69, 0.02), x + dx, h / 2 + 0.22, z + dz), '#202328', 0.38, 0.55));
        if (dz > 0)
          for (let j = 0; j < Math.floor(h / 0.235); j++) {
            const y = 0.42 + j * 0.235;
            steel.push(
              paint(
                at(box(0.6, 0.17, 0.03), x + dx, y, z + dz + 0.35),
                j % 5 === 2 ? '#3c4148' : '#0b0c0f',
                0.32,
                0.6,
              ),
            );
            for (let q = 0; q < 3; q++)
              if (r() < 0.72) dots.push([x + dx - 0.24 + q * 0.085 + r() * 0.02, y, z + dz + 0.372, r()]);
          }
        if (dx * s < 0)
          for (let j = 0; j < Math.floor(h / 0.235); j += 1) {
            const y = 0.42 + j * 0.235;
            steel.push(
              paint(
                at(box(0.03, 0.17, 0.6), x + dx - s * 0.35, y, z + dz),
                j % 5 === 1 ? '#3c4148' : '#0b0c0f',
                0.32,
                0.6,
              ),
            );
            for (let q = 0; q < 2; q++)
              if (r() < 0.6) dots.push([x + dx - s * 0.372, y, z + dz - 0.2 + q * 0.1, r()]);
          }
      }
      white.push(
        paint(at(box(1.9, 0.24, 1.9, 0.05), x, 0.11, z), '#b9ad95', 0.7),
        paint(
          at(
            turn(
              [
                [1.02, 0],
                [1.05, 0.12],
                [1.18, 0.2],
                [1.12, 0.3],
                [1.25, 0.46],
                [1.25, 0.58],
                [0.8, 0.58],
              ],
              8,
            ),
            x,
            H + 0.1,
            z,
            0,
            Math.PI / 8,
          ),
          '#efe0bf',
          0.8,
          0,
          0.22,
        ),
      );
    }
  {
    const L = [];
    for (let k = 0; k < N - 1; k++)
      for (const s of [-1, 1])
        for (let j = 0; j < 4; j++) {
          const z = -1.8 - k * BAY,
            x = s * (X - 0.5 - j * 0.09),
            y = H - 0.3 - j * 0.5,
            d = 1.0 + j * 0.45 + r() * 0.5;
          L.push(
            paint(
              pipe(
                [
                  [x, y, z - 0.7],
                  [x, y - d * 0.8, z - BAY * 0.3],
                  [x, y - d, z - BAY * 0.5],
                  [x, y - d * 0.8, z - BAY * 0.7],
                  [x, y, z - BAY + 0.7],
                ],
                0.045,
                5,
                18,
              ),
              ['#ff5a1f', '#2f74d8', '#e7b52c', '#1f9f86'][(j + k) % 4],
              0.5,
            ),
          );
        }
    S.add(mesh(join(L), plain));
  }
  const top = H + 0.62,
    crown = 5.6;
  for (let k = -1; k < N; k++) {
    const z = -1.8 - k * BAY,
      nz = z - BAY;
    const across = arch(-X, X, top, crown, 12);
    if (k >= 0)
      white.push(
        paint(
          pipe(
            across.map(([x, y]) => [x, y, z]),
            0.2,
            7,
            40,
          ),
          '#a98f63',
          0.8,
          0,
          0.05,
        ),
      );
    for (const s of [-1, 1]) {
      const along = arch(nz, z, top - 0.3, 2.6, 10).map(([a, y]) => [s * X, y, a]);
      white.push(paint(pipe(along, 0.3, 7, 30), '#b89c6d', 0.8, 0, 0.06));
      for (const [a, b] of [
        [z, nz],
        [nz, z],
      ])
        white.push(
          paint(
            pipe(
              [0, 0.25, 0.5, 0.75, 1].map((t) => {
                const q = across[Math.round(t * 12)];
                return [q[0] * -s, q[1] - 0.05, mix(a, (a + b) / 2, t)];
              }),
              0.12,
              6,
              20,
            ),
            '#9c8259',
            0.8,
            0,
            0.04,
          ),
        );
    }
    // the web of the vault, and the wall above the arches
    white.push(
      tint(
        sheet(36, 8, (u, v) => {
          const q = across[Math.min(24, Math.round(u * 24))];
          return [q[0], q[1] + 0.18 + Math.sin(v * Math.PI) * 0.35, mix(z, nz, v)];
        }),
        (x, y, zz) => {
          const n = 1 + 0.1 * noise(x, y, zz),
            g = 0.07 + 0.22 * smooth(-X * 0.9, X, x) + 0.05 * smooth(top + crown, top, y);
          return [...lime.map((c) => c * n), 0.85, 0, g];
        },
      ),
    );
    for (const s of [-1, 1]) {
      const A = arch(nz, z, top - 0.3, 2.6, 14);
      white.push(
        tint(
          sheet(28, 5, (u, v) => {
            const q = A[Math.round(u * 28)];
            return [s * (X + 0.28), mix(q[1], top + 5.6, v), q[0]];
          }),
          () => [...lime, 0.85, 0, s > 0 ? 0.34 : 0.16],
        ),
      );
    }
  }
  // side walls with tall windows full of morning
  const glass = [],
    bars = [];
  for (const s of [-1, 1]) {
    white.push(
      tint(
        sheet(4, 4, (u, v) => [s * side, v * 11, 6 - u * 60]),
        () => [...lime.map((c) => c * 0.92), 0.85, 0, s > 0 ? 0.22 : 0.1],
      ),
      tint(
        sheet(4, 4, (u, v) => [s * mix(X, side, v), top + 1.6 + (1 - v) * 0.8, 6 - u * 60]),
        () => [...lime.map((c) => c * 0.9), 0.85, 0, s > 0 ? 0.2 : 0.12],
      ),
    );
    for (let k = -1; k < N; k++) {
      const z = -1.8 - (k + 0.5) * BAY,
        A = arch(z - 1.35, z + 1.35, 6.0, 1.9, 8),
        n = A.length - 1;
      glass.push(
        sheet(n, 1, (u, v) => {
          const q = A[Math.round(u * n)];
          return [s * (side - 0.06), mix(1.9, q[1], v), q[0]];
        }),
      );
      for (const d of [-0.68, 0, 0.68])
        bars.push(paint(at(box(0.1, 5.6, 0.09), s * (side - 0.1), 4.6, z + d), '#cfc6b2', 0.8));
      for (let j = 0; j < 7; j++)
        bars.push(paint(at(box(0.08, 0.06, 2.7), s * (side - 0.1), 2.5 + j * 0.75, z), '#8f8878', 0.7));
    }
  }
  S.add(
    mesh(join(glass), new T.MeshBasicMaterial({ color: new T.Color(1.55, 1.5, 1.36), side: T.DoubleSide }), {
      cast: false,
    }),
    mesh(join(bars), plain, { cast: false }),
  );
  // the far end: a great window over the choir
  {
    const z = -1.8 - N * BAY + 1,
      A = arch(-X, X, top, crown, 12);
    white.push(
      tint(
        sheet(24, 2, (u, v) => {
          const q = A[Math.round(u * 24)];
          return [q[0], mix(0, q[1], v), z];
        }),
        () => [...lime.map((c) => c * 0.9), 0.85, 0, 0.25],
      ),
    );
    const B = arch(-2.2, 2.2, 7.4, 2.8, 10),
      n = B.length - 1;
    const g = sheet(n, 1, (u, v) => {
      const q = B[Math.round(u * n)];
      return [q[0], mix(2.8, q[1], v), z + 0.1];
    });
    const t = drawn(256, 512, (x, W, H2) => {
        const C = ['#ffb52e', '#ff5a1f', '#2f74d8', '#1f9f86', '#ffe9b0', '#c8264a'];
        for (let j = 0; j < 32; j++)
          for (let i = 0; i < 16; i++) {
            x.fillStyle = C[(r() * C.length) | 0];
            x.fillRect(i * 16, j * 16, 15, 15);
          }
      }),
      p = g.attributes.position,
      U = g.attributes.uv;
    for (let i = 0; i < p.count; i++) U.setXY(i, (p.getX(i) + 2.2) / 4.4, (p.getY(i) - 2.8) / 7.4);
    S.add(
      mesh(g, new T.MeshBasicMaterial({ map: t, side: T.DoubleSide, color: new T.Color(1.5, 1.5, 1.5) }), {
        cast: false,
      }),
    );
  }
  S.add(mesh(join(steel), plain), mesh(join(white), plain, { cast: false }));
  // the sun only gets in through the windows: a wall nobody sees, with holes in it, and the light hanging in the dust below each one
  {
    const L = [],
      x = -side,
      dust = [];
    for (let k = -2; k < N; k++) {
      const z = -1.8 - (k + 0.5) * BAY;
      L.push(at(box(0.1, 40, BAY - 2.7), x, 20, z - BAY / 2), at(box(0.1, 1.9, 2.7), x, 0.95, z));
      for (let i = 0; i < 10; i++) {
        const a = -1.35 + (i + 0.5) * 0.27,
          y = 6 + 1.9 * Math.sqrt(1 - (a / 1.35) ** 2);
        L.push(at(box(0.1, 32, 0.28), x, y + 16, z + a));
      }
      for (const y of [3.2, 4.7, 6.2]) L.push(at(box(0.1, 0.16, 2.7), x, y, z));
      L.push(at(box(0.1, 6, 0.16), x, 4.5, z));
      if (k >= 0 && k < 5)
        for (let i = 0; i < 6; i++) {
          const a = -1.2 + i * 0.48,
            q = (y) => {
              const t = y / DIR.y;
              return [x - DIR.x * t, 0, z + a - DIR.z * t];
            },
            lo = q(1.9),
            hi = q(7.4);
          dust.push(
            sheet(1, 1, (u, v) => {
              const y = mix(1.9, 7.4, v),
                g = v < 0.5 ? lo : hi;
              return u < 0.5 ? [x, y, z + a] : [g[0], 0, g[2]];
            }),
          );
        }
    }
    const m = mesh(
      join(L),
      new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }),
    );
    m.castShadow = true;
    S.add(m);
    S.userData.shut = m;
    const d = new T.Mesh(
      join(dust),
      new T.MeshBasicMaterial({
        color: new T.Color('#ffe2ae'),
        transparent: true,
        opacity: 0.02,
        blending: T.AdditiveBlending,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    d.renderOrder = 5;
    S.add(d);
  }
  const D = new Many(box(0.045, 0.03, 0.03), new T.MeshBasicMaterial({ color: '#fff' }), dots.length, {
    shadow: false,
    receive: false,
    colours: true,
  });
  dots.forEach(([x, y, z, k], i) => {
    D.put(x, y, z);
    D.mesh.instanceColor.setXYZ(
      i,
      ...(k < 0.5 ? [2.6, 1.5, 0.3] : k < 0.86 ? [0.3, 2.4, 0.9] : [0.5, 1.4, 2.8]),
    );
  });
  S.add(D.done().mesh);
  // brass chandeliers on long cables
  for (const [x, z, y] of [
    [-0.2, -13, 6.6],
    [0, -24.2, 6.2],
  ]) {
    const L = [
      paint(at(can(0.018, 0.018, 9, 6), 0, 5, 0), '#2a1d10', 0.8),
      paint(
        at(
          turn(
            [
              [0, -0.6],
              [0.22, -0.45],
              [0.28, -0.25],
              [0.1, -0.05],
              [0.12, 0.3],
              [0.2, 0.45],
              [0.05, 0.6],
              [0, 0.6],
            ],
            24,
          ),
          0,
          0,
          0,
        ),
        '#d9a336',
        0.25,
        1,
      ),
    ];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU,
        c = Math.cos(a),
        s = Math.sin(a);
      L.push(
        paint(
          pipe(
            [
              [0, -0.1, 0],
              [c * 0.4, -0.35, s * 0.4],
              [c * 0.8, -0.22, s * 0.8],
              [c * 0.95, 0.08, s * 0.95],
            ],
            0.025,
            6,
            12,
          ),
          '#d9a336',
          0.25,
          1,
        ),
        paint(at(can(0.03, 0.03, 0.22, 8), c * 0.95, 0.2, s * 0.95), '#f4ead2', 0.6),
        paint(at(ball(1, 8, 6), c * 0.95, 0.38, s * 0.95, 0, 0, 0, [0.03, 0.07, 0.03]), '#ffc766', 0.5, 0, 5),
      );
    }
    S.add(at(mesh(join(L), plain).translateX(x).translateY(y).translateZ(z)));
  }
  // the pulpit, the slide, and the person talking
  const px = X - 1.45,
    pz = -5.2,
    K = 1.34;
  {
    const oak = '#6b3a1a',
      L = [
        paint(
          at(
            turn(
              [
                [0.16, 0],
                [0.5, 0],
                [0.42, 0.12],
                [0.16, 0.3],
                [0.14, 1.3],
                [0.3, 1.6],
                [0.62, 1.95],
                [0.7, 2.0],
                [0.66, 2.1],
                [0.66, 2.9],
                [0.76, 2.96],
                [0.74, 3.04],
                [0.6, 3.04],
                [0.6, 2.2],
                [0, 2.2],
              ],
              8,
            ),
            px,
            0.1,
            pz,
            0,
            Math.PI / 8,
            0,
            K,
          ),
          oak,
          0.5,
        ),
        paint(
          at(
            turn(
              [
                [0, 0],
                [0.95, 0],
                [1.05, 0.06],
                [1.0, 0.16],
                [0.5, 0.34],
                [0.2, 0.8],
                [0.05, 1.2],
                [0, 1.2],
              ],
              8,
            ),
            px,
            6.3,
            pz,
            0,
            Math.PI / 8,
            0,
            K,
          ),
          oak,
          0.5,
        ),
        paint(at(box(0.2, 4.2, 0.4, 0.02), px + 1.0, 5.0, pz), oak, 0.5),
      ];
    for (let i = 0; i < 9; i++)
      L.push(paint(at(box(1.0, 0.08, 0.34), px + 1.3, 0.2 + i * 0.31, pz - 0.8 - i * 0.28), oak, 0.6));
    S.add(mesh(join(L), plain));
    const t = drawn(512, 384, (x, W, H2) => {
      x.fillStyle = '#fbf5e4';
      x.fillRect(0, 0, W, H2);
      x.lineWidth = 12;
      x.strokeStyle = '#14265c';
      const B = [
          [60, 60],
          [60, 230],
          [330, 145],
        ],
        c = ['#ff5a1f', '#2f74d8', '#1f9f86'];
      for (const [a, b] of [
        [0, 2],
        [1, 2],
      ]) {
        x.beginPath();
        x.moveTo(B[a][0] + 120, B[a][1] + 45);
        x.lineTo(B[b][0], B[b][1] + 45);
        x.stroke();
      }
      B.forEach(([a, b], i) => {
        x.fillStyle = c[i];
        x.fillRect(a, b, 120, 90);
      });
    });
    const s = mesh(
      sheet(20, 14, (u, v) => [
        (u - 0.5) * 4.0 + 0.02 * Math.sin(v * 9),
        (v - 0.5) * 3.0,
        0.12 * Math.sin(u * 7) * (1 - v),
      ]),
      new T.MeshBasicMaterial({ map: t, side: T.DoubleSide, color: new T.Color(1.2, 1.2, 1.2) }),
    );
    s.position.set(-1.25, 5.7, pz - 2.4);
    s.rotation.y = 0.1;
    S.add(
      s,
      mesh(
        paint(at(can(0.05, 0.05, 4.4, 8), -1.25, 7.25, pz - 2.4, 0, 0, Math.PI / 2), '#3a2413', 0.6),
        plain,
      ),
    );
  }
  const F = new Limbs(w, 1100, { rough: 0.8 });
  S.add(F.mesh);
  F.begin();
  const skin = ['#d9a27c', '#a8693f', '#6d3f25', '#e6b893'].map((c) => new T.Color(c)),
    coat = ['#1b1a20', '#23202a', '#5a1f22', '#1f3a4c', '#463420', '#2b2b2b', '#6e2b1c', '#26402f'].map(
      (c) => new T.Color(c),
    );
  person(F, V(px, 2.98, pz - 0.02), -0.75, 0.65, {
    size: K,
    skin: skin[1],
    top: new T.Color('#c4391f'),
    legs: coat[0],
    dress: 'coat',
    arms: [V(px - 1.05, 5.55, pz + 0.45), V(px - 0.55, 4.45, pz + 0.62)],
    tilt: -0.2,
  });
  const crowd = [];
  const lapt = [];
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 6; i++) {
      if (r() < 0.1) continue;
      const x = -2.75 + i * 1.02 + (r() - 0.5) * 0.22 + (j % 2) * 0.2,
        z = -1.7 - j * 1.35 + (r() - 0.5) * 0.2;
      if (x > px - 1.1 && z < pz + 1.6) continue;
      crowd.push([x, z]);
    }
  for (const [i, [x, z]] of crowd.entries()) {
    const dx = px - x,
      dz = pz - z - 1.5,
      sit = i % 5 ? 0.95 : 0,
      y = sit ? -0.0 : 0;
    person(F, V(x, y, z), dx * 0.8 - 0.4, dz, {
      size: K * (0.96 + r() * 0.1),
      skin: skin[(r() * 4) | 0],
      top: coat[(r() * 8) | 0],
      legs: coat[(r() * 8) | 0],
      dress: 'coat',
      sit,
      hair: new T.Color(['#0c0807', '#3a1f10', '#7a4a1c', '#8a8378'][(r() * 4) | 0]),
      hat: i % 6 === 0 ? coat[0] : null,
      look: (r() - 0.5) * 0.8,
    });
    if (sit && i % 2) lapt.push([x + dx * 0.06 - 0.1, z - 0.56]);
  }
  sized(F, 1);
  beast(F, 'dog', V(-0.6, 0, 0.9), 0.9, -0.25, {
    size: 1.15,
    ph: 0.1,
    go: 0,
    coat: new T.Color('#c9a071'),
    dark: new T.Color('#6a4326'),
    look: 0.5,
    wag: 0.6,
  });
  F.end();
  {
    const L = [];
    for (let j = 0; j < 5; j++)
      L.push(
        paint(at(box(5.4, 0.08, 0.42, 0.02), -0.75 + (j % 2) * 0.2, 0.58, -1.7 - j * 1.35), '#5e3718', 0.6),
        ...[-2.4, 0, 2.4].map((x) =>
          paint(at(box(0.08, 0.58, 0.36), -0.75 + x, 0.29, -1.7 - j * 1.35), '#4a2a12', 0.7),
        ),
      );
    S.add(mesh(join(L), plain));
    const G = lapt.map(([x, z]) => at(new T.PlaneGeometry(0.46, 0.32), x, 1.16, z, -0.3));
    if (G.length) {
      S.add(
        mesh(join(G), new T.MeshBasicMaterial({ color: new T.Color(1.2, 2.1, 2.5), side: T.DoubleSide }), {
          cast: false,
        }),
      );
    }
  }
  const sun = new T.DirectionalLight('#fff0d2', 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 22, bottom: -14, near: 1, far: 110 });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.05;
  sun.target.position.set(0, 3, -15);
  sun.userData.reach = 50;
  S.add(sun, sun.target);
  for (const o of S.children)
    if (o.material === plain && o.geometry?.boundingBox === null) o.geometry.computeBoundingSphere();
  S.environment = w.room;
  return {
    scene: S,
    cam,
    sun,
    win,
    A: (win[2] - win[0]) / (win[3] - win[1]),
    from: [DIR.x, DIR.y, DIR.z],
    soft: 0.05,
    power: 9,
    fill: 0.75,
    fillC: '#e2d3b4',
    lit: (k) => {
      S.environmentIntensity = k ? 0.6 : 0;
      S.userData.shut.visible = k;
    },
  };
}
