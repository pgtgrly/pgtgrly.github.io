/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A printed core keeps the fine serifs legible. Petals catch at its rim, then come loose in the current.
import {
  paper,
  proof,
  releasePaper,
  random,
  place,
  TAU,
  cos,
  sin,
  min,
  max,
  shadow,
  wash,
  clip,
} from './paintbox.js';
import words from './words.js';
import { titleScale } from './stock.js';
import { petals } from './flowers.js';

const W = 1200,
  H = 654,
  FONT = '"Kaisei Decol",serif';
function print(pieces) {
  const names = words.name.trim().split(/\s+/);
  const rows = names.length === 1 ? names : [names[0], names.slice(1).join(' ')];
  const seeds = [];
  const ink = proof(W, H, (c) => {
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.lineJoin = 'round';
    c.font = '700 200px ' + FONT;
    const width = max(...rows.map((row) => c.measureText(row).width), 1);
    c.font = '700 ' + min(308, ((W - 108) * 200) / width) + 'px ' + FONT;
    const heights = rows.map((row) => {
      const m = c.measureText(row);
      return [m.actualBoundingBoxAscent, m.actualBoundingBoxDescent];
    });
    const gap = 54;
    let y = (H - heights.reduce((s, [a, d]) => s + a + d, 0) - gap * (rows.length - 1)) / 2;
    for (const [i, row] of rows.entries()) {
      const [a, d] = heights[i];
      y += a;
      c.strokeStyle = '#ffe0ae';
      c.lineWidth = 6;
      c.strokeText(row, W / 2, y);
      c.fillStyle = wash(c, 0, y - a, 0, y + d, '#fffcdf', '#ffd0ad', '#ffb19e');
      c.fillText(row, W / 2, y);
      y += d + gap;
    }
  });
  const data = ink.getContext('2d').getImageData(0, 0, W, H).data;
  const inside = (x, y) => data[4 * (y * W + x) + 3] > 120;
  const r = random(813);
  const word = paper(
    W,
    H,
    (c) => {
      shadow(c, 6 * titleScale, -2 * titleScale, 7 * titleScale, '#04252cdc');
      c.drawImage(ink, 0, 0);
      c.shadowColor = 'transparent';
      // A ragged line of buds picks up the contour without filling the counters.
      for (let y = 22; y < H - 22; y += 7) {
        for (let x = 22; x < W - 22; x += 7) {
          if (!inside(x, y)) continue;
          const edge = !inside(x + 6, y) || !inside(x - 6, y) || !inside(x, y - 6) || !inside(x, y + 6);
          if (!edge && r() < 0.19) continue;
          const k = (0.31 + r() * 0.29) * (edge ? 1 : 0.78);
          const image = pieces[Math.floor(r() * pieces.length)];
          const px = x + r() * 8 - 4,
            py = y + r() * 8 - 4,
            turn = r() * TAU;
          c.globalAlpha = edge ? 0.94 : 0.65;
          place(c, px, py, turn, k, () => c.drawImage(image, -14, -16, 28, 32));
          if (edge && r() < 0.32) seeds.push([px, py, turn, k, image, r()]);
        }
      }
    },
    titleScale,
  );
  releasePaper(ink);
  const halo = paper(
    W + 130,
    H + 130,
    (c) => {
      shadow(c, 30 * titleScale, 0, 12 * titleScale, '#001a26e5');
      c.drawImage(word, 65, 65, W, H);
    },
    titleScale,
  );
  return { word: halo, seeds };
}

export function blossom() {
  const pieces = petals(),
    { word, seeds } = print(pieces);
  const r = random(911);
  const loose = Array.from({ length: 95 }, (_, i) => ({
    x: r(),
    y: r(),
    size: r(),
    a: r() * TAU,
    ink: pieces[i % pieces.length],
  }));
  function drift(s) {
    const { W, H, t, c } = s;
    const scale = min(W / 690, H / 530);
    c.save();
    for (const p of loose) {
      const x = ((p.x + t * 0.004 * (0.3 + p.size)) % 1) * W + 13 * cos(t * 0.46 + p.a);
      const y = ((p.y + t * 0.007 + s.u * 0.08) % 1) * H + 18 * sin(t * 0.39 + p.a);
      c.globalAlpha = 0.31 + p.size * 0.67;
      place(c, x, y, p.a + sin(p.a + t * 0.4), (0.13 + p.size * 0.38) * scale, () =>
        c.drawImage(p.ink, -14, -16, 28, 32),
      );
    }
    c.restore();
  }
  function title(s) {
    if (s.u >= 1) return;
    const { c, t, narrow } = s;
    const frame = s.frame(0);
    const k = min((s.W * (narrow ? 0.96 : 0.66)) / W, (frame.h * 0.82) / H);
    const y = frame.y + 2.5 * sin(t * 0.68) - s.scroll * 0.79;
    c.save();
    c.globalAlpha = clip(1 - 1.22 * s.u);
    place(c, s.W * 0.5, y, -0.018 + 0.002 * cos(t * 0.7), k, () => {
      c.drawImage(word, -W / 2 - 65, -H / 2 - 65, W + 130, H + 130);
      for (const [x, y, a, scale, p, delay] of seeds) {
        const q = (t / 11 + delay) % 1;
        c.globalAlpha = clip(1 - 1.22 * s.u) * (1 - q * q);
        const d = 7 + q * q * 102;
        place(
          c,
          x - W / 2 + d * cos(a + 0.3 * t),
          y - H / 2 + d * sin(a + 0.48 * t),
          a + q * TAU,
          scale * 0.99,
          () => c.drawImage(p, -14, -16, 28, 32),
        );
      }
    });
    c.restore();
  }
  return { drift, title };
}
