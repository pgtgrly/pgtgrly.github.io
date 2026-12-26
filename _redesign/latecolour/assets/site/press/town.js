/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The town the chase goes through, drawn once with the pen. One street, 270 metres long, five places to stop.
import { Pen } from './pen.js';
import { strokes } from './strokes.js';
import { houses } from './house.js';
import { farTown } from './far.js';
import { roofs } from './roofs.js';
import { nameStop } from './name.js';
import { market } from './market.js';
import { people } from './folk.js';
import { railway } from './train.js';
import { washing } from './washing.js';
import { lastRoof } from './last-roof.js';
import { nearest } from './near.js';
import { I } from './inks.js';

export const X = [0, 62, 128, 196, 262]; // where the stops are along the street

export function town(things, { tall = false, words, band = null }) {
  const p = new Pen(11),
    r = p.r,
    plats = [],
    boards = {},
    birds = [],
    sets = { letters: [], tiles: [], awnings: [], sheets: [], lamps: [], folk: [] },
    pick = (a) => a[Math.floor(r() * a.length)];
  const { inside, shadow, seg, quad, block } = strokes({ p });
  const { pane, bricks, chimney, tank, aerial, wire, pot, house } = houses({
    p,
    r,
    pick,
    shadow,
    seg,
    block,
  });
  farTown({ p, r, pick, chimney, tank, aerial, house });
  const { roof, S0 } = roofs({ tall, plats, chimney, tank, aerial, pot, house });
  nameStop({ things, tall, words, band, p, sets, inside, seg, quad, chimney, aerial, pot, S0 });
  const { m } = market({ things, tall, p, r, boards, sets, shadow, seg, quad, block, wire, roof });
  people({ things, tall, p, sets, chimney, tank, aerial, pot, roof, m });
  railway({ things, tall, words, p, plats, boards, sets, quad, pane, bricks });
  washing({ things, tall, p, r, plats, boards, sets, seg, chimney, tank, aerial, wire, pot, roof });
  lastRoof({ tall, p, boards, sets, pane, chimney, aerial, pot, roof });
  nearest({ things, tall, p, r, birds, sets, pick, wire, m });
  return { pen: p, plats: plats.sort((a, b) => a[0] - b[0]), boards, birds, ...sets, I };
}
export { I as INKS };
