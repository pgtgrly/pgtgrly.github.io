/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fifth level: under the sea, where a bottle with a letter in it drifts for every post on the page.
import { Px, ramp, hex, rng, clamp, mix, sprite } from '../px/px.js';
import { rows, stops } from '../px/sky.js';
import { drawDog } from '../px/fetch.js';
import * as T from '../px/things.js';

const DEEP = stops('0:7ce4dc .1:3cbcd8 .3:1c84c8 .6:1c50a4 1:182c74'),
  INK = hex('#0c1444'),
  SAND = ramp('1c3478 34548c 6c84a4 a8b0a8 d8d4b4 f4f0d0');
const CORAL = [
    '5c1450 b8306c f05c7c ff9c94',
    '8c2c1c e05c24 ffa040 ffe08c',
    '3c1c7c 7c3cb8 b874e4 e8b4ff',
    '0c4c5c 14887c 48c890 b4f4a8',
  ].map(ramp),
  Q = {
    k: INK,
    g: hex('#38b4a4'),
    G: hex('#1c7c88'),
    l: hex('#a8f4dc'),
    W: hex('#ffffff'),
    i: hex('#fff0d0'),
    j: hex('#d8b888'),
    r: hex('#e8404c'),
    n: hex('#b8683c'),
    N: hex('#e8a45c'),
    s: hex('#5c6890'),
    S: hex('#98a4c8'),
    d: hex('#30385c'),
    o: hex('#e8581c'),
    O: hex('#ffa030'),
  };
const bottle = sprite(
    `
.....kkkk.....
.....kNnk.....
.....kNnk.....
....kkkkkk....
....klggGk....
....klggGk....
....klggGk....
...kklggGkk...
..klllgggGGk..
.kllkkkkkkgGk.
.klkiiiiiikGk.
klgkijjjjikgGk
klgkiiiiiikgGk
klgkijjjiikgGk
klgkiiiiiikgGk
klgkijjjjikgGk
klgkiiirrikgGk
klgkiiirrikgGk
klggkkkkkkggGk
kllggggggggGGk
.kGgggggggGGk.
..kkkkkkkkkk..`,
    Q,
  ),
  typewriter = sprite(
    `
......kkkkkkkkkkkkkkkk......
......kiiiiiiiiiiiiiik......
......kijjjjijjjijjiik......
......kiiiiiiiiiiiiiik......
......kijjjijjjjiiiiik......
.kkkkkkiiiiiiiiiiiiiikkkkkk.
kSSkssssssssssssssssssssskSk
kSkkkkkkkkkkkkkkkkkkkkkkkkSk
kkkoooooooooooooooooooooOkkk
..koOkkkkkkkkkkkkkkkkkkoOk..
..koOkdddddddddddddddkkoOk..
.koOOkkkkkkkkkkkkkkkkkkOOOk.
.koOkikikikikikikikikikkOOk.
koOOkkkkkkkkkkkkkkkkkkkkOOOk
koOkikikikikikikikikikikkOOk
koOOkkkkkkkkkkkkkkkkkkkkOOOk
.koooooooooooooooooooooooook
..kkkkkkkkkkkkkkkkkkkkkkkkk.`,
    Q,
  );
