/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Lights the lamp, keeps the picture going, and steps aside for the plain page when there is no 3D.
import { bookmark } from './reader.js';
import { pageTurns } from './page-turns.js';
import { whileVisible } from './visible.js';
import { ask, band, canvas, pinned, root, still } from './page.js';
import { Card } from './gl.js';
import { loaded } from './faces.js';

const plain = () => {
    root.classList.remove('js', 'lit', 'on');
  },
  wait = (ms) => new Promise((done) => setTimeout(done, ms));

export async function begin(World) {
  const card = new Card(canvas);
  if (!card.good) return plain();
  canvas.addEventListener('webglcontextlost', plain);
  try {
    await run(new World(card));
  } catch (e) {
    plain();
    reportError(e);
  }
}
async function run(w) {
  await loaded; // the print is measured in its own typeface
  while (!pinned && !w.programs.every((p) => w.card.done(p))) await wait(30);
  for (const p of w.programs) w.card.use(p);
  const restore = band ? null : bookmark('.lay');
  root.classList.add('js', 'lit');
  while (!w.open()) await new Promise((done) => addEventListener('resize', done, { once: true }));
  restore?.();
  while (pinned && w.waiting) await wait(60);
  w.advance(0, true);
  if (!pinned && !still) w.rise = 1.1;
  w.render();
  root.classList.add('on');
  follow(w);
  tools(w);
  if (pinned) return void (document.title += ' ready');
  if (still) {
    addEventListener('scroll', w.redraw, { passive: true });
    return w.redraw();
  }
  go(w);
}

// what the tools that photograph the page ask for
function tools(w) {
  window.world = { w, run: (n) => w.steps(n) };
  if (band) return void (pinned && w.steps(6));
  window.photograph = (u, warm = 20) => w.photograph(u, warm);
  if (!pinned) return;
  canvas.style.transition = 'none';
  w.photograph(ask('u', 0), ask('warm', 10));
}

// another size of window, or words that take more room than they did
function follow(w) {
  const turns = band ? null : pageTurns('.lay');
  if (turns) canvas.addEventListener('webglcontextlost', turns.dispose, { once: true });
  const again = () => {
    w.advance(0, true);
    w.render();
  };
  addEventListener('resize', () => {
    if (!root.classList.contains('lit')) return;
    const { W, H } = w.place;
    if (canvas.clientWidth !== W || Math.abs(canvas.clientHeight - H) > 130) {
      w.fit();
      turns?.fit();
      again();
    }
  });
  let high = document.body.offsetHeight;
  new ResizeObserver(() => {
    if (Math.abs(document.body.offsetHeight - high) < 2) return;
    high = document.body.offsetHeight;
    w.measure();
    if (still) w.redraw();
  }).observe(document.body);
}

function go(w) {
  let before = performance.now(),
    slow = 0;
  const frame = (now) => {
    const took = Math.max(0, now - before) / 1000;
    before = now;
    if (w.away) return;
    // too slow for a while: fewer pixels. Before the picture: a new size empties the canvas
    if (took < 1.5) slow = took > 1 / 34 ? slow + Math.min(took, 0.5) : Math.max(0, slow - took * 0.5);
    if (slow > 1.6 && w.scale > 0.5) {
      slow = -2;
      w.scale = Math.max(0.5, w.scale * 0.8);
      w.fit();
    }
    w.advance(Math.min(0.05, took), false, Math.min(0.5, took));
    w.render();
  };
  whileVisible(frame, {
    target: band ? canvas : null,
    resume(time) {
      before = time;
    },
  });
}
