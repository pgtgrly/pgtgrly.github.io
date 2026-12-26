/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The colours in the box: a colourist's washes, all of them clear enough for the lines to show through.
export const dye = {
  madder: '#cf4a3f',
  rose: '#e39a86',
  gamboge: '#ecb93c',
  orange: '#e67d2c',
  verdigris: '#58ab93',
  sea: '#7fc4b4',
  indigo: '#5577ad',
  sky: '#9dbbd3',
  sepia: '#a87a50',
  cream: '#f3e4bf',
  leaf: '#94ab4b',
  plum: '#94689a',
  bone: '#f7eed6',
  soot: '#5b5048',
};
const parts = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const blend = (a, b, t) => {
  const [p, q] = [a, b].map((c) => (typeof c === 'string' ? parts(dye[c] ?? c) : c));
  const k = Math.min(1, Math.max(0, t));
  return p.map((v, i) => v + (q[i] - v) * k);
};
// for the card: three numbers from 0 to 1
export const rgb = (c) => parts(dye[c] ?? c).map((v) => v / 255);
