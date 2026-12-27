/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The three displays round you: the studio’s own, the stage with the talks, and a white screen with the posts.
import { K } from './stuff.js';
import { AD } from './ads.js';
import { WALL, BACK } from './place.js';

export function* displays({ w, b, L, y, narrow, SC, SN, SG, panel, neon, catwalk, dark, fr, L1 }) {
  const sh = (w.studio = narrow
    ? { z: 15.5, w: 15.6, lo: 0, hi: 0, bz: 15.5 }
    : { z: -11.5, w: 17, lo: 7, hi: 25.5, bz: 5.6 });
  {
    const B = w.boards.lay('studio', narrow ? 350 : 500, narrow ? 16.4 : 14.8);
    if (narrow) {
      sh.lo = B.h + (w.H < 720 ? 2.86 : 3.7);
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
}
