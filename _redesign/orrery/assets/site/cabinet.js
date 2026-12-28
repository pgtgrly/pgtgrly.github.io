/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Starlight through the case and polished support rails around each mechanism.

import { sin, cos, random, place, paper, bloom, wash, min, max } from './paintbox.js';
import {
  shade,
  ivory,
  gold,
  sphere,
  sparkle,
  sheet,
  rim,
  lens,
  bolt,
  light,
  arm,
  dash,
  marks,
} from './forge.js';

// A tiled layer of midnight lacquer. Its pinpricks move slightly behind the wheels.
function lacquer(c) {
  const r = random(92861);
  const grain = c.createImageData(512, 512);
  const px = grain.data;
  for (let i = 0; i < 31015; i++) {
    const j = Math.floor(512 * 512 * r()) * 4;
    px[j] = i % 2 ? 64 : 1;
    px[j + 1] = i % 2 ? 94 : 6;
    px[j + 2] = i % 2 ? 126 : 26;
    px[j + 3] = i % 2 ? 34 : 45;
  }
  c.putImageData(grain, 0, 0);
  for (let i = 0; i < 407; i++) {
    const x = r() * 512,
      y = r() * 512;
    if (i % 31 === 0) light(c, x, y, 2 + r() * 3, ivory, 1.33);
    else sphere(c, x, y, 0.26 + r() * 0.97, i % 4 ? '#ebf8ffad' : '#ecbf85ab');
  }
}
function bracket(c) {
  arm(c, -148, 0, 117, 0, 29);
  rim(c, 100, 0, 48, 12);
  rim(c, 0, 0, 91, 7);
  marks(c, 71, 12, 96, 4, ivory, 1.5);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    bolt(c, 91 * cos(a), 91 * sin(a), 9, 0.87);
  }
  lens(c, 0, 0, 21);
}
export function cabinet() {
  const sky = paper(512, 512, lacquer);
  const corner = sheet(320, 227, bracket);
  const ripple = sheet(
    870,
    870,
    (c) => {
      for (const r of [387, 391, 420]) rim(c, 0, 0, r, r === 391 ? 4 : 2, gold);
      marks(c, 394, 16, 218, 6, ivory, 1.92);
    },
    0.72,
  );
  let ink, oldW, oldH;
  return {
    open(s) {
      const { c, W, H, calm } = s;
      if (oldW !== W || oldH !== H) {
        oldW = W;
        oldH = H;
        ink = wash(c, 0, 0, W * 0.25, H, '#050e20', '#0e2440', '#0b1c31', '#051022');
      }
      c.fillStyle = ink;
      c.fillRect(0, 0, W, H);
      c.save();
      const shift = calm ? 0 : s.scroll * 0.157;
      c.globalAlpha = 0.51;
      for (let y = -(shift % 512); y < H; y += 512) for (let x = 0; x < W; x += 512) c.drawImage(sky, x, y);
      c.restore();
      for (const x of [W * 0.015, W * 0.985]) {
        dash(c, x, 0, x, H, shade, 4);
        dash(c, x, 0, x, H, '#b78a52a0', 1.23);
      }
    },
    pool(s, x, y, r, j) {
      const { c, calm } = s;
      c.save();
      const glint = j === 4 || j === 2 ? '#b3682464' : '#2f98b556';
      const wide = max(1, min(r * 1.64, s.H * 0.98));
      sphere(c, x, y, wide, bloom(c, x, y, wide, glint, '#27567b4a', '#24609200'));
      c.globalAlpha = j ? 0.22 : 0.31;
      const a = calm ? 0 : 0.024 * s.t + 0.147 * s.u;
      place(c, x, y, a, (r / 360) * (j ? 0.81 : 1.08), () => ripple(c));
      if (!j && s.frame(0).h <= s.frame(0).w * 0.803) {
        const length = Math.min(r * 1.58, s.W * 0.471);
        c.globalAlpha = 0.58;
        place(c, x - length, y - 0.29 * r, a, r / 278, () => corner(c));
        place(c, x + length, y + 0.29 * r, -a, r / 278, () => corner(c));
      }
      c.globalAlpha = 0.85;
      // The stars stop short of the reading area. Keep the gold type
      // against the quiet field of the case throughout a scroll.
      const f = s.frame(j);
      const halfWidth = f.w * 0.47;
      const halfHeight = Math.min(f.h * 0.46, s.H * 0.44);
      const time = calm ? 0 : s.t;
      for (let i = 0; i < 11; i++) {
        const x = f.x + (((0.381 * i + 0.042) % 1) - 0.5) * 2 * halfWidth;
        const z = ((0.257 * i + 0.91) % 1) - 0.5;
        const px = y + z * 2 * halfHeight;
        sparkle(c, x, px, 3.85 + 3.11 * cos(2.38 * time + i * 2), i % 2 === 0, 0);
      }
      c.restore();
    },
  };
}
