/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// While the page loads, a wooden doll is painted (loader.html). When it opens she is put on the table and is the first doll
// from then on. This says where, and keeps the real one out of sight until she is there.
const LANDS = 430, // ms after the page has opened: the real one takes her place, under her
  BEGINS = 700; // ms: now the ten inside may knock

export function arrival() {
  const painted = document.querySelector('#first-view .l-she'),
    waited = !!window.loading?.on;
  let opened = 0;
  if (waited) window.loading.opened.then(() => (opened = performance.now()));
  const since = () => performance.now() - opened;
  return {
    // x and y of her crown and how wide she is to each side, all in px of the window
    aim(x, y, half) {
      if (!painted || !window.loading?.on) return;
      const box = painted.getBoundingClientRect(),
        much = (2 * half) / box.width;
      const right = x - box.left - box.width / 2;
      painted.style.setProperty('--hers', `translate(${right}px, ${y - box.top}px) scale(${much})`);
    },
    // behind the closed page the real one is drawn as well, so that the card has done it before
    get away() {
      return waited && opened > 0 && since() < LANDS;
    },
    get over() {
      return !waited || (opened > 0 && since() > BEGINS);
    },
  };
}
