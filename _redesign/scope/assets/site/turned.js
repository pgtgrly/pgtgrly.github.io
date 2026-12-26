/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things turned on a lathe. The profiles of this box are read from the top down.
import { turn as lathe } from './kit/geo.js';

export const turn = (p, n) => lathe(p.slice().reverse(), n);
