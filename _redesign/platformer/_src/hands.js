/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Your hands: the keys, and the buttons on the glass. The pointer is in pointer.js.
import { state } from './state.js';
import { root, still, touch } from './page.js';
import { L, hero, G } from './stage.js';
import { A, keys } from './runner.js';
const { abs } = Math;

/* hands and keys */
export const wake = () => {
    state.touched = true;
    state.lastMove = G.time;
  },
  take = () => {
    wake();
    A.last = G.time;
    if (A.mode !== 'play') {
      A.mode = 'play';
      G.own = null;
      A.vx = 0;
      A.vy = 0;
      A.on = null;
      A.hop = null;
      A.run = null;
      A.ropeOff = 0;
      A.downAt = -9;
      hero.pose = 'idle';
      root.classList.add('playing');
    }
  };
export const KEY = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
    a: 'left',
    d: 'right',
    w: 'up',
    s: 'down',
    ' ': 'jump',
  },
  press = (k, down) => {
    if (still) return;
    if (down) take();
    A.last = G.time;
    if (k === 'jump' || k === 'up') {
      if (down && !A.held) {
        const lad =
          k === 'up' &&
          L.ladders.some((l) => abs(l.x - hero.x) < 0.42 && hero.y > l.y0 - 0.3 && hero.y < l.y1 - 0.2);
        if (!lad) A.jumpAt = G.time;
      }
      A.held = down ? 1 : 0;
      if (k === 'up') keys.up = down ? 1 : 0;
    } else {
      if (k === 'down' && down && !keys.down) A.downAt = G.time;
      keys[k] = down ? 1 : 0;
    }
  };

export const keyboard = () => {
  const which = (e) => KEY[e.key.length === 1 ? e.key.toLowerCase() : e.key];
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = which(e),
      on = e.target.closest?.('a,button');
    if (!k || still || (e.key === ' ' && (on || A.mode !== 'play'))) return;
    // up and down only scroll, until you are playing
    if ((k === 'up' || k === 'down') && A.mode !== 'play') return;
    e.preventDefault();
    if (!e.repeat) press(k, true);
  });
  addEventListener('keyup', (e) => {
    const k = which(e);
    if (k) press(k, false);
  });
  addEventListener('blur', () => {
    for (const k in keys) keys[k] = 0;
    A.held = 0;
  });
};
export const buttons = () => {
  const pad = document.querySelector('.pad');
  if (!pad || !touch || still) return;
  pad.hidden = false;
  for (const b of pad.children) {
    const go = (down) => (e) => {
      e.preventDefault();
      if (down)
        try {
          b.setPointerCapture(e.pointerId);
        } catch {
          // the finger is already gone
        }
      b.classList.toggle('on', down);
      press(b.dataset.key, down);
    };
    b.addEventListener('pointerdown', go(true));
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, go(false));
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  }
};
