/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Crooked houses of card. A house is built upright in front of us, x across, y up, z towards the street, and then bent as a whole.
import { KIND } from './cut.js';

const mix = (a, b, t) => a + (b - a) * t;

// lean: how far the top hangs over sideways, belly: how fat it is half way up, top: how wide it is at the eaves
export const crooked =
  ({ h, lean = 0, belly = 0, top = 1, nod = 0, twist = 0 }) =>
  ([x, y, z]) => {
    const t = Math.max(0, y / h),
      b = Math.sin(Math.min(1, t) * Math.PI) * belly,
      w = mix(1, top, Math.min(1.3, t) ** 1.4) + b,
      a = twist * t,
      X = x * w,
      Z = z * (1 + (w - 1) * 0.6);
    return [
      X * Math.cos(a) + Z * Math.sin(a) + lean * t ** 1.5 * h,
      y,
      Z * Math.cos(a) - X * Math.sin(a) + nod * t * t * h,
    ];
  };

// a window glued on at x, y of a wall that faces us at z
export function pane(
  b,
  x,
  y,
  z,
  w,
  h,
  {
    frame = '#efe2c2',
    lit = 0.5,
    sill = true,
    shutters = null,
    cross = [1, 1],
    arch = 0,
    glass = '#3b5550',
  } = {},
) {
  const t = 0.035,
    d = 0.035;
  b.quad(
    [x - w / 2, y, z + 0.006],
    [x + w / 2, y, z + 0.006],
    [x + w / 2, y + h, z + 0.006],
    [x - w / 2, y + h, z + 0.006],
    glass,
    { kind: KIND.glass, lit },
  );
  const s = { skip: 'b' };
  b.box(x - w / 2, y - t / 2, z + d / 2, t, h + t, d, frame, s);
  b.box(x + w / 2, y - t / 2, z + d / 2, t, h + t, d, frame, s);
  b.box(x, y + h - t / 2, z + d / 2 + 0.004, w + t * 2.2, t * 1.4, d + 0.012, frame, s);
  if (arch)
    for (let i = -2; i <= 2; i++)
      b.box(x + (i / 5) * w, y + h + t * 0.7, z + 0.016, w / 5.6, arch * (1 - (i * i) / 7), 0.03, frame, s);
  for (let i = 1; i <= cross[0]; i++)
    b.box(x - w / 2 + (w * i) / (cross[0] + 1), y, z + 0.012, t * 0.55, h, 0.018, frame, { skip: 'btu' });
  for (let i = 1; i <= cross[1]; i++)
    b.box(x, y + (h * i) / (cross[1] + 1) - t * 0.25, z + 0.012, w, t * 0.55, 0.018, frame, { skip: 'blr' });
  if (sill) b.box(x, y - t * 1.6, z + 0.045, w + 0.1, t * 1.3, 0.09, frame, s);
  if (shutters)
    for (const k of [-1, 1]) {
      const sx = x + k * (w / 2 + w * 0.24 + 0.02);
      b.box(sx, y - 0.02, z + 0.016, w * 0.44, h + 0.03, 0.028, shutters, { skip: 'b', kind: KIND.board });
    }
}

export function door(b, x, z, w, h, hex, { frame = '#efe2c2', step = true, light = true } = {}) {
  b.quad(
    [x - w / 2, 0.02, z + 0.012],
    [x + w / 2, 0.02, z + 0.012],
    [x + w / 2, h, z + 0.012],
    [x - w / 2, h, z + 0.012],
    hex,
    { kind: KIND.board },
  );
  for (const k of [-1, 1])
    b.box(x + k * (w / 2 + 0.02), 0, z + 0.03, 0.05, h + 0.03, 0.06, frame, { skip: 'b' });
  b.box(x, h, z + 0.045, w + 0.16, 0.055, 0.09, frame, { skip: 'b' });
  if (light)
    pane(b, x, h * 0.6, z + 0.014, w * 0.5, h * 0.24, { frame: hex, lit: 0.9, sill: false, cross: [1, 0] });
  b.lump(x + w * 0.32, h * 0.44, z + 0.035, 0.018, '#d9a441', { kind: KIND.metal, sides: 6 });
  if (step) b.box(x, 0, z + 0.09, w + 0.2, 0.05, 0.18, '#cdbf9f', { skip: 'b', kind: KIND.slab });
}

