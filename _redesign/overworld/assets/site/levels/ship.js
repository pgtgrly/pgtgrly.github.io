/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fourth level: a ship in the air, with a sail for every talk. The map lies far below, turned and laid flat like a table.
import { Px, ramp, hex, rng, clamp, mix, sprite } from '../px/px.js';
import { rows, stops, cloud } from '../px/sky.js';
import { drawDog } from '../px/fetch.js';
import { write, width } from '../px/type.js';
import * as World from '../px/world.js';
import * as T from '../px/things.js';

const WOOD = ramp('2c1034 6c2c34 a8502c d88440 f8bc6c ffe4a8'),
  INK = hex('#241040'),
  CLOTH = ['c02848 e8505c ff8c80 ffb8a8', 'c8501c f07830 ffa850 ffd488', '1c6c84 2c9ca0 68ccb8 b0f0d0'].map(
    ramp,
  ),
  CREAM = ramp('c8a8c0 ecd8d8 fff4e4 ffffff'),
  PINK = ramp('8c4c9c c06cac f098b4 ffc8c0 ffece0'),
  FAR = ramp('6c4094 9058a8 b874b4 dc94bc f8bcc4');
const horn = sprite(
  `
..........kkk
.......kkkYYk
....kkkYYYOYk
kkkkYYYOOOOYk
kNNkOOOOOOoYk
kkkkoooOOooYk
....kkkooooOk
.......kkkoOk
..........kkk`,
  { k: INK, Y: hex('#ffe078'), O: hex('#ffa030'), o: hex('#d8601c'), N: hex('#a8502c') },
);
export function make(w, h) {
  const wide = w >= 340,
    years = [...document.querySelectorAll('[data-talk]')].map((a) => a.dataset.year ?? ''),
    n = Math.min(years.length || 3, 15),
    deep = Math.min(3, Math.ceil(n / 4)), // one row of sails, and more of them one above the other when there are many talks
    masts = Math.ceil(n / deep),
    L = Math.round(wide ? Math.min(222, w * 0.47) : w * 0.98),
    x0 = Math.round(wide ? w - L - 4 : w * 0.01),
    deck = Math.round(h * (wide ? 0.7 : 0.4)),
    S = {
      w,
      h,
      wide,
      hor: Math.round(h * (wide ? 0.5 : 0.3)),
      x0,
      L,
      deck,
      years,
      masts,
      bob: 0,
      puff: Array(n).fill(0),
      clap: 0,
      hot: -1,
    };
  const sky = new Px(w, S.hor + 1);
  rows(stops('0:2c2470 .3:7c3c98 .55:d8608c .8:ff9c6c 1:ffe0a0'), S.hor + 1).forEach((c, y) => sky.row(y, c));
  const sx = Math.round(w * (wide ? 0.3 : 0.26)),
    sr = wide ? 34 : 24;
  for (let y = -sr; y < 0; y++) {
    const half = Math.floor(Math.sqrt(sr * sr - y * y));
    if (y > -14 && (y + 60) % 5 < (y + 16) / 7) continue;
    sky.rect(
      sx - half,
      S.hor - 3 + y,
      half * 2,
      1,
      y < -sr * 0.6 ? hex('#fffcd8') : y < -sr * 0.25 ? hex('#ffeca0') : hex('#ffd070'),
    );
  }
  const R = rng(3);
  for (let i = 0; i < 34; i++)
    sky.set((R() * w) | 0, (R() * S.hor * 0.4) | 0, i % 3 ? hex('#a878c8') : hex('#fff0e0'));
  for (let i = 0; i < 6; i++)
    sky.blit(cloud(110, 30 + ((i * 13) % 16), FAR, 40 + i), i * 84 - 34, S.hor - 27 - ((i * 13) % 16));
  S.sky = sky;
  S.clouds = [
    [150, 46, 5, 0.1, 0.08, 9],
    [120, 38, 9, 0.75, 0.02, 7],
    [190, 60, 15, 0.4, 0.62, 26],
    [150, 50, 19, 1.1, 0.82, 38],
  ].map(([a, b, s, x, y, v]) => ({ pic: cloud(a, b, PINK, s), x: x * w, y: Math.round(y * h), v }));
  // hull: planks along a curve, high at both ends
  const D = 58,
    up = (x) => Math.round(9 * ((x / L) * 2 - 1) ** 4 + (x < 34 ? 8 : 0)),
    hull = new Px(L + 26, D + 30),
    O = 20;
  for (let x = 0; x < L; x++) {
    const top = O - up(x),
      u = x / L,
      depth =
        (D - 16) *
          (1 - Math.max(0, (u - 0.62) / 0.38) ** 2.2) *
          (1 - Math.max(0, (0.1 - u) / 0.1) ** 2 * 0.5) +
        5;
    for (let y = top; y < O + depth; y++) {
      const d = y - top,
        b = d % 7,
        edge = O + depth - y;
      let c = d < 3 ? 5 : d < 5 ? 4 : b === 0 ? 1 : b === 1 ? 4 : 3;
      if (d >= 5 && (edge < 8 || u > 0.9)) c = Math.max(1, c - 1);
      if (edge < 3) c = 1;
      if (d > 5 && (x + Math.floor(d / 7) * 17) % 41 === 0 && b) c = 1;
      hull.set(x, y, WOOD[c]);
    }
  }
  hull.outline(() => INK);
  for (let i = 0; i < (wide ? 6 : 5); i++) {
    const x = 40 + i * Math.round((L - 90) / (wide ? 5 : 4));
    hull
      .disc(x, O + 19, 6, 6, INK)
      .disc(x, O + 19, 5, 5, WOOD[4])
      .disc(x, O + 19, 3.6, 3.6, hex('#ffe078'))
      .rect(x - 2, O + 17, 2, 2, hex('#ffffff'));
  }
  S.hull = hull;
  S.O = O;
  const mast = (i) => Math.round(x0 + L * (masts === 1 ? 0.5 : 0.2 + (i * 0.6) / (masts - 1))),
    sw = Math.min(wide ? 66 : 58, Math.round((L * 0.6) / Math.max(1, masts - 1)) - 6);
  S.sails = Array.from({ length: n }, (_, i) => {
    const m = i % masts,
      row = Math.floor(i / masts),
      here = Math.ceil((n - m) / masts), // how many this mast carries
      mid = Math.abs(m - (masts - 1) / 2) < 0.6,
      all = Math.round((deck - 26) * (mid ? 0.74 : 0.56)),
      sh = Math.round((all - 5 * (here - 1)) / here),
      y = deck - 22 - all + row * (sh + 5);
    return {
      x: mast(m),
      y,
      w: (mid ? sw + 6 : sw) - (here - 1 - row) * 6,
      h: sh,
      C: CLOTH[(m + row) % 3],
      top: !row,
      mid,
    };
  });
  const lift = () => S.bob,
    flat = (x, y, len) => ({ x, ys: new Array(len).fill(y), lift });
  S.lines = [
    { name: 'deck', x: x0, ys: Array.from({ length: L }, (_, x) => deck - up(x) + 1), lift },
    ...S.sails.map((s, i) => ({ name: 'yard' + i, ...flat(Math.round(s.x - s.w / 2), s.y - 2, s.w) })),
  ];
  const X = (v) => x0 + L * v,
    last = masts - 1;
  S.again = 0;
  S.route = [
    ['deck', X(0.16)],
    ['deck', X(0.5), 'look', 1],
    ['deck', X(0.8), 'bark', 0.5],
    ['deck', X(0.84), 'bark', 0.5],
    ['deck', X(0.62)],
    ...S.sails
      .slice(0, masts)
      .map((s, i) => [
        'yard' + (last - i),
        S.sails[last - i].x + 4,
        i === 1 ? 'look' : 'glad',
        i === 1 ? 2 : 0.8,
      ]),
    ['deck', X(0.1)],
  ];
  return S;
}
export function start(S) {
  S.did = (act) => {
    if (act === 'bark') S.clap = 1.4;
  };
  S.bark = () => {
    S.clap = 1.4;
  };
}
export function finish(S, dog) {
  dog.place('deck', S.x0 + S.L * 0.8);
}
export function step(S, dt, t) {
  S.bob = Math.round(Math.sin(t * 1.1) * 3);
  S.clap = Math.max(0, S.clap - dt);
  S.puff = S.puff.map((v, i) => mix(v, S.hot === i ? 1 : 0, Math.min(1, dt * 6)));
}
export function press(S, x, y) {
  const i = S.sails.findIndex((s) => Math.abs(x - s.x) < s.w / 2 && y > s.y && y < s.y + s.h);
  if (i >= 0) {
    S.puff[i] = 1.6;
    S.says?.('sail');
    return 'sail';
  }
  if (x > S.x0 + S.L * 0.8 && Math.abs(y - S.deck) < 34) {
    S.clap = 1.4;
    S.says?.('horn');
    return 'horn';
  }
  return '';
}
// the floor of the world: for every line below the horizon, one straight walk over the map. The air between makes it paler, in four steps
const HIGH = 92,
  FIELD = 62,
  MIDDLE = [406, 262];
