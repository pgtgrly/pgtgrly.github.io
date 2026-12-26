/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first level: the name, built as land in the sea.
import { Px, ramp, hex, rng } from '../px/px.js';
import { land, letter, GRASS } from '../px/land.js';
import { rows, stops, cloud, isle, sea } from '../px/sky.js';
import * as T from '../px/things.js';
import { drawDog } from '../px/fetch.js';
import { zed } from '../px/mini.js';
import words from '../words.js';

const WHITE = ramp('b49ad8 d4b8e4 f0d4e4 ffeee4 fffcf4'),
  FAR = ramp('98b4e8 b4d0f0 cfe6f4 e6f4f4 f6fcf4'),
  HAZE = ramp('7f9fdc 84a8e0 8cb4e4 9cc6e8 b4dcee'),
  HILL = ramp('3f6fb4 4a86bc 58a0be 74bcbc a0dcc0'),
  CAPS = ramp('a8c4ec d4e8f8 ffffff');
const AIR = stops('0:2456c8 .3:4c96ea .58:93d2f4 .8:e4f0dc 1:ffd2a0'),
  WATER = stops('0:bdf0e4 .1:7cdce0 .35:3fb0dc .7:2674c4 1:1c4a9c'),
  FOAM = hex('#f4ffff'),
  SURF = hex('#9ce8ec');

