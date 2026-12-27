/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands at Botch's feet for each of the studio's apps: the letters it spells, or else its picture, cut to a grid of bricks.
import { list, spelling } from '../words.js';
import { draw } from '../marks.js';

const picture = (app, cols = 18, rows = 13) => {
  const s = 8,
    c = Object.assign(document.createElement('canvas'), { width: cols * s, height: rows * s }),
    x = c.getContext('2d', { willReadFrequently: true });
  // a brick is higher than it is long, so the picture is drawn a little flatter than it is
  x.scale(1, 1 / 1.2);
  const high = rows * s * 1.2;
  draw(x, app, (cols * s) / 2, high / 2, Math.min(cols * s, high) * 0.92);
  const px = x.getImageData(0, 0, c.width, c.height).data,
    on = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      let n = 0;
      for (let b = 0; b < s; b++)
        for (let a = 0; a < s; a++) n += px[((j * s + b) * c.width + i * s + a) * 4 + 3] > 127;
      on.push(n > s * s * 0.46 ? 1 : 0);
    }
  c.width = c.height = 1;
  return { cols, rows, on, motion: app.motion };
};
export const shown = list.map((app) => {
  const { before, after } = spelling(app);
  return before
    ? { word: [before, after], fizz: app.guest === 'fizz' }
    : { picture: picture(app), fizz: app.guest === 'fizz' };
});
