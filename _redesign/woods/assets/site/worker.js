/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Planting takes a moment, so it is done off to one side while the page stays quick.
import { plant } from './plant.js';
onmessage = (e) => {
  const { v, home, much } = e.data,
    out = plant(v, home, much),
    move = [];
  for (const g of out) {
    if (g.data.length > 12) move.push(g.data.buffer);
    if (g.geo) {
      g.geo[0].forEach((a) => move.push(a.buffer));
      move.push(g.geo[1].buffer);
    }
  }
  postMessage({ id: v.id, out }, move);
};
