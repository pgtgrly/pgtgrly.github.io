/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small things to pick up, jump on and look at, written down pixel by pixel.
import { Px, sprite, ramp, hex, rng } from './px.js';
import { GRASS, EARTH, CREAM } from './land.js';

const K = {
    k: hex('#17174a'),
    D: hex('#2350c0'),
    B: hex('#3c86f4'),
    L: hex('#86ccff'),
    W: hex('#ffffff'),
    w: hex('#c4d8f8'),
    v: hex('#8ea8e0'),
    O: hex('#ff9a28'),
    o: hex('#d8541c'),
    Y: hex('#ffd850'),
    E: hex('#10102c'),
    r: hex('#e8404c'),
    R: hex('#a01c44'),
    p: hex('#ff9ab0'),
    g: hex('#3cb44c'),
    G: hex('#146454'),
    t: hex('#a8e850'),
    b: hex('#7a3c2c'),
    n: hex('#b8683c'),
    N: hex('#e8a45c'),
    c: hex('#ffe0a0'),
    q: hex('#4a2038'),
    s: hex('#6c7090'),
    S: hex('#a8b0cc'),
    a: hex('#30304a'),
    i: hex('#f4f0e6'),
    u: hex('#ff5a1f'),
  },
  S = (s) => sprite(s, K);

// a gull: grey back, black wing tip, and never in a hurry
export const gull = [
  S(`
.......kkkk....
......kWWWWk...
......kWWEWkkk.
......kWWWWYYok
..kkkkkWWWWkkk.
kkSSSSSSWWWk...
aaSSSSSSSWWk...
.kakSSSSSWk....
...kkwwwwk.....
.....kkkk......
.....O.O.......
....OO.OO......`),
  S(`
...............
.......kkkk....
......kWWWWk...
......kWWkWkkk.
......kWWWWYYok
..kkkkkWWWWkkk.
kkSSSSSSWWWk...
aaSSSSSSSWWk...
.kakSSSSSWk....
...kkwwwwk.....
.....O.O.......
....OO.OO......`),
];
export const wing = [
  S(`
kk...........kk
kSkk.......kkSk
.kSSkk...kkSSk.
..kkSSkkkSSkk..
....kWWWWWk....
.....kWEWk.....
......kYk......`),
  S(`
.....kkkkk.....
...kkWWWWWkk...
.kkSSkWEWkSSkk.
kSSkk.kYk.kkSSk
kkk.........kkk`),
];
export const seal = S(`
..............kkkk....
.............kSSSSk...
............kSSSESEk..
............kSSSSkkk..
......kkkkkkkSSiiiik..
..kkkkSSSSSSSSSSiik...
kkSSkSSSSSSSSSSSSk....
kSSssSSSSSSSiiiiSk....
.ksskkssSSiiiiiSSkk...
..kk.kkkkkkkkkkssSSk..
...............kkkk...`);
export const crate = S(`
.kkkkkkkkkkkkkk.
kcNNNNNNNNNNNNnk
kNkkkkkkkkkkkkbk
kNknnnniinnnnkbk
kNknnnniinnnnkbk
kNkniinqqniinkbk
kNkniiiiiiiinkbk
kNknqqiuuiqqnkbk
kNknnniuuinnnkbk
kNkniiiiiiiinkbk
kNkniiqiiqiinkbk
kNknqqniinqqnkbk
kNknnnniinnnnkbk
kNkkkkkkkkkkkkbk
knbbbbbbbbbbbbqk
.kkkkkkkkkkkkkk.`);
export const fish = [
  S(`
.....kkkkk....
kk..kYYYYOkk..
kYkkYYYYYYOOk.
kYOYYOYYOYEYYk
.kOYOYYOYYYYk.
kYOkOOYYYYOok.
kOk.kkOOOok...
kk....kkkk....`),
  S(`
.....kkkkk....
.k..kYYYYOkk..
.kkkYYYYYYOOk.
.kOYYOYYOYEYYk
.kOYOYYOYYYYk.
.kOkOOYYYYOok.
.kk.kkOOOok...
......kkkk....`),
];
export const spring = [
  S(`
.kkkkkkkkkkkk.
krpprrrrrrrrRk
kRRRRRRRRRRRRk
.kkkkkkkkkkkk.
...kSSiiSSsk..
..ksskkkkkk...
...kSSiiSSsk..
..kkkkkkssk...
.kssSSSSSSssk.
.kkkkkkkkkkkk.`),
  S(`
..............
..............
..............
..............
.kkkkkkkkkkkk.
krpprrrrrrrrRk
kRRRRRRRRRRRRk
.kkSSiiSSSSkk.
.kssSSSSSSssk.
.kkkkkkkkkkkk.`),
];
export const bee = [
  S(`
.WW...
WwWkk.
.kYkYk
kYkYEk
.kkkk.`),
  S(`
......
...kk.
wwkYkk
WwkYEk
.kkkk.`),
];
export const hive = S(`
......bb......
.....kbbk.....
....kNccNk....
..kkNccccNkk..
.kNnnnnnnnnnk.
.kNccccNNNNnk.
kNnnnnnnnnnnbk
kNccccNNNNNnbk
kNnnnnkkknnnbk
kNcccckqknNnbk
.knnnnkkknnbk.
.kNcccNNNNnbk.
..kknnnnnbkk..
....kkkkkk....`);
export const flower = (c) =>
  S(`
.${c}${c}${c}.
${c}WY${c}${c}
${c}YY${c}${c}
.${c}${c}${c}.
..g..
.tg..
..gG.
..g..`);
export const sign = S(`
..kkkkkkkkkkkkkk...
.kcNNNNNNNNNNNNnk..
.kNnnnnnnnnnnnnnbk.
.kNnkkkknkkknkknnbk
.kNnnnnnnnnnnnnnbk.
.knbbbbbbbbbbbbbk..
..kkkkkkNnbkkkkk...
.......kNnbk.......
.......kNnbk.......
.......kNnbk.......
.......kNnbk.......`);
export const kite = S(`
......kk......
.....krpk.....
....krrppk....
...krrrpppk...
..krrrrYpppk..
.krrrrYYYpppk.
kYYYYYYYYYYYYk
.kBBBBBYLLLLk.
..kBBBBYLLLk..
...kBBBYLLk...
....kBBYLk....
.....kBYk.....
......kk......`);

