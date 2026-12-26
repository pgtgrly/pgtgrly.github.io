/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The desk from left to right: a page, a bridge, the studio's workbench, a keyboard, five more pages and a mug. Every zone gives its drawing, its ledges and the way through.

import { Drawing } from './pen.js';
import { Ledge } from './route.js';

import { nameZone } from './name.js';

export function makeLevel(D, scene, { tall, soft }) {
  const zones = [],
    L = { zones, ledges: [], ropes: [], ladders: [], boxes: [], drawings: [] };
  const zone = (cx, cy, bw, bh, o = {}) => {
    const z = {
      i: zones.length,
      cx,
      cy,
      bw,
      bh,
      art: [],
      ticks: [],
      ledges: [],
      floor: cy - bh / 2 - 1,
      z: 0.02,
      ...o,
    };
    zones.push(z);
    return z;
  };
  const art = (z, seed = 1, h = z.z) => {
    const d = new Drawing({ seed: seed + z.i * 10 });
    d.z = h;
    z.art.push(d);
    return d;
  };
  const ledge = (z, pts, o) => {
    const l = new Ledge(pts, { zone: z, z: z.z, ...o });
    z.ledges.push(l);
    return l;
  };
  const boxed = (z, sel, x, y, w, o = {}) => L.boxes.push({ zone: z, sel, x, y, w, z: z.z, ...o });
  nameZone({ D, tall, L, zone, art, ledge, boxed });
  L.art = art;
  L.ledge = ledge;
  L.zone = zone;
  L.boxed = boxed;
  return L;
}
