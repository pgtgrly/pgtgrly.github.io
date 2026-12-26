/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The heavy lifting, done away from the page: the letters of the title, the bar, the level with its lamps, and, where there is no
   graphics card, the photographs too. Everything goes back as plain data. */
import { plate } from './title.js';
import { bar } from './bar.js';
import { level } from './level.js';
import { pack } from './ground.js';
import { shoot } from './clay.js';
import { build } from './cast.js';
export function make(q) {
  if (q.what === 'title') return { first: plate('PRANAV', q.a, q.oa), last: plate('GARG', q.b, q.ob) };
  if (q.what === 'bar') return bar(q.w, q.h, { face: q.face });
  if (q.what === 'level') return pack(level());
  if (q.what === 'photo') return shoot(build(q.job), q.job.shot);
}
if (typeof WorkerGlobalScope !== 'undefined')
  self.onmessage = (e) => {
    const { id, ...q } = e.data;
    self.postMessage({ id, out: make(q) });
  };
