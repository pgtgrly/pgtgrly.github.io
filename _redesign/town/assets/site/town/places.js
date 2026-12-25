// The places worth stopping at, and the frames the boards hang in.
import { K, Heap, lampLit, place, V, at, ball, can, box, pipe, paint, join, mix, TAU, T } from './make.js';
import { stuff } from '../kit/look.js';
import { painted, drawn } from '../kit/geo.js';
import { bomb, BRAND } from '../kit/studio.js';
import { write, ink } from '../kit/strokes.js';
import { F, ROAD, WORDS } from './plan.js';

const say = (w) => WORDS.indexOf(w);
export function* places(town) {
  const { L, H, home, plant, washing, board, pole, tank, lamps, scene, r, spots: sp } = town,
    S1 = L.z[5][1],
    cyl = can(1, 1, 1, 14),
    dome = ball(1, 18, 12),
    wood = '#7a4b2a';
  const tile = town.look.tile({
    size: 256,
    height: 'h=tf(p,24.)*.03+tf(p,60.)*.012;',
    colour: 'c=mix(vec3(.13,.095,.06),vec3(.34,.27,.2),tf(p,16.));rough=.95;',
    bump: 1,
  });
  town.bark = lampLit(stuff(tile, { map: 'tri', scale: 0.8 }), 'bark');
  const glossy = (town.glossy = lampLit(
      painted({ frag: 'glowC*=uNight*2.4+.35;', key: 'gloss', coat: 0.6 }),
      'gl',
    )),
    show = (town.show = (g, m = glossy, cast = true) => {
      const o = new T.Mesh(g, m);
      o.castShadow = cast;
      o.receiveShadow = true;
      scene.add(o);
      return o;
    });

  /* every board stands on something. The frame is cut to fit its words */
  const look = {
    about: ['#2a2a2c', '#59605f'],
    studio: ['#111215', '#7d2f12'],
    work: ['#e8e4d8', '#8d9498'],
    books: ['#0d3326', '#3d2a18'],
    gantry: ['#d9dfe0', '#9aa3a5'],
  };
  const frame = (id, spec) => {
    let m;
    town.spotsAt[id] = { ...spec, id };
    town.fits[id] = (w, h, b) => {
      if (m) {
        scene.remove(m);
        m.geometry.dispose();
      }
      const p = new Heap(),
        [rim, leg] = look[id],
        base = spec.at[1],
        foot = (spec.foot ?? 0.17) - base,
        n = w > 13 ? 4 : 3;
      p.box(0, -0.3, -0.2, w + 0.62, h + 0.6, 0.3, rim, K.shine);
      for (let i = 0; i < n; i++) {
        const x = mix(-w / 2 + 0.5, w / 2 - 0.5, i / (n - 1)),
          top = h * 0.9;
        if (id === 'gantry' && i && i < n - 1) continue;
        p.box(x, foot, -0.55, 0.24, top - foot, 0.24, leg, K.shine);
        if (id !== 'gantry') {
          p.add(pipe([V(x, foot, -2.6), V(x, top * 0.75, -0.6)], 0.07, 6, 1), place(0, 0, 0), leg, K.shine);
          if (i < n - 1) {
            const x2 = mix(-w / 2 + 0.5, w / 2 - 0.5, (i + 1) / (n - 1));
            p.add(
              pipe([V(x, foot, -0.6), V(x2, Math.min(top, foot + (x2 - x)), -0.6)], 0.045, 5, 1),
              place(0, 0, 0),
              leg,
              K.shine,
            );
          }
        }
      }
      p.box(0, -0.42, 0.25, w + 0.7, 0.08, 0.9, leg, K.tin);
      p.box(0, 0.1, 0.66, w + 0.7, 0.04, 0.04, leg, K.shine);
      const k = Math.max(2, Math.round(w / 4));
      for (let i = 0; i < k; i++) {
        const x = mix(-w / 2 + w / k / 2, w / 2 - w / k / 2, i / (k - 1 || 1));
        p.add(
          pipe([V(x, h + 0.25, -0.1), V(x, h + 0.85, 0.35), V(x, h + 0.8, 1.15)], 0.04, 5, 6),
          place(0, 0, 0),
          leg,
          K.shine,
        );
        p.box(x, h + 0.62, 1.2, 0.5, 0.16, 0.4, '#ffe2b0', K.lamp, { foot: true, seed: 0.4 });
      }
      const y = (b.yaw * Math.PI) / 180,
        q = place(spec.at[0], base, spec.at[2], y);
      m = p.mesh(town.skin.mat, town.skin.depth);
      m.geometry.applyMatrix4(q);
      m.geometry.computeBoundingSphere();
      scene.add(m);
    };
  };
  town.spotsAt = {};
  town.fits = {};
  const glow = (x, z, rad, c = '#ffb765', k = 0.8) => lamps.push([x, z, rad, c, k]);

  /* 1. The coffee stand, by the ground where they play cricket */
  {
    const [x, z] = sp.coffee,
      h = H(x, z);
    for (const [a, b] of [
      [-3, -1.5],
      [3, -1.5],
      [-3, 1.5],
      [3, 1.5],
    ])
      h.put(pole, x + a, 1.6, z + b, 0, [1.1, 2.9, 1.1], '#2d6a80', K.shine);
    h.add(new T.BoxGeometry(7.2, 0.06, 4.6), place(x, 3.05, z + 0.3, 0, 1, 0.14), '#c23a2a', K.tin);
    h.box(x, 0.17, z + 1.1, 5.6, 1.05, 0.8, '#2a86a0', K.plaster, { top: K.shine, topc: '#c9ced0' });
    h.box(x, 0.17, z - 1.4, 6, 2.6, 0.1, '#e8d7b0', K.plaster);
    board(h, say('Filter Coffee'), x, 3.2, z + 2.6, 4.6, 1.15, 0);
    for (let i = 0; i < 3; i++) {
      h.put(cyl, x - 2 + i * 0.75, 1.62, z + 1.1, 0, [0.26, 0.8, 0.26], '#d9b25a', K.shine);
      h.put(dome, x - 2 + i * 0.75, 2.02, z + 1.1, 0, [0.26, 0.12, 0.26], '#d9b25a', K.shine);
      h.box(x - 2 + i * 0.75, 1.4, z + 1.42, 0.05, 0.05, 0.14, '#888', K.shine);
    }
    for (let i = 0; i < 14; i++)
      h.put(
        cyl,
        x + 0.3 + (i % 7) * 0.24,
        1.3,
        z + 0.95 + (i > 6) * 0.26,
        0,
        [0.075, 0.16, 0.075],
        '#dfe3e6',
        K.shine,
      );
    for (let i = 0; i < 5; i++)
      h.put(
        cyl,
        x + 2.3,
        1.36 + i * 0.2,
        z + 1.05,
        0,
        [0.22, 0.16, 0.22],
        ['#c23a2a', '#e8b52a', '#3a8a5a', '#d9d9d2', '#8a5a34'][i],
        K.shine,
      );
    h.box(x - 1.6, 1.3, z - 1.2, 2.2, 1.2, 0.3, wood, K.matt);
    for (let i = 0; i < 18; i++)
      h.box(
        x - 2.5 + (i % 9) * 0.22,
        i > 8 ? 2.0 : 1.5,
        z - 1,
        0.15,
        0.34,
        0.15,
        ['#c23a2a', '#e8b52a', '#3a8a5a', '#d56a8c'][i % 4],
        K.shine,
      );
    town.stools = [
      [-1.7, 3.6],
      [-0.2, 4.1],
      [1.6, 3.7],
      [3.4, 3.9],
    ].map(([a, b]) => [x + a, z + b]);
    for (const [a, b] of town.stools) {
      h.put(cyl, a, 0.42, b, 0, [0.24, 0.06, 0.24], '#b5402a', K.shine);
      h.put(cyl, a, 0.3, b, 0, [0.04, 0.3, 0.04], '#666', K.shine);
    }
    h.put(cyl, x + 3.6, 0.62, z - 0.6, 0, [0.24, 0.9, 0.24], '#c23a2a', K.shine);
    for (let i = 0; i < 3; i++) plant(h, x - 4.2 - i * 0.7, 0.17, z + 2.2, 1.1);
    glow(x, z + 1, 11, '#ffc27a', 1);
    town.coffee = [x, z];
    const g = sp.ground,
      gx = (g[0] + g[2]) / 2 - 2,
      gz = (g[1] + g[3]) / 2 - 1.5,
      l = L.narrow ? 6 : 8.2;
    H(gx, gz).flat(gx - l, gz - 1.4, gx + l, gz + 1.4, 0.19, '#b98d5e', K.soil);
    for (const s of [-1, 1])
      for (const o of [-0.16, 0, 0.16])
        H(gx, gz).box(gx + s * (l - 0.9), 0.19, gz + o, 0.06, 0.85, 0.06, '#f2e3bd', K.matt);
    const rx = (g[2] - g[0]) / 2 - 0.8,
      rz = (g[3] - g[1]) / 2 - 0.7,
      rope = [];
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * TAU;
      rope.push(V((g[0] + g[2]) / 2 + Math.cos(a) * rx, 0.24, (g[1] + g[3]) / 2 + Math.sin(a) * rz));
    }
    H(gx, gz).add(pipe(rope, 0.07, 5, 90, true), place(0, 0, 0), '#f3efe4', K.matt);
    town.pitch2 = { x: gx, z: gz, l: l - 0.9, rx, rz, cx: (g[0] + g[2]) / 2, cz: (g[1] + g[3]) / 2 };
    frame('about', {
      at: [x + (L.narrow ? 0 : 1.5), 5.3, z - 3],
      yaw: 9,
      pitch: 35,
      shift: 0.19,
      rise: -0.09,
    });
  }
  yield;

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
      const X = x0 + 12.2 + i * 1.25,
        Z = z0 + 9.4;
      h.put(st.body, X, y + 0.46, Z, i, 0.46, '#15171c', K.shine);
      h.add(st.fuse, place(X, y + 0.46, Z, i * 1.3, 0.46), '#2a2a2c', K.shine);
      h.add(st.cap, place(X, y + 0.46, Z, i * 1.3, 0.46), '#1b1d22', K.shine);
    }
    for (let i = 0; i < 3; i++) {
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
    const ck = [x0 + 16.6, y + 2.9, z0 + 8.2],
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
    g.add(new T.Mesh(join(P), glossy));
    g.children[0].castShadow = g.children[0].receiveShadow = true;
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
    {
      // the letters are cast up here too: they stand on a lit shelf along the front, and two of them are still drying on the bench
      const sy = y + 1.37,
        sz = z1 - 1.7,
        S = 1.34,
        slot = (i) => V(cx + (i - 2) * 2.55, sy + 0.875 * S, sz);
      h.box(cx - 1.4, y, sz, 16.2, 1.25, 1.7, '#111215', K.shine);
      h.box(cx - 1.4, y + 1.25, sz, 16.5, 0.12, 2, '#ff5a1f', K.shine);
      for (let i = 0; i < 27; i++)
        h.put(dome, cx - 9.4 + i * 0.615, y + 1.1, z1 - 0.8, 0, 0.11, '#ffd9a0', K.lamp, 0.2);
      const bx = x0 + (L.narrow ? 10.3 : 12.4),
        bz = z0 + 6.6,
        bed = (i) => V(bx - 1.3 + i * 2.6, y + 1.05 + 0.4 * S, bz);
      h.box(bx, y + 0.92, bz, 5.6, 0.13, 2.7, '#a9814e', K.matt);
      for (const a of [-2.5, 0, 2.5])
        for (const b of [-1.1, 1.1]) h.box(bx + a, y, bz + b, 0.14, 0.92, 0.14, wood, K.matt);
      for (const [a, b, c] of [
        [-3.3, 1.5, '#f5b21c'],
        [-3.7, 0.8, '#f5b21c'],
        [3.3, 1.7, '#eef5ff'],
        [3.6, 0.9, '#7cc4ee'],
      ]) {
        h.put(cyl, bx + a, y + 0.26, bz + b, 0, [0.3, 0.52, 0.3], '#8f9598', K.tin);
        h.put(cyl, bx + a, y + 0.5, bz + b, 0, [0.27, 0.08, 0.27], c, K.shine);
      }
      for (const [a, b, c, k] of [
        [-2.9, 2.1, '#f5b21c', 0.6],
        [-2.1, 2.4, '#f5b21c', 0.28],
        [3.0, 2.3, '#eef5ff', 0.5],
      ])
        h.put(cyl, bx + a, y + 0.02, bz + b, 0, [k * 1.3, 0.03, k], c, K.shine);
      glow(cx, z1 + 1, 11, '#ffd38a', 0.8);
      const tex = (c, bg, fg) =>
        drawn(128, 128, (x) => {
          const g = x.createLinearGradient(0, 0, 0, 128);
          g.addColorStop(0, bg[0]);
          g.addColorStop(1, bg[1]);
          x.fillStyle = g;
          x.fillRect(0, 0, 128, 128);
          x.fillStyle = 'rgba(255,255,255,.35)';
          x.fillRect(10, 8, 108, 8);
          x.strokeStyle = fg;
          ink(x, write(c), 64, 66, 66, 66, 17);
        });
      town.tiles = [...'CATER'].map((c, i) => {
        const gold = i < 3,
          m = lampLit(
            new T.MeshPhysicalMaterial({
              map: tex(c, gold ? ['#ffd95a', '#f5b21c'] : ['#ffffff', '#dfeefb'], '#13294b'),
              roughness: 0.3,
              clearcoat: 0.6,
            }),
            'tile',
          ),
          e = m.onBeforeCompile;
        m.onBeforeCompile = (s) => {
          e(s);
          s.fragmentShader = s.fragmentShader.replace(
            '#include <emissivemap_fragment>',
            '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uNight*.8;',
          );
        };
        const g = box(1.75, 1.75, 0.8, 0.24, 3),
          p = g.attributes.position,
          uv = new Float32Array(p.count * 2);
        for (let k = 0; k < p.count; k++) {
          uv[k * 2] = p.getX(k) / 1.75 + 0.5;
          uv[k * 2 + 1] = p.getY(k) / 1.75 + 0.5;
        }
        g.setAttribute('uv', new T.BufferAttribute(uv, 2));
        const o = show(g, m);
        o.scale.setScalar(S);
        o.position.copy(i < 3 ? slot(i) : bed(i - 3));
        if (i > 2) o.rotation.x = -Math.PI / 2;
        return o;
      });
      Object.assign(town, { slot, bed, tileSize: S, shelf: { x: cx, y: sy, z: sz } });
      // Fizz
      const fz = [],
        bl = '#2f7fd0';
      fz.push(
        paint(at(ball(0.62, 22, 16), 0, 0.85, 0, 0, 0, 0, [1, 1.28, 0.92]), bl, 0.35),
        paint(at(ball(0.5, 20, 14), 0, 0.8, 0.2, 0, 0, 0, [0.92, 1.25, 0.84]), '#f6fbff', 0.5),
        paint(at(ball(0.45, 20, 14), 0, 1.72, 0.02), bl, 0.35),
        ...[-1, 1].flatMap((s) => [
          paint(at(ball(0.2, 12, 10), s * 0.17, 1.72, 0.28), '#f6fbff', 0.5),
          paint(at(ball(0.075, 10, 8), s * 0.16, 1.76, 0.46), '#10151e', 0.1),
          paint(at(ball(0.2, 10, 8), s * 0.26, 0.1, 0.24, 0, 0, 0, [1, 0.4, 1.5]), '#f39a1e', 0.4),
          paint(at(ball(0.3, 12, 8), s * 0.68, 0.95, 0, 0, 0, s * 0.5, [0.35, 1.2, 0.8]), bl, 0.35),
        ]),
        paint(at(new T.ConeGeometry(0.13, 0.3, 10), 0, 1.62, 0.52, Math.PI / 2), '#f39a1e', 0.3),
      );
      town.fizz = show(join(fz));
      town.fizz.position.set(cx - 8.3, sy, sz);
      town.fizz.scale.setScalar(1.15);
      // the crane that fetches them
      const c = [],
        mx = x1 + 5,
        mz = z0 + 1,
        tall = 23,
        bar = (a, b, q = 0.06) => c.push(paint(pipe([V(...a), V(...b)], q, 4, 1), '#f0b31a', 0.5));
      for (let i = 0; i < 11; i++) {
        const y0 = i * 2.1,
          y1 = y0 + 2.1,
          s = 0.55;
        for (const [a, b] of [
          [-s, -s],
          [s, -s],
          [s, s],
          [-s, s],
        ])
          bar([a, y0, b], [a, y1, b], 0.075);
        bar([-s, y0, s], [s, y1, s]);
        bar([s, y0, -s], [s, y1, s]);
        bar([-s, y0, -s], [s, y0, -s]);
        bar([-s, y0, s], [-s, y1, -s]);
      }
      const mast = show(join(c));
      mast.position.set(mx, 0.1, mz);
      const j = [],
        jb = (a, b, q = 0.055) => j.push(paint(pipe([V(...a), V(...b)], q, 4, 1), '#f0b31a', 0.5));
      for (let i = -4; i < 14; i++) {
        const x = i * 1.35;
        jb([x, 0, -0.45], [x + 1.35, 0, -0.45]);
        jb([x, 0, 0.45], [x + 1.35, 0, 0.45]);
        jb([x, 0.95, 0], [x + 1.35, 0.95, 0]);
        jb([x, 0, -0.45], [x + 0.67, 0.95, 0]);
        jb([x, 0, 0.45], [x + 0.67, 0.95, 0]);
        jb([x + 0.67, 0.95, 0], [x + 1.35, 0, 0.45]);
        jb([x + 0.67, 0.95, 0], [x + 1.35, 0, -0.45]);
      }
      j.push(
        paint(at(new T.BoxGeometry(2, 1.3, 1.2), -5.2, -0.4, 0), '#8f8a80', 0.9),
        paint(at(new T.BoxGeometry(1.3, 1.5, 1.3), 0.3, -0.8, 1.05), '#d9dfe0', 0.3),
        paint(at(new T.BoxGeometry(1.1, 0.7, 0.05), 0.3, -0.55, 1.72), '#10181c', 0.1),
      );
      jb([0, 0, 0], [0, 3, 0], 0.1);
      jb([0, 3, 0], [13, 0.95, 0], 0.03);
      jb([0, 3, 0], [-5, 0.95, 0], 0.03);
      town.jib = show(join(j));
      town.jib.position.set(mx, tall + 0.2, mz);
      const rope = (town.rope = show(paint(can(0.03, 0.03, 1, 5), '#15181a', 0.6))),
        hook = (town.hook = show(
          join([
            paint(at(ball(0.26, 10, 8), 0, 0.1, 0), '#c43c2f', 0.4),
            paint(at(new T.TorusGeometry(0.17, 0.05, 6, 12, 4.4), 0, -0.2, 0), '#222', 0.4, 0.6),
          ]),
        ));
      town.crane = { x: mx, z: mz, y: tall + 0.2 };
    }
  }
  yield;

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
      h.put(dome, mix(x0 - 0.3, x1 + 0.3, i / 39), 4.25, z1 + 4.33, 0, 0.11, '#ffd9a0', K.lamp, 0.2);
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
          dome,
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
    frame('books', { at: [cx, y + 1.5, z1 - 1.1], foot: y, yaw: -7, pitch: 34, shift: -0.16, rise: -0.1 });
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
          dome,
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
