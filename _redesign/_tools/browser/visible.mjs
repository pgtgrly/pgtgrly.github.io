/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Run with node _redesign/_tools/browser/visible.mjs. A clock we can
// advance by hand makes a minute in another tab just one test step.
import { strict as assert } from 'node:assert';
import { getEventListeners } from 'node:events';
import { frameBudget, whenIdle, whenVisible, whileVisible } from '../../_base/assets/site/visible.js';

const page = new EventTarget();
function show(visible) {
  page.hidden = !visible;
  page.dispatchEvent(new Event('visibilitychange'));
}
const listeners = () => getEventListeners(page, 'visibilitychange').length;

let sequence = 0;
const jobs = new Map();
function schedule(run, after = 0) {
  const id = sequence++; // zero can be a valid frame identifier
  jobs.set(id, { run, after });
  return id;
}
function advance(time, delay = 0) {
  assert.equal(jobs.size, 1);
  const [[id, job]] = jobs;
  assert.equal(job.after, delay);
  jobs.delete(id);
  job.run(time);
}

let scroll,
  disconnects = 0;
const strip = {};
class Observer {
  constructor(notify) {
    scroll = (...states) => notify(states.map((isIntersecting) => ({ isIntersecting })));
  }
  observe(element) {
    assert.equal(element, strip);
  }
  disconnect() {
    disconnects++;
  }
}
const original = Object.getOwnPropertyDescriptors(globalThis);
const replacements = {
  window: { IntersectionObserver: Observer },
  document: page,
  IntersectionObserver: Observer,
  requestAnimationFrame: schedule,
  setTimeout: schedule,
  cancelAnimationFrame: (id) => jobs.delete(id),
  clearTimeout: (id) => jobs.delete(id),
};
try {
  Object.assign(globalThis, replacements);
  let start,
    resumes = 0,
    pauses = 0;
  const times = [];
  const stop = whileVisible((now) => times.push(now - start), {
    target: strip,
    pause() {
      pauses++;
    },
    resume(now) {
      start = now;
      resumes++;
    },
  });
  assert.equal(listeners(), 1);
  show(false);
  assert.equal(jobs.size, 0);
  scroll(true);
  assert.equal(jobs.size, 0);
  show(true);
  show(true);
  advance(40);
  advance(56);
  scroll(true, false);
  show(false);
  show(true);
  assert.equal(jobs.size, 0);
  scroll(true);
  advance(60200);
  advance(60216);
  assert.deepEqual(times, [0, 16, 0, 16]);
  assert.equal(resumes, 2);
  assert.equal(pauses, 1);
  stop();
  stop();
  assert.equal(jobs.size, 0);
  assert.equal(listeners(), 0);
  assert.equal(disconnects, 1);
  assert.equal(pauses, 2);

  show(false);
  let ticks = 0;
  whileVisible(() => ++ticks < 2, { interval: 120 });
  assert.equal(jobs.size, 0);
  show(true);
  advance(70000, 120);
  show(false);
  assert.equal(jobs.size, 0);
  show(true);
  advance(80000, 120);
  assert.equal(jobs.size, 0);
  assert.equal(listeners(), 0);

  const signal = AbortSignal.abort();
  whileVisible(() => assert.fail(), { signal });
  const scope = new AbortController();
  whileVisible(() => scope.abort(), { signal: scope.signal });
  advance(82000);
  assert.equal(jobs.size, 0);
  assert.equal(listeners(), 0);
  assert.equal(getEventListeners(scope.signal, 'abort').length, 0);
  whileVisible(() => {
    throw new Error('draw failed');
  });
  assert.throws(() => advance(83000), /draw failed/);
  assert.equal(listeners(), 0);

  show(false);
  let awake = false;
  const next = whenVisible().then(() => (awake = true));
  show(false);
  await Promise.resolve();
  assert.equal(awake, false);
  assert.equal(listeners(), 1);
  show(true);
  await next;
  assert.equal(awake, true);
  await whenVisible();
  assert.equal(listeners(), 0);
  assert.equal(jobs.size, 0);
  // A lost scene can release a hidden import without waiting for a new tab visit.
  show(false);
  const scene = new AbortController();
  const waiting = whenVisible(scene.signal);
  assert.equal(listeners(), 1);
  scene.abort();
  await waiting;
  await whenVisible(scene.signal);
  assert.equal(listeners(), 0);
  assert.equal(getEventListeners(scene.signal, 'abort').length, 0);
  show(true);
  // Becoming hidden while waiting for idle time cannot start optional work.
  const done = [];
  whenIdle(() => done.push('timer'));
  show(false);
  advance(84500, 60);
  assert.equal(listeners(), 1);
  assert.deepEqual(done, []);
  show(true);
  await Promise.resolve();
  advance(84600, 60);
  assert.deepEqual(done, ['timer']);
  window.requestIdleCallback = function (ready, options) {
    assert.equal(this, window);
    assert.equal(options.timeout, 700);
    return schedule(ready);
  };
  window.cancelIdleCallback = (id) => jobs.delete(id);
  show(false);
  whenIdle(() => done.push('idle'), { timeout: 700 });
  assert.equal(jobs.size, 0);
  show(true);
  await Promise.resolve();
  advance(85000);
  assert.deepEqual(done, ['timer', 'idle']);
  assert.equal(listeners(), 0);
  assert.equal(jobs.size, 0);
  // A lost scene can cancel a queued upgrade even while the tab is away.
  const pending = new AbortController();
  whenIdle(assert.fail, { timeout: 700, signal: pending.signal });
  assert.equal(jobs.size, 1);
  pending.abort();
  assert.equal(jobs.size, 0);
  const away = new AbortController();
  show(false);
  whenIdle(assert.fail, { signal: away.signal });
  assert.equal(listeners(), 1);
  away.abort();
  assert.equal(listeners(), 0);
  show(true);
  delete window.requestIdleCallback;
  const fallback = new AbortController();
  whenIdle(assert.fail, { signal: fallback.signal });
  fallback.abort();
  assert.equal(jobs.size, 0);
  const finished = new AbortController();
  whenIdle(() => done.push('complete'), { signal: finished.signal });
  advance(87000, 60);
  assert.equal(getEventListeners(finished.signal, 'abort').length, 0);
  assert.equal(done.at(-1), 'complete');

  // A low-power page still gets the next refresh on every input. A second
  // layer shares the listeners and can consume the same input independently.
  assert.equal(frameBudget(), undefined);
  page.documentElement = { hasAttribute: (name) => name === 'data-low-power' };
  const events = ['scroll', 'pointerdown', 'pointerup', 'click', 'keydown', 'focusin', 'app-shown'];
  const watching = (n) => {
    for (const name of events) assert.equal(getEventListeners(page, name).length, n);
  };
  for (const hz of [60, 90, 120, 144]) {
    const cost = frameBudget();
    let last,
      frames = 0;
    for (let i = 0; i < hz; i++) {
      const now = (i * 1000) / hz;
      if (!cost.due(now, last)) continue;
      last = now;
      frames++;
    }
    assert.ok(frames >= 29 && frames <= 30);
    cost.release();
    watching(0);
  }
  const idle = [];
  const close = whileVisible((time) => idle.push(time));
  advance(90000);
  advance(90016);
  advance(90033);
  advance(90049);
  assert.deepEqual(idle, [90000, 90033]);
  const other = frameBudget();
  assert.equal(other.due(90033), true);
  assert.equal(other.due(90047, 90033), false);
  watching(1);
  let now = 90049;
  for (const name of events) {
    page.dispatchEvent(new Event(name));
    advance(++now);
    assert.equal(idle.at(-1), now);
    assert.equal(other.due(now, now - 1), true);
    assert.equal(other.due(now + 1, now), false);
  }
  advance(now + 1);
  assert.equal(idle.at(-1), now);
  show(false);
  assert.equal(jobs.size, 0);
  show(true);
  advance(now + 2);
  assert.equal(idle.at(-1), now + 2);
  advance(5);
  assert.equal(idle.at(-1), 5);
  close();
  close();
  watching(1);
  other.release();
  other.release();
  watching(0);
  const fire = new AbortController();
  whileVisible(() => {}, { signal: fire.signal });
  fire.abort();
  watching(0);
  whileVisible(() => false, { interval: 16 });
  watching(0);
  advance(93000, 16);
  assert.equal(jobs.size, 0);
  assert.equal(listeners(), 0);
  console.log('Passed tab, strip, timer, clock, input, idle-rate, cancellation and cleanup checks.');
} finally {
  for (const key of Object.keys(replacements)) {
    if (original[key]) Object.defineProperty(globalThis, key, original[key]);
    else delete globalThis[key];
  }
}
