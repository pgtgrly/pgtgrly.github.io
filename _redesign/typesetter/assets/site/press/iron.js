/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The machine: what the paper sees when nothing lies on it, and the slab that has just hit it. All of it out of the blocks of solids.js.
import { TAU, random } from '../paintbox.js';
import { PAINT } from './colours.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (v) => v * (2 - v);

const STEEL = { tint: PAINT.steel, metal: 1, gloss: 0.82, wear: 0 },
  IRON = { tint: PAINT.iron, metal: 0.12, gloss: 0.34, wear: 0.7, r: 9 },
  BRASS = { tint: PAINT.brass, metal: 0.9, gloss: 0.7, wear: 0 },
  RED = { tint: PAINT.wheel, metal: 0.05, gloss: 0.5, wear: 0.6, r: 7 };
const simple = (o, more) => ({ ...o, simple: true, r: 3, ...more });

// a cogwheel that turns about the line through its middle
function cog(b, r, turn, { teeth = 18, deep = 34, paint = RED, spokes = 5, ring = 0.2 } = {}) {
  b.save();
  b.turn('z', turn);
  const wide = (TAU * r) / teeth,
    plain = simple(paint);
  for (let i = 0; i < teeth; i++) {
    b.save();
    b.turn('z', (i / teeth) * TAU);
    b.block(0, -r, 0, wide * 1.1, r * ring, deep, plain);
    b.block(0, -r * (1 + ring * 0.75), 0, wide * 0.46, r * ring * 0.8, deep * 0.86, simple(STEEL));
    b.restore();
  }
  for (let i = 0; i < spokes; i++) {
    b.save();
    b.turn('z', (i / spokes) * TAU);
    b.block(0, -r * 0.5, 0, r * 0.15, r, deep * 0.6, paint);
    b.restore();
  }
  b.rod(0, 0, -deep, 0, 0, deep, r * 0.2, { ...paint, butt: true });
  b.rod(0, 0, -deep * 1.3, 0, 0, deep * 1.3, r * 0.1, { ...BRASS, butt: true });
  b.restore();
}

// four pillars, frames of iron behind each other, and the wheels at the sides
// It returns where the bulbs are, so that somebody can put a glow round them: [x, y, z, how bright]
export function shaft(b, { W, H, e, time, went, rich, hall }) {
  const [A, B, far] = [W / 2 + 36 * e, H / 2 + 30 * e, 5200],
    [cx, cy] = [W / 2, H / 2],
    r = 27 * e;
  for (const x of [-1, 1])
    for (const y of [-1, 1]) {
      b.rod(cx + x * A, cy + y * B, -260, cx + x * A, cy + y * B, far, r, { ...STEEL, butt: true });
    }
  const frames = [360, 1060, 1900, 2950, 4200];
  frames.forEach((z, i) => {
    const w = 92 * e,
      d = 120 * e;
    for (const x of [-1, 1]) {
      b.block(cx + x * (A + w * 0.42), cy, z, w, B * 2 + w * 2, d, IRON);
      // a lip along the inside, where the light catches
      b.block(cx + x * (A - w * 0.06), cy, z, 10 * e, B * 2 - r * 2, d * 0.5, simple(BRASS));
    }
    for (const y of [-1, 1]) {
      b.block(cx, cy + y * (B + w * 0.42), z, A * 2 + w * 2, w, d, IRON);
      if (i < 3 || rich)
        for (let k = 0; k < 4; k++)
          b.block(
            cx + ((k - 1.5) * A) / 2,
            cy + y * (B - w * 0.02),
            z - d * 0.2,
            22 * e,
            12 * e,
            22 * e,
            simple(BRASS),
          );
    }
    // collars where the pillars go through
    for (const x of [-1, 1])
      for (const y of [-1, 1])
        b.rod(cx + x * A, cy + y * B, z - d * 0.72, cx + x * A, cy + y * B, z + d * 0.72, r * 1.42, {
          ...BRASS,
          butt: true,
        });
  });
  // two bulbs hang from every beam, and two look up from below. The light runs through them towards you
  const bulbs = [];
  frames.slice(0, rich ? 5 : 4).forEach((z, i) => {
    for (const y of [-1, 1])
      for (const x of [-1, 1]) {
        const bright = hall * (0.62 + 0.38 * Math.sin(time * 2.1 + i * 1.3 + (y + x) * 0.4)),
          at = [cx + x * A * 0.5, cy + y * (B - 30 * e), z - 74 * e];
        b.rod(at[0], cy + y * (B + 4 * e), at[2], at[0], cy + y * (B - 14 * e), at[2], 9 * e, {
          ...BRASS,
          butt: true,
        });
        b.block(...at, 25 * e, 29 * e, 25 * e, {
          tint: [1, 0.8, 0.5].map((q) => q * mix(0.35, 1, bright)),
          r: 12 * e,
          glow: 1,
          free: true,
        });
        bulbs.push([...at, bright]);
      }
  });
  // the wheels stand in the side walls and only turn while the paper runs
  const turn = time * 0.12 + went * 5;
  const wheels = [
    [-1, 0.62, 700, 200, 1],
    [1, 0.34, 720, 150, -1.33],
    [1, 0.72, 1480, 250, -0.8],
    [-1, 0.2, 1500, 190, 1.05],
    [-1, 0.7, 2450, 260, 0.77],
    [1, 0.4, 2450, 260, -0.77],
  ];
  for (const [side, y, z, size, way] of wheels) {
    b.save();
    b.move(cx + side * (A + 8 * e), H * y, z);
    b.turn('y', Math.PI / 2 - side * 0.12);
    cog(b, size * e, turn * way, { teeth: z > 2000 ? 14 : 18, deep: 30 * e, paint: way > 0 ? RED : BRASS });
    b.restore();
  }
  return bulbs;
}

