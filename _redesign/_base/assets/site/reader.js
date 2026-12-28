/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The selector works while fonts and illustrations are still in flight.
// On a touch device the last button need not have received focus.
export function readingApp(onscreen = true, section = document) {
  const focused = document.activeElement?.closest('.apps-nav button, .app[data-on] a');
  const next =
    (focused && section.contains(focused) && focused) ||
    (document.documentElement.hasAttribute('data-other-app') &&
      section.querySelector('.apps-nav [data-step="1"]'));
  if (!next) return;
  if (!onscreen) return next;
  const r = next.getBoundingClientRect();
  if (r.width && r.height && r.top + r.height / 2 > 0 && r.top + r.height / 2 < innerHeight) return next;
}

function inReach(target, control, link, bounds) {
  // Preserve the normal reading position wherever it keeps the active
  // control within reach. On short screens move only as far as needed.
  const r = control.getBoundingClientRect();
  if (r.width && r.height) {
    // Some scenes cover the foot of the page with a fixed control.
    const { top: first = 8, bottom: last = innerHeight - 8, group } = bounds?.(control) ?? {};
    let { top, bottom } = r;
    if (link?.isConnected) {
      const l = link.getBoundingClientRect();
      const start = Math.min(top, l.top);
      const end = Math.max(bottom, l.bottom);
      if (l.height && end - start <= last - first) {
        top = start;
        bottom = end;
      }
    }
    if (group?.contains(control)) {
      const g = group.getBoundingClientRect();
      if (g.height && g.height <= last - first && g.top <= top && g.bottom >= bottom) {
        top = g.top;
        bottom = g.bottom;
      }
    }
    const above = scrollY + top - first;
    const below = scrollY + bottom - last;
    target = Math.min(above, Math.max(below, target));
  }
  return target;
}

// Read every sign before changing the sticky offsets. Interleaving these
// would force a fresh layout for each stop on a long tour.
export function fitLabels(includeStop = false) {
  const panels = Array.from(document.querySelectorAll('.label'), (element) => ({
    element,
    height: element.offsetHeight,
  }));
  for (const { element, height } of panels) {
    const full = height + 'px';
    if (element.style.getPropertyValue('--full') !== full) {
      element.style.setProperty('--h', height / 2 + 'px');
      element.style.setProperty('--full', full);
    }
    if (includeStop) element.closest('.stop')?.style.setProperty('--full', full);
  }
}

// A queued tap uses the coordinates the reader saw before the first
// frame. Keep a visible Next button at that same height during handover.
// Fixed signs and sticky panels position themselves with the camera.
export function holdApp() {
  if (scrollY < 2) return;
  const button = document.querySelector('.apps-nav [data-step="1"]');
  if (!button) return;
  const r = button.getBoundingClientRect();
  const y = r.top + r.height / 2;
  if (
    !r.width ||
    !r.height ||
    y < 0 ||
    y >= innerHeight ||
    !button.contains(document.elementFromPoint(r.left + r.width / 2, y))
  )
    return;
  return () => {
    if (!button.isConnected || !travels(button)) return;
    const now = button.getBoundingClientRect();
    if (!now.height || !now.width) return;
    return scrollY + now.top + now.height / 2 - y;
  };
}

function travels(group) {
  for (let node = group; node && node !== document.body; node = node.parentElement) {
    const { position } = getComputedStyle(node);
    if (position === 'fixed' || position === 'sticky') return false;
  }
  return true;
}

// Turning a phone can double the number of lines in a section. Keep the
// selected app and its link together where the ordinary page has room.
// Scenes with fixed signs position their controls with their camera.
// A touch can also return to the first app without leaving keyboard
// focus or a different selection. A caller may remember its visible arrow.
export function afterTurn(target, section, frame, bounds, visible) {
  if (!section) return target;
  const control = readingApp(false, section) ?? (visible && section.contains(visible) && visible);
  if (!control) return target;
  // Prefer the part of the stop where its artwork is fully in view.
  if (frame) target = Math.max(frame.top, Math.min(frame.end, target));
  const group = control.closest('.apps');
  if (!group || !travels(group)) return target;
  return inReach(target, control, group.querySelector('.app[data-on] a'), () => ({
    group,
    ...bounds?.(control),
  }));
}

// A graphics failure can replace a fixed studio sign with its place in
// the document. Keep a reachable arrow under the reader's finger.
export function leaveScene(selector = '.stop') {
  const stay = holdApp();
  return bookmark(selector, undefined, stay);
}

// Before a flat page becomes a scene, remember the section nearest the upper third of the window.
// Restore once after measuring the new layout. A scene with fixed labels supplies its own scroll map.
export function bookmark(selector = '.stop', bounds, stay) {
  if (scrollY < 2 || new URLSearchParams(location.search).has('u')) return () => {};
  const stops = [...document.querySelectorAll(selector)];
  const line = innerHeight / 3;
  const parts = stops.map((element, index) => {
    const { top, bottom, height } = element.getBoundingClientRect();
    return { element, top, height, index, distance: Math.max(top - line, line - bottom, 0) };
  });
  const control = readingApp();
  const link = control?.closest('.apps')?.querySelector('.app[data-on] a');
  const was = link?.getBoundingClientRect();
  const includeLink = was?.height && was.top >= 0 && was.bottom <= innerHeight;
  const studio = control && parts.find((p) => p.height > 0 && p.element.contains(control));
  const here = studio ?? parts.filter((p) => p.height > 0).sort((a, b) => a.distance - b.distance)[0];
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
    // A fixed scene can anchor its own reading position to the active app control.
    if (map) return map(index, element, studio && control.isConnected ? control : null);
    const box = element.getBoundingClientRect();
    const y = box.top + scrollY;
    // A travelling section has extra space before its words settle into reading position.
    const lead = Math.max(0, box.height - innerHeight) * 0.5;
    let target = stay?.() ?? y + (lead || -top);
    if (studio && control.isConnected) target = inReach(target, control, includeLink && link, bounds);
    scrollTo({ top: target, behavior: 'instant' });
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
