/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The buttons, and what else on the page the bricks listen to: the list of talks, the box to type in, the links that lead to a stop.
import { $, $$, acts, calm, leaves, now, pin, state } from './now.js';
import { bang, showApp, tip } from './falling.js';
import { sortOut } from './sorting.js';
import { soon, talking } from './tiles.js';
import { paper, press, theirs } from './typing.js';
import { topOf, where } from './view.js';
import { turnRound } from './hand.js';
import { sound } from './sounds.js';
import { apps } from '../apps.js';

const goTo = (i) => scrollTo({ top: topOf(i), behavior: calm ? 'instant' : 'smooth' });

export function buttons(redraw) {
  const then = (f) => (e) => {
      f(e);
      if (!now.live) redraw();
    },
    on = (s, f) => $(s)?.addEventListener('click', then(f));
  on('[data-bang]', bang);
  on('[data-tip]', tip);
  on('[data-sort]', sortOut);
  on('[data-round]', turnRound);
  on('[data-launch]', () => {
    if (now.launch != null || !now.live) return;
    now.launch = 0;
    sound.launch();
  });
  on('[data-clap]', () => {
    state.jump = 1;
    sound.clap();
  });
  // two lines of the typewriter, as they are typed
  $('[data-type]')?.addEventListener(
    'input',
    then((e) => {
      const s = e.target.value.replace(/[^ -~]/g, '').toUpperCase();
      theirs(9000);
      paper([s.slice(0, 6), s.slice(6, 12)]);
      press(s.at(-1) || ' ');
      soon();
    }),
  );
  $$('.talks li').forEach((e, i) => {
    for (const t of ['pointerenter', 'focusin'])
      e.addEventListener(
        t,
        then(() => talking(i)),
      );
    for (const t of ['pointerleave', 'focusout']) e.addEventListener(t, () => talking(-1));
  });
  apps.on(({ app }) => then(() => showApp(apps.list.indexOf(app)))());
  if (calm) for (const b of $$('.moves')) b.hidden = true;

  /* links and the tab key lead to a stop, where the words are */
  addEventListener('focusin', (e) => {
    const l = e.target.closest?.('.leaf');
    if (!l || pin != null) return;
    const i = leaves.indexOf(l);
    if (i >= 0 && Math.abs(where() - i) > 0.02) goTo(i);
  });
  for (const a of $$('a[href^="#"]'))
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href'),
        i = id === '#top' ? 0 : acts.findIndex((x) => '#' + x.id === id);
      if (i < 0) return;
      e.preventDefault();
      goTo(i);
      if (!i) return;
      acts[i].tabIndex = -1;
      acts[i].focus({ preventScroll: true });
    });
}
