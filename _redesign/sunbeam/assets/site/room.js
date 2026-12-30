/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The room behind the window: somebody at a desk, a lamp, a bowl of chips. It is drawn very small, and then you go in.
import { bend, between, blend, clamp, disc, glow, line, oval, slab, thin } from './draw.js';
import { bar, halo, linear, mist, orb, radial } from './finish.js';

export const HEAD = [-0.075, -0.075]; // where the head is, in widths of the window from its middle
export const HEAD_R = 0.098;

// `w` is how wide the window is
export function room(c, x, y, w, n, time) {
  const h = w * 0.78,
    at = (a, b) => [x + a * w, y + b * w],
    dim = (day, night) => blend(day, night, n);
  c.fillStyle = linear(
    c,
    x - w / 2,
    y - h / 2,
    x + w * 0.2,
    y + h / 2,
    [0, dim('#8fc9e0', '#34207c')],
    [0.6, dim('#b8e0e0', '#6a2f96')],
    [1, dim('#d8f0e0', '#a03f90')],
  );
  c.fillRect(x - w / 2, y - h / 2, w, h);
  // paper on the wall, and the lamp on it
  for (let i = 0; i < 11; i++)
    slab(c, x + (i / 10.5 - 0.5) * w, y - h / 2, w * 0.035, h, 0, thin('#ffffff', 0.05));
  if (n > 0.1) mist(c, x + 0.28 * w, y + 0.02 * w, w * 0.62, w * 0.5, '#ffb050', 0.75 * n);
  // a shelf, with everything that was going to be read
  for (const [row, b] of [-0.27, -0.13].entries()) {
    slab(c, ...at(0.1, b + 0.01), w * 0.38, w * 0.022, 0, thin('#2a0f50', 0.22));
    bar(c, ...at(0.1, b), w * 0.38, w * 0.013, w * 0.004, [
      dim('#c9744a', '#8a3a78'),
      dim('#8a3a3f', '#4a1c5c'),
      dim('#ffc89a', '#e08ab0'),
    ]);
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
          ['#e0587a', '#f0b050', '#2fa8a8', '#7a58e0', '#e8c8d8'][(i * 3 + row) % 5],
        ),
      );
      slab(
        c,
        x + (0.115 + i * 0.039) * w,
        y + b * w - tall,
        w * 0.007,
        tall,
        w * 0.003,
        thin('#ffffff', 0.3),
      );
      slab(
        c,
        x + (0.115 + i * 0.039) * w,
        y + b * w - tall * 0.8,
        w * 0.031,
        tall * 0.08,
        0,
        thin('#2a0f50', 0.25),
      );
    }
  }
  // a picture of a rocket
  slab(c, ...at(-0.422, -0.31), w * 0.15, w * 0.19, w * 0.01, thin('#1a0c50', 0.3));
  bar(c, ...at(-0.43, -0.32), w * 0.15, w * 0.19, w * 0.01, ['#ffe0b0', '#c98a7a', '#fff8e0'], true);
  slab(
    c,
    ...at(-0.415, -0.305),
    w * 0.12,
    w * 0.16,
    w * 0.006,
    linear(c, x - 0.41 * w, y - 0.3 * w, x - 0.3 * w, y - 0.14 * w, [0, '#241468'], [1, '#7a2f9a']),
  );
  for (let i = 0; i < 9; i++)
    disc(c, x - between(i, 0.31, 0.4) * w, y - between(i * 3, 0.16, 0.3) * w, w * 0.0018, '#dfe9ff');
  orb(c, x - 0.32 * w, y - 0.175 * w, w * 0.013, ['#ffc27a', '#c94a7a', '#fff0d0'], { shine: 0 });
  oval(c, x - 0.355 * w, y - 0.225 * w, w * 0.016, w * 0.04, '#ff5c66');
  disc(c, x - 0.355 * w, y - 0.235 * w, w * 0.008, '#fff0cf');
  // light from the lamp
  if (n > 0.1) {
    c.fillStyle = linear(
      c,
      0,
      y - 0.03 * w,
      0,
      y + 0.27 * w,
      [0, '#fff0b0', 0.62 * n],
      [1, '#ffd070', 0.12 * n],
    );
    c.beginPath();
    c.moveTo(...at(0.245, -0.03));
    c.lineTo(...at(-0.16, 0.27));
    c.lineTo(...at(0.43, 0.27));
    c.lineTo(...at(0.325, -0.03));
    c.fill();
  }
  // the chair, and somebody
  bar(c, ...at(-0.315, -0.03), w * 0.062, w * 0.36, w * 0.028, ['#3f58b0', '#1f2468', '#8aa8ff'], true);
  person(c, x, y, w, time);
  // the desk
  slab(
    c,
    ...at(-0.13, 0.248),
    w * 0.7,
    w * 0.2,
    0,
    linear(
      c,
      0,
      y + 0.25 * w,
      0,
      y + 0.4 * w,
      [0, dim('#8a3f3a', '#5a1f58')],
      [1, dim('#c9744a', '#8a3570')],
    ),
  );
  bar(c, ...at(-0.13, 0.225), w * 0.7, w * 0.032, w * 0.008, [
    dim('#e0915a', '#c25a78'),
    dim('#a8543f', '#7a2f66'),
    dim('#ffd8a8', '#ffc890'),
  ]);
  // what is on it
  c.fillStyle = linear(c, x + 0.12 * w, y, x + 0.18 * w, y, [0, '#f0f6ff'], [1, '#8f9ad8']);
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
  line(c, [at(0.4, 0.225), at(0.4, 0.05), at(0.3, -0.05)], w * 0.013, '#2a2f80');
  line(c, [at(0.397, 0.225), at(0.397, 0.051), at(0.3, -0.053)], w * 0.004, '#8aa0f0');
  slab(c, ...at(0.355, 0.212), w * 0.09, w * 0.015, w * 0.006, '#2b3f7a');
  c.fillStyle = linear(c, x + 0.24 * w, 0, x + 0.34 * w, 0, [0, '#ffc09a'], [0.4, '#ff7a5c'], [1, '#c93a5c']);
  c.beginPath();
  c.moveTo(...at(0.262, -0.085));
  c.lineTo(...at(0.312, -0.085));
  c.lineTo(...at(0.338, -0.026));
  c.lineTo(...at(0.234, -0.026));
  c.fill();
  if (n > 0.1) halo(c, x + 0.286 * w, y - 0.022 * w, w * 0.02, w * 0.11, '#ffe9a0', 0.8 * n, '#ff9a5c');
  disc(c, x + 0.286 * w, y - 0.022 * w, w * 0.02, dim('#fff0cf', '#fffbe0'));
  chips(c, x + 0.24 * w, y + 0.205 * w, w * 0.07);
  // curtains, and something hot to drink
  const mug = at(-0.085, 0.185);
  bar(c, ...mug, w * 0.036, w * 0.042, w * 0.006, ['#2fc4b2', '#147080', '#b0fff0'], true);
  for (let i = 0; i < 4; i++) {
    const k = (time * 0.3 + i / 4) % 1;
    disc(
      c,
      mug[0] + w * (0.018 + Math.sin(k * 5 + i) * 0.007),
      mug[1] - k * w * 0.06,
      w * (0.005 + k * 0.007),
      thin('#ffffff', 0.3 * clamp(4 * k) * (1 - k)),
    );
  }
  for (const d of [-1, 1]) {
    c.fillStyle = linear(
      c,
      x + d * w * 0.5,
      0,
      x + d * w * 0.4,
      0,
      [0, dim('#e0506a', '#a02f7a')],
      [0.5, dim('#ff8a8a', '#d0508a')],
      [0.8, dim('#d94a68', '#8a2a78')],
      [1, dim('#ff9a90', '#e8709a')],
    );
    c.beginPath();
    c.moveTo(x + d * w * 0.51, y - h * 0.51);
    c.lineTo(x + d * w * 0.36, y - h * 0.51);
    c.quadraticCurveTo(x + d * w * 0.4, y - h * 0.05, x + d * w * 0.475, y + h * 0.12);
    c.lineTo(x + d * w * 0.5, y + h * 0.5);
    c.lineTo(x + d * w * 0.51, y + h * 0.5);
    c.fill();
    slab(c, x + d * w * 0.485 - w * 0.024, y + h * 0.1, w * 0.048, h * 0.03, w * 0.008, '#ffd257');
  }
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
      i % 3 === 0 ? '#ffe58a' : i % 3 === 1 ? '#ffc94a' : '#f0a03c',
      between(i * 5, -0.9, 0.9),
    );
  }
  c.fillStyle = linear(c, x - r, y, x + r, y + r * 0.3, [0, '#a8c4ff'], [0.4, '#5f8bff'], [1, '#3a3ab8']);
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
  c.fillStyle = linear(
    c,
    x - 0.26 * w,
    y + 0.2 * w,
    x + 0.02 * w,
    y + 0.08 * w,
    [0, '#b83a5c'],
    [0.45, '#f4702f'],
    [1, '#ffb45c'],
  );
  c.beginPath();
  c.moveTo(...at(-0.25, 0.3));
  c.bezierCurveTo(...at(-0.27, 0.08), ...at(-0.2, 0.03), ...at(-0.1, 0.035));
  c.bezierCurveTo(...at(0.0, 0.045), ...at(0.02, 0.12), ...at(0.015, 0.3));
  c.fill();
  bend(
    c,
    at(-0.09, 0.1),
    at(-0.05, 0.24),
    at(0.045, 0.2 + type),
    w * 0.055,
    linear(c, x - 0.09 * w, y + 0.12 * w, x + 0.05 * w, y + 0.2 * w, [0, '#d9482f'], [1, '#ff9a48']),
  );
  disc(c, x + 0.052 * w, y + (0.2 + type) * w, w * 0.021, '#e8b08a');
  slab(c, ...at(-0.112, -0.01), w * 0.06, w * 0.07, w * 0.02, '#d99a78');
  const [hx, hy] = at(...HEAD),
    r = HEAD_R * w;
  disc(
    c,
    hx,
    hy,
    r,
    radial(c, hx + r * 0.6, hy + r * 0.1, 0, r * 1.8, [0, '#ffd8a8'], [0.45, '#eeb48c'], [1, '#b0607a']),
  );
  slab(c, hx + r * 0.72, hy + r * 0.02, r * 0.42, r * 0.24, r * 0.12, '#ffcfa0'); // a nose
  // hair
  c.fillStyle = linear(
    c,
    hx - r,
    hy + r,
    hx + r * 0.6,
    hy - r,
    [0, '#24104a'],
    [0.6, '#4a2070'],
    [1, '#8a4a9a'],
  );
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
    orb(c, hx + a * r, hy + b * r, k * r, ['#4a2070', '#2a1250', '#a060b0'], {
      way: -0.8,
      shine: 0,
      rim: 0.4,
    });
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
