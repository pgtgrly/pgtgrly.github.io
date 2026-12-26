/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The small things on the map: trees, buildings, bridges, and Fetch seen from far up.
import { Px, sprite, ramp, hex, rng, clamp } from './px.js';
import { SNOW } from './land.js';

const K = {
    k: hex('#17174a'),
    d: hex('#0c2a3c'),
    i: hex('#ffffee'),
    I: hex('#f4ecc8'),
    j: hex('#ccc8a4'),
    T: hex('#5ce0c4'),
    t: hex('#28a094'),
    G: hex('#14646c'),
    E: hex('#101424'),
    m: hex('#d4ffd8'),
    O: hex('#ffa030'),
    o: hex('#e8581c'),
    Y: hex('#ffe078'),
    W: hex('#ffffff'),
    w: hex('#c4d8f8'),
    v: hex('#8ea8e0'),
    r: hex('#e8404c'),
    R: hex('#a01c44'),
    p: hex('#ff9ab0'),
    b: hex('#7a3c2c'),
    n: hex('#b8683c'),
    N: hex('#e8a45c'),
    c: hex('#ffe0a0'),
    s: hex('#6c7090'),
    S: hex('#a8b0cc'),
    a: hex('#30304a'),
    B: hex('#3c86f4'),
    L: hex('#86ccff'),
    D: hex('#2350c0'),
    g: hex('#3cb44c'),
  },
  S = (s) => sprite(s, K);