// a striped awning: strips of card that sag
export function awning(b, x, y, z, w, deep, drop, one, two, n = Math.max(5, Math.round(w / 0.13))) {
  for (let i = 0; i < n; i++) {
    const x0 = x - w / 2 + (w * i) / n,
      x1 = x0 + w / n,
      hex = i % 2 ? two : one,
      f = (u, v) => [mix(x0, x1, u), y - drop * v ** 1.25 + 0.03 * Math.sin(v * 3.1), z + deep * v];
    b.sheet((u, v) => f(u, 1 - v), w / n, deep, hex, { nv: 4 });
    b.sheet(
      (u, v) => [
        mix(x0, x1, u),
        y - drop - 0.085 * (1 - v) * (0.72 + 0.5 * Math.sin(Math.PI * u)),
        z + deep + 0.004,
      ],
      w / n,
      0.085,
      hex,
      { nu: 4 },
    );
    b.sheet(
      (u, v) => {
        const q = f(1 - u, 1 - v);
        return [q[0], q[1] - 0.012, q[2]];
      },
      w / n,
      deep,
      hex,
      { nv: 4 },
    );
  }
}

export function chimney(b, x, y, z, h, hex = '#a4543c') {
  b.box(x, y, z, 0.2, h, 0.2, hex, { kind: KIND.brick, taper: 1.12 });
  b.box(x, y + h, z, 0.29, 0.06, 0.29, '#c9b690');
  for (const k of [-1, 1])
    b.lathe(
      x + k * 0.055,
      y + h + 0.06,
      z,
      [
        [0.045, 0],
        [0.036, 0.1],
        [0.05, 0.13],
        [0.03, 0.13],
      ],
      '#b9694a',
      { sides: 8 },
    );
}

