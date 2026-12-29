/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The third level: the studio's workshop. Fetch steps on the switches, the tiles come up, and the round one does the rest its own way.
// All that belongs to the word game. While another one is shown it rests, and a board comes down with that app's picture.
import { Px, ramp, hex, rng, clamp, sprite } from '../px/px.js';
import { land, EARTH, CREAM } from '../px/land.js';
import { rows, stops } from '../px/sky.js';
import { glyph } from '../px/type.js';
import { drawDog } from '../px/fetch.js';
import { boss } from '../px/boss.js';
import { nap, zed } from '../px/mini.js';
import * as T from '../px/things.js';
import { SIZE, picture, squash, drawBoard } from '../px/board.js';
import { speller, tiles as words, guest } from '../speller.js';

const BRICK = ramp('341434 6c2c48 a04850 d07858 f8b070'),
  RUST = ramp('4c1838 8c3040 d06438 f09848 ffc868 ffe898'),
  STONE = ramp('2a2048 5c5088 8c84b8 bcb8e0 ece8fc'),
  STEEL = ramp('20203c 4c5078 8088b0 b8c0dc f0f4ff'),
  IVORY = ramp('3a2030 b8885c ecd0a0 fff0d0 ffffff');
const INK = hex('#17173c'),
  GLOW = ramp('082820 0c4c38 28a070 8cf0b0'),
  FIZZ = {
    k: hex('#17174a'),
    D: hex('#2350c0'),
    B: hex('#3c86f4'),
    L: hex('#86ccff'),
    W: hex('#ffffff'),
    w: hex('#c4d8f8'),
    O: hex('#ff9a28'),
    o: hex('#d8541c'),
    Y: hex('#ffd850'),
    E: hex('#10102c'),
  };
const penguin = [
  `
.....kkkkkk......
...kkLLLBBBkk....
..kLLLBBBBBBBk...
..kLBBBWWBBWWk...
.kLBBBWWWWWWWWk..
.kBBBBWWEWWWEWk..
.kBBBBWWEWWWEWk..
.kBBBBWWkkkkkk...
..kBBBBkYYYOOOk..
..kDBBBWkooook...
.kkkDBWWWWWWk....
kLBBkBWWWWWWWk...
kBBBkBWWWWWWWk...
kDBDkBWWWWWWWwk..
.kkkDBWWWWWWwwk..
...kDDBWWWWwwk...
...kkkkkkkkkkk...
...kOOOkkOOOk....`,
  `
.....kkkkkk......
...kkLLLBBBkk....
kkkLLLBBBBBBBk.kk
kBkLBBBWWBBWWkkBk
kBBkBBWWWWWWWWBBk
.kBBBBWWEWWWEWBk.
..kBBBWWEWWWEWk..
.kBBBBWWkkkkkk...
..kBBBBkYYYOOOk..
..kDBBBWkooook...
...kDBWWWWWWk....
...kBBWWWWWWWk...
...kBWWWWWWWWk...
...kBWWWWWWWWwk..
...kDBWWWWWWwwk..
...kDDBWWWWwwk...
...kkkkkkkkkkk...
...kOOOkkOOOk....`,
].map((s) => sprite(s, FIZZ));

