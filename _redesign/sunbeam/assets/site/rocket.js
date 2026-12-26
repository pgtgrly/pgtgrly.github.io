/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What Fetch chases light in: a small red rocket without a lid.
import { disc, oval, slab, thin } from './draw.js';
import { bubble, face } from './fetch.js';

export function rocket(c, { x, y, size, way = 0, time = 0, push = 1, glad = true }) {
  c.save();
  c.translate(x, y);
  c.rotate(way);
  if (Math.abs(way) > Math.PI / 2) c.scale(1, -1);
  c.scale(size, size);
  // fire
  for (const [long, wide, colour] of [
    [0.52, 0.13, '#ff5f4a'],
    [0.38, 0.09, '#ffb52e'],
    [0.22, 0.05, '#fff6c9'],
  ])
    oval(
      c,
      -0.5 - long * 0.3 * push,
      0.06,
      long * (0.55 + 0.1 * Math.sin(time * 38 + wide * 90)) * push,
      wide,
      colour,
    );
  // fins, hull, nose
  c.fillStyle = '#b52c56';
  c.beginPath();
  c.moveTo(-0.3, 0.02);
  c.quadraticCurveTo(-0.55, -0.1, -0.62, -0.26);
  c.quadraticCurveTo(-0.4, -0.24, -0.16, -0.08);
  c.fill();
  c.fillStyle = '#ff5c66';
  c.beginPath();
  c.moveTo(-0.5, -0.08);
  c.lineTo(0.2, -0.13);
  c.quadraticCurveTo(0.56, -0.08, 0.66, 0.08);
  c.quadraticCurveTo(0.5, 0.25, 0.16, 0.27);
  c.lineTo(-0.44, 0.23);
  c.quadraticCurveTo(-0.54, 0.08, -0.5, -0.08);
  c.fill();
  c.fillStyle = '#d43a5b';
  c.beginPath();
  c.moveTo(-0.49, 0.12);
  c.quadraticCurveTo(0.2, 0.19, 0.655, 0.08);
  c.quadraticCurveTo(0.5, 0.25, 0.16, 0.27);
  c.lineTo(-0.44, 0.23);
  c.fill();
  c.fillStyle = '#fff0cf';
  c.beginPath();
  c.moveTo(0.36, -0.07);
  c.quadraticCurveTo(0.58, -0.02, 0.66, 0.08);
  c.quadraticCurveTo(0.58, 0.17, 0.38, 0.225);
  c.quadraticCurveTo(0.46, 0.08, 0.36, -0.07);
  c.fill();
  disc(c, 0.1, 0.08, 0.075, '#fff0cf');
  disc(c, 0.1, 0.08, 0.05, '#23135f');
  disc(c, 0.085, 0.063, 0.016, '#8fb0ee');
  c.fillStyle = '#8f2450';
  c.beginPath();
  c.moveTo(-0.34, 0.18);
  c.quadraticCurveTo(-0.56, 0.3, -0.6, 0.42);
  c.quadraticCurveTo(-0.34, 0.4, -0.12, 0.25);
  c.fill();
  slab(c, -0.31, -0.14, 0.36, 0.055, 0.027, '#8f2450');
  // the pilot
  c.save();
  c.translate(-0.13, -0.27);
  c.scale(0.98, 0.98);
  face(c, time, glad);
  bubble(c, 0.045, -0.035, 0.29);
  c.restore();
  c.restore();
}

export function puffs(c, list) {
  for (const p of list) if (p.k < 1) disc(c, p.x, p.y, p.r * (0.5 + p.k), thin('#ffd9c9', 0.34 * (1 - p.k)));
}
