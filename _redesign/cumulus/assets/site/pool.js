/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sums that would hold up the page are done beside it, by one or two workers. What is asked for first is done first.
const MOST = 2;

export class Pool {
  constructor() {
    const many = Math.min(MOST, Math.max(1, (navigator.hardwareConcurrency || 2) - 1));
    this.queue = [];
    this.free = [];
    for (let i = 0; i < many; i++) {
      const worker = new Worker(new URL('./cloud/bake.js', import.meta.url), { type: 'module' });
      worker.addEventListener('error', (e) => console.error('worker', e.message, e.filename, e.lineno));
      worker.addEventListener('message', ({ data }) => {
        const { done } = worker.job;
        this.free.push(worker);
        this.next();
        done(data);
      });
      this.free.push(worker);
    }
  }

  /** what: one of the jobs in cloud/bake.js; rest: what it needs. */
  ask(what, rest = {}) {
    return new Promise((done) => {
      this.queue.push({ what, rest, done });
      this.next();
    });
  }

  next() {
    if (!this.queue.length || !this.free.length) return;
    const worker = this.free.shift();
    worker.job = this.queue.shift();
    worker.postMessage({ what: worker.job.what, ...worker.job.rest });
  }
}