// one wheel with teeth. It turns in eight honest steps
function gear(r, teeth, C, turn) {
  const p = new Px(r * 2 + 8, r * 2 + 8),
    c = r + 4;
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) {
      const dx = x + 0.5 - c,
        dy = y + 0.5 - c,
        d = Math.hypot(dx, dy),
        a = (Math.atan2(dy, dx) / (Math.PI * 2)) * teeth + turn,
        tooth = Math.abs(a - Math.round(a)) < 0.26;
      if (d < r || (tooth && d < r + 3))
        p.set(
          x,
          y,
          d < r * 0.22
            ? 0
            : d < r * 0.36
              ? C[1]
              : d < r * 0.72 && Math.abs((((((a / teeth) * 5) % 1) + 1) % 1) - 0.5) < 0.3
                ? 0
                : dx + dy < -r * 0.5
                  ? C[3]
                  : dx + dy > r * 0.6
                    ? C[1]
                    : C[2],
        );
    }
  return p.outline(() => C[0]);
}
export const tile = (letter, s) => {
  const p = new Px(s, s + 5),
    c = glyph(letter, IVORY[0], s > 15);
  p.rect(1, 0, s - 2, s + 5, IVORY[0])
    .rect(0, 1, s, s + 3, IVORY[0])
    .rect(1, 1, s - 2, s - 2, IVORY[3])
    .rect(1, 1, s - 2, 1, IVORY[4])
    .rect(1, 1, 1, s - 2, IVORY[4])
    .rect(s - 2, 2, 1, s - 3, IVORY[2])
    .rect(1, s - 2, s - 2, 1, IVORY[2])
    .rect(1, s, s - 2, 4, hex('#e8581c'))
    .rect(1, s, s - 2, 1, hex('#ffa030'))
    .rect(1, s + 3, s - 2, 1, hex('#8c2c14'));
  if (letter) p.blit(c, Math.round((s - c.w) / 2), Math.round((s - c.h) / 2));
  else for (let i = 5; i < s - 3; i += 5) p.rect(i, 3, 1, s - 6, IVORY[1]);
  return p;
};

