/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every part of the machine shares: the light of the hour, as the glass and the smoke read it, and three colours of paint.
import { V } from './kit/geo.js';

export const S = {
  uDay: { value: 1 },
  uLamp: { value: 0.2 },
  uL: { value: V() },
  uLC: { value: V(3, 2.6, 2) },
};
export const NAVY = '#10243f';
export const ICE = '#bfe3f2';
export const GOLD = '#f3b82e';
export const BRASS = ['#e0a043', 0.25, 1]; // the arguments of paint() for a small brass part
