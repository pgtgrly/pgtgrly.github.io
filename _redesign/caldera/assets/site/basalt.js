/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A cooling basalt flow. The joints continue right across a row of letters.
// One small seamless study supplies both the shell and its molten interior.
import { clip, max, paper, random } from './paintbox.js';
import { nameRows } from './words.js';
const SIZE = 192,
  N = 6;
function joints() {
  const stream = random(44564);
  const xs = [],
    ys = [],
    tones = [];
  for (let i = 0; i < N * N; i++) {
    xs.push(stream() * 0.9 + 0.05);
    ys.push(stream() * 0.9 + 0.05);
    tones.push(stream());
  }
  const shell = paper(SIZE, SIZE, () => {}),
    lava = paper(SIZE, SIZE, () => {});
  const c = shell.getContext('2d'),
    v = lava.getContext('2d');
  const scene = c.createImageData(SIZE, SIZE),
    glow = v.createImageData(SIZE, SIZE);
  const p = scene.data,
    L = glow.data;
  for (let y = 0, n = 0; y < SIZE; y++) {
    const v = y / 32,
      b = y >> 5;
    for (let x = 0; x < SIZE; x++, n += 4) {
      // Ripples in the lava divert a crack before the stone sets.
      const u = x / 32,
        a = x >> 5;
      const grain = stream() - 0.5;
      const dust = stream();
      const U = u + 0.043 * grain,
        V = v + 0.043 * (dust - 0.5);
      let f = 5,
        g = 5,
        j = 0;
      for (let yy = b - 1; yy <= b + 1; yy++)
        for (let xx = a - 1; xx <= a + 1; xx++) {
          const i = ((yy + N) % N) * N + ((xx + N) % N);
          const m = xx + xs[i] - U,
            l = yy + ys[i] - V;
          const d = m * m + l * l;
          if (d < f) {
            g = f;
            f = d;
            j = i;
          } else if (d < g) g = d;
        }
      const e = (Math.sqrt(g) - Math.sqrt(f)) * 32;
      const face = 0.36 * tones[j] + 0.23 * dust + 0.31 * clip(e / 12);
      const hue = clip(1 - e / (4 + 2 * dust));
      const ember = clip(hue * hue * (0.45 + face));
      const soot = max(0, 16 + 68 * face + 37 * grain + 18 * (dust - 0.5) - max(0, 1 - e / 8) * 30);
      p[n] = soot + ember * 486;
      p[n + 1] = soot * 1.04 + ember * ember * 190;
      p[n + 2] = soot * 1.22 - ember * 6;
      p[n + 3] = 255;
      L[n] = 255;
      L[n + 1] = 105 + ember * 142;
      L[n + 2] = 54;
      L[n + 3] = 255 * clip(1.36 * ember - 0.06);
    }
  }
  c.putImageData(scene, 0, 0);
  v.putImageData(glow, 0, 0);
  return { shell, lava };
}

function release(tile) {
  if (tile) tile.width = tile.height = 1;
}
let tile;
export function letters(stack, low) {
  const scratch = paper(1, 1, () => {}).getContext('2d');
  const rows = stack ? nameRows : [nameRows.join(' ')];
  const font = (low ? 166 : 242) + 'px Anton';
  scratch.font = font;
  const text = rows.map((t) => scratch.measureText(t));
  const width = Math.ceil(max(...text.map((m) => m.width))) + 20;
  const top = Math.ceil(max(...text.map((m) => m.actualBoundingBoxAscent)));
  const height = top + Math.ceil(max(...text.map((m) => m.actualBoundingBoxDescent)));
  const gap = Math.round(height * 0.127);
  const H = rows.length * (height + gap) + 16;
  const wall = Math.round(height * 0.104);
  const { shell, lava } = (tile ??= joints());
  function face(c, texture, alpha = 1) {
    c.font = font;
    c.textAlign = 'center';
    c.globalAlpha = alpha;
    c.fillStyle = c.createPattern(texture, 'repeat');
    rows.forEach((t, i) => c.fillText(t, width / 2, top + 7 + (height + gap) * i));
    c.globalAlpha = 1;
  }
  const slab = paper(width + wall, H + wall, (c) => {
    c.translate(wall * 0.5, 0);
    c.font = font;
    c.textAlign = 'center';
    for (let y = wall; y > 0; y -= 3) {
      c.fillStyle = y === wall ? '#140812' : '#210914';
      rows.forEach((t, i) => c.fillText(t, width / 2 + y * 0.24, y + top + 7 + (height + gap) * i));
    }
    c.save();
    c.translate(wall * 0.24, wall);
    face(c, shell, 0.14);
    c.restore();
    c.strokeStyle = '#ee3a0e';
    c.lineWidth = 6;
    rows.forEach((t, i) => c.strokeText(t, width / 2, top + 8 + (height + gap) * i));
    c.strokeStyle = '#ffcd62';
    c.lineWidth = 3;
    rows.forEach((t, i) => c.strokeText(t, width / 2, top + 6 + (height + gap) * i));
    face(c, shell);
  });
  const light = paper(width, H, (c) => face(c, lava));
  return {
    slab,
    light,
    wall,
    dispose() {
      release(light);
      release(slab);
    },
  };
}
