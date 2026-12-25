// Things turned on a lathe. The profiles of this box are read from the top down.
import { turn as lathe } from './kit/geo.js';

export const turn = (p, n) => lathe(p.slice().reverse(), n);