/* what lies in the ground: a hollow with something in it, seen from the side */
const G = {
  k: hex('#2a0e2c'),
  W: hex('#ffffff'),
  l: hex('#a8f4ff'),
  L: hex('#58c8f0'),
  B: hex('#2c7cd0'),
  D: hex('#1c4490'),
  Y: hex('#ffd870'),
  O: hex('#e8902c'),
  w: hex('#c8c4e0'),
  b: hex('#7c5468'),
  P: hex('#ffa8a8'),
};
export const GEM = sprite(
    `
...kkkk...
..kWlLBk..
.kWllLBBk.
kWlllLBBDk
.klllLBDk.
..kllLDk..
...klDk...
....kk....`,
    G,
  ),
  COG = sprite(
    `
..kkkkk..
.kYkYkYk.
kkYYYYYkk
kYYkkkYOk
kkYk.kOkk
kYYkkkOOk
kkYYOOOkk
.kOkOkOk.
..kkkkk..`,
    G,
  ),
  BONE = sprite(
    `
.kk........kk.
kWWk......kWWk
kWWWkkkkkkWWWk
.kkWWWWWWWWkk.
kWWwkkkkkkwWWk
kwwk......kwwk
.kk........kk.`,
    G,
  ),
  MOLE = sprite(
    `
....kkkkkk....
..kkbbbbbbkk..
.kbbbbbbbbbbk.
kPkbkkbbbbbbbk
kPPkbbbbbbbbbk
.kkbbbbbbbbbbk
...kPPkkkPPkk.
....kk...kk...`,
    G,
  );