const BANK = 0.64; // on a phone, how far down the shore begins
export function make(w, h) {
  const wide = w >= 340,
    rowsOf = words.name.toUpperCase().split(' ');
  const lines = wide
    ? [
        {
          y: Math.round(h * 0.095),
          h: Math.round(h * 0.27),
          x0: Math.round(w * 0.035),
          x1: Math.round(w * 0.965),
          gap: 8,
          r: 9.4,
        },
        {
          y: Math.round(h * 0.4),
          h: Math.round(h * 0.31),
          x0: Math.round(w * 0.12),
          x1: Math.round(w * 0.88),
          gap: 10,
          r: 11.8,
        },
      ]
    : [
        { y: Math.max(35, Math.round(h * 0.1)), h: Math.round(h * 0.17), x0: 5, x1: w - 5, gap: 3, r: 5.1 },
        {
          y: Math.max(35 + Math.round(h * 0.19), Math.round(h * 0.3)),
          h: Math.round(h * 0.235),
          x0: 7,
          x1: w - 7,
          gap: 5,
          r: 7.6,
        },
      ];
  const letters = [];
  rowsOf.forEach((word, l) => {
    const L = lines[l],
      unit = [...word].reduce((s, c) => s + (c === 'N' ? 1.12 : 1), 0),
      one = (L.x1 - L.x0 - L.gap * (word.length - 1)) / unit;
    let x = L.x0;
    [...word].forEach((c, i) => {
      const cw = Math.round(one * (c === 'N' ? 1.12 : 1)),
        s = letter(c, cw, L.h, L.r);
      letters.push({
        c,
        x: Math.round(x),
        y: L.y,
        w: cw,
        h: L.h,
        r: L.r,
        line: l,
        i,
        dip: 0,
        v: 0,
        pic: land(s, cw, L.h, {
          m: 6,
          seed: i * 7 + 3 + l * 47,
          cap: L.r * 0.74,
          band: Math.round(L.r * 0.74),
          roots: true,
        }),
      });
      x += cw + L.gap;
    });
  });
  const second = lines[1],
    hor = Math.round(second.y + second.h * 0.74),
    S = { w, h, wide, hor, letters, lines };
  // everything that never moves
  const back = new Px(w, h);
  rows(AIR, hor).forEach((c, y) => back.row(y, c));
  const cw = wide ? 220 : 150;
  for (let i = 0; i * cw * 0.62 < w + 40; i++)
    back.blit(
      cloud(cw, 66 + ((i * 37) % 26), FAR, 5 + i * 4),
      -40 + i * cw * 0.62,
      hor - 58 - ((i * 37) % 26),
    );
  back.blit(isle(120, 26, HAZE, 4, { peaks: 4 }), w * 0.36, hor - 24);
  back.blit(isle(112, 60, HILL, 6, { peaks: 2, snow: CAPS }), -18, hor - 56);
  back.blit(isle(130, 36, HILL, 11, { peaks: 3, trees: 14 }), w - 112, hor - 32);
  S.back = back;
  S.clouds = [
    [118, 42, 3, 0.02, 0.07],
    [92, 34, 8, 0.66, 0.36],
    [70, 24, 12, 0.42, 0.015],
    [100, 36, 21, 1.02, 0.2],
  ].map(([a, b, s, x, y]) => ({ pic: cloud(a, b, WHITE, s), x: x * w, y: Math.round(y * h) }));
  // the near shore
  const shore = (sw, sh, seed, dir) =>
    land(
      (x, y) => {
        const u = dir > 0 ? x : sw - x;
        return Math.max(
          -y + 3 + 5 * Math.max(0, (u - sw * 0.6) / (sw * 0.4)) ** 2 * 4 + 2 * Math.sin(u / 17),
          u - sw + 6 + 4 * Math.sin(y / 5) - (y < 14 ? 0 : 3),
          -x - 20,
          -(sw - x) - 20,
        );
      },
      sw,
      sh,
      { m: 6, seed, cap: 8, band: 8, roots: false },
    );
  const bank = (sw, sh, seed) =>
    land(
      (x, y) => Math.max(-y + 6 + 2.4 * Math.sin(x / 23) + 1.6 * Math.sin(x / 9 + 1), -x - 20, x - sw - 20),
      sw,
      sh,
      { m: 6, seed, cap: 8, band: 9, roots: false },
    );
  S.near = wide
    ? [
        { pic: shore(136, 44, 9, 1), x: -10, y: h - 38 },
        { pic: shore(112, 36, 12, -1), x: w - 108, y: h - 30 },
      ]
    : [{ pic: bank(w + 24, h - Math.round(h * BANK) + 8, 9), x: -12, y: Math.round(h * BANK) }];
  S.palms = wide
    ? [
        { pic: T.palm(46, 10), x: -14, y: h - 32 },
        { pic: T.palm(28, 9), x: 74, y: h - 30 },
        { pic: T.palm(40, -12), x: w - 62, y: h - 25 },
      ]
    : [
        { pic: T.palm(30, 8), x: -22, y: Math.round(h * BANK) + 10 },
        { pic: T.palm(22, -7), x: w - 40, y: Math.round(h * BANK) + 11 },
      ];
  S.bushes = [
    { pic: T.bush(40, 20, GRASS, 4), x: wide ? 78 : w - 62, y: wide ? h - 32 : Math.round(h * BANK) + 10 },
    { pic: T.bush(28, 14, GRASS, 7), x: wide ? w - 90 : 22, y: wide ? h - 25 : Math.round(h * BANK) + 9 },
  ];
  // places to stand: the top edge of every letter, both shores, and the spring
  S.lines = letters.map((a, n) => ({
    name: a.c + n,
    x: a.x - 6,
    ys: ledge(a.pic, a.y - 6),
    lift: () => Math.round(a.dip),
    bump: (v) => {
      a.v += v * 26;
    },
  }));
  S.near.forEach((n, i) => S.lines.push({ name: 'shore' + i, x: n.x - 6, ys: ledge(n.pic, n.y - 6) }));
  const mid = (n, u = 0.5) => letters[n].x + letters[n].w * u,
    on = (n, u, ...more) => [letters[n].c + n, mid(n, u), ...more];
  S.again = 1;
  S.holes = wide
    ? []
    : [
        [T.hollow(34, 20, 1, [T.MOLE]), 0.1, 0.05],
        [T.hollow(38, 18, 4, [T.GEM, T.COG]), 0.72, 0.045],
        [T.hollow(26, 15, 7, [T.BONE]), 0.44, 0.06],
      ].map(([pic, x, y]) => ({ pic, x: Math.round(w * x), y: Math.round(h * (BANK + y)) }));
  S.route = wide
    ? [
        ['shore0', 34],
        ['shore0', 66, 'look', 1.4],
        ['shore0', 96],
        on(6, 0.34),
        on(6, 0.7),
        on(7, 0.5),
        on(8, 0.3),
        on(1, 0.5, 'bark', 0.6),
        on(1, 0.8),
        on(2, 0.5),
        on(3, 0.2),
        on(3, 0.74),
        on(4, 0.4, 'glad', 0.8),
        on(4, 0.6),
        on(9, 0.6),
        on(9, 0.35, 'look', 1.2),
        on(8, 0.7),
        on(8, 0.2),
        on(7, 0.5),
        on(6, 0.62),
        on(6, 0.3, 'bark', 0.5),
        ['shore0', 90],
        ['shore0', 40, 'sit', 1.6],
      ]
    : [
        ['shore0', 24],
        ['shore0', w * 0.36, 'look', 1.4],
        ['shore0', w * 0.8, 'dig', 1.6],
        ['shore0', w * 0.55],
        on(8, 0.4),
        on(7, 0.5, 'bark', 0.5),
        on(6, 0.5),
        on(6, 0.3),
        on(1, 0.5),
        on(2, 0.5, 'glad', 0.8),
        on(3, 0.8),
        on(4, 0.5),
        on(9, 0.5, 'look', 1),
        ['shore0', w * 0.82],
        ['shore0', w * 0.3, 'sit', 1.6],
      ];
  S.at = (n, u, v) => {
    const L = letters[n];
    return [Math.round(L.x + L.w * u), Math.round(L.y + L.h * v + L.dip)];
  };
  return S;
}

