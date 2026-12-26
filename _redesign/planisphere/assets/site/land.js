/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The places you lie down in, built from sums. This file also runs as a worker, so building a place never holds up the page.
import { hill } from './places/hill.js';
import { bay } from './places/bay.js';
import { canal } from './places/canal.js';
import { basin } from './places/basin.js';

export const PLACES = { hill, bay, canal, basin };
export function build(kind, opts = {}) {
  const p = PLACES[kind](opts),
    m = p.m.slices(16);
  return { ...p, m };
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope)
  onmessage = ({ data: { kind, opts } }) => {
    try {
      const p = build(kind, opts),
        move = [p.m.v, p.m.i.buffer, p.lights.v];
      if (p.grass) move.push(p.grass.v);
      if (p.crew) move.push(p.crew.v);
      postMessage({ kind, p }, move);
    } catch (e) {
      postMessage({ kind, error: String(e.stack || e).slice(0, 400) });
    }
  };
