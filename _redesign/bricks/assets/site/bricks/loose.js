/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Bricks that lie about: where each of them is, and the place it came out of.
import { hop } from './flight.js';
import { now, time } from './now.js';
import { changed } from './support.js';

export const loose = []; // { S, b, at }: the oldest first
const homes = (S) => (S.homes ||= new Map());

// a brick gets another place in its build. Where it belongs is kept
export function move(S, b, p, q, { g = 0 } = {}) {
  const H = homes(S);
  if (!H.has(b))
    H.set(b, {
      p: [...S.P.subarray(b * 3, b * 3 + 3)],
      q: [...S.Q.subarray(b * 4, b * 4 + 4)],
      g: S.G[b],
      up: S.up[b],
      spare: S.spare[b],
    });
  S.P.set(p, b * 3);
  S.Q.set(q, b * 4);
  S.G[b] = g;
  S.up[b] = p[1];
  S.spare[b] = 0;
  S.movers = null;
  changed(S);
}
export const homeOf = (S, b) => S.homes?.get(b);
export const forget = (b) => {
  const i = loose.findIndex((l) => l.b === b);
  if (i >= 0) loose.splice(i, 1);
};
// it is left lying: Fetch will see to it
export function leave(S, b, p, q) {
  move(S, b, p, q);
  forget(b);
  loose.push({ S, b, at: time.value });
}
// back to where it belongs, in one jump
export function goHome(S, b, how) {
  forget(b);
  const h = homeOf(S, b);
  if (!h) return;
  if (how) hop(b, how);
  S.P.set(h.p, b * 3);
  S.Q.set(h.q, b * 4);
  S.G[b] = h.g;
  S.up[b] = h.up;
  S.spare[b] = h.spare;
  S.homes.delete(b);
  S.movers = null;
  changed(S);
  now.moved = true;
}
// the visitor has gone on: everything that was left lying or carried off is back where it was
export function tidy(S) {
  for (const b of [...homes(S).keys()]) goHome(S, b);
}
