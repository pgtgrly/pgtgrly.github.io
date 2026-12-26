/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The workshop: models a set when asked for it, and hands it over. Nothing here touches the page.
import { fine, pack } from './model.js';

const SETS = {
  desk: () => import('./desk.js').then((m) => m.desk),
  shop: () => import('./shop.js').then((m) => m.shop),
  end: () => import('./end.js').then((m) => m.end),
  hall: () => import('./hall.js').then((m) => m.hall),
  cellar: () => import('./cellar.js').then((m) => m.cellar),
  yard: () => import('./yard.js').then((m) => m.yard),
  crew: () => import('./crew.js').then((m) => m.crew),
  garage: () => import('./garage.js').then((m) => m.garage),
};
onmessage = async ({ data: { name, k, more } }) => {
  fine.k = k;
  const make = await SETS[name](),
    t = performance.now(),
    { move, ...set } = pack(make(more));
  postMessage({ name, set, took: performance.now() - t }, move);
};
