/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands nearest to you while the press is open: wheels that reach into the picture from both sides, a crank, a drum of wet ink
// with a roller on it, and steam that rises through the light.
//
//   works(b, { W, H, e, time, went, ink, night })      `went` is how far the paper has run, in windows
//   mist(back, { … })                                  what floats: put it on top of all that
import { TAU, mix } from './ease.js';
import { random } from '../paintbox.js';
import { BRASS, RED, STEEL, cog, simple } from './iron.js';

export function works(b, { W, H, e, time, went, ink }) {
  const run = time * 0.22 + went * 4.2,
    side = Math.min(W, H * 1.1),
    // two wheels whose teeth go into each other, left and right of the picture
    big = side * 0.52,
    low = side * 0.33,
    lx = -big * 0.34,
    ly = H * 0.2,
    rx = W + low * 0.2,
    ry = H * 0.55;
  b.save();
  b.move(lx, ly, -70 * e);
  cog(b, big, run, { teeth: 26, deep: 34 * e, paint: RED, spokes: 6, ring: 0.17, near: true });
  b.restore();
  b.save();
  b.move(rx, ry, -40 * e);
  cog(b, low, -run * 1.6, { teeth: 16, deep: 34 * e, paint: BRASS, spokes: 5, ring: 0.2, near: true });
  b.restore();
  // a crank on the right wheel pushes a rod up and down
  const a = -run * 1.6,
    pin = [rx + Math.cos(a) * low * 0.6, ry + Math.sin(a) * low * 0.6],
    long = H * 0.44,
    sx = W * 0.93,
    sy = pin[1] - Math.sqrt(Math.max(1, long ** 2 - (pin[0] - sx) ** 2)),
    z = -92 * e;
  b.rod(...pin, z - 22 * e, ...pin, z + 26 * e, 15 * e, { ...STEEL, butt: true });
  b.rod(...pin, z, sx, sy, z, 9.5 * e, STEEL);
  b.rod(sx, sy + 4 * e, z, sx, sy - H * 0.5, z, 15 * e, STEEL);
  b.block(sx, sy, z, 46 * e, 40 * e, 46 * e, { ...RED, r: 9 * e });
  b.rod(sx, sy, z - 30 * e, sx, sy, z + 30 * e, 10 * e, { ...BRASS, butt: true });
  drum(b, { W, H, e, ink, run, time });
}

// it takes the ink up from below, and a thin roller of steel goes to and fro on it
function drum(b, { W, H, e, ink, run, time }) {
  const r = H * 0.2,
    y = H * 1.09,
    z = 30 * e,
    wet = { tint: ink, gloss: 1, wear: 0, butt: true };
  b.save();
  b.move(W / 2, y, z);
  b.turn('x', -run * 1.4);
  b.rod(-W * 0.72, 0, 0, W * 0.72, 0, 0, r, wet);
  b.restore();
  const thin = r * 0.27,
    slides = Math.sin(time * 0.9 + run) * W * 0.05,
    [ty, tz] = [y - (r + thin) * 0.86, z - (r + thin) * 0.5];
  b.save();
  b.move(W / 2 + slides, ty, tz);
  b.turn('x', run * 5);
  b.rod(-W * 0.43, 0, 0, W * 0.43, 0, 0, thin, wet);
  for (const q of [-1, 1]) {
    b.rod(q * W * 0.43, 0, 0, q * W * 0.455, 0, 0, thin * 1.22, { ...BRASS, butt: true });
    b.rod(q * W * 0.45, 0, 0, q * W * 0.75, 0, 0, thin * 0.34, { ...STEEL, butt: true });
  }
  b.restore();
  // threads of ink between the two
  const n = 13;
  for (let i = 0; i < n; i++) {
    const q = i / (n - 1) - 0.5,
      x = W / 2 + q * W * 0.8 + slides * 0.5,
      pull = (run * 0.9 + i * 0.618) % 1,
      up = (r + thin * 1.2) * mix(0.95, 1.15, pull);
    b.rod(
      x,
      y - up * 0.9,
      z - up * mix(0.22, 0.02, pull),
      x + slides * 0.1,
      ty + thin * 0.5,
      tz + thin * 0.9,
      2.6 * e * (1 - pull) + 0.4,
      simple({ ...wet, butt: false }, { r: 2 }),
    );
  }
}

