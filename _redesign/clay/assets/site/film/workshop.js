/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One modelling bench for the set and one for its cast. Keep the benches
// while the visitor is travelling between shots, then release their heaps.
import { refine, unpack } from './unpack.js';

const ROUGH = 2.2;
const line = [],
  benches = [];
let coarse = 1.35,
  local = false;

function close(bench) {
  clearTimeout(bench.idle);
  bench.worker?.terminate();
  bench.worker = null;
}
function finish(bench, key, value) {
  const job = bench.job;
  bench.job = null;
  job[key](value);
  if (bench.worker) bench.idle = setTimeout(() => close(bench), 15000);
  next();
}
async function here(bench) {
  try {
    // A browser that blocks module workers can still make one set at a
    // time on the page. Let the captions through before modelling.
    await new Promise(requestAnimationFrame);
    const { makeSet } = await import('../make/worker.js');
    const { set } = await makeSet(bench.job.request);
    finish(bench, 'done', set);
  } catch (error) {
    finish(bench, 'fail', error);
  }
}
function fallback(bench) {
  local = true;
  close(bench);
  if (bench.job) here(bench);
}
function assign(bench) {
  clearTimeout(bench.idle);
  if (local) return here(bench);
  try {
    if (!bench.worker) {
      const w = new Worker(new URL('../make/worker.js', import.meta.url), { type: 'module' });
      bench.worker = w;
      w.onmessage = ({ data }) => {
        if (data.error) finish(bench, 'fail', new Error(data.error));
        else finish(bench, 'done', data.set);
      };
      w.onerror = (e) => {
        e.preventDefault();
        if (bench.worker === w) fallback(bench);
      };
      w.onmessageerror = () => bench.worker === w && fallback(bench);
    }
    bench.worker.postMessage(bench.job.request);
  } catch {
    fallback(bench);
  }
}
function next() {
  for (const bench of benches) {
    if (bench.job || !line.length) continue;
    if (local && benches.some((b) => b.job)) return;
    // The rough shot must not queue behind a refinement.
    if (!line[0].rough && benches.some((b) => b.job?.rough)) return;
    bench.job = line.shift();
    assign(bench);
  }
}
function send(name, more, rough = false) {
  return new Promise((done, fail) => {
    const request = { name, more, k: coarse * (rough ? ROUGH : 1) };
    line[rough ? 'unshift' : 'push']({ request, rough, done, fail });
    next();
  });
}
export const workshop = {
  start(k) {
    coarse = k;
    if (!benches.length) benches.push({}, {});
  },
  order: (name, more) => send(name, more).then(unpack),
  async rush(name, more, better) {
    const root = unpack(await send(name, more, true));
    if (!local)
      send(name, more)
        .then((set) => {
          if (!root.userData.discarded) better(refine(root, set));
        })
        .catch(() => {}); // The rough model remains usable on a failed second pass.
    return root;
  },
};
