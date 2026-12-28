/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// For a physical set of letters made once, before the visitor switches apps.
// The app shown first may have no letters. Its card still comes first.
import { speller, spelling, tilesFor, mixed as shuffle } from './words.js';
export { default } from './words.js';
export * from './words.js';

export const game = speller;
export const guest = game?.guest ?? '';
export const { before, after } = spelling(game);
export const tiles = tilesFor(game);
export const mixed = (times) => shuffle(times, tiles);
export const read = (places) => places.map((i) => after[i]).join('');
