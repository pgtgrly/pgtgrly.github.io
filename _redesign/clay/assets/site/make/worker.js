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
export async function makeSet({ name, k, more }) {
  const make = await SETS[name]();
  fine.k = k;
  const { move, ...set } = pack(make(more));
  return { move, set };
}
if (typeof document === 'undefined') {
  onmessage = async ({ data }) => {
    try {
      const { move, set } = await makeSet(data);
      postMessage({ set }, move);
    } catch (error) {
      postMessage({ error: error.message });
    }
  };
}
