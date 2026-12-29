/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cabinet's centrepiece is cut in pearl with a joint down the centre.
import { draw as mark } from './marks.js';
import { sin, wash } from './paintbox.js';
import { dark, gold, low } from './chitin.js';

// One reusable sheet of mother of pearl. The edge stays in shadow under a travelling streak of light.
let pearl, current;
const N = 192,
  DETAIL = low ? 1.5 : 2;
function plate(app) {
  if (!pearl) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = N * DETAIL;
    pearl = tile.getContext('2d', { willReadFrequently: true });
    pearl.setTransform(DETAIL, 0, 0, DETAIL, tile.width / 2, tile.height / 2);
    pearl.lineCap = 'round';
  }
  const c = pearl;
  c.clearRect(-N / 2, -N / 2, N, N);
  for (const [size, x, y, paint] of [
    [160, 0, 5, dark],
    [159, 0, -2, dark],
    [159, -3, 1, dark],
    [159, 3, 1, dark],
    [156, 0, 2, gold(c, 21, -62, 55, 74)],
    [154, 0, 0, '#402528'],
    [153, 0, -2, '#fffcc2'],
    [
      150,
      0,
      0,
      wash(c, -57, -55, 61, 38, '#ffd293', '#fffdd3', '#fcd868', '#dfffd2', '#fffbe2', '#ecc174', '#ffe7a8'),
    ],
  ]) {
    c.fillStyle = paint;
    mark(c, app, x, y, size);
  }
  c.globalCompositeOperation = 'source-atop';
  for (let j = 0; j < 18; j++) {
    const a = j * 7 - 60;
    c.strokeStyle = j % 2 ? '#fffde67c' : '#65401e30';
    c.lineWidth = 0.5;
    c.beginPath();
    c.moveTo(-82, a - 35);
    c.quadraticCurveTo(-23, a + 24, 82, a + 39);
    c.stroke();
  }
  c.fillStyle = wash(c, -86, -11, 76, 7, '#3a17254a', '#92745502', '#fffccc46', '#62281642');
  c.fillRect(-N / 2, -N / 2, N, N);
  c.globalCompositeOperation = 'source-over';
  current = app;
}
export function inlay(c, app, y, t, swell, open) {
  if (app !== current) plate(app);
  const wave = sin(2.3 * t);
  const k = 1 + 0.017 * wave + 0.069 * swell;
  c.save();
  c.translate(0, y + (app.motion === 'pour' ? wave * open * 3.1 : 0));
  c.rotate(app.motion === 'orbit' ? 0.088 * open * sin(t * 1.75) : 0);
  c.scale(k, k);
  c.drawImage(pearl.canvas, -N / 2, -N / 2, N, N);
  if (open < 0.27) {
    // The join disappears as the forewings uncover the jewel.
    c.save();
    c.globalAlpha *= 1 - open / 0.27;
    c.beginPath();
    c.rect(-1.78, -N / 2, 3.56, N);
    c.clip();
    c.fillStyle = wash(c, -1.78, 0, 1.78, 0, '#402417', '#240e20', '#f0d787');
    mark(c, app, 0, 0, 150);
    c.restore();
  }
  const x = 80 * sin(t * 1.5);
  c.fillStyle = wash(c, x - 32, 0, x + 32, 32, '#ffefa200', '#fffee4b2', '#bafffd00');
  mark(c, app, 0, 0, 150);
  c.restore();
}
