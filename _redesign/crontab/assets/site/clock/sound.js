/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The clock's sounds. tune.js says what they are.
import { Sound } from '../sound/sound.js';
import { plan } from '../tune.js';
import { band } from './page.js';
import { clamp } from '../kit/shape.js';

const sound = band ? null : new Sound(plan);
export const play = (what, o) => sound?.play(what, o);
export const mood = (stop) => sound?.mood(stop);
// a thing in the scene sounds from where it is
export const playAt = (what, x, o = {}) => play(what, { pan: clamp(x / 9, -0.7, 0.7), ...o });