export function hollow(w, h, seed, inside) {
  const p = new Px(w, h),
    C = ramp('2a0e2c 4c1c3c 6c2c48');
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const d =
        Math.hypot((x + 0.5 - w / 2) / (w / 2), (y + 0.5 - h / 2) / (h / 2)) +
        0.07 * Math.sin(x * 0.7 + seed) +
        0.06 * Math.sin(y * 0.9 + seed * 2);
      if (d < 1) p.set(x, y, d > 0.86 ? C[0] : y > h * 0.62 ? C[2] : C[1]);
    }
  let x = w / 2 - inside.reduce((s, q) => s + q.w + 2, -2) / 2;
  for (const q of inside) {
    p.blit(q, x, h * 0.82 - q.h);
    x += q.w + 2;
  }
  return p;
}

/* plants */
export function bush(w, h, C = GRASS, seed = 1) {
  const p = new Px(w + 2, h + 2),
    R = rng(seed),
    B = [],
    big = h * 0.52;
  B.push([1 + w * 0.5, 1 + big, big]);
  for (const s of [-1, 1])
    for (let k = 1; k < 5; k++) {
      const r = big * (1 - k * 0.17) * (0.92 + R() * 0.16),
        x = 1 + w * 0.5 + (s * k * (w * 0.5 - big * 0.5)) / 4.2;
      if (x - r > 0 && x + r < w + 2) B.push([x, h + 1 - r * 0.82, r]);
    }
  for (let k = 0; k < w / 9; k++) {
    const r = h * (0.2 + R() * 0.08);
    B.push([r + 1 + (w - 2 * r) * R(), h - r * 0.5, r]);
  }
  B.sort((a, b) => a[1] - b[1]).forEach(([x, y, r]) =>
    p.ball(x, y, r, r, C.slice(0, 5), { bands: [-0.3, 0.1, 0.52, 0.86] }),
  );
  for (let x = 0; x < p.w; x++) p.set(x, h + 1, 0);
  return p.outline(C[0]);
}
export function palm(h, lean) {
  const W = 66,
    p = new Px(W, h + 26),
    X = (k) => 33 - lean * 0.5 + lean * k ** 1.7;
  for (let i = 0; i <= h; i++) {
    const k = i / h,
      y = p.h - 2 - i,
      x = X(k),
      r = 2.6 - k + (i % 5 === 0 ? 0.6 : 0);
    for (let j = Math.round(x - r); j <= Math.round(x + r); j++) {
      const u = (j - x) / r;
      p.set(j, y, i % 5 === 0 ? EARTH[u < 0 ? 2 : 1] : CREAM[u < -0.35 ? 5 : u < 0.35 ? 4 : 2]);
    }
  }
  p.outline(EARTH[0]);
  const tx = X(1),
    ty = p.h - 2 - h,
    q = new Px(W, p.h),
    leaf = (a, L, drop, back) => {
      let x = tx,
        y = ty,
        t = a;
      for (let i = 0; i < L; i++) {
        const k = i / L;
        x += Math.cos(t);
        y += Math.sin(t);
        t += (Math.cos(a) >= 0 ? 1 : -1) * drop * (0.4 + k);
        const w = 3.4 * Math.sin(Math.PI * Math.min(1, 0.16 + k * 0.86)) + 0.7;
        for (let j = 0; j <= w; j++)
          q.set(
            Math.round(x),
            Math.round(y + j),
            back ? GRASS[j < 1 ? 2 : 1] : GRASS[j < 1 ? 5 : j < 2 ? 4 : j < w - 0.9 ? 3 : 2],
          );
        if (i % 3 === 1) q.set(Math.round(x), Math.round(y + w + 1), back ? GRASS[1] : GRASS[2]);
      }
    };
  leaf(-2.2, 20, 0.075, 1);
  leaf(-0.9, 21, 0.075, 1);
  leaf(-1.62, 13, 0.1, 1);
  leaf(-2.75, 25, 0.06, 0);
  leaf(-0.38, 25, 0.062, 0);
  leaf(-3.35, 20, 0.055, 0);
  leaf(0.2, 20, 0.055, 0);
  leaf(-1.95, 17, 0.1, 0);
  leaf(-1.15, 18, 0.1, 0);
  q.outline(GRASS[0]);
  p.blit(q, 0, 0);
  const N = ramp('3a1236 74264c b0433f e0753c f8ac52');
  for (const [a, b] of [
    [-3, 3],
    [2, 4],
    [0, 1],
  ])
    p.ball(tx + a, ty + b, 2.7, 2.7, N);
  p.foot = -lean * 0.5;
  return p;
}

