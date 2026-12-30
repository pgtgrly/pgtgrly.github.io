/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The machine: what the paper sees when nothing lies on it, and the slab that has just hit it. All of it out of the blocks of solids.js.
import { random } from '../paintbox.js';
import { TAU, clamp, mix } from './ease.js';
import { PAINT } from './colours.js';
import { level } from '../stage/levels.js';

const ease = (v) => v * (2 - v);

export const STEEL = { tint: PAINT.steel, metal: 1, gloss: 0.82, wear: 0 },
  IRON = { tint: PAINT.iron, metal: 0.12, gloss: 0.34, wear: 0.7, r: 9 },
  BRASS = { tint: PAINT.brass, metal: 0.9, gloss: 0.7, wear: 0 },
  RED = { tint: PAINT.wheel, metal: 0.05, gloss: 0.5, wear: 0.6, r: 7 };
export const simple = (o, more) => ({ ...o, simple: true, r: 3, ...more });

// a cogwheel that turns about the line through its middle
export function cog(
  b,
  r,
  turn,
  { teeth = 18, deep = 34, paint = RED, spokes = 5, ring = 0.2, near = false } = {},
) {
  b.save();
  b.turn('z', turn);
  // the ring is made of straight pieces that are cut off sharp, so many that it looks round
  const wide = (TAU * r) / teeth,
    plain = simple(paint, { r: 0.4, wear: 0 }),
    fine = level.now === 'full',
    many = near ? (fine ? 60 : 32) : teeth;
  for (let i = 0; i < many; i++) {
    b.save();
    b.turn('z', ((i + 0.5) / many) * TAU);
    b.block(0, -r, 0, ((TAU * r) / many) * (1.01 + ring / 2), r * ring, deep, plain);
    b.restore();
  }
  for (let i = 0; i < teeth; i++) {
    b.save();
    b.turn('z', (i / teeth) * TAU);
    if (near && fine) b.rod(0, -r, 0, 0, -r, -deep * 0.62, wide * 0.09, { ...BRASS, butt: true });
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
export function shaft(b, { W, H, e, z: wall, time, went, rich, hall }) {
  const [A, B, far] = [W / 2 + 36 * e, H / 2 + 30 * e, 5200],
    [cx, cy] = [W / 2, H / 2],
    r = 27 * e;
  for (const x of [-1, 1])
    for (const y of [-1, 1]) {
      b.rod(cx + x * A, cy + y * B, -260, cx + x * A, cy + y * B, far, r, { ...STEEL, butt: true });
    }
  const frames = [360, 1060, 1900, 2950, 4200];
  // whatever is behind the wall of type is not to be seen
  frames.forEach((z, i) => {
    if (z > wall + 200 * e) return;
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
  frames.forEach((z, i) => {
    if (z > wall) return;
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
    if (z > wall + 200 * e) continue;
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
// a roller hangs on it and goes up over the sheet behind it: how far up it is
export const rolls = (k, W, H, e) => slab(k, W, H).edge + 128 * e;
// `inks`: it carries that roller
export function lift(b, k, W, H, e, ink, inks) {
  const { lean, long, top, y, z } = slab(k, W, H),
    deep = 74 * e,
    wide = W * 1.7,
    back = { ...IRON, free: true };
  b.save();
  b.move(W / 2, top, 0);
  b.turn('x', -lean);
  b.move(0, long / 2, -deep / 2);
  b.block(0, 0, 0, wide, long, deep, { ...back, r: 16 * e });
  // its back is ribbed like a leaf: a spine, and arms that run out from it to where the press takes hold
  const beam = 46 * e,
    up = -deep * 0.62;
  b.block(0, 0, up, beam * 1.7, long, beam * 1.3, { ...back, r: 15 * e });
  for (let i = 0; i < 6; i++) {
    const y = long * (0.41 - i * 0.155);
    for (const side of [-1, 1]) {
      const [x1, y1] = [side * W * 0.66, y - W * 0.2];
      b.save();
      b.move((side * beam + x1) / 2, (y + y1) / 2, up);
      b.turn('z', Math.atan2(y1 - y, x1 - side * beam));
      b.block(0, 0, 0, Math.hypot(x1 - side * beam, y1 - y), beam * 0.8, beam, { ...back, r: 13 * e });
      b.block(0, 0, -beam * 0.52, Math.hypot(x1, y1 - y) * 0.9, 5 * e, 4 * e, simple(BRASS, { free: true }));
      b.restore();
    }
    // a wheel with a screw through it, where the arms meet
    b.rod(0, y, up, 0, y, up - beam * 1.05, beam * 1.15, { ...RED, r: 6 * e, butt: true, free: true });
    b.rod(0, y, up, 0, y, up - beam * 1.3, beam * 0.62, { ...BRASS, butt: true, free: true });
    b.block(0, y, up - beam * 1.34, beam * 0.8, 6 * e, 6 * e, { tint: PAINT.dark, free: true, r: 1 });
  }
  // the lip, with the ink that has been squeezed out along it
  b.block(0, long / 2 + 3 * e, deep * 0.28, wide, 15 * e, 22 * e, {
    tint: ink,
    gloss: 1,
    wear: 0,
    r: 7 * e,
    free: true,
  });
  b.block(0, long / 2 - 26 * e, -deep * 0.62, wide, 40 * e, 26 * e, { ...back, r: 10 * e });
  for (let i = -4; i <= 4; i++)
    b.rod((i * W) / 6, long / 2 - 26 * e, -deep * 0.6, (i * W) / 6, long / 2 - 26 * e, -deep * 1.02, 10 * e, {
      ...BRASS,
      butt: true,
      free: true,
    });
  b.restore();
  if (!inks) return;
  const r = 40 * e,
    at = rolls(k, W, H, e);
  roller(b, W / 2, at, -r, W * 1.1, r, -at / r, ink, 1);
  for (const side of [-1, 1])
    b.rod(W / 2 + side * W * 0.46, at, -r * 2.1, W / 2 + side * W * 0.42, y - 20 * e, z - deep, 9 * e, {
      ...STEEL,
      free: true,
    });
}
// ink pulls out into threads between the paper and the iron, and one after the other they snap
export function threads(b, k, points, W, H, e, ink) {
  const { y, z } = slab(k, W, H),
    r = random(77);
  for (const [x, at] of points) {
    const snap = 0.6 + r() * 0.34,
      lean = (r() - 0.5) * 30 * e,
      size = (1.6 + r() ** 2 * 3.8) * e;
    // the iron has to have left this place before there is a thread
    const gone = clamp((at - y + 30 * e) / (H * 0.42));
    if (gone <= 0.01) continue;
    const top = [x + lean, y + 8 * e, z],
      soft = { tint: ink, gloss: 1, wear: 0, free: true };
    if (k < snap) {
      const thin = size * Math.max(0.16, 1 - gone * 1.35);
      const sag = 22 * e * (1 - gone);
      let was = [x, at, 0];
      for (let i = 1; i <= 5; i++) {
        const t = i / 5,
          to = [mix(x, top[0], t), mix(at, top[1], t) + Math.sin(t * 3.1) * sag, mix(0, top[2], t)];
        b.rod(...was, ...to, thin * (0.55 + 2.6 * Math.abs(t - 0.5) ** 1.6), soft);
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
