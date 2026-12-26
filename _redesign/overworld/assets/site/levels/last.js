/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last level: night on the last island. Botch has been asleep all this time, and Fetch has the little lamp that belongs on top.
import { Px, ramp, hex, rng, clamp } from '../px/px.js';
import { land } from '../px/land.js';
import { rows, stops, cloud, isle, sea } from '../px/sky.js';
import { drawDog } from '../px/fetch.js';
import { drawBotch, mug } from '../px/botch.js';
import { boss } from '../px/boss.js';
import { zed, light as tower, ship } from '../px/mini.js';
import * as T from '../px/things.js';

const NIGHT = stops('0:0c0c38 .4:241c64 .75:5c3488 1:b8588c'),
  DUSK = ramp('14143c 243c74 2c6c84 48a488 90dc94 e4f8b0'),
  ROSE = ramp('200c34 502458 8c4070 c06888 e8a0a0 ffd0b8'),
  PINK = ramp('200c34 6c3460 a85878 d88c90 f4c0a8 ffe8d0'),
  WATER = stops('0:d0689c .08:7c409c .3:3c2c84 1:14144c'),
  VIOLET = ramp('2c1c60 40287c 583494 7444a4 9058b0');
const SPARK = [
  ['#ffffff', '#ffe078', '#ff8c30', '#8c2c14'],
  ['#ffffff', '#a8fcff', '#3cb4f0', '#1c3c8c'],
  ['#ffffff', '#ffb8d8', '#f04c90', '#6c1450'],
  ['#ffffff', '#dcffa8', '#58d068', '#14544c'],
].map((C) => C.map(hex));
export function make(w, h) {
  const wide = w >= 340,
    S = {
      w,
      h,
      wide,
      hor: Math.round(h * (wide ? 0.46 : 0.47)),
      ground: Math.round(h * (wide ? 0.625 : 0.66)),
      awake: 0,
      rockets: [],
      next: 0,
    },
    back = new Px(w, h),
    R = rng(21);
  rows(NIGHT, S.hor).forEach((c, y) => back.row(y, c));
  for (let i = 0; i < (w * h) / 900; i++) {
    const x = (R() * w) | 0,
      y = (R() * S.hor * 0.9) | 0,
      d = R();
    back.set(x, y, d < 0.3 ? hex('#ffffff') : d < 0.6 ? hex('#a898e0') : hex('#6c60b8'));
    if (d < 0.06)
      back
        .set(x - 1, y, hex('#a898e0'))
        .set(x + 1, y, hex('#a898e0'))
        .set(x, y - 1, hex('#a898e0'))
        .set(x, y + 1, hex('#a898e0'));
  }
  {
    const x = Math.round(w * 0.2),
      y = Math.round(h * 0.17),
      r = wide ? 20 : 16;
    back.ball(x, y, r, r, ramp('c8a8d0 e8d0dc fff0dc fffcf0'), { bands: [0.05, 0.4, 0.72] });
    for (const [a, b, q] of [
      [-6, 3, 3],
      [5, -5, 2.4],
      [6, 7, 2],
      [-4, -8, 1.8],
    ])
      back.disc(x + a, y + b, q, q * 0.9, hex('#e8d0dc'));
    S.moon = x;
  }
  for (let i = 0; i < 5; i++)
    back.blit(
      cloud(130, 26 + ((i * 11) % 14), VIOLET, 60 + i),
      (i * w) / 4 - 60,
      S.hor - 24 - ((i * 11) % 14),
    );
  const H1 = ramp('1c1c5c 24246c 342c80 4c3890 6c48a0');
  back.blit(isle(120, 44, H1, 6, { peaks: 3 }), w * 0.62, S.hor - 40);
  back.blit(isle(90, 22, H1, 9, { peaks: 2, trees: 10 }), w * 0.34, S.hor - 20);
  S.back = back;
  const g = S.ground,
    slab = land(
      (x, y) => Math.max(-y + 7 + 3 * Math.sin(x / 38 + 1) + 1.4 * Math.sin(x / 13), 0 - x - 20, x - w - 40),
      w + 24,
      h - g + 12,
      { m: 6, seed: 5, grass: DUSK, a: ROSE, b: PINK, cap: 8, band: 9, roots: false },
    );
  S.slab = slab;
  S.lines = [
    {
      name: 'hill',
      x: -18,
      ys: Array.from({ length: slab.w }, (_, x) => (slab.tops[x] < 0 ? 9999 : g - 12 + slab.tops[x] + 1)),
    },
  ];
  S.y = (x) => S.lines[0].ys[Math.round(x) + 18] ?? g;
  const X = (v) => Math.round(w * v);
  S.bx = X(wide ? 0.56 : 0.6);
  S.again = 5;
  S.palms = [
    [T.palm(40, 12), X(0.03)],
    [T.palm(34, -10), X(0.97)],
  ].map(([q, x]) => {
    for (let i = 0; i < q.d.length; i++)
      if (q.d[i]) {
        const c = q.d[i];
        q.d[i] = ((((c & 0xfefefe) >>> 1) + ((c & 0xfcfcfc) >>> 2) + 0x100408) | 0xff000000) >>> 0;
      }
    return [q, x];
  });
  S.route = [
    ['hill', X(wide ? 0.1 : 0.1)],
    ['hill', X(wide ? 0.3 : 0.22), 'look', 0.5],
    ['hill', S.bx - 36, 'give', 1.1],
    ['hill', S.bx - 40, 'glad', 3],
    ['hill', S.bx - 58, 'bark', 0.5],
    ['hill', X(0.12), 'look', 1],
    ['hill', X(0.3), 'glad', 1.4],
    ['hill', S.bx - 38, 'sit', 4],
    ['hill', X(wide ? 0.78 : 0.84), 'bark', 0.5],
    ['hill', S.bx - 38, 'glad', 3],
  ];
  return S;
}
export function start(S, dog) {
  S.awake = 0;
  S.rockets = [];
  dog.lamp = true;
  S.did = (act) => {
    if (act === 'give') wake(S, dog);
  };
}
function wake(S, dog) {
  if (S.awake) return;
  S.awake = 0.001;
  dog.lamp = false;
  S.next = 0.5;
  S.says?.('lamp');
}
export const finish = (S, dog) => {
  S.awake = 9;
  dog.lamp = false;
  S.rockets = [
    [0.24, 0.22, 0],
    [0.5, 0.13, 1],
    [0.74, 0.24, 2],
    [0.9, 0.1, 3],
    [0.38, 0.32, 3],
  ].map(([x, y, c], i) => ({ x: x * S.w, y: y * S.h, c, r: 26 + ((i * 7) % 16), t: 0.5 + i * 0.07, up: 0 }));
  dog.place('hill', S.bx - 38);
};
export const settle = (S) => {
  for (const r of S.rockets) if (r.t < 0) r.t = 0.6;
};
export const fire = (S, x, y) => {
  S.rockets.push({
    x,
    y,
    c: S.rockets.length % 4,
    r: 24 + Math.random() * (S.wide ? 24 : 14),
    t: -0.5,
    up: 1,
  });
};
export function press(S, x, y, dog) {
  if (Math.abs(x - S.bx) < 18 && y > S.ground - 48 && y < S.ground + 6) {
    wake(S, dog);
    S.says?.('hello');
    S.wave = 2;
    return 'hello';
  }
  if (y < S.ground) {
    fire(S, x, y);
    S.says?.('rocket');
    return 'rocket';
  }
  return '';
}
export function step(S, dt) {
  if (S.awake) S.awake += dt;
  S.wave = Math.max(0, (S.wave ?? 0) - dt);
  for (const r of S.rockets) {
    const was = r.t;
    r.t += dt;
    if (was < 0 && r.t >= 0) S.says?.('burst', { pan: (r.x / S.w) * 2 - 1 });
  }
  S.rockets = S.rockets.filter((r) => r.t < 1.9);
  if (S.awake && (S.next -= dt) < 0) {
    S.next = 0.45 + Math.random() * 0.6;
    fire(S, S.w * (0.1 + Math.random() * 0.8), S.h * (0.08 + Math.random() * 0.26));
  }
}
// one firework: rays that open quickly, hang, sink a little and go out from the inside. In the sea there is a broken copy of it
const RAYS = [
    [20, 1],
    [13, 0.62],
    [7, 0.3],
  ],
  TAIL = 5;
