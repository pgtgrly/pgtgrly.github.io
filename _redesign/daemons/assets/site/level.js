/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The level: two lines of rooms whose map spells the name. The walls are put up by pranav.js and garg.js. */
import { Plan } from './view.js';
import { dusk } from './tex.js';
import { ONE, TWO, DROP } from './ground.js';
import { mason } from './mason.js';
import { pranav } from './pranav.js';
import { garg } from './garg.js';
export function level() {
  const M = new Plan(),
    doors = [],
    things = [],
    signs = {},
    secrets = [];
  M.sky = dusk();
  M.sky.turn = 40;
  const site = { M, doors, things, signs, secrets, ...mason(M, doors) };
  pranav(site);
  garg(site);
  M.finish(); // This already throws the lamps’ light across the whole level.
  for (const t of things) if (t[0] === 'glass') t.push(...signs.job.S.u);
  return {
    map: M,
    doors,
    things: things.map(([k, x, y, l, ux, uy]) =>
      l > 1
        ? { kind: k, x: x * ONE, y: y * ONE, z: l, ux, uy }
        : { kind: k, x: x * (l ? TWO : ONE), y: (l ? DROP : 0) + y * (l ? TWO : ONE) },
    ),
    signs,
    secrets,
  };
}