export function make(w, h, pane = false) {
  const wide = w >= 340,
    // Leave headroom for the whole eighty-pixel sign on the small
    // 160×284 stage, with Fetch on the switches underneath it.
    floor = Math.round(Math.max(Math.min(h * 0.46, SIZE + 31), h * (pane ? 0.56 : wide ? 0.44 : 0.335))),
    S = { w, h, wide, floor, T: 0, bang: -1, bits: [], up: 0, calls: 0, shake: 0 },
    back = new Px(w, h),
    R = rng(8);
  // brick, with the evening behind three tall windows
  rows(stops('0:7c4468 .5:94525c 1:70345c'), h).forEach((c, y) => back.row(y, c));
  for (let j = 0; j < h / 7; j++)
    for (let i = -1; i < w / 14 + 1; i++) {
      const x = i * 14 + (j & 1 ? 7 : 0),
        y = j * 7,
        d = R();
      back
        .rect(x, y, 13, 6, d < 0.12 ? BRICK[2] : d < 0.5 ? hex('#8c4c5c') : hex('#7c4058'))
        .rect(x, y, 13, 1, d < 0.5 ? hex('#a86464') : hex('#945464'))
        .rect(x + 13, y, 1, 7, BRICK[1])
        .rect(x, y + 6, 14, 1, BRICK[1]);
    }
  const win = (cx, y, ww, wh) => {
    back.rect(cx - ww / 2 - 2, y, ww + 4, wh, INK);
    back.disc(cx, y, ww / 2 + 2, ww / 2 + 2, INK);
    const E = rows(stops('0:5c3c98 .4:d8608c .75:ff9c60 1:ffd890'), wh + ww / 2);
    for (let j = -ww / 2; j < wh - 2; j++) {
      const half = j < 0 ? Math.floor(Math.sqrt(Math.max(0, (ww / 2) ** 2 - j * j))) : ww / 2;
      back.rect(Math.round(cx - half), Math.round(y + j), half * 2, 1, E[Math.floor(j + ww / 2)]);
    }
    for (let i = 0; i < ww; i++) {
      const m = 9 + 6 * Math.sin((cx + i) * 0.11) + 4 * Math.sin((cx + i) * 0.23);
      for (let j = 0; j < m; j++) back.set(cx - ww / 2 + i, y + wh - 3 - j, hex('#8c3c78'));
    }
    back.rect(cx - 1, y - ww / 2, 2, wh + ww / 2, INK);
    for (let j = 0; j < wh; j += 16) back.rect(cx - ww / 2, y + j, ww, 2, INK);
    back
      .rect(cx - ww / 2 - 4, y + wh - 2, ww + 8, 4, INK)
      .rect(cx - ww / 2 - 3, y + wh - 1, ww + 6, 2, BRICK[3]);
  };
  const wy = wide ? 34 : 44;
  for (const x of wide ? [0.46, 0.6, 0.74] : [0.62, 0.86])
    win(Math.round((w * x) / 2) * 2, wy, wide ? 32 : 26, floor - wy - (wide ? 34 : 40));
  // the way over: a gap in the floor as wide as the word is long
  const list = words.length ? words : Array.from({ length: 5 }, (_, i) => ({ letter: '', i, late: i > 2 })),
    n = list.length,
    late = list.filter((q) => q.late).length,
    side = late > 3 ? 2 : 1,
    room = Math.round(w * (wide ? 0.46 : 0.64)),
    s = clamp(
      Math.min(Math.floor(room / n), Math.floor((floor - 40) / Math.max(1, Math.ceil(late / side))) - 4),
      14,
      wide ? 24 : 26,
    ),
    x0 = Math.round(w * (wide ? 0.335 : 0.2)),
    x1 = x0 + s * n;
  S.size = s;
  S.tiles = list.map((q, i) => ({ ...q, x: x0 + i * s, y: 0, v: 0, in: false, pic: tile(q.letter, s) }));
  S.plank = tile('', s);
  S.x0 = x0;
  S.x1 = x1;
  const slab = (sw, sh, seed) =>
      land(
        (x, y) => {
          const r = 6,
            dx = Math.abs(x - sw / 2) - sw / 2 + r,
            dy = Math.abs(y - sh / 2) - sh / 2 + r;
          return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
        },
        sw,
        sh,
        { m: 6, seed, grass: RUST, a: EARTH, b: CREAM, cap: 6, band: 8 },
      ),
    deep = h - floor + 20,
    L = slab(x0 + 30, deep, 5),
    G = slab(w - x1 + 30, deep, 9);
  S.ground = [
    [L, -30 - 6, floor - 6],
    [G, x1 - 6, floor - 6],
  ];
  const flat = (pic) =>
    Array.from({ length: pic.w }, (_, x) => (pic.tops[x] < 0 ? 9999 : floor + Math.max(1, pic.tops[x] - 5)));
  S.lines = [
    { name: 'left', x: -36, ys: flat(L) },
    { name: 'right', x: x1 - 6, ys: flat(G) },
    ...S.tiles.map((q, i) => ({
      name: 'tile' + i,
      x: q.x,
      ys: new Array(s).fill(floor + 1),
      lift: () => (q.in ? Math.round(q.y) : 9e3),
      bump: (v) => {
        q.v += v * 26;
      },
    })),
  ];
  // what hangs on the wall: turning wheels, and the screen on which Botch can be seen, sleeping
  S.gears = (
    wide
      ? [
          [0.02, 0.3, 17, 10, 1],
          [0.075, 0.42, 11, 7, -1],
          [0.9, 0.2, 20, 12, 1],
          [0.965, 0.37, 12, 7, -1],
        ]
      : [[0.04, 0.3, 13, 8, 1]]
  ).map(([x, y, r, k, d]) => ({
    x: Math.round(x * w),
    y: Math.round(y * h * (wide ? 0.9 : 1)),
    d,
    r,
    pics: Array.from({ length: 4 }, (_, i) =>
      gear(r, k, r > 14 ? STEEL : ramp('401838 8c4c34 c88048 f0b868 ffe8a8'), i / 4),
    ),
  }));
  S.screen = wide
    ? [Math.round(w * 0.115), Math.round(h * 0.16)]
    : [Math.round(w * 0.1), Math.round(h * 0.115)];
  S.side = side;
  S.wall = {
    x: x1 + 6,
    w: side > 1 ? s * 2 : wide ? 26 : 20,
    h: clamp(floor - 24 - Math.ceil(late / side) * (s + 4), 20, 62),
  };
  S.back = back;
  const need = list.filter((q) => !q.late).length,
    start = wide ? w * 0.06 : 12,
    gap = Math.min(24, (x0 - start - 6) / Math.max(1, need));
  S.pads = list.filter((q) => !q.late).map((q, i) => ({ x: Math.round(start + 10 + i * gap), down: 0 }));
  S.need = need;
  S.boss = { x: -30, turn: 0, on: false };
  S.r = wide ? 14 : 12;
  S.again = need + 1;
  const bx = wide ? Math.round((x0 + x1) / 2) : w - 9 - SIZE / 2;
  S.board = { x: Math.round(bx - SIZE / 2), y: -SIZE - 60, v: 0, t: 9, now: null, was: null };
  S.hangs = Math.max(3, floor - SIZE - (wide ? 27 : 30)); // high enough for Fetch to stand under it
  S.rest = false; // true while a different app is shown
  S.low = 0; // how far the wall has gone down into the floor, 0 to 1
  S.turn = 9; // seconds since the letters began to turn over
  S.under = Math.min(x1 - s / 2, bx);
  S.tour = [
    ['left', wide ? 14 : 20],
    ...S.pads.map((q) => ['left', q.x, 'press', 0.3]),
    ['left', x0 - 18, 'look', 1.6],
    ['tile0', x0 + s / 2],
    ['tile' + (need - 1), S.tiles[need - 1].x + s / 2 - 4, 'bark', 0.5],
    ['tile0', x0 + s / 2],
    ['left', x0 - 30, 'wait', 5],
    ['tile0', x0 + s / 2],
    ['right', S.wall.x + 12, 'glad', 2.4],
    ['right', Math.min(w - 26, S.wall.x + 40), 'sit', 3],
    ['tile' + (n - 1), S.tiles[n - 1].x + s / 2],
    ['left', x0 - 14, 'look', 2],
  ];
  S.route = S.tour;
  return S;
}
export function start(S) {
  if (S.gone || S.rest) return;
  Object.assign(S, { T: 0, bang: -1, up: 0, bits: [], shake: 0, gone: false });
  S.boss = { x: -30, turn: 0, on: false };
  for (const q of S.tiles) Object.assign(q, { in: false, y: 0, v: 0 });
  for (const q of S.pads) q.down = 0;
  S.did = (act, n, x) => {
    if (act === 'press')
      raise(
        S,
        S.pads.findIndex((q) => Math.abs(q.x - x) < 2),
      );
  };
}
const raise = (S, i) => {
  const q = S.tiles[i];
  if (!q || q.in) return;
  q.in = true;
  q.y = 46;
  q.v = -260;
  S.pads[i].down = 1;
  S.up++;
  S.says?.('switch', { i });
};
export function finish(S, dog) {
  if (S.rest) {
    dog.place(S.route[1][0], S.under);
    return;
  }
  pictureBridge(S, dog, S.done);
}
// In a still picture the visitor sees each step of the workshop. The
// short bridge ends just before the wall. A tap completes the crossing.
function pictureBridge(S, dog, complete = false) {
  S.done = S.gone = complete;
  S.bang = complete ? 9 : -1;
  S.bits.length = 0;
  S.boss = { x: Math.max(17, S.x0 - 23), turn: 0, on: !complete };
  for (const q of S.tiles) {
    q.in = complete || !q.late;
    q.out = false;
    q.y = q.v = 0;
  }
  for (const q of S.pads) q.down = 1;
  const i = Math.floor(((complete ? S.tiles.length : S.need) - 1) * 0.5);
  dog?.place('tile' + i, S.tiles[i].x + S.size * 0.5);
}
export function tug(S, still) {
  const b = S.board;
  if (still) b.y = b.y === S.hangs ? (S.hangs > 10 ? S.hangs - 10 : 0) : S.hangs;
  else {
    b.v = -235;
    b.was = b.now;
    b.t = 0;
  }
  S.calls = 3.5;
  S.says?.('chain', { pan: 0 });
}
export function light(S, now = false, dog) {
  if (S.rest) return;
  if (now) return pictureBridge(S, dog, !S.done);
  S.tiles.forEach((q, i) => {
    if (!q.late) {
      if (!q.in) raise(S, i);
    } else q.in = false;
  });
  S.gone = false;
  S.bang = -1;
  S.bits = [];
  S.boss = { x: S.x0 - 40, turn: 0, on: true };
}
export function step(S, dt, t, dog) {
  S.T += dt;
  swing(S, dt);
  const B = S.boss,
    W = S.wall;
  for (const q of S.tiles)
    if (q.in) {
      const down = q.out && dog?.on?.name !== 'tile' + q.i ? 70 : 0;
      q.v += ((down - q.y) * 170 - q.v * 11) * dt;
      q.y += q.v * dt;
      if (Math.abs(q.y) < 0.05 && Math.abs(q.v) < 0.5) q.y = q.v = 0;
      if (q.out && q.y > 52) q.in = q.out = false;
    }
  if (!B.on && !S.rest && !S.gone && S.up >= S.need && S.T > 4.4) {
    B.on = true;
    B.x = -20;
    S.says?.('fuse');
  }
  if (B.on) {
    const end = W.x - S.r - 4;
    if (B.x < end) {
      B.x = Math.min(end, B.x + 62 * dt);
      B.turn = Math.floor((B.x + 60) / (S.r * 0.78));
      if (B.x >= S.x0) {
        const q = S.tiles[Math.floor((B.x - S.x0) / S.size)];
        if (q?.in && q !== B.over) {
          q.v += 46;
          B.over = q;
        }
      }
    } else if ((B.shut = (B.shut ?? 0) + dt) > 0.8) burst(S);
  }
  if (S.bang >= 0) S.bang += dt;
  for (const b of S.bits) {
    b.v += 420 * dt;
    b.x += b.u * dt;
    b.y += b.v * dt;
    if (b.y > S.floor - 1 && b.v > 0 && b.t < 2 && (b.x < S.x0 || b.x > S.x1)) {
      b.y = S.floor - 1;
      b.v *= -0.35;
      b.u *= 0.6;
    }
    b.t += dt;
  }
  S.bits = S.bits.filter((b) => b.t < 3 && b.y < S.h);
  S.shake = Math.max(0, S.shake - dt);
  S.calls = Math.max(0, S.calls - dt);
}
function burst(S) {
  const W = S.wall,
    R = rng(4);
  S.boss = { ...S.boss, on: false };
  S.gone = true;
  S.bang = 0;
  S.shake = 0.5;
  S.says?.('bang');
  for (let i = 0; i < 34; i++)
    S.bits.push({
      x: W.x + R() * W.w,
      y: S.floor - R() * W.h,
      u: (R() - 0.35) * 190,
      v: -60 - R() * 190,
      t: 0,
      s: 2 + ((R() * 5) | 0),
      c: 1 + ((R() * 4) | 0),
    });
  let k = 0;
  for (const q of S.tiles)
    if (q.late) {
      q.in = true;
      q.y = -S.wall.h - 40 - 26 * k++;
      q.v = 0;
    }
}
export function press(S, x, y, dog, still) {
  const [a, b] = S.screen,
    c = S.board;
  if (S.rest && x > c.x && x < c.x + SIZE && y > c.y && y < c.y + SIZE) {
    if (!S.next?.()) tug(S, still);
    return 'next';
  }
  if (x > a - 4 && x < a + 80 && y > b - 4 && y < b + 62) {
    S.calls = 4;
    S.says?.('hello');
    return 'hello';
  }
  if (!S.rest && x > S.x0 - 60 && y < S.floor + 30 && y > S.floor - 50 && x < S.x1 + 60) {
    light(S, still, dog);
    S.says?.('fuse');
    return 'fuse';
  }
  return '';
}

