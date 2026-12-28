/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A plain letter reel never needs a worker. Wait for the first
// sculpted pose, then use the same worker for the entire run.
export function sculptor() {
  let worker,
    id = 0;
  const jobs = new Map();
  const open = () => {
    try {
      worker = new Worker(new URL('./sculpt.js', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }) => {
        jobs.get(data.id)?.done(data.m);
        jobs.delete(data.id);
      };
      worker.onerror = () => {
        worker?.terminate();
        worker = null;
        for (const job of jobs.values()) job.here();
        jobs.clear();
      };
    } catch {
      worker = null;
    }
  };
  const sculpt = (name, args) =>
    new Promise((done, fail) => {
      const here = () => import('./sculpt.js').then((m) => m.sculpt(name, args)).then(done, fail);
      if (worker === undefined) open();
      if (!worker) return here();
      jobs.set(++id, { done, here });
      worker.postMessage({ id, name, args });
    });
  return { sculpt, close: () => worker?.terminate() };
}
