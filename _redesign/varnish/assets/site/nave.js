/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The nave: a floor running away, racks for piers with ribs growing out of the top, tall windows full of morning.
import * as T from './kit/three.min.js';
import { at, box, turn, join, mesh, pipe, paint, sheet, drawn } from './kit/geo.js';
import { mix, noise, smooth } from './kit/shape.js';
import { tint, arch } from './vault.js';

export function nave({ S, r, plain, BAY, N, X, H, side }) {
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
  return { dots };
}
