/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Thin bands of twilight on the horizon, with the smallest stars
// baked into the sky. The nearer pinpoints scintillate independently.
import { paper, brush, wash, bloom, oval, TAU, random, sin, cos, min, max, mix, ease } from './paintbox.js';

const width = 1350,
  height = 745;
function stars(c) {
  const r = random(84641);
  const fog = wash(c, 0, 0, 0, height, '#030a21', '#06153a', '#0e2251', '#193662', '#416989', '#b18488');
  c.fillStyle = fog;
  c.fillRect(0, 0, width, height);

  c.save();
  c.globalCompositeOperation = 'lighter';
  const dust = ['#1b2860', '#812b70'].map((colour) =>
    paper(96, 96, (g) => {
      g.fillStyle = bloom(g, 48, 48, 48, colour, colour + '00');
      g.fillRect(0, 0, 96, 96);
    }),
  );
  for (let j = 0; j < 610; j++) {
    const x = width * r(),
      z = r() + r() - 1;
    const a = 0.98 + sin(x * 0.0047) * 0.14;
    const y = 63 + (195 * x) / width + z * 153;
    const R = 13 + 52 * r() ** 2;
    const dye = r() > 0.52 ? dust[0] : dust[1];
    const q = 0.034 * (1 - 0.87 * Math.abs(z));
    c.globalAlpha = q;
    c.drawImage(dye, x - R, y - R, R * 2, R * 2);
    c.globalAlpha = 0.43 * a;
    oval(c, x, y, r() * 0.97, r() * 0.79, '#7fa5ed');
  }
  const hues = ['#adbff7', '#defaff', '#7ca1e2', '#ffc1ac', '#9ebceb'];
  for (let j = 0; j < 3950; j++) {
    const x = r() * width,
      y = r() * height;
    const R = 0.37 + 1.32 * r() ** 5;
    c.globalAlpha = 0.13 + r() ** 3 * 0.61;
    c.fillStyle = hues[(r() * hues.length) | 0];
    c.fillRect(x, y, R, R);
  }
  c.restore();
}

function moon(c) {
  const r = random(3741);
  c.translate(172, 172);
  const R = 53;
  oval(c, 0, 0, 172, 172, bloom(c, 0, 0, 172, '#cbdcffac', '#7183c23c', '#7887f316', '#90d5ff00'));
  oval(c, 0, 0, 83, 83, bloom(c, 0, 0, 83, '#e4effffc', '#c9fff8b8', '#ffffff00'));
  oval(c, 0, 0, R, R, bloom(c, -20, -25, 85, '#fffeee', '#effff4', '#b8cfdc'), 0, '#fffff6', 2);
  c.save();
  c.beginPath();
  c.arc(0, 0, R, 0, TAU);
  c.clip();
  for (let j = 0; j < 39; j++) {
    const a = r() * TAU,
      q = r() * 51;
    const h = 3 + 12 * r() ** 2;
    oval(c, q * cos(a), q * sin(a), h * 0.85, h, r() > 0.32 ? '#697bb22c' : '#7787c213', a);
  }
  for (let j = 0; j < 145; j++) {
    const a = r() * TAU,
      q = 51 * r();
    oval(c, q * cos(a), q * sin(a), r() * 2, r() * 2, '#feffff8e', a);
  }
  c.restore();
}

function beam(c) {
  c.translate(26, 26);
  oval(c, 0, 0, 24, 24, bloom(c, 0, 0, 24, '#c4fafa', '#acb6ff8a', '#78c4fa00'));
  brush(c, 'M0 -21L1.5 -2L18 0L1.5 2L0 21L-1.4 2L-18 0L-1.4 -2Z', '#fffdec');
  oval(c, 0, 0, 3, 3, '#ffffff');
}
const seed = random(75423);
const points = Array.from({ length: 44 }, () => ({
  x: seed(),
  y: 0.79 * seed(),
  amp: seed(),
  r: 3 + 9 * seed() ** 4,
  w: 2 * seed() + 0.61,
}));
export function vault() {
  return { back: paper(width, height, stars, 0.81), full: paper(344, 344, moon), star: paper(52, 52, beam) };
}
export function sky(c, b, W, H, u, t) {
  const w = max(W, Math.round((width * H) / height));
  const slip = (w - W) * (0.51 + 0.27 * sin(u * 0.73));
  c.drawImage(b.back, -slip, 0, w, H + 2);
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const p of points) {
    const r = p.r;
    const x = p.x * w - slip;
    if (x + r < 0 || x - r > W) continue;
    const y = p.y * H;
    c.globalAlpha = 0.46 + p.amp * 0.43 * sin(t * p.w + 45 * p.y);
    c.drawImage(b.star, x - r, y - r, r * 2, r * 2);
  }
  c.restore();
}
export function moonrise(c, b, W, H, u, narrow) {
  // Leave a clear lane of sky by the lantern and the fox's ears.
  // Cross to the left at the first inlet, clear of the phone menu.
  const cross = narrow ? ease(u) : 0;
  const r = max(35, min(H * 0.174, W * 0.092));
  const x = W * mix(0.804 - 0.092 * u, 0.31 - 0.047 * u, cross);
  const y = H * mix(0.31 - 0.053 * sin(u * 1.74), 0.22 - 0.056 * ease(1 - Math.abs(u - 3)), cross);
  c.drawImage(b.full, x - r, y - r, 2 * r, 2 * r);
}
