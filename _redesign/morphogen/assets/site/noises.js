// What it sounds like here. The tune and every noise are in tune.js; this is the page's one player of them.
import { plan } from './tune.js';
import { Sound } from './sound/sound.js';

export const sound = new Sound(plan);
