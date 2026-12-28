/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Three postcards drawn without lifting the pen. Each group of six
// numbers carries it from the current point through one cubic bend.
import { hypot, min, max } from './paintbox.js';

const flight = [
  [-217, 116],
  [-196, 149, -143, 138, -141, 98],
  [-138, 64, -174, 70, -156, 104],
  [-120, 156, -38, 171, 8, 85],
  [13, 80, 43, 44, 45, 41],
  [55, 48, 102, 64, 111, 64],
  [120, 55, 201, -52, 203, -61],
  [194, -58, 3, -29, -24, -21],
  [-21, -16, 7, 9, 25, 17],
  [25, 20, 26, 77, 24, 89],
  [30, 75, 40, 51, 45, 41],
  [90, 10, 172, -47, 203, -61],
  [170, -46, 48, 4, 25, 17],
  [41, 34, 78, 49, 111, 64],
  [95, 75, 85, 97, 81, 113],
  [64, 152, 119, 184, 163, 160],
  [191, 143, 161, 123, 147, 149],
  [138, 164, 168, 185, 213, 158],
];
const gull = [
  [-216, 90],
  [-146, 177, -172, 13, -136, 70],
  [-121, 92, -148, 116, -162, 110],
  [-188, 93, -147, 62, -113, 72],
  [-82, 76, -36, 66, -18, 38],
  [-51, 24, -129, -30, -175, -49],
  [-91, -75, -37, -4, 16, 6],
  [63, -49, 156, -56, 206, -49],
  [128, -36, 104, 17, 70, 31],
  [77, 29, 91, 25, 101, 36],
  [93, 36, 91, 39, 88, 42],
  [53, 61, 29, 82, -16, 64],
  [-32, 56, -49, 83, -76, 92],
  [-57, 69, -47, 55, -61, 49],
  [-43, 51, -21, 49, -18, 38],
  [29, 20, 3, 77, 32, 112],
  [63, 149, 158, 101, 168, 130],
  [174, 152, 119, 146, 144, 129],
  [165, 118, 189, 150, 215, 154],
];
const flower = [
  [-218, 127],
  [-177, 55, -161, 167, -125, 121],
  [-164, 83, -73, 31, -28, 154],
  [-76, 169, -93, 138, -125, 121],
  [-66, 156, -32, 142, -8, 169],
  [-2, 132, -12, 82, 0, 43],
  [-37, 121, -135, 76, -55, 29],
  [-143, 34, -109, -65, -20, -11],
  [-44, -81, 70, -80, 31, -11],
  [125, -58, 119, 39, 56, 26],
  [143, 70, 58, 126, 5, 45],
  [-17, 55, -47, 12, -9, 2],
  [16, -7, 37, 6, 28, 26],
  [21, 45, -13, 41, 1, 17],
  [28, 29, 4, 119, 1, 169],
  [22, 149, 48, 139, 74, 143],
  [113, 143, 133, 95, 169, 116],
  [114, 110, 100, 183, 74, 143],
  [141, 187, 145, 149, 218, 164],
];
const parts = 26;
function penStroke(points) {
  let [x, y] = points[0],
    total = 0;
  const outline = new Path2D(),
    trace = [{ x, y, mark: 0 }];
  outline.moveTo(x, y);
  for (let i = 1; i < points.length; i++) {
    const [x1, y1, x2, y2, x3, y3] = points[i],
      x0 = x,
      y0 = y;
    for (let j = 1; j <= parts; j++) {
      const t = j / parts,
        s = 1 - t;
      const X = s ** 3 * x0 + 3 * t * s * s * x1 + 3 * s * t * t * x2 + t ** 3 * x3;
      const Y = s ** 3 * y0 + 3 * t * s * s * y1 + 3 * s * t * t * y2 + t ** 3 * y3;
      total += hypot(X - x, Y - y);
      outline.lineTo(X, Y);
      trace.push({ x: X, y: Y, mark: total });
      x = X;
      y = Y;
    }
  }
  return { outline, total, trace, dash: [total, total + 1] };
}
const book = [flight, gull, flower].map(penStroke);

export function stroke(c, index, progress, ink) {
  const { outline, total, trace, dash } = book[index];
  const mark = min(1, max(0, progress)) * total;
  c.save();
  c.setLineDash(dash);
  c.lineDashOffset = total - mark;
  c.strokeStyle = ink;
  c.lineWidth = 4.1;
  c.stroke(outline);
  c.restore();
  let lo = 0,
    hi = trace.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (trace[mid].mark < mark) lo = mid;
    else hi = mid;
  }
  const a = trace[lo],
    b = trace[hi];
  const f = (mark - a.mark) / max(0.0001, b.mark - a.mark);
  return { x: a.x + f * (b.x - a.x), y: a.y + f * (b.y - a.y) };
}
export const pages = book.length;
