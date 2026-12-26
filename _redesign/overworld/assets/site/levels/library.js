/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The second level: the library inside the mountain. It is dark, and only what is near a light can be seen.
import { Px, sprite, ramp, hex, rng, clamp } from '../px/px.js';
import { land, SNOW } from '../px/land.js';
import { rows, stops } from '../px/sky.js';
import { drawDog } from '../px/fetch.js';
import { dark } from '../px/light.js';

const ICE = ramp('1c1c54 40489c 5c70c4 8098dc a4c8f4 d8ecff'),
  DEEP = ramp('1c1c54 343c8c 4c5cb0 6478c8 88a4e8 c8e4ff'),
  WOOD = ramp('2c1838 6c3430 a05838 d08c50 f8c888');
const SPINES = [
    '8c2440 d83c50 ff8c80',
    '1c4c8c 3478d0 80bcff',
    '14645c 2ca088 88e4b4',
    '8c5414 dc9428 ffdc70',
    '542c84 8c54c8 c89cf4',
    '6c6c84 b0b0c8 f0f0ff',
  ].map(ramp),
  K = {
    k: hex('#17173c'),
    O: hex('#ffa030'),
    Y: hex('#ffe078'),
    W: hex('#ffffff'),
    o: hex('#d8541c'),
    b: hex('#6c3430'),
    n: hex('#a05838'),
    N: hex('#d08c50'),
    s: hex('#54587c'),
    S: hex('#9ca0c4'),
    i: hex('#f4ecd8'),
    j: hex('#c8b898'),
    e: hex('#10102c'),
    d: hex('#8c7058'),
    g: hex('#88e4b4'),
  },
  P = (s) => sprite(s, K);
