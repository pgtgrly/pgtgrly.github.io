/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What things are made of: how much of the X-ray a unit of each takes away (as soft, mixed and metal stuff), and what it looks like in daylight.
const STUFF = {
  // soft: orange on the screen
  cloth: [[0.8, 0, 0], '#c9b79c'],
  wool: [[0.5, 0, 0], '#b5533c'],
  nylon: [[2.0, 0.1, 0], '#27496d'],
  leather: [[2.3, 0.08, 0], '#8a4f2a'],
  rubber: [[1.7, 0.35, 0], '#2b2b2d'],
  plastic: [[1.7, 0, 0], '#e9e4d8'],
  shell: [[0.62, 0.03, 0], '#e8743b'],
  foam: [[0.22, 0, 0], '#4a4a4d'],
  wood: [[1.6, 0, 0], '#c89a5f'],
  beech: [[2.2, 0, 0], '#ddb67c'],
  paper: [[1.1, 0, 0], '#f3ead7'],
  horn: [[4.2, 0.3, 0], '#5b3a22'],
  water: [[1.05, 0, 0], '#8c5a2e'],
  food: [[1.2, 0, 0], '#dba35a'],
  fruit: [[0.6, 0, 0], '#c23b2a'],
  bristle: [[0.8, 0, 0], '#f7f4ee'],
  wax: [[1.0, 0, 0], '#f2dca6'],
  shellac: [[1.5, 0.1, 0], '#f08a35'],
  ivory: [[0.7, 0.04, 0], '#f3ead6'],
  teal: [[1.0, 0.1, 0], '#2c8a80'],
  leaf: [[0.2, 0, 0], '#f3ead7'], // the pages of a book, all together
  card: [[0.6, 0, 0], '#c79c68'],
  tub: [[0.42, 0, 0], '#cfd3d2'],
  // mixed: green
  paste: [[0.5, 1.5, 0], '#eef6f4'],
  glass: [[0, 2.7, 0], '#cfe4e2'],
  stone: [[0.1, 2.3, 0], '#e8e4de'],
  board: [[0.5, 1.7, 0.15], '#1f6b4a'],
  lead: [[0.2, 2.2, 0], '#3c3c40'], // the lead of a pencil, which is graphite
  tin: [[0, 4.6, 0.7], '#c6cbd0'], // aluminium
  cell: [[0.2, 1.7, 1.5], '#3b6fb6'], // what is inside a battery
  slate: [[0.3, 1.9, 0], '#111722'], // a screen
  // metal: blue
  iron: [[0, 1.1, 5], '#2a2d38'],
  lamp: [[0, 0.4, 9], '#e4f4da'],
  lead2: [[0, 2, 7], '#26272c'], // the strips of the curtain, which let nothing through
  ferrite: [[0, 1.2, 4.2], '#3a3638'],
  steel: [[0, 0.4, 12], '#b9bec4'],
  brass: [[0, 0.8, 12.5], '#d0a24a'],
  copper: [[0, 0.3, 14], '#c4703c'],
  magnet: [[0, 0, 10], '#77797f'],
};
export const NAMES = Object.keys(STUFF);
const at = Object.fromEntries(NAMES.map((n, i) => [n, i]));
export const slot = (name) => {
  if (!(name in at)) throw new Error('no such stuff: ' + name);
  return at[name];
};
// for the shaders: one entry for each stuff
export const takes = new Float32Array(NAMES.flatMap((n) => STUFF[n][0]));
// how each looks in the light: is it metal, and how rough
const SHINE = {
  tin: [1, 0.42],
  steel: [1, 0.2],
  brass: [1, 0.26],
  copper: [1, 0.3],
  iron: [1, 0.34],
  magnet: [1, 0.4],
  leather: [0, 0.42],
  plastic: [0, 0.32],
  shell: [0, 0.3],
  shellac: [0, 0.28],
  ivory: [0, 0.3],
  teal: [0, 0.3],
  horn: [0, 0.22],
  glass: [0, 0.05],
  slate: [0, 0.08],
  stone: [0, 0.25],
  beech: [0, 0.5],
  wood: [0, 0.46],
  lead2: [0, 0.6],
  rubber: [0, 0.55],
};
export const shine = new Float32Array(NAMES.flatMap((n) => SHINE[n] || [0, 0.85]));
export const colour = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
// the colours of one thing that has been painted: { stuff: colour }
export function painted(paint) {
  const out = Float32Array.from(looks);
  for (const [n, hex] of Object.entries(paint)) if (n in at) out.set(colour(hex), at[n] * 3);
  out.n = 3;
  return out;
}
export const looks = new Float32Array(
  NAMES.flatMap((n) => [1, 3, 5].map((i) => (parseInt(STUFF[n][1].slice(i, i + 2), 16) / 255) ** 2.2)),
);