// roofs. All of them sit on a wall w wide and d deep, whose top is at y
export const ROOF = {
  // the point of it faces the street
  front(b, w, d, y, rise, hex, wall, kind) {
    const o = 0.1,
      hw = w / 2 + o,
      hd = d / 2,
      sag = (t) => rise * (1 - t) - 0.09 * rise * Math.sin(Math.PI * t); // roofs sag
    for (const k of [-1, 1]) {
      const up = (u, v) => [k * hw * (1 - v) + 0, y - 0.05 + sag(1 - v), mix(hd + o, -hd - o, u)],
        f = k > 0 ? up : (u, v) => up(1 - u, v);
      b.sheet(f, d + 2 * o, Math.hypot(hw, rise), hex, { kind: KIND.shingle, nv: 5 });
      b.sheet(
        (u, v) => {
          const q = f(1 - u, v);
          return [q[0], q[1] - 0.05, q[2]];
        },
        d,
        rise,
        '#8a6a4a',
        { nv: 5 },
      );
      // the board along the edge
      for (let i = 0; i < 4; i++) {
        const a = i / 4,
          c = (i + 1) / 4,
          p = [k * hw * (1 - a), y - 0.05 + sag(1 - a), hd + o + 0.01],
          q = [k * hw * (1 - c), y - 0.05 + sag(1 - c), hd + o + 0.01],
          e = [p, q, [q[0], q[1] - 0.085, q[2]], [p[0], p[1] - 0.085, p[2]]];
        b.quad(...(k > 0 ? e : [e[1], e[0], e[3], e[2]]), '#efe2c2');
      }
    }
    b.sheet(
      (u, v) => {
        const x = (u - 0.5) * w;
        return [x, y + v * Math.max(0, sag(Math.abs(x) / hw) - 0.06), hd];
      },
      w,
      rise,
      wall,
      { nu: 10, nv: 4, kind },
    );
  },
  // the long side faces the street
  side(b, w, d, y, rise, hex, wall, kind) {
    const o = 0.12,
      hw = w / 2 + o,
      hd = d / 2 + o,
      c = (t) => rise * t ** 0.82;
    b.sheet(
      (u, v) => [mix(-hw, hw, u) * (1 - 0.06 * v), y - 0.05 + c(v), hd * (1 - v)],
      w + 2 * o,
      Math.hypot(hd, rise),
      hex,
      { kind: KIND.shingle, nu: 6, nv: 6 },
    );
    b.sheet(
      (u, v) => [mix(hw, -hw, u) * (1 - 0.06 * v), y - 0.05 + c(v), -hd * (1 - v)],
      w + 2 * o,
      Math.hypot(hd, rise),
      hex,
      { kind: KIND.shingle, nv: 6 },
    );
    b.sheet((u, v) => [mix(-hw, hw, u), y - 0.05 - 0.05 * (1 - v), hd], w + 2 * o, 0.05, '#efe2c2', {});
    b.sheet((u, v) => [mix(hw, -hw, u), y - 0.1, mix(hd, 0, v)], w, d / 2, '#7a5a40', {});
    for (const k of [-1, 1])
      b.sheet(
        (u, v) => {
          const z = (k > 0 ? 0.5 - u : u - 0.5) * d;
          return [(k * w) / 2, y + v * Math.max(0, c(1 - Math.abs(z) / hd) - 0.05), z];
        },
        d,
        rise,
        wall,
        { nu: 8, nv: 3, kind },
      );
  },
  // a witch's hat, bent at the end
  hat(b, w, d, y, rise, hex) {
    const r = Math.max(w, d) * 0.72;
    const p = (u, v) => {
      const a = (u + 0.125) * Math.PI * 2,
        s = r * (1 - v) ** 1.45 * (1 + 0.12 * Math.exp(-v * 9)),
        q = 4,
        n = (Math.abs(Math.cos(a)) ** q + Math.abs(Math.sin(a)) ** q) ** (-1 / q);
      return [
        Math.sin(a) * n * s * (w / Math.max(w, d)) + 0.16 * v ** 3 * rise,
        y - 0.06 + rise * v - 0.1 * v ** 6 * rise,
        Math.cos(a) * n * s * (d / Math.max(w, d)),
      ];
    };
    b.sheet(p, r * 5, rise, hex, { kind: KIND.shingle, nu: 24, nv: 12 });
    b.sheet(
      (u, v) => {
        const q = p(1 - u, 0);
        return [q[0] * v, y - 0.07, q[2] * v];
      },
      r * 5,
      r,
      '#7a5a40',
      { nu: 24 },
    );
    b.lump(0.16 * rise, y + rise * 0.86, 0, 0.055, '#d9a441', { kind: KIND.metal, sides: 8 });
  },
  // two slopes, the lower one steep, with a window in it
  mansard(b, w, d, y, rise, hex, wall, kind) {
    const o = 0.09,
      q = (s, t, v) => {
        const k = v < 0.7 ? 1 - 0.2 * (v / 0.7) ** 2.4 : mix(0.8, 0.1, (v - 0.7) / 0.3),
          up = v < 0.7 ? 0.74 * (v / 0.7) : 0.74 + 0.26 * ((v - 0.7) / 0.3) ** 0.7;
        return [s * (w / 2 + o) * k, y - 0.04 + rise * up, t * (d / 2 + o) * k];
      },
      c = [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ];
    for (let i = 0; i < 4; i++) {
      const [a, e] = [c[i], c[(i + 1) % 4]];
      b.sheet((u, v) => q(mix(a[0], e[0], u), mix(a[1], e[1], u), v), i % 2 ? d : w, rise * 1.2, hex, {
        kind: KIND.shingle,
        nv: 9,
      });
    }
    b.box(0, y - 0.07, 0, w + 2.6 * o, 0.07, d + 2.6 * o, '#efe2c2');
    const n = w > 1.3 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const x = n > 1 ? (i - 0.5) * w * 0.5 : 0;
      b.box(x, y + rise * 0.12, d / 2 - 0.02, 0.36, rise * 0.5, 0.26, wall, { skip: 'b', kind });
      pane(b, x, y + rise * 0.2, d / 2 + 0.11, 0.2, rise * 0.3, { lit: this_lit(b) });
      b.sheet(
        (u, v) => {
          const a = (u - 0.5) * Math.PI;
          return [x + Math.sin(a) * 0.23, y + rise * 0.62 + Math.cos(a) * 0.1, d / 2 + 0.17 - 0.4 * v];
        },
        0.5,
        0.4,
        hex,
        { nu: 8, kind: KIND.shingle },
      );
    }
  },
  // a wall that pretends to be taller than the house
  front_wall(b, w, d, y, rise, hex, wall, kind) {
    const e = (x) => rise * (0.52 + 0.48 * Math.exp(-((x / (w * 0.24)) ** 4))),
      f = (z, back) => (u, v) => {
        const x = (back ? 0.5 - u : u - 0.5) * (w + 0.06);
        return [x, y + v * e(x), z];
      };
    b.sheet(f(d / 2 + 0.03), w, rise, wall, { nu: 26, nv: 3, kind });
    b.sheet(f(d / 2 - 0.05, true), w, rise, wall, { nu: 26, nv: 1 });
    b.sheet(
      (u, v) => {
        const x = (u - 0.5) * (w + 0.12);
        return [x, y + e(x) + 0.02, d / 2 + 0.09 - 0.18 * v];
      },
      w,
      0.18,
      hex,
      { nu: 26 },
    );
    b.sheet(
      (u, v) => {
        const x = (u - 0.5) * (w + 0.12);
        return [x, y + e(x) - 0.05 + 0.07 * v, d / 2 + 0.09];
      },
      w,
      0.07,
      hex,
      { nu: 26 },
    );
    b.quad(
      [-w / 2, y + 0.02, d / 2],
      [w / 2, y + 0.02, d / 2],
      [w / 2, y + 0.02, -d / 2],
      [-w / 2, y + 0.02, -d / 2],
      '#a08a6a',
      { kind: KIND.board },
    );
  },
};
const this_lit = (b) => (b.r() < 0.45 ? 0.95 : 0.1);

