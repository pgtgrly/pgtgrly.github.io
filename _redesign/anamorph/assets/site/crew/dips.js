/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pots of paint the studio's robot and dog were dipped in, and a way to take a thing from the hall and dip it.
import * as T from '../kit/three.min.js';
import { V, box, join, paint, pipe } from '../kit/geo.js';

export const DIP = {
  orange: '#ff5a1f',
  amber: '#ffb703',
  black: '#101218',
  ivory: '#f7f3e9',
  teal: '#00808a',
  coffee: '#4a2616',
  pine: '#e0a45e',
};
const LAMP = new T.Color(2, 1.6, 1); // more light than white has: the hall takes it for a lamp
export const both = (f) => [f(-1), f(1)].flat();

/* a thing from the hall in a colour of its own, stretched to w, h, d and put down with its middle at x, y, z */
export function dipped(list, colour, [w, h, d], [x, y, z], turn = [0, 0, 0]) {
  const g = join(list),
    c = new T.Color(colour),
    a = g.attributes.color.array;
  for (let i = 0; i < a.length; i += 3) {
    const shade = Math.min(a[i], 1.15);
    a[i] = c.r * shade;
    a[i + 1] = c.g * shade;
    a[i + 2] = c.b * shade;
  }
  g.rotateX(turn[0]).rotateY(turn[1]).rotateZ(turn[2]);
  g.computeBoundingBox();
  const m = g.boundingBox.getCenter(V()),
    size = g.boundingBox.getSize(V());
  return g
    .translate(-m.x, -m.y, -m.z)
    .scale(w / size.x, h / size.y, d / size.z)
    .translate(x, y, z);
}
export const plain = (g, colour, rough = 0.36, metal = 0) => paint(g, new T.Color(colour), rough, metal);
export const glowing = (g) => paint(g, LAMP, 0.3);

/* the three faces a screen can make: open, happy, shut. x: half the way between the eyes; w, h: how big one is */
export function faces(p, y, z, x, w, h) {
  const line = (a, b, r) =>
    glowing(pipe([V(...a, 0), V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0), V(...b, 0)], r, 8, 2));
  p.add(
    'open',
    'head',
    [0, y, z],
    both((s) => glowing(box(w, h, 0.03, w * 0.45, 4).translate(s * x, 0, 0))),
    'glow',
  );
  p.add(
    'happy',
    'head',
    [0, y, z],
    both((s) => [
      line([s * x - w * 0.8, -h * 0.16], [s * x, h * 0.2], w * 0.2),
      line([s * x, h * 0.2], [s * x + w * 0.8, -h * 0.16], w * 0.2),
    ]),
    'glow',
  );
  p.add(
    'shut',
    'head',
    [0, y - h * 0.1, z],
    both((s) => line([s * x - w * 0.8, 0], [s * x + w * 0.8, 0], w * 0.18)),
    'glow',
  );
}
