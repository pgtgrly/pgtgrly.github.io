/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wall's paints, and how one face of a card is written down as a number: what kind it is, which one, its ground and its ink.
export const PAL = [
  '#f4b4ad',
  '#6b1029',
  '#ff5f2e',
  '#2340d6',
  '#f8ecd4',
  '#ffc93c',
  '#8fdcc0',
  '#0f3d37',
  '#111215',
  '#a5dcf6',
  '#13225a',
  '#ffffff',
  '#ee958f',
  '#ff5a1f',
  '#f4f0e6',
  '#19564c',
  '#ffa27a',
  '#1a2f9e',
  '#dcc9a6',
  '#3a6ee8',
  '#c8431c',
  '#5fb8e0',
  '#e8dcc0',
  '#2a1216',
];
const NAMES =
  'pink wine coral cobalt cream butter mint bottle ink sky navy white rose orange ivory moss peach deep sand blue rust lake bone night';
export const NAME = NAMES.split(' ');
export const C = Object.fromEntries(NAME.map((name, i) => [name, i]));

// as light: for the shaders
export const lightOf = (i) => [1, 3, 5].map((k) => (parseInt(PAL[i].slice(k, k + 2), 16) / 255) ** 2.2);

// 0 a letter, 1 a dot, 2 six little blocks, 3 a piece of a sheet as large as the page, 4 half of a long card with a line of print
// on it, 5 a piece of a drawn figure, which can stand anywhere
export const face = (kind, v, ground, ink) => (kind | (v << 3) | (ground << 13) | (ink << 18)) >>> 0;
export const solid = (c) => face(1, 0, c, c);
export const dot = (l, g, i) =>
  l <= 0 || g === i ? solid(g) : l >= 15 ? solid(i) : face(1, Math.round(l), g, i);
export const plate = (line, half, g, i) => face(4, (line << 1) | half, g, i);
export const piece = (n, g, i, turned = false) => {
  const v = turned ? n + 262144 : n;
  return (face(5, v & 1023, g, i) | ((v >>> 10) << 23)) >>> 0;
};
export const kindOf = (f) => f & 7;
export const isLong = (f) => (f & 7) === 4;
export const valueOf = (f) => (f >>> 3) & 1023;
export const groundOf = (f) => (f >>> 13) & 31;
export const inkOf = (f) => (f >>> 18) & 31;
export const swapped = (f) => ((f & ~0x7fe000) | (inkOf(f) << 13) | (groundOf(f) << 18)) >>> 0;
