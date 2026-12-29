/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Leave a clear row for the exits when the menu above them wraps or grows with the type.
import { keepMenu } from './site-menu.js';

const exits = document.querySelector('.exits');
const opening = document.getElementById('first-view');
const GAP = 2;

function fit() {
  if (scrollY > 0 || document.documentElement.hasAttribute('data-starting')) return;
  exits.style.removeProperty('translate');
  const row = exits.getBoundingClientRect();
  if (!row.height) return;
  const boxes = [];
  for (const e of document.querySelectorAll('a[href], button')) {
    if (e.closest('.exits, .skip, .vh, [inert], #site-links') || getComputedStyle(e).pointerEvents === 'none')
      continue;
    if (e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
      continue;
    for (const r of e.getClientRects()) {
      if (r.bottom > 0 && r.top < row.bottom + 3 * row.height && r.left < row.right && r.right > row.left)
        boxes.push(r);
    }
  }
  // Keep the position chosen by the world if at all possible. Otherwise use the closest gap.
  const free = (top) => top >= 0 && boxes.every((r) => top >= r.bottom || top + row.height <= r.top);
  if (free(row.top)) return;
  const choices = boxes.flatMap((r) => [r.bottom + GAP, r.top - row.height - GAP]).filter(free);
  const distance = (top) => Math.abs(top - row.top);
  const [next] = choices.sort((a, b) => distance(a) - distance(b));
  if (next != null && distance(next) < row.height * 3) exits.style.translate = '0 ' + (next - row.top) + 'px';
}

if (exits) {
  let frame;
  const later = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(fit);
  };
  if (opening && !opening.hidden) {
    const watch = new MutationObserver(() => {
      if (opening.hidden) {
        watch.disconnect();
        later();
      }
    });
    watch.observe(opening, { attributes: true, attributeFilter: ['hidden'] });
  }
  document.fonts.ready.then(later);
  addEventListener('resize', later);
  addEventListener(
    'scroll',
    () => {
      if (!scrollY) later();
    },
    { passive: true },
  );
  addEventListener('pageshow', later);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(later);
    for (const menu of document.querySelectorAll('nav, .top, .exits')) observer.observe(menu);
  }
}
keepMenu(document.getElementById('site-menu'));
