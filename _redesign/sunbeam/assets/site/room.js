/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The room behind the window: somebody at a desk, a lamp, a bowl of chips. It is drawn very small, and then you go in.
import { bend, between, blend, disc, down, glow, line, oval, slab, thin } from './draw.js';

export const HEAD = [-0.075, -0.075]; // where the head is, in widths of the window from its middle
export const HEAD_R = 0.098;

// `w` is how wide the window is
export function room(c, x, y, w, n, time) {
  const h = w * 0.78,
    at = (a, b) => [x + a * w, y + b * w],
    dim = (day, night) => blend(day, night, n);
  c.fillStyle = down(c, y - h / 2, y + h / 2, dim('#8fc9e0', '#4a2a8a'), dim('#b8e0e0', '#7a3a9a'));
  c.fillRect(x - w / 2, y - h / 2, w, h);
  // a shelf, with everything that was going to be read
  for (const [row, b] of [-0.27, -0.13].entries()) {
    slab(c, ...at(0.1, b), w * 0.38, w * 0.012, w * 0.004, dim('#b5613f', '#5a2466'));
    for (let i = 0; i < 9; i++) {
      const tall = between(i + row * 9, 0.055, 0.1) * w;
      slab(
        c,
        x + (0.115 + i * 0.039) * w,
        y + b * w - tall,
        w * 0.031,
        tall,
        w * 0.004,
        dim(
          ['#ff7a6b', '#ffd257', '#2fc4b2', '#8f6bff', '#fff0cf'][(i * 3 + row) % 5],
          ['#c94a7a', '#d99a4a', '#2f8fa0', '#6a4bd0', '#b9a3d6'][(i * 3 + row) % 5],
        ),
      );
    }
  }
  // a picture of a rocket
  slab(c, ...at(-0.43, -0.32), w * 0.15, w * 0.19, w * 0.01, '#fff0cf');
  slab(c, ...at(-0.415, -0.305), w * 0.12, w * 0.16, w * 0.006, '#2b176f');
  oval(c, x - 0.355 * w, y - 0.225 * w, w * 0.016, w * 0.04, '#ff5c66');
  disc(c, x - 0.355 * w, y - 0.235 * w, w * 0.008, '#fff0cf');
  // light from the lamp
  if (n > 0.1) {
    c.fillStyle = thin('#ffe08a', 0.26 * n);
    c.beginPath();
    c.moveTo(...at(0.245, -0.03));
    c.lineTo(...at(-0.16, 0.27));
    c.lineTo(...at(0.43, 0.27));
    c.lineTo(...at(0.325, -0.03));
    c.fill();
  }
  // the chair, and somebody
  slab(c, ...at(-0.31, -0.02), w * 0.055, w * 0.34, w * 0.025, '#2b3f7a');
  person(c, x, y, w, time);
  // the desk
  slab(c, ...at(-0.13, 0.225), w * 0.7, w * 0.032, w * 0.008, dim('#d9824f', '#a34a72'));
  slab(c, ...at(-0.13, 0.248), w * 0.7, w * 0.2, 0, dim('#b5613f', '#7a2f66'));
  // what is on it
  c.fillStyle = '#c6d2ee';
  c.beginPath();
  c.moveTo(...at(0.12, 0.225));
  c.lineTo(...at(0.165, 0.075));
  c.lineTo(...at(0.18, 0.075));
  c.lineTo(...at(0.142, 0.225));
  c.fill();
  slab(c, ...at(-0.02, 0.213), w * 0.16, w * 0.013, w * 0.005, '#c6d2ee');
  if (n > 0.1)
    glow(c, x + 0.13 * w, y + 0.14 * w, w * 0.05, '#bfeaff', { steps: 2, strength: 0.16 * n, far: 2.4 });
  // the lamp
  line(c, [at(0.4, 0.225), at(0.4, 0.05), at(0.3, -0.05)], w * 0.012, '#2b3f7a');
  slab(c, ...at(0.355, 0.212), w * 0.09, w * 0.015, w * 0.006, '#2b3f7a');
  c.fillStyle = '#ff7a5c';
  c.beginPath();
  c.moveTo(...at(0.262, -0.085));
  c.lineTo(...at(0.312, -0.085));
  c.lineTo(...at(0.338, -0.026));
  c.lineTo(...at(0.234, -0.026));
  c.fill();
  disc(c, x + 0.286 * w, y - 0.022 * w, w * 0.02, dim('#fff0cf', '#fffbe0'));
  chips(c, x + 0.24 * w, y + 0.205 * w, w * 0.07);
}

