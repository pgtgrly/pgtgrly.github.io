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
import { streets } from './plates.js';
import { Things } from './springs.js';
import { grain } from './grain.js';

// Building the neighbourhoods can take several frames. Let a waiting tap
// or scroll through between them, also while the shaders are linking.
async function breathe() {
  if (typeof document === 'undefined') return;
  if (document.hidden)
    await new Promise((done) => document.addEventListener('visibilitychange', done, { once: true }));
  if (globalThis.scheduler?.yield) await globalThis.scheduler.yield();
  else await new Promise((done) => setTimeout(done, 0));
}
export async function town({ tall = false, words, band = null }) {
  const things = new Things(128),
    p = new Pen(11),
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
  await breathe();
  nameStop({ things, tall, words, band, p, sets, inside, seg, quad, chimney, aerial, pot, S0 });
  await breathe();
  const { m } = market({ things, tall, p, r, boards, sets, shadow, seg, quad, block, wire, roof });
  await breathe();
  people({ things, tall, p, sets, chimney, tank, aerial, pot, roof, m });
  await breathe();
  railway({ things, tall, words, p, plats, boards, sets, quad, pane, bricks });
  await breathe();
  washing({ things, tall, p, r, plats, boards, sets, seg, chimney, tank, aerial, wire, pot, roof });
  await breathe();
  lastRoof({ tall, p, boards, sets, pane, chimney, aerial, pot, roof });
  await breathe();
  nearest({ things, tall, p, r, birds, sets, pick, wire, m });
  await breathe();
  const cuts = streets(p);
  const pen = {};
  for (const key of ['f', 'fi', 's', 'si', 't']) {
    const { words, length, stride } = p[key];
    pen[key] = { words, length, stride };
  }
  p.release();
  await breathe();
  return {
    pen,
    cuts,
    things,
    noise: grain(),
    plats: plats.sort((a, b) => a[0] - b[0]),
    boards,
    birds,
    ...sets,
  };
}
