/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// By hand: a tap on a pane, a figure, a candle or a slab; a drag that moves the sun.
import { clamp } from './kit/shape.js';
import { canvas, known } from './page.js';
import { w } from './world.js';
import { nearest } from './sky/hours.js';
import { seen, toWindow, view, walkTo } from './view/camera.js';

const FINGER = 22, // pixels
  DRAG = 7;

export const paneAt = (e) => w.sheet.under(...toWindow(e.clientX, e.clientY));

// go to a slab, or step back from it
export function go(k) {
  if (w.near === k) return;
  walkTo(k, w.still);
  document.documentElement.classList.toggle('near', !!k);
  w.crew.bored = 6;
}
// what a tap on a pane does
export function use(p) {
  if (p.g === 'studio') w.studio.light();
  else if (p.g === 'slab') {
    const s = w.pl.slabs.find((q) => p.x > q.x && p.x < q.x + q.w && p.y > q.y && p.y < q.y + q.h);
    if (s) go(s.k);
  } else if (p.g === 'orb') {
    w.goal = p.x < 0 ? 12 : 23.9;
    w.ring(p);
    known();
  } else {
    const out = w.loose.isOut(p),
      lifting = w.tool === 'out';
    if (lifting || out) w.loose.lift(p);
    if (!lifting) w.loose.stain(p, w.tool);
    else if (!out) w.crew.sees(p);
  }
  w.settle();
}
function tap(e) {
  const [x, y] = toWindow(e.clientX, e.clientY);
  if ((!w.near || w.near === 'studio') && w.crew.tap(x, y)) {
    known();
    w.settle();
    return;
  }
  const p = paneAt(e);
  if (w.near) {
    if (p?.g === 'studio' && w.near === 'studio') use(p);
    else if (p?.g !== 'slab') go(null);
    return;
  }
  const i = w.hall.flames.findIndex(([a, b, c]) => {
    const at = seen(a, b, c);
    return Math.hypot(e.clientX - at[0], e.clientY - at[1]) < FINGER;
  });
  if (i >= 0) {
    w.hall.own[i] = w.hall.lit[i] < 0.5;
    w.sound.play('wick');
    w.settle();
  } else if (p) use(p);
}

/* the sun follows the hand; the hour follows the sun */
let grab = null;
function drag(e) {
  const dx = e.clientX - grab.x,
    dy = e.clientY - grab.y;
  grab.far = Math.max(grab.far, Math.hypot(dx, dy));
  if (grab.far <= DRAG || w.near) return;
  w.held = true;
  canvas.classList.add('held');
  w.az = clamp(grab.az - (dx / view.w) * (w.pl.tall ? 90 : 120), -62, 62);
  w.el = clamp(grab.el - (dy / view.h) * 80, 14, 68);
  if (w.night < 0.5 || Math.abs(dx) > 60) w.hour = nearest(w.az, w.el);
  known();
  if (w.still) w.draw();
}
function hover(e) {
  const p = w.near ? null : paneAt(e),
    id = p ? p.id : -1;
  if (id === w.glassy.uHot.value) return;
  w.glassy.uHot.value = id;
  canvas.style.cursor = p ? 'pointer' : 'grab';
}
export function hands() {
  canvas.addEventListener('pointerdown', (e) => {
    grab = { x: e.clientX, y: e.clientY, far: 0, az: w.az, el: w.el };
    if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
  });
  addEventListener(
    'pointermove',
    (e) => {
      w.tx = (e.clientX / view.w) * 2 - 1;
      w.ty = (e.clientY / view.h) * 2 - 1;
      if (grab) drag(e);
      else if (e.target === canvas && e.pointerType === 'mouse') hover(e);
    },
    { passive: true },
  );
  for (const kind of ['pointerup', 'pointercancel'])
    addEventListener(kind, (e) => {
      if (!grab) return;
      const quick = grab.far <= DRAG && kind === 'pointerup' && e.target === canvas;
      grab = null;
      w.held = false;
      canvas.classList.remove('held');
      if (quick) tap(e);
    });
  canvas.addEventListener('pointerleave', () => {
    w.glassy.uHot.value = -1;
  });
}
