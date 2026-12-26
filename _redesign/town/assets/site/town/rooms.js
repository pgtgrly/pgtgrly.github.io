/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is under the roofs. A home is furnished the first time somebody lifts its lid.
import { Heap, K, inset, inside, area, V, ball, clamp, rng, TAU, T } from './make.js';
import { beast } from '../kit/life.js';

export function rooms(town) {
  const { lifts, scene, look1: look, pal, busy, skin } = town,
    dome = ball(1, 14, 10),
    wood = '#8a5a34',
    pets = [],
    once = new Set(),
    col = (c) => new T.Color(c);
  const GREY = col('#7d7a7a'),
    GREY2 = col('#5d5a5c'),
    IV = col('#f4efe2');
  // each corner of life takes about three metres. f puts furniture down, p puts people in
  const LIFE = {
    bed: (f, p, c) => {
      f(0, 0, 1.7, 0.4, 2.3, wood);
      f(0, 0.3, 1.6, 0.22, 2.1, c(), K.matt, 0.4);
      f(0, -0.85, 1.2, 0.16, 0.45, '#f8f4ea', K.matt, 0.6);
      f(1.25, -0.8, 0.5, 0.6, 0.5, wood);
      f(1.25, -0.8, 0.22, 0.3, 0.22, '#ffd9a0', K.lamp, 0.6);
      p(-0.1, 0, 0, -1, 'sleep');
      f(-1.25, 0.2, 0.5, 1.9, 1.3, '#b98a5a');
    },
    tv: (f, p, c) => {
      const s = c();
      f(0, 0.75, 2.2, 0.42, 0.9, s);
      f(0, 1.15, 2.2, 0.85, 0.22, s);
      f(0, -1.1, 1.8, 0.5, 0.4, wood);
      f(0, -1.12, 1.5, 0.85, 0.08, '#0c0e12', K.shine, 0.5);
      f(0, -1.07, 1.4, 0.76, 0.02, '#4fb36a', K.lamp, 0.55, 0.9);
      for (const x of [-0.6, 0.1, 0.7]) p(x, 0.62, 0, -1, 'watch', { sit: 1, dy: 0.12 });
      f(0, -0.15, 1.0, 0.3, 0.5, wood);
    },
    meal: (f, p, c) => {
      f(0, 0, 1.7, 0.08, 1.1, wood, K.matt, 0.72);
      f(0, 0, 0.3, 0.72, 0.3, wood);
      for (const [x, z] of [
        [-0.4, 0.2],
        [0.4, 0.2],
        [-0.4, -0.2],
        [0.4, -0.2],
      ])
        f(x, z, 0.3, 0.04, 0.3, '#4d8f3a', K.shine, 0.8);
      f(0, 0, 0.3, 0.2, 0.3, '#c9ced0', K.shine, 0.8);
      for (const s of [-1, 1]) {
        p(s * 1.15, -0.2, -s, 0, 'sip', { sit: 1 });
        p(s * 0.4, s * 0.9, 0, -s, 'sip', { sit: 1 });
      }
    },
    kitchen: (f, p, c) => {
      f(0, -1.1, 2.8, 0.85, 0.6, '#d8d2c4');
      f(0, -1.1, 2.85, 0.06, 0.65, '#3a3634', K.shine, 0.85);
      f(-0.7, -1.1, 0.34, 0.25, 0.34, '#c9ced0', K.shine, 0.92);
      f(0.1, -1.1, 0.4, 0.12, 0.4, '#2a2a2c', K.shine, 0.92);
      f(0.1, -1.1, 0.22, 0.05, 0.22, '#6fb8ff', K.lamp, 0.9);
      f(1.35, -0.2, 0.7, 1.7, 0.7, '#bcd6d8', K.shine);
      for (let i = 0; i < 5; i++)
        f(
          -1.1 + i * 0.3,
          -1.3,
          0.14,
          0.26,
          0.14,
          ['#c43c2f', '#e8b52a', '#3a8a5a', '#8a5a34', '#d56a8c'][i],
          K.shine,
          0.92,
        );
      p(0, -0.45, 0, -1, 'hammer');
      p(-1, 0.5, 0.6, 1, 'chat');
    },
    desk: (f, p, c) => {
      f(0, -0.7, 2.4, 0.07, 0.85, wood, K.matt, 0.72);
      f(-1, -0.7, 0.1, 0.72, 0.7, '#555');
      f(1, -0.7, 0.1, 0.72, 0.7, '#555');
      for (const [x, g] of [
        [-0.62, '#7fe0b0'],
        [0.12, '#8fd0ff'],
        [0.86, '#ffb070'],
      ]) {
        f(x, -0.95, 0.68, 0.44, 0.05, '#101215', K.shine, 0.85);
        f(x, -0.92, 0.62, 0.38, 0.01, g, K.lamp, 0.88, 0.85);
      }
      f(0.6, -0.5, 0.12, 0.14, 0.12, '#f4efe2', K.shine, 0.8);
      p(0, 0, 0, -1, 'type', { sit: 1 });
      f(0, 0.1, 0.5, 0.42, 0.5, '#23262b');
      f(-1.1, 0.7, 0.6, 0.3, 0.5, '#c9a25a', K.matt);
    },
    carrom: (f, p, c) => {
      f(0, 0, 1.15, 0.1, 1.15, wood, K.matt, 0.55);
      f(0, 0, 1.0, 0.02, 1.0, '#e6c78e', K.shine, 0.65);
      f(0, 0, 0.3, 0.55, 0.3, '#444');
      for (let i = 0; i < 9; i++)
        f(
          Math.sin(i * 2.4) * 0.3,
          Math.cos(i * 2.4) * 0.3,
          0.08,
          0.03,
          0.08,
          i % 2 ? '#1c1c1e' : '#f4efe2',
          K.shine,
          0.67,
        );
      for (const [a, b] of [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ])
        p(a * 0.95, b * 0.95, -a, -b, 'browse', { sit: 1 });
    },
    dance: (f, p) => {
      f(0, -1.3, 2.8, 1.9, 0.06, '#bfd8dc', K.glass);
      for (const [a, b] of [
        [-0.8, 0],
        [0, 0.5],
        [0.8, 0],
      ])
        p(a, b, 0, 1, 'dance', { dress: 'sari', legs: pal.BRIGHT[Math.floor(Math.random() * 11)] });
    },
    drums: (f, p) => {
      for (const x of [-0.45, 0.05]) {
        f(x, 0.5, 0.36, 0.36, 0.36, x < 0 ? '#b5522f' : '#c9ced0', K.shine);
        f(x, 0.5, 0.3, 0.03, 0.3, '#efe6d2', K.matt, 0.36);
      }
      p(-0.2, 0, 0, 1, 'paddle', { sit: 1.05 });
      f(0.95, 0.2, 0.3, 1.1, 0.3, wood, K.matt);
      f(0.95, 0.2, 0.55, 0.5, 0.4, '#a5622f', K.shine);
      p(1.2, -0.5, -0.2, 1, 'pray', { sit: 1 });
      f(0, 0.1, 2.8, 0.03, 2.2, '#9a2f3a', K.cloth === 20 ? K.matt : K.matt, 0.02);
    },
    tailor: (f, p, c) => {
      f(0, -0.4, 1.4, 0.06, 0.6, wood, K.matt, 0.72);
      f(0.2, -0.4, 0.5, 0.3, 0.18, '#1c1c1e', K.shine, 0.78);
      f(-0.6, -0.4, 0.06, 0.72, 0.5, '#333');
      f(0.6, -0.4, 0.06, 0.72, 0.5, '#333');
      p(0, 0.3, 0, -1, 'type', { sit: 1 });
      for (let i = 0; i < 8; i++) f(-1.2, -1 + i * 0.28, 0.5, 0.24 + (i % 3) * 0.2, 0.22, c(), K.matt);
      f(1.2, 0.2, 0.1, 1.5, 0.1, '#777');
      f(1.2, 0.2, 0.6, 0.9, 0.3, c(), K.matt, 0.6);
    },
    books: (f, p) => {
      for (const z of [-1.2, 0]) {
        f(0, z, 2.8, 1.7, 0.34, wood);
        for (let y = 0; y < 4; y++)
          for (let i = 0; i < 13; i++)
            f(
              -1.25 + i * 0.21,
              z + 0.15,
              0.15,
              0.3,
              0.1,
              ['#c43c2f', '#2d7a55', '#d99a22', '#2f62a5', '#8a4aa0', '#e8e0cc'][(i * 5 + y * 3) % 6],
              K.shine,
              0.1 + y * 0.42,
            );
      }
      p(-0.6, 0.9, 0.3, 1, 'read');
      p(0.9, 1.0, 0, 1, 'read', { sit: 1 });
    },
    bath: (f, p) => {
      f(0, 0, 1.9, 0.55, 0.95, '#f6f8f8', K.shine);
      f(0, 0, 1.7, 0.04, 0.75, '#7fc4d8', K.shine, 0.55);
      p(-0.45, 0, 1, 0, 'swim', { sit: 1, dy: 0.1 });
      f(0.6, 0.1, 0.16, 0.14, 0.16, '#f2c81e', K.shine, 0.6);
      f(-1.2, -0.9, 0.5, 0.8, 0.5, '#f6f8f8', K.shine);
      f(1.2, -0.9, 0.6, 0.85, 0.45, '#f6f8f8', K.shine);
    },
    cats: (f, p, c, x, z, id) => {
      f(0, -0.9, 2.2, 0.4, 0.8, c());
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4;
        pets.push({
          kind: 'cat',
          x: x + Math.cos(a) * (0.3 + i * 0.12),
          z: z + Math.sin(a) * (0.3 + i * 0.12),
          id,
          a: i * 1.7,
          coat: col(['#1b1a1a', '#d98a3a', '#e8e2d6', '#7a746c'][i % 4]),
          sit: i % 3 === 0 ? 1 : 0,
          s: 1.25,
        });
      }
      f(1.1, 0.8, 0.3, 0.1, 0.3, '#c43c2f', K.shine);
    },
    yoga: (f, p) => {
      for (const x of [-0.7, 0.7]) {
        f(x, 0.2, 0.8, 0.03, 1.8, x < 0 ? '#8a4aa0' : '#2f8f9c', K.matt, 0.02);
        p(x, 0.2, 0, 1, 'yoga');
      }
    },
    jungle: (f, p, c, x, z) => {
      for (let i = 0; i < 12; i++)
        f.plant(
          Math.cos(i * 2.4) * (0.3 + i * 0.1),
          Math.sin(i * 2.4) * (0.3 + i * 0.1),
          0.9 + (i % 4) * 0.3,
        );
      p(0.2, 1.3, 0, -1, 'browse');
    },
    paint: (f, p, c) => {
      f(0, -0.7, 0.08, 1.7, 0.08, wood);
      f(0.5, -0.8, 0.08, 1.7, 0.08, wood);
      f(0.25, -0.68, 1.2, 0.9, 0.05, '#f8f4ea', K.matt, 0.8);
      f(0.1, -0.64, 0.4, 0.4, 0.02, '#e0604a', K.matt, 1.0);
      f(0.5, -0.64, 0.4, 0.3, 0.02, '#3f8fc4', K.matt, 1.1);
      f(0.2, -0.64, 0.7, 0.16, 0.02, '#f0c040', K.matt, 0.88);
      p(0.2, 0.1, 0, -1, 'paddle');
      f(-1, 0.2, 0.5, 0.5, 0.5, wood);
      for (let i = 0; i < 5; i++)
        f(
          -1.1 + (i % 3) * 0.12,
          0.1 + (i > 2) * 0.15,
          0.08,
          0.1,
          0.08,
          ['#c43c2f', '#e8b52a', '#2f62a5', '#3a8a5a', '#fff'][i],
          K.shine,
          0.5,
        );
    },
    gym: (f, p) => {
      f(0, 0, 0.8, 0.22, 1.8, '#23262b', K.shine);
      f(0, -0.85, 0.8, 1.2, 0.08, '#23262b', K.shine);
      f(0, -0.8, 0.5, 0.2, 0.02, '#7fe0b0', K.lamp, 1.0, 0.8);
      p(0, 0.1, 0, -1, 'run', { dy: 0.22 });
      for (const x of [-1.1, 1.1]) {
        f(x, 0.4, 1.0, 0.06, 0.06, '#999', K.shine, 0.3);
        for (const e of [-0.45, 0.45]) f(x + e, 0.4, 0.1, 0.4, 0.4, '#1c1c1e', K.shine, 0.12);
      }
    },
    pong: (f, p) => {
      f(0, 0, 2.3, 0.05, 1.2, '#1f5fa8', K.shine, 0.72);
      f(0, 0, 0.03, 0.18, 1.25, '#fff', K.matt, 0.76);
      for (const x of [-0.9, 0.9]) f(x, 0, 0.06, 0.72, 1, '#444');
      p(-1.55, 0, 1, 0, 'paddle');
      p(1.55, 0, -1, 0, 'paddle');
    },
    party: (f, p) => {
      for (let i = 0; i < 16; i++)
        f(
          -1.05 + (i % 4) * 0.7,
          -1.05 + (i >> 2) * 0.7,
          0.66,
          0.04,
          0.66,
          ['#ff4a6a', '#ffb02a', '#3ad0a0', '#4a8aff'][(i + (i >> 2)) % 4],
          K.lamp,
          0.03,
          0.8,
        );
      for (const [a, b] of [
        [-0.8, -0.5],
        [0.2, -0.8],
        [0.8, 0.2],
        [-0.3, 0.6],
      ])
        p(a, b, Math.sin(a * 9), 1, 'dance');
      f(1.3, -1.3, 0.5, 1.2, 0.5, '#1c1c1e', K.shine);
      f(-1.3, -1.3, 0.5, 1.2, 0.5, '#1c1c1e', K.shine);
    },
    // there is one elephant, and nobody mentions it
    elephant: (f, p, c, x, z, id) => {
      f(0, 0, 2.9, 0.03, 2.9, '#c44b5b', K.matt, 0.02);
      pets.push({ kind: 'elephant', x, z, id, a: 0.5 });
      p(-1.4, 1.1, 0, 1, 'read', { sit: 1 });
    },
    // somebody in this town is building this town
    model: (f, p) => {
      f(0, 0, 2.6, 0.1, 1.7, '#6f8f3c', K.lawn, 0.8);
      for (const x of [-1.1, 1.1]) for (const z of [-0.7, 0.7]) f(x, z, 0.1, 0.8, 0.1, wood);
      'PRANAV'
        .split('')
        .forEach((q, i) =>
          f(
            -0.9 + i * 0.34,
            -0.3,
            0.26,
            0.12,
            0.36,
            ['#d9523f', '#eba42b', '#2f8f6b', '#2a7f9e', '#d56a8c', '#7a62ad'][i],
            K.shine,
            0.9,
          ),
        );
      for (let i = 0; i < 4; i++)
        f(
          -0.9 + i * 0.34,
          0.34,
          0.26,
          0.12,
          0.36,
          ['#e0762c', '#3a78c2', '#c23f5b', '#5e9a3c'][i],
          K.shine,
          0.9,
        );
      f(0, 0.02, 2.5, 0.01, 0.16, '#4a4642', K.matt, 0.905);
      for (let i = 0; i < 7; i++)
        f(-1.1 + i * 0.36, 0.02, 0.09, 0.05, 0.05, i % 2 ? '#f2b705' : '#e9edf0', K.lamp, 0.91);
      p(0, 1.25, 0, -1, 'browse');
      p(1.6, 0, -1, 0, 'browse');
    },
  };
  const names = Object.keys(LIFE).filter((k) => k !== 'elephant' && k !== 'model'),
    WALL = ['#f2e6cc', '#dfe9e2', '#f3d9cf', '#d9e3ee', '#efe2f0', '#f4ecc8'],
    FLOOR = ['#b8aa92', '#a98d78', '#c9bfae', '#93a39a', '#b59a86'],
    RUG = ['#c4574a', '#3f7f8f', '#d9a43a', '#5e8f5a', '#8a6fae', '#d3cbb8', '#c9788f', '#54739c'];
  function furnish(q) {
    const r = rng(q.id * 977 + 3),
      h = new Heap(),
      y = q.floor + 0.04,
      ID = -1,
      c = () =>
        ['#c4574a', '#3f7f8f', '#d9a43a', '#5e8f5a', '#8a6fae', '#e07a4a', '#c9788f', '#3a6fb0'][
          Math.floor(r() * 8)
        ],
      wall = WALL[Math.floor(r() * 6)],
      top = q.h - 0.03,
      solid = inset(q.outer, 0.24),
      holes = q.holes.map((p) => inset(p, -0.24));
    h.slab(solid, holes, y, FLOOR[Math.floor(r() * 5)], K.roof, r(), ID);
    for (const p of [solid, ...holes]) {
      const hole = p !== solid,
        s = Math.sign(area(p)),
        src = hole ? q.holes[holes.indexOf(p)] : q.outer;
      for (let i = 0; i < p.length; i++) {
        let a = p[i],
          b = p[(i + 1) % p.length],
          A = src[i],
          B = src[(i + 1) % p.length];
        if (hole ? s > 0 : s < 0) {
          [a, b] = [b, a];
          [A, B] = [B, A];
        }
        h.wall(b, a, y, top, wall, K.plaster, r(), ID);
        h.quad(
          [A[0], top, A[1]],
          [a[0], top, a[1]],
          [b[0], top, b[1]],
          [B[0], top, B[1]],
          [
            [0, 0],
            [0, 1],
            [1, 1],
            [1, 0],
          ],
          '#fbf6ea',
          K.plaster,
          0,
          ID,
        );
      }
    }
    const xs = solid.map((p) => p[0]),
      zs = solid.map((p) => p[1]),
      x0 = Math.min(...xs),
      x1 = Math.max(...xs),
      z0 = Math.min(...zs),
      z1 = Math.max(...zs),
      fits = (x, z, m) => {
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU,
            X = x + Math.cos(a) * m,
            Z = z + Math.sin(a) * m;
          if (!inside(solid, X, Z) || holes.some((p) => inside(p, X, Z))) return false;
        }
        return true;
      },
      spots = [];
    for (let z = z0 + 1.7; z < z1 - 1.4; z += 0.45)
      for (let x = x0 + 1.7; x < x1 - 1.4; x += 0.45)
        if (fits(x, z, 1.62) && !spots.some((s) => Math.hypot(s[0] - x, s[1] - z) < 3.5)) spots.push([x, z]);
    if (!spots.length) spots.push([(x0 + x1) / 2, (z0 + z1) / 2]);
    const bag = names.slice().sort(() => r() - 0.5),
      kids = [];
    spots.slice(0, 14).forEach(([x, z], i) => {
      let k = bag[i % bag.length];
      if (!once.has('model') && q.letter === 'A' && i === 1) k = 'model';
      else if (!once.has('elephant') && i === 1 && q.id !== 3) k = 'elephant';
      if (k === 'model' || k === 'elephant') once.add(k);
      const f = (a, b, w, hh, d, colour, kind = K.matt, up = 0, seed = 0.8) =>
        h.box(x + a, y + 0.02 + up, z + b, w, hh, d, colour, kind, { seed, id: ID });
      f.plant = (a, b, s) => {
        h.put(town.pot, x + a, y, z + b, 0, s, '#a4492a', K.matt, 0, ID);
        h.put(
          dome,
          x + a,
          y + 0.55 * s,
          z + b,
          r() * 6,
          [0.3 * s, 0.42 * s, 0.3 * s],
          ['#2f5a22', '#406d28', '#567a30'][Math.floor(r() * 3)],
          K.matt,
          0,
          ID,
        );
      };
      h.flat(x - 1.5, z - 1.5, x + 1.5, z + 1.5, y + 0.015, RUG[Math.floor(r() * 8)], K.matt, 0, ID);
      LIFE[k](
        f,
        (a, b, dx, dz, act, o = {}) => {
          const m = {
            ...look(),
            x: x + a,
            y: y + 0.02 + (o.dy || 0),
            z: z + b,
            dx: dx + 0.001,
            dz,
            k: r() * 99,
            act,
            room: q.id,
            ...o,
          };
          busy.push(m);
          kids.push(m);
        },
        c,
        x,
        z,
        q.id,
      );
      for (const [X, Z] of spots.slice(0, i)) {
        const l = Math.hypot(X - x, Z - z);
        if (l > 4.9) continue;
        const mx = (X + x) / 2,
          mz = (Z + z) / 2,
          yaw = -Math.atan2(Z - z, X - x) + Math.PI / 2;
        if (fits(mx, mz, 0.5) && r() < 0.75)
          h.box(mx, y, mz, 2.3, 1.5, 0.12, wall, K.plaster, { yaw, id: ID, topc: '#fbf6ea' });
      }
    });
    const m = h.mesh(skin.mat, skin.depth);
    scene.add(m);
    q.room = m;
    m.visible = false;
  }
  town.furnish = furnish;
  town.crowd = (L, dt, t) => {
    for (const p of pets) {
      if (lifts[p.id * 4] < 1.5 || !town.sees(p.x, p.z, 3)) continue;
      const q = town.homes.find((h) => h.id === p.id),
        P = V(p.x, q.floor + 0.06, p.z);
      if (p.kind === 'cat')
        beast(
          L,
          'cat',
          P,
          Math.cos(p.a + Math.sin(t * 0.2 + p.a) * 0.6),
          Math.sin(p.a + Math.sin(t * 0.2 + p.a) * 0.6),
          {
            size: p.s,
            ph: 0,
            go: 0,
            coat: p.coat,
            sit: p.sit,
            wag: 0.5 + 0.5 * Math.sin(t * 2 + p.a),
            look: Math.sin(t * 0.7 + p.a) * 0.8,
          },
        );
      else {
        const A = (r, u, f) => V(p.x + r, P.y + u, p.z + f),
          s = Math.sin(t * 0.8);
        L.add(A(0, 1.55, -0.55), A(0, 1.6, 0.3), 0.68, 0.72, GREY);
        L.add(A(0, 1.95, 0.95), A(0, 1.85, 1.1), 0.42, 0.4, GREY);
        let a = A(0, 1.7, 1.42);
        for (let i = 1; i < 7; i++) {
          const b = A(s * 0.05 * i, 1.7 - i * 0.2 + (i > 4 ? (i - 4) * 0.16 : 0), 1.42 + 0.1 * i);
          L.add(a, b, 0.17 - i * 0.015, 0.16 - i * 0.015, GREY);
          a = b;
        }
        for (const e of [-1, 1]) {
          L.add(
            A(e * 0.4, 2.05, 0.85),
            A(e * (0.95 + 0.08 * Math.sin(t * 2.2)), 1.75, 0.7),
            0.12,
            0.34,
            GREY2,
          );
          L.add(A(e * 0.18, 1.55, 1.4), A(e * 0.25, 1.35, 1.85), 0.05, 0.02, IV, 0.6);
          L.add(A(e * 0.3, 2.0, 1.32), A(e * 0.3, 2.0, 1.32), 0.05, 0.05, GREY2, 0.9);
          for (const z of [-0.75, 0.45]) L.add(A(e * 0.38, 1.2, z), A(e * 0.38, 0.2, z), 0.24, 0.22, GREY);
        }
        L.add(A(0, 1.5, -1.1), A(s * 0.15, 0.9, -1.3), 0.05, 0.03, GREY2);
      }
    }
  };

  /* lids */
  const open = (town.lidsOpen = new Map());
  town.lift = (q, on = !open.get(q.id), delay = 0) => {
    if (!q.id) return;
    if (on && !q.room) furnish(q);
    open.set(q.id, on);
    q.wait = delay;
    q.vy = q.vy || 0;
  };
  town.every((dt) => {
    for (const [id, on] of open) {
      const q = town.homes.find((h) => h.id === id) || {},
        i = id * 4;
      if (q.wait > 0) {
        q.wait -= dt;
        continue;
      }
      let y = lifts[i];
      if (on) {
        if (y > 130) continue;
        q.vy = Math.min(90, (q.vy || 0) + dt * (y < 1.2 ? 9 : 34));
        y += q.vy * dt;
      } else {
        if (y <= 0) {
          if (q.room) q.room.visible = false;
          open.delete(id);
          continue;
        }
        if (y > 90) {
          y = 90;
          q.vy = 0;
        }
        const v = clamp(y * 2.4, 1.2, 70);
        y = Math.max(0, y - v * dt);
        if (y < 0.02) y = 0;
        q.vy = 0;
      }
      lifts[i] = y;
      lifts[i + 1] = on ? Math.sin(y * 0.09) * Math.min(1, y * 0.1) * 0.6 : 0;
      if (q.room) q.room.visible = y > 0.01;
      town.moved = true;
    }
  });
}
