/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sums that would hold up the page are done beside it, by one or two workers. What is asked for first is done first.
const MOST = 2;

export class Pool {
  constructor() {
    this.many = Math.min(MOST, Math.max(1, (navigator.hardwareConcurrency || 2) - 1));
    this.active = 0;
    this.queue = [];
  }
  // Baking needs several large grids. Do not keep the workers' heaps
  // resident for the rest of the visit. A later turn can start one anew.
  launch() {
    const worker = new Worker(new URL('./cloud/bake.js', import.meta.url), { type: 'module' });
    this.active++;
    let job;
    const next = () => {
      job = this.queue.shift();
      if (!job) {
        this.active--;
        worker.terminate();
        return;
      }
      worker.postMessage({ what: job.what, ...job.rest });
    };
    worker.addEventListener('error', (e) => {
      this.active--;
      worker.terminate();
      job.fail(new Error(e.message));
      if (this.queue.length) this.launch();
    });
    worker.addEventListener('message', ({ data }) => {
      job.done(data);
      next();
    });
    next();
  }

  /** what: one of the jobs in cloud/bake.js; rest: what it needs. */
  ask(what, rest = {}) {
    return new Promise((done, fail) => {
      this.queue.push({ what, rest, done, fail });
      if (this.active < this.many) this.launch();
    });
  }
}