const mini = (feet) =>
  S(`
...............ddd....
...............dOd....
...............dod....
..........ddddddddd...
.dd......dTtdiiiiiid..
did.....dTttdIIIIIIId.
dTd.....dTtdEEEEEEdId.
dtd.....dTtdEmmEmmdId.
.dtd....dtGdEmmEmmdIdd
.dtd....dtGdEEEEEEdIId
..dtdddddtGIIIIIIIIIId
..ddiiiiiddIIIIIIIIIId
..diIIIIIIoOjjjjjjjjd.
..dIIIIIIIooddddddddd.
..dITtttttttd.........
..dtTttttttGd.........
${feet}`);
export const pup = [
  mini(`..dIIdGGdIIdd........
..dIIIddddIIId........
...dddd..dddd.........`),
  mini(`..ddIIdGIIddd........
...dIIIdIIIdd.........
....ddd.dddd..........`),
];
export const tree = [
  S(
    `
....kkkk....
..kkggggkk..
.kgYggggggk.
.kggggggGgk.
kggGggggggGk
kgggggGgggGk
kGgggggggGGk
.kGGgggGGGk.
..kkGGGGkk..
....kbnk....
....kbnk....
.....kk.....`.replace(/Y/g, 'g'),
  ),
  S(`
.....kk.....
....kWWk....
....kWwk....
...kWWwvk...
...kWwtGk...
..kWWWwvGk..
..kwWtwtGk..
.kWWWWwwvGk.
.kwtWwtwtGk.
kGttGttGtGGk
.kkkkbnkkkk.
.....kk.....`),
  S(`
....kkkk....
..kkOOOOkk..
.kOYYOOOOok.
.kOYOOOOook.
kOOOOoOOOook
kOoOOOOOoook
koOOOoOOoook
.kooOOoooRk.
..kkooookk..
....kbnk....
....kbnk....
.....kk.....`),
];
export const blossom = S(`
....kkkk....
..kkppppkk..
.kpWWppppRk.
.kpWpppprrk.
kpppprpppprk
kprppppprrrk
krppprpprrrk
.krrppprrRk.
..kkrrrrkk..
....kbnk....
....kbnk....
.....kk.....`);
export const hut = S(`
......kkk.......
.....kroRk......
....krooRRkkk...
...kroooRRkSk...
..krooooRRRkk...
.kroooooRRRRk...
krooooooRRRRRk..
kkkkkkkkkkkkkkk.
.kIIIIIIjjjjk...
.kIYYIbbjYYjk...
.kIYYIbbjYYjk...
.kIIIIbYjjjjk...
.kkkkkkkkkkkk...`);
// a place on the way: a round plate of stone with the asterisk on it. It is grey until somebody has been there
export const plate = [
  ['s', 'S', 'w', 'a'],
  ['o', 'O', 'Y', 'R'],
].map(([a, b, c, e]) =>
  S(`
....kkkkkkk....
..kk${c}${c}${c}${c}${c}${c}${c}kk..
.k${c}${b}${b}${b}W${b}${b}${b}${b}${b}k.
k${c}${b}W${b}${b}W${b}${b}W${b}${b}${b}k
k${b}${b}${b}WWWWW${b}${b}${b}${a}k
k${b}${b}W${b}${b}W${b}${b}W${b}${a}${a}k
.k${a}${b}${b}${b}W${b}${b}${b}${a}${a}k.
.k${e}kk${a}${a}${a}${a}${a}kk${e}k.
..k${e}${e}kkkkk${e}${e}k..
...kkkkkkkkk...`),
);
export const boat = S(`
......kk......
......kWk.....
.....kkWWk....
....kWkWWWk...
...kWWkWWWWk..
..kWWWkWWWWWk.
..kkkkkkkkkkk.
.....kbk......
knnnnnnnnnnnnk
.kbnnnnnnnnbk.
..kbbbbbbbbk..
...kkkkkkkk...`);
const box = (p, x, y, w, h, C, line = K.k) => {
  p.rect(x, y, w, h, line);
  p.rect(x + 1, y + 1, w - 2, h - 2, C[2]);
  p.rect(x + 1, y + 1, Math.max(1, Math.round(w * 0.28)), h - 2, C[3]);
  p.rect(
    x + w - 1 - Math.max(1, Math.round(w * 0.24)),
    y + 1,
    Math.max(1, Math.round(w * 0.24)),
    h - 2,
    C[1],
  );
  return p;
};
const bricks = (p, x, y, w, h, c, seed) => {
  const R = rng(seed);
  for (let i = 0; i < (w * h) / 34; i++) {
    const a = x + 2 + Math.floor(R() * (w - 6)),
      b = y + 3 + Math.floor((R() * (h - 5)) / 3) * 3;
    p.rect(a, b, 3, 1, c);
  }
};
const roof = (p, cx, y, w, h, C) => {
  for (let j = 0; j < h; j++) {
    const half = (((j + 1) / h) * w) / 2;
    for (let x = Math.round(cx - half); x < Math.round(cx + half); x++) {
      const u = (x - cx) / half;
      p.set(x, y + j, C[j === h - 1 ? 1 : u < -0.45 ? 4 : u < 0.1 ? 3 : u < 0.55 ? 2 : 1]);
    }
  }
};
export const STONE = ramp('3a2c5c 6c5890 a08cc0 ccbce4 f0e6fa'),
  BRICK = ramp('401838 84344c c05844 ec8c54 ffc47c'),
  TILE = ramp('5c1430 a82438 e44c30 ff8440 ffc868');