// an ink roller with its iron ends, lying across at height y
export function roller(b, x, y, z, long, r, turned, ink, wet = 0.95) {
  b.save();
  b.move(x, y, z);
  b.turn('x', turned);
  b.rod(-long / 2, 0, 0, long / 2, 0, 0, r, { tint: ink, gloss: wet, wear: 0, butt: true });
  for (const s of [-1, 1]) {
    b.rod(s * (long / 2), 0, 0, s * (long / 2 + r * 0.35), 0, 0, r * 0.72, { ...STEEL, butt: true });
    b.rod(s * (long / 2), 0, 0, s * (long / 2 + r * 1.3), 0, 0, r * 0.3, { ...BRASS, butt: true });
  }
  b.restore();
}

/* ---- the slab on its way up ---- */
// how high its lower edge is and how it leans. `k` from 0 (it lies on the paper) to 1 (it is gone)
export function slab(k, W, H) {
  // quick over the empty foot of the sheet, slow where the ink holds on to it, and then it tears off
  const y =
    H *
    (k < 0.32
      ? mix(1.08, 0.6, ease(k / 0.32))
      : k < 0.74
        ? mix(0.6, 0.3, ease((k - 0.32) / 0.42))
        : 0.3 - 1.05 * ((k - 0.74) / 0.26) ** 1.7);
  const lean = 0.08 + 0.42 * k,
    long = H * 1.3,
    top = y - Math.cos(lean) * long,
    z = -Math.sin(lean) * long;
  const near = (900 + z) / 900;
  return { lean, long, top, y, z, edge: H / 2 + (y - H / 2) / near };
}
export function lift(b, k, W, H, e, ink) {
  const { lean, long, top } = slab(k, W, H),
    deep = 74 * e,
    wide = W * 1.7;
  b.save();
  b.move(W / 2, top, 0);
  b.turn('x', -lean);
  b.move(0, long / 2, -deep / 2);
  b.block(0, 0, 0, wide, long, deep, { ...IRON, r: 16 * e, free: true });
  // ribs on its back, and the lip that the lamp gets to first
  for (let i = 0; i < 5; i++)
    b.block(0, long * (0.36 - i * 0.17), -deep * 0.62, wide, 26 * e, 30 * e, {
      ...IRON,
      r: 10 * e,
      free: true,
    });
  for (let i = -3; i <= 3; i++)
    b.block((i * W) / 4.2, 0, -deep * 0.6, 30 * e, long, 26 * e, { ...IRON, r: 10 * e, free: true });
  b.block(0, long / 2 + 3 * e, deep * 0.28, wide, 15 * e, 22 * e, {
    tint: ink,
    gloss: 1,
    wear: 0,
    r: 7 * e,
    free: true,
  });
  for (let i = -4; i <= 4; i++)
    b.rod((i * W) / 6, long * 0.455, -deep * 0.5, (i * W) / 6, long * 0.455, -deep * 0.78, 13 * e, {
      ...BRASS,
      butt: true,
      free: true,
    });
  b.restore();
}
// ink pulls out into threads between the paper and the iron, and one after the other they snap
export function threads(b, k, points, W, H, e, ink) {
  const { y, z } = slab(k, W, H),
    r = random(77);
  for (const [x, at] of points) {
    const snap = 0.6 + r() * 0.34,
      lean = (r() - 0.5) * 30 * e,
      size = (2.2 + r() * 3.2) * e;
    // the iron has to have left this place before there is a thread
    const gone = clamp((at - y + 30 * e) / (H * 0.42));
    if (gone <= 0.01) continue;
    const top = [x + lean, y + 8 * e, z],
      soft = { tint: ink, gloss: 1, wear: 0, free: true };
    if (k < snap) {
      const thin = size * Math.max(0.16, 1 - gone * 1.35);
      const sag = 14 * e * (1 - gone);
      let was = [x, at, 0];
      for (let i = 1; i <= 3; i++) {
        const t = i / 3,
          to = [mix(x, top[0], t), mix(at, top[1], t) + Math.sin(t * 3.1) * sag, mix(0, top[2], t)];
        b.rod(...was, ...to, thin * (1 + 0.9 * Math.abs(t - 0.5)), soft);
        was = to;
      }
    } else {
      // what is left falls back into a drop, and the drop into the sheet
      const back = clamp(1 - (k - snap) * 6);
      if (back > 0)
        b.rod(x, at, 0, x + lean * 0.2 * back, at - 34 * e * back, z * 0.12 * back, size * 0.8 * back, soft);
    }
  }
}
