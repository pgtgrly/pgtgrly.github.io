/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything is lit by one lamp, low on the left: warm where it falls, and petrol blue where it doesn't.
const c = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export const LAMP = {
  warm: [0.79, 0.68, 0.52],
  cool: [0.25, 0.275, 0.34],
  stock: [1.0, 0.955, 0.87],
  haze: [0.06, 0.135, 0.145],
};
// three inks for each page: its own, black, and the red that thumbs and paws bring along. The same as --main, --text and --extra in
// site.css, since the page's own letters lie on top
const BLACK = c('#1b1412'),
  RED = c('#c8200f');
export const INKS = [
  [RED, BLACK, RED],
  [c('#0f3089'), BLACK, RED],
  [c('#0b4a3a'), BLACK, RED],
  [BLACK, BLACK, RED],
  [RED, BLACK, RED],
];
// before the letters, a flat colour is printed on some of the sheets, over all of it but this many px at the edges
export const FIELD = 11;
export const TINTS = [
  [1, 0.985, 0.95],
  [0.66, 0.95, 0.89],
  [1.0, 0.8, 0.36],
  [1, 1, 1],
];
// everything on the page is printed: see PAPER in shaders.js
export const ALL = { front: [0, 0, -1e3], words: [1, 1, 0, 0], rest: [0, 1e6] };
// what the machine is painted with
export const PAINT = {
  steel: [0.78, 0.83, 0.86],
  iron: [0.11, 0.3, 0.31],
  wheel: [0.62, 0.1, 0.05],
  brass: [0.96, 0.72, 0.36],
  lead: [0.74, 0.77, 0.8],
  orange: [0.98, 0.36, 0.06],
  ivory: [1.0, 0.93, 0.8],
  teal: [0.03, 0.5, 0.5],
  dark: [0.05, 0.075, 0.085],
};