// another app: the letters turn over and hide, the wall goes down, and the board comes with a picture. i: its place in the list
export function show(S, { app, i, now = false, dog }) {
  const B = S.board,
    was = S.rest;
  S.rest = app !== speller || !words.length;
  if (S.rest) {
    const pic = picture(app, Math.max(0, i - 1));
    B.was = was && !now ? B.now : null;
    B.now = pic;
    B.motion = app.motion;
    B.t = 0;
    if (!was) B.v = 480;
    S.says?.(was ? 'flip' : 'chain', { pan: 0 });
  }
  if (was !== S.rest) {
    S.turn = 0;
    S.bits.length = 0;
    S.boss = { x: -30, turn: 0, on: false };
    for (const [k, q] of S.tiles.entries()) {
      if (S.rest) {
        if (!q.in) Object.assign(q, { y: 46 + k * 6, v: 0 });
        Object.assign(q, { in: true, out: false });
      } else q.out = q.late && !S.gone;
    }
    for (const q of S.pads) q.down = 1;
    S.up = S.need;
    S.T = 0;
    if (!S.rest) S.says?.('chain', { pan: 0 });
  }
  const m = 'tile' + clamp(Math.floor((S.under - S.x0) / S.size), 0, S.tiles.length - 1),
    side = dog?.on?.name === 'right' ? ['right', S.x1 + 12] : ['left', S.x0 - 12];
  S.route = S.rest
    ? [
        side,
        [m, S.under, 'look', 1.8],
        [m, S.under, 'bark', 0.5],
        [m, S.under, 'glad', 2],
        ['tile0', S.x0 + S.size / 2, 'look', 1.6],
        [m, S.under, 'sit', 3],
      ]
    : S.tour;
  S.again = S.rest ? 1 : S.need + 1;
  if (dog) {
    dog.wait = 0;
    dog.act = '';
    dog.step = S.rest ? (dog.on?.name === m ? 1 : 0) : S.again;
  }
  if (!now) return;
  B.y = S.rest ? S.hangs : -SIZE - 60;
  B.t = S.turn = 9;
  S.low = S.rest ? 1 : 0;
  for (const q of S.tiles) {
    q.y = q.v = 0;
    if (q.out) q.in = q.out = false;
  }
}
// the board on its chains, the wall, and the letters turning over
function swing(S, dt) {
  const B = S.board;
  B.t += dt;
  S.turn += dt;
  S.low = clamp(S.low + (S.rest ? 4.9 : -4.2) * dt);
  if (S.rest) {
    B.v += 1660 * dt;
    B.y += B.v * dt;
    if (B.y > S.hangs) {
      if (B.v > 90) {
        S.says?.('land', { pan: 0 });
        S.shake = Math.max(S.shake, 0.12);
      }
      B.y = S.hangs;
      B.v = B.v > 120 ? Math.max(-128, B.v * -0.18) : 0;
    }
  } else {
    B.v = 0;
    B.y = Math.max(-SIZE - 60, B.y - 880 * dt);
  }
}
// a tile in the way over: its letter, or the plain side while the board has the word
function face(p, S, q) {
  const k = clamp((S.turn - q.i * 0.021) / 0.17),
    back = k < 0.5 !== S.rest,
    y = S.floor + 1 + Math.round(q.y);
  if (k >= 1) p.blit(back ? S.plank : q.pic, q.x, y);
  else squash(p, back ? S.plank : q.pic, q.x, y, Math.abs(Math.cos(k * Math.PI)));
}

