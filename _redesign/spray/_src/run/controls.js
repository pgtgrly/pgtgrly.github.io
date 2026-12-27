/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cans, the buttons under them, pointers and keys.
import { hex } from '../spray/gl.js';
import { now } from './now.js';
import { PAINTS } from '../spray/tins.js';
import { CAPS, FAR } from '../spray/can.js';
import { W, H, small, short, root, $, $$, still, pinned, any, stops, cans, touch, say } from './room.js';
import { drawn, hand } from './sheets.js';
import { mouse } from './alive.js';
import { forget } from './layers.js';
import { fill } from './stuck.js';
import { goal, pens } from './time.js';
import { wallOf, ready, X, Y, note, done, flakeOff, dust1, type } from './strokes.js';
import { bombs } from './bang.js';
import { dye } from './crew.js';

PAINTS.forEach((p, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('role', 'radio');
  b.setAttribute('aria-label', p[0]);
  b.onclick = () => {
    const same = hand.colour === i;
    pick(i);
    if (touch) hold(!(same && root.classList.contains('holding')));
  };
  b.onpointerenter = () => (mouse.over = i);
  b.onpointerleave = () => (mouse.over = -1);
  b.onkeydown = (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (d) {
      e.preventDefault();
      const j = (i + d + PAINTS.length) % PAINTS.length;
      pick(j);
      cans.children[j].focus();
    }
  };
  cans.append(b);
});
export function pick(i) {
  hand.colour = i;
  [...cans.children].forEach((b, j) => {
    b.setAttribute('aria-checked', j === i);
    b.tabIndex = j === i ? 0 : -1;
  });
  if (now.peeling) DO.peel();
}
function hold(on) {
  root.classList.toggle('holding', on);
  note(on ? 'Can in hand. Drag to paint.' : 'Can back on the ground.');
}
export const label = (k, s) => {
    $(`[data-do="${k}"]`).textContent = s;
  },
  DO = {
    bomb: bombs,
    cap() {
      hand.cap = (hand.cap + 1) % CAPS.length;
      label('cap', CAPS[hand.cap][0]);
    },
    far() {
      hand.far = (hand.far + 1) % FAR.length;
      label('far', FAR[hand.far][0]);
    },
    shake() {
      hand.load = 1;
      hand.told = 0;
      mouse.shake = 0.7;
      now.shook = true;
      $('[data-do="shake"]').classList.remove('call');
      say.ball();
      if (!mouse.seen || touch) ((mouse.over = hand.colour), setTimeout(() => (mouse.over = -1), 700));
    },
    peel() {
      now.peeling = !now.peeling;
      $('[data-do="peel"]').setAttribute('aria-pressed', now.peeling);
      if (now.peeling && touch) hold(true);
      note(now.peeling ? 'Tap the wall and a flake comes off.' : '');
    },
    wash() {
      if (!(hand.walls[now.piece] || []).length) return note('Nothing of yours on this part of the wall.');
      hand.walls[now.piece] = [];
      hand.runs.length = 0;
      hand.save();
      drawn[now.piece] = null;
      fill(now.piece);
      delete pens[now.piece];
      now.dirty = true;
      forget(now.piece);
      for (let i = 0; i < 14; i++)
        dust1(any() * W, any() * now.B.ground, 60, 40, [0.8, 0.86, 0.9], 0.16, 0.8);
      note('Yours is washed off.');
    },
    down() {
      if (now.peeling) DO.peel();
      hold(false);
    },
    sound(b) {
      b.setAttribute('aria-pressed', say.toggle());
    },
  };
$$('[data-do]').forEach((b) => b.addEventListener('click', () => DO[b.dataset.do](b)));
const table = $('.table'),
  here = (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.seen = true;
  };
let zig = 0,
  lastDir = 0,
  zt = 0;
addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType === 'mouse') {
      const d = Math.sign(e.clientX - mouse.x);
      if (!mouse.down && d && d !== lastDir && Math.abs(e.movementX) > 9) {
        if (e.timeStamp - zt > 260) zig = 0;
        zt = e.timeStamp;
        lastDir = d;
        if (++zig > 5) {
          zig = 0;
          DO.shake();
        }
      }
      mouse.ui = !!e.target.closest?.('a, button, .words');
      here(e);
    } else if (mouse.down) here(e);
    if (mouse.down && now.peeling && Math.hypot(e.clientX - mouse.px, e.clientY - mouse.py) > 90) {
      mouse.px = e.clientX;
      mouse.py = e.clientY;
      if (mouse.y < now.B.ground) flakeOff(mouse.x, mouse.y);
    }
  },
  { passive: true },
);
const lit = (e) =>
  now.air.top > 0.5 &&
  Math.hypot(e.clientX - now.B.lamp[0], e.clientY - now.B.lamp[1]) < (small ? 40 : 56) &&
  ((now.lamp = now.lamp ? 0 : 1),
  say.slap(),
  note(now.lamp ? 'Lamp on.' : 'Lamp off. The glow paint is still on.'),
  true); // somebody has to turn it off
table.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && !e.button && lit(e)) return;
  if (e.button || now.Q < 1 || (e.pointerType !== 'mouse' && !root.classList.contains('holding'))) return;
  here(e);
  mouse.ui = false;
  mouse.px = mouse.x;
  mouse.py = mouse.y;
  mouse.down = true;
  try {
    table.setPointerCapture(e.pointerId);
  } catch {}
  if (document.activeElement !== document.body) document.activeElement.blur?.();
  if (mouse.y > now.B.ground) {
    mouse.down = false;
    return;
  }
  if (now.peeling) return flakeOff(mouse.x, mouse.y);
  ready();
  if (hand.cap > 1)
    hand.dab({ k: hand.cap, c: hand.colour, f: hand.far }, mouse.x, mouse.y, mouse.x, mouse.y + 1, 0.016);
  mouse.stroke = { k: hand.cap, c: hand.colour, f: hand.far, p: [X(mouse.x), Y(mouse.y), 16] };
  wallOf().push(mouse.stroke);
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, done);
document.addEventListener('pointerleave', () => {
  mouse.seen = false;
  done();
});
table.addEventListener('click', (e) => {
  if (touch && lit(e)) return;
  if (!touch || root.classList.contains('holding') || now.Q < 1 || e.clientY > now.B.ground) return;
  ready();
  const s = {
    k: hand.cap > 1 ? 0 : hand.cap,
    c: hand.colour,
    f: hand.far,
    p: [X(e.clientX), Y(e.clientY), 260],
  };
  wallOf().push(s);
  hand.dab(s, e.clientX, e.clientY, e.clientX, e.clientY, 0.26);
  dye(e.clientX, e.clientY, 0.6);
  for (let i = 0; i < 4; i++) dust1(e.clientX, e.clientY, 26, 30, hex(PAINTS[s.c][1]), 0.4, 0.5);
  hand.save();
});
addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || now.plain || e.target.closest?.('input, textarea, select'))
    return;
  if (now.Q >= 1 && /^[a-z0-9]$/i.test(e.key)) type(e.key.toUpperCase());
  else if (e.key === 'Backspace' && now.Q >= 1) {
    const l = hand.walls[now.piece] || [];
    if (l.at(-1)?.k === 8) {
      const s = l.pop(),
        p = pens[now.piece];
      if (p) p.x = (s.p[0] / 1e4) * W;
      drawn[now.piece] = null;
      fill(now.piece);
      now.dirty = true;
      forget(now.piece);
      hand.save();
    }
  } else if (e.key === 'Escape') DO.down();
});
document.addEventListener('focusin', (e) => {
  const s = e.target.closest?.('.stop');
  if (!s || now.plain || pinned) return;
  const i = stops.indexOf(s);
  if (Math.round(goal()) !== i) scrollTo({ top: s.offsetTop, behavior: still ? 'instant' : 'smooth' });
});
export const shelf = () => {
  now.cansAt = [...cans.children].map((b) => {
    const r = b.getBoundingClientRect();
    return [(r.left + r.right) / 2, H - (short ? 9 : small ? 52 : 14), short ? 27 : small ? 31 : 36];
  });
};
