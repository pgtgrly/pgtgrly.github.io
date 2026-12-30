/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How much of the city is there, shown by the name on the gate: its tiles fill with light from below. First a picture of the
// gate does it, with two moves of the style sheet that go on however busy the page is, then the living gate takes over.
// The page can be scrolled as soon as the whole name is alight: MAKING.md, "The loader", says who sees to that.
const root = document.documentElement,
  lock = window.loading,
  SCRIPTS = 0.3; // so much of the light for the scripts on their way, the rest for what they make
let known = 0,
  whole;
lock?.wait(new Promise((go) => (whole = go)));

// k: 0 nothing yet, 1 everything
export function kindle(k) {
  if (k <= known) return;
  known = Math.min(1, k);
  root.style.setProperty('--load', known.toFixed(3));
  if (known > SCRIPTS) lock?.to((known - SCRIPTS) / (1 - SCRIPTS));
  if (known === 1) whole?.();
}
export const kindled = () => known;
// Every stone is there. What is left, the lock sees to by itself, and the last bit of light comes as the page opens
export function built() {
  kindle(0.94);
  whole?.();
}
document.addEventListener('loading', ({ detail: k }) => k < 0.5 && kindle(k * 2 * SCRIPTS));
lock?.opened.then(() => kindle(1));

// there will be no city: the words, in front of the gate, are all there is
export function leave() {
  kindle(1);
  lock?.done();
}

// how far up the picture shows the light just now, from 0 to 1
export function shown() {
  const edge = document.querySelector('.dusk b');
  if (!edge) return known;
  const css = getComputedStyle(edge),
    [from, to] = ['--from', '--to'].map((name) => parseFloat(css.getPropertyValue(name))),
    now = (new DOMMatrixReadOnly(css.transform).m42 / edge.offsetHeight) * 100;
  return Math.max(0, Math.min(1, (from - now) / (from - to)));
}
