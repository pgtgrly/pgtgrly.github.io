/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The face of a brass rain gauge. Enamel is laid down once on each app change.
// The wet rim, the glass and the moving index are lit in the court.
import { draw } from './marks.js';
const ink = {
  attract: ['#be3923', '#5c100d', '#ffdf89'],
  orbit: ['#544691', '#180f43', '#ffbf72'],
  pour: ['#027e92', '#013449', '#adffff'],
};
const TAU = Math.PI * 2;
export function enamel(app, full, canvas = document.createElement('canvas')) {
  const n = 320;
  if (canvas.width !== n) canvas.width = canvas.height = n;
  const c = canvas.getContext('2d', { alpha: false });
  const [bright, deep, edge] = ink[app.motion] || ink.pour;
  c.setTransform(1, 0, 0, 1, n / 2, n / 2);
  const disc = (r, colour) => {
    c.fillStyle = colour;
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.fill();
  };
  const ring = (r, colour, w) => {
    c.strokeStyle = colour;
    c.lineWidth = w;
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.stroke();
  };
  const glaze = c.createRadialGradient(-39, -61, 8, 0, 0, 138);
  glaze.addColorStop(0, full ? edge : bright);
  glaze.addColorStop(0.48, bright);
  glaze.addColorStop(1, deep);
  c.fillStyle = '#633101';
  c.fillRect(-n / 2, -n / 2, n, n);
  disc(148, glaze);
  for (let j = 0; j < 84; j++) {
    c.save();
    c.rotate((j * TAU) / 84);
    c.fillStyle = j % 7 === 0 ? '#fff2c0' : edge;
    c.fillRect(-1.5, 122, 3, j % 7 === 0 ? 15 : 8);
    c.fillStyle = '#160c1650';
    c.fillRect(-1, 66, 2, 49);
    c.restore();
  }
  ring(136, '#3b1808', 4);
  ring(119, '#f8ce76', 3);
  ring(112, deep, 4);
  for (const [offset, colour] of [
    [7, deep],
    [3, '#bb6b26'],
    [0, '#fff4d2'],
  ]) {
    c.fillStyle = colour;
    draw(c, app, 0, offset, 192);
  }
  if (full) {
    // Water gathers under the glass. The meniscus shares the light
    // across the lettering, with a few bubbles caught on the way up.
    c.save();
    c.beginPath();
    c.arc(0, 0, 111, 0, TAU);
    c.clip();
    const sea = () => {
      c.beginPath();
      c.moveTo(-128, -32);
      c.bezierCurveTo(-70, -55, 24, -12, 128, -40);
    };
    sea();
    c.lineTo(128, 128);
    c.lineTo(-128, 128);
    c.closePath();
    const water = c.createLinearGradient(0, -50, 0, 110);
    water.addColorStop(0, '#22dbffc9');
    water.addColorStop(0.5, '#0d8ed475');
    water.addColorStop(1, '#002b56e7');
    c.fillStyle = water;
    c.fill();
    sea();
    c.strokeStyle = '#cffefa';
    c.lineWidth = 6;
    c.stroke();
    for (const [x, y, r] of [
      [-80, 12, 8],
      [42, 67, 11],
      [-39, 86, 5],
      [60, 44, 5],
      [-83, 27, 3],
    ]) {
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.strokeStyle = '#e1ffffbe';
      c.lineWidth = 2.5;
      c.stroke();
      c.beginPath();
      c.arc(x - 2, y - 2, r * 0.38, 0, TAU);
      c.fillStyle = 'white';
      c.fill();
    }
    c.restore();
  }
  return canvas;
}
