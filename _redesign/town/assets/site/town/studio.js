/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio: a workshop on a roof, under a sign that is not safe.
import { K, place, V, at, ball, can, pipe, paint, join, TAU, T } from './make.js';
import { bomb, BRAND } from '../kit/studio.js';
import { list, tiles } from '../speller.js';
import { F } from './plan.js';
import { shadowInSight } from './spare.js';

export function* studio(town, site) {
  const { L, H, home, plant, washing, scene, r, sp, cyl, bulb, wood, glossy, show, frame, glow } = site;
  /* 2. The studio: a workshop on a roof, under a sign that is not safe */
  {
    const [x0, z0, x1, z1] = sp.studio,
      h = H((x0 + x1) / 2, (z0 + z1) / 2),
      y = 0.17 + 3 * F + 0.1,
      cx = (x0 + x1) / 2;
    home(x0, z0, x1, z1, 3, {
      open: false,
      clear: true,
      colour: '#c9c0ae',
      roofc: '#7f776c',
      shop: [2],
      roof: 'flat',
    });
    const sx = x0 + 4; // the shed
    h.box(sx, y, z0 + 1.6, 6.6, 2.9, 0.12, '#6e8a94', K.tin);
    h.box(sx - 3.3, y, z0 + 3.4, 0.12, 2.9, 3.6, '#6e8a94', K.tin);
    h.box(sx + 3.3, y, z0 + 3.4, 0.12, 2.9, 3.6, '#6e8a94', K.tin);
    h.add(new T.BoxGeometry(7.4, 0.06, 4.8), place(sx, y + 3.1, z0 + 3.6, 0, 1, 0.12), '#c8541c', K.tin);
    h.box(sx, y, z0 + 2.5, 5.4, 0.95, 0.9, wood, K.matt);
    for (let i = 0; i < 16; i++)
      h.box(
        sx - 2.4 + (i % 8) * 0.66,
        y + 1.5 + (i > 7) * 0.55,
        z0 + 1.72,
        0.08 + r() * 0.25,
        0.34,
        0.06,
        ['#c23a2a', '#e8b52a', '#3a8a5a', '#d9d9d2', '#2d5fa8'][i % 5],
        K.shine,
      );
    for (let i = 0; i < 5; i++)
      h.box(sx - 2 + i, y + 0.95, z0 + 2.4, 0.5, 0.38, 0.06, i % 2 ? '#7fe0b0' : '#ff8a3c', K.lamp, {
        seed: 0.8,
      });
    for (const [a, b, c] of [
      [5, 4, '#c23a2a'],
      [5.8, 4.3, '#2d5fa8'],
      [5.2, 5, '#c8c2b0'],
    ])
      h.put(cyl, x0 + a + 3, y + 0.45, z0 + b, 0, [0.32, 0.9, 0.32], c, K.shine);
    for (let i = 0; i < 8; i++)
      h.box(
        x0 + 14.4 + r() * 4,
        y,
        z0 + 1.7 + r() * 2.4,
        0.5 + r() * 0.5,
        0.3 + r() * 0.6,
        0.5 + r() * 0.4,
        ['#a9814e', '#b88f58', '#8f6a3c'][i % 3],
        K.matt,
        { yaw: r() },
      );
    washing(h, x1 - 0.9, z0 + 1, x1 - 0.9, z0 + 11, y, 0);
    for (let i = 0; i < 4; i++) plant(h, x0 + 0.8, y, z0 + 6.6 + i, 0.8);
    glow(cx, z1 + 2, 12);
    glow(sx, z0 + 4, 9, '#ff9a50', 0.9);
    // half-finished things
    const st = bomb({ fine: 0.5 }),
      ast = st.star;
    ast.computeBoundingSphere();
    ast.translate(-ast.boundingSphere.center.x, -ast.boundingSphere.center.y, 0);
    for (const [a, b, k, c, rx, rz] of [
      [11.4, 3.2, 3.4, '#f4f0e6', -0.35, 0.2],
      [7.7, 8.2, 2.4, '#ff5a1f', -Math.PI / 2, 0.5],
      [9.6, 9.8, 1.9, '#f4f0e6', -Math.PI / 2, 0.1],
    ])
      h.add(ast, place(x0 + a, y + (rx < -1 ? 0.2 : 1.05), z0 + b, 0.2, k, rx, rz), c, K.shine);
    for (let i = 0; i < 4; i++) {
      const X = x0 + 7.2 + i * 1.25,
        Z = z0 + 9.2;
      h.put(
        cyl,
        X,
        y + 0.38,
        Z,
        i,
        [0.47, 0.74, 0.47],
        ['#c8541c', '#f0b31a', '#4ba681', '#4798dd'][i],
        K.shine,
      );
      h.put(cyl, X, y + 0.78, Z, i, [0.5, 0.08, 0.5], '#d0d5da', K.shine);
    }
    for (let i = L.narrow ? 3 : 0; i < 3; i++) {
      const X = x0 + 2.2 + i * 1.7,
        Z = z1 - 5.2,
        c = ['#ff5a1f', '#2d5fa8', '#3a8a5a'][i];
      h.box(X, y, Z, 1.1, 2.1, 0.95, c, K.shine);
      h.box(X, y + 1.15, Z + 0.5, 0.84, 0.66, 0.04, ['#8fd0ff', '#7fe0b0', '#ffd77a'][i], K.lamp, {
        seed: 0.9,
      });
      h.box(X, y + 0.92, Z + 0.62, 0.96, 0.1, 0.4, '#16171a', K.shine);
      h.box(X, y + 1.86, Z + 0.5, 0.9, 0.2, 0.05, '#ffe2b0', K.lamp, { seed: 0.6 });
    }
    const face = [
      paint(at(can(1.5, 1.5, 0.2, 40), 0, 0, 0, Math.PI / 2), '#111215', 0.4),
      paint(at(can(1.36, 1.36, 0.24, 40), 0, 0, 0, Math.PI / 2), BRAND.ivory, 0.5, 0, 0.16),
    ];
    for (let i = 0; i < 12; i++) {
      const q = (i / 12) * TAU;
      face.push(
        paint(
          at(
            new T.BoxGeometry(0.08, i % 3 ? 0.16 : 0.3, 0.05),
            Math.sin(q) * 1.14,
            Math.cos(q) * 1.14,
            0.13,
            0,
            0,
            -q,
          ),
          '#111215',
          0.5,
        ),
      );
    }
    const ck = [x0 + (L.narrow ? 15.6 : 13.4), y + 2.9, z0 + 4.6],
      dial = show(join(face));
    dial.position.set(...ck);
    dial.rotation.y = -0.2;
    h.box(ck[0], y, ck[2] - 0.1, 0.3, 1.6, 0.3, '#7d2f12', K.shine);
    town.hands = [
      [0.16, 0.82],
      [0.1, 1.12],
    ].map(([w, l], i) => {
      const o = show(
        paint(
          at(new T.BoxGeometry(w, l, 0.05), 0, l / 2 - 0.12, 0.16 + i * 0.05),
          i ? '#ff5a1f' : '#111215',
          0.4,
        ),
      );
      o.position.set(...ck);
      o.rotation.y = -0.2;
      return o;
    });
    frame('studio', {
      at: [cx, y + (L.narrow ? 4.2 : 4.4), z0 + 1.2],
      foot: y,
      yaw: -13,
      pitch: 33,
      scale: 32,
      phone: 18,
      shift: -0.2,
      rise: -0.19,
    });
    // the sign itself: the studio's mark, in enamel, with bulbs round it
    const g = (town.sign = new T.Group()),
      D = 2.7,
      a = bomb({ fine: 0.8 }),
      P = [
        paint(at(can(D + 0.32, D + 0.32, 0.3, 56), 0, 0, -0.16, Math.PI / 2), BRAND.ivory, 0.35),
        paint(at(can(D, D, 0.34, 56), 0, 0, -0.12, Math.PI / 2), BRAND.orange, 0.3),
      ],
      k = 1.48,
      ox = -0.32,
      oy = -0.36,
      put = (q, c, ro, me = 0, gl = 0) => {
        q.scale(k, k, k * 0.62);
        q.translate(ox, oy, 0.2);
        return paint(q, c, ro, me, gl);
      };
    P.push(
      put(a.body, '#16181d', 0.16),
      put(a.cap, '#1b1d22', 0.2),
      put(a.fuse, '#1a1a1c', 0.5),
      put(a.crack, BRAND.ivory, 0.5),
      paint(at(ball(0.2, 10, 8), ox - 0.62, oy + 0.72, 0.98, 0, 0, 0.6, [1, 0.45, 0.5]), '#4a4e59', 0.2),
    );
    const star = put(a.star, '#fff6e0', 0.4, 0, 0.9);
    star.computeBoundingSphere();
    town.spark = star.boundingSphere.center.clone();
    P.push(star);
    for (let i = 0; i < 26; i++) {
      const q = (i / 26) * TAU;
      P.push(
        paint(
          at(ball(0.09, 8, 6), Math.cos(q) * (D + 0.16), Math.sin(q) * (D + 0.16), 0.06),
          '#ffd9a0',
          0.3,
          0,
          1,
        ),
      );
    }
    g.add(shadowInSight(new T.Mesh(join(P), glossy)));
    g.children[0].castShadow = g.children[0].receiveShadow = true;
    // The other side of the sign is a wind wheel made of folded sheet metal.
    const blades = [paint(at(ball(0.36, 14, 10), 0, 0, 0.35), '#ee8a23', 0.23)];
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8;
      const spoke = pipe([V(), V(0, 2.46, 0)], 0.07, 5, 1).rotateZ(a);
      const blade = at(new T.BoxGeometry(1.06, 1.46, 0.1), 0, 2.08, 0, 0, -0.54, 0).rotateZ(a);
      const tip = at(new T.BoxGeometry(1.1, 0.14, 0.14), 0, 2.71, 0, 0, -0.54, 0).rotateZ(a);
      blades.push(
        paint(spoke, '#5e4026', 0.4),
        paint(blade, i % 2 ? '#f9eac6' : '#d54a1d', 0.24),
        paint(tip, '#f9cc47', 0.25, 0, 0.46),
      );
    }
    const wheel = (town.wheel = show(join(blades)));
    wheel.visible = false;
    g.add(wheel);
    scene.add(g);
    const big = L.narrow ? 1 : 1.32;
    g.scale.setScalar(big);
    town.signBig = big;
    town.signAt = L.narrow ? [cx + 5.2, y + 4.6, z0 + 8] : [x1 + 3.2, y + 4.6, z0 + 7];
    g.position.set(...town.signAt);
    g.rotation.y = (-13 * Math.PI) / 180;
    const [bx, by, bz] = town.signAt;
    for (const s of [-1.5, 1.5]) {
      h.add(
        pipe([V(Math.min(bx + s, x1 - 0.4), y, bz - 0.6), V(bx + s * 0.8, by + 1.6, bz - 0.5)], 0.09, 6, 1),
        place(0, 0, 0),
        '#7d2f12',
        K.shine,
      );
      h.add(
        pipe([V(Math.min(bx + s, x1 - 0.4), y, bz - 2.6), V(bx + s * 0.8, by, bz - 0.5)], 0.07, 6, 1),
        place(0, 0, 0),
        '#7d2f12',
        K.shine,
      );
    }
    for (let i = 0; i < 4; i++)
      h.add(
        pipe(
          [
            V(Math.min(x1 - 0.4, bx - 1.5 + (i % 2) * 3), y + i * 1.1, bz - 0.6),
            V(Math.min(x1 - 0.2, bx + 1.5 - (i % 2) * 3), y + 1.1 + i * 1.1, bz - 0.55),
          ],
          0.05,
          5,
          1,
        ),
        place(0, 0, 0),
        '#7d2f12',
        K.shine,
      );
    town.studioRoof = y;
    // the lit shelf along the front, where the letters stand, and the bench where the late ones are still drying
    const shelf = { x: cx, y: y + 1.37, z: z1 - 1.7 };
    h.box(cx, y, shelf.z, 19.2, 1.25, 1.7, '#111215', K.shine);
    h.box(cx, y + 1.25, shelf.z, 19.5, 0.12, 2, '#ff5a1f', K.shine);
    for (let i = 0; i < 31; i++)
      h.put(bulb, cx - 9.3 + i * 0.62, y + 1.1, z1 - 0.8, 0, 0.11, '#ffd9a0', K.lamp, 0.2);
    const late = tiles.filter((t) => t.late).length;
    const most = L.narrow ? 11 : 13; // as wide as a word may get
    const size = Math.min(1.15, most / (1.9 * Math.max(1, tiles.length)));
    const gap = 1.9 * size;
    const across = Math.max(2, late);
    const bench = { x: x0 + (L.narrow ? 10.6 : 9.2), y: y + 1.05, z: z0 + 6.4 };
    const wide = across * gap + 0.6;
    h.box(bench.x, y + 0.92, bench.z, wide, 0.13, 2.5, '#a9814e', K.matt);
    for (const i of [-1, 0, 1])
      for (const b of [-1, 1])
        h.box(bench.x + i * (wide / 2 - 0.2), y, bench.z + b, 0.14, 0.92, 0.14, wood, K.matt);
    for (const [i, b, c] of [
      [-1, 1.5, '#f5b21c'],
      [-1.14, 0.8, '#f5b21c'],
      [1, 1.7, '#eef5ff'],
      [1.12, 0.9, '#7cc4ee'],
    ]) {
      const x = bench.x + i * (wide / 2 + 0.3);
      h.put(cyl, x, y + 0.26, bench.z + b, 0, [0.3, 0.52, 0.3], '#8f9598', K.tin);
      h.put(cyl, x, y + 0.5, bench.z + b, 0, [0.27, 0.08, 0.27], c, K.shine);
      h.put(cyl, x + 0.3 * i, y + 0.02, bench.z + b + 0.6, 0, [0.6, 0.03, 0.4], c, K.shine);
    }
    glow(cx, z1 + 1, 11, '#ffd38a', 0.8);
    glow(cx, z1 - 5, 10, '#ffd9a0', 0.95); // the string of bulbs lights those behind it too
    const word = cx - (L.narrow ? 2 : 1.2); // the middle of the whole word
    const slot = (i) => V(word + (i - (tiles.length - 1) / 2) * gap, shelf.y + 0.875 * size, shelf.z);
    const lying = (i) =>
      V(
        bench.x + ((i % across) - (across - 1) / 2) * gap,
        bench.y + (0.4 + 0.82 * Math.floor(i / across)) * size,
        bench.z,
      );
    town.stage = {
      shelf,
      bench,
      size,
      slot,
      lying,
      late,
      guest: V(cx - (L.narrow ? 8.5 : 8.7), shelf.y, shelf.z),
      sign: V(cx - 2, shelf.y, shelf.z - 0.2),
      crane: { x: x1 + 5, z: z0 + 1, y: 23.2 },
      botch: V(cx + (L.narrow ? -5.6 : 4.9), y, z1 - 4.9),
      // Fetch waits where the missing letters will stand; when they come he makes room
      wait: late && late < tiles.length ? slot(tiles.length - (late + 1) / 2).setY(shelf.y) : null,
      room: V(cx + (L.narrow ? 5.2 : 7.7), shelf.y, shelf.z),
      hide: V(cx + (L.narrow ? -8.4 : 8.3), y, z1 - 5.6),
    };
    // with nothing to spell and no app to show, the shelf holds what the studio is known for
    if (!list.length)
      for (let i = 0; i < 5; i++) {
        const X = cx - 6.4 + i * 2.7;
        h.put(st.body, X, shelf.y + 0.95, shelf.z, i, 0.95, '#15171c', K.shine);
        h.add(st.fuse, place(X, shelf.y + 0.95, shelf.z, i * 0.4 - 0.8, 0.95), '#2a2a2c', K.shine);
        h.add(st.cap, place(X, shelf.y + 0.95, shelf.z, i * 0.4 - 0.8, 0.95), '#1b1d22', K.shine);
      }
  }
  yield;
}
