// What the whole page knows about itself: which stop was asked for, and whether things may move.
import * as T from './kit/three.min.js';

export const root = document.documentElement;
export const q = new URLSearchParams(location.search);
export const slow = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const still = q.has('still');
export const pin = q.has('u') ? +q.get('u') : null;
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