const wave = (y, t) => Math.round(1.6 * Math.sin(y * 0.7 + t * 2.2) + 1.1 * Math.sin(y * 0.27 - t * 1.3));
export function draw(p, S, t, dog = null) {
  const { w, h, hor, letters: L, wide } = S;
  p.blit(S.back, 0, 0);
  sea(p, hor, WATER, t, { sun: Math.round(w * 0.3) });
  for (const c of S.clouds) {
    const x = ((c.x + t * 1.6 + 140) % (w + 160)) - 140;
    p.blit(c.pic, x, c.y);
  }
  // the second word stands in the sea: first upside down in it, then itself
  for (const a of L)
    if (a.line === 1) {
      const base = a.y + a.h + 2;
      for (let j = 0; j < 30 && base + j < h; j++) {
        const y = base + j,
          sy = a.pic.h - 8 - j;
        if (j % 5 === 4 || sy < 0) continue;
        for (let i = 0; i < a.pic.w; i++) {
          const c = a.pic.d[sy * a.pic.w + i];
          if (!c) continue;
          const x = a.x - 6 + i + wave(j, t),
            q = p.get(x, y);
          if (q)
            p.set(
              x,
              y,
              j < 14
                ? (((q & 0xfefefe) >>> 1) + ((c & 0xfefefe) >>> 1) + 0xff000000) >>> 0
                : (((q & 0xfcfcfc) >>> 2) * 3 + ((c & 0xfcfcfc) >>> 2) + 0xff000000) >>> 0,
            );
        }
      }
    }
  if (wide) {
    const v = L[5],
      x = S.at(5, 0.5, 1)[0] - 5;
    T.fall(p, x, v.y + v.h - 6 + v.dip, 10, hor + 26 - v.y - v.h, t);
    rings(p, x + 5, hor + 21, t);
  }
  for (const a of L) p.blit(a.pic, a.x - 6, a.y - 6 + Math.round(a.dip));
  foam(p, S, t);
  dress(p, S, t);
  leaps(p, S, t);
  for (const n of S.palms) p.blit(n.pic, n.x, n.y - n.pic.h + 2);
  for (const n of S.bushes) p.blit(n.pic, n.x, n.y - n.pic.h + 3);
  for (const n of S.near) p.blit(n.pic, n.x - 6, n.y - 6);
  for (const o of S.holes) p.blit(o.pic, o.x, o.y);
  if (S.holes.length)
    for (let i = 0; i < 2; i++) {
      const o = S.holes[0],
        v = (t * 0.3 + i * 0.5) % 1;
      p.blit(zed, o.x + 6 - v * 4, o.y + 8 - v * 9);
    }
  flowers(p, S);
  if (dog) drawDog(p, dog);
}
// fish that jump out of the sea now and then, always somewhere else
function leaps(p, S, t) {
  for (let i = 0; i < 2; i++) {
    const n = Math.floor(t / 3.1 + i * 0.5),
      k = (t / 3.1 + i * 0.5 - n) * 2.6,
      R = rng(n * 7 + i);
    if (k > 1) continue;
    const x = 14 + R() * (S.w - 60),
      y = S.hor + 24 + R() * (S.wide ? 20 : 16),
      up = Math.round(Math.sin(k * Math.PI) * 24),
      down = k > 0.5;
    p.blit(T.fish[Math.floor(t * 8) & 1], x + k * 34, y - up, { upside: down, h: Math.min(8, up + 1) });
    for (const s of [-1, 1])
      if (k < 0.2 || k > 0.8) p.rect(Math.round(x + k * 34 + 6 + s * (3 + k * 5)), y + 1, 3, 1, FOAM);
  }
}
function rings(p, x, y, t) {
  for (let i = 0; i < 3; i++) {
    const k = (t * 0.5 + i / 3) % 1,
      r = Math.round(6 + k * 15),
      c = k < 0.6 ? FOAM : SURF;
    for (const s of [-1, 1]) {
      p.rect(x + (s < 0 ? -r - 3 : r), y + 1 + Math.round(k * 2), 4, 1, c);
    }
  }
}
// white water where land meets the sea: the foot goes under, a broken line of foam moves in and out
function foam(p, S, t) {
  for (const a of S.letters)
    if (a.line === 1) {
      const P = a.pic,
        y = a.y + a.h - 6,
        row = (P.h - 6 - 9) * P.w;
      let was = 0;
      for (let i = 0; i <= P.w; i++) {
        const on = i < P.w && P.d[row + i] ? 1 : 0,
          x = a.x - 6 + i;
        if (on) {
          for (let j = 0; j < 9; j++) {
            const q = p.get(x, y + j + 1);
            if (P.d[row + i + (j + 1) * P.w]) p.set(x, y + j + 1, tint(q, DEEP));
          }
          const k = Math.round(Math.sin(i * 0.5 + t * 2) * 0.8 + 0.3 * Math.sin(i * 1.3 - t));
          p.set(x, y + k, FOAM);
          if (Math.sin(i * 0.8 - t * 1.4) > -0.2) p.set(x, y + k + 1, FOAM);
          if (Math.sin(i * 0.37 + t * 1.1) > 0.35) p.set(x, y + k + 3, SURF);
        }
        if (on !== was) {
          const s = on ? -1 : 1,
            L = Math.round(3 + 2 * Math.sin(t * 1.6 + i));
          for (let q = 0; q < L; q++) p.set(x + s * q - (s > 0 ? 0 : 1), y + (q > 2 ? 1 : 0), FOAM);
          p.rect(x + (s < 0 ? -L - 5 : L + 2), y + 3, 4, 1, SURF);
        }
        was = on;
      }
    }
}
const DEEP = hex('#1f7cb8'),
  tint = (a, b) => (((a & 0xfefefe) >>> 1) + ((b & 0xfefefe) >>> 1) + 0xff000000) >>> 0;
