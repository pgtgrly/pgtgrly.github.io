/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The heavy lifting, done away from the page: the letters of the title, the bar, the level with its lamps, and, where there is no
   graphics card, the photographs too. Everything goes back as plain data. */
import { Fire, plate } from './title.js';
import { bar } from './bar.js';
import { level } from './level.js';
import { pack } from './ground.js';
import { shoot } from './clay.js';
import { build } from './cast.js';
export function make(q) {
  if (q.what === 'title')
    return {
      first: plate('PRANAV', q.a, q.oa),
      last: plate('GARG', q.b, q.ob),
      fire: Fire.warm(q.w, q.h),
    };
  if (q.what === 'bar') return bar(q.w, q.h, { face: q.face });
  if (q.what === 'level') return pack(level());
  if (q.what === 'photo') return shoot(build(q.job), q.job.shot);
}
if (typeof WorkerGlobalScope !== 'undefined')
  self.onmessage = (e) => {
    const { id, ...q } = e.data;
    const out = make(q);
    // Only transfer newly computed pictures. Room materials are shared
    // with the next commission and must stay attached in this worker.
    const fresh =
      q.what === 'level'
        ? [out.map.lm, out.map.lt]
        : q.what === 'title'
          ? [out.first.d, out.first.top, out.last.d, out.last.top, out.fire.d]
          : [out.d];
    self.postMessage(
      { id, out },
      fresh.map((array) => array.buffer),
    );
  };
