/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A link in the stone survives an unavailable or interrupted 3D scene.
import { apps } from './apps.js';
import { spelling } from './words.js';

const clay = document.querySelector('[data-stop="clay"]');
const title = clay?.querySelector('[data-clay]'),
  store = clay?.querySelector('[data-store]'),
  hint = clay?.querySelector('.aside');
const heading = title?.textContent,
  tip = hint?.textContent;
export let words;
function cue({ app }) {
  words = !!spelling(app).before;
  if (store && app) {
    store.textContent = app.name;
    store.href = app.link;
  }
  if (title) title.textContent = words ? heading : app ? 'A garland for ' + app.name : 'Flowers on the water';
  if (hint)
    hint.textContent = words
      ? tip
      : app
        ? matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'Tap to scatter or gather the flowers.'
          : 'Tap the flowers to scatter them. Watch the current bring them back together.'
        : 'Tap the water to send out ripples.';
}
cue(apps);
apps.on(cue);
