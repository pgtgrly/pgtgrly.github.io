/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Bottle-green frame cast in one piece. A narrow brass rule runs between the machines.
import { paper, random, wash, oval, bloom, min, max } from './paintbox.js';
import { seat, screw, rod, gold, ticks, scratch } from './iron.js';

function surface() {
  const r = random(189);
  return paper(264, 264, (c) => {
    const p = c.createImageData(264, 264),
      a = p.data;
    for (let i = 0; i < a.length; i += 4) {
      const f = r() > 0.62 ? 244 : 9;
      a[i] = f;
      a[i + 1] = f;
      a[i + 2] = f - 7;
      a[i + 3] = r() * 23;
    }
    c.putImageData(p, 0, 0);
  });
}
// Both the platen and the casting change shape when a phone turns.
// Re-cut those surfaces in place instead of making new, full-sized canvases.
export function casting() {
  const tile = document.createElement('canvas');
  const c = tile.getContext('2d', { willReadFrequently: true });
  function cut(w, h, paint, d) {
    const width = Math.ceil(w * d),
      height = Math.ceil(h * d);
    if (tile.width !== width) tile.width = width;
    if (tile.height !== height) tile.height = height;
    c.clearRect(0, 0, width, height);
    c.save();
    c.scale(d, d);
    c.lineJoin = c.lineCap = 'round';
    paint(c);
    c.restore();
  }
  return { tile, cut };
}
export function room() {
  const grain = surface();
  const board = casting();
  let cast, width, height, density;
  function fit({ W: w, H: h, c, sharp }) {
    if (width === w && height === h && sharp === density) return;
    width = w;
    height = h;
    density = sharp;
    board.cut(
      w,
      h,
      (c) => {
        c.fillStyle = wash(c, 0, 0, w, h, '#102a22', '#17372d', '#0a211b', '#173426', '#10231e');
        c.fillRect(0, 0, w, h);
        c.fillStyle = bloom(c, w * 0.37, h * 0.21, w * 0.57, '#64896743', '#4c886c13', '#11221f00');
        c.fillRect(0, 0, w, h);
        const r = random(944);
        for (let i = 0; i < 58; i++) {
          const x = r() * w,
            y = r() * h,
            d = r() * min(w, h) * 0.42;
          oval(c, x, y, d, d, bloom(c, x, y, d, r() > 0.53 ? '#53745516' : '#00151448', '#10251b00'));
        }
        scratch(c, 0, 0, w, h, min(7600, 0.004 * w * h), 2127);
        c.fillStyle = wash(c, 0, 0, 0, h * 0.19, '#050f0d92', '#0e231e00');
        c.fillRect(0, 0, w, h * 0.23);
        const edge = min(w * 0.017, 21);
        for (let side = 0; side < 2; side++) {
          c.save();
          if (side) {
            c.translate(w, 0);
            c.scale(-1, 1);
          }
          seat(c, -edge, -8, edge * 2.2, h + 18, 3, '#275247', '#0b211d', 3);
          rod(c, edge * 1.73, 0, max(1, 0.15 * edge), h, gold, true);
          c.fillStyle = '#dba75666';
          c.fillRect(edge * 2.19, 0, 1, h);
          ticks(c, edge * 1.66, 0, Math.ceil(h / 5), 5, '#e2bc8050', true);
          for (let i = 0; i < 6; i++)
            screw(c, 0.53 * edge, ((i + 0.5) * h) / 6, min(5.3, edge * 0.49), r() * 3);
          c.restore();
        }
      },
      min(1.27, sharp, Math.sqrt(1230000 / (w * h))),
    );
    cast ??= c.createPattern(grain, 'repeat');
  }
  function base(s) {
    s.c.drawImage(board.tile, 0, 0, s.W, s.H);
  }
  function finish(s) {
    s.c.fillStyle = cast;
    s.c.fillRect(0, 0, s.W, s.H);
  }
  return { fit, base, finish };
}
