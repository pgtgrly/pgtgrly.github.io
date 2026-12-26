/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Orders sets from the workshop, which models them in the background, two at a time.
import { refine, unpack } from './unpack.js';

const ROUGH = 2.2; // how much coarser a rough model is
const line = [],
  benches = [];
let coarse = 1.35;

function next() {
  for (const bench of benches) {
    if (bench.job || !line.length) continue;
    if (line[0].k === 1 && benches.some((b) => b.job && b.job.k > 1)) return; // somebody is waiting for that one: leave it all the room
    bench.job = line.shift();
    const { name, more, k } = bench.job;
    bench.worker.postMessage({ name, more, k: coarse * k });
  }
}
const send = (name, more, k, first) =>
  new Promise((done, fail) => {
    line[first ? 'unshift' : 'push']({ name, more, k, done, fail });
    next();
  });
export const workshop = {
  start(k) {
    coarse = k;
    for (let i = 0; i < 2; i++) {
      const bench = {
        worker: new Worker(new URL('../make/worker.js', import.meta.url), { type: 'module' }),
        job: null,
      };
      const over = (how, what) => {
        const { job } = bench;
        bench.job = null;
        job?.[how](what);
        next();
      };
      bench.worker.onmessage = ({ data }) => over('done', data.set);
      bench.worker.onerror = (e) => {
        console.info('The workshop could not make', bench.job?.name, e.message);
        over('fail', e);
      };
      benches.push(bench);
    }
  },
  // a set by its name, or the two puppets
  order: (name, more) => send(name, more, 1).then(unpack),
  // the same for somebody who is waiting: a rough model at once, and better() when its pieces have been changed for finished ones
  async rush(name, more, better) {
    const rough = send(name, more, ROUGH, true),
      fine = send(name, more, 1),
      root = unpack(await rough);
    fine.then((set) => better(refine(root, set)));
    return root;
  },
};
