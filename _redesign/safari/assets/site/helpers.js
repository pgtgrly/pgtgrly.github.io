/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A few helpers in the background shape the animals, several at a time, and hand them over ready to be drawn (helper.js).
//
//   const hands = helpers();                 null where a page can't have any
//   const mesh = await hands.make(kind, fine);
//   hands.done                               how much of what was asked for is there, from 0 to 1
//   hands.rest();                            that was most of it: one of them stays, for whatever comes later
import { max, min } from './paintbox.js';

export function helpers() {
  const waiting = [],
    crew = [];
  let asked = 0,
    ready = 0;
  function next(one) {
    one.job = waiting.shift() ?? null;
    if (one.job) one.worker.postMessage({ kind: one.job.kind, fine: one.job.fine });
  }
  function lost(one) {
    one.worker.terminate();
    crew.splice(crew.indexOf(one), 1);
    one.job?.fail();
    if (!crew.length) for (const job of waiting.splice(0)) job.fail();
  }
  try {
    const many = min(3, max(1, (navigator.hardwareConcurrency || 2) >> 1));
    for (let i = 0; i < many; i++) {
      const one = {
        worker: new Worker(new URL('./helper.js', import.meta.url), { type: 'module' }),
        job: null,
      };
      one.worker.onmessage = ({ data }) => {
        ready++;
        one.job.tell(data);
        next(one);
      };
      one.worker.onerror = (e) => {
        e.preventDefault();
        lost(one);
      };
      crew.push(one);
    }
  } catch {
    if (!crew.length) return null;
  }
  return {
    make(kind, fine) {
      asked++;
      return new Promise((tell, fail) => {
        if (!crew.length) return fail();
        waiting.push({ kind, fine, tell, fail });
        const free = crew.find((one) => !one.job);
        if (free) next(free);
      });
    },
    get done() {
      return asked ? ready / asked : 1;
    },
    rest() {
      for (const one of crew.filter((c) => !c.job).slice(1)) {
        one.worker.terminate();
        crew.splice(crew.indexOf(one), 1);
      }
    },
  };
}
