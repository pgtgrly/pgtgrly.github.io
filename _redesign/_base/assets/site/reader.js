/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Before a flat page becomes a scene, remember the section nearest the upper third of the window.
// Restore once after measuring the new layout. A scene with fixed labels supplies its own scroll map.
export function bookmark(selector = '.stop') {
  if (scrollY < 2 || new URLSearchParams(location.search).has('u')) return () => {};
  const stops = [...document.querySelectorAll(selector)];
  const line = innerHeight / 3;
  const parts = stops.map((element, index) => {
    const { top, bottom, height } = element.getBoundingClientRect();
    return { element, top, height, index, distance: Math.max(top - line, line - bottom, 0) };
  });
  const here = parts.filter((p) => p.height > 0).sort((a, b) => a.distance - b.distance)[0];
  if (!here) return () => {};
  const { element, top, index } = here;
  let moved = false;
  const cancel = () => (moved = true);
  const inputs = ['touchstart', 'wheel', 'keydown', 'pointerdown'];
  for (const type of inputs) addEventListener(type, cancel, { passive: true, once: true });
  return (map) => {
    for (const type of inputs) removeEventListener(type, cancel);
    if (moved || !element.isConnected) return;
    moved = true;
    if (map) return map(index, element);
    const box = element.getBoundingClientRect();
    const y = box.top + scrollY;
    // A travelling section has extra space before its words settle into reading position.
    const lead = Math.max(0, box.height - innerHeight) * 0.5;
    scrollTo({ top: y + (lead || -top), behavior: 'instant' });
  };
}

// For worlds that must rebuild on a change of orientation. A browser can
// restore the scroll offset but not the page of a book at a new type size.
const key = 'remix-restarting-place';
export function onRestart(read) {
  const here = document.documentElement.dataset.look;
  if (!here) return () => {};
  document.addEventListener('world-restarting', () => {
    try {
      const at = read();
      if (Number.isFinite(at)) sessionStorage.setItem(key, JSON.stringify({ here, at, time: Date.now() }));
    } catch {
      /* Storage may be disabled. */
    }
  });
  let was;
  try {
    was = JSON.parse(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
  } catch {
    /* Leave the browser's own position alone. */
  }
  if (
    !Number.isFinite(was?.at) ||
    was.here !== here ||
    Date.now() - was.time > 120000 ||
    performance.getEntriesByType?.('navigation')[0]?.type !== 'reload'
  )
    return () => {};
  // Once reading has resumed, no late arrival of a font or a shader can
  // move the visitor. The saved place has exactly one chance to be used.
  const listening = new AbortController();
  const stop = () => listening.abort();
  for (const name of ['pointerdown', 'touchstart', 'wheel', 'keydown'])
    addEventListener(name, stop, { passive: true, capture: true, signal: listening.signal });
  return (go) => {
    if (listening.signal.aborted) return;
    stop();
    go(was.at);
  };
}