function burst(p, r, S, water) {
  const C = SPARK[r.c % 4];
  if (r.t < 0) {
    if (water) return;
    const k = (r.t + 0.5) / 0.5,
      y = Math.round(S.ground - 10 + (r.y - S.ground + 10) * (1 - (1 - k) ** 2));
    p.rect(Math.round(r.x), y, 1, 5, C[1]).rect(Math.round(r.x), y + 5, 1, 4, C[2]);
    return;
  }
  const k = 1 - (1 - Math.min(1, r.t / 0.8)) ** 3,
    stage = r.t < 0.3 ? 0 : r.t < 0.85 ? 1 : r.t < 1.35 ? 2 : 3,
    sink = r.t * r.t * 7;
  for (const [n, q] of RAYS)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + q * 2;
      if (stage === 3 && (i + Math.floor(r.t * 9)) & 1) continue;
      for (let j = 0; j < TAIL; j++) {
        const c = stage + (j >> 1);
        if (c > 3) break;
        const d = r.r * q * k * (1 - j * 0.085),
          x = Math.round(r.x + Math.cos(a) * d),
          y = Math.round(r.y + Math.sin(a) * d + sink * (1 - j * 0.1));
        if (water) {
          const m = S.hor + 5 + (S.hor - y) * 0.34;
          if (j === 0 && m < S.ground + 8 && i & 1) p.rect(x - 1, Math.round(m), 3, 1, C[Math.max(1, c)]);
        } else {
          const big = j < 2 && stage < 3 ? 2 : 1;
          p.rect(x, y, big, big, C[c]);
        }
      }
    }
  if (r.t < 0.12) p.disc(r.x, r.y, 5, 5, C[0]);
}
export function draw(p, S, t, dog) {
  const { w, h } = S;
  p.blit(S.back, 0, 0);
  for (const r of S.rockets) burst(p, r, S, false);
  sea(p, S.hor, WATER, t * 0.7, { sun: S.moon, spark: hex('#fff0dc') });
  for (const r of S.rockets) burst(p, r, S, true);
  {
    const v = (S.pic ??= ship());
    p.blit(v, w * (S.wide ? 0.76 : 0.62), h * (S.wide ? 0.16 : 0.19) + Math.sin(t) * 3);
    const up = Math.round(Math.sin(t * 0.9) * 2);
    p.blit(T.whale, w * 0.16, S.hor + 14 + up, { h: 13 - Math.max(0, up) });
    if (S.awake)
      for (let i = 0; i < 9; i++) {
        const k = (t * 1.3 + i / 9) % 1;
        p.rect(
          Math.round(w * 0.16 + 12 + (i - 4) * k * 2.2),
          Math.round(S.hor + 13 - Math.sin(k * Math.PI) * 13),
          1,
          2,
          hex('#c4fcff'),
        );
      }
  }
  for (const [q, x] of S.palms) p.blit(q, x - 33, S.y(x) - q.h + 4);
  {
    const x = Math.round(w * (S.wide ? 0.86 : 0.88));
    p.blit(tower, x - 9, S.y(x) - 18);
  }
  const f = Math.floor(t * 4),
    hop = (i) => (S.awake > 0.6 && (f + i) % 2 ? 3 : 0);
  // everybody from the way here
  const on = (pic, u, i, dx = 0, o) => {
    const x = w * u;
    p.blit(pic, x - pic.w / 2 + dx, S.y(clamp(x, 0, w - 1)) - pic.h - hop(i), o);
  };
  if (S.wide) {
    on(T.seal, 0.74, 1, 0, { flip: true });
    {
      const b = boss(11, { fuse: 0, lit: false, say: S.awake ? Math.abs(Math.sin(t * 5)) * 0.6 : 0 });
      p.blit(b, w * 0.68 - b.w / 2, S.y(w * 0.68) - 11 - b.h / 2 - hop(0));
    }
  } else {
    const b = boss(9, { fuse: 0, lit: false, say: S.awake ? Math.abs(Math.sin(t * 5)) * 0.6 : 0 });
    p.blit(b, w * 0.86 - b.w / 2, S.y(w * 0.86) - 9 - b.h / 2 - hop(0));
  }
  for (const [u, i] of S.wide
    ? [
        [0.17, 0],
        [0.215, 1],
        [0.8, 0],
      ]
    : [[0.12, 1]])
    on(S.awake > 0.6 ? T.wing[(f + i) & 1] : T.gull[0], u, i, 0, { flip: u > 0.5 });
  p.blit(S.slab, -18, S.ground - 12);
  const by = S.y(S.bx),
    nodding = S.awake ? 0 : Math.floor(t * 0.8) & 1,
    happy = S.awake > 0.8;
  p.blit(mug, S.bx + 17, by - 9);
  if (happy) T.puffs(p, S.bx + 21, by - 12, t, { n: 3, up: 16, size: 2, wide: 3 });
  drawBotch(p, S.bx, by, {
    face: happy
      ? S.awake % 3.2 > 3
        ? 'shut'
        : S.awake < 2 || S.awake % 7 > 4.5
          ? 'glad'
          : 'open'
      : S.awake > 0.4
        ? 'open'
        : 'shut',
    arms: happy && (S.awake < 3.4 || S.wave > 0) && f & 1 ? 'up' : 'rest',
    sit: !happy,
    lit: S.awake > 0,
    nod: nodding,
  });
  if (!S.awake)
    for (let i = 0; i < 2; i++) {
      const k = (t * 0.4 + i * 0.5) % 1;
      p.blit(zed, S.bx + 12 + k * 12, by - 34 - k * 20);
    }
  if (dog) drawDog(p, dog);
}
