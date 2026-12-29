/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

// Brass fittings, enamel and tiny running lights on the last workshop shelf.
export const brass = '#e5a94a',
  cream = '#fff1c9',
  ink = '#17263c';
export const gold = { metal: 0.74, rough: 0.29, glow: 0.09 };
export const lamp = { glow: 1.8, rough: 0.31, snow: 0 };
export const tau = 2 * Math.PI;
export const fine = { fine: 8, rough: 0.36 };
export const wire = { sides: 5, steps: 5 };
export function foot(m, c, r = 0.69) {
  m.cyl([r * 0.87, r], 0.13, 0, -0.53, 0, c, { rough: 0.34 }).cyl(r + 0.01, 0.024, 0, -0.475, 0, brass, gold);
}
export function ray(m, r, x, y, z, d, colour, shine = 0) {
  m.cyl(r, d, x, y - d * 0.5, z, colour, { rx: Math.PI / 2, sides: 20, rough: 0.34, glow: shine });
}
export function scatter(kind, ink, n = 100, size = 0.015, extra = {}) {
  return { kind, ink, n, size, fall: 0.23, ...extra };
}
