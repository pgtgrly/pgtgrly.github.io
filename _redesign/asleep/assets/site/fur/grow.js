/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// grows one slab of the animal at a time, away from the page
import { skin, coat, lids, turf, whiskers, SLAB } from './beast.js';
self.onmessage = ({ data: { k, density, word, thin } }) => {
  if (k === 'whiskers') {
    const c = whiskers();
    return self.postMessage({ k, coat: c }, [c.buf]);
  }
  const s = k === 'lids' ? lids() : k === 'turf' ? turf() : skin(k, k + SLAB),
    c = coat(s, -99, 99, {
      density: k === 'lids' ? density * 5 : k === 'turf' ? density * 0.11 : density,
      seed: typeof k === 'number' ? k + 9 : 3,
      word,
      thin,
    });
  const { pos, ex, col, prt, idx } = s;
  self.postMessage({ k, skin: { pos, ex, col, prt, idx }, coat: c }, [
    pos.buffer,
    ex.buffer,
    col.buffer,
    prt.buffer,
    idx.buffer,
    c.buf,
  ]);
};
