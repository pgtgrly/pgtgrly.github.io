/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The builder's yard: houses with real window reveals, fire escapes and cornices, towers, shops, lamps, and what stands on a pavement.
import { K } from './stuff.js';
import { TAU } from '../kit/shape.js';

const by = (v) => Math.max(1, Math.min(255, Math.round((v * 255) / 4))),
  cell = (v) => Math.max(1, Math.min(255, Math.round((v * 255) / 8)));
export const BRICK = ['#8a4132', '#9c4f3a', '#74362c', '#a8644a', '#6d3f35', '#b5795a', '#5c3230', '#93583f'],
  PALE = ['#c9b795', '#b9a98c', '#d3c6a8', '#a99d88'],
  IRON = '#22282a',
  STEEL = '#596066',
  DARK = '#15171b';

export class Yard {
  constructor(bag, lamps, signs, r) {
    Object.assign(this, { b: bag, l: lamps, s: signs, r });
  }
  pick(a) {
    return a[Math.floor(this.r() * a.length)];
  }
  lamp(x, y, z, c, size, reach, n) {
    const b = this.b,
      p = b.out(x, y, z),
      m = n && [n[0] * b.c + n[2] * b.s, n[1], -n[0] * b.s + n[2] * b.c];
    this.l?.add(p, c, size, reach, m);
  }
  // one real window: reveals, a pane with a room behind it, a lintel and a sill
  window(
    x,
    y,
    w,
    h,
    {
      col = '#8a4132',
      trim = '#c9b795',
      frame = '#2b2a28',
      deep = 0.2,
      shop = false,
      lintel = 0.2,
      sill = 0.1,
      seed = Math.floor(this.r() * 255),
      ac = 0,
      z = 0,
    } = {},
  ) {
    const b = this.b,
      a = x - w / 2,
      e = x + w / 2,
      k = z - deep,
      t = y + h;
    b.face(
      [
        [a, y, k],
        [a, y, z],
        [a, t, z],
        [a, t, k],
      ].map((p, i, q) => q[[1, 0, 3, 2][i]]),
      [1, 0, 0],
      col,
      K.plain,
      null,
      0,
      0,
      0,
      150,
    );
    b.face(
      [
        [e, y, k],
        [e, y, z],
        [e, t, z],
        [e, t, k],
      ],
      [-1, 0, 0],
      col,
      K.plain,
      null,
      0,
      0,
      0,
      150,
    );
    b.face(
      [
        [a, t, k],
        [e, t, k],
        [e, t, z],
        [a, t, z],
      ].reverse(),
      [0, -1, 0],
      col,
      K.plain,
      null,
      0,
      0,
      0,
      120,
    );
    b.face(
      [
        [a, y, z],
        [e, y, z],
        [e, y, k],
        [a, y, k],
      ],
      [0, 1, 0],
      trim,
      K.plain,
      null,
      0,
      0,
      0,
      190,
    );
    b.wall(a, y, e, t, k, frame, shop ? K.shop : K.pane, {
      uv: [-1, -1, 1, 1],
      seed,
      a: by(w / 2),
      b: by(h / 2),
    });
    if (lintel) b.box(x, t, z + 0.03, w + 0.26, lintel, 0.07, trim, K.plain, { no: 'b' });
    if (sill) b.box(x, y - sill, z + 0.06, w + 0.2, sill, 0.16, trim, K.plain, { no: 'b' });
    if (ac) b.box(x, y, z + 0.06, 0.62, 0.42, 0.5, '#a7a59c', K.metal, { no: 'b' });
  }
  // a wall with a row of openings in it: list is [middle, width], and the wall is filled in around them
  row(x0, x1, y0, y1, wy0, wy1, list, z, col, kind, o = {}) {
    const b = this.b;
    b.wall(x0, y0, x1, wy0, z, col, kind, o);
    b.wall(x0, wy1, x1, y1, z, col, kind, o);
    let x = x0;
    for (const [m, w] of list) {
      b.wall(x, wy0, m - w / 2, wy1, z, col, kind, o);
      x = m + w / 2;
    }
    b.wall(x, wy0, x1, wy1, z, col, kind, o);
  }
  // an old walk-up: shop below, brick above, a cornice on top
  house(
    w,
    {
      floors = 5,
      depth = 16,
      brick = this.pick(BRICK),
      trim = this.pick(PALE),
      ground = 'shop',
      sign = 'deli',
      escape = this.r() < 0.55,
      tank = this.r() < 0.3,
      kind = K.brick,
      fh = 3.3,
      gh = 4.3,
      bays = Math.max(2, Math.round(w / 2.3)),
      win = [1, 1.8],
      hood = null,
      tall = 1,
      cheap = false,
      side = true,
    } = {},
  ) {
    const b = this.b,
      r = this.r,
      top = gh + floors * fh,
      s = w / bays,
      list = Array.from({ length: bays }, (_, i) => [s * (i + 0.5), Math.min(win[0], s * 0.72)]);
    for (let f = 0; f < floors; f++) {
      const y = gh + f * fh,
        a = y + 0.8,
        e = a + Math.min(win[1], fh - 1);
      if (cheap) {
        b.wall(0, y, w, y + fh, 0, brick, K.wall, {
          uv: [0, 0, w, fh],
          seed: 3 + f * 7,
          a: cell(s),
          b: cell(fh),
        });
        continue;
      }
      this.row(0, w, y, y + fh, a, e, list, 0, brick, kind);
      for (const [m, ww] of list)
        this.window(m, a, ww, e - a, {
          col: brick,
          trim,
          lintel: f === floors - 1 ? 0.28 : 0.2,
          ac: r() < 0.1,
        });
      if (f % 2 === 0 && r() < 0.5) b.box(w / 2, y - 0.12, 0.05, w, 0.16, 0.12, trim, K.stone, { no: 'b' });
    }
    // cornice
    const c = this.pick(['#3c4a42', '#5b2f28', '#6d675a', '#2e3a44', trim]);
    b.box(w / 2, top, 0.1, w + 0.1, 0.3, 0.34, c, K.plain, { no: 'b' });
    b.box(w / 2, top + 0.3, 0.22, w + 0.2, 0.34, 0.6, c, K.plain, { no: 'b' });
    b.box(w / 2, top + 0.64, 0.34, w + 0.3, 0.22, 0.86, c, K.plain, { no: 'b' });
    const n = Math.round(w / 0.8);
    for (let i = 0; i < n; i++)
      b.box(((i + 0.5) * w) / n, top + 0.06, 0.3, 0.16, 0.56, 0.34, c, K.plain, { no: 'bt' });
    b.wall(0, top + 0.86, w, top + 1.3, -0.1, brick, K.brick);
    if (side) {
      b.face(
        [
          [w, 0, 0],
          [w, 0, -depth],
          [w, top + 1.2, -depth],
          [w, top + 1.2, 0],
        ],
        [1, 0, 0],
        brick,
        K.brick,
      );
      b.face(
        [
          [0, 0, -depth],
          [0, 0, 0],
          [0, top + 1.2, 0],
          [0, top + 1.2, -depth],
        ],
        [-1, 0, 0],
        brick,
        K.brick,
      );
    }
    b.face(
      [
        [0, top + 0.9, 0],
        [w, top + 0.9, 0],
        [w, top + 0.9, -depth],
        [0, top + 0.9, -depth],
      ],
      [0, 1, 0],
      '#3a3836',
      K.plain,
    );
    if (tank) this.tank(w * (0.3 + r() * 0.4), top + 0.9, -5 - r() * 4);
    else if (r() < 0.6) b.box(w * 0.6, top + 0.9, -6, 2.6, 2.4, 3, '#7a6a5c', K.brick, { no: 'u' });
    if (escape && !cheap) this.escape(s * (bays > 3 ? 1 : 0.5), s * 2, gh, floors, fh);
    if (ground === 'shop') this.shop(w, gh, sign);
    else if (ground === 'stoop') this.stoop(w, gh, brick, trim, list);
    else if (ground === 'shut') this.shut(w, gh);
    return top;
  }
  tank(x, y, z) {
    const b = this.b;
    for (const [i, j] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      b.bar([x + i * 1.1, y, z + j * 1.1], [x + i * 0.95, y + 3, z + j * 0.95], 0.08, STEEL, K.metal);
    b.bar([x - 1.1, y + 0.5, z + 1.1], [x + 1, y + 2.8, z + 1], 0.04, STEEL);
    b.bar([x + 1.1, y + 0.5, z + 1.1], [x - 1, y + 2.8, z + 1], 0.04, STEEL);
    b.drum(x, y + 3, z, 1.5, 1.42, 3.1, '#6b4a34', K.wood, 14);
    b.drum(x, y + 6.1, z, 1.6, 0.05, 1.3, '#4b4038', K.wood, 14, { open: true });
    for (const k of [0.4, 1.4, 2.5]) b.drum(x, y + 3 + k, z, 1.53, 1.52, 0.06, DARK, K.metal, 14);
  }
  escape(x0, wide, gh, floors, fh) {
    const b = this.b,
      c = '#1b1d1f',
      o = { ao: 230 },
      d = 1;
    for (let f = 0; f < floors; f++) {
      const y = gh + f * fh + 0.7,
        x1 = x0 + wide;
      b.box((x0 + x1) / 2, y, d / 2, wide, 0.05, d, c, K.metal, { no: 'b' });
      for (const h of [0.45, 0.92]) {
        b.box((x0 + x1) / 2, y + h, d, wide, 0.035, 0.035, c, K.metal, o);
        for (const x of [x0, x1]) b.box(x, y + h, d / 2, 0.035, 0.035, d, c, K.metal, o);
      }
      const n = Math.round(wide / 0.2);
      for (let i = 0; i <= n; i++)
        b.box(x0 + (wide * i) / n, y, d, 0.02, 0.94, 0.02, c, K.metal, { no: 'tu' });
      for (const x of [x0, x1])
        for (let i = 1; i < 4; i++) b.box(x, y, (d * i) / 4, 0.02, 0.94, 0.02, c, K.metal, { no: 'tu' });
      if (f < floors - 1) {
        const up = f % 2,
          a = up ? x1 - 0.4 : x0 + 0.4,
          e = up ? x0 + 0.9 : x1 - 0.9;
        for (const z of [0.3, 0.8]) b.bar([a, y, z], [e, y + fh, z], 0.035, c);
        for (let i = 1; i < 11; i++) {
          const t = i / 11;
          b.box(a + (e - a) * t, y + fh * t, 0.55, 0.22, 0.03, 0.5, c, K.metal);
        }
        b.bar([a, y + 0.9, 0.8], [e, y + fh + 0.9, 0.8], 0.02, c);
      }
      b.bar([x0, y, d], [x0, y - 0.8, 0], 0.025, c);
      b.bar([x1, y, d], [x1, y - 0.8, 0], 0.025, c);
    }
    b.bar([x0 + 0.5, gh + 0.7, 0.8], [x0 + 0.5, gh - 1.4, 0.8], 0.02, c);
    b.bar([x0 + 0.9, gh + 0.7, 0.8], [x0 + 0.9, gh - 1.4, 0.8], 0.02, c);
    for (let i = 0; i < 6; i++) b.box(x0 + 0.7, gh - 1.3 + i * 0.33, 0.8, 0.4, 0.025, 0.025, c, K.metal);
  }
  // a shop front: a glowing window, a door set back, a sign, sometimes an awning
  shop(w, gh, sign = 'deli', o = {}) {
    const b = this.b,
      r = this.r,
      body = this.pick(['#1d2a26', '#2a1512', '#1a2130', '#30261a', '#23242a']),
      sh = 0.86,
      sy = gh - sh - 0.12,
      door = o.door ?? w * (r() < 0.5 ? 0.2 : 0.8),
      dw = 1.05,
      id = this.s.id[sign] ?? 1,
      [sw, shh] = this.s.size[sign] || [420, 96],
      seed = Math.floor(r() * 255);
    b.box(w / 2, 0, -0.15, w, 0.5, 0.4, body, K.stone, { no: 'bu' });
    for (const x of [0.16, w - 0.16]) b.box(x, 0.5, -0.1, 0.32, sy - 0.5, 0.34, body, K.metal, { no: 'bu' });
    b.box(w / 2, sy - 0.1, 0, w, sh + 0.34, 0.2, body, K.metal, { no: 'b' });
    const W = Math.min(w - 0.5, ((sh * sw) / shh) * 1.02),
      g = 11;
    b.wall(w / 2 - W / 2, sy + 0.06, w / 2 + W / 2, sy + sh, 0.12, '#ffffff', K.sign, {
      seed: o.fixed ? 1 : 80,
      a: id,
      b: g,
    });
    const panes = [
      [0.32, door - dw / 2 - 0.1],
      [door + dw / 2 + 0.1, w - 0.32],
    ];
    for (const [a, e] of panes)
      if (e - a > 0.6) {
        const n = Math.max(1, Math.round((e - a) / 2.6));
        for (let i = 0; i < n; i++) {
          const p = a + ((e - a) * i) / n,
            q = a + ((e - a) * (i + 1)) / n;
          b.wall(p, 0.5, q, sy - 0.1, -0.22, '#15171a', K.shop, {
            uv: [-1, -1, 1, 1],
            seed: seed + i * 5,
            a: by((q - p) / 2),
            b: by((sy - 0.6) / 2),
          });
        }
      }
    b.wall(door - dw / 2 - 0.1, 0.5, door + dw / 2 + 0.1, sy - 0.1, -1, body, K.metal);
    b.wall(door - dw / 2, 0.15, door + dw / 2, 2.5, -0.96, '#241a14', K.shop, {
      uv: [-1, -1, 1, 1],
      seed: seed + 9,
      a: by(dw / 2),
      b: by(1.18),
    });
    for (const s of [-1, 1])
      b.face(
        ((q) => (s > 0 ? q.reverse() : q))([
          [door + s * (dw / 2 + 0.1), 0.1, -0.22],
          [door + s * (dw / 2 + 0.1), 0.1, -1],
          [door + s * (dw / 2 + 0.1), sy, -1],
          [door + s * (dw / 2 + 0.1), sy, -0.22],
        ]),
        [-s, 0, 0],
        body,
        K.metal,
        null,
        0,
        0,
        0,
        170,
      );
    const warm = r(),
      c = warm < 0.6 ? [1, 0.72, 0.4] : warm < 0.8 ? [0.85, 0.95, 1] : [1, 0.5, 0.35],
      p = 34;
    this.lamp(
      w * 0.5,
      1.9,
      0.3,
      c.map((v) => v * p),
      1.6,
      20,
      [0, -0.12, 1],
    );
    this.lamp(
      w / 2,
      sy + 0.4,
      0.5,
      c.map((v) => v * 9),
      0.8,
      14,
      [0, 0, 1],
    );
    if (o.awning ?? r() < 0.45) {
      const col = this.pick(['#a5241f', '#1f5b3d', '#1d3f77', '#c88a1c']),
        n = Math.round(w / 0.5);
      for (let i = 0; i < n; i++) {
        const a = 0.2 + ((w - 0.4) * i) / n,
          e = 0.2 + ((w - 0.4) * (i + 1)) / n,
          q = i % 2 ? '#eee4cc' : col;
        b.face(
          [
            [a, sy - 0.75, 1.35],
            [e, sy - 0.75, 1.35],
            [e, sy - 0.05, 0.14],
            [a, sy - 0.05, 0.14],
          ],
          [0, 0.86, 0.5],
          q,
          K.plain,
        );
        b.face(
          [
            [e, sy - 0.76, 1.35],
            [a, sy - 0.76, 1.35],
            [a, sy - 0.06, 0.14],
            [e, sy - 0.06, 0.14],
          ],
          [0, -0.86, -0.5],
          q,
          K.plain,
          null,
          0,
          0,
          0,
          200,
        );
        b.wall(a, sy - 0.98, e, sy - 0.75, 1.35, q);
      }
    }
    if (r() < 0.5) {
      const x = door > w / 2 ? w * 0.22 : w * 0.78;
      b.wall(x - 0.42, 1.9, x + 0.42, 2.3, -0.16, '#ffffff', K.sign, { seed: 1, a: this.s.id.open, b: 26 });
      this.lamp(x, 2.1, 0.1, [9, 1.6, 1.2], 0.3, 7, [0, 0, 1]);
    }
  }
  shut(w, gh) {
    const b = this.b;
    b.box(w / 2, gh - 0.7, 0, w, 0.7, 0.2, '#2a2c30', K.metal, { no: 'b' });
    const n = 26;
    for (let i = 0; i < n; i++) {
      const y = 0.1 + ((gh - 0.8) * i) / n;
      b.box(w / 2, y, -0.1 + (i % 2) * 0.03, w - 0.5, (gh - 0.8) / n, 0.06, '#7d8287', K.metal, {
        no: 'btu',
      });
    }
    b.box(0.12, 0, 0, 0.25, gh, 0.2, '#2a2c30', K.metal, { no: 'b' });
    b.box(w - 0.12, 0, 0, 0.25, gh, 0.2, '#2a2c30', K.metal, { no: 'b' });
  }
  // steps up to a parlour floor, with iron rails
  stoop(w, gh, brick, trim, list) {
    const b = this.b,
      x = w * (list.length > 2 ? 0.8 : 0.72),
      hi = 1.6,
      n = 9,
      sw = 1.7,
      run = 0.3;
    b.wall(0, 0, x - sw / 2, gh, 0, trim, K.stone);
    b.wall(x + sw / 2, 0, w, gh, 0, trim, K.stone);
    b.wall(x - sw / 2, gh - 0.4, x + sw / 2, gh, 0, trim, K.stone);
    for (let i = 0; i < n; i++)
      b.box(x, 0, (n - i) * run - run / 2 + 0.2, sw, (hi * (i + 1)) / n, run, trim, K.stone, { no: 'bu' });
    b.box(x, 0, 0, sw, hi, 0.5, trim, K.stone, { no: 'u' });
    b.wall(
      x - sw / 2,
      hi,
      x + sw / 2,
      gh - 0.4,
      -0.5,
      this.pick(['#4a1414', '#12281f', '#141d33', '#2b1a10']),
      K.wood,
    );
    for (const s of [-1, 1]) {
      b.face(
        ((q) => (s > 0 ? q.reverse() : q))([
          [x + (s * sw) / 2, hi, 0],
          [x + (s * sw) / 2, hi, -0.5],
          [x + (s * sw) / 2, gh - 0.4, -0.5],
          [x + (s * sw) / 2, gh - 0.4, 0],
        ]),
        [-s, 0, 0],
        trim,
        K.plain,
        null,
        0,
        0,
        0,
        160,
      );
      b.box(x + s * (sw / 2 + 0.12), hi, 0.06, 0.26, gh - hi - 0.2, 0.2, trim, K.stone, { no: 'b' });
      b.box(x + s * sw * 0.22, hi + 0.3, -0.47, sw * 0.32, 1.7, 0.04, '#000000', K.plain);
    }
    b.wall(x - sw * 0.3, gh - 1, x + sw * 0.3, gh - 0.5, -0.46, '#ffd9a0', K.lamp, { seed: 12 });
    b.box(x, gh - 0.32, 0.22, sw + 0.9, 0.24, 0.6, trim, K.stone, { no: 'b' });
    this.lamp(x, gh - 0.8, 0.8, [15, 9.6, 5], 0.5, 13);
    b.orb(x - sw * 0.62, hi + 1.9, 0.3, 0.13, '#ffe2b0', K.lamp, 8, { seed: 40 });
    for (const s of [-1, 1]) {
      const q = x + s * (sw / 2 - 0.06),
        z1 = n * run + 0.2;
      b.bar([q, hi + 0.95, 0.1], [q, 0.98 + 0.12, z1], 0.035, DARK);
      for (let i = 0; i <= n; i++)
        b.box(q, (hi * (n - i)) / n, i * run + 0.15, 0.03, 0.95, 0.03, DARK, K.metal, { no: 'tu' });
      b.drum(q, 0, z1, 0.09, 0.07, 1.25, DARK, K.metal, 8);
      b.orb(q, 1.32, z1, 0.1, DARK, K.metal, 8);
    }
    for (const [m, ww] of list)
      if (Math.abs(m - x) > 1.5) {
        this.window(m, 1.7, ww * 1.06, 2.05, { col: trim, trim, z: 0.02 });
        this.window(m, 0.12, ww, 0.8, { col: trim, trim, z: 0.02, lintel: 0, sill: 0 });
      }
    const a = 0,
      e = x - sw / 2 - 0.15;
    if (e - a > 1) {
      b.box((a + e) / 2, 0.95, 1.5, e - a, 0.05, 0.05, DARK, K.metal);
      for (let q = a + 0.08; q < e; q += 0.17) {
        b.box(q, 0, 1.5, 0.025, 1.05, 0.025, DARK, K.metal, { no: 'tu' });
      }
    }
  }
  // a tall building: real windows near the street, painted ones above, stepping back as it rises
  tower(
    w,
    {
      depth = 20,
      h = 60,
      base = 3,
      col = '#b9a98c',
      kind = K.wall,
      trim = '#d3c6a8',
      steps = 2,
      gh = 5,
      cw = 2.7,
      ch = 3.4,
      sign = null,
      crown = false,
      side = true,
      seed = Math.floor(this.r() * 200),
      ground = 'shop',
      flat = false,
    } = {},
  ) {
    const b = this.b,
      r = this.r;
    let y = gh;
    const glass = kind === K.curtain,
      bays = Math.max(3, Math.round(w / cw)),
      s = w / bays;
    if (!glass && base) {
      const list = Array.from({ length: bays }, (_, i) => [s * (i + 0.5), s * 0.52]);
      for (let f = 0; f < base; f++) {
        this.row(0, w, y, y + ch, y + 0.85, y + 2.75, list, 0, trim, K.stone);
        for (const [m, ww] of list)
          this.window(m, y + 0.85, ww, 1.9, { col: trim, trim, lintel: 0.16, sill: 0.08 });
        y += ch;
      }
      b.box(w / 2, y, 0.18, w + 0.1, 0.5, 0.56, trim, K.stone, { no: 'b' });
      y += 0.5;
    }
    let a = 0,
      e = w,
      z = 0,
      d = depth,
      left = h - y;
    for (let k = 0; k <= steps; k++) {
      const hh = k === steps ? left : left * (0.42 + r() * 0.16),
        n = Math.max(2, Math.round((e - a) / cw)),
        cx = (e - a) / n,
        m = Math.max(2, Math.round(hh / ch)),
        H = m * ch,
        dn = Math.max(2, Math.round(d / cw)),
        dz = d / dn,
        o = (W, c) => ({ uv: [0, 0, W, H], seed: seed + k * 9, a: cell(c), b: cell(ch) });
      b.wall(a, y, e, y + H, z, col, kind, o(((n * cell(cx)) / 255) * 8, cx));
      if (side) {
        const q = ((dn * cell(dz)) / 255) * 8,
          O = o(q, dz);
        b.face(
          [
            [e, y, z],
            [e, y, z - d],
            [e, y + H, z - d],
            [e, y + H, z],
          ],
          [1, 0, 0],
          col,
          kind,
          O.uv,
          O.seed,
          O.a,
          O.b,
        );
        b.face(
          [
            [a, y, z - d],
            [a, y, z],
            [a, y + H, z],
            [a, y + H, z - d],
          ],
          [-1, 0, 0],
          col,
          kind,
          O.uv,
          O.seed + 3,
          O.a,
          O.b,
        );
        const F = o(((n * cell(cx)) / 255) * 8, cx);
        b.face(
          [
            [e, y, z - d],
            [a, y, z - d],
            [a, y + H, z - d],
            [e, y + H, z - d],
          ],
          [0, 0, -1],
          col,
          kind,
          F.uv,
          F.seed + 5,
          F.a,
          F.b,
        );
      }
      if (!glass && !flat)
        for (let i = 0; i <= n; i++)
          if (i % 2 === 0 || n < 7)
            b.box(a + ((e - a) * i) / n, y, z + 0.08, 0.42, H, 0.3, col, K.plain, { no: 'bu' });
      y += H;
      if (!glass) {
        b.box((a + e) / 2, y, z - d / 2 + 0.1, e - a + 0.3, 0.8, d + 0.3, trim, K.stone, { no: 'u' });
        y += 0.8;
      } else
        b.face(
          [
            [a, y, z],
            [e, y, z],
            [e, y, z - d],
            [a, y, z - d],
          ],
          [0, 1, 0],
          '#2a2c30',
          K.plain,
        );
      left -= H + 0.8;
      const i = (e - a) * (0.1 + r() * 0.07);
      a += i;
      e -= i;
      z -= d * 0.12;
      d *= 0.78;
      if (left < 9) break;
    }
    if (crown) {
      b.box((a + e) / 2, y, z - d / 2, (e - a) * 0.5, 5, d * 0.5, trim, K.stone, { no: 'u' });
      b.drum((a + e) / 2, y + 5, z - d / 2, (e - a) * 0.18, 0.04, 13, '#8f979c', K.metal, 8, { open: true });
      b.orb((a + e) / 2, y + 18.2, z - d / 2, 0.35, '#ff5a40', K.lamp, 8, { seed: 90, b: 0 });
    } else if (r() < 0.7) this.tank((a + e) / 2, y, z - d / 2);
    if (ground === 'shop') {
      const n = Math.max(1, Math.round(w / 8));
      for (let i = 0; i < n; i++) {
        const B = [b.x, b.y, b.z, b.c, b.s],
          p = b.out((w * i) / n, 0, 0);
        b.x = p[0];
        b.y = p[1];
        b.z = p[2];
        this.shop(w / n, gh, Array.isArray(sign) ? sign[i % sign.length] : sign || 'coffee');
        [b.x, b.y, b.z, b.c, b.s] = B;
      }
    } else if (ground === 'plain') b.wall(0, 0, w, gh, 0, trim, K.stone);
    return y;
  }
  // an upright sign hung out over the pavement
  blade(x, y, z, name, h = 6, c = [16, 5, 4]) {
    const b = this.b,
      w = (h * 96) / 420,
      id = this.s.id[name],
      T = 0.3,
      x0 = x - T / 2,
      x1 = x + T / 2;
    b.face(
      [
        [x1, y, z + w],
        [x1, y, z],
        [x1, y + h, z],
        [x1, y + h, z + w],
      ],
      [1, 0, 0],
      '#ffffff',
      K.sign,
      null,
      80,
      id,
      30,
    );
    b.face(
      [
        [x0, y, z],
        [x0, y, z + w],
        [x0, y + h, z + w],
        [x0, y + h, z],
      ],
      [-1, 0, 0],
      '#ffffff',
      K.sign,
      null,
      80,
      id,
      30,
    );
    b.box(x, y - 0.06, z + w / 2, T + 0.06, 0.06, w, DARK, K.metal);
    b.box(x, y + h, z + w / 2, T + 0.06, 0.06, w, DARK, K.metal);
    b.wall(x0, y, x1, y + h, z + w, DARK, K.metal);
    for (const k of [0.25, 0.75]) b.box(x, y + h * k, z - 0.4, 0.06, 0.06, 0.8, DARK, K.metal);
    for (const s of [-1, 1])
      for (const k of [0.2, 0.5, 0.8]) this.lamp(x + s * 0.7, y + h * k, z + w / 2, c, 0.5, 15, [s, 0, 0]);
  }
  poster(x, y, z, name, w, h, g = 16, power = 26, tint = [1, 0.85, 0.7]) {
    const b = this.b;
    b.box(x, y - 0.15, z - 0.2, w + 0.3, h + 0.3, 0.34, DARK, K.metal, { no: 'b' });
    b.wall(x - w / 2, y, x + w / 2, y + h, z, '#ffffff', K.sign, { seed: 1, a: this.s.id[name], b: g });
    this.lamp(
      x,
      y + h / 2,
      z + 1,
      tint.map((v) => v * power),
      2.4,
      30,
      [0, 0, 1],
    );
    for (let i = 0; i < 4; i++) {
      const p = x + ((i - 1.5) * w) / 4;
      b.bar([p, y - 0.3, z], [p, y - 0.5, z + 1.1], 0.03, DARK);
      b.box(p, y - 0.6, z + 1.15, 0.3, 0.16, 0.2, DARK, K.metal);
    }
  }
  // on the pavement
  crook(x, z, turn = 1) {
    const b = this.b,
      c = '#1f2a26';
    b.drum(x, 0, z, 0.3, 0.22, 0.5, c, K.metal, 10);
    b.drum(x, 0.5, z, 0.12, 0.08, 6.4, c, K.metal, 8);
    let p = [x, 6.9, z];
    for (let i = 1; i <= 8; i++) {
      const a = (i / 8) * Math.PI,
        q = [x + turn * (1 - Math.cos(a)) * 0.85, 6.9 + Math.sin(a) * 0.9, z];
      b.bar(p, q, 0.05, c);
      p = q;
    }
    b.drum(p[0], 6.35, z, 0.34, 0.1, 0.45, c, K.metal, 10);
    b.orb(p[0], 6.3, z, 0.24, '#ffdba0', K.lamp, 10, { seed: 90 });
    this.lamp(p[0], 6.1, z, [46, 30, 14], 0.6, 22);
  }
  mast(x, z, reach) {
    const b = this.b;
    b.drum(x, 0, z, 0.16, 0.1, 8.6, '#6d7478', K.metal, 8);
    b.bar([x, 8.5, z], [x + reach, 9.2, z], 0.05, '#6d7478');
    b.box(x + reach, 9.1, z, 0.9, 0.12, 0.3, '#7b8286', K.metal);
    b.box(x + reach, 9.06, z, 0.6, 0.05, 0.22, '#ffc98a', K.lamp, { seed: 95 });
    this.lamp(x + reach, 8.9, z, [60, 38, 19], 0.8, 26);
  }
  signal(x, z, way, go = 2, arm = 4.4) {
    const b = this.b,
      y = '#d99a12',
      head = (X, Y, Z, dir) => {
        b.box(X, Y, Z, 0.34, 0.98, 0.3, y, K.metal);
        for (let i = 0; i < 3; i++) {
          const on = i === go,
            c = ['#1fe08a', '#ffb52e', '#ff2a1c'][i],
            s = dir;
          const zz = Z + s * 0.16;
          const p = [
            [X - 0.11, Y + 0.1 + i * 0.3, zz],
            [X + 0.11, Y + 0.1 + i * 0.3, zz],
            [X + 0.11, Y + 0.3 + i * 0.3, zz],
            [X - 0.11, Y + 0.3 + i * 0.3, zz],
          ];
          b.face(
            s > 0 ? p : p.map((_, k) => p[[1, 0, 3, 2][k]]),
            [0, 0, s],
            on ? c : '#1a1512',
            on ? K.lamp : K.plain,
            null,
            110,
          );
          b.box(X, Y + 0.29 + i * 0.3, Z + s * 0.27, 0.26, 0.02, 0.22, y, K.metal);
        }
        if (go === 0) this.lamp(X, Y, Z + dir * 0.5, [1, 9, 5], 0.3, 9);
        else this.lamp(X, Y + 0.7, Z + dir * 0.5, [11, 1.4, 0.8], 0.3, 9);
      };
    b.drum(x, 0, z, 0.14, 0.1, 5.6, '#4b5257', K.metal, 8);
    b.bar([x, 5.3, z], [x + arm, 5.7, z], 0.05, '#4b5257');
    head(x + arm, 4.7, z, way);
    head(x + arm * 0.5, 4.6, z, way);
    b.box(x, 2.4, z + way * 0.2, 0.42, 0.42, 0.16, y, K.metal);
    b.wall(x - 0.17, 2.44, x + 0.17, 2.78, z + 0.29, '#ffffff', K.sign, {
      seed: 1,
      a: this.s.id[go === 2 ? 'wait' : 'go'],
      b: 40,
    });
    b.box(x + 0.45, 5.95, z, 1.1, 0.3, 0.04, '#0d0d0f', K.metal);
    b.wall(x - 0.1, 5.97, x + 1, 6.23, z + 0.03, '#ffffff', K.sign, { seed: 1, a: this.s.id.oneway, b: 3 });
  }
  hydrant(x, z) {
    const b = this.b,
      c = '#8f1f19';
    b.drum(x, 0, z, 0.17, 0.17, 0.08, '#2a2a2a', K.metal, 10);
    b.drum(x, 0.08, z, 0.12, 0.12, 0.55, c, K.metal, 10);
    b.orb(x, 0.64, z, 0.14, c, K.metal, 10);
    b.drum(x, 0.75, z, 0.05, 0.04, 0.08, c, K.metal, 6);
    b.box(x, 0.42, z, 0.42, 0.12, 0.12, c, K.metal);
    b.box(x, 0.4, z + 0.14, 0.16, 0.16, 0.12, c, K.metal);
  }
  basket(x, z) {
    const b = this.b,
      c = '#223528';
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU;
      b.bar(
        [x + Math.sin(a) * 0.22, 0.04, z + Math.cos(a) * 0.22],
        [x + Math.sin(a) * 0.31, 0.88, z + Math.cos(a) * 0.31],
        0.012,
        c,
      );
    }
    for (const [y, r] of [
      [0.04, 0.23],
      [0.45, 0.27],
      [0.86, 0.32],
    ])
      b.drum(x, y, z, r, r, 0.05, c, K.metal, 14, { open: true });
    b.orb(x, 0.62, z, 0.26, '#2c2c30', K.plain, 8, { flat: 0.8 });
    b.box(x + 0.08, 0.84, z, 0.1, 0.16, 0.1, '#e8e2d2', K.plain);
  }
  boxes(x, z, n = 3) {
    const b = this.b;
    for (let i = 0; i < n; i++) {
      const c = this.pick(['#b3231d', '#1c4f9c', '#d99a12', '#1f6b45']),
        X = x + i * 0.52;
      b.box(X, 0.35, z, 0.46, 0.72, 0.4, c, K.metal, { no: 'u' });
      b.box(X, 0, z, 0.1, 0.36, 0.1, DARK, K.metal);
      b.box(X, 0, z, 0.36, 0.05, 0.34, DARK, K.metal);
      b.wall(X - 0.17, 0.62, X + 0.17, 0.98, z + 0.205, '#efeadb', K.news, {
        uv: [0, 0, 0.06, 1],
        seed: i * 9,
      });
    }
  }
  stack(x, z) {
    const b = this.b;
    for (let i = 0; i < 6; i++)
      b.drum(x, i * 0.42, z, 0.3, 0.3, 0.42, i % 2 ? '#e7e2d6' : '#e2571c', K.metal, 14, { open: i < 5 });
    b.drum(x, 2.5, z, 0.33, 0.33, 0.06, '#c4501c', K.metal, 14);
  }
  cart(x, z) {
    const b = this.b;
    b.box(x, 0.5, z, 2, 0.75, 0.95, '#b9bdc0', K.metal);
    b.box(x, 0.3, z, 1.8, 0.2, 0.8, DARK, K.metal);
    for (const s of [-1, 1]) b.drum(x + s * 0.7, 0, z + 0.52, 0.28, 0.28, 0.06, '#17181a', K.plain, 12);
    b.wall(x - 0.9, 0.62, x + 0.9, 1.18, z + 0.485, '#ffffff', K.sign, {
      seed: 1,
      a: this.s.id.hotdog,
      b: 7,
      uv: [0, 0.3, 1, 0.72],
    });
    b.drum(x, 1.2, z, 0.03, 0.03, 1.7, '#c9c9c9', K.metal, 6);
    const n = 12;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        e = ((i + 1) / n) * TAU,
        m = (a + e) / 2;
      b.face(
        [
          [x + Math.sin(a) * 1.35, 2.5, z + Math.cos(a) * 1.35],
          [x + Math.sin(e) * 1.35, 2.5, z + Math.cos(e) * 1.35],
          [x, 3, z],
          [x, 3, z],
        ],
        [Math.sin(m) * 0.35, 0.93, Math.cos(m) * 0.35],
        i % 2 ? '#f0e6cc' : '#c4261d',
        K.plain,
      );
      b.face(
        [
          [x, 2.99, z],
          [x, 2.99, z],
          [x + Math.sin(e) * 1.35, 2.49, z + Math.cos(e) * 1.35],
          [x + Math.sin(a) * 1.35, 2.49, z + Math.cos(a) * 1.35],
        ],
        [0, -1, 0],
        i % 2 ? '#d8cdb2' : '#8a1c16',
        K.plain,
      );
    }
    b.box(x + 0.55, 1.25, z, 0.5, 0.3, 0.6, '#9aa0a4', K.metal);
    b.orb(x, 2.35, z, 0.09, '#ffe0a8', K.lamp, 8, { seed: 90, b: 255 });
    this.lamp(x, 2.2, z, [16, 11, 6], 0.4, 8);
  }
}
