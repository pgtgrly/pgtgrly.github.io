/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What brass shows: a small picture of all that is around it, one for each room. A tall window on the left, a strip of sky
// on the right, a lamp under the ceiling, the walls in their colour, and dark places between them. Without something dark
// to show, brass looks like yellow plastic.
import { ROOMS } from './finish.js';
import { ease } from './paintbox.js';

const W = 128,
  H = 64,
  MOST = 3.2; // how bright the brightest is, against a white wall
const squared = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2);
// 1 between a and b, with soft edges
const box = (x, a, b, soft) => ease((x - a) / soft + 0.5) * ease((b - x) / soft + 0.5);

// `x` is how far around: 0.5 is towards the visitor, less is to his left. `y` is how high, from -1 to 1
export function paintAround({ wall, high, low, lamp, open }) {
  const [w, h, l, g] = [wall, high, low, lamp].map(squared),
    out = new Uint8Array(W * H * 4);
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const x = (i + 0.5) / W,
        y = 1 - (2 * (j + 0.5)) / H;
      const front = Math.cos((x - 0.5) * Math.PI * 2) * 0.5 + 0.5; // how much it is on the visitor's side
      const sky = ease((y - 0.12) / 0.5),
        ground = ease((-0.06 - y) / 0.22);
      // the corners of the room are dark
      const dim =
        1 -
        0.72 *
          Math.max(box(x, 0.17, 0.285, 0.05), box(x, 0.79, 0.9, 0.06), 0.55 * box(x, 0.425, 0.455, 0.04));
      const edge = 1 - 0.75 * box(y, -0.2, -0.03, 0.12) * (open ? 0.7 : 1);
      const pane = box(x, 0.3, 0.352, 0.014) + box(x, 0.36, 0.412, 0.014);
      const panes =
        pane * (box(y, -0.32, 0.03, 0.05) * 0.8 + box(y, 0.07, 0.38, 0.05) + box(y, 0.42, 0.74, 0.05));
      const strip = box(x, 0.685, 0.722, 0.02) * box(y, -0.5, 0.75, 0.3);
      const above = box(x, 0.43, 0.64, 0.08) * box(y, 0.5, 0.64, 0.08);
      for (let k = 0; k < 3; k++) {
        const side = w[k] * (0.42 + 0.3 * front);
        let v = side + (h[k] * 0.85 - side) * sky;
        v = (v + (l[k] * 0.9 - v) * ground) * dim * edge;
        v += g[k] * (panes * 2.6 + above * 1.7) + h[k] * strip * 0.95;
        out[(j * W + i) * 4 + k] = Math.min(1, Math.sqrt(v / MOST)) * 255;
      }
      out[(j * W + i) * 4 + 3] = 255;
    }
  return out;
}

export function around(kit, rooms) {
  const { gl } = kit,
    kind = gl.TEXTURE_2D_ARRAY,
    t = kit.texture(true, gl.LINEAR, kind);
  gl.bindTexture(kind, t);
  gl.texParameteri(kind, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texStorage3D(kind, 7, gl.RGBA8, W, H, ROOMS);
  for (let i = 0; i < ROOMS; i++) {
    const room = rooms[Math.min(i, rooms.length - 1)];
    gl.texSubImage3D(kind, 0, 0, 0, i, W, H, 1, gl.RGBA, gl.UNSIGNED_BYTE, paintAround(room.around));
  }
  gl.generateMipmap(kind);
  return t;
}
