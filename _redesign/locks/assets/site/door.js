/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Sunken panels of blue steel. In every other lozenge a small rivet
// catches the furnace light. The colour at the shoulders is deliberately cool.
import { paper, wash, bloom, line, brush, oval, random, min } from './paintbox.js';
import { blue, black, rubbed, release } from './gild.js';
const tile = 90;
function lozenge(c) {
  line(c, 'M0-88 L88 0 0 88-88 0Z', '#02071566', 4);
  line(c, 'M0-86 L86 0 0 86-86 0Z', '#6aa0992c', 2);
  brush(
    c,
    'M0-46Q-21-18-6-9Q-35-31-35-12Q-35-3-24-7Q-23-16-9-4H-17V1H-10Q-9 14-23 8Q-18 22-6 12L0 34L6 12Q18 22 23 8Q9 14 10 1H17V-4H9Q23-16 24-7Q35-3 35-12Q35-31 6-9Q21-18 0-46Z',
    '#092935',
    '#35637565',
    2,
  );
  oval(c, 0, -1, 4, 4, '#508e90');
  oval(c, 0, 0, 2.4, 2.4, black);
}
function forge(s) {
  const { W, H } = s;
  const k = min(W, H);
  const d = s.low ? 0.8 : 1.08;
  const pattern = paper(
    tile * 2,
    tile * 2,
    (c) => {
      c.fillStyle = '#123846';
      c.fillRect(0, 0, 180, 180);
      const r = random(904);
      for (let i = 0; i < 630; i++) {
        c.fillStyle = i % 2 ? '#040d1c10' : '#78cdd411';
        c.fillRect(r() * 180, r() * 180, r() * 5, r() * 24);
      }
      c.save();
      c.translate(tile, tile);
      lozenge(c);
      c.restore();
      for (let i = 0; i < 4; i++) {
        c.save();
        c.translate((i % 2) * 180, i < 2 ? 0 : 180);
        lozenge(c);
        c.restore();
      }
      rubbed(c, 0, 0, 180, 180, 0.4);
    },
    d,
  );
  const texture = paper(
    W,
    H,
    (c) => {
      c.save();
      const v = (0.46 + min(k, 920) * 0.0006) / d;
      c.scale(v, v);
      c.fillStyle = c.createPattern(pattern, 'repeat');
      c.fillRect(0, 0, W / v + 2, H / v + 2);
      c.restore();
      c.fillStyle = wash(c, 0, 0, W * 0.1, H, '#050f1cd1', '#17414d12', '#182a3209', '#0315239f');
      c.fillRect(0, 0, W, H);
      c.fillStyle = bloom(c, W * 0.44, H * 0.4, (W + H) * 0.41, '#42878355', '#18465900', '#020b18da');
      c.fillRect(0, 0, W, H);
      for (const x of [0, W]) {
        c.save();
        c.translate(x, 0);
        if (x) c.scale(-1, 1);
        const w = min(k * 0.032, 26);
        c.fillStyle = wash(
          c,
          0,
          0,
          w * 1.6,
          0,
          blue,
          '#063446',
          '#031828',
          '#476e72',
          '#103542',
          '#010613',
          '#05112300',
        );
        c.fillRect(0, 0, w * 1.6, H);
        for (let y = 24; y < H; y += w * 6) {
          oval(c, w * 0.61, y, w * 0.19, w * 0.19, '#687e7b');
          oval(c, w * 0.66, y + 1, w * 0.18, w * 0.18, black);
        }
        c.restore();
      }
    },
    min(1, 970 / Math.sqrt(W * H)),
  );
  release(pattern);
  return texture;
}
let wall;
export function door(s) {
  // A collapsing address bar may resize the opening as the visitor reads.
  // Only a substantial change in aspect warrants another sheet of steel.
  const { c, W, H } = s;
  if (wall && Math.abs((wall.width * H) / (wall.height * W) - 1) > 0.32) wall = release(wall);
  wall ??= forge(s);
  c.drawImage(wall, 0, 0, W, H);
}
