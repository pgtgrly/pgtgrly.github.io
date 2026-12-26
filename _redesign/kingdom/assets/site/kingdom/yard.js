/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What turns and rolls: carts, cranes, the mill, the clock, the lighthouse, the fountain, the belt of letter tiles and a sledge.
import { clamp, mix, smooth, TAU } from '../kit/shape.js';
import { U, hex, heightAt, groundAt } from './engine.js';
import { V, C, CLOTHES } from './colours.js';

export function wheels(life, dt, t, near) {
  const p = life.pen,
    w = life.w;
  for (const [i, c] of life.land.carts.entries()) {
    const q = c.p;
    if (dt) {
      c.s += c.v * dt;
      if (c.s < 0 || c.s > q.len) {
        c.v *= -1;
        c.s = clamp(c.s, 0, q.len);
      }
    }
    const [x, z, a] = life.along(q, c.s, 0.28 * Math.sign(c.v));
    if (!near(x, z) || w.born(x, z) < 1.7) continue;
    const y = groundAt(x, z);
    if (y < 0.2) continue;
    const ry = a + (c.v < 0 ? Math.PI : 0),
      g = t * 6 * Math.abs(c.v);
    c.y = c.y == null || Math.abs(c.y - y) > 2 ? y : c.y + (y - c.y) * 0.2;
    c.ry =
      c.ry == null
        ? ry
        : c.ry + Math.atan2(Math.sin(ry - c.ry), Math.cos(ry - c.ry)) * Math.min(1, dt * 5 || 1);
    p.at(x, c.y, z, c.ry, 1);
    const fur = [hex('#a08472'), hex('#8d8fa3'), hex('#6d4c3d'), hex('#c9a27c')][i % 4];
    p.put('puff', 0, 0.62 + 0.02 * Math.sin(g * 2), 1.35, 0.46, 0.46, 0.95, fur, 20)
      .put('bead', 0, 0.98, 1.86, 0.26, 0.32, 0.46, fur, 20)
      .put('bead', 0, 0.9, 2.06, 0.2, 0.2, 0.22, C.cream, 20)
      .put('box', 0, 0.74, 1.78, 0.16, 0.3, 0.18, fur, 20);
    for (const s of [-1, 1]) {
      p.put('cone', s * 0.09, 1.08, 1.74, 0.1, 0.3, 0.1, fur, 20);
      for (const e of [1.05, 1.62])
        p.put(
          'can',
          s * 0.14,
          0,
          e + 0.1 * Math.sin(g + (s > 0 ? 0 : Math.PI) + e * 4),
          0.1,
          0.5,
          0.1,
          fur,
          20,
        );
      p.put('box', s * 0.3, 0.5, 0.95, 0.05, 0.05, 1.1, C.darkwood, 6);
      for (const e of [-0.42]) {
        p.put('can', s * 0.56, 0.34, e, 0.68, 0.08, 0.68, C.darkwood, 6, 0, g, Math.PI / 2);
        p.put('can', s * 0.6, 0.34, e, 0.2, 0.1, 0.2, C.gold, 2, 0, 0, Math.PI / 2);
        p.put('box', s * 0.61, 0.34, e, 0.04, 0.3, 0.07, C.wood, 6, 0, g).put(
          'box',
          s * 0.61,
          0.34,
          e,
          0.04,
          0.3,
          0.07,
          C.wood,
          6,
          0,
          g + Math.PI,
        );
      }
      p.put('box', s * 0.46, 0.52, -0.35, 0.06, 0.34, 1.5, C.wood, 6);
    }
    p.put('box', 0, 0.46, -0.35, 0.96, 0.08, 1.5, C.wood, 6);
    if (c.load === 0)
      for (let k = 0; k < 4; k++)
        p.put(
          'can',
          ((k % 2) - 0.5) * 0.44,
          0.54,
          -0.65 + (k >> 1) * 0.5,
          0.42,
          0.56,
          0.42,
          hex('#a8683f'),
          6,
        ).put('can', ((k % 2) - 0.5) * 0.44, 0.7, -0.65 + (k >> 1) * 0.5, 0.45, 0.07, 0.45, C.soot, 2);
    else if (c.load === 1)
      p.put('puff', 0, 0.82, -0.4, 1.05, 0.9, 1.4, hex('#ecc354'), 7).put(
        'puff',
        0.1,
        1.16,
        -0.5,
        0.7,
        0.5,
        0.9,
        hex('#f6d876'),
        7,
      );
    else if (c.load === 2)
      for (let k = 0; k < 5; k++)
        p.put(
          'box',
          ((k % 2) - 0.5) * 0.44,
          0.54 + (k > 3 ? 0.42 : 0),
          -0.72 + ((k % 4) >> 1) * 0.5,
          0.42,
          0.42,
          0.42,
          k % 3 ? C.cream : C.gold,
          11,
          k * 0.2,
        );
    else
      for (let k = 0; k < 9; k++)
        p.put(
          'bead',
          ((k % 3) - 1) * 0.27,
          0.7 + (k > 5 ? 0.16 : 0),
          -0.8 + ((k / 3) | 0) * 0.32,
          0.34,
          0.3,
          0.34,
          k % 2 ? hex('#ff8a3c') : hex('#f5a53c'),
          2,
        );
    p.put('who', 0, 0.58, 0.42, 1.05, 1.05, 1.05, CLOTHES[(i * 3 + 1) % 8], 20, 0, 0, 0, 30, (i * 0.3) % 1)
      .put('can', 0, 1.46, 0.42, 0.5, 0.05, 0.5, hex('#f0cf7a'), 2)
      .put('can', 0, 1.49, 0.42, 0.27, 0.14, 0.27, hex('#f0cf7a'), 2);
    p.home();
    if (dt && life.r() < dt * 3) life.puff(x, y + 0.1, z, { s: 0.22, c: C.wool, life: 0.7, v: V(0, 0.4, 0) });
  }
  for (const c of life.land.cranes) {
    if (!near(c.x, c.z)) continue;
    const on = clamp((w.age(c.id) - c.t) / 0.3);
    if (!on) continue;
    const h = c.h * on,
      k = 0.5 + 0.5 * Math.sin(t * 0.35 + c.ph),
      a = mix(c.a0, c.a1, smooth(0, 1, k)),
      drop = 1.2 + (h - 2.6) * (0.5 + 0.5 * Math.sin(t * 0.7 + c.ph * 2)) * 0.7,
      L = hex('#c98d52');
    p.put('box', c.x, c.y, c.z, 1.5, 0.3, 1.5, C.wood, 6).put('box', c.x, c.y, c.z, 0.34, h, 0.34, L, 6);
    for (const [i, j] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      life.rod([c.x + i * 0.7, c.y + 0.2, c.z + j * 0.7], [c.x, c.y + 2, c.z], 0.12, C.wood, 6);
    p.at(c.x, c.y + h, c.z, a);
    p.put('box', 0, 0, c.r / 2 - 0.6, 0.26, 0.26, c.r + 1.4, L, 6)
      .put('box', 0, 0, 0, 0.22, 1.2, 0.22, L, 6)
      .put('box', 0, -0.34, -1.1, 0.7, 0.6, 0.5, C.grey, 3)
      .put('can', 0, 0.1, c.r, 0.3, 0.14, 0.3, C.darkwood, 6, 0, 0, Math.PI / 2)
      .put('box', 0, -drop, c.r, 0.04, drop, 0.04, C.cream, 2)
      .put('box', 0, -drop - 0.7, c.r, 0.8, 0.7, 0.8, hex(c.c), c.crate ? 6 : 3);
    p.home();
    life.rod(
      [c.x, c.y + h + 1.15, c.z],
      [c.x + Math.sin(a) * (c.r - 0.4), c.y + h + 0.25, c.z + Math.cos(a) * (c.r - 0.4)],
      0.05,
      C.cream,
    );
    life.rod(
      [c.x, c.y + h + 1.15, c.z],
      [c.x - Math.sin(a) * 1.1, c.y + h + 0.25, c.z - Math.cos(a) * 1.1],
      0.05,
      C.cream,
    );
  }
}

// the thump of each storey, the fountain, the belt, the sledge
export function yard(life, dt, t, near) {
  const S = life.land.spots,
    p = life.pen,
    w = life.w,
    r = life.r;
  for (const h of life.thuds)
    if (!h.done) {
      const [id, at, x, y, z, q] = h.a,
        a = w.age(id);
      if (a < at) continue;
      h.done = true;
      if (a > at + 1 || !dt) continue;
      for (let i = 0; i < 12; i++) {
        const e = (i / 12) * TAU;
        life.puff(x + Math.cos(e) * q, y + 0.2, z + Math.sin(e) * q, {
          v: V(Math.cos(e) * 2.4, 0.7 + r(), Math.sin(e) * 2.4),
          s: 0.5 + r() * 0.5,
          c: C.wool,
          life: 0.7 + r() * 0.5,
        });
      }
      life.cheer(x, z, 9);
    }
  if (S.water && dt && near(S.water[0], S.water[2]) && w.age(0) > 1.8 && r() < dt * 26) {
    const a = r() * TAU;
    life.puff(...S.water, {
      v: V(Math.cos(a) * 1.1, 2.6, Math.sin(a) * 1.1),
      s: 0.17,
      c: r() < 0.5 ? C.white : C.sky,
      life: 0.75,
      g: -8,
      grow: 0,
      kind: 2,
    });
  }
  if (S.belt && near(S.belt[0], S.belt[2]) && w.age(1) > 1.5)
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.16 + i / 4) % 1;
      p.put(
        'box',
        S.belt[0],
        S.belt[1] + (k > 0.94 ? -(k - 0.94) * 6 : 0),
        mix(S.belt[2], S.belt[3], k),
        0.54,
        0.54,
        0.54,
        i % 2 ? C.gold : C.cream,
        11,
      );
    }
  if (S.sled && near(...S.sled[0]) && w.age(3) > 2) {
    const [A, B] = S.sled,
      k = (t * 0.16) % 1,
      q = k < 0.3 ? (k / 0.3) ** 1.6 : k < 0.4 ? 1 : 1 - (k - 0.4) / 0.6,
      x = mix(A[0], B[0], q),
      z = mix(A[1], B[1], q),
      y = mix(heightAt(...A), 1, q);
    life.sy =
      life.sy == null
        ? y
        : Math.max(
            groundAt(x, z),
            life.sy + (Math.max(y, groundAt(x, z)) - life.sy) * Math.min(1, dt * 12 || 1),
          );
    const a = Math.atan2(B[0] - A[0], B[1] - A[1]) + (k > 0.4 ? Math.PI : 0);
    const d = k < 0.4;
    p.at(x, life.sy, z, a, 1, k < 0.3 ? 0.3 : 0)
      .put('box', 0, d ? 0.1 : 1.02, 0, 0.5, 0.1, 1, C.red, 6)
      .put(
        'who',
        0,
        0,
        d ? -0.1 : 0,
        0.95,
        0.95,
        0.95,
        C.gold,
        20,
        0,
        0,
        0,
        d ? 32 : 20 + ((t * 5) % TAU),
        0.2,
      );
    p.home();
  }
}

