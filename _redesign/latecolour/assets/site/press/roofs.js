/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The roofs the chase runs over, up to the name.
import { I } from './inks.js';

export function roofs({ tall, plats, chimney, tank, aerial, pot, house }) {
  // --- the roofs the chase runs over
  const roof = (x0, w, y, o = {}) => {
    house(x0, w, -5, y + 5, 0, 9, { ...o });
    plats.push([x0, x0 + w, y, -1.3]);
  };
  const S0 = tall ? [-9, 18, 3.2] : [-17, 34, 1.9];
  roof(...S0, { wall: I.ice, flat: I.lilac, pane: tall ? 'box' : 'shut' });
  for (const [a, w, y, o] of [
    [-42, 11, 3.4, {}],
    [-30, 12, 1.2, { gable: 0 }],
    [18.5, 9, 3.2, {}],
    [28.8, 8, 5.2, { wall: I.sun }],
    [38, 9, 3.8, { wall: I.blush }],
  ])
    roof(a, w, y, o);
  chimney(20, 3.2, -3.4, 1.8);
  tank(24.4, 3.2, -4.6, 1.1);
  aerial(31, 5.2, -3, 3);
  chimney(33.6, 5.2, -4, 2);
  pot(29.6, 5.6, -0.9);
  pot(40.4, 4.2, -0.8);
  pot(41.2, 4.2, -0.9, 0.8);
  aerial(44.6, 3.8, -3.6, 2.6);
  chimney(-26, 1.2, -4, 2);
  tank(-36, 3.4, -4.4);
  return { roof, S0 };
}
