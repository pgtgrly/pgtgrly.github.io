/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What has happened to the ground so far, on a coarse sheet over the shell: how far its hue has moved, the ring of light that
// runs over it right now, and where the lamp has been. x goes across both cases, y from the shoulder to the tail.
import { clip, ease, max, abs, hypot } from './paintbox.js';

const W = 64,
  H = 80,
  LONG = 13, // how far it is over the skin, in the shell's own measure
  BROAD = 11;
export function field(kit) {
  const { gl } = kit,
    t = kit.texture(false, gl.LINEAR),
    data = new Uint8Array(W * H * 4),
    hue = new Float32Array(W * H),
    been = new Float32Array(W * H),
    rings = [];
  let dirty = true;
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, W, H);
  const f = {
    t,
    // the lamp shines there: x across from the seam, y along, both in the shell's measure
    shine(x, y, far, much) {
      const a = max(0, Math.floor(((x - far) / BROAD + 0.5) * W)),
        b = Math.min(W - 1, Math.ceil(((x + far) / BROAD + 0.5) * W)),
        c = max(0, Math.floor(((y - far) / LONG) * H)),
        d = Math.min(H - 1, Math.ceil(((y + far) / LONG) * H));
      for (let j = c; j <= d; j++)
        for (let i = a; i <= b; i++) {
          const q = 1 - hypot(((i + 0.5) / W - 0.5) * BROAD - x, ((j + 0.5) / H) * LONG - y) / far;
          if (q > 0) been[j * W + i] = Math.min(1, been[j * W + i] + ease(q) * much);
        }
      dirty = true;
    },
    all(v) {
      been.fill(v);
      dirty = true;
    },
    // somebody knocked there
    knock(x, y, shift = 0.16) {
      if (rings.length > 5) f.settle(rings.shift());
      rings.push({ x, y, t: 0, shift, far: 0 });
    },
    settle(r) {
      // the patch keeps its new colour
      for (let j = 0; j < H; j++)
        for (let i = 0; i < W; i++) {
          const q = r.now(i, j);
          hue[j * W + i] = (hue[j * W + i] + q) % 1;
        }
      dirty = true;
    },
    step(dt) {
      for (let k = rings.length; k--;) {
        const r = rings[k];
        r.t += dt;
        r.far = 9 * (1 - Math.exp(-r.t * 1.5));
        r.now = (i, j) => {
          const d = hypot(((i + 0.5) / W - 0.5) * BROAD - r.x, ((j + 0.5) / H) * LONG - r.y),
            edge = Math.min(r.far, 2.6);
          return r.shift * ease(clip((edge - d) / 1.1 + 0.4)) * (0.75 + 0.25 * Math.cos(d * 4));
        };
        if (r.t > 2) (rings.splice(k, 1), f.settle(r));
        dirty = true;
      }
    },
    get busy() {
      return rings.length > 0;
    },
    send() {
      if (!dirty) return;
      dirty = false;
      for (let j = 0, q = 0; j < H; j++)
        for (let i = 0; i < W; i++, q++) {
          let h = hue[q],
            g = 0;
          for (const r of rings) {
            if (!r.now) continue;
            h += r.now(i, j);
            const d = hypot(((i + 0.5) / W - 0.5) * BROAD - r.x, ((j + 0.5) / H) * LONG - r.y);
            g += max(0, 1 - abs(d - r.far) / 0.8) * max(0, 1 - r.t / 1.7);
          }
          data[q * 4] = 255 * (h % 1);
          data[q * 4 + 1] = 255 * Math.min(1, g);
          data[q * 4 + 2] = 255 * been[q];
          data[q * 4 + 3] = 255;
        }
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, data);
    },
  };
  return f;
}
