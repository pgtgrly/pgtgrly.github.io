/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The buttons, and what else on the page the bricks listen to: the list of talks, the links that lead to a stop.
import { $, $$, acts, calm, leaves, now, pin, state } from './now.js';
import { bang, showApp, tip } from './falling.js';
import { sortOut } from './sorting.js';
import { talking } from './tiles.js';

import { reveal, topOf, where } from './view.js';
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
  $$('.talks li').forEach((e, i) => {
    e.addEventListener(
      'focusin',
      then(() => talking(i)),
    );
    e.addEventListener('focusout', () => talking(-1));
  });
  apps.onFrame(then(() => showApp(apps.at)));
  if (calm) for (const b of $$('.moves')) b.hidden = true;

  /* links and the tab key lead to a stop, where the words are */
  addEventListener('focusin', (e) => {
    const l = e.target.closest?.('.leaf');
    if (!l || pin != null) return;
    const i = leaves.indexOf(l);
    if (i < 0) return;
    if (l.rise && e.target.matches(':focus-visible')) reveal(i, e.target);
    else if (Math.abs(where() - i) > 0.02) goTo(i);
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
