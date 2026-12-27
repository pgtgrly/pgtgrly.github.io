/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pointer: drag to draw a line that holds, tap on things, tap on Botch. And what the page itself is asked to do.
import { GREY, RED, BLUE, GOLD } from './pen.js';
import { canvas, still } from './page.js';
import { Z, hero, G } from './stage.js';
import { boxes } from './writing.js';
import { stepOf, where, glide } from './scrolling.js';
import { A, hop } from './runner.js';
import { drawn, commit } from './lines.js';
import { E } from './eraser.js';
import { M, flat } from './pencil.js';
import { wake } from './hands.js';
import { settle, later } from './clocks.js';
import { joy } from './errands.js';
const { hypot } = Math;

const LINES = 7; // so many of yours stay at once
const moved = (e) => Object.assign(M, { x: e.clientX, y: e.clientY, in: 1, moved: G.time });
const down = (e) => {
  if (e.button) return;
  wake();
  moved(e);
  M.down = { id: e.pointerId, x: e.clientX, y: e.clientY, p: flat(e.clientX, e.clientY, Z[A.i].z) };
  if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
};
const begin = (p) => {
  G.count = (G.count || 0) + 1;
  const line = {
    pts: [p],
    a: 1,
    age: 0,
    z: Z[A.i].z,
    seed: 1 + drawn.length * 3.3 + (G.time % 7),
    ink: [GREY, RED, BLUE, GOLD][G.count % 4],
  };
  drawn.push(line);
  if (drawn.length > LINES) drawn[0].age = 99;
  return line;
};
const move = (e) => {
  const list = e.getCoalescedEvents?.() || [],
    m = M.down;
  moved(e);
  M.overText = !!e.target.closest?.('.box,.top,.pad');
  if (!m || e.pointerId !== m.id || still) return;
  if (!m.d && hypot(e.clientX - m.x, e.clientY - m.y) > 7) m.d = begin(m.p);
  if (!m.d) return;
  for (const c of list.length ? list : [e]) {
    const p = flat(c.clientX, c.clientY, m.d.z),
      l = m.d.pts.at(-1);
    if (hypot(p[0] - l[0], p[1] - l[1]) > 0.16 && m.d.pts.length < 220) m.d.pts.push(p);
  }
  G.lines = 1;
};
const tap = (e) => {
  const [x, y] = flat(e.clientX, e.clientY, hero.z),
    z = Z[A.i];
  if (hypot(x - hero.x, y - hero.y - 0.8) < 1.1) {
    if (A.mode === 'auto' && !A.hop && !A.run && !A.gone && !still) hop(hero.x + 0.01, hero.y);
    G.poke = G.time;
    if (!A.gone && !still) G.ask(() => joy(0.7)); // Fetch has something to say to that
  } else if (z.i === 0 && hypot(x - E.x, y - E.y) < 1.8) {
    if (E.state === 'rest') E.next = -1;
  } else z.tap?.(x, y, G);
};
const lift = (e) => {
  const m = M.down;
  if (!m || e.pointerId !== m.id) return;
  M.down = null;
  if (m.d) commit(m.d);
  else if (e.type === 'pointerup') tap(e);
  if (e.pointerType !== 'mouse') M.in = 0;
};
export const pointer = () => {
  canvas.addEventListener('pointerdown', down);
  addEventListener('pointermove', move, { passive: true });
  addEventListener('pointerup', lift);
  addEventListener('pointercancel', lift);
  document.documentElement.addEventListener('pointerleave', () => (M.in = 0));
};
// scrolling takes over from playing; a link that gets the focus brings its part of the desk along
export const page = () => {
  const letGo = () => A.mode === 'play' && (A.last = -99);
  addEventListener('wheel', () => (wake(), letGo()), { passive: true });
  addEventListener('touchmove', (e) => e.target.closest?.('.pad') || M.down?.d || letGo(), { passive: true });
  document.addEventListener('focusin', (e) => {
    const b = boxes.find((box) => box.el.contains(e.target));
    if (!b || b.zone.i === Math.round(where())) return;
    scrollTo({ top: b.zone.i * stepOf(), behavior: 'instant' });
    if (still) later();
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-do]');
    if (e.target.closest?.('a[href="#top"]')) {
      e.preventDefault();
      glide(0);
    }
    if (!b) return;
    wake();
    for (const z of Z) z.act?.(b.dataset.do, G);
    if (still) settle();
  });
};
