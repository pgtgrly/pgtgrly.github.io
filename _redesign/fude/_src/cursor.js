/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A brush in place of the arrow, for a mouse: it hangs from the hand, leans into the stroke, and its hair pales as the ink runs out.
const SHAPE = `<svg viewBox="0 0 60 150" width="60" height="150" aria-hidden="true">
<path d="M33 60 41 3q3-3 6 0L42 62z" fill="#8a5a3a"/><path d="M39 8 35 58" stroke="#c08a5a" stroke-width="1.6"/><path d="M32 58h11l-1 13H31z" fill="#3a3436"/>
<path d="M31 70h11c3 14 1 27-14 46 0-17-2-30 3-46z" fill="#cbbfa8"/><path class="wet" d="M31 70h11c3 14 1 27-14 46 0-17-2-30 3-46z" fill="#1c1a1d"/></svg>`;
const FREE = 'a, button, input, select, textarea, summary, .words :is(p, h2, h3, li)';

export function cursor(hand) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return { tick() {} };
  const el = Object.assign(document.createElement('div'), {
    className: 'brush',
    innerHTML: SHAPE,
    hidden: true,
  });
  el.setAttribute('aria-hidden', 'true');
  document.body.append(el);
  const wet = el.querySelector('.wet');
  let [x, y, lean, was, shown] = [0, 0, 0, 0, -1];
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    [x, y] = [e.clientX, e.clientY];
    const on = !e.target.closest?.(FREE);
    el.hidden = !on;
    document.documentElement.classList.toggle('brushes', on);
  });
  document.documentElement.addEventListener('pointerleave', () => (el.hidden = true));
  return {
    tick() {
      if (el.hidden) return;
      lean += (Math.max(-0.7, Math.min(0.7, (x - was) * 0.03)) - lean) * 0.2;
      was = x;
      el.style.transform = `translate(${x}px,${y}px) rotate(${lean.toFixed(3)}rad) translateY(${hand.mine ? 5 : -3}px)`;
      const load = Math.round(hand.load * 20) / 20;
      if (load !== shown) wet.style.opacity = shown = load;
    },
  };
}