function floor(p, S, t) {
  const M = World.get().base,
    a = 0.5 + Math.sin(t * 0.05) * 0.5,
    c = Math.cos(a),
    s = Math.sin(a),
    X = MIDDLE[0] - c * 150 + Math.cos(t * 0.035) * 60,
    Y = MIDDLE[1] - s * 150 + Math.sin(t * 0.05) * 40,
    n = S.h - S.hor,
    haze = rows(stops('0:ffd8a0 .14:e8909c .34:9c60bc .7:5c5cc0 1:4c5cbc'), n);
  for (let y = S.hor + 1; y < S.h; y++) {
    const v = y - S.hor,
      z = (HIGH * FIELD) / (v + 5),
      k = (z / FIELD) * 0.42,
      h = haze[v],
      near = v / n,
      dx = -s * k,
      dy = c * k;
    let wx = X + c * z - (dx * S.w) / 2,
      wy = Y + s * z - (dy * S.w) / 2;
    for (let x = 0, o = y * S.w; x < S.w; x++, wx += dx, wy += dy) {
      const i = wx | 0,
        j = wy | 0;
      let q = i >= 0 && j >= 0 && i < M.w && j < M.h ? M.d[j * M.w + i] : 0;
      if (!q) q = ((i >> 3) & 3) === 0 && (j & 15) === 3 ? CREST : DEEP;
      const step = near + ((x + y) & 1 ? 0.02 : -0.02);
      p.d[o + x] =
        step < 0.07
          ? h
          : step < 0.2
            ? thirds(h, q)
            : step < 0.55
              ? ((((q & 0xfefefe) >>> 1) + ((h & 0xfefefe) >>> 1)) | 0xff000000) >>> 0
              : thirds(q, h);
    }
  }
}
const thirds = (a, b) => ((((a & 0xfcfcfc) >>> 2) * 3 + ((b & 0xfcfcfc) >>> 2)) | 0xff000000) >>> 0,
  DEEP = hex('#1f64c4'),
  CREST = hex('#3cacdc');