// water that stands in a hollow of a letter: every empty pixel below the level, between two walls
function pond(p, a, u, v0, C, t) {
  const P = a.pic,
    mid = Math.round(a.w * u),
    y0 = Math.round(a.h * v0);
  for (let y = y0; y < a.h && !P.get(mid + 6, y + 6); y++)
    for (const s of [-1, 1])
      for (let x = mid - (s < 0 ? 1 : 0); x > 0 && x < a.w && !P.get(x + 6, y + 6); x += s) {
        const d = y - y0;
        p.set(
          a.x + x,
          a.y + y + a.dip,
          d === 0 ? C[3] : d === 1 && (x + Math.floor(t * 4)) % 7 < 3 ? C[3] : d < 4 ? C[2] : C[1],
        );
      }
}
const COOL = ramp('1c5cb0 2c8cd8 6cd0f0 e4fcfc'),
  HOT = ramp('1c8ca0 34b8b8 84e4d0 f0fff4');
const top = (a, u) => {
  const i = Math.round(a.w * u),
    y = a.pic.tops[i + 6];
  return [a.x + i, a.y - 6 + y + a.dip];
};
function dress(p, S, t) {
  const { letters: L, wide } = S,
    f = Math.floor(t * 3),
    at = S.at;
  if (!wide) {
    small(p, S, t);
    return;
  }
  {
    const a = L[0],
      [x, y] = at(0, 0.46, (a.h * 0.6 - 2 * a.r) / a.h);
    p.blit(T.gull[f % 9 === 0 ? 1 : 0], x - 2, y - 11);
    const [dx, dy] = at(0, 0, 1);
    p.blit(T.door, dx + 4, dy - 20);
  }
  {
    const a = L[1],
      [x, y] = top(a, 0.3);
    p.blit(T.crate, x - 8, y - 14);
    const [wx, wy] = at(1, 0.5, (a.h * 0.56 - 2 * a.r) / a.h);
    p.blit(T.flower('p'), wx - 8, wy - 7);
    p.blit(T.flower('Y'), wx + 2, wy - 7);
  }
  {
    const [x, y] = top(L[4], 0.5);
    p.blit(T.gull[f % 7 === 0 ? 1 : 0], x + 2, y - 11, { flip: true });
  }
  {
    const a = L[5];
    pond(p, a, 0.5, 0.4, COOL, t);
    const y = Math.round(a.y + a.h * 0.4) + a.dip,
      b = Math.round(Math.sin(t * 1.5));
    p.blit(T.gull[0], a.x + a.w / 2 - 7, y - 8 + b, { h: 9 - b });
  }
  {
    const a = L[6],
      v = 1 - (2 * a.r + 6) / a.h;
    pond(p, a, 0.55, v, HOT, t);
    const y = Math.round(a.y + a.h * v) + a.dip;
    p.blit(T.seal, a.x + 27, y - 6, { h: 7 });
    T.puffs(p, a.x + 34, y - 4, t, { n: 4, up: 24 });
    T.puffs(p, a.x + 52, y - 2, t + 1.7, { n: 3, up: 18, size: 3 });
  }
  {
    const a = L[7],
      x = Math.round(a.x + a.w / 2) - 7,
      y = Math.round(a.y + a.h * 0.68 + a.r) + a.dip - 1;
    p.blit(T.hive, x, y);
    for (let i = 0; i < 3; i++)
      p.blit(
        T.bee[Math.floor(t * 9 + i) & 1],
        x + 4 + Math.round(Math.sin(t * 1.3 + i * 2.1) * 15),
        y + 9 + Math.round(Math.sin(t * 2.1 + i * 4) * 6),
        { flip: Math.cos(t * 1.3 + i * 2.1) < 0 },
      );
  }
  {
    const a = L[8],
      [x, y] = at(8, 0, 1);
    p.blit(T.door, x + 6, y - 24);
    p.blit(T.pane, x + 7, y - 44);
    const [sx, sy] = top(a, 0.25);
    p.blit(T.spring[0], sx - 7, sy - 9);
  }
  {
    const a = L[9],
      [x, y] = at(9, 0.28, 1);
    p.blit(T.crate, x + 4, y - 2 * a.r - 15);
    p.blit(T.pane, a.x + 7, Math.round(a.y + a.h * 0.5) + a.dip);
  }
}
function small(p, S, t) {
  const { letters: L } = S,
    f = Math.floor(t * 3);
  {
    const a = L[5];
    pond(p, a, 0.5, 0.4, COOL, t);
  }
  {
    const a = L[6],
      v = 1 - (2 * a.r + 5) / a.h;
    pond(p, a, 0.55, v, HOT, t);
    T.puffs(p, a.x + a.w * 0.55, a.y + a.h * v - 2, t, { n: 4, up: 18, size: 3 });
  }
  {
    const [x, y] = top(L[2], 0.5);
    p.blit(T.gull[f % 9 === 0 ? 1 : 0], x - 7, y - 11);
  }
  {
    const a = L[7];
    for (let i = 0; i < 2; i++)
      p.blit(
        T.bee[Math.floor(t * 9 + i) & 1],
        a.x + a.w / 2 + Math.round(Math.sin(t * 1.3 + i * 2.1) * 12),
        a.y + a.h * 0.9 + Math.round(Math.sin(t * 2.1 + i * 4) * 5),
      );
  }
  {
    const [x, y] = top(L[8], 0.3);
    p.blit(T.spring[0], x - 7, y - 9);
  }
}
const POSY = ['r', 'p', 'Y', 'W'];
function flowers(p, S) {
  for (const n of S.near) {
    const R = rng(n.x + 400);
    for (let i = 0; i < n.pic.w / 16; i++) {
      const u = Math.round(8 + R() * (n.pic.w - 30)),
        y = n.pic.tops[u];
      if (y > 0) p.blit(T.flower(POSY[Math.floor(R() * 4)]), n.x - 6 + u, n.y - 6 + y - 7);
    }
  }
  if (S.wide)
    for (const [n, u, c] of [
      [0, 0.7, 'r'],
      [3, 0.92, 'Y'],
      [6, 0.4, 'p'],
      [6, 0.55, 'W'],
      [8, 0.62, 'r'],
      [9, 0.5, 'Y'],
      [9, 0.64, 'p'],
    ]) {
      const [x, y] = top(S.letters[n], u);
      p.blit(T.flower(c), x, y - 7);
    }
}
// the first pixel of every column that somebody could stand on: the top of the ground, not the blades above it
function ledge(pic, y) {
  const ys = new Array(pic.w);
  for (let x = 0; x < pic.w; x++) {
    const t = pic.tops[x];
    ys[x] = t < 0 ? 9999 : y + t + 1;
  }
  return ys;
}
export function step(S, dt) {
  for (const a of S.letters) {
    a.v += (-a.dip * 190 - a.v * 9) * dt;
    a.dip += a.v * dt;
    if (Math.abs(a.dip) < 0.05 && Math.abs(a.v) < 0.5) a.dip = a.v = 0;
  }
}
// a push from above: the letter sinks and springs back
export function press(S, x, y) {
  const n = S.letters.findIndex((a) => x > a.x - 3 && x < a.x + a.w + 3 && y > a.y - 8 && y < a.y + a.h + 4);
  if (n < 0) return '';
  S.letters[n].v += 95;
  S.says?.('letter', { i: n });
  return 'letter';
}
