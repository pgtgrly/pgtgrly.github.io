/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A calf-coloured narwhal rides the humpback's wake. The white
// spiral of its tusk resolves into a line of moonlight at a distance.
import { paper, oval, line, brush, wash, random, TAU, sin, cos, max } from './paintbox.js';
import { humpback, breach } from './breach.js';

const deep = '#051a35',
  foam = '#e9fbff';
function tusk(c) {
  c.save();
  c.translate(106, -69);
  c.rotate(-0.867);
  brush(c, 'M-7 -8L225 0L-7 9Z', wash(c, 0, -8, 0, 9, '#a4bfd7', foam, '#f1e9d2', '#847987'), deep, 1.37);
  for (let i = 0; i < 24; i++) {
    const x = 11.1 * i - 0.14 * i * i,
      h = (225 - x) * 0.034;
    c.beginPath();
    c.moveTo(x, -h);
    c.lineTo(x + h, h * 0.92);
    c.strokeStyle = '#857889bd';
    c.lineWidth = max(0.62, h * 0.43);
    c.stroke();
  }
  c.restore();
}
function narwhal(c) {
  const pigment = wash(c, -57, -82, 28, 72, '#244460', '#5286a1', '#cbe3ec', '#bed9e6', '#658eb3', '#204975');
  const outline = new Path2D(
    'M-200 135C-192 -21 -45 -135 78 -116Q120 -107 121 -76Q138 -36 91 -16C-38 19 -70 81 -89 149Z',
  );
  brush(c, outline, pigment, deep, 2.3);
  const r = random(302);
  c.save();
  c.clip(outline);
  for (let i = 0; i < 2400; i++) {
    const x = -192 + 340 * r(),
      y = -136 + 261 * r();
    if (y > 61 * r() - x * 0.53 - 37) continue;
    const size = 0.82 + 3.42 * r() ** 3;
    oval(c, x, y, size * 1.9, size, r() < 0.77 ? '#0f3456bd' : '#e1efef9e', -0.62);
  }
  c.restore();
  tusk(c);
  line(c, 'M115 -73Q106 -55 69 -47', deep, 3);
  line(c, 'M119 -67Q111 -56 82 -45', foam, 2.3);
  oval(c, 38, -57, 13, 11, '#5e8596', -0.48);
  oval(c, 39, -58, 10, 9, deep);
  oval(c, 42, -62, 3, 3, '#f8ffff');
  brush(
    c,
    'M-39 5Q-13 10 52 48Q65 61 38 67Q-34 68 -57 16',
    wash(c, -34, 7, -61, 47, '#30577a', '#4681a0', '#9ccad4'),
    deep,
    2,
  );
}

function whitecaps(c) {
  const r = random(8512);
  c.translate(240, 89);
  for (let i = 0; i < 330; i++) {
    const x = (r() + r() - 1) * 238;
    const y = (r() + r() - 1) * 26;
    const w = 1 + 21 * r() ** 3;
    const h = 1 + 3 * r() ** 3;
    oval(c, x, y, w, h, r() > 0.42 ? '#b6edf1ad' : '#9ec8d0a3', 0.011);
  }
  for (let i = 0; i < 220; i++) {
    const x = (r() + r() - 1) * 202;
    const y = -4 - r() ** 2 * 66 * (1 - abs(x / 218));
    const w = 1 + 4 * r();
    oval(c, x, y, w, w * r(), r() > 0.52 ? '#b0dee4a3' : '#defbffce', r());
  }
}
const abs = Math.abs;
export function pod(d) {
  return {
    ...humpback(d),
    calf: paper(
      518,
      410,
      (c) => {
        c.translate(221, 253);
        narwhal(c);
      },
      d,
    ),
    wake: paper(480, 137, whitecaps, d),
  };
}

const r = random(49);
const drops = Array.from({ length: 74 }, () => ({
  x: r() > 0.5 ? -1 : 1,
  vx: r() * 246,
  vy: r() * 192 + 68,
  r: 1.2 + r() * 2.4,
  phase: r(),
}));
function spume(c, b, x, y, k, age, gust) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  for (let i = 0; i < 4; i++) {
    const a = (i * 0.25 + 0.33 * age) % 1;
    oval(
      c,
      0,
      a * 46,
      196 + a * 107,
      14 + 28 * a,
      null,
      0.001,
      'rgba(106,188,214,' + 0.72 * (1 - a) + ')',
      3 * (1 - a) + 0.4,
    );
  }
  c.drawImage(b.wake, -240, -89 + 3 * sin(age * 3), 480, 137);
  const height = 0.36 + gust;
  c.fillStyle = foam;
  c.beginPath();
  for (const b of drops) {
    const q = (0.78 * age + b.phase) % 1;
    const x = b.x * (96 + b.vx * q * 0.62 * height),
      y = -b.vy * 4 * q * (1 - q) * height;
    const size = b.r * (1 - q * 0.64);
    c.moveTo(x + size, y);
    c.arc(x, y, size, 0, TAU);
  }
  c.fill();
  c.restore();
}
function surface(c, level, x, size, draw) {
  c.save();
  c.translate(x, level);
  c.scale(size, size);
  brush(c, 'M-153 1H127Q19 71 -10 168H-141Z', wash(c, 0, 0, 0, 168, '#3356757f', '#17324e21', '#09244100'));
  c.restore();
  c.save();
  c.beginPath();
  c.rect(-630, -722, 1260, level + 722);
  c.clip();
  draw();
  c.restore();
}
export function sing(c, b, t, leap) {
  const pulse = leap + 0.12 * sin(0.79 * t) ** 2;
  surface(c, 0, -161, 1, () => breach(c, b, t, pulse));
  spume(c, b, -151, 0, 0.98, t, leap);
  const y = 92 - 82 * leap - 15 * cos(t * 2.7);
  surface(c, 118, 103, 0.57, () => {
    c.save();
    c.translate(183, y);
    c.rotate(-0.15 * leap + 0.096 * sin(t * 2.8));
    c.drawImage(b.calf, -221, -253, 518, 410);
    c.restore();
  });
  spume(c, b, 112, 117, 0.57, t + 0.87, 0.56 * leap);
}
