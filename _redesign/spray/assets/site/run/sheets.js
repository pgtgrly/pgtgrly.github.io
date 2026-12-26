/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The graphics card: the programs, and the sheets that remember the wall.
import { now } from './now.js';
import { gl, soft, Program, Sheet, Dabs, WHOLE } from '../spray/gl.js';
import { WALL, LIT, THING_V, THING_F, PUFF_F } from '../spray/light.js';
import { DAB_V, WIDE_V, WHEN, ROLL, DUST, LAY, SPRAY, STICK_V, STICK_F } from '../spray/paint.js';
import { PIECES } from '../pieces/pieces.js';
import { FAT } from '../spray/letters.js';
import { PAINTS } from '../spray/tins.js';
import { Hand, CAPS, FAR } from '../spray/can.js';
import { still, pinned } from './room.js';

export const G = {
    wall: new Program(WHOLE, WALL),
    dust: new Program(WHOLE, DUST),
    when: new Program(DAB_V, WHEN),
    roll: new Program(DAB_V, ROLL),
    lay: new Program(WHOLE, LAY),
    spray: new Program(WIDE_V, SPRAY),
    stick: new Program(STICK_V, STICK_F),
    lit: new Program(WHOLE, LIT),
    thing: new Program(THING_V, THING_F),
    puff: new Program(THING_V, PUFF_F),
  },
  dabs = new Dabs();
export const wall = new Sheet('col', 'four'),
  dust = new Sheet('col'),
  face = new Sheet('col', 'col', 'one'),
  blank = new Sheet('col', 'col'),
  snap = new Sheet('col', 'col');
dust.wrap = gl.MIRRORED_REPEAT;
export const under = PIECES.map(() => new Sheet('col', 'col')),
  known = [],
  made = [],
  mine = PIECES.map(() => new Sheet('col', 'col')),
  drawn = [];
export const hand = new Hand();
for (const k in hand.walls)
  hand.walls[k] = hand.walls[k].filter(
    (s) =>
      s.k === 9 ||
      (s.k === 8 && typeof s.t === 'string' && FAT[s.t] && PAINTS[s.c]) ||
      (CAPS[s.k] && FAR[s.f] && PAINTS[s.c]),
  );
now.quality = soft && !pinned && !still ? 0.6 : 1;
