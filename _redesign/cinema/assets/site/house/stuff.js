/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What things are made of. solid.js says what the numbers do.
import { DAMASK, IRON, LINEN, SCROLL, WOOD } from './layers.js';

export const GOLD = { c: [1, 0.74, 0.32], metal: 1, gloss: 0.7 },
  LEAF = { ...GOLD, tile: SCROLL, bump: 1.6, gloss: 0.62 }, // plaster scrolls with gold on them
  DULL = { c: [0.86, 0.6, 0.3], metal: 1, gloss: 0.4 },
  VELVET = { c: [0.76, 0.1, 0.13], soft: 1, gloss: 0.16 },
  SEAT = { c: [0.62, 0.08, 0.15], soft: 0.9, gloss: 0.2 },
  PAPER = { c: [0.2, 0.46, 0.47], tile: DAMASK, bump: 0.5, soft: 0.5, gloss: 0.3 }, // on the walls
  PLASTER = { c: [0.88, 0.74, 0.58], gloss: 0.3, soft: 0.2 },
  CARPET = { c: [0.42, 0.1, 0.16], soft: 0.8, gloss: 0.05, tile: DAMASK },
  OAK = { c: [0.56, 0.33, 0.17], tile: WOOD, bump: 0.3, gloss: 0.5 },
  DARKWOOD = { c: [0.36, 0.17, 0.11], tile: WOOD, bump: 0.2, gloss: 0.66 },
  BOARDING = { c: [0.76, 0.52, 0.32], tile: WOOD, bump: 0.4, gloss: 0.42 },
  CANVAS = { c: [0.9, 0.82, 0.66], tile: LINEN, soft: 0.3, gloss: 0.1 },
  BLACK = { c: [0.06, 0.05, 0.07], gloss: 0.4 },
  PLATE = { c: [0.2, 0.32, 0.3], tile: IRON, bump: 1.2, gloss: 0.62, metal: 0.35 },
  STEEL = { c: [0.72, 0.75, 0.8], metal: 1, gloss: 0.72 },
  BRASS = { c: [1, 0.68, 0.24], metal: 1, gloss: 0.84 },
  RED = { c: [0.86, 0.14, 0.09], gloss: 0.72 },
  LEATHER = { c: [0.46, 0.2, 0.12], gloss: 0.5, soft: 0.2 };
