/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words of the stop you are at come up beside it, and the others are out of the way, for eyes and for the keyboard.
const sections = [...document.querySelectorAll('.stop')];
let was = null;
export function words(u) {
  const near = sections.map((_, i) => Math.abs(u - i) < 0.4);
  const key = near.join();
  if (key === was) return;
  was = key;
  sections.forEach((s, i) => s.classList.toggle('here', near[i]));
}
// words that need more room start higher up: site.css works with how tall they are
const tall = new ResizeObserver((all) => {
  for (const { target } of all) target.style.setProperty('--tall', `${target.offsetHeight}px`);
});
document.querySelectorAll('.stop .text').forEach((t) => tall.observe(t));
// a link that gets the focus brings its stop into view
addEventListener('focusin', (e) => {
  const s = e.target.closest?.('.stop');
  if (!s || !e.target.matches(':focus-visible') || !window.world) return;
  const i = sections.indexOf(s);
  if (Math.abs(window.world.u - i) > 0.3) scrollTo({ top: window.world.scrollFor(i), behavior: 'instant' });
});