// branches that split and split again, drawn in whole pixels
function coral(h, C, seed) {
  const p = new Px((h * 1.5) | 0, h + 4),
    R = rng(seed),
    grow = (x, y, a, L, r) => {
      for (let i = 0; i < L; i++) {
        x += Math.cos(a);
        y += Math.sin(a);
        a += (R() - 0.5) * 0.22;
        for (let j = -r; j <= r; j++) p.set(Math.round(x + j), Math.round(y), C[j < 0 ? 3 : j < r ? 2 : 1]);
        if (r > 1) p.set(Math.round(x), Math.round(y) - 1, C[2]);
      }
      if (r > 0.4 && L > 4)
        for (const s of [-1, 1]) grow(x, y, a + s * (0.35 + R() * 0.4), L * 0.72, r - 0.8);
      else p.ball(x, y - 1, 2, 2, C);
    };
  grow(p.w / 2, h + 3, -Math.PI / 2, h * 0.34, 2.4);
  return p.outline(() => C[0]);
}
const fan = (r, C) => {
  const p = new Px(r * 2 + 4, r + 8),
    cx = r + 2,
    cy = r + 2;
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) {
      const d = Math.hypot(x - cx, y - cy),
        a = Math.atan2(y - cy, x - cx);
      if (y <= cy && d < r * (0.92 + 0.08 * Math.cos(a * 14)))
        p.set(
          x,
          y,
          C[
            Math.abs(Math.sin(a * 9 + d * 0.1)) < 0.3 ? 1 : d > r * 0.8 ? 3 : Math.floor(d) % 5 === 0 ? 1 : 2
          ],
        );
    }
  p.rect(cx - 1, cy, 3, 6, C[1]);
  return p.outline(() => C[0]);
};
export function make(w, h) {
  const wide = w >= 340,
    links = document.querySelectorAll('[data-post]'),
    n = links.length || 3,
    S = {
      w,
      h,
      wide,
      swim: true,
      hot: -1,
      n,
      floor: Math.round(h * (wide ? 0.86 : 0.5)),
      nod: Array(n).fill(0),
      tap: 0,
    },
    back = new Px(w, h),
    R = rng(6),
    room = wide ? w * 0.46 : w;
  rows(DEEP, h).forEach((c, y) => back.row(y, c));
  const ridge = (C, base, amp, f, seed) => {
    for (let x = 0; x < w; x++) {
      const top = Math.round(
        base -
          amp * (0.5 + 0.5 * Math.sin(x * f + seed)) -
          amp * 0.5 * Math.sin(x * f * 2.7 + seed * 2) -
          (Math.sin(x * 0.5 + seed) > 0.4 ? 2 : 0),
      );
      for (let y = Math.max(0, top); y < h; y++) back.set(x, y, y - top < 2 ? C[1] : C[0]);
    }
  };
  const F = S.floor;
  ridge([hex('#1c5cac'), hex('#2c78c0')], F - h * 0.16, h * 0.12, 0.021, 1);
  ridge([hex('#1c4490'), hex('#2458a4')], F - h * 0.04, h * 0.1, 0.034, 4);
  for (let x = 0; x < w; x++) {
    const top = Math.round(F + 2.4 * Math.sin(x * 0.05) + 1.4 * Math.sin(x * 0.13 + 1));
    for (let y = top; y < h; y++) {
      const d = y - top,
        v = Math.sin(x * 0.16 + y * 0.9 + 2 * Math.sin(y * 0.3));
      back.set(
        x,
        y,
        SAND[
          d < 1 ? 5 : d < 3 ? 4 : v > 0.75 ? 4 : d < 14 ? 3 : d < 30 ? ((x + y) & 1 && d > 26 ? 2 : 3) : 2
        ],
      );
    }
  }
  S.back = back;
  const plants = [];
  for (let i = 0; i < (wide ? 15 : 8); i++) {
    const x = ((i + 0.2 + R() * 0.6) / (wide ? 15 : 8)) * w,
      k = i % 4,
      C = CORAL[(i * 3) % 4],
      q = i % 3 === 1 ? fan((9 + R() * 7) | 0, C) : coral((18 + R() * 20) | 0, C, i + 3);
    plants.push([q, Math.round(x - q.w / 2), F + 4 + k * 3]);
  }
  S.plants = plants.sort((a, b) => a[2] - b[2]);
  S.weed = Array.from({ length: wide ? 9 : 5 }, (_, i) => ({
    x: Math.round(((i + 0.5) / (wide ? 9 : 5)) * w + (R() - 0.5) * 20),
    h: (34 + R() * (wide ? 60 : 40)) | 0,
    s: R() * 6,
  }));
  S.type = [Math.round(w * (wide ? 0.27 : 0.56)), F + 6];
  // side by side in the order of the page, each at a height of its own (golden steps never put two neighbours level)
  const [left, right, high, low] = wide ? [0.05, 0.46, 0.22, 0.7] : [0.06, 0.94, 0.13, 0.38];
  S.bottles = Array.from({ length: n }, (_, i) => ({
    x: mix(left, right, (i + 0.5) / n) * w,
    y: mix(high, low, (0.2 + i * 0.618) % 1) * h,
    i,
  }));
  S.lines = [];
  S.room = room;
  S.route = [
    [0, 0.04 * w + 14, F - 30],
    ...S.bottles.map((b, i) => [i, b.x + 22, b.y + 14, i & 1 ? 'look' : 'glad', 0.9]),
  ];
  S.route.push([0, wide ? w * 0.3 : w * 0.4, F - 12, 'dig', 1.2]);
  S.again = 1;
  return S;
}
export function finish(S, dog) {
  const b = S.bottles[0];
  dog.x = b.x + 24;
  dog.y = b.y + 14;
  dog.look();
}
export function step(S, dt, t, dog) {
  S.tap = Math.max(0, S.tap - dt);
  S.nod = S.nod.map((v, i) => {
    const b = S.bottles[i],
      near = Math.hypot(b.x - dog.x, b.y - dog.y + 14) < 34;
    return mix(v, S.hot === i ? 1 : near ? 0.6 : 0, Math.min(1, dt * 5));
  });
}
const at = (b, t, S) => [
  Math.round(b.x - 7 + Math.sin(t * 0.5 + b.i * 2) * 3),
  Math.round(b.y - 11 + Math.sin(t * 0.9 + b.i * 1.7) * 4 - S.nod[b.i] * 6),
];
export function press(S, x, y) {
  const i = S.bottles.findIndex((b) => Math.abs(b.x - x) < 14 && Math.abs(b.y - y) < 18);
  if (i >= 0) {
    S.nod[i] = 2.4;
    S.says?.('clink', { i: i * 2 });
    return 'bottle' + i;
  }
  if (Math.abs(x - S.type[0] - 14) < 18 && Math.abs(y - S.type[1]) < 20) {
    S.tap = 1.2;
    S.says?.('type');
    return 'type';
  }
  return '';
}
export function draw(p, S, t, dog) {
  const { w, h } = S;
  for (let y = 0; y < h; y++) {
    const o = y < S.floor - 2 ? Math.round(Math.sin(y * 0.09 + t * 1.5) * 1.4) : 0;
    for (let x = 0, d = y * w; x < w; x++) p.d[d + x] = S.back.d[d + clamp(x + o, 0, w - 1)];
  }
  // light from above, in bands that come and go
  for (let i = 0; i < 5; i++) {
    const a = Math.sin(t * 0.35 + i * 2.1);
    if (a < -0.5) continue;
    const x0 = (w * (i + 0.3)) / 5 + Math.sin(t * 0.13 + i) * 12,
      bw = 9 + a * 7;
    for (let y = 0; y < S.floor * 0.8; y++) {
      const l = Math.round(x0 - y * 0.42 - bw / 2 - y * 0.05),
        r = Math.round(x0 - y * 0.42 + bw / 2 + y * 0.05);
      for (let x = Math.max(0, l); x < Math.min(w, r); x++) {
        if (y > S.floor * 0.5 && (x + y) & 1) continue;
        const c = p.d[y * w + x];
        p.d[y * w + x] = ((((c >>> 2) & 0x3f3f3f) * 3 + 0x343024) | 0xff000000) >>> 0;
      }
    }
  }
  for (const k of S.weed)
    for (let j = 0; j < k.h; j++) {
      const x = Math.round(k.x + Math.sin(j * 0.11 - t * 1.4 + k.s) * j * 0.09),
        y = S.floor + 6 - j,
        fat = j > k.h - 5 ? 0 : 1;
      p.rect(x - 1 - fat, y, 3 + fat * 2, 1, INK)
        .rect(x - fat, y, 1 + fat, 1, CORAL[3][2])
        .rect(x + 1, y, fat, 1, CORAL[3][1]);
      if (j % 9 === 4 && j < k.h - 6) {
        const s = j % 18 === 4 ? 1 : -1;
        for (let i = 1; i < 7; i++)
          p.rect(x + s * (2 + i), y - (i >> 1), 1, 3 - (i >> 2), CORAL[3][i < 3 ? 2 : 3]);
      }
    }
  const f = Math.floor(t * 5);
  for (let i = 0; i < 9; i++) {
    const x = ((t * 15 + (i % 5) * 13 + i * 6) % (w + 120)) - 60,
      y = S.h * (S.wide ? 0.14 : 0.08) + ((i * 11) % 30) + Math.sin(t * 1.2 + i) * 3;
    p.blit(T.fish[(f + i) & 1], x, y);
  }
  for (const [q, x, y] of S.plants) p.blit(q, x, y - q.h);
  {
    const [x, y] = S.type;
    p.blit(typewriter, x, y - 14 - (S.tap > 0 && Math.floor(S.tap * 16) & 1 ? 1 : 0));
    if (S.tap > 0)
      for (let i = 0; i < 4; i++) ring(p, x + 6 + i * 5, y - 20 - (1.2 - S.tap) * 40 - i * 5, 2 + (i & 1));
  }
  for (const b of S.bottles) {
    const [x, y] = at(b, t, S);
    if (S.nod[b.i] > 0.3)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + t,
          r = 17 + Math.sin(t * 4 + i) * 2;
        p.rect(
          Math.round(x + 7 + Math.cos(a) * r),
          Math.round(y + 11 + Math.sin(a) * r),
          2,
          2,
          hex(i & 1 ? '#ffe078' : '#fffff0'),
        );
      }
    p.blit(bottle, x, y);
  }
  if (dog) {
    drawDog(p, dog);
    const [bx, by] = [dog.x + dog.face * 9, dog.y - 24];
    ring(p, bx, by, 15);
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.5 + i / 4) % 1;
      ring(p, dog.x + dog.face * 12 + Math.sin(k * 9 + i) * 3, by - 16 - k * 46, 1 + (i % 3));
    }
  }
  for (let i = 0; i < 7; i++) {
    const k = (t * 0.09 + i * 0.143) % 1;
    ring(p, w * ((i * 0.37) % 1) + Math.sin(k * 14) * 3, S.floor * (1 - k), 1 + (i & 1));
  }
}
// a bubble: an outline you can see through, with a glint
function ring(p, x, y, r) {
  x = Math.round(x);
  y = Math.round(y);
  for (let j = -r; j <= r; j++)
    for (let i = -r; i <= r; i++) {
      const d = Math.hypot(i, j);
      if (d <= r + 0.3 && d > r - 0.8)
        p.set(x + i, y + j, i + j < -r * 0.7 ? hex('#ffffff') : hex('#9ce8f4'));
    }
  if (r > 4)
    p.rect(x - Math.round(r * 0.5), y - Math.round(r * 0.55), 3, 1, hex('#ffffff')).rect(
      x - Math.round(r * 0.62),
      y - Math.round(r * 0.5) + 1,
      1,
      3,
      hex('#ffffff'),
    );
}