const PUFF = 100;
// a soft cloud that is thicker in some places, and a band of light with dust in it
export function float(back) {
  const r = random(41);
  return {
    puff: back.paint(PUFF * 2, PUFF * 2, (c) => {
      for (let i = 0; i < 26; i++) {
        const a = r() * TAU,
          l = r() ** 0.7 * PUFF * 0.56,
          size = PUFF * (0.2 + 0.28 * r()),
          [x, y] = [Math.cos(a) * l, Math.sin(a) * l],
          g = c.createRadialGradient(x, y, 0, x, y, size);
        g.addColorStop(0, 'rgba(255,240,220,.13)');
        g.addColorStop(1, 'rgba(255,240,220,0)');
        c.fillStyle = g;
        c.fillRect(x - size, y - size, size * 2, size * 2);
      }
    }),
    ray: back.paint(112, 240, (c) => {
      for (let x = -56; x < 56; x += 1) {
        const q =
            Math.exp(-((x / 34) ** 2)) *
            (1 - (x / 56) ** 4) *
            (0.75 + 0.25 * Math.sin(x * 0.5) * Math.sin(x * 0.21)),
          g = c.createLinearGradient(0, -120, 0, 120);
        g.addColorStop(0, `rgba(255,206,138,${0.62 * q})`);
        g.addColorStop(0.5, `rgba(255,200,130,${0.26 * q})`);
        g.addColorStop(1, 'rgba(255,200,130,0)');
        c.fillStyle = g;
        c.fillRect(x, -120, 1.2, 240);
      }
    }),
  };
}
export function mist(back, things, glow, { W, H, e, time, went, lit, rich }) {
  const r = random(77),
    { puff, ray } = things;
  for (const [x, turn, wide] of [
    [0.62, -0.3, 2.1],
    [0.2, -0.42, 1.5],
  ].slice(0, rich ? 2 : 1))
    back.put(ray, W * (x + 0.02 * Math.sin(time * 0.31 + x * 9)), H * 0.42, {
      size: (H / 240) * 1.25,
      turn: turn + 0.03 * Math.sin(time * 0.4 + x * 4),
      add: 1,
      lit: 0,
      alpha: 0.34 * lit * wide * 0.6,
    });
  for (let i = 0; i < (rich ? 9 : 4); i++) {
    const [x, at, pace, turn] = [r(), r(), r(), r()],
      t = (at + time * (0.07 + 0.05 * pace) + went * 0.35) % 1,
      left = i % 2 ? 1 : -1;
    back.put(
      puff,
      W * (0.5 + left * mix(0.52, 0.24, x)) + Math.sin(time * 0.5 + i) * 14 * e,
      H * mix(1.0, 0.12, t),
      {
        size: e * mix(0.7, 2.3, t),
        turn: turn * TAU + time * 0.12 * left,
        lit: 0,
        alpha: 0.62 * lit * Math.sin(t * Math.PI) ** 0.8,
      },
    );
  }
  // dust: quick and large near to you, slow and small behind
  for (let i = 0; i < (rich ? 46 : 26); i++) {
    const [x, y, far, u] = [r(), r(), r(), r()],
      near = mix(1.9, 0.5, far),
      up = (y + 1 + time * 0.018 * near - went * 0.5 * near) % 1;
    back.put(glow, W * ((x + 1 + 0.02 * Math.sin(time * 0.6 + i)) % 1), H * (((up % 1) + 1) % 1), {
      size: e * 0.055 * near * (0.6 + u),
      add: 1,
      lit: 0,
      alpha: lit * (0.55 + 0.45 * Math.sin(time * (0.7 + u) + i * 2)) * 0.8,
    });
  }
}
