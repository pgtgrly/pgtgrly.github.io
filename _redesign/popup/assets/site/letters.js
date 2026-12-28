/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The app's letters, on tiles that stand on a fold. The late ones lie flat on the ice until somebody pulls the strip.
import { tiles, mixed } from './speller.js';
import * as T from './kit/three.min.js';
import { V, join } from './kit/geo.js';
import { TAU, clamp, smooth } from './kit/shape.js';
import { E, N4, PI, put, sp, spring } from './pop.js';
import { card, rect, round, word } from './paper.js';
import { cleave } from './cut.js';

const TILE = 2.45, // from one tile to the next, before they are made to fit
  MIXED = 1.2; // so long the letters stay in the wrong order after a bang

// at: { z, wide: the room there is }. low(): how far they have gone into their slits, 0 to 1
export function letters(p, { z, wide }, low) {
  const n = tiles.length,
    k = Math.min(0.9, wide / (TILE * n)),
    row = p.v(z, 86, [[rect(-1, 0, 2, 0.06), '#eefaff']]),
    X = tiles.map((_, i) => (i - (n - 1) / 2) * TILE * k),
    middle = n % 2 ? (n - 1) / 2 : -1, // this one stands across the crease, so it is cut in two
    A = V(),
    B = V(),
    turn = new T.Matrix4();
  row.L.visible = row.R.visible = false;
  const all = tiles.map(({ letter, late }, i) => {
    const g = join([
      card(round(-1.12, 0, 2.24, 2.5, 0.42), late ? '#ffcb3d' : '#ffffff', {
        t: 0.3,
        edge: late ? '#f0a81c' : '#cfe3f2',
      }),
      word(letter, { height: 1.42, weight: 0.15, t: 0.05, z: 0.3, y: 1.26, c: '#14234a', square: false }),
    ]).scale(k, k, k);
    const o = {
      at: i,
      from: i,
      late,
      k: 1,
      high: 0,
      spin: 0,
      jump: sp(),
      up: sp(late ? 0 : 1),
      whole: p.mesh(g),
      half: middle < 0 ? [] : cleave(g).map((h) => p.mesh(h)),
    };
    for (const m of [o.whole, ...o.half]) p.handle(m, { kind: 'press', tile: i });
    return o;
  });
  let times = 0,
    back = 0, // time left before the letters go home
    wave = 9,
    was = 0;
  // places[slot] is the tile that goes there
  const send = (places, high, spin) =>
    places.forEach((i, slot) => {
      const o = all[i];
      o.from = o.at;
      o.at = slot;
      if (o.from === slot && !spin) return;
      o.k = -Math.abs(o.from - (n - 1) / 2) * 0.05;
      o.high = high * (0.8 + ((i * 7) % 5) * 0.12);
      o.spin = spin * (i % 2 ? 1 : -1);
    });
  const home = () =>
    send(
      all.map((_, i) => i),
      1.5,
      0,
    );

  const fly = (o, i, base) => {
    const q = clamp(o.k),
      e = q * q * (3 - 2 * q),
      arch = 4 * q * (1 - q),
      c = 1.25 * k;
    A.set(X[o.from], 0, 0).applyMatrix4(row.R4(X[o.from]));
    B.set(X[o.at], 0, 0).applyMatrix4(base);
    A.sub(B).multiplyScalar(1 - e);
    A.y += arch * o.high;
    A.z += arch * o.high * 0.22;
    turn
      .makeTranslation(0, c, 0)
      .multiply(N4.makeRotationFromEuler(E.set(o.spin * e * TAU, 0, o.spin * e * TAU)))
      .multiply(N4.makeTranslation(0, -c, 0));
    o.whole.matrix.multiply(turn);
    const m = o.whole.matrix.elements;
    m[12] += A.x;
    m[13] += A.y;
    m[14] += A.z;
  };
  p.each((f, dt) => {
    const down = low();
    if (row.L) row.L.visible = row.R.visible = false;
    if (back > 0 && (back -= dt) <= 0) home();
    const now = p.wait > 0.3 ? 1 : 0;
    if (now !== was) {
      was = now;
      if (now && !back) wave = -0.35;
    }
    const before = wave;
    wave += dt;
    all.forEach((o, i) => {
      if (before < i * 0.08 && wave >= i * 0.08) o.jump.v = 8;
      const flying = o.k < 1;
      if (flying && (o.k += dt / (back > 0 || o.spin ? 1.1 : 0.55)) >= 1) {
        o.k = 1;
        o.jump.v = 5;
        o.spin = 0;
      }
      const nth = i - all.filter((q) => !q.late).length,
        split = o.at === middle && o.k >= 1;
      spring(o.jump, 0, dt, 120, 7);
      spring(o.up, o.late ? smooth(0.35 + nth * 0.1, 0.6 + nth * 0.1, p.wait) : 1, dt, 120, 9);
      const y = Math.abs(o.jump.x) - down * 2.9 * k,
        lie = (((1 - Math.min(1.12, o.up.x)) * -PI) / 2) * p.flat ** 2;
      o.whole.visible = !split && down < 0.99;
      o.half.forEach((m, j) => {
        m.visible = split && down < 0.99;
        if (split) m.matrix.copy(j ? row.s.R : row.s.L).multiply(put(0, y + (1 - o.up.x) * 0.05, 0, lie));
      });
      if (split) return;
      const base = row.R4(X[o.at]);
      o.whole.matrix.copy(base).multiply(put(X[o.at], y + (1 - o.up.x) * 0.05, 0, lie, 0, o.jump.x * 0.1));
      if (flying) fly(o, i, base);
    });
  });
  return {
    hop(i) {
      all.forEach((o, j) => {
        if (j === i) o.jump.v = 9;
        else if (o.up.x > 0.5) o.jump.v += 5 / (1 + Math.abs(o.at - all[i].at));
      });
    },
    all: (v) => all.forEach((o) => o.up.x > 0.5 && (o.jump.v += v)),
    // the tile with this letter on it, for the keyboard
    find: (ch) => tiles.findIndex((t) => t.letter === ch.toUpperCase()),
    // thrown up, down in a muddle, and home again as the longer word
    burst(high) {
      times += 1;
      if (times % 4 === 0) times += 1;
      send(mixed(times), high, 1);
      back = 1.2 + MIXED;
      wave = 9;
    },
    finish() {
      was = 1;
      for (const o of all) {
        o.up.x = 1;
        o.up.v = 0;
      }
    },
  };
}
