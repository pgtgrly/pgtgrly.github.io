/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// For words that travel with the page. Create once after initial layout,
// then call fit() after each reflow, before moving the camera. A fixed
// panel or a book that turns its own pages needs its own reading map.
import { afterTurn, readingApp } from './reader.js';

const portrait = (size) => size.W < size.H;

function measure(selector) {
  const W = innerWidth,
    H = innerHeight;
  if (!W || !H) return;
  const max = Math.max(0, document.documentElement.scrollHeight - H);
  const y = scrollY;
  const sections = [];
  for (const [index, el] of document.querySelectorAll(selector).entries()) {
    const r = el.getBoundingClientRect();
    if (!r.height) continue;
    const button = readingApp(false, el) || el.querySelector('.apps-nav [data-step="1"]');
    const b = button?.getBoundingClientRect();
    sections.push({
      index,
      el,
      top: y + r.top,
      h: r.height,
      button,
      arrow: b?.height && b.width ? y + b.top + b.height / 2 : null,
    });
  }
  return { W, H, max, y, sections };
}

function restore(old, next, bounds) {
  if (old.y < 2) return 0;
  if (old.y >= old.max - 2) return next.max;
  const line = old.y + old.H / 3;
  let pick,
    distance = Infinity;
  for (const part of old.sections) {
    const gap = Math.max(0, part.top - line, line - part.top - part.h);
    if (gap < distance) {
      pick = part;
      distance = gap;
    }
    if (part.arrow != null && part.arrow >= old.y && part.arrow < old.y + old.H) {
      pick = part;
      break;
    }
  }
  if (!pick) return;
  const now = next.sections.find((s) => s.el === pick.el);
  if (!now) return;
  const target = now.top + ((line - pick.top) / pick.h) * now.h - next.H / 3;
  if (pick.arrow == null || pick.arrow < old.y || pick.arrow >= old.y + old.H) return target;
  const frame = { top: now.top, end: now.top + Math.max(0, now.h - next.H) };
  return afterTurn(target, now.el, frame, bounds, pick.button);
}

// A sticky caption can reach its limit partway down a stop. Such a
// scene may pass the same reveal(index, section, control) as bookmark()
// to align its camera with an arrow that was actually visible.
export function pageTurns(selector = '.stop', { bounds, signal, reveal } = {}) {
  if (signal?.aborted || new URLSearchParams(location.search).has('u')) return { fit() {}, dispose() {} };
  let last = measure(selector);
  let interrupted = false;
  // A rotation can clamp the old scroll offset before resize fires.
  // While dimensions differ, retain the last offset in the old layout.
  function scroll() {
    if (last && innerWidth === last.W) last.y = scrollY;
  }
  function input() {
    if (last && innerWidth !== last.W) interrupted = true;
  }
  const life = new AbortController();
  const options = { passive: true, signal: life.signal };
  let active = null;
  if (reveal && 'IntersectionObserver' in window) {
    // Intersection changes are enough. Do not force layout on scroll.
    function check(arrow) {
      if (!last || innerWidth !== last.W) return;
      const b = arrow.getBoundingClientRect();
      const x = b.left + b.width / 2;
      const y = b.top + b.height / 2;
      if (b.width && b.height && arrow.contains(document.elementFromPoint(x, y))) {
        active = { arrow, section: last.sections.find(({ el }) => el.contains(arrow))?.el };
      } else if (arrow === active?.arrow) active = null;
    }
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) check(entry.target);
      },
      { threshold: [0, 0.5, 1] },
    );
    for (const el of document.querySelectorAll(selector)) {
      const arrow = el.querySelector('.apps-nav [data-step="1"]');
      if (!arrow) continue;
      watcher.observe(arrow);
      // A first tap may come before the first observation.
      arrow.closest('.apps-nav').addEventListener('click', () => check(arrow), options);
    }
    life.signal.addEventListener('abort', () => watcher.disconnect(), { once: true });
  }
  addEventListener('scroll', scroll, options);
  for (const event of ['wheel', 'pointerdown', 'keydown']) addEventListener(event, input, options);
  function fit() {
    if (life.signal.aborted) return;
    const next = measure(selector);
    if (!next) return;
    const old = last;
    last = next;
    const skip = interrupted;
    interrupted = false;
    // Ignore height-only changes such as a collapsing address bar.
    if (
      !old ||
      skip ||
      next.W === old.W ||
      (portrait(next) === portrait(old) && Math.abs(next.W - old.W) < 40)
    )
      return;
    if (active?.arrow.isConnected && active.section?.contains(active.arrow)) {
      const part = next.sections.find(({ el }) => el === active.section);
      if (part) {
        reveal(part.index, part.el, readingApp(false, part.el) || active.arrow);
        next.y = scrollY;
        return;
      }
    }
    const top = restore(old, next, bounds);
    if (top != null) {
      scrollTo({ top, behavior: 'instant' });
      next.y = scrollY;
    }
  }
  function dispose() {
    life.abort();
    active = null;
    signal?.removeEventListener('abort', dispose);
    last = null;
  }
  signal?.addEventListener('abort', dispose, { once: true });
  return { fit, dispose };
}
