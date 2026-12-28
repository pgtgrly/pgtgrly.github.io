/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A running scene owns one animation frame or timer. Cancel it when leaving the
// tab, then reset the scene's clock before the first frame back. A narrow
// strip on an article can also rest while it is outside the viewport.
export function whileVisible(step, { resume, pause, target, interval = 0, signal } = {}) {
  let pending = null;
  let stopped = false,
    running = false;
  let watching;
  let inView = true;
  function stop() {
    if (stopped) return;
    stopped = true;
    signal?.removeEventListener('abort', stop);
    document.removeEventListener('visibilitychange', change);
    watching?.disconnect();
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
      if (!stopped && step(time) === false) return stop();
    } catch (error) {
      stop();
      throw error;
    }
    queue(frame);
  }
  if (signal?.aborted) return stop;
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
export function whenVisible() {
  if (!document.hidden) return Promise.resolve();
  return new Promise((resolve) => {
    const change = () => {
      if (document.hidden) return;
      document.removeEventListener('visibilitychange', change);
      resolve();
    };
    document.addEventListener('visibilitychange', change);
  });
}
// One optional piece of work, such as painting the next plate in a book.
// A tab can have plenty of idle time while nobody is reading it.
export function whenIdle(work, { timeout, fallback = 60 } = {}) {
  function request() {
    if (document.hidden) return whenVisible().then(request);
    if (window.requestIdleCallback) window.requestIdleCallback(ready, timeout ? { timeout } : undefined);
    else setTimeout(ready, fallback);
  }
  function ready() {
    if (document.hidden) request();
    else work();
  }
  request();
}
