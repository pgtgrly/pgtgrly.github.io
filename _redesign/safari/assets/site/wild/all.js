/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everybody who lives here: the name, the bones and gaits, how to make the model, and from which stop on they are needed (and
// for the two in the basket, where again). `fine` is the size of a triangle, 1 at the light level. And what lies about.
import * as elephant from './elephant.js';
import * as giraffe from './giraffe.js';
import * as zebra from './zebra.js';
import * as gnu from './gnu.js';
import * as impala from './impala.js';
import * as lion from './lion.js';
import * as croc from './croc.js';
import * as egret from './egret.js';
import * as hippo from './hippo.js';
import * as jeep from './jeep.js';
import * as tree from './tree.js';
import { botch, fetch, fizz } from './crew.js';
import { bough, log, dung, beetle, ring, horns, tower, rope, searchlight } from './props.js';
import { mound } from '../mounds.js';

export const kinds = (fine) => [
  ['elephant', { ...elephant, head: 2.6, long: 5.8 }, () => elephant.model(0.125 * fine), 0.3],
  ['giant', { ...elephant, head: 2.6, long: 5.8 }, () => elephant.model(0.082 * fine), 2.9],
  ['tree', tree, () => tree.model(0.27 * fine), 0.3],
  ['far tree', tree, () => tree.model(0.5, 0.3), 0],
  ['zebra', zebra, () => zebra.model(0.068 * fine), 0.2],
  ['impala', impala, () => impala.model(0.05 * fine), 0.9],
  ['giraffe', giraffe, () => giraffe.model(0.105 * fine), 0.4],
  ['gnu', gnu, () => gnu.model(0.07 * fine), 0.1],
  ['hippo', hippo, () => hippo.model(0.075 * fine), 1.1],
  ['croc', croc, () => croc.model(0.08 * fine), 1.4],
  ['jeep', jeep, () => jeep.model(), 1.3],
  ['botch', botch, () => botch.model(), 0.02, 4],
  ['fetch', fetch, () => fetch.model(), 0.02, 4],
  ['egret', egret, () => egret.model(), 1.7],
  ['fizz', fizz, () => fizz.model(), 1.8],
  ['leopard', lion, () => lion.leopard(0.06 * fine), 2.35],
  ['bough', { bones: [[-1, 0, 0, 0]], pose: (a) => a.fill(0), long: 5, head: 0, gait: 1, pace: 0 }, bough, 2.35], // prettier-ignore
  ['lioness', lion, () => lion.lioness(0.062 * fine), 1.9],
  ['lion', lion, () => lion.model(0.055 * fine), 2.6],
];

// what the games are played with, and what belongs to the balloon
export const THINGS = {
  log,
  dung,
  beetle,
  ring,
  tower,
  horns: () => horns(0, 0.36 * 2.2),
  runner: () => gnu.model(0.16),
  rope,
  searchlight,
};
const LETTER = 'letter ';

// how to make whatever has a name: an animal, a thing, or a letter of red earth
export function maker(name, fine) {
  if (name.startsWith(LETTER)) return () => mound(name.slice(LETTER.length), 0.42);
  return THINGS[name] ?? kinds(fine).find(([kind]) => kind === name)[2];
}
