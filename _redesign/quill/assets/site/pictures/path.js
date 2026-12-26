/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The one strip that runs down the whole page: it swings along between the pictures in wide bends, and keeps clear of the words.
import { soft, GAP } from './sheet.js';
import { even } from '../letters/field.js';
import { clamp } from '../kit/shape.js';

/* one long bend after another, the way a slow river goes: along the line from a to b, `swing` wide to each side */
function river([ax, ay], [bx, by], bends, swing, turn = 1.95) {
  const n = bends * 26;
  const p = [[0, 0]];
  for (let i = 0; i < n; i++) {
    const a =
      turn *
      Math.sin(((i + 0.5) / n) * bends * Math.PI) *
      Math.sin((clamp(Math.min(i, n - i) / 16) * Math.PI) / 2);
    const [x, y] = p.at(-1);
    p.push([x + Math.cos(a), y + Math.sin(a)]);
  }
  const long = p.at(-1)[0];
  const high = Math.max(...p.map((q) => Math.abs(q[1])));
  const [dx, dy] = [bx - ax, by - ay];
  const l = Math.hypot(dx, dy);
  return p.map(([x, y]) => {
    const [t, s] = [x / long, (y / high) * swing];
    return [ax + dx * t - (dy / l) * s, ay + dy * t + (dx / l) * s];
  });
}
/* way: [[x, y]…] or ['river', bends, swing] between two of them. Gives back evenly spaced points, and how far along each of the given places is */
export function trail(way) {
  const p = [];
  for (let i = 0; i < way.length; i++) {
    const w = way[i];
    if (w[0] !== 'river') p.push(w);
    else
      p.push(
        ...river(way[i - 1], way[i + 1], w[1], w[2], w[3]).filter(
          (_, k, all) => k > 1 && k < all.length - 2 && k % 5 === 0,
        ),
      );
  }
  return even(soft(p, false, 8), GAP, false);
}
/* the first place after `from` where the way is lower than y, as a length along it */
export function reach(points, y, from = 0) {
  let i = Math.round(from / GAP);
  while (i < points.length - 1 && points[i][1] > y) i++;
  return i * GAP;
}