// chips: the end of one road, and the start of the next
function chips(c, x, y, r) {
  for (let i = 0; i < 15; i++) {
    const a = between(i, -2.7, -0.45),
      far = between(i * 3, 0.1, 0.95) * r;
    oval(
      c,
      x + Math.cos(a) * far,
      y - r * 0.12 + Math.sin(a) * far * 0.55,
      r * 0.33,
      r * 0.19,
      i % 2 ? '#ffd257' : '#ffbb45',
      between(i * 5, -0.9, 0.9),
    );
  }
  c.fillStyle = '#5f8bff';
  c.beginPath();
  c.moveTo(x - r, y - r * 0.12);
  c.quadraticCurveTo(x - r * 0.75, y + r * 0.52, x - r * 0.35, y + r * 0.3);
  c.lineTo(x + r * 0.35, y + r * 0.3);
  c.quadraticCurveTo(x + r * 0.75, y + r * 0.52, x + r, y - r * 0.12);
  c.fill();
}

function person(c, x, y, w, time) {
  const at = (a, b) => [x + a * w, y + b * w],
    type = Math.sin(time * 14) * 0.004;
  // a jumper in the studio's orange
  c.fillStyle = '#ff8a34';
  c.beginPath();
  c.moveTo(...at(-0.25, 0.3));
  c.bezierCurveTo(...at(-0.27, 0.08), ...at(-0.2, 0.03), ...at(-0.1, 0.035));
  c.bezierCurveTo(...at(0.0, 0.045), ...at(0.02, 0.12), ...at(0.015, 0.3));
  c.fill();
  bend(c, at(-0.09, 0.1), at(-0.05, 0.24), at(0.045, 0.2 + type), w * 0.055, '#e2552f');
  disc(c, x + 0.052 * w, y + (0.2 + type) * w, w * 0.021, '#e8b08a');
  slab(c, ...at(-0.112, -0.01), w * 0.06, w * 0.07, w * 0.02, '#d99a78');
  const [hx, hy] = at(...HEAD),
    r = HEAD_R * w;
  disc(c, hx, hy, r, '#e8b08a');
  slab(c, hx + r * 0.72, hy + r * 0.02, r * 0.42, r * 0.24, r * 0.12, '#e8b08a'); // a nose
  // hair
  c.fillStyle = '#3a1a4a';
  c.beginPath();
  c.arc(hx - r * 0.1, hy - r * 0.14, r * 1.1, Math.PI * 0.62, Math.PI * 1.86);
  c.quadraticCurveTo(hx + r * 0.2, hy - r * 0.42, hx + r * 0.02, hy + r * 0.02);
  c.quadraticCurveTo(hx - r * 0.3, hy + r * 0.1, hx - r * 0.42, hy + r * 0.92);
  c.fill();
  for (const [a, b, k] of [
    [-0.5, -1.05, 0.34],
    [0, -1.2, 0.36],
    [0.48, -1.02, 0.3],
  ])
    disc(c, hx + a * r, hy + b * r, k * r, '#3a1a4a');
  disc(c, hx - r * 0.1, hy + r * 0.16, r * 0.17, '#d99a78'); // an ear
  oval(c, hx + r * 0.52, hy + r * 0.02, r * 0.07, r * (time % 5 > 4.85 ? 0.02 : 0.12), '#2a0f3a');
  bend(
    c,
    [hx + r * 0.4, hy + r * 0.58],
    [hx + r * 0.6, hy + r * 0.68],
    [hx + r * 0.76, hy + r * 0.52],
    r * 0.07,
    '#a8604f',
  );
}
