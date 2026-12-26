/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visitor's hand: it carries the lamp, and whatever puppet it takes hold of.
const NOT_OURS = 'a, button, .board';

/** w: the play. act(): the one on stage. wake(): draws a picture when nothing moves by itself. */
export function hand(w, { canvas, act, wake }) {
  const place = (e) => [((e.clientX / w.vw) * 2 - 1) * w.hx, (1 - (e.clientY / w.vh) * 2) * 5],
    under = (x, y) => {
      const { made } = act(),
        lamp = [w.lamp.x, w.lamp.y, w.lamp.D];
      return [...(made?.all ?? [])].reverse().find((P) => P.hit?.(x, y, lamp));
    };
  addEventListener(
    'pointermove',
    (e) => {
      const [x, y] = place(e);
      w.mouse = { x, y, at: w.t };
      Object.assign(w.pull ?? w.lamp, { gx: x, gy: y });
      if (!w.pull && e.pointerType === 'mouse')
        canvas.classList.toggle('over', !e.target.closest?.(NOT_OURS) && !!under(x, y));
    },
    { passive: true },
  );
  addEventListener(
    'pointerdown',
    (e) => {
      if (e.target.closest?.(NOT_OURS)) return;
      const [x, y] = place(e),
        P = under(x, y),
        A = act();
      w.mouse = { x, y, at: w.t };
      if (P && !A.poke?.(w, A.made, P, x, y) && P.grab !== false) {
        w.pull = { P, ox: P.x - x, oy: P.y - y, gx: x, gy: y };
        P.held = true;
      }
      if (!w.pull) Object.assign(w.lamp, { press: 1, gx: x, gy: y });
      canvas.classList.toggle('grip', !!w.pull);
      wake();
    },
    { passive: true },
  );
  const free = () => {
    w.lamp.press = 0;
    if (w.pull) w.pull.P.held = false;
    w.pull = null;
    canvas.classList.remove('grip');
  };
  for (const e of ['pointerup', 'pointercancel', 'blur']) addEventListener(e, free);
}
/** What is held follows the hand. */
export function pull(w, dt) {
  if (!w.pull) return;
  const { P, gx, gy, ox, oy } = w.pull,
    k = 1 - Math.exp(-dt * 12);
  P.x += (gx + ox - P.x) * k;
  P.y += (gy + oy - P.y) * k;
}
