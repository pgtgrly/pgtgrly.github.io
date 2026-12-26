/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ten machines, oldest first. Each is a file of its own in ages/, and all of them draw the same thing: a rally that they do not own.
//   flat: it knows no depth and draws a plan of the floor.   card: it needs a graphics card.   least: the smallest share of the window's dots it may drop to
const load = {
  dots: () => import('./ages/dots.js'),
  beam: () => import('./ages/beam.js'),
  cells: () => import('./ages/cells.js'),
  tiles: () => import('./ages/tiles.js'),
  layers: () => import('./ages/layers.js'),
  facets: () => import('./ages/facets.js'),
  gloss: () => import('./ages/gloss.js'),
  bump: () => import('./ages/bump.js'),
  field: () => import('./ages/field.js'),
  light: () => import('./ages/light.js'),
};
export const AGES = [
  { name: 'dots', flat: true, rim: [0.9, 0.95, 1] },
  { name: 'beam', flat: true, card: true, rim: [0.3, 0.8, 1] },
  { name: 'cells', flat: true, rim: [1, 0.9, 0.3] },
  { name: 'tiles', flat: true, rim: [1, 1, 1] },
  { name: 'layers', rim: [1, 0.8, 0.35] },
  { name: 'facets', rim: [0.75, 0.8, 1] },
  { name: 'gloss', card: true, rim: [0.6, 0.85, 1] },
  { name: 'bump', card: true, rim: [1, 0.75, 0.4] },
  { name: 'field', card: true, least: 0.5, rim: [0.8, 1, 0.6] },
  { name: 'light', card: true, least: 0.3, rim: [1, 0.92, 0.8] },
].map((age) => ({ ...age, make: async (stage) => (await load[age.name]())[age.name](stage) }));