/* the studio's workshop: brick towers, a chimney, and the round bomb that runs the place on the roof */
export function castle() {
  const p = new Px(84, 84);
  const line = (c) => p.outline(c);
  box(p, 16, 42, 52, 38, BRICK);
  bricks(p, 17, 44, 50, 34, BRICK[1], 3);
  for (let i = 0; i < 6; i++) box(p, 15 + i * 9, 36, 8, 8, BRICK);
  for (const [x, y, w] of [
    [4, 32, 18],
    [62, 32, 18],
  ]) {
    box(p, x, y, w, 48, BRICK);
    bricks(p, x, y, w, 46, BRICK[1], x);
    roof(p, x + w / 2, y - 16, w + 8, 17, TILE);
  }
  p.ball(42, 22, 14, 14, ramp('101426 1c2238 2c3450 485478 8090b8'), { bands: [-0.1, 0.35, 0.72, 0.93] });
  p.rect(46, 6, 7, 5, K.k);
  p.rect(47, 7, 5, 3, K.a);
  for (const [x, y] of [
    [52, 5],
    [54, 3],
    [56, 2],
    [58, 2],
  ])
    p.set(x, y, K.N).set(x + 1, y, K.n);
  for (const [x, y] of [
    [62, 0],
    [62, 4],
    [60, 1],
    [64, 1],
    [60, 3],
    [64, 3],
  ])
    p.set(x, y, K.Y);
  p.rect(61, 1, 3, 3, K.O);
  let cy = 9;
  for (const [x, n] of [
    [46, 2],
    [44, 2],
    [47, 2],
    [45, 1],
    [48, 3],
    [46, 2],
    [49, 2],
  ])
    for (let j = 0; j < n; j++, cy++) p.rect(x, cy, j === 0 ? 4 : 2, 1, K.I);
  p.rect(33, 58, 18, 22, K.k);
  p.disc(42, 58, 9, 8, K.k);
  p.rect(35, 60, 14, 20, K.b);
  p.disc(42, 60, 7, 6, K.b);
  for (let i = 0; i < 4; i++) p.rect(35 + i * 4, 56, 1, 24, K.n);
  p.rect(46, 68, 2, 2, K.Y);
  for (const x of [11, 69])
    for (const y of [40, 56]) {
      p.rect(x - 1, y - 1, 6, 9, K.k);
      p.rect(x, y, 4, 7, K.Y);
      p.rect(x, y + 4, 4, 3, K.O);
    }
  for (const x of [24, 56]) {
    p.rect(x - 1, 51, 6, 8, K.k);
    p.rect(x, 52, 4, 6, K.Y);
  }
  return line((c) => K.k);
}
export const raft = S(`
.kkkkkkkkkkkkkkkkkkkk.
kNNNNNNNNNNNNNNNNNNNNk
knnnnnnnnnnnnnnnnnnnnk
kbbkbbbbbkbbbbbkbbbbbk
.kkkkkkkkkkkkkkkkkkkk.`);
/* the same workshop after the bang: what still stands of the walls, rubble, the round one in the middle, and a flag with the studio's mark */
export function crater() {
  const p = new Px(84, 84),
    R = rng(12),
    jag = (x) => Math.round(6 * Math.abs(Math.sin(x * 0.7)) + 4 * Math.abs(Math.sin(x * 0.31 + 1)));
  for (const [x0, w, top] of [
    [4, 18, 44],
    [16, 52, 60],
    [62, 18, 50],
  ])
    for (let x = x0; x < x0 + w; x++)
      for (let y = top + jag(x); y < 80; y++)
        p.set(
          x,
          y,
          y === top + jag(x)
            ? BRICK[4]
            : (y - 1) % 5 === 0 || (x + (Math.floor(y / 5) & 1) * 4) % 8 === 0
              ? BRICK[1]
              : x < x0 + w * 0.3
                ? BRICK[3]
                : BRICK[2],
        );
  p.disc(42, 76, 21, 9, K.k);
  p.disc(42, 77, 19, 7, hex('#2c1438'));
  p.ball(33, 66, 9, 9, ramp('101426 1c2238 2c3450 485478 8090b8'), { bands: [-0.1, 0.35, 0.72, 0.93] });
  for (const [x, y] of [
    [33, 58],
    [32, 60],
    [31, 62],
    [33, 64],
    [34, 66],
    [32, 68],
  ])
    p.rect(x, y, 2, 2, K.I);
  for (let i = 0; i < 16; i++) {
    const x = 8 + R() * 66,
      y = 72 + R() * 7,
      s = (3 + R() * 4) | 0;
    p.rect(x, y, s, s, BRICK[1])
      .rect(x, y, s, 1, BRICK[4])
      .rect(x, y + 1, s - 1, s - 2, BRICK[3]);
  }
  p.rect(53, 22, 2, 52, K.N);
  for (let i = 0; i < 25; i++) {
    const d = Math.round(Math.sin(i * 0.36) * 1.5);
    p.rect(55 + i, 23 + d, 1, 16, i > 22 ? K.o : K.O).rect(55 + i, 38 + d, 1, 1, K.o);
  }
  for (let i = -5; i <= 5; i++) {
    p.rect(67 + i, 30, 1, 2, K.W).rect(67, 30 + i, 2, 1, K.W);
    if (Math.abs(i) < 5) p.rect(67 + i, 30 + i, 2, 1, K.W).rect(67 + i, 30 - i, 2, 1, K.W);
  }
  return p.outline(() => K.k);
}
/* a snowy mountain with a library in it: a lit arch, steps, and rows of small windows */
export function peak(w = 104, h = 84) {
  const p = new Px(w, h),
    C = ramp('28286c 40489c 5c70c4 7c9ce0 a4c8f4'),
    P = [
      [0.5, 1, 0.3],
      [0.24, 0.6, 0.22],
      [0.78, 0.66, 0.23],
      [0.1, 0.34, 0.16],
      [0.93, 0.36, 0.15],
    ],
    top = new Float32Array(w),
    who = [];
  for (let x = 0; x < w; x++) {
    let m = 0;
    P.forEach(([u, v, q], i) => {
      const d = Math.abs(x / w - u) / q,
        y = (h - 2) * v * clamp(1 - d ** 0.86) + (d < 1 ? Math.sin(x * 0.8 + i * 3) + Math.sin(x * 0.33) : 0);
      if (y > m) {
        m = y;
        who[x] = i;
      }
    });
    top[x] = m;
  }
  for (let x = 0; x < w; x++) {
    const [u, v] = P[who[x]] ?? P[0],
      H = (h - 2) * v;
    for (let y = Math.ceil(h - top[x]); y < h; y++) {
      const up = h - y,
        side = x - u * w + 3.4 * Math.sin(y * 0.42 + who[x] * 2) + 2.2 * Math.sin(y * 0.17 + 1),
        snow = up > H * (0.5 + 0.1 * Math.sin(x * 0.62) + 0.07 * Math.sin(x * 1.7));
      let c;
      if (snow) c = SNOW[side < -1.5 ? 5 : side < 1.5 ? 4 : side < 8 ? 3 : 2];
      else {
        const k = side < -2 ? 3 : side < 3 ? 2 : 1;
        c =
          C[
            Math.sin(x * 0.55 + y * 0.8) > 0.7 && k > 0
              ? k - 1
              : Math.sin(x * 0.7 - y * 0.5) > 0.86
                ? k + 1
                : k
          ];
      }
      p.set(x, y, c);
    }
  }
  const cx = Math.round(w / 2);
  p.rect(cx - 12, h - 26, 24, 26, K.k);
  p.disc(cx, h - 26, 12, 11, K.k);
  p.rect(cx - 10, h - 26, 20, 26, STONE[3]);
  p.disc(cx, h - 26, 10, 9, STONE[3]);
  p.rect(cx - 7, h - 24, 14, 24, K.k);
  p.disc(cx, h - 24, 7, 7, K.k);
  p.rect(cx - 6, h - 23, 12, 23, K.O);
  p.disc(cx, h - 23, 6, 6, K.Y);
  p.rect(cx - 4, h - 20, 8, 20, K.Y);
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) p.rect(cx + s * 4 - 1, h - 20 + i * 5, 3, 3, [K.r, K.B, K.t, K.o][i]);
  for (const [a, b] of [
    [-24, 20],
    [22, 20],
    [-17, 32],
    [15, 32],
    [-31, 12],
    [30, 12],
  ]) {
    p.rect(cx + a - 1, h - b - 1, 5, 7, K.k);
    p.rect(cx + a, h - b, 3, 5, K.Y);
  }
  return p.outline(() => hex('#1c1c54'));
}
/* a ship that hangs in the air under three sails of its own */
export function ship() {
  const p = new Px(78, 70);
  for (const [x, y, w, h, c] of [
    [8, 12, 20, 24, 0],
    [28, 3, 26, 34, 1],
    [54, 12, 18, 24, 0],
  ]) {
    p.rect(x + w / 2 - 1, y - 2, 2, h + 14, K.b);
    for (let j = 0; j < h; j++) {
      const v = j / h,
        half = (w / 2) * (1 - 0.16 * Math.sin(v * Math.PI)),
        bulge = 3.4 * Math.sin(v * Math.PI);
      for (let i = Math.round(-half); i < half; i++) {
        const s = Math.floor((i + 60) / 6) & 1,
          k = i + bulge < -half + 4 ? 1 : 0;
        p.set(
          Math.round(x + w / 2 + i + bulge),
          y + j,
          j === 0 || j === h - 1 ? K.N : s ? (k ? K.R : c ? K.o : K.r) : k ? K.w : K.W,
        );
      }
    }
  }
  for (let j = 0; j < 16; j++) {
    const l = 3 + j * j * 0.05,
      r = 75 - j * j * 0.07 - (j < 3 ? 0 : 1);
    for (let x = Math.round(l); x < r; x++)
      p.set(x, 48 + j, j < 2 ? K.N : j < 4 ? K.c : j % 4 === 3 ? K.b : x < l + 8 ? K.N : j > 11 ? K.b : K.n);
  }
  for (let i = 0; i < 6; i++) {
    p.rect(13 + i * 9, 54, 4, 4, K.k);
    p.rect(14 + i * 9, 55, 2, 2, K.Y);
  }
  p.rect(70, 44, 5, 6, K.n);
  return p.outline(() => K.k);
}
export const light = S(`
.....kkkk.....
....krrrRk....
...kkkkkkkk...
...kYYWWYOk...
...kYWWWYOk...
...kkkkkkkk...
....kWWwvk....
....kWWwvk....
....krrrRk....
....krrrRk....
....kWWwvk....
...kWWWwvvk...
...krrrrRRk...
...krrrrRRk...
...kWWWwvvk...
...kWWkkvvk...
..kWWWbbwvvk..
..kWWWbbwvvk..
..kkkkkkkkkk..`);
export const arrow = S(`
kkkkkkkkk
kYYYYYOOk
.kYYYOOk.
..kYYOk..
...kOk...
....k....`);
export const rock = [
  S(`
....kkkk.....
...kSSssk....
..kwSSsssk...
..kSSSsssak..
.kwSSssssakkk
.kSSSsssaakSk
kSSSssssaassk`),
  S(`
...kkk...
..kwSsk..
.kwSSsak.
.kSSssak.
kSSsssaak`),
];
/* Botch, asleep on one ear beside a mug: big enough to be found on the map of a telephone */
export const nap = S(
  `
......................kkkk...
.....kkkkkkkkk........kook...
...kkYYYYYYYOOkk......kook...
..kYYOOOOOOOOOOok...kkkkk....
.kYOkkkkkkkkkkOook.kSk.......
.kOkEEEEEEEEEEkOokkSk........
kkOkEEEEEEEEEEkOookk.........
kYkkEmmmEEmmmEkOokOk.........
kYkkEEmEEEEmEEkOokOk..kkkkkk.
kOkkEEEEEEEEEEkOokok..kIIIIk.
kkOkEEEEEEEEEEkOookkkkkbbbbkk
.kOOkkkkkkkkkkOookYYOkkIIIjkIk
.kooOOOOOOOOOOookYYYYOkIIIjkIk
..koooooooooooookOYYOokIIIjkk.
...kkkkkkkkkkkkkkoOOokkIIjjk..
..kOOOok.kOOOokkkkoook.kkkk...
..kkkkkk.kkkkkkkkkkkkk........`.replace(/k(o{2})k\.\.\./g, 'k$1k...'),
);
export const zed = S(`
WWWW
..Wk
.Wk.
WWWW
kkkk`);
