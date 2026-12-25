import { pieces } from './crowd.js';
for (const m of pieces()) postMessage(m, [m.v.buffer, m.i.buffer]);
postMessage(null);
