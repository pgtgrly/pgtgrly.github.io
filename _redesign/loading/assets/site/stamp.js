/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The apps are built from rows of stamped enamel. Keep the spaces in the mark open.
import { draw } from './marks.js';
import { smooth } from './tube.js';

const ROWS = 48;
const racks = new Map();
function slats(app) {
  if (racks.has(app)) return racks.get(app);
  const c = document.createElement('canvas');
  c.width = c.height = ROWS;
  const g = c.getContext('2d');
  draw(g, app, ROWS / 2, ROWS / 2, ROWS);
  const pix = g.getImageData(0, 0, ROWS, ROWS).data;
  const bars = [];
  for (let j = 0; j < ROWS; j++) {
    let a = -1;
    for (let i = 0; i <= ROWS; i++) {
      if (i < ROWS && pix[4 * (j * ROWS + i) + 3] > 117) {
        if (a < 0) a = i;
      } else if (a >= 0) {
        bars.push([(a + i) / 2 / ROWS - 0.5, 0.5 - (j + 1) / ROWS, (i - a) / ROWS]);
        a = -1;
      }
    }
  }
  c.width = c.height = 0;
  for (const bar of bars) {
    const [x, h] = bar;
    let delay = 0.34 * (h + 0.5);
    if (app?.motion === 'pour') delay = 0.38 * (0.5 - h);
    else if (app?.motion === 'attract') delay = 0.7 * (0.5 - Math.abs(x));
    else if (app?.motion === 'orbit') delay = 0.16 * (1 + Math.atan2(h, x) / Math.PI);
    let ink;
    if (app?.motion === 'attract' && h > 0.17) ink = '#ff5132';
    if (app?.motion === 'pour') ink = h > -0.18 ? '#65e3ff' : '#ffb836';
    if (app?.motion === 'orbit') {
      if (Math.hypot(x, h) < 0.2) ink = '#ffaf37';
      else if (x > 0.13 && h > 0.13) ink = '#ff6228';
    }
    bar.push(delay, ink);
  }
  if (racks.size >= 5) racks.delete(racks.keys().next().value);
  racks.set(app, bars);
  return bars;
}
export function stamp(y, app, mid, size, col, age) {
  for (const [x, h, w, delay, ink] of slats(app)) {
    const phase = age - delay;
    const k = smooth(0, 0.4, phase);
    if (k < 0.001) continue;
    const a = (1 - k) * 1.52;
    const dx = app?.motion === 'attract' ? 0.24 * Math.sign(x) * (1 - k) : 0;
    const dy = app?.motion === 'pour' ? 0.2 * (1 - k) : 0;
    y.box(
      (x + dx) * size,
      mid + (h + dy) * size,
      0.08 * size * Math.sin(a),
      w * size,
      (size * 1.05) / ROWS,
      0.11 * size,
      ink ?? col,
      { gl: 0.55, em: 0.21 + 0.44 * (1 - k), ry: a },
    );
  }
}
