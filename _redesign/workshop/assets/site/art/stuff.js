/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What things are made of. Each of these looks at one pixel and answers how light it is there, before any lamp.
import { cloudy, hash } from './sheet.js';
import { P } from './paints.js';

const mod = (a, n) => ((a % n) + n) % n;

// upright boards, or lying ones, with gaps, grain, knots and nails
const boards =
  (paint, light, wide, lying = false) =>
  (x, y, s) => {
    if (lying) [x, y] = [y, x];
    const n = Math.floor(x / wide);
    const [u, run] = [mod(x, wide), Math.floor((y + hash(n, 1, s) * 40) / 23)];
    const tone = (hash(n, run, s) - 0.5) * 1.3;
    if (u === 0) return [paint, light - 2.1];
    if (mod(y + Math.floor(hash(n, 1, s) * 40), 23) === 0) return [paint, light - 1.6];
    const grain = hash(x, Math.floor(y / 5) + n, s) > 0.82 ? -0.8 : 0;
    const nail = u === 2 && mod(y + Math.floor(hash(n, 1, s) * 40), 23) === 2 ? -1.5 : 0;
    return [paint, light + tone + grain + nail + (u === 1 ? 0.5 : 0)];
  };

// blocks laid in rows, each one lit on its upper left and dark in its joint
const blocks =
  (paint, light, high, wide, rough = 1) =>
  (x, y, s) => {
    const row = Math.floor(y / high);
    const along = x + Math.floor(hash(row, 3, s) * wide * 2);
    const n = Math.floor(along / wide);
    const [u, v] = [mod(along, wide), mod(y, high)];
    if (v === high - 1 || u === wide - 1) return [paint, light - 1.7];
    const tone = (hash(n, row, s) - 0.5) * 1.7 * rough;
    return [paint, light + tone + (v === 0 ? 0.6 : 0) + (u === 0 ? 0.4 : 0) - (v === high - 2 ? 0.5 : 0)];
  };

const brick = blocks(P.tile, 2.6, 4, 7, 0.9);

// painted plaster, gone in patches down to the bricks
const plaster = (paint, light) => (x, y, s) => {
  const gone = cloudy(x / 9, y / 8, s) + hash(x, y, s) * 0.12;
  if (gone > 0.8) return brick(x, y, s);
  if (gone > 0.76) return [paint, light - 2];
  const stain = cloudy(x / 5, y / 26, s + 4) > 0.66 ? -0.8 : 0;
  return [paint, light + stain + (hash(x, y, s) > 0.94 ? -0.6 : 0)];
};

// the plastic of an old computer: smooth, yellowed, with panel lines and slots
const casing = (light) => (x, y, s) => {
  if (mod(y, 27) === 0 || mod(x + 5, 34) === 0) return [P.cream, light - 1.8];
  if (mod(y, 27) === 1) return [P.cream, light + 0.7];
  const slot = mod(Math.floor(y / 27) + s, 3) === 1 && mod(y, 27) > 7 && mod(y, 27) < 20 && mod(y, 3) === 0;
  const across = mod(x + 5, 34);
  if (slot && across > 6 && across < 27) return [P.ink, 2];
  return [P.cream, light - (cloudy(x / 14, y / 12, s) > 0.62 ? 0.6 : 0)];
};

// wavy iron with rust
const iron = (paint, light) => (x, y, s) => {
  const u = mod(x, 4);
  if (mod(y, 21) === 20) return [paint, light - 1.8];
  if (cloudy(x / 6, y / 9, s) > 0.72) return [P.tile, 2.4 + [0.6, 0.2, -0.4, -0.9][u]];
  return [
    paint,
    light + [1, 0.4, -0.5, -1.2][u] - (hash(Math.floor(x / 4), Math.floor(y / 21), s) > 0.7 ? 0.5 : 0),
  ];
};

// round tiles in rows that overlap
export const tiles = (paint, light) => (x, y, s) => {
  const row = Math.floor(y / 4);
  const u = mod(x + (row & 1) * 3, 6);
  const v = mod(y, 4);
  if (v === 3 || (v === 2 && (u === 0 || u === 5))) return [paint, light - 2];
  return [
    paint,
    light + (v === 0 ? 0.7 : 0) + (hash(Math.floor((x + (row & 1) * 3) / 6), row, s) - 0.5) * 1.4,
  ];
};

export const STUFF = {
  timber: boards(P.wood, 4, 6),
  decking: boards(P.wood, 5, 4, true),
  slats: boards(P.teal, 1.9, 5, true),
  stone: blocks(P.metal, 3.7, 6, 10),
  slate: blocks(P.dusk, 3.2, 5, 9),
  brick,
  peach: plaster(P.cream, 4.6),
  clay: plaster(P.tile, 3.8),
  casing: casing(4.7),
  iron: iron(P.metal, 3.2),
  rock: blocks(P.rock, 4, 7, 11, 1.4),
};
