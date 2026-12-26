/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the book sounds like: the tune, and paper.
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

export const sound = new Sound(plan);
