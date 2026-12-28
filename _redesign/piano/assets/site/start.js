/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Starts the piano, keeps it going, and steps aside for the plain page when there is no 3D.
import { $, ask, band, canvas, paper, pinned, root, still } from './page.js';
import { rng } from './kit/shape.js';
import { Card } from './gl.js';
import { loaded } from './faces.js';

const plain = () => {
  root.classList.remove('js', 'lit', 'on');
};
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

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
  await loaded; // the words are measured, and the letters drawn, in their own typeface
  while (!pinned && !w.draw.ready) await wait(30);
  w.draw.begin(rng(3));
  root.classList.add('lit');
  while (!w.open()) await new Promise((done) => addEventListener('resize', done, { once: true }));
  w.advance(0, true);
  w.render();
  root.classList.add('on');
  follow(w);
  if (!band) windowed(w);
  if (pinned) return void (document.title += ' ready');
  if (still) {
    addEventListener('scroll', () => w.redraw(), { passive: true });
    return w.redraw();
  }
  go(w);
}

// what the tools that photograph the page ask for
function windowed(w) {
  window.world = { w, run: (n) => w.steps(n) };
  window.photograph = (u, warm = 20) => w.photograph(u, warm);
  if (!pinned) return;
  canvas.style.transition = paper.parentElement.style.transition = 'none';
  w.photograph(ask('u', 0), ask('warm', 10));
}

// another size of window, or words that take more room than they did
function follow(w) {
  const again = () => {
    const k = w.way ? scrollY / Math.max(1, w.way.end) : 0;
    if (!w.fit()) return;
    if (w.way) scrollTo({ top: k * w.way.end, behavior: 'instant' });
    w.advance(0, true);
    w.render();
  };
  addEventListener('resize', () => {
    if (canvas.clientWidth !== w.p.W || Math.abs(canvas.clientHeight - w.p.H) > 130) again();
  });
  if (!band) {
    const size = new ResizeObserver(() => {
      if (Math.abs(paper.offsetHeight - w.high) > 2) again();
      else if (w.way.board() && w.calm) w.redraw();
    });
    size.observe(paper);
    size.observe($('.writing'));
  }
}

function go(w) {
  let before = performance.now(),
    slow = 0;
  const frame = (now) => {
    const dt = Math.max(0, now - before) / 1000;
    before = now;
    requestAnimationFrame(frame);
    if (document.hidden || (band && scrollY > w.p.H + 40)) return;
    // too slow for a while: fewer pixels. Before the picture: a new size empties the canvas
    if (dt < 1.5) slow = dt > 1 / 34 ? slow + Math.min(dt, 0.5) : Math.max(0, slow - dt * 0.5);
    if (slow > 1.6 && w.scale > 0.5) {
      slow = -2;
      w.scale = Math.max(0.5, w.scale * 0.8);
      w.fit();
    }
    w.advance(Math.min(0.05, dt));
    w.render();
  };
  requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => (before = performance.now()));
}
