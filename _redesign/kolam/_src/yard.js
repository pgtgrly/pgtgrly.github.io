/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Who sets out what: each place on the way has its own file, and is laid out in this order.
import { fresh, placed } from './floor/flowers.js';
import { live } from './live.js';
import { places, on } from './line/place.js';
import { hero } from './stops/name.js';
import { work } from './stops/work.js';
import { drawing } from './stops/drawn.js';
import { talks } from './stops/talks.js';
import { corner } from './stops/corners.js';
import { writing } from './stops/writing.js';
import { along } from './stops/along.js';
import { supper } from './stops/supper.js';
import { studio } from './stops/studio.js';
import './stops/tint.js';

const SET_OUT = {
  name: hero,
  work,
  draw: drawing,
  talks,
  sw: corner,
  studio,
  writing,
  nw: corner,
  ne: corner,
};

// the name's own stop does not wait for the others, so that the first picture is there at once
export function first() {
  fresh();
  hero(on('name'));
  placed();
}
export function rest() {
  for (const p of places) if (p.id !== 'name' && p.id !== 'end') SET_OUT[p.id]?.(p, live.plan);
  along();
  supper();
  placed();
}