// a house. shop: a big window with an awning; floors above it
export function house(
  b,
  {
    w = 1.4,
    d = 1.1,
    h = 1.7,
    floors = 2,
    wall = '#d9b98a',
    kind = KIND.wash,
    roof = 'front',
    rise = 0.8,
    tiles = '#a4543c',
    trim = '#efe2c2',
    doors = '#2f6f69',
    shutters = null,
    shop = null,
    plinth = '#a89878',
    pots = true,
    ...bent
  } = {},
) {
  b.bend = crooked({ h, ...bent });
  const o = { kind, nu: 5, nv: 7 },
    lit = () => this_lit(b);
  b.box(0, 0, 0, w, h, d, wall, { skip: 'tu', ...o });
  b.box(0, 0, 0, w + 0.05, 0.13, d + 0.05, plinth, { skip: 'u', kind: KIND.slab });
  const base = shop ? 0.98 : 0.0,
    each = (h - base) / floors,
    z = d / 2;
  if (shop) {
    const [one, two] = shop,
      dx = w * 0.32 * (b.r() < 0.5 ? 1 : -1);
    door(b, dx, z, 0.32, 0.72, doors, { frame: trim });
    pane(b, -dx * 0.55, 0.2, z, w * 0.5, 0.48, { frame: trim, lit: 0.8, cross: [2, 0], glass: '#4a6158' });
    b.box(0, 0.86, z + 0.03, w * 0.98, 0.16, 0.06, one, { skip: 'b' });
    awning(b, 0, 0.87, z + 0.05, w * 0.96, 0.36, 0.17, one, two);
  }
  for (let f = 0; f < floors; f++) {
    const y = base + f * each + each * 0.27,
      ww = Math.min(0.3, w * 0.21),
      wh = Math.min(0.5, each * 0.52),
      n = w > 1.55 ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * w * 0.84;
      if (!shop && f === 0 && i === (n > 2 ? 1 : 0)) {
        door(b, x, z, 0.32, 0.74, doors, { frame: trim });
        continue;
      }
      pane(b, x, y, z, ww, wh, { frame: trim, lit: lit(), shutters, arch: f === floors - 1 ? 0.05 : 0 });
    }
    if (f) b.box(0, base + f * each - 0.03, z + 0.01, w + 0.03, 0.05, 0.04, trim, { skip: 'b' });
    // the sides that show when the table turns
    for (const k of [-1, 1]) {
      const was = b.bend,
        bend = b.bend;
      b.bend = ([x, yy, zz]) => bend([k * zz * 1, yy, -k * x]);
      pane(b, 0, y, w / 2, ww, wh, { frame: trim, lit: lit() });
      b.bend = was;
    }
  }
  ROOF[roof](b, w, d, h, rise, tiles, wall, kind);
  if (pots) chimney(b, w * 0.3 * (b.r() < 0.5 ? 1 : -1), h + rise * 0.12, -d * 0.16, rise * 0.85);
  b.bend = null;
}
