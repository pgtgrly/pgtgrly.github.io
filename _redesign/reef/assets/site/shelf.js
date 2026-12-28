/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Broken limestone shelves give way to blue water. In the cracks are
// small fans, reflected shafts and the last branches the sun reaches.
import { spray, place, brush, line, oval, wash, bloom, sin, random } from './paintbox.js';
import { tile } from './tide.js';
import { seaFan, colony, plates } from './staghorn.js';
const limestone = '#062a47';
function escarpment(c) {
  const r = random(2637);
  const ridge = new Path2D();
  ridge.moveTo(-590, -107);
  for (let x = -590; x <= 492; x += 23)
    ridge.lineTo(x, 38 * sin(x * 0.0121) - 36 - 32 * r() + 0.6 * Math.max(0, x - 245));
  ridge.quadraticCurveTo(528, 143, 488, 179);
  ridge.bezierCurveTo(505, 217, 484, 259, 446, 266);
  ridge.bezierCurveTo(476, 285, 418, 359, 395, 350);
  ridge.quadraticCurveTo(392, 401, 347, 440);
  ridge.bezierCurveTo(364, 449, 321, 532, 188, 572);
  ridge.lineTo(-633, 572);
  ridge.closePath();
  brush(c, ridge, wash(c, -55, -78, 102, 445, '#127974', '#0a4762', limestone, '#072344'));
  c.save();
  c.clip(ridge);
  for (let i = 0; i < 42; i++) {
    const x = r() * 1169 - 600,
      h = 196 + 330 * r();
    oval(
      c,
      x,
      h - 42,
      32 + 127 * r(),
      h * 1.07,
      bloom(c, x - 22, -7, 238, '#0e747c', '#075172', '#093758', '#0c2e4f33'),
      (r() - 0.52) * 0.21,
    );
  }
  spray(c, r, 840, -626, -41, 1110, 461, '#8ee6d32f', 2.1);
  spray(c, r, 870, -630, -63, 1100, 470, '#090e264d', 2.5);
  for (let i = 0; i < 48; i++) {
    const x = 960 * r() - 537,
      y = r() * 227;
    const n = 14 + r() * 25;
    for (let j = 0; j < 3; j++)
      line(c, `M${x - j * 5} ${y}q${-r() * 36} ${n * 0.81} -7 ${n * 1.4}`, '#21758c66', 1.5 + j * 0.71);
  }
  c.restore();
  c.globalCompositeOperation = 'destination-in';
  c.fillStyle = wash(c, 0, 100, 0, 548, '#fff', '#ffffffbd', '#ffffff00');
  c.fillRect(-619, -139, 1280, 718);
  c.fillStyle = wash(c, -614, 0, -228, 0, '#ffffff00', '#fff');
  c.fillRect(-619, -139, 1280, 718);
  c.globalCompositeOperation = 'source-over';
  place(c, -328, 16, -0.42, 0.69, () => seaFan(674, 'grape')(c));
  place(c, -278, 33, 0.19, 0.88, () => colony(682, 'aqua', 4)(c));
  place(c, 267, 65, 0.31, 0.75, () => plates(71, 'butter')(c));
}
export const shelf = tile(-615, -138, 1136, 693, escarpment, 0.85);
export function bank(c, y, side = 1) {
  place(c, 0, y, 0, 1, () => {
    c.scale(side, 1);
    shelf(c);
  });
}
