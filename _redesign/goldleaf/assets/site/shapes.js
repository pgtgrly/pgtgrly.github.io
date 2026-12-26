/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Outlines more than one creature uses.
export const ALL = 'M-50,-50H700V700H-50Z'; // the whole drawing
export const box = (x, y, w, h, r) =>
  `M${x + r},${y} h${w - 2 * r} q${r},0 ${r},${r} v${h - 2 * r} q0,${r} ${-r},${r} h${2 * r - w} q${-r},0 ${-r},${-r} v${2 * r - h} q0,${-r} ${r},${-r} Z`;
// a straight limb of one thickness
export const tube = (x0, y0, x1, y1, r) => {
  const l = Math.hypot(x1 - x0, y1 - y0),
    X = ((x1 - x0) / l) * r,
    Y = ((y1 - y0) / l) * r;
  return `M${x0 - Y},${y0 + X} Q${x0 - X - Y},${y0 + X - Y} ${x0 - X},${y0 - Y} Q${x0 - X + Y},${y0 - X - Y} ${x0 + Y},${y0 - X} L${x1 + Y},${y1 - X} L${x1 - Y},${y1 + X} Z`;
};
// eyes shut with pleasure: two small arches
export const eyes = (s, xs, y, r, pig = 'lemon') =>
  xs.forEach((x) =>
    s.line(`M${x - r},${y + r * 0.35} Q${x},${y - r} ${x + r},${y + r * 0.35}`, pig, r * 0.42),
  );
