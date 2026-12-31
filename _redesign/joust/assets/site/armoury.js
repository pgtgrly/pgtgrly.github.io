/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The armourer's tent behind the lists: striped cloth with the sun on it, a forge, an anvil, racks full of lances, and shields that
// wait for somebody. Its door looks up the lists. All of it is built once.
import { sin, cos, PI, TAU, random, mix } from './paintbox.js';
import { MATT, METAL, THIN, LAMP, STONE, CLOTH, PATTERNS } from './solids.js';
import { lance } from './riders.js';
import { axis } from './eye.js';

export const TENT = [0.1, 0, 84]; // its middle
export const FORGE = [-1.95, 0.95, 80.1]; // the fire
export const ANVIL = [0.02, 0.62, 81.4]; // the top of the anvil
const WIDE = 5.4;

export function armoury(g, { fine }) {
  const dice = random(21),
    n = fine ? 12 : 7,
    plain = { joint: 0, other: 0, share: 0, how: 0, gloss: 0.3, kind: MATT },
    [x0, , z0] = TENT,
    R = '#c22a30',
    C = '#f7e7c4';
  g.group('tent');
  g.at(TENT);
  // walls and roof in stripes, open towards the lists
  const gap = 0.31,
    many = fine ? 22 : 18;
  for (let k = 0; k < many; k++) {
    const a = mix(-PI / 2 + gap, (3 * PI) / 2 - gap, k / many),
      b = mix(-PI / 2 + gap, (3 * PI) / 2 - gap, (k + 1) / many);
    g.look({ ...plain, a: k % 2 ? R : C, b: C, kind: THIN, gloss: 0.1 });
    g.net(fine ? 6 : 3, fine ? 5 : 2, (v, u) => {
      const w = mix(a, b, u),
        r = WIDE * (1 + 0.08 * v) - 0.13 * sin(u * PI) + 0.05 * sin(v * 9 + k);
      return [[r * cos(w), 3.1 * (1 - v), r * sin(w)], [-cos(w) - 0.3 * cos(u * PI) * sin(w), 0, -sin(w) + 0.3 * cos(u * PI) * cos(w)]]; // prettier-ignore
    });
  }
  for (let k = 0; k < many + 2; k++) {
    const a = (k / (many + 2)) * TAU,
      b = ((k + 1) / (many + 2)) * TAU;
    g.look({ ...plain, a: k % 2 ? C : R, b: C, kind: THIN, gloss: 0.1 });
    g.net(fine ? 6 : 4, fine ? 4 : 2, (v, u) => {
      const w = mix(a, b, u),
        r = WIDE * 1.12 * (1 - v) + 0.05;
      return [[r * cos(w), 2.95 + 4.4 * v - 0.7 * sin(v * PI) * 0.8 - 0.1 * sin(u * PI), r * sin(w)], [-0.6 * cos(w), -0.8, -0.6 * sin(w)]]; // prettier-ignore
    });
    // a frill where the roof ends
    g.look({ a: k % 2 ? R : '#eab33c' });
    g.net(1, fine ? 5 : 3, (v, u) => {
      const w = mix(a, b, u),
        r = WIDE * 1.02;
      return [
        [r * cos(w), 3.05 - v * (0.16 + 0.24 * sin(u * PI)), r * sin(w)],
        [-cos(w), 0, -sin(w)],
      ];
    });
  }
  // the door's cloth, drawn aside and tied
  for (const s of [-1, 1]) {
    g.look({ ...plain, a: s > 0 ? C : R, kind: THIN });
    g.net(fine ? 12 : 6, fine ? 8 : 4, (v, u) => {
      const tie = 1 - 0.72 * Math.exp(-(((v - 0.62) / 0.24) ** 2)),
        w = -PI / 2 + s * (gap + 0.02 - u * 0.17 * tie);
      const r = WIDE * 1.0 - 0.09 * sin(u * 15) * (0.4 + tie);
      return [
        [r * cos(w), 3.1 * (1 - v), r * sin(w)],
        [-0.5 * cos(u * 15) * s, 0, 1],
      ];
    });
  }
  const pole = (x, z, high, r = 0.075) => {
    g.look({ ...plain, a: '#8a5a34' });
    g.pipe([[x, 0, z], [x, high, z]], r, { round: n, ends: false }); // prettier-ignore
  };
  for (const s of [-1, 1]) pole(s * 1.68, -5.12, 3.1);
  g.look({ ...plain, a: '#8a5a34' });
  g.pipe([[-1.8, 3.02, -5.1], [1.8, 3.02, -5.1]], 0.07, { round: n }); // prettier-ignore

  /* the forge */
  g.at([FORGE[0], 0, FORGE[2]], 0.3);
  g.look({ ...plain, a: '#b7a48c', b: '#7d6d5e', kind: STONE });
  g.box([-0.95, 0, -0.75], [0.8, 0.86, 0.6]);
  for (let i = 0; i < 11; i++) g.egg([-0.95 + i * 0.176, 0.88, 0.56 + 0.03 * dice()], [0.11, 0.08, 0.1], { square: 0.6, fine: 6 }); // prettier-ignore
  g.look({ a: '#4a3a34', b: '#2a2020' });
  g.lathe([[0.22, 3.3], [0.28, 2.1], [0.85, 1.72], [0.92, 1.6]], { round: fine ? 16 : 10 }); // prettier-ignore
  g.look({ ...plain, a: '#ff7a22', kind: LAMP, how: 70 });
  for (let i = 0; i < (fine ? 42 : 20); i++) {
    const a = dice() * TAU,
      r = 0.46 * Math.sqrt(dice()),
      s = 0.05 + 0.06 * dice();
    if (i % 4 === 3) g.look({ a: '#3a2320', kind: MATT, how: 0 });
    else g.look({ a: i % 4 ? '#ff6a18' : '#ffc04a', kind: LAMP, how: i % 4 ? 46 : 110 });
    g.egg([r * cos(a) * 1.2 - 0.05, 0.88 + 0.1 * (1 - r) + 0.03 * dice(), r * sin(a) * 0.85], [s, s * 0.7, s], { square: 0.6, fine: 5 }); // prettier-ignore
  }
  g.look({ ...plain, a: '#c9ced6', kind: METAL });
  for (const [x, a] of [[0.25, 0.5], [0.42, 0.9]]) g.pipe([[x, 0.98, 0.1], [x + 0.6 * sin(a), 1.02, 0.1 + 0.9 * cos(a)]], 0.018, { round: 5 }); // prettier-ignore

  /* the anvil on its block */
  g.at([ANVIL[0], 0, ANVIL[2]], -0.35);
  g.look({ ...plain, a: '#7a4e2c' });
  g.pipe([[0, 0, 0], [0, 0.34, 0]], 0.27, { round: n + 2 }); // prettier-ignore
  g.look({ a: '#4c4f58', kind: METAL, gloss: 0.6 });
  g.egg([0, 0.37, 0], [0.24, 0.06, 0.17], { square: 0.6, fine: n });
  g.pipe([[0, 0.36, 0], [0, 0.5, 0]], 0.1, { round: n }); // prettier-ignore
  g.box([-0.24, 0.49, -0.1], [0.24, ANVIL[1], 0.1]);
  g.pipe([[0.2, 0.565, 0], [0.34, 0.575, 0], [0.5, 0.6, 0]], (t) => 0.06 * (1 - t) + 0.01, { round: n }); // prettier-ignore

  /* lances in a rack, shields on the wall, swords in a barrel */
  const to = (_, l) => g.look({ ...plain, ...l });
  const colours = [
    [R, C],
    ['#1f56a4', C],
    ['#eab33c', '#7a1f4a'],
    ['#2f8a55', C],
    [R, '#eab33c'],
  ];
  // standing: a lance is built along z, so it is turned up
  for (let i = 0; i < 5; i++)
    lance(g, to, 0, colours[i], [x0 + 3.25 + i * 0.27, 0.8, z0 - 2.9 + i * 0.42], fine, 2.7, axis([1, 0, 0], 0.1 - PI / 2)); // prettier-ignore
  g.at();
  g.look({ ...plain, a: '#7a4e2c' });
  g.pipe([[x0 + 3.2, 1.7, z0 - 3.3], [x0 + 4.7, 1.7, z0 - 0.9]], 0.06, { round: n }); // prettier-ignore
  const shield = (w, y, pair, how, s = 1) => {
    const r = WIDE * 0.95;
    g.at([x0 + r * cos(w), y, z0 + r * sin(w)], Math.atan2(-cos(w), -sin(w)), s);
    g.look({ ...plain, a: pair[0], b: pair[1], kind: CLOTH, how, gloss: 0.5 });
    const half = (v) => 0.4 * (v < 0.42 ? 1 : Math.sqrt(Math.max(0, 1 - ((v - 0.42) / 0.58) ** 2)) ** 0.9);
    g.net(n, n, (i, j) => [[half(i) * (j * 2 - 1), 0.5 - 1.05 * i, 0.12 - 0.5 * (half(i) * (j * 2 - 1)) ** 2], [half(i) * (j * 2 - 1), 0, 1]]); // prettier-ignore
    const rim = [];
    for (let i = 0; i <= n; i++)
      rim.push([-half(i / n), 0.5 - (1.05 * i) / n, 0.12 - 0.5 * half(i / n) ** 2]);
    for (let i = n; i >= 0; i--) rim.push([half(i / n), 0.5 - (1.05 * i) / n, 0.12 - 0.5 * half(i / n) ** 2]);
    rim.push(rim[0]);
    g.look({ a: '#e3ac36', kind: METAL, how: 0, gloss: 0.8 });
    g.pipe(rim, 0.022, { round: 6, ends: false });
    g.egg([0, 0.02, 0.13], [0.07, 0.07, 0.05], { fine: 8 });
  };
  for (const [w, y, p, h, s] of [
    [-2.02, 1.95, 1, PATTERNS.quarter, 1], [-2.36, 1.75, 0, PATTERNS.lozenge, 0.95], [-2.7, 2.0, 3, PATTERNS.stripes, 1], [-3.05, 1.8, 2, PATTERNS.semy, 0.95],
    [-1.1, 2.05, 4, PATTERNS.chevron, 0.95], [-0.8, 1.75, 1, PATTERNS.semy, 1], [-0.45, 2.1, 0, PATTERNS.stripes, 0.9],
  ]) shield(w, y, colours[p], h, s); // prettier-ignore
  // a bench with helmets on it
  g.at([x0 + 1.95, 0, z0 - 3.0], -0.5);
  g.look({ ...plain, a: '#8d5c35' });
  g.box([-0.75, 0.72, -0.28], [0.75, 0.8, 0.28]);
  for (const x of [-0.65, 0.65]) g.box([x - 0.05, 0, -0.22], [x + 0.05, 0.72, 0.22]);
  for (const [x, c, y] of [[-0.45, '#c9ced6', 0.2], [0.05, '#e3ac36', -0.3], [0.5, '#c9ced6', 0.4]]) {
    g.at([x0 + 1.95 + x * cos(0.5), 0.8, z0 - 3.0 + x * sin(0.5)], y);
    g.look({ ...plain, a: c, kind: METAL, gloss: 0.8 });
    g.lathe([[0.02, 0.37], [0.09, 0.35], [0.14, 0.27], [0.15, 0.15], [0.17, 0]], { round: n + 4 });
    g.look({ a: '#100c10', kind: MATT, gloss: 0 });
    g.box([-0.09, 0.2, 0.125], [0.09, 0.222, 0.152]);
    g.look({ a: colours[(x > 0) + 0][0], kind: CLOTH, how: 0 });
    g.pipe([[0, 0.36, 0], [0, 0.5, -0.03], [0, 0.55, -0.13], [0, 0.46, -0.24]], (t) => 0.03 + 0.05 * sin(t * PI), { round: 7 }); // prettier-ignore
  } // prettier-ignore
  g.at([x0 - 3.7, 0, z0 - 0.6]);
  g.look({ ...plain, a: '#8a5a34' });
  g.lathe([[0.3, 0.78], [0.37, 0.42], [0.31, 0]], { round: n + 4 }); // prettier-ignore
  g.look({ a: '#b9bec6', kind: METAL });
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9,
      p = [0.17 * cos(a), 0.7, 0.17 * sin(a)],
      q = [0.42 * cos(a), 1.35, 0.42 * sin(a)];
    g.pipe([p, q], 0.02, { round: 5 });
    g.egg(q, [0.09, 0.022, 0.09], { fine: 5 });
  }
  g.at();
  g.group('');
}
