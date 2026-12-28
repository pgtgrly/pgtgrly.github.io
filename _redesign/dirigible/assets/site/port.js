/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An industrial harbour, a pair of crossed mooring towers and a curved-roof airship hangar.
import { brush, line, wash, random, place, min, max, clip, sin, cos, paper } from './paintbox.js';
import {
  box,
  navy,
  smoke,
  red,
  gilt,
  ivory,
  brass,
  stud,
  rod,
  metal,
  porthole,
  wheel,
  pennant,
  flare,
  plate,
} from './foundry.js';

function factories(density) {
  const W = 1560,
    H = 342;
  return paper(
    W,
    H,
    (c) => {
      const r = random(464);
      for (let i = 0; i < 2; i++) {
        const path = new Path2D();
        path.moveTo(0, H);
        for (let x = 0; x < W + 62; x += 36)
          path.lineTo(x, 113 + 27 * i + r() * 41 + 48 * sin(x * 0.004 + 1.4 * i) + 17 * cos(x * 0.024));
        path.lineTo(W, H);
        path.closePath();
        brush(c, path, i ? '#ac8472' : '#c18f71', '#fdcc86', 3);
      }
      for (let i = 0; i < 2; i++) {
        const base = i ? '#495a60' : '#866962';
        for (let x = -35; x < W;) {
          const w = 14 + r() * 78;
          const y = 175 + i * 67 - 54 * r() + 26 * cos(x * 0.021);
          if (r() > 0.87) {
            const h = 48 + 42 * r();
            box(c, x + 5, y - h, 9, h + 5, base);
            box(c, x + 3, y - h - 3, 13, 6, '#4b4e5d');
            for (let j = 0; j < 4; j++) box(c, x + 5, y - h * 0.15 * (j + 2), 8, 3, '#d99b69');
          }
          box(c, x, y, w, H - y, base);
          box(c, x + w * 0.79, y, w * 0.21, H - y, i ? '#243b4a' : '#625d5d');
          if (r() < 0.4) {
            brush(c, 'M' + x + ' ' + y + 'l' + w * 0.4 + ' -17l' + w * 0.6 + ' 17Z', '#d28659', base, 2.4);
          } else {
            box(c, x - 1, y, w + 3, 4, '#364459');
            box(c, x, y + 4, w - 1, 2, '#ffbd7a');
          }
          for (let a = x + 6; a < x + w * 0.8 - 6; a += 8) {
            for (let b = y + 12; b < H - 7; b += 16) box(c, a, b, 4, 7, r() > 0.45 ? '#f0b47b' : '#223449');
          }
          x += w;
        }
      }
      const hazy = wash(c, 0, 0, 0, H, '#fffac900', '#ffb76659', '#42295022');
      box(c, 0, 0, W, H, hazy);
    },
    density,
  );
}
function hangar(c) {
  brush(
    c,
    'M-159 110V-5Q-63 -153 63 -77L198 -18V109Z',
    wash(c, -80, -109, -31, 83, '#ef9860', '#b24f32', '#67413a', '#382e33'),
    navy,
    3,
  );
  for (let i = 0; i < 15; i++) {
    const x = 52 + i * 10;
    const y = -82 + i * 4.6;
    rod(c, x, y, x - 18, 9, 3);
  }
  brush(c, 'M-159 110V-5Q-53 -158 61 0V120Z', wash(c, 0, -70, 0, 84, '#f8bc78', brass, '#95482a'), navy, 3);
  brush(c, 'M-133 98V9Q-53 -117 38 9V114Z', wash(c, 0, -60, 0, 60, smoke, navy, '#182031'), navy, 3);
  for (let i = 0; i < 7; i++) {
    const x = -113 + i * 21;
    const y = 13 - 56 * sin((i + 1) * 0.396);
    rod(c, x, y, x, 18, 3, true);
  }
  rod(c, -133, 8, 38, 8, 7, true);
  rod(c, -132, 20, 38, 20, 6);
  for (let i = 0; i < 3; i++) box(c, 64, 16 + i * 19, 128, 10, '#1a3140', navy);
  for (let i = 0; i < 12; i++) rod(c, 67 + 11 * i, 4, 67 + 11 * i, 90, 2, true);
  porthole(c, -53, -56, 14, true);
  line(c, 'M-159 -6Q-53 -160 61 0', ivory, 2.6);
  for (const x of [-155, 51]) {
    rod(c, x, 0, x, 86, 9);
    for (let i = 0; i < 5; i++) stud(c, x, 3 + i * 17, 2.3);
  }
}
function tower(c) {
  c.translate(0, -252);
  const iron = (x, y, X, Y, w = 5) => rod(c, x, y, X, Y, w, true);
  // Four feet, safety rails and the zigzag truss.
  for (let i = 0; i < 6; i++) {
    const y = 87 + i * 86;
    const x = 17 + i * 8;
    iron(-x, y, x + 8, y + 86, 8);
    iron(x, y, -x - 8, y + 86, 7);
    iron(-x - 6, y, x + 6, y, 8);
    stud(c, 0, y + 39, 5);
  }
  for (const d of [-1, 1]) {
    iron(16 * d, 56, d * 68, 610, 13);
    rod(c, 24 * d, 56, d * 76, 610, 5);
    iron(d * 17, 90, d * 63, 62, 8);
    for (let j = 0; j < 6; j++) stud(c, d * (18 + j * 8), 87 + j * 86, 5);
  }
  for (let i = 0; i < 12; i++) {
    const x = 12 + i * 2,
      y = 101 + i * 22;
    iron(x, y, x + 9, y, 3);
  }
  box(c, -76, 49, 152, 12, metal(c, 49, 13), navy);
  box(c, -56, 12, 112, 33, smoke, navy, 2, 2);
  for (let x = -52; x <= 49; x += 16) {
    box(c, x, 15, 12, 27, wash(c, 0, 15, 0, 42, '#ffefb6', '#ffbb58', '#ad4028'), navy, 2);
    line(c, 'M' + x + ' 34l10 -14', ivory, 1.2);
  }
  box(c, -70, 40, 140, 11, red, navy);
  brush(c, 'M-65 10L-49 -9L-11 -18V-34H10V-20L49 -10L66 10Z', metal(c, -18, 28, true), navy, 3);
  rod(c, -65, 10, 65, 10, 6);
  rod(c, 0, -29, 0, -89, 6);
  box(c, -13, -60, 25, 25, red, navy, 4);
  porthole(c, 0, -48, 10, true);
  // Hoist, gussets, brass drums.
  iron(-12, 107, -153, 14, 9);
  iron(-20, 146, -153, 14, 10);
  line(c, 'M-155 11L-30 14', navy, 3);
  line(c, 'M-158 12V232L-95 178', navy, 2.3);
  wheel(c, -153, 14, 15);
  brush(c, 'M-163 232Q-145 214 -151 238Q-159 255 -169 242', navy, gilt, 2);
}
export function port() {
  // Keep one copy of the dock. At a low device density the skyline
  // only fills half the press, even with its two offscreen edges.
  let town, shed, mast, size;
  function cut(width, sharp) {
    const next = width * sharp < 930 && sharp <= 1.25 ? 0.69 : 1;
    if (size === next) return;
    size = next;
    town = factories(size);
    shed = plate(424, 239, hangar, size);
    mast = plate(402, 734, tower, size);
  }
  cut(innerWidth, devicePixelRatio || 1);
  const lamp = (c, x, y, k, t) => {
    place(c, x, y, 0, k, () => {
      mast(c);
      pennant(c, 0, -339, 0.1 * sin(t * 4), 0.86);
      flare(c, 0, -300, 21 + 5 * cos(t * 4.4));
      wheel(c, -41, -173, 21, t * 0.31);
    });
  };
  return (s) => {
    const { c, W, H, u, t, scroll } = s;
    const down = scroll / max(100, H);
    const k = max(0.65, min(1.4, W / 1320));
    const baseline = H * (1.012 + 0.42 * down);
    if (u > 1.55 || baseline > H + 665 * k) return;
    cut(W, s.sharp);
    c.save();
    c.globalAlpha = clip(1.46 - u);
    const width = max(W, 1210 * k);
    c.drawImage(town, (W - width) * 0.5, baseline - width * 0.249, width, width * 0.249);
    for (const d of [-1, 1]) {
      const x = W * (0.5 + 0.409 * d);
      place(c, x, baseline - 66 * k, 0, k, () => {
        c.scale(-d, 1);
        shed(c);
      });
    }
    const right = W * 0.946;
    const left = W * 0.036;
    const y = H * (0.973 + 0.64 * down);
    const k1 = k * (s.narrow ? 0.76 : 1);
    const k2 = k1 * 0.81;
    // Two high tension cables carry the eye from point to point.
    for (let i = 0; i < 2; i++) {
      const rope = new Path2D();
      rope.moveTo(-5, y - 230 * k2);
      rope.lineTo(left, y - 233 * k2);
      rope.quadraticCurveTo(W * 0.54, y + (110 + i * 60) * k, right, y - 235 * k1);
      rope.lineTo(W + 8, y - 246 * k1);
      line(c, rope, navy, k * 2.9);
      line(c, rope, '#ffb058a3', k * 0.93);
    }
    lamp(c, right, y, k1, t);
    c.translate(left, y);
    c.scale(-1, 1);
    lamp(c, 0, 0, k2, t * 0.8 + 2);
    c.restore();
  };
}