export function machines(life, dt, t, near) {
  const { pen, land, r } = life,
    S = land.spots;
  if (S.mill && near(...[S.mill[0], S.mill[1]])) {
    const [x, z] = S.mill;
    const on = clamp((life.w.age(0) - 1.5) / 0.3);
    if (on) {
      pen.at(x, 4.9, z + 1.2, 0, on, 0, t * 0.7).put('bead', 0, 0, 0, 0.4, 0.4, 0.4, C.gold, 2);
      pen.home();
      for (let i = 0; i < 4; i++) {
        pen
          .at(x, 4.9, z + 1.2, 0, on, 0, t * 0.7 + (i * Math.PI) / 2)
          .put('box', 0, 0, 0, 0.12, 2.9, 0.08, C.darkwood, 6)
          .put('box', 0.32, 0.7, 0, 0.6, 2.1, 0.05, C.cream, 6);
      }
      pen.home();
    }
  }
  if (S.clock && near(S.clock[0], S.clock[2], 1.2) && life.w.age(1) > 1.4) {
    const [x, y, z] = S.clock,
      a = Math.floor(t * 1.4) * 0.7 + 0.7 * smooth(0, 0.25, (t * 1.4) % 1) + (life.bomb.lit ? t * 9 : 0);
    for (let i = 0; i < 3; i++) {
      pen
        .at(x + 0.08, y, z, Math.PI / 2, 1, 0, a + (i * Math.PI) / 3)
        .put('box', 0, -0.78, 0, 0.24, 1.56, 0.08, i ? C.ink : C.orange, 2);
    }
    pen.home();
  }
  if (S.light && near(S.light[0], S.light[2], 2) && life.w.age(2) > 1.8 && U.uNight.value > 0.4) {
    const a = t * 0.5,
      o = V(...S.light);
    life.w.beam.position.copy(o);
    life.w.beam.rotation.y = a;
    life.w.beam.visible = true;
  } else life.w.beam.visible = false;
  if (dt)
    for (const [x, y, z, big] of land.smoke)
      if (r() < dt * (big ? 3 : 0.7) && near(x, z) && life.w.born(x, z) > 2.2)
        life.puff(x, y, z, {
          v: V(0.5 + r() * 0.3, big ? 1.6 : 0.9, -0.2),
          s: big ? 0.8 : 0.26,
          c: big ? C.soot : C.smoke,
          life: big ? 3.4 : 2.6,
          kind: 21,
        });
}
