// The square: a red stair to stand on, two avenues, a narrow tower between them with the great display on it, and signs on everything.
import * as T from '../kit/three.min.js';
import { Bag, Lamps, K } from './stuff.js';
import { Yard, STEEL, IRON } from './build.js';
import { AD } from './ads.js';
import { rng } from '../kit/shape.js';

export const WALL = 33,
  Z0 = -40,
  BACK = 52,
  EYE = [0, 5.2, 15.5];
// how big things are, on a wide screen and on a tall one
export const plan = (narrow) =>
  narrow ? { X: 13.6, lo: 9.4, hi: 26.2, deep: 8, tw: 9.4 } : { X: 17, lo: 9.4, hi: 27.4, deep: 8, tw: 12 };
export function* square(w, signs) {
  const b = new Bag(1 << 17),
    g = new Bag(256),
    L = new Lamps([-116, -1, -230], [116, 62, 62], w.phone ? 3.4 : 2.8),
    r = rng(7),
    y = new Yard(b, L, signs, r),
    { narrow } = w,
    P = (w.shape = plan(narrow)),
    S = signs.id,
    SC = w.stuff.u.uSc.value,
    SN = w.stuff.u.uSn.value,
    SG = w.stuff.u.uSg.value;
  const lay = (x0, z0, x1, z1, h, c, k) =>
      g.face(
        [
          [x0, h, z1],
          [x1, h, z1],
          [x1, h, z0],
          [x0, h, z0],
        ],
        [0, 1, 0],
        c,
        k,
        null,
        0,
        0,
        0,
        255,
      ),
    curb = (x0, z0, x1, z1) => {
      g.to(0, 0, 0);
      lay(x0, z0, x1, z1, 0.15, '#7d7973', K.walk);
      g.box((x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, 0.149, z1 - z0, '#6f6b66', K.walk, { no: 'tu' });
    };
  lay(-WALL - 1, -300, WALL + 1, 64, 0, '#232428', K.road);
  curb(-13, -23, 13, BACK + 1);
  for (const s of [-1, 1]) {
    const a = s * 27,
      e = s * (WALL + 1);
    curb(Math.min(a, e), -23, Math.max(a, e), 64);
    curb(Math.min(a, e), -300, Math.max(a, e), Z0 + 0.5);
  }
  curb(-P.X - 2.2, -300, P.X + 2.2, Z0 + 2.4);
  /* a screen: steel behind, a lit face, a walkway under it. i is its number in the list of lights; without "light" it only shows what number i shows */
  const panel = (
    i,
    x,
    lo,
    wide,
    high,
    {
      film,
      gain = 1,
      light = false,
      z = 0.8,
      frame = '#0c0d10',
      px = wide * 14,
      uv = [0, 0, 1, 1],
      glow = 0,
    } = {},
  ) => {
    b.box(x, lo - 0.25, z / 2, wide + 0.5, high + 0.5, z - 0.06, frame, K.metal, { no: 'b' });
    b.wall(x - wide / 2, lo, x + wide / 2, lo + high, z, '#ffffff', K.screen, {
      uv,
      seed: Math.min(255, px / 4),
      a: i,
    });
    if (light) {
      const c = b.out(x, lo + high / 2, z);
      SC[i].set(...c, wide / 2);
      SN[i].set(b.s, b.c, high / 2, film);
      SG[i] = gain;
    } else if (glow) {
      const c = b.out(x, lo + high / 2, z + 1.2);
      L.add(
        c,
        [9, 7, 8].map((v) => (v * glow * wide * high) / 40),
        Math.max(wide, high) * 0.3,
        26,
        [b.s, 0, b.c],
      );
    }
  };
  const neon = (x, lo, ww, hh, z, col, t = 0.16) => {
    for (const [X0, Y0, W0, H0] of [
      [x, lo - t, ww + t * 2, t],
      [x, lo + hh, ww + t * 2, t],
      [x - ww / 2 - t / 2, lo, t, hh],
      [x + ww / 2 + t / 2, lo, t, hh],
    ]) {
      b.box(X0, Y0, z, W0, H0, 0.2, '#0a0a0d', K.metal);
      b.wall(X0 - W0 / 2, Y0, X0 + W0 / 2, Y0 + H0, z + 0.12, col, K.lamp, { seed: 44, b: 255 });
    }
  };
  const catwalk = (x, lo, wide, z = 1.5) => {
    b.box(x, lo - 0.75, z / 2, wide + 0.4, 0.06, z, '#17191c', K.metal, { no: 'b' });
    for (const h of [0.4, 0.85]) b.box(x, lo - 0.75 + h, z, wide + 0.4, 0.04, 0.04, IRON, K.metal);
    for (let i = 0; i <= Math.round(wide / 1.6); i++)
      b.box(
        x - wide / 2 + (i * wide) / Math.round(wide / 1.6),
        lo - 0.75,
        z,
        0.04,
        0.9,
        0.04,
        IRON,
        K.metal,
        { no: 'tu' },
      );
  };
  yield;

  /* the tower in the middle. Its front is cut open: the display is a room, and what is in it can lean out */
  b.to(0, 0, Z0);
  const { X, lo, hi, deep, tw } = P,
    dark = '#17161c';
  b.wall(-X, 0, X, 4.8, 0, dark, K.metal);
  const n = Math.round((X * 2) / 4.2);
  for (let i = 0; i < n; i++) {
    const a = -X + 0.4 + ((X * 2 - 0.8) * i) / n,
      e = -X + 0.4 + ((X * 2 - 0.8) * (i + 1)) / n;
    b.wall(a + 0.08, 0.5, e - 0.08, 4.3, 0.03, '#1b1c20', K.shop, {
      uv: [-1, -1, 1, 1],
      seed: 40 + i * 5,
      a: Math.round(((e - a) / 8) * 255),
      b: Math.round((3.8 / 8) * 255),
    });
    y.lamp((a + e) / 2, 2.4, 0.6, [26, 21, 15], 1.4, 17, [0, -0.1, 1]);
  }
  b.box(0, 4.8, 0.5, X * 2 + 0.6, lo - 5.2, 1.2, '#0b0a0d', K.metal, { no: 'b' });
  for (const h of [4.86, lo - 0.5])
    b.box(0, h, 1.12, X * 2 + 0.6, 0.07, 0.05, '#ffe7c4', K.lamp, { seed: 40, b: 255 });
  w.zip = { at: [0, lo - 0.62, Z0 + 1.14], width: X * 2 - 0.6, high: lo - 5.7 };
  // the frame round the opening: a thin line of white light, so that things can be seen to cross it
  const fr = 0.34;
  for (const [x, yy, ww, hh] of [
    [0, lo - fr, X * 2 + fr * 2, fr],
    [0, hi, X * 2 + fr * 2, fr],
    [-X - fr / 2, lo, fr, hi - lo],
    [X + fr / 2, lo, fr, hi - lo],
  ]) {
    b.box(x, yy, 0, ww, hh, 0.5, '#0a0a0d', K.metal);
    b.wall(x - ww / 2 + 0.06, yy + 0.06, x + ww / 2 - 0.06, yy + hh - 0.06, 0.27, '#fffaf2', K.lamp, {
      seed: 44,
      b: 255,
    });
  }
  b.box(0, hi + fr, -deep / 2, X * 2 + 1, 1.2, deep + 1, dark, K.metal);
  b.box(0, 0, -deep - 12, X * 2, hi + 1.4, 24, dark, K.metal, { no: 'bu' });
  for (const s of [-1, 1]) {
    b.face(
      ((q) => (s > 0 ? q : q.reverse()))([
        [s * (X + fr), 0, 0],
        [s * (X + fr), 0, -deep],
        [s * (X + fr), hi + 1.4, -deep],
        [s * (X + fr), hi + 1.4, 0],
      ]),
      [s, 0, 0],
      dark,
      K.metal,
    );
  }
  SC[0].set(0, (lo + hi) / 2, Z0 + 0.3, X);
  SN[0].set(0, 1, (hi - lo) / 2, AD.cove);
  SG[0] = 1.25;
  // above it: two more screens, the year, and the pole
  const t0 = hi + 1.5,
    tall = 27;
  b.to(-tw, t0, Z0 - 2);
  b.box(tw, 0, -11, tw * 2, tall, 22, '#1a1920', K.metal, { no: 'bu' });
  b.to(0, 0, Z0 - 2);
  const s1 = narrow ? 11 : 13;
  if (!narrow) {
    panel(3, 0, t0 + 1.2, tw * 2 - 2.4, 8, { film: AD.smoke, gain: 1.2, light: true });
    panel(4, 0, t0 + 10.8, tw * 2 - 5, 3.2, { film: AD.gem, gain: 1, light: true });
  } else {
    panel(3, 0, t0 + 1.2, tw * 2 - 2.4, 9, { film: AD.smoke, gain: 1.2, light: true });
    SN[4].set(0, 1, 1, AD.gem);
  }
  const roof = t0 + tall;
  w.last = { at: [0, roof - 1, Z0 - 1.1], width: narrow ? 14.4 : 21.6 };
  for (const x of [-tw, tw])
    for (const zz of [0, -4]) b.box(x, t0, zz, 0.5, tall + 0.6, 0.5, '#3a3a44', K.metal);
  b.box(0, roof, -6, tw * 2 + 0.8, 0.5, 13, '#2b2b33', K.metal);
  w.roof = roof;
  w.neon = neon;
  for (let i = -3; i <= 3; i++) y.lamp((i * tw) / 3, roof + 1, 0, [30, 25, 22], 1, 18, [0, 1, 0.4]);
  yield;
  // the sides of the tower, and the rest of it going back
  for (const s of [-1, 1]) {
    b.to(s * (X + fr), 0, s > 0 ? Z0 : Z0 - 24, (s * Math.PI) / 2);
    for (let i = 0; i < 2; i++)
      panel(s > 0 ? 7 : 8, s > 0 ? 4.4 + i * 11 : 19.4 - i * 11, 10, 8.6, 15, {
        px: 120,
        gain: 1,
        glow: 0.8,
        z: 0.5,
      });
  }
  b.to(-X, 0, Z0 - 24);
  y.tower(X * 2, {
    depth: 60,
    h: 66,
    col: '#6b5f58',
    trim: '#7d7068',
    ground: 'none',
    gh: 6,
    steps: 1,
    side: true,
  });

  /* the walls of the canyon. Every building is dark above and covered in signs below */
  const run = (side, from, to, list) => {
    let at = 0;
    const len = Math.abs(to - from);
    for (const f of list) {
      const ww = f[0];
      if (at + ww > len + 0.5) break;
      b.to(side * WALL, 0, side < 0 ? from - at : to + at, (-side * Math.PI) / 2);
      f[1](ww);
      for (const [x, n] of [
        [ww, 1],
        [0, -1],
      ]) {
        const q = [
          [x, 0, 0.2],
          [x, 0, -30],
          [x, 5.4, -30],
          [x, 5.4, 0.2],
        ];
        b.face(n > 0 ? q : q.reverse(), [n, 0, 0], '#5a4d47', K.stone);
        for (let i = 0; i < 4; i++) {
          const z0 = -2 - i * 7,
            e = [
              [x + n * 0.04, 0.7, z0],
              [x + n * 0.04, 0.7, z0 - 5.4],
              [x + n * 0.04, 4.1, z0 - 5.4],
              [x + n * 0.04, 4.1, z0],
            ];
          b.face(
            n > 0 ? e : e.reverse(),
            [n, 0, 0],
            '#1b1c20',
            K.shop,
            [-1, -1, 1, 1],
            60 + i * 7,
            Math.round((5.4 / 8) * 255),
            Math.round((3.4 / 8) * 255),
          );
        }
      }
      at += ww;
    }
  };
  const tower = (o) => (ww) => y.tower(ww, { depth: 30, ground: 'shop', gh: 5.4, base: 0, steps: 1, ...o }),
    glass = (h, col = '#20242c') =>
      tower({ kind: K.curtain, h, col, trim: '#2a2d34', cw: 1.7, ch: 3.6, sign: ['shoes', 'coffee'] }),
    stone = (h, col) => tower({ h, col, trim: col, sign: ['deli', 'diner'] });
  run(-1, 60, -23, [
    [24, glass(74)],
    [31, stone(52, '#5a4d47')],
    [28, glass(96, '#1a222a')],
  ]);
  run(1, 60, -23, [
    [25, glass(88, '#1d1f28')],
    [40, stone(46, '#544a48')],
    [18, glass(70)],
  ]);
  yield;
  // where the side street goes: on, between more buildings, with its own lights
  for (const s of [-1, 1]) {
    g.to(0, 0, 0);
    lay(
      Math.min(s * (WALL + 1), s * 112),
      Z0 - 2,
      Math.max(s * (WALL + 1), s * 112),
      -23,
      0.01,
      '#232428',
      K.road,
    );
    for (const [z0, z1] of [
      [-90, Z0 + 0.5],
      [-23, 40],
    ])
      curb(Math.min(s * (WALL + 1), s * 112), z0, Math.max(s * (WALL + 1), s * 112), z1);
    b.to(s * 112, 0, s > 0 ? -58 : -8, (-s * Math.PI) / 2);
    y.tower(50, {
      depth: 12,
      h: 58,
      col: '#5a4d47',
      trim: '#6a5d56',
      ground: 'shop',
      gh: 5.4,
      base: 0,
      steps: 1,
      sign: ['records', 'pizza', 'jazz'],
    });
    for (const [zz, turn] of [
      [Z0 - 2, 0],
      [-23, Math.PI],
    ]) {
      const x0 = turn ? (s > 0 ? 112 : -64) : s > 0 ? 64 : -112;
      b.to(x0, 0, zz, turn);
      y.tower(48, {
        depth: 14,
        h: 44,
        col: '#4d423f',
        trim: '#5d504a',
        ground: 'shop',
        gh: 5.4,
        base: 0,
        steps: 1,
        sign: ['noodles', 'diner', 'coffee'],
      });
    }
    for (let i = 0; i < 4; i++) (y.b.to(0, 0, 0), y.mast(s * (46 + i * 17), i % 2 ? -25 : Z0 + 0.6, s * 3));
  }
  yield;
  // signs all the way down: the further, the smaller and the more of them
  const clutter = (side) => {
    let z = -44;
    while (z > -226) {
      const ww = 9 + r() * 8,
        q = side < 0 ? z : z - ww;
      b.to(side * WALL, 0, q, (-side * Math.PI) / 2);
      const mid = ww / 2;
      let h = 6.4 + r() * 1.5;
      const big = (z < -46 && z > -70) || (z < -80 && z > -102) || (z < -112 && z > -140);
      while (h < 34 + r() * 14) {
        const hh = 2.2 + r() * 7,
          w2 = ww * (0.55 + r() * 0.4),
          i = 5 + Math.floor(r() * 6);
        if (r() < 0.74) {
          if (!big || h > 38 || h + hh < 8)
            panel(i, mid, h, w2, hh, {
              px: 90,
              z: 0.4 + r() * 0.9,
              uv: [r() * 0.3, r() * 0.3, 0.7 + r() * 0.3, 0.7 + r() * 0.3],
              glow: z > -150 ? 0.9 : 0,
            });
        } else if (!big) {
          const s = y.pick(['pizza', 'records', 'noodles', 'diner', 'bagels', 'shoes', 'open']);
          b.wall(mid - w2 / 2, h, mid + w2 / 2, h + w2 * 0.21, 0.5, '#ffffff', K.sign, {
            seed: 1,
            a: S[s],
            b: 34,
          });
          y.lamp(mid, h + 1, 1.4, [18, 10, 9], 1, 14, [0, 0, 1]);
        }
        h += hh + 0.5 + r() * 1.6;
      }
      if (r() < 0.7)
        y.blade(
          side < 0 ? ww * 0.9 : ww * 0.1,
          7 + r() * 8,
          0.4,
          y.pick(['hotel', 'jazz', 'bar', 'eat']),
          7 + r() * 5,
          [20, 9, 9],
        );
      z -= ww + 0.4;
    }
  };
  run(-1, Z0 - 2, -240, [
    [22, stone(58, '#4d423f')],
    [30, glass(120, '#1b2029')],
    [24, stone(80, '#5d504a')],
    [34, glass(98)],
    [30, stone(66, '#4f4643')],
    [40, glass(130, '#1a1d26')],
  ]);
  run(1, Z0 - 2, -240, [
    [26, glass(104, '#1b1e27')],
    [20, stone(62, '#5a4e4b')],
    [34, stone(90, '#4c4442')],
    [28, glass(116)],
    [32, stone(70, '#574c48')],
    [40, glass(100, '#181c25')],
  ]);
  yield;
  clutter(-1);
  yield;
  clutter(1);
  yield;
  // the great ones, which light the street
  const L1 = (z) => b.to(-WALL, 0, z, Math.PI / 2),
    R1 = (z) => b.to(WALL, 0, z, -Math.PI / 2);
  L1(-46);
  panel(5, 10, 9, 18, 27, { film: AD.silk, gain: 1.5, light: true, z: 1.5 });
  catwalk(10, 9, 18, 2.4);
  L1(-82);
  panel(6, 8, 7, 15, 19, { film: AD.soda, gain: 1.4, light: true, z: 1.3 });
  L1(-114);
  panel(7, 11, 10, 20, 28, { film: AD.gold, gain: 1.3, light: true, z: 1.4 });
  R1(-68);
  panel(8, 11, 8, 21, 27, { film: AD.sunset, gain: 1.5, light: true, z: 1.5 });
  catwalk(11, 8, 21, 2.4);
  R1(-100);
  panel(9, 9, 7, 14, 20, { film: AD.card, gain: 1.2, light: true, z: 1.3 });
  R1(-138);
  panel(10, 12, 12, 20, 30, { film: AD.smoke, gain: 1.4, light: true, z: 1.4 });
  yield;

  /* to the right: the studio's own display, another room with its front off, and its words beside it. Five square screens run along above */
  const sh = (w.studio = narrow
    ? { z: 15.5, w: 15.6, lo: 0, hi: 0, bz: 15.5 }
    : { z: -11.5, w: 17, lo: 7, hi: 25.5, bz: 5.6 });
  {
    const B = w.boards.lay('studio', narrow ? 350 : 500, narrow ? 16.4 : 14.8);
    if (narrow) {
      sh.lo = B.h + 4;
      sh.hi = sh.lo + 12.5;
    }
    const top = narrow ? B.h + 2.6 : (sh.lo + sh.hi) / 2 + B.h / 2;
    w.boards.hang(B, [WALL - 1.35, top, sh.bz], -Math.PI / 2, 1, 0.35, 1.65);
    b.to(WALL, 0, sh.bz, -Math.PI / 2);
    b.box(0, top - B.h - 0.3, 0.65, B.m + 0.6, B.h + 0.6, 1.3, '#0a0a10', K.metal, { no: 'b' });
    b.wall(-B.m / 2, top - B.h, B.m / 2, top, 1.31, '#0a0a10', K.plain);
    neon(0, top - B.h, B.m, B.h, 1.3, '#ff7a2e');
    for (const s of [-1, 1])
      L.add([WALL - 2.2, top - B.h / 2, sh.bz + s * (B.m / 2 + 1.4)], [34, 13, 4], 3, 18, [0, 0, 0]);
    L.add([WALL - 3, top - B.h / 2, sh.bz], [16, 15, 18], 5, 24, [-1, 0, 0]);
    b.to(WALL, 0, sh.z, -Math.PI / 2);
    const h0 = sh.w / 2;
    for (const [x, yy, ww, hh] of [
      [0, sh.lo - fr, sh.w + fr * 2, fr],
      [0, sh.hi, sh.w + fr * 2, fr],
      [-h0 - fr / 2, sh.lo, fr, sh.hi - sh.lo],
      [h0 + fr / 2, sh.lo, fr, sh.hi - sh.lo],
    ]) {
      b.box(x, yy, 5, ww, hh, 0.5, '#0a0a0d', K.metal);
      b.wall(x - ww / 2 + 0.06, yy + 0.06, x + ww / 2 - 0.06, yy + hh - 0.06, 5.27, '#fffaf2', K.lamp, {
        seed: 44,
        b: 255,
      });
    }
    b.box(0, sh.lo - fr - 0.8, 2.5, sh.w + 1, 0.8, 5, dark, K.metal, { no: 'b' });
    b.box(0, sh.hi + fr, 2.5, sh.w + 1, 0.8, 5, dark, K.metal, { no: 'b' });
    for (const s of [-1, 1])
      b.box(s * (h0 + fr + 0.06), sh.lo - 0.5, 2.5, 0.12, sh.hi - sh.lo + 1, 5, dark, K.metal, { no: 'b' });
    SC[1].set(WALL - 5, (sh.lo + sh.hi) / 2, sh.z, h0);
    SN[1].set(-1, 0, (sh.hi - sh.lo) / 2, AD.studio);
    SG[1] = 1.35;
    const c5 = narrow ? { w: 3, y: sh.hi + 1.6, z: 15.5, gap: 3.25 } : { w: 6, y: 28.4, z: -2.4, gap: 6.55 };
    b.to(WALL, 0, c5.z, -Math.PI / 2);
    [AD.gem, AD.soda, AD.sunset, AD.silk, AD.gold].forEach((film, i) =>
      panel(13 + i, (i - 2) * c5.gap, c5.y, c5.w, c5.w, { film, gain: 1.1, light: true, z: 1.2 }),
    );
  }
  yield;
  {
    const more = (side, list) => {
      for (const [z, yy, ww, hh, i, uv] of list) {
        b.to(side * WALL, 0, z, (-side * Math.PI) / 2);
        panel(i, 0, yy, ww, hh, { px: Math.min(250, ww * 14), z: 1, glow: 0.8, uv: uv || [0, 0, 1, 1] });
      }
    };
    if (!narrow) {
      more(1, [
        [22, 8, 13, 19, 5, [0.1, 0, 0.8, 1]],
        [36, 7, 11, 12, 6],
        [36, 20.5, 11, 9, 7],
        [49, 8, 12, 22, 9],
        [19, 29, 18, 9, 8, [0, 0.2, 1, 0.7]],
        [38, 31.5, 16, 10, 3],
      ]);
      more(-1, [
        [12, 24.4, 19, 9.6, 6, [0, 0.3, 1, 0.8]],
        [12, 35.6, 19, 8, 9, [0, 0.2, 1, 0.62]],
        [-13, 7.4, 9, 13, 10],
        [-13, 22, 9, 9, 7],
        [53, 9, 10, 20, 5],
        [29, 29, 20, 10, 8, [0, 0.25, 1, 0.75]],
      ]);
    } else {
      more(1, [
        [33, 5, 14, 20, 5],
        [49, 6, 12, 22, 8],
        [-2, 6, 13, 24, 6],
        [-15, 8, 11, 20, 7],
        [15.5, 36, 17, 14, 9],
      ]);
      more(-1, [
        [-3, 6, 13, 24, 5],
        [-16, 7, 11, 20, 8],
        [34, 5, 15, 26, 7],
        [50, 6, 12, 22, 6],
        [15.5, 38, 17, 14, 10],
      ]);
    }
    for (const [z, h, name, c] of [
      [-20.6, 9, 'hotel', [20, 9, 9]],
      [30, 12, 'jazz', [9, 16, 20]],
      [43, 6, 'eat', [20, 15, 7]],
    ]) {
      b.to(WALL, 0, z, -Math.PI / 2);
      y.blade(0, h, 0.6, name, 9, c);
    }
    for (const [z, h, name, c] of [
      [-6.6, 9, 'bar', [20, 9, 16]],
      [26, 8, 'hotel', [20, 9, 9]],
      [47, 7, 'jazz', [9, 16, 20]],
    ]) {
      b.to(-WALL, 0, z, Math.PI / 2);
      y.blade(0, h, 0.6, name, 9, c);
    }
    for (const zz of [-19, -4]) L.add([WALL - 3, 14, zz], [42, 17, 5], 5, 26, [0, 0, 0]);
  }
  yield;
  /* behind you: the stage, where the talks are up in lights */
  {
    const B = w.boards.lay('stage', narrow ? 350 : 820, narrow ? 17.4 : 27),
      W = narrow ? 19 : 34,
      H = narrow ? Math.max(B.h + 9, 26) : Math.max(B.h + 7, 19),
      l0 = 5.6,
      top = narrow ? l0 + B.h + 0.8 : l0 + (H + B.h) / 2 - 0.6;
    b.to(0, 0, BACK, Math.PI);
    panel(2, 0, l0, W, H, { film: AD.stage, gain: 1.5, light: true, z: 1 });
    catwalk(0, l0, W, 2.2);
    w.boards.hang(B, [0, top, BACK - 1.2], Math.PI, 2, 1.35, 2.65);
    w.stageTop = l0 + H;
    b.to(WALL, 0, BACK, Math.PI);
    y.tower(WALL * 2, {
      depth: 24,
      h: 64,
      col: '#4d4442',
      trim: '#5a504c',
      ground: 'shop',
      sign: ['hardware', 'books', 'flowers'],
      gh: 5,
      base: 0,
    });
    b.to(0, 0, BACK, Math.PI);
    for (const s of [-1, 1]) {
      panel(s > 0 ? 5 : 8, s * (W / 2 + 5.4), 7, 8.4, 15, { px: 130, z: 1, glow: 1 });
      panel(s > 0 ? 6 : 10, s * (W / 2 + 5.4), 24, 8.4, 8, { px: 130, z: 1, glow: 1 });
    }
    panel(9, 0, l0 + H + 1.6, W * 0.8, 6, { px: 260, uv: [0, 0.3, 1, 0.62], z: 1, glow: 1 });
  }
  yield;
  /* to the left: a big white screen with the posts on it, over a strip of running lights */
  {
    const B = w.boards.lay('news', narrow ? 350 : 560, narrow ? 16.6 : 17.5),
      l0 = narrow ? 3 : 8.4,
      top = l0 + B.h,
      zc = narrow ? 15.5 : 12;
    w.boards.hang(B, [-WALL + 1.35, top, zc], Math.PI / 2, 3, 2.35, 3.65);
    b.to(-WALL, 0, zc, Math.PI / 2);
    b.box(0, l0 - 0.4, 0.65, B.m + 0.8, B.h + 0.8, 1.3, '#d9d6cd', K.metal, { no: 'b' });
    b.wall(-B.m / 2, l0, B.m / 2, top, 1.31, '#f6f5f1', K.lamp, { seed: 1, b: 255 });
    for (const s of [-1, 1])
      L.add([-WALL + 2.4, l0 + B.h / 2, zc + s * (B.m / 2 + 2)], [40, 36, 30], 3, 20, [0, 0, 0]);
    L.add([-WALL + 4, l0 + B.h / 2, zc], [230, 226, 214], 6, 46, [1, 0, 0]);
    w.ticker = { z: zc, y: l0 - 2.6, w: narrow ? 24 : 42 };
    if (!narrow) {
      L1(zc - 10.5);
      panel(11, 6.6, 8, 11.5, 21, { film: AD.gem, gain: 1.4, light: true, z: 1.3 });
      L1(40);
      panel(12, 7.4, 8, 12.6, 19, { film: AD.sunset, gain: 1.3, light: true, z: 1.3 });
    } else {
      L1(zc + 8.4);
      panel(11, 8.4, top + 2.4, 16, 11, { film: AD.gem, gain: 1.3, light: true, z: 1.3 });
      SN[12].set(1, 0, 1, AD.sunset);
    }
  }
  yield;

  /* the red stair you are standing on */
  b.to(0, 0, 0);
  const steps = 13,
    z1 = 1.4,
    run2 = 0.98;
  for (let i = 0; i < steps; i++)
    b.box(0, 0.15, z1 + run2 * (i + 0.5), 17, 0.27 * (i + 1), run2, '#a01014', K.red, { no: 'bu', ao: 200 });
  b.box(0, 0.15, z1 + run2 * steps + 3.5, 17, 0.27 * steps, 7, '#a01014', K.red, { no: 'u', ao: 90 });
  for (const s of [-1, 1]) {
    b.bar([s * 8.4, 1.2, z1], [s * 8.4, 1.2 + 0.27 * steps, z1 + run2 * steps], 0.035, STEEL);
    for (let i = 0; i <= steps; i += 2)
      b.box(s * 8.4, 0.15 + 0.27 * i, z1 + run2 * i, 0.05, 1.06, 0.05, STEEL, K.metal, { no: 'tu' });
  }
  L.add([0, 0.9, -1], [30, 1.6, 1.4], 4, 17, [0, 0.1, -1]);
  w.stairs = { steps, z1, run: run2, rise: 0.27 };
  /* on the ground */
  b.to(0, 0.15, 0);
  for (const z of [-20, 34, -52, -84, -120, -160]) {
    y.mast(-28, z, 5);
    y.mast(28, z - 6, -5);
  }
  y.signal(-12.2, -22.4, 1, 2, -5);
  y.signal(12.2, -22.4, 1, 0, 5);
  y.signal(-28, Z0 + 1.6, 1, 2, 5);
  y.signal(28, Z0 + 1.6, 1, 0, -5);
  y.hydrant(12, -9);
  y.basket(-11.6, -12);
  y.basket(11.8, 3);
  y.boxes(-31, -12, 3);
  y.cart(9.6, -15.5);
  b.to(0, 0, 0);
  y.stack(-23, -31);
  w.stackAt = [-23, 2.5, -31];
  for (const [x, z, n2, t] of [
    [-6, -19.4, 4, 0],
    [5, -20.4, 3, 0],
  ]) {
    b.to(x, 0.15, z, t);
    for (let i = 0; i < n2; i++) {
      const a = i * 2.35 - n2 * 1.17;
      for (const h of [0.18, 1.02]) b.box(a, h, 0, 2.2, 0.05, 0.05, '#8b9096', K.metal);
      for (let k = 0; k <= 11; k++)
        b.box(a - 1.07 + k * 0.194, 0.18, 0, 0.022, 0.86, 0.022, '#8b9096', K.metal, { no: 'tu' });
      for (const e of [-0.8, 0.8]) b.box(a + e, 0, 0, 0.05, 0.2, 0.6, '#8b9096', K.metal);
    }
  }
  if (!w.band) {
    const F = w.boards.lay('last', narrow ? 340 : 430, w.last.width);
    w.boards.hang(F, w.last.at, 0, 4, 3.5, 9);
    b.to(0, 0, w.last.at[2] - 0.06);
    neon(0, w.last.at[1] - F.h, F.m, F.h, 0, '#ffc93d', 0.2);
    L.add([0, w.last.at[1] - F.h / 2, w.last.at[2] + 3], [30, 22, 10], 6, 30, [0, 0, 1]);
  }
  yield;
  const uL = L.done(),
    m = new T.Mesh(b.done(), w.stuff.city(uL)),
    marks = `{float wear=smoothstep(.28,.5,fb(p*2.1+5.));float ax=abs(p.x);float cr=step(13.2,ax)*step(ax,26.8)*(step(-28.6,p.y)*step(p.y,-24.6)+step(-39.,p.y)*step(p.y,-35.2))*smoothstep(0.,.03+aa,.24-abs(fract(p.x/1.2)-.5));float zb=step(ax,13.)*step(-39.,p.y)*step(p.y,-24.)*step(abs(ax-7.),2.2)*smoothstep(0.,.03+aa,.24-abs(fract(p.y/1.2)-.5));float ln=step(-300.,p.y)*smoothstep(.07+aa,.05,abs(ax-21.5))*step(.5,fract(p.y/6.))*(1.-step(-40.,p.y)*step(p.y,-23.));float pt=max(max(cr,zb),ln)*mix(.35,1.,wear);al=mix(al,vec3(.72,.7,.64)*(.8+.3*mid),pt);b*=1.-pt*.6;ro=mix(ro,.6,pt);}`,
    gm = new T.Mesh(g.done(), w.stuff.ground(uL, marks));
  m.frustumCulled = gm.frustumCulled = false;
  return { city: m, ground: gm, uL };
}
