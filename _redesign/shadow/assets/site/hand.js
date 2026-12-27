/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap brings the light nearer and gives one of the puppets a lift.
/** w: the play. act(): the one on stage. wake(): draws a picture when nothing moves by itself. */
export function hand(w, { act, wake }) {
  const place = (e) => [((e.clientX / w.vw) * 2 - 1) * w.hx, (1 - (e.clientY / w.vh) * 2) * 5],
    under = (x, y) => {
      const { made } = act(),
        lamp = [w.lamp.x, w.lamp.y, w.lamp.D];
      return [...(made?.all ?? [])].reverse().find((P) => P.hit?.(x, y, lamp));
    };
  addEventListener('click', (e) => {
    if (e.target.closest?.('a,button,.board,.top') || !getSelection()?.isCollapsed) return;
    const [x, y] = place(e),
      P = under(x, y),
      A = act();
    w.tap = { at: w.t };
    Object.assign(w.lamp, { gx: x, gy: y, until: w.t + 1.45 });
    if (P && !A.poke?.(w, A.made, P, x, y) && P.grab !== false && !w.still) {
      land(w);
      P.held = true;
      w.hop = { P, x: P.x, y: P.y, at: w.t, h: 0.95 * P.scale };
    }
    wake();
  });
}
export function land(w) {
  if (!w.hop) return;
  const { P, x, y } = w.hop;
  Object.assign(P, { x, y, held: false });
  w.hop = null;
}
// A short arc. The limbs keep swinging after the feet are back on the ground.
export function hop(w) {
  if (!w.hop) return;
  const { P, x, y, at, h } = w.hop,
    q = (w.t - at) / 0.58;
  if (q >= 1) return land(w);
  P.x = x + 0.11 * h * Math.sin(q * Math.PI * 2);
  P.y = y + 4 * h * q * (1 - q);
}
