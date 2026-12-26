/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The shots in order. uses: what they share. burn: how many steps of fire to run before the first picture
import { Name } from './name.js';
import { Egg } from './egg.js';
import { Plate } from './plate.js';
import { Toss } from './toss.js';
import { Studio } from './studio.js';
import { Talks } from './talks.js';
import { Writing } from './writing.js';
import { End } from './end.js';

export const SHOTS = [
  { Make: Name, uses: ['back', 'bulbs', 'wok', 'fire', 'noodles'], burn: 150 },
  { Make: Egg, uses: ['back', 'bulbs', 'wok', 'fire'], burn: 150 },
  { Make: Plate, uses: ['back', 'bulbs'] },
  { Make: Toss, uses: ['back', 'bulbs', 'wok', 'fire', 'noodles'], burn: 150 },
  { Make: Studio, uses: ['back', 'bulbs', 'noodles'] },
  { Make: Talks, uses: ['back', 'bulbs', 'noodles'] },
  { Make: Writing, uses: ['back', 'bulbs', 'fire'], burn: 150 },
  { Make: End, uses: ['back', 'noodles'] },
];
