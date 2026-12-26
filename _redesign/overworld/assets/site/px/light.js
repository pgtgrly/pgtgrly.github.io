/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Dark places: only what a light reaches can be seen. Three steps of dark and a rough edge, never a smooth fade.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
let row = new Float32Array(0);
/* lights: [x, y, reach]. deep is the colour the dark leans to */
export function dark(p, lights, { deep = [8, 12, 46], floor = 0 } = {}) {
  const add2 = ((((deep[2] * 0.8) | 0) << 16) | (((deep[1] * 0.8) | 0) << 8) | (deep[0] * 0.8) | 0) >>> 0,
    add1 = ((((deep[2] * 0.4) | 0) << 16) | (((deep[1] * 0.4) | 0) << 8) | (deep[0] * 0.4) | 0) >>> 0;
  const near = lights.filter(([x, y, r]) => r > 0 && x > -r && y > -r && x < p.w + r && y < p.h + r);
  if (row.length < p.w) row = new Float32Array(p.w);
  for (let y = 0; y < p.h; y++) {
    // how much light each pixel of this row gets. A lamp only touches the pixels it reaches
    row.fill(floor);
    for (let i = 0; i < near.length; i++) {
      const [a, b, r] = near[i],
        dy = (y - b) * (y - b),
        half = Math.sqrt(Math.max(0, r * r - dy)),
        end = Math.min(p.w - 1, Math.floor(a + half));
      for (let x = Math.max(0, Math.ceil(a - half)); x <= end; x++) {
        const v = 3.6 * (1 - Math.sqrt((x - a) * (x - a) + dy) / r);
        if (v > row[x]) row[x] = v;
      }
    }
    for (let x = 0, o = y * p.w; x < p.w; x++, o++) {
      const s = (row[x] + BAYER[((y & 3) << 2) | (x & 3)] / 32 + 0.25) | 0;
      if (s > 2) continue;
      const c = p.d[o];
      p.d[o] =
        (s === 2
          ? ((c >>> 1) & 0x7f7f7f) + ((c >>> 2) & 0x3f3f3f) + ((add1 >>> 1) & 0x7f7f7f)
          : s === 1
            ? ((c >>> 1) & 0x7f7f7f) + add1
            : ((c >>> 2) & 0x3f3f3f) + add2) | 0xff000000;
    }
  }
}