/* water that falls: light threads that run down, foam where it lands */
export function fall(p, x, y, w, h, t, C = ramp('2c7cc8 58b4e8 9ce4f4 e4fcfc ffffff')) {
  for (let i = 0; i < w; i++) {
    const R = rng(i * 91 + 7),
      a = R() * 20,
      b = R();
    for (let j = 0; j < h; j++) {
      const s = Math.floor(j - t * 46 + a * 3),
        f = ((s % 17) + 17) % 17;
      p.set(
        x + i,
        y + j,
        C[i === 0 || i === w - 1 ? 1 : f < 3 + b * 4 ? 4 : f < 8 ? 2 : 1 + (b > 0.5 ? 1 : 0)],
      );
    }
  }
  for (let i = -4; i < w + 4; i++) {
    const q = 2 + 2.4 * Math.abs(Math.sin(i * 1.7 + Math.floor(t * 8) * 1.3)) * (i < 0 || i >= w ? 0.6 : 1);
    for (let j = 0; j < q; j++) p.set(x + i, y + h - j, C[j > q - 1.3 ? 4 : 3]);
  }
  return p;
}
/* steam or smoke: soft round puffs that rise and shrink, seen through */
export function puffs(p, x, y, t, { n = 5, up = 26, size = 4, c = hex('#ffffff'), wide = 5 } = {}) {
  for (let i = 0; i < n; i++) {
    const k = (t * 0.22 + i / n) % 1,
      s = size * Math.sin(Math.PI * Math.min(1, k * 0.8 + 0.2)),
      q = new Px(16, 16);
    q.disc(8, 8, s, s, c);
    p.blit(q, x - 8 + Math.sin(k * 6 + i * 2) * wide * k, y - 8 - k * up, { half: true });
  }
  return p;
}

export const door = S(`
...kkkkk...
..kccNNnk..
.kcNnbbbbk.
.kNnbbbbbk.
kcNbbnnbbnk
kNnbbnnbbnk
kNnbbbbbbnk
kNnbbbbYbnk
kNnbbbbbbnk
kNnbbbbbbnk
kNnbbbbbbnk
kkkkkkkkkkk`);
export const pane = S(`
.kkkkkkk.
kNNNNNNNk
kNkkkkkNk
kNYYkYYNk
kNYYkYYNk
kNkkkkkNk
kNYOkYONk
kNOOkOONk
kcccccccc
.kkkkkkk.`);
export const whale = S(`
..............kkkkkkkkkkk.................
..........kkkkBBBBBBBBBBBkkkk.............
........kkBBLLLLLLBBBBBBBBBBBkk...........
......kkBLLLLLLBBBBBBBBBBBBBBBBkk.....kk..
.....kBBLLLBBBBBBBBBBBBBBBBBBBBBBk...kBBk.
....kBBLBBBBBBBBBBBBBBBBBBBBBBBBBBkk.kBBBk
...kBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBkBBDk.
...kBBBBWWkBBBBBBBBBBBBBBBBBBBBBBBBBBBDDk.
..kBBBBBWkkBBBBBBBBBBBBBBBBBBBBBBBBBDDDk..
..kBBBBBkkkBBBBBBBBBBBBBBBBBBBBBBBDDDkk...
..kDBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDkk.....
..kwDDBBBBBBBBBBBBBBBBBBBBBBBDDDDDk.......
..kwwwDDkkDDDDDDDDDDDDDDDDDDDDDDk.........`);
