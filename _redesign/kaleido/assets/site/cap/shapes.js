/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the drawings of things are made with: heights for an edge, a few outlines, and the colours that come back.
export const round = (r) => (d) => (d >= r ? r : Math.sqrt(Math.max(0, r * r - (r - d) ** 2))),
  bevel =
    (b, k = 1) =>
    (d) =>
      Math.min(d, b) * k,
  disc =
    (r, cx = 0, cy = 0) =>
    (x) => {
      x.beginPath();
      x.arc(cx, cy, r, 0, 7);
      x.fill();
    };
export const GOLD = [1, 0.7, 0.28],
  IVORY = [0.955, 0.925, 0.84],
  NAVY = [0.03, 0.07, 0.24],
  ORANGE = [1, 0.235, 0.035],
  INK = [0.012, 0.013, 0.018];
// a wire: a line with round ends through some points
export const wire =
  (thick, ...points) =>
  (x) => {
    x.lineWidth = thick;
    x.lineCap = x.lineJoin = 'round';
    x.beginPath();
    for (const p of points) x.lineTo(...p);
    x.stroke();
  };
export const slab =
  (...box) =>
  (x) => {
    x.beginPath();
    x.roundRect(...box);
    x.fill();
  };
export const oval =
  (cx, cy, a, b, r = 0) =>
  (x) => {
    x.beginPath();
    x.ellipse(cx, cy, a, b, r, 0, 7);
    x.fill();
  };
// several shapes as one
export const all =
  (...draws) =>
  (x) =>
    draws.forEach((draw) => draw(x));
