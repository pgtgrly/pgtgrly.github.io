/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a scene needs later is made ahead of time: pictures painted, plates lit, the next place built. One job after the
// other, the nearest stop first, between two pictures. While the page is being scrolled only what is needed right here is made,
// one step at a time: somebody who never pauses should still find every place painted.
//
//   const next = ahead();
//   next.add(() => paint(horse), { at: 2 });     needed at the third stop. Gives a promise for what it returns
//   next.add(function* () { …; yield; … });      a long one can rest between its steps
//   next.go(u);                                  where the visitor is now
//   next.now((job) => job.at < 1);               do these at once: for a picture that is held still, or one that can't wait
//   await next.hurry((job) => job.at === 0);     one after the other as soon as can be: what the first picture needs
//
// A job that takes over 50 ms on a weak phone is too long. Cut it with `yield`.
import { whenIdle } from '../visible.js';

const QUIET = 170, // ms since the page last moved
  LATEST = 400, // ms that a job waits for an idle moment
  HERE = 0.7, // stops: what is nearer than this is made even while the page moves
  BREATH = 16; // ms at least between two steps then, and never less than the step before took

export function ahead() {
  const jobs = [];
  let here = 0,
    moved = -1e9,
    waiting = false,
    took = 0;
  addEventListener('scroll', () => (moved = performance.now()), { passive: true });

  function step(job) {
    try {
      if (!job.steps) {
        const out = job.work();
        if (typeof out?.next !== 'function') return finish(job, out);
        job.steps = out;
      }
      const { done, value } = job.steps.next();
      if (done) finish(job, value);
    } catch (error) {
      jobs.splice(jobs.indexOf(job), 1);
      job.fail(error);
    }
  }
  function finish(job, value) {
    jobs.splice(jobs.indexOf(job), 1);
    job.tell(value);
  }
  // the nearest first; of two that are as near, the one that is further down; then in the order they came in
  const far = (job) => Math.abs(job.at - here) + (job.at < here ? 0.3 : 0) + (job.steps ? -0.01 : 0);
  const nearest = () => jobs.reduce((a, b) => (far(b) < far(a) ? b : a));
  function wake() {
    if (waiting || !jobs.length) return;
    waiting = true;
    const quiet = performance.now() - moved;
    if (quiet < QUIET) {
      const needed = far(nearest()) < HERE;
      setTimeout(
        () => {
          waiting = false;
          if (needed && jobs.length) {
            const from = performance.now();
            step(nearest());
            took = performance.now() - from;
          }
          wake();
        },
        needed ? Math.max(BREATH, took) : QUIET - quiet,
      );
    } else
      whenIdle(
        () => {
          waiting = false;
          if (jobs.length && performance.now() - moved >= QUIET) step(nearest());
          wake();
        },
        { timeout: LATEST },
      );
  }
  return {
    add(work, { at = here } = {}) {
      return new Promise((tell, fail) => {
        jobs.push({ work, at, tell, fail });
        wake();
      });
    },
    go(u) {
      here = u;
    },
    // all of these before anything else, but with room for the page between two steps
    async hurry(which = () => true) {
      for (let job; (job = jobs.find(which));) {
        step(job);
        await new Promise((go) => setTimeout(go));
      }
    },
    // forget what is waiting: the window has another size, say
    clear() {
      jobs.length = 0;
    },
    now(which = () => true) {
      for (const job of jobs.filter(which)) while (jobs.includes(job)) step(job);
    },
    get left() {
      return jobs.length;
    },
  };
}
