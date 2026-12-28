/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The room and what is in it, in metres. Everything is cut finely enough to bend.
import * as T from '../kit/three.min.js';
import { join } from '../kit/geo.js';
import { field, half } from '../type.js';
import { lettering } from './lettering.js';
import { shell } from './shell.js';
import { drapes } from './drapes.js';
import { seat } from './seat.js';
import { table } from './table.js';
import { shelf } from './shelf.js';
import { fuse } from './fuse.js';
import { tiles } from './tiles.js';
import { tiles as word } from '../speller.js';
import { plant } from './plant.js';
import { solids } from './solids.js';
import './blocks.js';
import { PLAN } from './plan.js';

export function furnish(tall) {
  const plan = PLAN(tall),
    things = {},
    add = (name, mat, g) => ((things[name] ||= {})[mat] ||= []).push(g),
    room = (mat, g) => add('room', mat, g);
  const WHITE = '#efe9da',
    BRASS = '#b98a3e';
  const { F } = lettering({ tall, plan, add });
  shell({ things, room, WHITE, BRASS });
  const { cloth } = drapes({ add, room });
  seat({ plan, add });
  const { tx, tz, TH } = table({ plan, add });
  const { SH, SZ } = shelf({ tall, plan, things, add, BRASS });
  fuse({ plan, things, tx, tz, TH });
  tiles({ plan, things, SH, SZ });
  const { px, pz, leaves, leaf } = plant({ tall, plan, add });
  const { boxes } = solids({ plan, add, cloth, tx, tz, TH, SH, px, pz });
  // how far every bit of wall is from a letter, and the letters on the tiles, as pictures of distance
  const tex = (a, W, H) => {
      const d = new Uint16Array(W * H);
      for (let i = 0; i < d.length; i++) d[i] = half(a[i]);
      const t = new T.DataTexture(d, W, H, T.RedFormat, T.HalfFloatType);
      t.minFilter = t.magFilter = T.LinearFilter;
      t.needsUpdate = true;
      return t;
    },
    G = field(
      word.map(({ letter }, i) => [letter, i + 0.21, 0.8, 0.58, 0.6, 0]),
      { x0: 0, x1: Math.max(1, word.length), y0: 0, y1: 1, k: 96 },
    );
  for (const t of Object.values(things)) for (const k in t) if (k !== 'solo') t[k] = join(t[k]);
  return { plan, things, leaf, leaves, boxes, field: tex(F.a, F.W, F.H), letters: tex(G.a, G.W, G.H), F };
}
