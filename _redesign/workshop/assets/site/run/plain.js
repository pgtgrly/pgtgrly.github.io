/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The same picture without a graphics card: every pixel is worked out here and put on an ordinary canvas.
import { COLOURS, P } from '../art/paints.js';
import { clamp } from '../art/sheet.js';
import { EDGE } from './gl.js';

// the moon's grey seas, as squares: where, and how big, in moons
const SEAS = [
  [-0.4, -0.5, 0.26],
  [0.1, -0.4, 0.2],
  [0.45, -0.1, 0.16],
  [-0.1, 0.15, 0.24],
  [0.4, 0.42, 0.2],
  [-0.55, 0.2, 0.13],
  [0, 0.66, 0.14],
];
const face = (x, y, r) => {
  const [u, v] = [(Math.floor(x / 2) * 2 + 1) / r, (Math.floor(y / 2) * 2 + 1) / r];
  const sea = SEAS.some(
    ([a, b, big]) => Math.max(Math.abs(u - a), Math.abs(v - b)) + Math.hypot(u - a, v - b) * 0.4 < big,
  );
  return 5.9 - u * 0.3 - v * 0.6 - (sea ? 1.6 : 0);
};

const GRAIN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => n / 16 - 0.47);

export function plainPainter(canvas) {
  const x = canvas.getContext('2d');
  const small = document.createElement('canvas');
  const s = small.getContext('2d');
  let [frame, all, over, image] = [];

  const lamps = (scene, u, v) => {
    let add = 0;
    for (const l of scene.moving) {
      const d = Math.hypot(l.x - u, l.y - v) / l.reach;
      if (d < 1) add += (1 - d) * (1 - d) * l.power * 0.7;
    }
    return add;
  };
  const beams = (scene, u, v, g) => {
    let most = 0;
    for (const b of scene.beams) {
      const [dx, dy, c, n] = [u - b.x, v - b.y, Math.cos(b.way), Math.sin(b.way)];
      const along = dx * c + dy * n;
      if (along < 0 || along > b.long) continue;
      const off = Math.abs(dy * c - dx * n) / (b.wide + along * b.open);
      if (off < 1)
        most = Math.max(most, Math.floor(clamp((1 - off) * 2.2) * (1 - along / b.long) * 5 + 0.5 + g) / 5);
    }
    return most;
  };

  const draw = (scene) => {
    const { W, H } = frame;
    const px = image.data;
    const [near, far, lift] = [Math.floor(scene.cam), Math.floor(scene.far), Math.round(scene.lift)];
    const { sky, main, map } = all;
    const [mx, my, mr] = scene.moon;
    for (let v = 0; v < H; v++)
      for (let u = 0; u < W; u++) {
        const g = GRAIN[(v & 3) * 4 + (u & 3)];
        const [a, b] = [u + near, v + lift];
        let k = b >= 0 && b < H ? (b * over.w + u + EDGE) * 4 : -1;
        let [from, at] = k >= 0 && over.px[k + 3] ? [over.px, k] : [null, 0];
        if (!from && a >= 0 && a < main.w && b >= 0 && b < H && main.px[(k = (b * main.w + a) * 4) + 3])
          [from, at] = [main.px, k];
        let row;
        let light;
        if (from) {
          row = from[at];
          light = from[at + 1] / 32;
          if (row !== P.lamp && row !== P.glow) {
            const way = from[at + 2];
            light +=
              Math.min(
                2.6,
                map.at(a, b, ((way >> 4) - 7) / 7, ((way & 15) - 7) / 7) +
                  lamps(scene, a, b) +
                  beams(scene, a, b, g) * 2.2,
              ) -
              (1 - scene.awake) * 1.1;
          }
        } else {
          const w = all.far.w;
          k = (v * w + ((((u + far) % w) + w) % w)) * 4;
          if (all.far.px[k + 3])
            [row, light] = [all.far.px[k], all.far.px[k + 1] / 32 - (1 - scene.awake) * 1.1];
          else {
            k = (v * sky.w + u) * 4;
            const r = Math.hypot(u - mx, v - my) / mr;
            const beam = beams(scene, a, b, g) * 4;
            if (r < 1) [row, light] = [P.moon, face(u - mx, v - my, mr)];
            else if (r < 2.15 - g * 0.8 && sky.px[k] === P.sky)
              [row, light] = [P.dusk, (2.5 - r) * 1.15 - 0.35 + g * 0.95 + beam];
            else {
              const glow = Math.max(0, 1.7 - r * 0.72) * 1.7 + scene.dawn * Math.max(0, v / H - 0.25) * 4;
              [row, light] = [sky.px[k], sky.px[k + 1] / 32 + glow + beam + g * 0.95];
            }
          }
        }
        const c = COLOURS[row][clamp(Math.floor(light + 0.5), 0, 7)];
        const i = (v * W + u) * 4;
        px[i] = c[0];
        px[i + 1] = c[1];
        px[i + 2] = c[2];
        px[i + 3] = 255;
      }
    s.putImageData(image, 0, 0);
    x.imageSmoothingEnabled = false;
    x.drawImage(
      small,
      0,
      0,
      frame.W * frame.k * (canvas.width / frame.vw),
      frame.H * frame.k * (canvas.height / frame.vh),
    );
  };

  return {
    size(f) {
      frame = f;
      [small.width, small.height] = [f.W, f.H];
      image = s.createImageData(f.W, f.H);
    },
    load: (sheets) => (all = sheets),
    over: (sheet) => (over = sheet),
    changed() {},
    lit() {},
    lost: () => false,
    slow: true,
    draw,
  };
}
