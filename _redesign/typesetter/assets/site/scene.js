/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Puts the press behind the page, and wires the page to it: the apps, and the small lines that can be pressed.
import { stage } from './stage.js';
import { loaded } from './faces.js';
import { apps } from './apps.js';

const set = loaded.then(stage); // the metal is made from these letters
// `developing` until the whole way down is made: the loader's roller shows how far that is
window.loading?.wait(
  set.then((press) => press?.all()).finally(() => document.documentElement.classList.remove('developing')),
);
const press = await set;
if (press) {
  apps.onFrame(({ app, d }) => press.act(() => press.change(app, d)));
  if (apps.app) press.change(apps.app, 0);
  // what a line under the picture says can be tapped can be tapped there as well, and with a keyboard
  document
    .querySelectorAll('[data-tap]')
    .forEach((button) =>
      button.addEventListener('click', () => press.act(() => press.tapped(button.closest('.stop')))),
    );
  document.querySelector('.line a[href="#top"]')?.addEventListener('click', (e) => {
    e.preventDefault();
    press.again();
    scrollTo({ top: 0, behavior: press.calm ? 'instant' : 'smooth' });
    document.querySelector('.skip')?.focus({ preventScroll: true });
  });
}