function sail(p, s, i, S, t) {
  const y0 = s.y + S.bob,
    puff = 5 + S.puff[i] * 5 + Math.sin(t * 1.3 + i),
    C = S.puff[i] > 0.5 ? [...s.C.slice(1), s.C[3]] : s.C;
  if (s.top)
    p.rect(s.x - 2, s.y - (s.mid ? 16 : 8) + S.bob, 5, S.deck - s.y + 14, INK)
      .rect(s.x - 1, s.y - (s.mid ? 15 : 7) + S.bob, 3, S.deck - s.y + 12, WOOD[2])
      .rect(s.x - 1, s.y - 7 + S.bob, 1, S.deck - s.y + 4, WOOD[4]);
  for (let j = 0; j < s.h; j++) {
    const v = j / s.h,
      b = Math.sin(v * Math.PI) * puff,
      l = Math.round(s.x - s.w / 2 + b * 0.9 + v * 2),
      r = Math.round(s.x + s.w / 2 + b - v * 3);
    p.rect(l - 1, y0 + j, r - l + 2, 1, INK);
    for (let x = l; x < r; x++) {
      const u = (x - l) / (r - l),
        st = Math.floor(u * 5) & 1,
        q = u < 0.1 ? 0 : u < 0.3 ? 1 : u > 0.86 ? 3 : 2,
        d = v > 0.9 ? -1 : 0;
      p.set(x, y0 + j, (st ? CREAM : C)[clamp(q + d, 0, 3)]);
    }
  }
  const beam = (y, w) =>
    p
      .rect(s.x - w / 2 - 3, y, w + 6, 4, INK)
      .rect(s.x - w / 2 - 2, y + 1, w + 4, 2, WOOD[3])
      .rect(s.x - w / 2 - 2, y + 1, w + 4, 1, WOOD[5]);
  beam(y0 - 2, s.w);
  beam(y0 + s.h - 1, s.w - 4);
  const yr = S.years[i] ? S.years[i].slice(-2) : '';
  if (yr) {
    const wd = width(yr),
      x = Math.round(s.x - wd / 2 + puff * 0.9),
      y = Math.round(y0 + s.h * 0.42) - 8;
    for (const [a, b] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ])
      write(p, yr, x + a, y + b, INK);
    write(p, yr, x, y, hex('#fff4dc'));
  }
}
export function draw(p, S, t, dog) {
  p.blit(S.sky, 0, 0);
  floor(p, S, t);
  const near = S.clouds.map((c) => ({
    ...c,
    X: ((((c.x - t * c.v) % (S.w + 220)) + S.w + 220) % (S.w + 220)) - 200,
  }));
  for (const c of near.slice(0, 3)) p.blit(c.pic, c.X, c.y);
  const { x0, L, deck, bob } = S;
  p.line(x0 + L - 6, deck - 8 + bob, S.sails[S.masts - 1].x, S.sails[S.masts - 1].y - 6 + bob, INK);
  p.line(x0 + 8, deck - 16 + bob, S.sails[0].x, S.sails[0].y - 6 + bob, INK);
  S.sails.forEach((s, i) => sail(p, s, i, S, t));
  {
    const m = S.sails[Math.floor(S.masts / 2)],
      y = m.y - 16 + bob,
      f = Math.floor(t * 6);
    for (let i = 0; i < 20; i++) {
      const d = Math.round(Math.sin(i * 0.5 - t * 6) * 1.6);
      p.rect(m.x + 2 + i, y + d - 1, 1, 9 - (i >> 2), INK).rect(
        m.x + 2 + i,
        y + d,
        1,
        7 - (i >> 2),
        i & 4 ? hex('#ffa030') : hex('#ffe078'),
      );
    }
    S.flag = f;
  }
  // the rail with those who came to listen
  const f = Math.floor(t * 3);
  for (let i = 0; i < 4; i++) {
    const x = Math.round(x0 + L * (0.3 + i * 0.13)),
      hop = S.clap > 0 && (f + i) & 1 ? 4 : 0;
    p.blit(
      S.clap > 0 ? T.wing[Math.floor(t * 8 + i) & 1] : T.gull[(f + i * 3) % 11 === 0 ? 1 : 0],
      x,
      deck - 11 + bob - hop - (S.clap > 0 ? 4 : 0),
    );
  }
  p.blit(S.hull, x0, deck - S.O + bob);
  for (let x = 40; x < L - 14; x += 12) {
    const y = deck + bob;
    p.rect(x0 + x, y + 1, 3, 6, INK);
  }
  p.blit(horn, x0 + L - 34, deck - 24 + bob);
  p.rect(x0 + L - 30, deck - 16 + bob, 3, 14, INK).rect(x0 + L - 29, deck - 16 + bob, 1, 13, WOOD[4]);
  p.blit(T.crate, x0 + 38, deck - 14 + bob);
  if (dog) {
    drawDog(p, dog);
  }
  p.blit(near[3].pic, near[3].X, near[3].y);
  {
    const x = ((t * 22) % (S.w + 60)) - 30;
    p.blit(T.wing[Math.floor(t * 5) & 1], x, Math.round(S.h * 0.16 + Math.sin(t * 0.9) * 8));
  }
}
