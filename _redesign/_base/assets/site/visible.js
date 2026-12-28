/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A running scene owns one animation frame. Cancel it when leaving the
// tab, then reset the scene's clock before the first frame back. A narrow
// strip on an article can also rest while it is outside the viewport.
export function whileVisible(step, { resume, target } = {}) {
  let pending = null;
  let stopped = false;
  let watching;
  let inView = true;
  function stop() {
    stopped = true;
    document.removeEventListener('visibilitychange', change);
    watching?.disconnect();
    cancel();
  }
  function cancel() {
    if (pending !== null) cancelAnimationFrame(pending);
    pending = null;
  }
  function change() {
    if (document.hidden || !inView) return cancel();
    if (!stopped && pending === null) pending = requestAnimationFrame(first);
  }
  function first(time) {
    resume?.(time);
    frame(time);
  }
  function frame(time) {
    pending = null;
    if (stopped || document.hidden || !inView) return;
    if (step(time) === false) return stop();
    if (!stopped && pending === null) pending = requestAnimationFrame(frame);
  }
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
