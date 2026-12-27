/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Tap the sky or the river, use the firing board, or go to the next display.
import { state, L } from './state.js';
import { clamp } from './kit/shape.js';
import { canvas, band, sky, show, words } from './page.js';
import { plane, onGlass, river } from './glass.js';
import { go } from './walk.js';
import { soon, hush } from './stills.js';

export const tap = (x, y) => {
  const who = show.cue === 1 && show.raft.hit(x, y, onGlass);
  if (who) {
    show.raft.touch(who);
    return soon(who === 'dog' ? 0.6 : 1);
  }
  show.busy = show.now + 3;
  show.gaze = [(x / state.W) * 2 - 1, 1 - (y / state.H) * 2, show.now + 2.4];
  hush();
  const w = river(x, y),
    over = w && y > state.H * 0.5;
  if (over) {
    sky.touch = [...w, state.clock];
    show.splash(...w);
  } else {
    const p = plane(x, y),
      n = (tap.n = (tap.n || 0) + 1),
      kind = show.kind || ['peony', 'crossette', 'willow', 'ring', 'chrysanthemum', 'palm'][n % 6];
    show.fire(
      kind === 'crackle' ? 'peony' : kind,
      clamp(p[0], -show.half * 1.2, show.half * 1.2),
      clamp(p[1], show.cue ? show.top * 0.12 : show.roof + (show.top - show.roof) * 0.42, show.top),
      {
        rise: 0.55,
        crackle: kind === 'crackle' || n % 4 === 0,
        size: L.tall ? (show.cue ? 0.7 : 0.5) : 0.95,
      },
    );
  }
  soon(1.9);
};
if (!band) canvas.addEventListener('click', (e) => tap(e.clientX, e.clientY));
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-do]'),
    a = e.target.closest?.('a[href^="#"]');
  if (a && !band) {
    const i = words.findIndex((w) => w.closest('.cue').id === a.hash.slice(1));
    if (i >= 0) {
      e.preventDefault();
      go(i);
    }
  }
  if (!b) return;
  const d = b.dataset.do;
  hush();
  if (d === 'light') {
    show.light();
    soon(3.4);
  }
  if (d === 'take') {
    show.take();
    soon(0.6);
  }
  if (d === 'wait' && show.waiting) {
    show.waiting[0] = show.now;
    soon(2);
  }
  if (d === 'shell') {
    show.kind = b.dataset.kind;
    b.parentElement.querySelectorAll('[data-kind]').forEach((o) => o.setAttribute('aria-pressed', o === b));
    show.busy = show.now + 3;
    for (let i = 0; i < 3; i++)
      show.later(
        i * 0.35,
        () =>
          show.fire(
            show.kind === 'crackle' ? 'peony' : show.kind,
            (i - 1) * show.half * 0.5,
            show.top * [0.66, 0.8, 0.62][i],
            { rise: 0.6, size: L.tall ? 0.8 : 1.05, crackle: show.kind === 'crackle' },
          ),
        true,
      );
    soon(2.6);
  }
});