// a wall of rough blocks, with the last tiles waiting on top of it
function wall(p, S) {
  const W = S.wall,
    rowsN = Math.floor(W.h / 10);
  for (let j = 0; j < rowsN; j++)
    for (let i = 0; i < 2; i++) {
      const bw = Math.round(W.w / 2),
        x = W.x + i * bw + (j & 1 ? 2 : -1),
        y = S.floor + 2 - (j + 1) * 10;
      p.rect(x - 1, y - 1, bw + 1, 11, STONE[0])
        .rect(x, y, bw - 1, 9, STONE[2])
        .rect(x, y, bw - 1, 2, STONE[3])
        .rect(x, y, 2, 9, STONE[3])
        .rect(x + bw - 2, y + 1, 1, 8, STONE[1])
        .rect(x, y + 8, bw - 1, 1, STONE[1]);
      if ((i + j) % 3 === 0) p.rect(x + 4, y + 4, 3, 1, STONE[1]);
    }
}
function monitor(p, S, t) {
  const [x, y] = S.screen,
    w = 74,
    h = 52,
    awake = S.calls > 0;
  p.rect(x + 30, y - 40, 3, 40, INK).rect(x + 44, y - 40, 3, 40, INK);
  p.rect(x + 1, y, w - 2, h, INK)
    .rect(x, y + 1, w, h - 2, INK)
    .rect(x + 1, y + 1, w - 2, h - 2, RUST[3])
    .rect(x + 1, y + 1, w - 2, 2, RUST[4])
    .rect(x + 1, y + h - 4, w - 2, 3, RUST[2])
    .rect(x + 5, y + 5, w - 20, h - 11, INK);
  for (let j = 0; j < h - 13; j++)
    p.rect(x + 6, y + 6 + j, w - 22, 1, GLOW[(j + Math.floor(t * 6)) % 4 === 0 ? 1 : 0]);
  const s = nap,
    up = awake ? 0 : Math.floor(t * 0.9) & 1;
  for (let j = 0; j < s.h; j++)
    for (let i = 0; i < s.w; i++) {
      const c = s.d[j * s.w + i];
      if (c) p.set(x + 14 + i, y + 23 + j + (j < 12 ? up : 0), c);
    }
  if (awake) {
    p.rect(x + 18, y + 29, 8, 7, hex('#101424'))
      .rect(x + 19, y + 30, 2, 4, GLOW[3])
      .rect(x + 23, y + 30, 2, 4, GLOW[3]);
    p.rect(x + 37, y + 9, 1, 1, 0);
  } else
    for (let i = 0; i < 2; i++) {
      const k = (t * 0.4 + i * 0.5) % 1;
      p.blit(zed, x + 32 + k * 14, y + 24 - k * 16);
    }
  p.rect(x + w - 12, y + 8, 7, 7, INK)
    .rect(x + w - 11, y + 9, 5, 5, IVORY[3])
    .rect(x + w - 9, y + 9, 1, 3, INK);
  for (let j = 0; j < 4; j++) p.rect(x + w - 12, y + 22 + j * 4, 7, 1, INK);
  p.rect(x + w - 10, y + 41, 3, 3, awake ? hex('#8cf0b0') : hex('#e8404c'));
}
export function draw(p, S, t, dog) {
  p.blit(S.back, 0, 0);
  const f = Math.floor(t * 5),
    dx = S.shake > 0 ? (Math.floor(S.shake * 24) & 1 ? 2 : -2) : 0;
  for (const g of S.gears) p.blit(g.pics[(((g.d * f) % 4) + 4) % 4], g.x - g.r - 4, g.y - g.r - 4);
  monitor(p, S, t);
  // far down in the gap something is glowing
  for (let y = S.floor + 4; y < S.h; y++) {
    const k = (y - S.floor) / (S.h - S.floor);
    p.rect(
      S.x0,
      y,
      S.x1 - S.x0,
      1,
      k < 0.18 ? hex('#2c1438') : k < 0.34 ? hex('#4c1c44') : k < 0.52 ? hex('#7c2c44') : hex('#c04c34'),
    );
  }
  for (const q of S.tiles)
    if (q.in)
      p.rect(q.x + Math.round(S.size / 2) - 2, S.floor + S.size + 4 + Math.round(q.y), 4, S.h, INK).rect(
        q.x + Math.round(S.size / 2) - 1,
        S.floor + S.size + 4 + Math.round(q.y),
        1,
        S.h,
        STEEL[2],
      );
  // what goes down into the floor while the board is there
  const gone = Math.round(S.low * (S.wall.h + (S.size + 4) * 3 + 40));
  S.floor += gone;
  if (!S.gone && S.low < 1) wall(p, S);
  let k = 0;
  const W = S.wall;
  for (const q of S.tiles)
    if (q.late && !q.in && S.low < 1) {
      const row = Math.floor(k / S.side),
        col = k % S.side;
      p.blit(
        q.pic,
        W.x + W.w / 2 - (S.size * S.side) / 2 + col * S.size + (row & 1 ? 2 : -1),
        S.floor + 2 - Math.floor(W.h / 10) * 10 - (S.size + 4) * (row + 1),
      );
      k++;
    }
  if (guest === 'fizz' && S.low < 1) {
    const fall = S.gone;
    if (!fall)
      p.blit(
        penguin[Math.floor(t * 3) & 1 && S.boss.on ? 1 : 0],
        W.x + W.w / 2 - 8,
        S.floor + 2 - Math.floor(W.h / 10) * 10 - (S.size + 4) * Math.ceil(k / S.side) - 17,
      );
    else
      p.blit(
        penguin[Math.floor(t * 4) % 4 === 1 ? 1 : 0],
        Math.min(S.w - 20, W.x + (S.wide ? 58 : 14)) + Math.round(S.low * 110),
        S.floor -
          gone -
          16 -
          Math.round(Math.abs(Math.sin(S.low * 14)) * 9) -
          Math.max(0, Math.round(60 * (1 - S.bang * 2))),
      );
  }
  S.floor -= gone;
  drawBoard(p, S.board, t);
  for (const q of S.tiles) if (q.in) face(p, S, q);
  for (const [pic, x, y] of S.ground) p.blit(pic, x, y);
  S.pads.forEach((q, i) => {
    const d = q.down ? 2 : 0,
      y = S.floor - 3 + d;
    p.rect(q.x - 8, y, 16, 5 - d, INK)
      .rect(q.x - 7, y + 1, 14, 3 - d, q.down ? hex('#28a094') : hex('#e8404c'))
      .rect(q.x - 7, y + 1, 14, 1, q.down ? hex('#5ce0c4') : hex('#ff9ab0'));
  });
  for (let i = 0; i < 3; i++)
    p.blit(T.crate, S.w - (S.wide ? 20 : 12) - (i === 2 ? 8 : i * 17), S.floor - 14 - (i === 2 ? 14 : 0));
  const B = S.boss,
    shut = B.shut ?? 0;
  if (S.low < 0.2 && (B.on || S.gone)) {
    const b = S.gone ? { x: W.x + 4, turn: 0 } : B;
    if (B.on || S.gone) {
      const pic = boss(S.r, {
        turn: b.turn % 8,
        say: S.gone ? 0.9 : Math.abs(Math.sin(t * 9)) * 0.7,
        fuse: S.gone ? 0 : shut ? 1 - shut / 0.8 : 1,
        t,
        lit: !S.gone,
      });
      p.blit(
        pic,
        b.x - pic.w / 2 + (shut && B.on && Math.floor(t * 30) & 1 ? 1 : 0),
        S.floor + 2 - S.r - pic.h / 2,
      );
      if (S.gone) T.puffs(p, b.x, S.floor - S.r * 2, t, { n: 3, up: 22, size: 3 });
    }
  }
  if (dog) drawDog(p, dog);
  for (const b of S.bits)
    p.rect(Math.round(b.x) - 1, Math.round(b.y) - 1, b.s + 2, b.s + 2, STONE[0]).rect(
      Math.round(b.x),
      Math.round(b.y),
      b.s,
      b.s,
      STONE[b.c],
    );
  if (S.bang >= 0 && S.bang < 1.1) {
    const k = S.bang / 1.1,
      x = W.x + 8,
      y = S.floor - 26,
      C =
        k < 0.25
          ? ['#ffffff', '#ffe078', '#ffa030']
          : k < 0.55
            ? ['#ffe078', '#ffa030', '#e8581c']
            : ['#c8b8e0', '#a090c4', '#7868a0'];
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4,
        r = (14 + ((i * 7) % 24)) * Math.sqrt(k) * 1.5,
        q = Math.max(0, (13 - (i % 4) * 2) * (1 - k * 0.8));
      p.disc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8 - k * 18, q, q, hex(C[i % 3]));
    }
  }
  if (dx) shove(p, dx);
}
// the whole picture jumps a little to one side
function shove(p, dx) {
  for (let y = 0; y < p.h; y++) {
    const o = y * p.w;
    p.d.copyWithin(o + Math.max(0, dx), o + Math.max(0, -dx), o + p.w - Math.max(0, dx));
  }
}
