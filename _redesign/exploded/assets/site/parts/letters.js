/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The word on the letter disc: how far apart its letters are, and how far the disc turns to make room for the late ones.
import { before, after, tiles } from '../speller.js';

const FULL = (27 / 180) * Math.PI, // from one letter to the next
  ROOM = (150 / 180) * Math.PI; // as much of the disc as the window shows
const STEP = Math.min(FULL, ROOM / Math.max(1, after.length));
export const SIZE = STEP / FULL,
  /** How far the disc turns from the short word to the long one. */
  SHIFT = (STEP * (after.length - before.length)) / 2,
  RADIUS = 3.16; // how far from the middle they stand
/** Which way a letter stands off the middle, when the long word is shown. */
export const bearing = (i) => Math.PI / 2 + STEP * ((after.length - 1) / 2 - i);
/** The late letters are on a second disc, seen through a gap in the first: from here to here, or null. */
export const gap = tiles.some((t) => t.late)
  ? [bearing(after.length - 1) - STEP / 2 - SHIFT, bearing(before.length) + STEP / 2 - SHIFT]
  : null;
