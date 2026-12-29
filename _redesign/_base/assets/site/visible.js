/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// On small machines leave time between idle draws. Never defer the first
// frame after an input, even if several layers share the same page.
const inputs = ['scroll', 'pointerdown', 'pointerup', 'click', 'keydown', 'focusin', 'app-shown'];
const capture = { passive: true, capture: true };
let layers = 0,
  input = 0;
function wake() {
  input++;
}
export function frameBudget() {
  if (!document.documentElement?.hasAttribute('data-low-power')) return;
  layers++;
  if (layers === 1) for (const name of inputs) document.addEventListener(name, wake, capture);
  let seen = -1,
    released = false;
  return {
    due(now, last) {
      if (seen === input && last != null && now >= last && now - last < 30) return false;
      seen = input;
      return true;
    },
    release() {
      if (released) return;
      released = true;
      layers--;
      if (layers === 0) for (const name of inputs) document.removeEventListener(name, wake, capture);
    },
  };
}

// A running scene owns one animation frame or timer. Cancel it when leaving the
// tab, then reset the scene's clock before the first frame back. A narrow
// strip on an article can also rest while it is outside the viewport.
export function whileVisible(step, { resume, pause, target, interval = 0, signal } = {}) {
  let pending = null;
  let stopped = false,
    running = false;
  let watching, budget, last;
  let inView = true;
  function stop() {
    if (stopped) return;
    stopped = true;
    signal?.removeEventListener('abort', stop);
    document.removeEventListener('visibilitychange', change);
    watching?.disconnect();
    budget?.release();
    cancel();
  }
  function cancel() {
    if (pending !== null) {
      if (interval) clearTimeout(pending);
      else cancelAnimationFrame(pending);
      pending = null;
    }
    if (running) {
      running = false;
      pause?.();
    }
  }
  function queue(callback) {
    if (stopped || pending !== null || document.hidden || !inView) return;
    pending = interval
      ? setTimeout(() => callback(performance.now()), interval)
      : requestAnimationFrame(callback);
  }
  function change() {
    if (document.hidden || !inView) return cancel();
    queue(first);
  }
  function first(time) {
    frame(time, true);
  }
  function frame(time, starting = false) {
    pending = null;
    if (stopped || document.hidden || !inView) return;
    try {
      if (starting) {
        running = true;
        resume?.(time);
      }
      if (!stopped && (!budget || budget.due(time, starting ? null : last))) {
        last = time;
        if (step(time) === false) return stop();
      }
    } catch (error) {
      stop();
      throw error;
    }
    queue(frame);
  }
  if (signal?.aborted) return stop;
  if (!interval) budget = frameBudget();
  signal?.addEventListener('abort', stop, { once: true });
  document.addEventListener('visibilitychange', change);
  if (target && 'IntersectionObserver' in window) {
    watching = new IntersectionObserver(
      (entries) => {
        inView = entries[entries.length - 1].isIntersecting;
        change();
      },
      { rootMargin: '64px 0px' },
    );
    watching.observe(target);
  }
  change();
  return stop;
}
// Yield between batches of work if the visitor left the page.
export function whenVisible(signal) {
  if (!document.hidden || signal?.aborted) return Promise.resolve();
  return new Promise((resolve) => {
    const change = () => {
      if (document.hidden && !signal?.aborted) return;
      document.removeEventListener('visibilitychange', change);
      signal?.removeEventListener('abort', change);
      resolve();
    };
    signal?.addEventListener('abort', change, { once: true });
    document.addEventListener('visibilitychange', change);
  });
}
// One optional piece of work, such as painting the next plate in a book.
// A tab can have plenty of idle time while nobody is reading it.
export function whenIdle(work, { timeout, fallback = 60, signal } = {}) {
  if (signal?.aborted) return;
  let idle, timer;
  function cancel() {
    document.removeEventListener('visibilitychange', resume);
    if (idle !== undefined) window.cancelIdleCallback(idle);
    if (timer !== undefined) clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
  function resume() {
    if (document.hidden) return;
    document.removeEventListener('visibilitychange', resume);
    request();
  }
  function request() {
    if (document.hidden) document.addEventListener('visibilitychange', resume);
    else if (window.requestIdleCallback)
      idle = window.requestIdleCallback(ready, timeout ? { timeout } : undefined);
    else timer = setTimeout(ready, fallback);
  }
  function ready() {
    timer = idle = undefined;
    if (signal?.aborted) return;
    if (document.hidden) return request();
    signal?.removeEventListener('abort', cancel);
    work();
  }
  signal?.addEventListener('abort', cancel, { once: true });
  request();
}
