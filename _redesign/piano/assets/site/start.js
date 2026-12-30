/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Starts the piano, keeps it going, and steps aside for the plain page when there is no 3D.
import { whileVisible } from './visible.js';
import { $, ask, band, canvas, paper, pinned, root, still } from './page.js';
import { rng } from './kit/shape.js';
import { Card } from './gl.js';
import { bookmark } from './reader.js';
import { loaded } from './faces.js';

const plain = () => {
  root.classList.remove('js', 'lit', 'on', 'near', 'over', 'through');
  if (band) return;
  document.body.style.removeProperty('height');
  root.style.removeProperty('--pan');
  for (const e of document.querySelectorAll('.paper,.roll,.shot')) {
    e.style.removeProperty('transform');
    e.style.removeProperty('opacity');
  }
};
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

export async function begin(World) {
  const card = new Card(canvas);
  if (!card.good) return plain();
  let w;
  const close = () => {
    const app = w?.way?.reading();
    w?.stop();
    plain();
    if (app) $('.say')?.scrollIntoView({ block: 'center', behavior: 'instant' });
  };
  canvas.addEventListener('webglcontextlost', close, { once: true });
  try {
    w = new World(card);
    await run(w);
  } catch (e) {
    close();
    reportError(e);
  }
}
async function run(w) {
  await loaded; // the words are measured, and the letters drawn, in their own typeface
  while (!pinned && !w.stopped && !w.draw.ready) await wait(30);
  if (w.stopped) return;
  w.draw.begin(rng(3));
  const restore = band ? null : bookmark('.first, .day, .studio, .talks, .writing, .slip');
  root.classList.add('js', 'lit');
  while (!w.open()) await new Promise((done) => addEventListener('resize', done, { once: true }));
  if (w.stopped) return;
  restore?.((i, el, control) => {
    const at = control ? w.way.appAt : w.way.stops[i === 5 ? 6 : i];
    scrollTo({ top: at, behavior: 'instant' });
  });
  w.wind?.();
  w.advance(0, true);
  w.render();
  root.classList.add('on');
  follow(w);
  if (!band) windowed(w);
  if (pinned) return void (document.title += ' ready');
  if (still) {
    if (!band) addEventListener('scroll', () => w.redraw(), { passive: true, signal: w.signal });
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
    if (w.stopped) return;
    const k = w.way ? scrollY / Math.max(1, w.way.end) : 0,
      reading = w.way?.reading();
    if (!w.fit()) return;
    if (w.way) scrollTo({ top: reading ? w.way.appAt : k * w.way.end, behavior: 'instant' });
    w.advance(0, true);
    w.render();
  };
  addEventListener(
    'resize',
    () => {
      if (canvas.clientWidth !== w.p.W || Math.abs(canvas.clientHeight - w.p.H) > 130) again();
    },
    { signal: w.signal },
  );
  if (!band) {
    const size = new ResizeObserver(() => {
      if (Math.abs(paper.offsetHeight - w.high) > 2) again();
      else if (w.way.board() && w.calm) w.redraw();
    });
    w.signal.addEventListener('abort', () => size.disconnect(), { once: true });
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
    if (band && scrollY > w.p.H + 40) return;
    // too slow for a while: fewer pixels. Before the picture: a new size empties the canvas
    if (dt < 1.5) slow = dt > 1 / 34 ? slow + Math.min(dt, 0.5) : Math.max(0, slow - dt * 0.5);
    if (slow > 1.6 && w.scale > 0.5) {
      slow = -2;
      w.scale = Math.max(0.5, w.scale * 0.8);
      w.fit();
    }
    // A busy driver should not hold the paper back after a fast scroll.
    w.advance(
      Math.min(0.05, dt),
      !band && dt > 0.12 && w.tape.state === 'idle' && Math.abs(scrollY - w.from) > 4,
    );
    w.render();
  };
  whileVisible(frame, {
    target: band ? canvas : null,
    signal: w.signal,
    resume(time) {
      before = time;
    },
  });
}
