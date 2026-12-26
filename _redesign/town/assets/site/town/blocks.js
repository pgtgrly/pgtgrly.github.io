/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everybody else: houses back to back, land kept free for the places worth stopping at, and trees.
import { K, mix } from './make.js';
import { ROAD } from './plan.js';

export function* blocks(town, land) {
  const {
    L,
    r,
    heaps,
    H,
    trees,
    pick,
    tint,
    tank,
    dish,
    pot,
    pole,
    blobs,
    plant,
    washing,
    board,
    home,
    lid,
    block,
    xs,
    zs,
    lampPost,
    x0,
  } = land;
  /* other people's houses, back to back along each block */
  const no = (town.keep = []);
  const free = (a, b, c, d) => !no.some(([x0, z0, x1, z1]) => a < x1 && c > x0 && b < z1 && d > z0);
  const fill = (x0, z0, x1, z1, { tall = [1, 4], open = true, shops = 0.6 } = {}) => {
    const d = (z1 - z0) / 2,
      rows = d > 12 ? 2 : 1;
    for (let j = 0; j < rows; j++) {
      let x = x0 + 2.4;
      while (x < x1 - 8) {
        const w = Math.min(8 + r() * 6.5, x1 - 2.4 - x),
          dp = (rows > 1 ? d : d * 2) - 4.4,
          back = 1.6 + r() * 2.2,
          za = rows > 1 ? (j ? z0 + d + back * 0.4 : z0 + 2.5) : z0 + 2.5,
          zb = za + dp - (j ? 0 : back * 0.3);
        if (w > 6 && free(x, za, x + w, zb)) {
          const n = Math.floor(mix(tall[0], tall[1] + 0.99, Math.pow(r(), 1.3))),
            a = x + 0.35,
            b = x + w - 0.35,
            s = r() < shops ? [2] : [];
          const back2 = r() * (dp > 14 ? 3 : 1.2);
          if (r() < 0.13 && open) {
            town.greens.push([a, za, b, zb]);
            trees.push([(a + b) / 2, (za + zb) / 2, pick([0, 1, 2]), 0.9 + r() * 0.4]);
            for (let i = 0; i < 5; i++) plant(H(a, za), mix(a, b, r()), 0.16, mix(za, zb, r()), 1.3 + r());
            H(a, za).flat(a, za, b, zb, 0.175, '#4f6a26', K.lawn);
          } else home(a, za + (j ? 0 : back2), b, zb - (j ? back2 : 0), n, { shop: s, open });
          if (r() < 0.3 && back > 2)
            trees.push([
              x + w / 2 + (r() - 0.5) * w * 0.7,
              j ? za - 1.2 : zb + 1.2,
              pick([2, 2, 1, 3, 3]),
              0.7 + r() * 0.4,
            ]);
        }
        x += w + 0.3;
      }
    }
  };
  town.greens = [];
  /* places worth stopping at. Each keeps its land free; places.js builds on it */
  const S0 = zs[5][0],
    S1 = zs[5][1],
    E0 = xs[3][0],
    W1 = xs[1][1];
  town.spots = {
    ground: [x0 + 4 * L.W + 3 * L.gap + 5, L.B0 + 2.4, L.hw - 2.4, L.B1 - 2.4],
    coffee: [L.hw - 15, L.B1 - 5.4],
    studio: [W1 - 27, S0 + 18, W1 - 7, S0 + 32],
    cinema: [-33, S1 - 24, -7, S1 - 4],
    work: [E0 + 7, L.A0 + 2.6, E0 + 35, L.A0 + 13],
    books: [W1 - 25, L.A1 - 15, W1 - 7, L.A1 - 4],
    gantry: [xs[2][1] + ROAD / 2, S1 - 7],
    temple: [28, S1 - 34, 50, S1 - 8],
    station: [-L.hw + 6, -L.hw + 34],
    site: [E0 + 8, zs[5][0] + 14, E0 + 26, zs[5][0] + 30],
  };
  const sp = town.spots;
  for (const k of ['studio', 'cinema', 'books', 'temple', 'site'])
    no.push([sp[k][0] - 1.5, sp[k][1] - 1.5, sp[k][2] + 1.5, sp[k][3] + 3]);
  no.push([sp.work[0] - 3, L.A0, sp.work[2] + 3, L.A1]);
  no.push([sp.books[0] - 5, L.A1 - 16, sp.books[2] + 5, L.A1]);
  no.push(
    [sp.cinema[0] - 7, zs[6][0], sp.cinema[2] + 9, zs[6][0] + 15],
    [sp.studio[2], sp.studio[1] - 3, W1, sp.studio[3]],
    [sp.studio[0] - 2, sp.studio[3], sp.studio[2] + 2, S1],
    [sp.temple[0], zs[6][0], sp.temple[2] - 8, zs[6][0] + 12],
  );
  zs.forEach(([z0, z1], j) =>
    xs.forEach(([a, b], i) => {
      if (i === 2 && (j === 3 || j === 4)) {
        block(a, z0, b, z1, K.paving, '#cdb99c');
        if (j === 4) {
          const g = sp.ground;
          H(g[0], g[1]).flat(g[0], g[1], g[2], g[3], 0.175, '#6f8a3a', K.lawn);
        }
        return;
      }
      const far = j < 2 || j > 6 || i === 0 || i === 4;
      const cut =
        i === 2
          ? [
              [a, -4],
              [4, b],
            ]
          : [[a, b]];
      for (const [p, q] of cut) {
        block(p, z0, q, z1);
        fill(p, z0, q, z1, { open: !far, tall: far ? [1, 5] : j === 2 || j === 5 ? [1, 3] : [1, 3] });
      }
    }),
  );
  yield;
  /* trees along the footpaths, away from the letters' faces */
  for (let x = xs[1][0] + 6; x < xs[3][1]; x += 9 + r() * 4) {
    trees.push([x, zs[2][1] - 1.6, r() < 0.6 ? 1 : 3, 0.8 + r() * 0.35]);
  }
  for (let x = xs[1][0] + 6; x < xs[3][1]; x += 10 + r() * 5)
    if (
      Math.abs(x - sp.gantry[0]) > 12 &&
      (x < sp.cinema[0] - 6 || x > sp.cinema[2] + 9) &&
      (x < sp.studio[0] - 1 || x > sp.studio[2] + 1) &&
      (x < sp.temple[0] || x > sp.temple[2] - 7)
    )
      trees.push([x, S1 - 1.1 + 0, r() < 0.55 ? 0 : 2, 0.75 + r() * 0.35]);
  for (let x = -L.hw + 6; x < L.hw; x += 13 + r() * 6)
    if (free(x - 2, S0, x + 2, S0 + 3)) trees.push([x, S0 + 1.1, r() < 0.6 ? 0 : 2, 0.72 + r() * 0.3]);
  {
    const g = sp.ground;
    trees.push([g[2] + 0.3, g[1] + 0.6, 0, 1.0], [g[0] + 0.5, g[1] - 0.4, 1, 0.7]);
  }
  for (const i of [1, 3])
    for (let z = zs[2][0]; z < zs[5][1]; z += 12 + r() * 5)
      trees.push([i === 1 ? xs[1][1] - 1 : xs[3][0] + 1, z, pick([0, 1, 2, 3]), 0.8 + r() * 0.3]);
  Object.assign(town, {
    H,
    heaps,
    home,
    lid,
    washing,
    plant,
    board,
    tank,
    dish,
    pot,
    pole,
    blobs,
    lampPost,
    r,
    pick,
    tint,
    block,
    trim: '#e8e2d2',
  });
}
