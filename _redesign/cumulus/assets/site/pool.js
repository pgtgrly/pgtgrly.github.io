/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sums that would hold up the page are done beside it, by one or two workers. What is asked for first is done first.
const MOST = 2;

export class Pool {
  constructor() {
    this.many = Math.min(MOST, Math.max(1, (navigator.hardwareConcurrency || 2) - 1));
    this.active = 0;
    this.queue = [];
    this.workers = new Map();
    this.waiting = [];
    this.grids = 0;
  }
  // Baking needs several large grids. Do not keep the workers' heaps
  // resident for the rest of the visit. A later turn can start one anew.
  launch() {
    const worker = new Worker(new URL('./cloud/bake.js', import.meta.url), { type: 'module' });
    this.active++;
    let job;
    const next = () => {
      if (this.failed) return;
      // A grid can be several megabytes. Keep just a few waiting to be
      // uploaded, even if the browser stops drawing in another tab.
      if (this.queue[0]?.what === 'cloud' && this.grids >= 2 * this.many) {
        this.waiting.push(next);
        return;
      }
      job = this.queue.shift();
      if (!job) {
        this.active--;
        this.workers.delete(worker);
        worker.terminate();
        return;
      }
      this.workers.set(worker, job);
      worker.postMessage({ what: job.what, ...job.rest });
    };
    worker.addEventListener('error', (e) => {
      e.preventDefault();
      this.close(new Error(e.message));
    });
    worker.addEventListener('message', ({ data }) => {
      if (job.what === 'cloud') this.grids++;
      this.workers.set(worker, null);
      job.done(data);
      next();
    });
    next();
  }

  uploaded(count) {
    if (!count) return;
    this.grids -= count;
    for (const resume of this.waiting.splice(0)) resume();
  }

  close(reason) {
    this.failed = reason;
    for (const [worker, job] of this.workers) {
      worker.terminate();
      job?.fail(reason);
    }
    this.active = 0;
    this.workers.clear();
    this.waiting.length = 0;
    for (const job of this.queue.splice(0)) job.fail(reason);
  }

  /** what: one of the jobs in cloud/bake.js; rest: what it needs. */
  ask(what, rest = {}) {
    return new Promise((done, fail) => {
      if (this.failed) return fail(this.failed);
      this.queue.push({ what, rest, done, fail });
      if (this.active < this.many) this.launch();
    });
  }
}
