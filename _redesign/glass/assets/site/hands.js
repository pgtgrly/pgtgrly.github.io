/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Scrolling and tapping lead to the same five panes.
import { canvas, known, root, posed, $$ } from './page.js';
import { w } from './world.js';
import { seen, toWindow, walkTo } from './view/camera.js';

const FINGER = 22;
const panes = [null, ...$$('.slab').map((s) => s.dataset.k)];
const span = () => Math.max(1, document.scrollingElement.scrollHeight - innerHeight);
const shoulder = () =>
  Math.max(0, Math.min(panes.length - 1, Math.round((scrollY * (panes.length - 1)) / span())));
export const paneAt = (e) => w.sheet.under(...toWindow(e.clientX, e.clientY));

function arrive(k, now = false) {
  if (w.near === k) return;
  walkTo(k, w.still || posed || now);
  w.depart = performance.now();
  root.classList.toggle('near', !!k);
  if (k) {
    known();
    root.classList.remove('tools-open');
    const b = document.querySelector('[data-bench]');
    b.setAttribute('aria-expanded', 'false');
    b.textContent = 'Glazier’s bench';
  }
  w.crew.bored = 6;
  if (w.still && !posed) w.draw();
}
export function go(k, now = false) {
  if (!root.classList.contains('lit')) return;
  const i = panes.indexOf(k);
  if (i < 0) return;
  scrollTo({ top: (span() * i) / (panes.length - 1), behavior: 'instant' });
  arrive(k, now);
}
export function read() {
  if (!posed && root.classList.contains('lit')) arrive(panes[shoulder()]);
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

export function hands() {
  canvas.addEventListener('click', (e) => {
    if (root.classList.contains('tools-open')) {
      document.querySelector('[data-bench]').click();
      return;
    }
    tap(e);
  });
  addEventListener('scroll', read, { passive: true });
}
