/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ground: tar, footpaths, kerbs, crossings and what lies on them.
import { K, place, V, can, pipe, mix } from './make.js';
import { ROAD } from './plan.js';

export function* ground(town, land) {
  const { L, r, H, lamps, pole } = land;
  /* the ground: tar everywhere, then blocks with footpaths */
  const [ex0, ex1, ez0, ez1] = L.end;
  H(0, 0).flat(ex0 - 60, ez0 - 60, ex1 + 60, ez1 + 60, 0, '#6a645c', K.tar);
  const paved = (town.paved = []);
  const block = (x0, z0, x1, z1, inner = K.soil, ic = '#93694a', path = 2.1) => {
    paved.push([x0, z0, x1, z1]);
    const nx = Math.max(1, Math.round((x1 - x0) / 46)),
      nz = Math.max(1, Math.round((z1 - z0) / 46)),
      P = (a, b, c, d) => {
        for (let i = 0; i < nx; i++)
          for (let j = 0; j < nz; j++) {
            const X0 = mix(x0, x1, i / nx),
              X1 = mix(x0, x1, (i + 1) / nx),
              Z0 = mix(z0, z1, j / nz),
              Z1 = mix(z0, z1, (j + 1) / nz);
            const h = H((X0 + X1) / 2, (Z0 + Z1) / 2),
              ax = i ? X0 : X0 + path,
              bx = i < nx - 1 ? X1 : X1 - path,
              az = j ? Z0 : Z0 + path,
              bz = j < nz - 1 ? Z1 : Z1 - path;
            h.flat(ax, az, bx, bz, 0.16, ic, inner);
            if (!i) h.flat(X0, Z0, X0 + path, Z1, 0.165, '#b0a493', K.paving);
            if (i === nx - 1) h.flat(X1 - path, Z0, X1, Z1, 0.165, '#b0a493', K.paving);
            if (!j) h.flat(ax, Z0, bx, Z0 + path, 0.165, '#b0a493', K.paving);
            if (j === nz - 1) h.flat(ax, Z1 - path, bx, Z1, 0.165, '#b0a493', K.paving);
          }
      };
    P();
    const c = [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ],
      h = H((x0 + x1) / 2, (z0 + z1) / 2);
    for (let i = 0; i < 4; i++) {
      const a = c[i],
        b = c[(i + 1) % 4];
      h.wall(a, b, 0, 0.17, '#e9e4d6', K.stripe, 0, 0);
    }
  };
  // paint on the road
  const lines = (x0, z0, x1, z1) => {
      const along = x1 - x0 > z1 - z0,
        l = along ? x1 - x0 : z1 - z0;
      for (let s = 6; s < l - 8; s += 4.6) {
        const m = along ? [x0 + s, (z0 + z1) / 2] : [(x0 + x1) / 2, z0 + s],
          h = H(...m);
        along
          ? h.flat(m[0], m[1] - 0.07, m[0] + 2.2, m[1] + 0.07, 0.012, '#e8e4d8', K.paint)
          : h.flat(m[0] - 0.07, m[1], m[0] + 0.07, m[1] + 2.2, 0.012, '#e8e4d8', K.paint);
      }
    },
    zebra = (x, z, along) => {
      for (let i = 0; i < 8; i++) {
        const o = -ROAD / 2 + 0.6 + i * 1.02,
          h = H(x, z);
        along
          ? h.flat(x - 1.4, z + o, x + 1.4, z + o + 0.5, 0.013, '#eeeae0', K.paint)
          : h.flat(x + o, z - 1.4, x + o + 0.5, z + 1.4, 0.013, '#eeeae0', K.paint);
      }
    };
  const xs = L.x,
    zs = L.z;
  for (let j = 0; j < zs.length - 1; j++) {
    const z0 = zs[j][1],
      z1 = zs[j + 1][0];
    for (const [a, b] of xs) lines(a, z0, b, z1);
  }
  for (let i = 0; i < xs.length - 1; i++) {
    const x0 = xs[i][1],
      x1 = xs[i + 1][0];
    for (const [a, b] of zs) lines(x0, a, x1, b);
  }
  town.zebras = [
    [-L.hw + 3.4, (L.A1 + L.B0) / 2, true],
    [L.hw - 3.4, (L.A1 + L.B0) / 2, true],
    [L.hw - 3.4, L.B1 + ROAD / 2, true],
    [-L.hw + 3.4, L.B1 + ROAD / 2, true],
    [L.hw + ROAD / 2, L.B1 - 3, false],
    [-L.hw - ROAD / 2, L.A0 + 3, false],
    [-6, L.A0 - ROAD / 2, true],
  ];
  for (const z of town.zebras) zebra(...z);
  yield;
  // street lamps along a kerb
  const lampPost = (x, z, dx, dz) => {
    const h = H(x, z);
    h.put(pole, x, 3.2, z, 0, [1, 6.1, 1], '#59605f', K.shine);
    h.box(x + dx * 0.8, 6.1, z + dz * 0.8, dx ? 1.7 : 0.07, 0.07, dz ? 1.7 : 0.07, '#59605f', K.shine);
    h.box(x + dx * 1.6, 5.98, z + dz * 1.6, dx ? 0.6 : 0.24, 0.1, dz ? 0.6 : 0.24, '#ffd8a0', K.lamp, {
      foot: true,
      seed: 0,
    });
    lamps.push([x + dx * 1.9, z + dz * 1.9, 9.5, '#ffb765', 0.85]);
  };
  const near = [2, 3, 4, 5];
  for (const j of near)
    for (const i of [1, 2, 3]) {
      const [x0, x1] = xs[i],
        [z0, z1] = zs[j];
      for (let x = x0 + 5; x < x1; x += 17) {
        lampPost(x, z1 - 0.5, 0, 1);
        if (j === 3 || j === 2) continue;
        lampPost(x + 8, z0 + 0.5, 0, -1);
      }
    }
  const wires = (x0, x1, z) => {
    for (let x = x0; x <= x1; x += 21) {
      const h = H(x, z);
      h.put(can(0.09, 0.13, 1, 8), x, 3.9, z, 0, [1, 7.8, 1], '#8a857b', K.raw);
      h.box(x, 7.1, z, 0.1, 0.1, 1.5, '#6f6a60', K.raw);
      h.box(x, 6.4, z, 0.1, 0.1, 1.2, '#6f6a60', K.raw);
      if (r() < 0.3) h.put(can(0.35, 0.35, 0.9, 10), x, 5.4, z + 0.3, 0, 1, '#7f8a88', K.shine);
      if (x + 21 <= x1)
        for (const [y, o] of [
          [7.18, -0.7],
          [7.18, 0],
          [7.18, 0.7],
          [6.48, -0.5],
          [6.48, 0.5],
        ])
          H(x + 10, z).add(
            pipe(
              [
                V(x, y, z + o),
                V(x + 7, y - 0.5 - r() * 0.3, z + o),
                V(x + 14, y - 0.5 - r() * 0.3, z + o),
                V(x + 21, y, z + o),
              ],
              0.018,
              3,
              7,
            ),
            place(0, 0, 0),
            '#141312',
            K.matt,
          );
    }
  };
  wires(xs[1][0] + 4, xs[3][1], zs[5][0] + 0.7);
  Object.assign(land, { block, xs, zs, lampPost });
}
