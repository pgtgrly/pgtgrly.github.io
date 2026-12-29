/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Each stop owns a length of page. Keep the camera still while a long label passes.
import { bookmark, readingApp } from '../reader.js';

const sections = [...document.querySelectorAll('.stop')].map((el) => ({
  el,
  text: el.querySelector('.text'),
  studio: !!el.querySelector('.apps'),
  top: 0,
  span: 1,
  more: 0,
  lift: 0,
}));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const last = sections.length - 1;
export function rest(p) {
  const k = Math.round(p),
    d = p - k,
    m = Math.max(0, (Math.abs(d) - 0.255) / 0.245);
  return reduced.matches ? k : k + Math.sign(d) * 0.5 * m * m;
}
export function place() {
  const y = Math.max(0, scrollY);
  for (let i = 0; i < last; i++) {
    const s = sections[i];
    if (y < sections[i + 1].top) return i + Math.max(0, (y - s.top - s.more) / (s.span - s.more));
  }
  return last;
}
// The kit normally centres a label at .3 of a stop. These ones start at the top.
export function pageFor(u) {
  const k = Math.max(0, Math.min(last, Math.floor(u))),
    s = sections[k];
  // An exact studio stop opens at the app controls. Native scrolling
  // still passes the entire studio sign before reaching that point.
  const p = k + (u === k && !s.studio ? 0 : (s.more + (u - k) * (s.span - s.more)) / s.span);
  return p < 1 ? p * 0.7 : p - 0.3;
}
function slide() {
  for (const s of sections) {
    const lift = Math.round(Math.max(0, Math.min(s.more, scrollY - s.top)));
    if (lift === s.lift) continue;
    s.lift = lift;
    s.el.style.setProperty('--lift', lift + 'px');
  }
}
function measure(w) {
  const sizes = sections.map((s) => s.text.offsetHeight + 'px');
  sections.forEach((s, i) => s.el.style.setProperty('--tall', sizes[i]));
  const heights = sections.map(({ text, lift, studio }) => {
    const b = text.getBoundingClientRect();
    let more = Math.max(0, Math.ceil(b.bottom + lift - innerHeight + 12));
    if (more && studio) {
      // Where there's a paragraph break nearby, rest there. This avoids
      // cutting a line of the introduction just above an app title.
      for (const line of text.children) {
        const y = Math.floor(line.getBoundingClientRect().top - b.top) - 3;
        if (y >= more && y - more < 68) {
          more = y;
          break;
        }
      }
    }
    return more;
  });
  sections.forEach((s, i) => {
    s.more = i ? heights[i] : 0;
    s.el.style.setProperty('--more', s.more + 'px');
    s.el.classList.toggle('long-label', s.more > 0);
  });
  for (const s of sections) {
    const b = s.el.getBoundingClientRect();
    s.top = b.top + scrollY;
    s.span = b.height;
  }
  w.measure();
  slide();
}

// Keep all the text in normal reading order until there's a workshop to
// hang the signs in. A selection made while it's loading follows along.
export function unfold(w) {
  const restore = bookmark();
  return () => {
    measure(w);
    w.onSize = () => {
      measure(w);
      const s = sections[current];
      if (s?.studio && readingApp(false, s.el)) return pageFor(current);
    };
    restore((i, el, control) => {
      scrollTo({ top: control ? w.scrollFor(i) : sections[i].top, behavior: 'instant' });
      slide();
    });
    const observer = new ResizeObserver(() => measure(w));
    for (const s of sections) observer.observe(s.text);
    addEventListener('scroll', slide, { passive: true });
  };
}

let current = -1;
export function words(u) {
  const i = Math.abs(Math.round(u) - u) < 0.445 ? Math.round(u) : -1;
  if (current === i) return;
  current = i;
  sections.forEach((s, k) => s.el.classList.toggle('here', k === i));
}
addEventListener('focusin', (e) => {
  const section = e.target.closest?.('.stop');
  if (!section || !e.target.matches(':focus-visible') || !document.documentElement.classList.contains('lit'))
    return;
  const s = sections.find((item) => item.el === section);
  if (!s || (s.el.classList.contains('here') && !s.more)) return;
  const b = e.target.getBoundingClientRect(),
    offset = b.top + b.height / 2 + s.lift - innerHeight * 0.58;
  scrollTo({ top: s.top + Math.min(s.more, Math.max(0, offset)), behavior: 'instant' });
});
