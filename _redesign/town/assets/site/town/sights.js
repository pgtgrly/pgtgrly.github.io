/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Places nobody has to stop at: the temple, the metro over the north road, and a block of flats that is never finished.
import { K, Heap, place, at, can, mix, T } from './make.js';
import { F, ROAD } from './plan.js';
import { say } from './boards.js';

export function* sights(town, site) {
  const { L, H, plant, board, pole, scene, r, sp, cyl, dome, bulb, glow } = site;
  /* the temple, with its tower of painted figures, and its tank */
  {
    const [x0, z0, x1, z1] = sp.temple,
      cx = x0 + 7.5,
      h = H(cx, z1),
      tints = ['#e0604a', '#3f8fc4', '#f0c040', '#4aa070', '#e58ab0', '#f4ead2', '#8a68b8'];
    let y = 0.17,
      w = 10.5,
      d = 6.2;
    const z = z1 - 4;
    h.box(cx, y, z, w, 4.2, d, '#d9b98c', K.plaster);
    h.box(cx, y, z + d / 2 + 0.06, 2.6, 3.4, 0.1, '#241710', K.matt);
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++)
        h.put(
          cyl,
          cx + s * (1.9 + i * 0.95),
          2,
          z + d / 2 + 0.1,
          0,
          [0.16, 3.6, 0.16],
          i % 2 ? '#f4ead2' : '#c4472e',
          K.plaster,
        );
    y += 4.2;
    const fig = new T.IcosahedronGeometry(1, 0);
    for (let t = 0; t < 6; t++) {
      w *= 0.84;
      d *= 0.82;
      const hh = 1.75 - t * 0.13;
      h.box(cx, y, z, w + 0.7, 0.2, d + 0.7, tints[(t * 3 + 2) % 7], K.plaster, { foot: true });
      h.box(cx, y + 0.2, z, w, hh - 0.2, d, tints[(t + 5) % 7], K.plaster);
      const n = Math.round(w / 0.62);
      for (let i = 0; i < n; i++) {
        const x = cx - w / 2 + ((i + 0.5) * w) / n;
        for (const s of [1]) {
          const Z = z + s * (d / 2 + 0.16),
            c = tints[(i * 5 + t) % 7];
          h.put(fig, x, y + 0.62, Z, i, [0.17, 0.36, 0.14], c, K.matt);
          h.put(fig, x, y + 1.08, Z, i, 0.11, '#e6b98a', K.matt);
          h.put(fig, x + 0.13, y + 0.82, Z + 0.04, i, [0.05, 0.22, 0.05], '#e6b98a', K.matt);
        }
      }
      for (let i = 0; i < 4; i++)
        for (const s of [-1, 1]) {
          const Z = z - d / 2 + ((i + 0.5) * d) / 4;
          h.put(
            fig,
            cx + s * (w / 2 + 0.14),
            y + 0.62,
            Z,
            i,
            [0.14, 0.36, 0.17],
            tints[(i * 3 + t) % 7],
            K.matt,
          );
          h.put(fig, cx + s * (w / 2 + 0.14), y + 1.08, Z, i, 0.11, '#e6b98a', K.matt);
        }
      y += hh;
    }
    h.add(
      at(can(d / 2 + 0.2, d / 2 + 0.2, w, 18), 0, 0, 0, 0, 0, Math.PI / 2),
      place(cx, y + 0.2, z),
      '#e0604a',
      K.plaster,
    );
    for (let i = 0; i < 5; i++) {
      const x = cx - w / 2 + ((i + 0.5) * w) / 5;
      h.put(cyl, x, y + d / 2 + 0.5, z, 0, [0.07, 0.7, 0.07], '#f3c64a', K.shine);
      h.put(dome, x, y + d / 2 + 0.75, z, 0, [0.18, 0.24, 0.18], '#f3c64a', K.shine);
    }
    // shrine, striped walls, tank with steps
    const sz = z0 + 7;
    h.box(cx, 0.17, sz, 6, 3.4, 6, '#efe3c8', K.plaster);
    h.box(cx, 3.57, sz, 6.8, 0.3, 6.8, '#c4472e', K.plaster, { foot: true });
    h.put(dome, cx, 4.6, sz, 0, [2.1, 2.2, 2.1], '#f0c040', K.shine);
    h.put(cyl, cx, 7, sz, 0, [0.1, 1, 0.1], '#f3c64a', K.shine);
    const wall = (a, b, c, d2) => {
      const n = Math.round(Math.hypot(c - a, d2 - b) / 0.7);
      for (let i = 0; i < n; i++)
        h.box(
          mix(a, c, (i + 0.5) / n),
          0.17,
          mix(b, d2, (i + 0.5) / n),
          Math.abs(c - a) / n + 0.24,
          1.7,
          Math.abs(d2 - b) / n + 0.24,
          i % 2 ? '#f4ead2' : '#c4472e',
          K.plaster,
        );
    };
    wall(x0, z0, x1, z0);
    wall(x0, z0, x0, z1 - 4);
    wall(x1, z0, x1, z1 - 4);
    wall(x0, z1 - 4, cx - 5, z1 - 4);
    wall(cx + 5, z1 - 4, x1, z1 - 4);
    const tx = (cx + 5 + x1) / 2 + 0.5,
      tz = (z0 + z1) / 2 - 1,
      tw = (x1 - cx - 7) / 2,
      td = 8;
    for (let i = 0; i < 4; i++) {
      const k = i * 0.55;
      for (const [a, b, c, e] of [
        [-tw + k, -td + k, tw - k, -td + k + 0.55],
        [-tw + k, td - k - 0.55, tw - k, td - k],
        [-tw + k, -td + k, -tw + k + 0.55, td - k],
        [tw - k - 0.55, -td + k, tw - k, td - k],
      ])
        h.box(tx + (a + c) / 2, 0.05, tz + (b + e) / 2, c - a, 0.95 - i * 0.24, e - b, '#c9b08c', K.raw);
    }
    h.flat(tx - tw + 2.2, tz - td + 2.2, tx + tw - 2.2, tz + td - 2.2, 0.2, '#1f6a58', K.water);
    for (let i = 0; i < 9; i++)
      h.put(
        cyl,
        tx + (r() - 0.5) * (tw - 2.6) * 1.7,
        0.22,
        tz + (r() - 0.5) * (td - 2.6) * 1.7,
        0,
        [0.35, 0.02, 0.35],
        '#4f8a3a',
        K.matt,
      );
    h.quad(
      [cx - 1.6, 0.2, z1 + 1.9],
      [cx + 1.6, 0.2, z1 + 1.9],
      [cx + 1.6, 0.2, z1 - 1.3],
      [cx - 1.6, 0.2, z1 - 1.3],
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
      '#fff',
      K.kolam,
    );
    glow(cx, z1 + 1, 11, '#ffb050', 1);
    glow(cx, sz + 4, 8, '#ffb050', 0.8);
    town.temple = [cx, z1];
    town.tank2 = [tx, tz];
  }
  yield;
  /* the metro runs over the north road */
  {
    const z = (L.A0 + L.z[2][1]) / 2,
      x0 = L.x[0][0] - 20,
      x1 = L.x[4][1] + 20,
      y = 8.4;
    town.metro = { z, y: y + 1.25, x0, x1 };
    for (let x = x0; x < x1; x += 12) {
      const h = H(x + 6, z);
      h.box(x + 6, y, z, 12, 0.9, 5.4, '#c2bbad', K.raw, { foot: true });
      h.box(x + 6, y - 0.7, z, 12, 0.7, 2.6, '#b5ad9f', K.raw, { foot: true });
      for (const s of [-1, 1]) {
        h.box(x + 6, y + 0.9, z + s * 2.6, 12, 0.95, 0.2, '#cbc4b6', K.raw);
        h.box(x + 6, y + 0.9, z + s * 0.72, 12, 0.14, 0.12, '#6b5a4c', K.shine);
      }
    }
    for (let x = Math.ceil(x0 / 22) * 22 + 6; x < x1; x += 22) {
      if (Math.abs(x + L.hw + ROAD / 2) < 5 || Math.abs(x - L.hw - ROAD / 2) < 5) continue;
      const h = H(x, z);
      h.put(cyl, x, 3.6, z, 0, [0.8, 7.2, 0.8], '#b5ad9f', K.raw);
      h.box(x, 6.7, z, 1.8, 1.1, 4.2, '#b5ad9f', K.raw, { foot: true });
      h.box(x, 0.1, z, 2.6, 0.5, 1.9, '#d9b21c', K.stripe);
    }
    const [a, b] = sp.station,
      h = H((a + b) / 2, z);
    h.box((a + b) / 2, y + 0.9, z - 4.2, b - a, 1.05, 3, '#d8d2c4', K.paving, { foot: true });
    h.box((a + b) / 2, y + 0.9, z + 4.2, b - a, 1.05, 3, '#d8d2c4', K.paving, { foot: true });
    for (let i = 0; i <= 6; i++) {
      const x = mix(a + 0.4, b - 0.4, i / 6);
      for (const s of [-1, 1]) h.box(x, y + 1.9, z + s * 5.5, 0.25, 2.9, 0.25, '#7a5aa8', K.shine);
    }
    const n = 14,
      sh = (s0, s1) => {
        for (let i = 0; i < n; i++) {
          const p = mix(s0, s1, i / n),
            q = mix(s0, s1, (i + 1) / n),
            Y = (t) => y + 4.8 + Math.cos(t * 1.25) * 1.7,
            Z = (t) => z + t * 6.3;
          h.quad(
            [a, Y(q), Z(q)],
            [b, Y(q), Z(q)],
            [b, Y(p), Z(p)],
            [a, Y(p), Z(p)],
            [
              [a, i],
              [b, i],
              [b, i + 1],
              [a, i + 1],
            ],
            '#e6e1d6',
            K.tin,
          );
        }
      };
    sh(-1, -0.34);
    sh(0.34, 1);
    for (const s of [-1, 1])
      h.box((a + b) / 2, 0.17, z + s * (ROAD / 2 + 1.2), 3, y + 1, 1.6, '#8a68b8', K.plaster);
    town.platform = [a, b, y + 1.95, z];
    glow((a + b) / 2, z, 16, '#dfe8ff', 0.5);
  }
  yield;
  /* a block of flats that is never finished: it grows as you go through the town */
  {
    const [x0, z0, x1, z1] = sp.site,
      cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2,
      w = x1 - x0,
      d = z1 - z0;
    town.floors = [];
    for (let f = 0; f < 7; f++) {
      const p = new Heap();
      p.box(cx, 0.2 + f * F, cz, w, 0.28, d, '#b3aa9b', K.raw, { foot: true });
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++) {
          const x = mix(x0 + 0.5, x1 - 0.5, i / 3),
            z = mix(z0 + 0.5, z1 - 0.5, j / 2);
          p.box(x, 0.48 + f * F, z, 0.45, F - 0.28, 0.45, '#a9a091', K.raw);
          for (const o of [-0.12, 0.12]) p.box(x + o, F + f * F, z, 0.03, 1.1, 0.03, '#7d3b20', K.matt);
        }
      if (f < 5) {
        p.wall([x1, z1], [x0, z1], 0.48 + f * F, F + f * F - 1.4, '#a5522f', K.plaster);
        p.wall([x1, z0], [x1, z1], 0.48 + f * F, F + f * F, '#a5522f', K.plaster);
      }
      for (let i = 0; i < 9; i++) {
        const x = mix(x0 - 0.8, x1 + 0.8, i / 8);
        p.put(pole, x, 0.5 + (f + 0.5) * F, z1 + 1.1, 0, [0.9, F, 0.9], '#b08a52', K.matt);
      }
      p.box(cx, 0.3 + (f + 0.55) * F, z1 + 1.1, w + 2, 0.06, 0.06, '#b08a52', K.matt);
      p.box(cx, 0.3 + f * F, z1 + 1.05, w + 2, 0.05, 0.8, '#a07a46', K.matt);
      const m = p.mesh(town.skin.mat, town.skin.depth);
      scene.add(m);
      town.floors.push(m);
    }
    const h = H(cx, cz);
    for (let i = 0; i < 12; i++)
      h.box(x0 - 2 + r() * 3, 0.17, z1 + 1 + r() * 2.4, 0.5, 0.3, 0.3, '#a5522f', K.matt, { yaw: r() * 3 });
    h.put(new T.ConeGeometry(1.8, 1.3, 14), x1 + 1.4, 0.75, z1 - 1, 0, 1, '#c9a870', K.soil);
    town.site = [cx, cz];
  }
  {
    const z = L.z[6][0],
      [x0, , x1] = sp.cinema,
      h = H(x0, z + 6);
    h.flat(x0 - 5, z + 2.2, x1 + 7, z + 13, 0.18, '#c0a27a', K.soil);
    for (const [x, c, w] of [
      [x0 + 2, '#c43c2f', 'Fresh Juice'],
      [x0 + 11, '#2f8f9c', 'Ice Cream'],
      [x1 - 2, '#d9a43a', 'Tender Coconut'],
    ]) {
      h.box(x, 0.55, z + 5, 2.6, 0.9, 1.3, c, K.shine);
      for (const s of [-1, 1]) {
        h.add(
          at(new T.TorusGeometry(0.42, 0.05, 6, 18), 0, 0, 0, 0, Math.PI / 2),
          place(x + s * 1.0, 0.62, z + 5.7, Math.PI / 2),
          '#222',
          K.shine,
        );
        h.put(pole, x + s * 1.1, 2, z + 4.5, 0, [0.7, 1.9, 0.7], '#eee', K.shine);
      }
      h.add(
        new T.BoxGeometry(3.1, 0.05, 2),
        place(x, 2.95, z + 5, 0, 1, 0.12),
        c,
        K.cloth === 20 ? K.tin : K.tin,
      );
      board(h, say(w), x, 1.0 - 0.4, z + 5.68, 2.3, 0.7, 0);
      for (let i = 0; i < 16; i++)
        h.put(
          bulb,
          x - 1 + (i % 8) * 0.28,
          1.55 + (i > 7) * 0.16,
          z + 4.8 + (i > 7) * 0.1,
          0,
          0.13,
          ['#e8801e', '#3a8a3a', '#e8c22a', '#c43c2f'][(i + w.length) % 4],
          K.shine,
        );
      glow(x, z + 6, 7, '#ffd9a0', 0.8);
    }
    town.carts = [x0 + 2, x0 + 11, x1 - 2].map((x) => [x, z + 5]);
  }
  // benches, planters and rangoli in front of the name
  {
    const h2 = (x, z) => H(x, z);
    for (const q of town.letters) {
      const x = q.x + L.W / 2 + L.gap / 2;
      for (const z of [q.oz + 3, q.oz + L.H * 0.5]) {
        if (r() < 0.75) {
          h2(x, z).box(x, 0.17, z, 1.2, 0.5, 1.2, '#cfc6b4', K.raw);
          h2(x, z).flat(x - 0.5, z - 0.5, x + 0.5, z + 0.5, 0.68, '#5a3a24', K.soil);
          plant(h2(x, z), x, 0.45, z, 1.7 + r());
        }
      }
      const kz = q.oz + L.H + 1.3;
      if (r() < 0.7)
        h2(q.x, kz).quad(
          [q.x - 0.9, 0.2, kz + 0.9],
          [q.x + 0.9, 0.2, kz + 0.9],
          [q.x + 0.9, 0.2, kz - 0.9],
          [q.x - 0.9, 0.2, kz - 0.9],
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ],
          '#fff',
          K.kolam,
        );
    }
  }
}
