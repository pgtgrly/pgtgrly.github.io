/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small things in the air: smoke from the chimneys, fireflies, steam, the bright ball over the pillar, a falling star.
import { P } from '../art/paints.js';
import { clamp, dice, hash } from '../art/sheet.js';

export function smoke(sheet, t, puffs, view) {
  puffs.forEach(([x, y], n) => {
    if (x < view[0] - 20 || x > view[1] + 20) return;
    for (let k = 0; k < 6; k++) {
      const a = (t * 0.16 + k / 6 + n * 0.37) % 1;
      const r = 0.8 + a * 3;
      const [u, v] = [x + Math.sin(a * 5 + n) * 2.4 + a * 9, y - 2 - a * 26];
      for (let j = -Math.ceil(r); j <= r; j++)
        for (let i = -Math.ceil(r); i <= r; i++)
          if (i * i + j * j <= r * r && ((Math.round(u + i) + Math.round(v + j)) & 1 || a < 0.45) && a < 0.94)
            sheet.put(u + i, v + j, P.cloud, 4.6 - a * 2.6 - j * 0.3);
    }
  });
}

export function flies(places) {
  const roll = dice(29);
  return places.flatMap(([x, y, w, h, n]) =>
    Array.from({ length: n }, () => ({
      x: x + roll(w),
      y: y + roll(h),
      a: roll(6.28),
      b: 0.3 + roll(0.6),
      r: 5 + roll(12),
    })),
  );
}
export function flicker(sheet, t, all, view) {
  for (const f of all) {
    const x = f.x + Math.sin(t * f.b + f.a) * f.r;
    if (x < view[0] || x > view[1]) continue;
    const on = Math.sin(t * f.b * 2.1 + f.a * 3);
    if (on > 0) sheet.put(x, f.y + Math.cos(t * f.b * 1.3 + f.a) * f.r * 0.6, P.lamp, 2.6 + on * 4);
  }
}

export function steam(sheet, t, x, y) {
  for (let k = 0; k < 5; k++) {
    const a = (t * 0.5 + k / 5) % 1;
    if (a < 0.85) sheet.put(x + Math.sin(a * 7 + t) * 1.6, y - a * 13, P.cloud, 6.6 - a * 4);
  }
}

// the ball that wakes the place up and puts it to bed
export function orb(sheet, t, x, y, awake) {
  const r = 7;
  const v = y + Math.sin(t * 1.3) * 1.6;
  for (let j = -r; j <= r; j++)
    for (let i = -r; i <= r; i++) {
      const d = Math.hypot(i, j) / r;
      if (d > 1) continue;
      const swirl = Math.sin(i * 0.7 + j * 0.9 + t * 1.6) * 0.7;
      sheet.put(
        x + i,
        v + j,
        awake > 0.5 ? P.glow : P.teal,
        awake > 0.5 ? 7.4 - d * 2.8 + swirl * d : 2.2 - (i + j) * 0.13 + swirl * 0.6,
      );
    }
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + t * 0.25;
    const long = 11 + (k % 2) * 3 + Math.sin(t * 2 + k) * 1.2;
    if (awake > 0.5)
      sheet.line(
        x + Math.cos(a) * 9.5,
        v + Math.sin(a) * 9.5,
        x + Math.cos(a) * long,
        v + Math.sin(a) * long,
        P.glow,
        4.4,
      );
  }
}

// one now and then, always somewhere else
export function star(sheet, t, view, H) {
  const turn = Math.floor(t / 11);
  const a = (t % 11) / 0.9;
  if (a > 1) return;
  const [x, y] = [
    view[0] + (0.15 + hash(turn, 1) * 0.6) * (view[1] - view[0]),
    H * (0.05 + hash(turn, 2) * 0.2),
  ];
  for (let k = 0; k < 16; k++)
    if (a * 90 - k > 0)
      sheet.put(x + a * 90 - k, y + (a * 90 - k) * 0.4, P.moon, clamp(6.5 - k * 0.4 - a * 2, 0, 7));
}

// sparks that go up when nothing weighs anything
export function rise(sheet, t, view, ground, much) {
  for (let i = 0; i < 90 * much; i++) {
    const x = view[0] + hash(i, 1) * (view[1] - view[0]);
    const a = (t * (0.25 + hash(i, 2) * 0.4) + hash(i, 3)) % 1;
    sheet.put(x + Math.sin(a * 6 + i) * 3, ground + 12 - a * 190, i % 3 ? P.glow : P.lamp, 6 - a * 3.4);
  }
}

// little Z's over whoever is asleep
const ZED = { z: [P.moon, 5] };
export function snore(sheet, t, x, y) {
  for (let k = 0; k < 2; k++) {
    const a = (t * 0.28 + k / 2) % 1;
    if (a < 0.9)
      sheet.stamp(
        Math.round(x + 4 + a * 9 + Math.sin(a * 6) * 2),
        Math.round(y - a * 18),
        a > 0.4 ? ['zzzz', '..z.', '.z..', 'zzzz'] : ['zzz', '.z.', 'zzz'],
        ZED,
        { by: -a * 2 },
      );
  }
}
