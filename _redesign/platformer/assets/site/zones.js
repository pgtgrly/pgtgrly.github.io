/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The rest of the desk, zone by zone. D is the desk, L the level. Everything a zone moves, it moves in tick().

import './pen.js';
import './route.js';
import './words.js';
import { loaded } from './faces.js';
import { metals } from './metal.js';

import { bio } from './bio.js';
import { studio } from './studio.js';
import { job } from './job.js';
import { pages } from './pages.js';
import { end } from './end.js';
await loaded;

export async function addZones(L, D, scene, { tall, soft }) {
  const { art, ledge, zone, boxed, zones } = L,
    P = (d, p) => (tall ? p : d);
  const topOf = (x0, x1, y) => [
    [x0, y],
    [x1, y],
  ];
  const { coin, clipG } = metals({ scene, ledge });
  bio({ L, D, scene, tall, ledge, zone, boxed, zones, P, coin, clipG });
  await new Promise((resolve) => requestAnimationFrame(resolve));
  studio({ L, D, scene, tall, soft, art, ledge, zone, boxed, P, topOf, coin });
  job({ L, D, scene, tall, art, ledge, zone, boxed, P, topOf });
  await new Promise((resolve) => requestAnimationFrame(resolve));
  pages({ L, D, scene, tall, art, ledge, zone, boxed, P, topOf, coin, clipG });
  end({ L, D, scene, tall, art, ledge, zone, boxed, P, topOf });
}
