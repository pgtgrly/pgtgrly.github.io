// What the book sounds like: the tune, and paper.
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

export const sound = new Sound(plan);
