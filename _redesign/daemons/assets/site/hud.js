/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* Hands on the page: links that lead to a stop, the keyboard's focus, the map, the doors that listen to the talks. */
export function hud({ fuse, go, marks, order, pointer, map, hold, toss }) {
  const D = document,
    stops = ['top', ...order, 'end'],
    at = (el) => {
      const s = el.closest?.('[data-stop]');
      return s ? stops.indexOf(s.dataset.stop || 'top') : -1;
    };
  D.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const i = stops.indexOf(a.getAttribute('href').slice(1));
    if (i < 0) return;
    e.preventDefault();
    go(marks()[i]);
  });
  // tabbing to a link walks you to its sign
  D.addEventListener('focusin', (e) => {
    const i = at(e.target);
    if (i > 0 && !e.target.closest('.on') && marks()[i] != null)
      scrollTo({ top: marks()[i], behavior: 'instant' });
  });
  addEventListener(
    'pointermove',
    (e) => {
      pointer.x = e.clientX / innerWidth;
      pointer.y = e.clientY / innerHeight;
    },
    { passive: true },
  );
  D.querySelector('.glass').addEventListener('click', (e) =>
    toss(e.clientX / innerWidth, e.clientY / innerHeight),
  );
  const M = D.querySelector('[data-map]');
  let on = false;
  const flip = (v) => {
    on = v;
    M.setAttribute('aria-pressed', on);
    map(on);
  };
  M.addEventListener('click', () => flip(!on));
  addEventListener('keydown', (e) => {
    if (e.key === 'm' && !e.metaKey && !e.ctrlKey && !/input|textarea/i.test(e.target.tagName)) flip(!on);
  });
  D.querySelector('[data-fuse]')?.addEventListener('click', fuse);
  // each talk has a door of its own
  const T = [...D.querySelectorAll('.talks li')];
  T.forEach((li, i) => {
    li.style.setProperty('--door', `var(--door${i % 3})`);
    for (const n of ['pointerenter', 'focusin']) li.addEventListener(n, () => hold(i));
    for (const n of ['pointerleave', 'focusout']) li.addEventListener(n, () => hold(null));
  });
}
