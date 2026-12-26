/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The other places worth stopping at: cinema, office, bookshop, road sign.
import { K, place, at, can, mix, T } from './make.js';
import { F, ROAD } from './plan.js';

export function* others(town, site) {
  const { L, H, home, plant, pole, r, sp, cyl, bulb, wood, frame, glow } = site;
  /* 3. The cinema */
  {
    const [x0, z0, x1, z1] = sp.cinema,
      h = H((x0 + x1) / 2, (z0 + z1) / 2),
      cx = (x0 + x1) / 2,
      top = 13.5;
    h.wall([x0, z0], [x1, z0], 0.17, top, '#e9c9a0', K.plaster, 0.3);
    h.wall([x1, z0], [x1, z1], 0.17, top, '#e2b98c', K.wall, 0.31, 0, 6, 4);
    h.wall([x1, z1], [x0, z1], 0.17, top, '#e9c9a0', K.plaster, 0.3);
    h.wall([x0, z1], [x0, z0], 0.17, top, '#e2b98c', K.wall, 0.31, 0, 6, 4);
    town.lid(
      h,
      [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ],
      [],
      top,
      '#a49c8d',
      '#c4472e',
      0,
      0.4,
    );
    town.homes.push({
      x: cx,
      z: (z0 + z1) / 2,
      outer: [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ],
      holes: [],
      h: top,
      id: 0,
    });
    for (let i = 0; i < 9; i++) {
      const x = mix(x0 + 1, x1 - 1, i / 8);
      if (Math.abs(x - cx) < 8.5 && i !== 4) continue;
      h.box(x, 0.17, z1 + 0.3, 0.5, top + 1.4 - Math.abs(i - 4) * 0.1, 0.6, '#c4472e', K.plaster);
    }
    h.box(cx, 4, z1 + 2.1, x1 - x0 + 1, 0.5, 4.4, '#c4472e', K.shine, { foot: true });
    for (let i = 0; i < 40; i++)
      h.put(bulb, mix(x0 - 0.3, x1 + 0.3, i / 39), 4.25, z1 + 4.33, 0, 0.11, '#ffd9a0', K.lamp, 0.2);
    for (const x of [x0 + 1, cx - 5, cx + 5, x1 - 1])
      h.put(cyl, x, 2.1, z1 + 3.6, 0, [0.18, 3.9, 0.18], '#d8d2c4', K.shine);
    h.box(cx, 0.17, z1 + 0.1, 12, 3.4, 0.2, '#2a1c14', K.shop, { across: 4, up: 1 });
    for (let i = 0; i < 6; i++)
      h.box(
        cx - 10 + i * 4,
        1.0,
        z1 + 0.16,
        1.7,
        2.3,
        0.1,
        ['#c43c2f', '#2d7a55', '#d99a22', '#2f62a5', '#8a4aa0', '#d56a8c'][i],
        K.shine,
      );
    for (let i = 0; i < 3; i++) h.box(cx - 3 + i * 3, 0.17, z1 + 1, 1.2, 1.1, 0.7, '#d8d2c4', K.shine);
    glow(cx, z1 + 5, 15, '#ffc27a', 1.1);
    glow(cx - 8, z1 + 4, 8, '#ff7a50', 0.6);
    glow(cx + 8, z1 + 4, 8, '#7ab8ff', 0.5);
    // a sunburst over the door, in bulbs, where the film's name used to be
    for (let i = 0; i < 13; i++) {
      const a = (i / 12) * Math.PI,
        l = i % 2 ? 6.2 : 7.6;
      h.add(
        new T.BoxGeometry(l, 0.5, 0.16),
        place(
          cx + Math.cos(a) * (l / 2 + 1.7),
          5.1 + Math.sin(a) * (l / 2 + 1.7) * 0.92,
          z1 + 0.3,
          0,
          1,
          0,
          a,
        ),
        i % 2 ? '#e8b52a' : '#c4472e',
        K.shine,
      );
      for (let j = 0; j < 5; j++) {
        const q = 2.6 + (j * l) / 5.2;
        h.put(
          bulb,
          cx + Math.cos(a) * q,
          5.1 + Math.sin(a) * q * 0.92,
          z1 + 0.42,
          0,
          0.1,
          '#ffd9a0',
          K.lamp,
          0.2,
        );
      }
    }
    h.add(at(can(1.6, 1.6, 0.3, 30), 0, 0, 0, Math.PI / 2), place(cx, 5.2, z1 + 0.35), '#e8b52a', K.shine);
  }
  yield;
  /* 4. The office */
  {
    const [x0, z0, x1, z1] = sp.work,
      h = H((x0 + x1) / 2, (z0 + z1) / 2),
      cx = (x0 + x1) / 2,
      top = 21,
      P = [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ];
    for (let i = 0; i < 4; i++) {
      const a = P[i],
        b = P[(i + 1) % 4],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      h.wall(a, b, 0.17, top, '#ffffff', K.glass, 0.2 + i * 0.1, 0, Math.round(l / 1.6), 7);
    }
    for (let f = 1; f < 7; f++)
      h.box(cx, 0.17 + f * 2.98, (z0 + z1) / 2, x1 - x0 + 0.5, 0.16, z1 - z0 + 0.5, '#e4e2da', K.plaster, {
        foot: true,
      });
    town.lid(h, P, [], top, '#8f9a94', '#e4e2da', 0, 0.7);
    for (let i = 0; i < 4; i++) {
      h.box(x0 + 4 + i * 5, top + 0.1, z0 + 3.4, 2.6, 1.5, 2, '#c9ced0', K.shine);
      h.put(cyl, x0 + 4 + i * 5, top + 1.65, z0 + 3.4, 0, [0.7, 0.12, 0.7], '#3a4044', K.shine);
    }
    h.flat(x0 + 1, z1 - 3.2, x1 - 1, z1 - 0.8, top + 0.16, '#5d7f34', K.lawn);
    for (let i = 0; i < 12; i++) plant(h, x0 + 2 + i * 2.1, top + 0.14, z1 - 2, 1.2 + r());
    h.flat(x0 - 2, z1 + 1, x1 + 2, L.A1 - 2.2, 0.18, '#6f8f3c', K.lawn);
    h.flat(cx - 1.6, z1, cx + 1.6, L.A1 - 2, 0.19, '#cdb99c', K.paving);
    town.desks = [];
    for (const [a, b] of [
      [-9.5, 7.2],
      [-5.6, 8.6],
      [5.4, 8.4],
      [9.4, 7.1],
    ]) {
      const x = cx + a,
        z = z1 + b;
      h.put(cyl, x, 0.95, z, 0, [0.75, 0.06, 0.75], '#e8e4d8', K.shine);
      h.put(cyl, x, 0.55, z, 0, [0.06, 0.8, 0.06], '#777', K.shine);
      h.put(pole, x, 1.9, z, 0, [0.8, 2.6, 0.8], '#ddd', K.shine);
      h.add(
        new T.ConeGeometry(1.7, 0.7, 8, 1),
        place(x, 3.2, z, 0.3),
        ['#e07a2a', '#2f8f9c', '#d9b52a', '#c44b5b'][town.desks.length],
        K.matt,
      );
      town.desks.push([x, z]);
    }
    h.box(cx, 0.17, L.A1 - 1.7, 6, 0.1, 1.2, '#c9c2b4', K.raw);
    for (const s of [-2.8, 2.8]) h.put(pole, cx + s, 1.5, L.A1 - 1.9, 0, [1, 2.7, 1], '#3a6f9c', K.shine);
    h.box(cx, 2.85, L.A1 - 1.6, 6.6, 0.12, 1.9, '#2a62b5', K.shine, { foot: true });
    h.box(cx, 0.5, L.A1 - 1.9, 5, 0.08, 0.45, '#c9ced0', K.shine);
    glow(cx, L.A1 - 1.6, 9, '#cfe0ff', 0.8);
    glow(cx - 9, z1 + 7, 9, '#ffd9a0', 0.7);
    glow(cx + 9, z1 + 7, 9, '#ffd9a0', 0.7);
    town.stopAt = [cx, L.A1 - 1.2];
    for (const s of [-1, 1]) town.trees.push([cx + s * 15.4, z1 + 6, s > 0 ? 0 : 3, 0.85]);
    frame('work', {
      at: [cx + (L.narrow ? 0 : 3), 4.3, z1 + 2.2],
      yaw: 12,
      pitch: 32,
      shift: 0.16,
      rise: -0.06,
    });
  }
  yield;
  /* 5. The bookshop */
  {
    const [x0, z0, x1, z1] = sp.books,
      cx = (x0 + x1) / 2,
      h = H(cx, z1);
    home(x0, z0, x1, z1, 2, {
      open: true,
      clear: true,
      colour: '#e3b04b',
      roof: 'flat',
      shop: [2],
      roofc: '#99503d',
      names: ['Old Paper Mart', 'Books', 'Books', 'Stationery', 'Typing', 'Chai'],
    });
    const y = 0.17 + 2 * F + 0.1;
    town.bookTables = [];
    for (const [a, b] of [
      [-6.6, 1.5],
      [-2.4, 1.6],
      [2.2, 1.5],
      [6.4, 1.6],
    ]) {
      const x = cx + a,
        z = z1 + b;
      h.box(x, 0.17, z, 2.7, 0.8, 0.95, wood, K.matt);
      for (let i = 0; i < 26; i++) {
        const c = ['#c43c2f', '#2d7a55', '#d99a22', '#2f62a5', '#8a4aa0', '#e8e0cc', '#1c1c1e', '#d56a8c'][
          Math.floor(r() * 8)
        ];
        h.box(
          x - 1.2 + (i % 9) * 0.29,
          0.97 + Math.floor(i / 18) * 0.1,
          z - 0.28 + (Math.floor(i / 9) % 2) * 0.42,
          0.24,
          0.07 + r() * 0.16,
          0.34,
          c,
          K.shine,
          { yaw: (r() - 0.5) * 0.3 },
        );
      }
      town.bookTables.push([x, z]);
    }
    for (let i = 0; i < 9; i++)
      h.box(
        x0 - 1.4 + (r() - 0.5) * 0.3,
        0.17 + i * 0.17,
        z1 - 1.5 + (r() - 0.5) * 0.3,
        0.8,
        0.16,
        0.6,
        ['#c43c2f', '#2d7a55', '#d99a22', '#2f62a5', '#8a4aa0'][i % 5],
        K.shine,
        { yaw: r() * 0.5 },
      );
    glow(cx, z1 + 2, 13, '#ffc27a', 1);
    for (const s of [-1, 1]) town.trees.push([cx + s * 12.4, z1 + 1, 1, 1.02]);
    plant(h, x0 - 0.8, 0.17, z1 + 0.6, 1.5);
    plant(h, x1 + 0.8, 0.17, z1 + 0.6, 1.6);
    frame('books', { at: [cx, y + 1.5, z1 - 1.1], foot: y, yaw: -7, pitch: 34, shift: 0.03, rise: -0.06 });
  }
  /* 6. The big road sign */
  {
    const [x, z] = sp.gantry;
    for (const s of [-1, 1]) {
      H(x, z).box(x + s * (ROAD / 2 + 1.1), 0.1, z - 0.5, 0.8, 0.5, 0.8, '#8f8a80', K.raw);
      glow(x + s * 4, z + 3, 9, '#cfe0ff', 0.7);
    }
    frame('gantry', { at: [x, 6.2, z], foot: 0.2, yaw: 0, pitch: 36, shift: -0.13, rise: -0.12 });
  }
  yield;
}