const lantern = [
  `
....kk....
...k..k...
..kkkkkk..
.kssSSssk.
.kkkkkkkk.
.k######k.
.k######k.
.k##**##k.
.k##**##k.
.kkkkkkkk.
..ksSSsk..
...kkkk...`,
].flatMap((s) => [P(s.replace(/#/g, 's').replace(/\*/g, 's')), P(s.replace(/#/g, 'Y').replace(/\*/g, 'W'))]);
// the librarian: an owl with spectacles, who has seen everything twice
const owl = [
  `
.kk......kk.
kdNkkkkkkNdk
kNNNNNNNNNNk
kNWWWNNWWWNk
kWWeWkkWeWWk
kWWeWNNWeWWk
kNWWWOOWWWNk
kNNNNOONNNNk
kdNiiiiiiNdk
kddiijijiddk
kddijijiiddk
kdddiiiidddk
.kddddddddk.
..kOOkkOOk..`,
].flatMap((s) => [
  P(s),
  P(
    s
      .replace('kWWeWkkWeWWk\nkWWeWNNWeWWk', 'kNNNNkkNNNNk\nkkkkkNNkkkkk')
      .replace('kNWWWNNWWWNk', 'kNNNNNNNNNNk'),
  ),
]);
const book = P(`
.kkkkkkkkkk.
kggggkkggggk
kiiiikkiiiik
kijjikkijjik
kiiiikkiiiik
kijjikkijjik
kiiiikkiiiik
.kkkkkkkkkk.`);

/* a case of books: every spine drawn, some leaning, some gone */
export function shelf(w, h, seed) {
  const p = new Px(w, h),
    R = rng(seed),
    each = Math.floor((h - 4) / Math.max(1, Math.round((h - 4) / 16)));
  p.rect(0, 0, w, h, WOOD[0])
    .rect(1, 1, w - 2, 2, WOOD[4])
    .rect(1, 3, 2, h - 4, WOOD[3])
    .rect(w - 3, 3, 2, h - 4, WOOD[1])
    .rect(3, 3, w - 6, h - 4, ramp('20142c')[0]);
  for (let y = 3; y + each <= h; y += each) {
    const foot = y + each - 2;
    let x = 4;
    while (x < w - 5) {
      const bw = 2 + Math.floor(R() * 3),
        bh = Math.min(each - 4, 8 + Math.floor(R() * 5)),
        C = SPINES[Math.floor(R() * 6)],
        d = R();
      if (x + bw > w - 4) break;
      if (d < 0.07) {
        x += 4;
        continue;
      }
      if (d < 0.12 && x + 8 < w - 4) {
        for (let i = 0; i < 3; i++)
          p.rect(x, foot - 3 - i * 3, 8 - i, 2, SPINES[(i + seed) % 6][1]).rect(
            x,
            foot - 3 - i * 3,
            8 - i,
            1,
            SPINES[(i + seed) % 6][2],
          );
        x += 9;
        continue;
      }
      p.rect(x, foot - bh, bw, bh, C[1]).rect(x, foot - bh, 1, bh, C[2]);
      if (bw > 2) {
        p.rect(x + bw - 1, foot - bh, 1, bh, C[0]);
        p.rect(x, foot - bh + 2, bw, 1, C[2]);
        p.rect(x, foot - 3, bw, 1, C[0]);
      }
      x += bw + (R() < 0.2 ? 1 : 0);
    }
    p.rect(1, foot, w - 2, 2, WOOD[3])
      .rect(1, foot, w - 2, 1, WOOD[4])
      .rect(1, foot + 1, w - 2, 1, WOOD[1]);
  }
  return p;
}
const ladder = (h) => {
  const p = new Px(13, h);
  p.rect(0, 0, 3, h, WOOD[0]).rect(10, 0, 3, h, WOOD[0]).rect(1, 0, 1, h, WOOD[4]).rect(11, 0, 1, h, WOOD[3]);
  for (let y = 4; y < h - 2; y += 7) p.rect(2, y, 9, 3, WOOD[0]).rect(3, y + 1, 7, 1, WOOD[4]);
  return p;
};
// a floor of rock with snow on it, and icicles under it
const slab = (w, h, seed) =>
  land(
    (x, y) => {
      const r = 7,
        dx = Math.abs(x - w / 2) - w / 2 + r,
        dy = Math.abs(y - h / 2) - h / 2 + r;
      return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
    },
    w,
    h,
    { m: 6, seed, grass: SNOW, a: ICE, b: DEEP, cap: 6, band: 6, wave: 1.2 },
  );

export function make(w, h) {
  const wide = w >= 340,
    S = { w, h, wide, lit: new Set(wide ? [2, 6] : [4]), sparks: [] },
    back = new Px(w, h);
  rows(stops('0:101040 .5:1c2464 1:2c3c8c'), h).forEach((c, y) => back.row(y, c));
  // floors: [name, left, right, height], as parts of the picture
  const floors = wide
    ? [
        ['hall', -0.04, 1.04, 0.64, 1.05],
        ['left', -0.03, 0.33, 0.41],
        ['right', 0.67, 1.03, 0.41],
        ['top', 0.27, 0.73, 0.2],
        ['nook', 0.86, 1.04, 0.185],
      ]
    : [
        ['hall', -0.1, 1.1, 0.665, 1.05],
        ['left', -0.08, 0.47, 0.5],
        ['right', 0.53, 1.08, 0.375],
        ['top', -0.08, 0.5, 0.24],
        ['nook', 0.66, 1.1, 0.165],
      ];
  const R = rng(11),
    near = new Px(w, h),
    at = (v) => Math.round(v * h);
  // shelves far behind, in one dark colour, then the ones that can be reached
  for (let x = -8; x < w; x += 46)
    for (let y = 6; y < h * 0.72; y += 52)
      if (R() < 0.8) {
        const s = shelf(38, 46, x + y * 3 + 20);
        for (let i = 0; i < s.d.length; i++)
          if (s.d[i]) {
            const c = s.d[i],
              lum = (c & 255) + ((c >> 8) & 255) * 2 + ((c >> 16) & 255);
            s.d[i] = lum > 420 ? hex('#2c3888') : lum > 200 ? hex('#243078') : hex('#18205c');
          }
        back.blit(s, x, y);
      }
  S.lines = [];
  floors.forEach(([name, a, b, y, y2], i) => {
    const x0 = Math.round(a * w),
      fw = Math.round((b - a) * w),
      top = at(y),
      pic = slab(fw, y2 ? at(y2) - top : 18, i * 5 + 3),
      ys = new Array(pic.w);
    for (let x = 0; x < pic.w; x++) ys[x] = pic.tops[x] < 0 ? 9999 : top - 6 + pic.tops[x] + 1;
    S.lines.push({ name, x: x0 - 6, ys });
    let next = 8 + R() * 6;
    const above = Math.min(
      ...floors
        .filter((f) => f !== floors[i] && f[1] < b && f[2] > a && f[3] < y)
        .map((f) => at(y - f[3]) - 26),
      62,
    );
    for (let x = Math.max(4, x0 + 5); x < Math.min(w, x0 + fw) - 30; x += next) {
      const cw = 34 + Math.floor(R() * 3) * 8,
        gap = name === 'hall' && Math.abs(x + cw / 2 - w / 2) < (wide ? 52 : 30);
      next = cw + 2;
      if (gap || (R() < 0.16 && name === 'hall')) {
        next = 26;
        continue;
      }
      const sh = Math.max(20, above - Math.floor(R() * 2) * 14);
      near.blit(shelf(Math.min(cw, w - 2 - x), sh, i * 31 + x), x, top - sh + 4);
    }
    near.blit(pic, x0 - 6, top - 6);
  });
  // tall windows are the only thing that lets a little evening in
  S.lamps = (
    wide
      ? [
          [0.06, 0.24],
          [0.3, 0.24],
          [0.5, 0.34],
          [0.7, 0.24],
          [0.95, 0.24],
          [0.38, 0.05],
          [0.62, 0.05],
        ]
      : [
          [0.12, 0.37],
          [0.42, 0.38],
          [0.84, 0.24],
          [0.12, 0.11],
          [0.5, 0.54],
          [0.88, 0.52],
        ]
  ).map(([x, y]) => [Math.round(x * w), at(y)]);
  const lad = (x, a, b) => near.blit(ladder(at(b) - at(a) + 4), Math.round(x * w), at(a) - 2);
  if (wide) {
    lad(0.3, 0.41, 0.64);
    lad(0.69, 0.2, 0.41);
  } else {
    lad(0.38, 0.5, 0.665);
    lad(0.56, 0.375, 0.5);
    lad(0.4, 0.24, 0.5);
  }
  // the desk in the middle of the hall
  S.desk = [Math.round(w * 0.5) - 24, at(floors[0][3])];
  {
    const d = new Px(48, 20);
    d.rect(0, 0, 48, 20, WOOD[0])
      .rect(1, 1, 46, 3, WOOD[4])
      .rect(1, 4, 46, 2, WOOD[2])
      .rect(3, 7, 42, 13, WOOD[2])
      .rect(3, 7, 42, 1, WOOD[1]);
    for (let i = 0; i < 3; i++)
      d.rect(6 + i * 13, 10, 10, 8, WOOD[1])
        .rect(7 + i * 13, 11, 8, 6, WOOD[3])
        .rect(10 + i * 13, 13, 2, 2, WOOD[0]);
    near.blit(d, S.desk[0], S.desk[1] - 18);
  }
  S.back = back;
  S.near = near;
  const X = (v) => Math.round(v * w);
  S.again = 1;
  S.route = wide
    ? [
        ['hall', X(0.08)],
        ['hall', X(0.2), 'look', 1.1],
        ['hall', X(0.34)],
        ['left', X(0.24)],
        ['left', X(0.07), 'look', 1.5],
        ['left', X(0.26)],
        ['top', X(0.33), 'dig', 0.9],
        ['top', X(0.5), 'glad', 1.4],
        ['top', X(0.68)],
        ['nook', X(0.93), 'look', 1.3],
        ['right', X(0.8), 'bark', 0.5],
        ['right', X(0.72)],
        ['hall', X(0.62)],
        ['hall', X(0.4), 'look', 1.2],
      ]
    : [
        ['hall', X(0.16)],
        ['hall', X(0.8), 'look', 1],
        ['hall', X(0.5)],
        ['left', X(0.36)],
        ['left', X(0.16), 'look', 1.3],
        ['left', X(0.3)],
        ['right', X(0.68), 'dig', 0.9],
        ['right', X(0.86)],
        ['right', X(0.68)],
        ['top', X(0.4)],
        ['top', X(0.18), 'glad', 1.3],
        ['top', X(0.42)],
        ['nook', X(0.8), 'bark', 0.5],
        ['right', X(0.8)],
        ['hall', X(0.6)],
      ];
  return S;
}
// whatever Fetch was looking for comes out of the shelf by itself
export function step(S, dt, t, dog) {
  if (!S.did)
    S.did = (act, n, x, d) => {
      if (act === 'look' || act === 'dig' || act === 'glad')
        S.sparks.push({ x: x + 6 * d.face, y: d.y - 30, t: 0 });
    };
  for (const s of S.sparks) s.t += dt;
  S.sparks = S.sparks.filter((s) => s.t < 2.6);
}
export function press(S, x, y, dog) {
  const n = S.lamps.findIndex(([a, b]) => Math.abs(x - a) < 14 && Math.abs(y - b - 6) < 16);
  if (n >= 0) {
    S.lit.has(n) ? S.lit.delete(n) : S.lit.add(n);
    S.says?.('lantern');
    return 'lantern';
  }
  if (Math.abs(x - S.desk[0] - 24) < 28 && y > S.desk[1] - 42 && y < S.desk[1] + 4) {
    S.says?.('hoot');
    return 'hoot';
  }
  S.sparks.push({ x, y, t: 0 });
  S.says?.('page');
  return '';
}
// with everything lit, for those who want no movement
export function finish(S, dog) {
  S.lit = new Set(S.lamps.keys());
  dog.place(S.wide ? 'top' : 'right', S.w * (S.wide ? 0.5 : 0.68));
}
export const settle = (S) => {
  S.sparks = [];
};
export function draw(p, S, t, dog) {
  p.blit(S.back, 0, 0);
  p.blit(S.near, 0, 0);
  S.lamps.forEach(([x, y], n) => p.blit(lantern[S.lit.has(n) ? 1 : 0], x - 5, y));
  {
    const [x, y] = S.desk;
    p.blit(owl[t % 5.3 > 5.1 ? 1 : 0], x + 17, y - 31);
  }
  if (dog) drawDog(p, dog);
  const L = [[...(dog?.light ?? [0, 0]), (S.wide ? 82 : 66) + Math.sin(t * 7) * 1.2]];
  S.lamps.forEach(([x, y], n) => {
    if (S.lit.has(n)) L.push([x, y + 6, 58 + Math.sin(t * 5 + n) * 1.2]);
  });
  for (const s of S.sparks) L.push([s.x, s.y - s.t * 5, 26 * Math.sin(Math.min(1, s.t / 2.6) * Math.PI)]);
  dark(p, L);
  // two things shine by themselves: the owl's eyes, and a book that has been found
  {
    const [x, y] = S.desk;
    if (t % 5.3 <= 5.1)
      for (const i of [3, 8])
        p.rect(x + 17 + i - 1, y - 27, 1, 2, K.Y).rect(x + 17 + i + 1, y - 27, 1, 2, K.Y);
  }
  for (const s of S.sparks) {
    const k = clamp(s.t / 2.6),
      y = Math.round(s.y - 4 - Math.sin(k * Math.PI) * 12);
    p.blit(book, s.x - 6, y);
    for (let i = 0; i < 6; i++) {
      const a = i + s.t * 2,
        r = 9 + 5 * Math.sin(s.t * 5 + i * 2);
      p.set(Math.round(s.x + Math.cos(a) * r * 1.2), Math.round(y + 4 + Math.sin(a) * r), i & 1 ? K.Y : K.g);
    }
  }
}
