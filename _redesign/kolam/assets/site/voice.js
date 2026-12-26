/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sounds of the yard, and the one that has to hold itself back: flour runs out all the time.
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

export const sound = new Sound(plan);
export const noises = {
  // how much has just run out, in metres
  pour: (metres) => sound.play('pour', { gain: Math.min(1, 0.3 + metres * 14), gap: 0.09 }),
};
