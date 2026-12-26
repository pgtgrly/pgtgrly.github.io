/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One wall. The page scrolls as usual; every stop is a new piece painted over the last, and the wall remembers all of it.
import { now } from './run/now.js';
import './words.js';
import { picture, clamp } from './spray/gl.js';
import { sheet } from './spray/props.js';
import { W, H, root, q, still, pinned, signs, touch, N } from './run/room.js';
import { known, made, hand } from './run/sheets.js';
import { bomb, mouse, bits, papers } from './run/alive.js';
import { resize, fine, room } from './run/places.js';
import { drop, get, base } from './run/layers.js';
import { mixAir } from './run/air.js';
import { goal, place, step } from './run/time.js';
import { type } from './run/strokes.js';
import { pick, DO, shelf } from './run/controls.js';
import { render, leaves } from './run/draw.js';

let calm0 = [0, 0],
  beat = false,
  last = 0,
  slow = 0,
  live = false;
function frame(clock) {
  live = false;
  if (document.hidden || now.plain || pinned) return;
  const gap = clock - last;
  last = clock;
  const dt = clamp(gap / 1000, 0.001, 0.1);
  step(dt, clamp(gap / 1000, 0.001, 0.35));
  const calm =
    now.idle > 1.5 &&
    !mouse.down &&
    !bits.length &&
    !papers.length &&
    !hand.runs.length &&
    Math.hypot(mouse.x - calm0[0], mouse.y - calm0[1]) < 0.5;
  calm0 = [mouse.x, mouse.y];
  if (!calm || (beat = !beat)) render();
  if (now.idle > 0.5 && now.idle < 9 && !mouse.down) {
    const n = Math.min(N - 1, now.piece + 1);
    if (!made[n + 1]) {
      get(n);
      made.forEach((p, i) => {
        if (Math.abs(i - 1 - now.piece) > 1) {
          drop(p);
          made[i] = null;
        }
      });
    } else if (!known[n] && !hand.runs.length) base(n);
  }
  if (gap > 55 && gap < 1500) slow++;
  else slow = Math.max(0, slow - 0.5);
  if (slow > 14 && now.quality > 0.5) {
    slow = 0;
    now.quality = Math.max(0.5, now.quality * 0.8);
    fine();
    render();
  }
  if (
    still &&
    !mouse.down &&
    !hand.runs.length &&
    !now.dirty &&
    Math.abs(goal() - now.pos) < 1e-5 &&
    now.idle > 0.3
  ) {
    sleeping = true;
    return;
  }
  go();
}
let sleeping = false;
const go = () => {
  if (!live) {
    live = true;
    sleeping = false;
    requestAnimationFrame(frame);
  }
};
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    last = performance.now();
    go();
  }
});
if (still)
  for (const n of ['scroll', 'pointerdown', 'pointermove', 'click', 'keydown', 'focusin'])
    addEventListener(
      n,
      () => {
        now.idle = 0;
        if (sleeping) {
          last = performance.now();
          go();
        }
      },
      { passive: true },
    );
let sizing = 0,
  w0 = 0,
  h0 = 0;
addEventListener('resize', () => {
  if (!room() || !begun) return;
  if (touch && innerWidth === w0 && Math.abs(innerHeight - h0) < 130) return;
  clearTimeout(sizing);
  const f = () => {
    w0 = innerWidth;
    h0 = innerHeight;
    resize();
    shelf();
    place();
    render();
    go();
  };
  if (innerWidth !== w0 && Math.abs(innerWidth - w0) > 200) f();
  else sizing = setTimeout(f, 60);
});
let begun = false;
function start() {
  begun = true;
  root.classList.add('lit');
  w0 = innerWidth;
  h0 = innerHeight;
  pick(hand.colour);
  now.pos = goal();
  signs[Math.round(now.pos)].classList.add('on');
  now.art = picture(sheet());
  now.leaf = leaves();
  resize();
  shelf();
  place();
  now.air = mixAir(now.pos);
  render();
  root.classList.add('drawn');
  if (pinned) {
    document.title += ' ready';
  }
  last = performance.now();
  go();
}
window.world = {
  hand,
  B: () => now.B,
  dirt: () => (now.dirty = true),
  mouse,
  bomb,
  DO,
  step,
  render,
  type,
  where: () => ({ piece: now.piece, Q: now.Q, pos: now.pos, S: now.S, V: now.V, quality: now.quality, W, H }),
  run(n) {
    for (let i = 0; i < n; i++) step(0.05);
    render();
    return n;
  },
};
window.photograph = (u, warm = 1) => {
  q.set('u', u);
  step(0.05);
  world.run(warm);
};
if (room()) start();
else
  addEventListener('resize', function f() {
    if (room()) {
      removeEventListener('resize', f);
      start();
    }
  });
