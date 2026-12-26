/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The numbers that the shaders, the press and the camera have to agree on.
export const LAND = 96; // millimetres from the middle of the record to the spot where the fall ends
export const WIDE = 0.05; // millimetres: one groove width, the unit for everything down there
export const LONG = 128; // how many groove widths of wall a track has before it comes round
export const FINE = 32; // how many points of wall there are in one groove width
export const LEVELS = 9; // the same wall, softer and softer, for looking at it from further and further away
export const START = -40; // the ride: its table of the groove begins this many widths before the spot where the fall ends,
export const SPAN = 512; // and is this long
export const STRETCHES = 8; // the most stretches a ride can have
