/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pale limewood, a wall stamped with little leaves, and the red edge
// of the long shelf shared by all the dolls.
import { min, sin, cos, PI, TAU, oval, paper, wash, bloom, line, brush, random } from './paintbox.js';
import { chalk, apricot, gold, brass, scarlet, cherry, deep, grass, meadow, grain } from './petals.js';
import { blossom } from './stems.js';
function repeat(q) {
  q.fillStyle = '#ffd6a4';
  q.fillRect(-2, -2, 194, 228);
  q.translate(95, 112);
  q.rotate(PI * 0.045);
  const red = '#cc5d3531',
    teal = '#17645431';
  for (const flip of [-1, 1]) {
    q.save();
    q.scale(flip, 1);
    brush(q, 'M0 72C67 1 62-71 5-70Q40-63 37-27Q14-41 8-58Q14-23 35-9Q10 3 8 32Q21 12 34 12Z', teal);
    brush(q, 'M7 72Q46 4 63-23Q101 31 55 54Q78 23 60 8Q27 23 7 72Z', red);
    line(q, 'M12 68Q61 18 66 66Q74 88 42 86', red, 3);
    q.restore();
  }
  oval(q, 0, -87, 6, 12, red);
  oval(q, 0, 67, 5, 12, teal);
}
let tile, back, stamp;
function wallpaper(s) {
  tile ??= paper(190, 224, repeat, 0.74);
  const { W, H } = s;
  if (!back || Math.abs(stamp / (W / H) - 1) > 0.27) {
    if (back) back.width = back.height = 1;
    stamp = W / H;
    back = paper(
      W,
      H,
      (c) => {
        const w = min(W, H);
        c.save();
        c.scale(0.47 + w * 0.001, 0.47 + w * 0.001);
        c.fillStyle = c.createPattern(tile, 'repeat');
        c.fillRect(0, 0, W * 2.25, H * 2.25);
        c.restore();
        c.fillStyle = bloom(
          c,
          W * 0.48,
          H * 0.37,
          (W + H) * 0.53,
          '#fff6ccaa',
          '#fff3b844',
          '#e9846822',
          '#bd532864',
        );
        c.fillRect(0, 0, W, H);
        const r = random(87393);
        for (let i = 0; i < 1250; i++) {
          c.fillStyle = i % 2 ? '#d679411c' : '#fff3ce48';
          c.fillRect(W * r(), H * r(), 0.8 + r() * 1.2, 2.3);
        }
        c.fillStyle = wash(c, 0, H * 0.18, 0, H, '#91263918', '#ffd97800', '#ad283923');
        c.fillRect(0, 0, W, H);
      },
      min(1, 864 / Math.sqrt(W * H)),
    );
  }
  return back;
}
export function room(s) {
  s.c.drawImage(wallpaper(s), 0, 0, s.W, s.H);
}
export function cloth(c, w, y) {
  c.save();
  c.translate(0, y);
  const r = w * 0.5;
  const board = new Path2D();
  board.roundRect(-r, -18, w, 99, 35);
  brush(c, board, wash(c, 0, -18, 0, 90, '#733736', '#b84435', '#6b1e29', '#931827', '#d94827'), deep, 5);
  line(c, `M${9 - r} 54H${r - 9}`, gold, 5);
  for (let i = 0; i < 20; i++) {
    const x = ((i + 0.5) / 20) * w - r;
    oval(c, x, 66, 4, 4, i % 2 ? chalk : apricot);
  }
  const table = new Path2D();
  table.ellipse(0, 12, r, 51, 0, 0, TAU);
  brush(c, table, wash(c, 0, -40, 0, 63, '#d3783a', '#ffdc89', '#efac57', '#ffc875'), deep, 4);
  c.clip(table);
  grain(c, -r, -38, w, 102, 0.73);
  for (let i = 0; i < 24; i++) {
    const x = r * cos((TAU * i) / 24),
      h = 49 * sin((TAU * i) / 24);
    oval(c, x * 0.94, h * 0.83 + 9, 26, 6, chalk, -x * 0.00014);
  }
  oval(c, 0, 8, r * 0.93, 39, '#fff1be');
  line(c, table, brass, 8);
  c.restore();
}
let blurred;
export function shade(c, x, y, w, h, k = 1) {
  blurred ??= paper(204, 204, (q) => {
    oval(q, 102, 102, 101, 101, bloom(q, 102, 102, 101, '#420228ce', '#500e2885', '#67082a44', '#76082f00'));
  });
  c.save();
  c.globalAlpha *= k;
  c.drawImage(blurred, x - w, y - h, w * 2, h * 2);
  c.restore();
}
export function rails(c, w) {
  c.save();
  c.fillStyle = cherry;
  c.fillRect(-w, -40, w * 2, 89);
  c.fillStyle = scarlet;
  c.fillRect(-w, -32, w * 2, 55);
  c.fillStyle = gold;
  c.fillRect(-w, -38, w * 2, 7);
  c.fillRect(-w, 27, w * 2, 4);
  const n = Math.ceil(w / 93);
  for (let i = -n; i <= n; i++) {
    c.save();
    c.translate(i * 93, -4);
    for (const sign of [-1, 1]) {
      c.save();
      c.scale(sign, 1);
      brush(c, 'M0 0Q23-28 48-11Q28 6 0 0Z', grass);
      brush(c, 'M0 0Q28 19 45 7Q32-6 0 0Z', meadow);
      c.restore();
    }
    blossom(c, 0, 0, 0.34, 0, 0);
    c.restore();
  }
  c.restore();
}
