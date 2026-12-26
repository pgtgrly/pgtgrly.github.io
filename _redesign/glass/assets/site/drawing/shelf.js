/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The glass on the shelf: how much red, green and blue each colour lets through.
export const SHELF = {
  cream: [0.98, 0.82, 0.5],
  milk: [0.98, 0.92, 0.76],
  straw: [1, 0.7, 0.2],
  gold: [0.98, 0.55, 0.07],
  amber: [0.92, 0.3, 0.02],
  ruby: [0.62, 0.012, 0.018],
  rose: [0.9, 0.16, 0.26],
  violet: [0.3, 0.05, 0.58],
  cobalt: [0.012, 0.06, 0.7],
  sky: [0.1, 0.42, 0.86],
  ice: [0.56, 0.82, 0.95],
  navy: [0.008, 0.025, 0.2],
  teal: [0.01, 0.36, 0.42],
  green: [0.03, 0.4, 0.09],
  lime: [0.42, 0.66, 0.08],
  black: [0.006, 0.006, 0.012],
  orange: [1, 0.22, 0.02],
  ivory: [0.93, 0.88, 0.74],
  brown: [0.32, 0.13, 0.03],
  clear: [1, 1, 1],
};
export const NAMES = Object.keys(SHELF);
// on the drawing a colour is a number: 0 is outside, 1 is the burst of sun, which chooses its own colour
export const number = Object.fromEntries(NAMES.map((name, i) => [name, i + 2]));
// what a pane belongs to, which decides what a tap does
export const GROUPS = ['none', 'sky', 'letter', 'edge', 'slab', 'studio', 'orb', 'eye', 'crew'];
