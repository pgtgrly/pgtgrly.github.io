/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Hands work to a sculptor in the background, and does it here when the browser has no workers.
export function sculptor() {
  let worker = null,
    jobs = new Map(),
    id = 0;
  try {
    worker = new Worker(new URL('./sculpt.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => {
      jobs.get(data.id)?.done(data.m);
      jobs.delete(data.id);
    };
    worker.onerror = () => {
      const left = jobs;
      worker = null;
      jobs = new Map();
      for (const job of left.values()) job.here();
    };
  } catch {
    worker = null;
  }
  const sculpt = (name, args) =>
    new Promise((done) => {
      const here = () => import('./sculpt.js').then((m) => done(m.sculpt(name, args)));
      if (!worker) return here();
      jobs.set(++id, { done, here });
      worker.postMessage({ id, name, args });
    });
  return { sculpt, close: () => worker?.terminate() };
}
