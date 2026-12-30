/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Puts the house behind the page, and wires the page to it: the apps, and the small lines that can be pressed.
import { stage } from './stage.js';
import { loaded } from './faces.js';
import { apps } from './apps.js';

const set = loaded.then(stage); // the name on the cloth is made from these letters
// `developing` until the whole way down is made
window.loading?.wait(
  set.then((house) => house?.all()).finally(() => document.documentElement.classList.remove('developing')),
);
const house = await set;
if (house) {
  apps.onFrame(({ app, d }) => house.act(() => house.change(app, d)));
  if (apps.app) house.change(apps.app, 0);
  // what a line under the picture says can be tapped can be tapped there as well, and with a keyboard
  document
    .querySelectorAll('[data-tap]')
    .forEach((button) =>
      button.addEventListener('click', () => house.act(() => house.tapped(button.closest('.stop')))),
    );
  document.querySelector('.end a[href="#top"]')?.addEventListener('click', (e) => {
    e.preventDefault();
    house.again();
    scrollTo({ top: 0, behavior: house.calm ? 'instant' : 'smooth' });
    // somebody with a keyboard goes on from the top as well (a key press has a detail of 0)
    if (!e.detail) document.querySelector('.skip')?.focus({ preventScroll: true });
  });
}
