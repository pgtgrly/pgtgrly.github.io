/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A train of spur gears all cut to one module. The decorated webs are
// pierced clear through, so a smaller wheel can be seen through a large one.
import { PI, TAU, min, max, sin, cos, paper, line, brush } from './paintbox.js';
import {
  dark,
  black,
  gleam,
  amber,
  tarnish,
  brass,
  steel,
  disc,
  ring,
  rim,
  screw,
  ticks,
  stone,
  rubbed,
} from './gild.js';
export const modulePitch = 5.8;
const angle = PI / 9;
const base = Math.cos(angle);
const lift = Math.tan(angle) - angle;
function involute(n, radius) {
  const a = Math.acos(min(1, (base * modulePitch * n) / radius));
  return (PI * 0.5) / n + lift - (Math.tan(a) - a);
}
function carve(n) {
  const p = new Path2D();
  const pitch = n * modulePitch;
  const tip = pitch + modulePitch * 1.82;
  const root = pitch - modulePitch * 2.15;
  const start = max(root, pitch * base);
  const begin = involute(n, start);
  const step = TAU / n;
  for (let i = 0; i < n; i++) {
    const a = i * step;
    p.arc(0, 0, root, a - 0.5 * step, a - begin);
    for (let j = 0; j <= 5; j++) {
      const r = start + ((tip - start) * j) / 5;
      const b = a - involute(n, r);
      p.lineTo(cos(b) * r, sin(b) * r);
    }
    p.arc(0, 0, tip, a - involute(n, tip), a + involute(n, tip));
    for (let j = 5; j >= 0; j--) {
      const r = start + ((tip - start) * j) / 5;
      const b = a + involute(n, r);
      p.lineTo(cos(b) * r, sin(b) * r);
    }
    p.arc(0, 0, root, a + begin, a + 0.5 * step);
  }
  p.closePath();
  // Counterwound openings between the spokes.
  const count = n < 20 ? 5 : 6;
  const outer = pitch - 31,
    inner = outer * 0.39;
  for (let j = 0; j < count; j++) {
    const angle = (TAU * j) / count;
    const end = angle + TAU / count;
    p.moveTo(cos(end - 0.145) * outer, sin(end - 0.145) * outer);
    p.arc(0, 0, outer, end - 0.145, angle + 0.145, true);
    p.arc(0, 0, inner, angle + 0.306, end - 0.306);
    p.closePath();
  }
  return p;
}
export function cog(teeth, d, iron = false) {
  const r = teeth * modulePitch;
  const h = r + 23;
  const tile = paper(
    2 * h,
    2 * h,
    (c) => {
      c.translate(h, h);
      const p = carve(teeth);
      const g = (iron ? steel : brass)(c, -r, -r, r, r);
      c.translate(0, 4);
      brush(c, p, black, black, 5.8);
      c.translate(0, -4);
      brush(c, p, g, dark, 3.2);
      c.save();
      c.clip(p);
      rubbed(c, -h, -h, 2 * h, 2 * h, 0.65);
      c.restore();
      line(c, p, gleam, 1);
      ring(c, r - 16, 3, tarnish);
      ring(c, r - 27, 2, amber);
      ticks(c, teeth, r - 25, 6, 3, dark);
      for (let i = 0; i < (teeth < 20 ? 5 : 6); i++) {
        c.rotate(TAU / (teeth < 20 ? 5 : 6));
        disc(c, 3.3, dark, gleam, 1, r * 0.55, 0);
        disc(c, 2.8, dark, gleam, 1, r * 0.46, 0);
      }
      disc(c, r * 0.28, black, g, 5);
      disc(c, r * 0.23, g, dark, 2);
      screw(c, 0, 0, r * 0.145, 0.7, iron);
    },
    d,
  );
  return (c, x, y, rotation) => {
    c.save();
    c.translate(x, y);
    c.rotate(rotation);
    c.drawImage(tile, -h, -h, 2 * h, 2 * h);
    c.restore();
  };
}
// The spindle is seen edge-on. Pins hold the leaves instead of welding them.
export function knuckle(c, x, y, h, width = 37) {
  const w = width / 2;
  c.save();
  c.translate(x, y);
  const g = brass(c, -w, 0, w, 0);
  const plate = new Path2D();
  plate.roundRect(-w, -h / 2, width, h, [7]);
  rim(c, plate, g, g, 4);
  const collar = new Path2D();
  collar.roundRect(-w - 6, -9, width + 12, 18, [3]);
  for (const a of [-1, 1]) {
    c.save();
    c.translate(0, (h * 0.5 - 12) * a);
    brush(c, collar, g, dark, 3);
    line(c, `M${-w} 4H${w}`, dark, 1.4);
    c.restore();
  }
  stone(c, 0, 0, w * 0.58, 'blue');
  c.restore();
}
