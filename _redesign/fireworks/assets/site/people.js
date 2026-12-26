/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { pieces } from './crowd.js';
for (const m of pieces()) postMessage(m, [m.v.buffer, m.i.buffer]);
postMessage(null);
