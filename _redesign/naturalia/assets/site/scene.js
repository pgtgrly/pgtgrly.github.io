/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The book is opened here: the plates are found on the page, put on the press, and drawn whenever something about them has changed.
import { whenIdle, whileVisible } from './visible.js';
import { caughtUp, lowPower } from './surface.js';
import { open } from './folio/gl.js';
import { Press } from './folio/press.js';
import { Sheet } from './folio/sheet.js';
import { $$, Book } from './book.js';
import { hands } from './hands.js';
import { Lens } from './lens.js';
import { Rag } from './rag.js';
import { Runaway } from './runaway.js';
import { Marble } from './folio/marble.js';
import { smooth } from './folio/sums.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';
import words from './words.js';
import fruit from './plates/fruit.js';
import name from './plates/name.js';
import colony from './plates/colony.js';
import plant from './plates/plant.js';
import shells from './plates/shells.js';
import twig from './plates/twig.js';

const PLATES = { name, colony, twig, plant, fruit, shells };

const root = document.documentElement;
const query = new URLSearchParams(location.search);
const pinned = query.has('u'); // a picture is being taken: nothing moves by itself
const still = query.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.querySelector('.world');
const gl = open(canvas);
if (!gl) {
  root.classList.remove('js');
  root.classList.add('flat');
  await new Promise(() => {}); // the page is whole without a picture
}
const info = gl.getExtension('WEBGL_debug_renderer_info');
const soft = /swiftshader|llvmpipe|software/i.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '');

const modest = soft || lowPower;
root.classList.add('lit', 'developing');
root.classList.toggle('bare', query.has('bare')); // for the picture that other sites show of this one
root.classList.toggle('still', still);
const press = new Press(gl);
const t0 = performance.now();
const sheets = $$('[data-plate]')
  .filter((el) => PLATES[el.dataset.plate])
  .map((el) => new Sheet(el, PLATES[el.dataset.plate](press, words, el), press));
const made = Math.round(performance.now() - t0);
const book = new Book(press, canvas, sheets);
const lens = new Lens(press, book);
const rag = new Rag(gl);
const marble = new Marble(press);
book.lens = lens;
book.marble = marble;
const newt = new Runaway(press, book);
try {
  await Promise.all([press.ready(), document.fonts.ready]);
} catch (error) {
  root.classList.remove('js', 'lit', 'developing');
  root.classList.add('flat');
  reportError(error);
  await new Promise(() => {});
}

if (still) marble.finish();
book.rag = rag;

const now = { u: 0, t: 0 };
let changed = true;
const sound = new Sound(plan);
const play = (what, more) => sound.play(what, more);
// Keep a little space between the sounds on a busy page.
const GAPS = { rub: 0.13, burin: 0.17, leaf: 0.3 };
const heard = (what, gain = 1) => sound.play(what, { gain, gap: GAPS[what] });

function fit() {
  book.measure({ still, soft: modest });
  book.lamp = [book.W * 0.32, book.H * 0.3];
  newt.measure();
  book.place(scrollY);
  book.guards(still);
  changed = true;
}
// all: whatever is needed is made at once, and not one piece a frame
function tick(dt, all) {
  now.t += dt;
  let more = false;
  const y = scrollY;
  if (Math.round(y * book.D) / book.D !== book.y) changed = true;
  book.place(y);
  book.guards(still);
  now.u = book.at(y);
  const p = book.peel(y);
  // the first sheet can be heard while it leaves its copper
  if (book.rolling(p) && Math.abs(p - (now.p ?? p)) > 0.0015) heard('leaf', 1.2);
  now.p = p;
  sound.mood(Math.min(5, Math.floor(now.u + 0.45)));
  root.style.setProperty('--off', smooth(0.08, 0.24, p).toFixed(3));
  root.style.setProperty('--on', smooth(0.46, 0.56, p).toFixed(3));
  for (const s of sheets) {
    const [, top, , h] = s.rect;
    s.window = [y - top, y - top + book.H * 0.86];
    if (top > y + book.H * 1.2 || top + h < y - book.H * 0.2) continue;
    if (s.ready(all) && !s.due) {
      // The first lines are already cut in the copper. Colour them once the name can be read.
      if (s === book.first && !s.finished) s.age = 2.6;
      changed = true;
    } // half a plate is nothing to show
    more ||= s.due;
    s.tick(dt);
    if (s.lifted && s.turned > 0.05 && !s.heard) {
      s.heard = true;
      heard('leaf', 0.8);
    }
    if (s.age > 0 && s.age < 3) heard('burin');
  }
  if (lens.tick(dt)) changed = true;
  if (newt.tick(dt, still)) changed = true;
  if (y + book.H * 0.62 > book.last) {
    if (marble.clock < 0) marble.clock = 0;
    // whoever has read as far as this finds it back where it belongs
    newt.home = true;
    const gone = sheets[0].items.find((it) => it.name === 'gone');
    if (gone?.hollow) {
      gone.hollow = false;
      gone.still = false;
      gone.holds = true;
      sheets[0].all();
    }
  }
  if (y + book.H > book.last && marble.tick(dt)) changed = true;
  return more;
}
function draw() {
  let cut = 0;
  for (const s of sheets) cut += s.cut(book.y - book.pad, book.y + book.H + book.pad) ?? 0;
  if (cut || lens.moved) lens.cut();
  if (!cut && !changed) return false;
  // Behind the loader nobody sees the page, and the card has the other plates to make
  const hidden = !still && window.loading?.busy;
  if (!hidden) {
    if (book.y + book.H > book.last) marble.float();
    book.draw();
  }
  if ((scrollY > 0 && scrollY >= book.long) || book.first?.prints[0].pictures)
    root.classList.remove('developing');
  changed = hidden;
  return !hidden;
}

/* ---- running ---- */
let before = 0;
let fence = null;
function release() {
  if (fence) gl.deleteSync(fence);
  fence = null;
}
function loop(when) {
  // A timer can submit several full engravings while the browser is
  // presenting just one. Poll without blocking scroll, then use the latest
  // position for both the sheet and the words that go with it.
  if (fence) {
    if (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) return;
    release();
  }
  if (soft && !changed && when - before < 30 && Math.round(scrollY * book.D) / book.D === book.y) return;
  const dt = Math.min(soft ? 0.2 : 0.05, Math.max(0.001, (when - before) / 1000));
  before = when;
  tick(dt);
  if (draw() && modest) fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
}
function wake() {
  changed = true;
  if (!still || document.hidden) return;
  const until = performance.now() + 6;
  let more;
  while ((more = tick(0.02)) && performance.now() < until);
  if (more) reprint();
  draw();
}
function pose(u, warm) {
  scrollTo({ top: book.scroll(u), behavior: 'instant' });
  for (let i = 0; i < 2; i++) tick(0.001, true);
  if (!query.has('age')) {
    for (const s of sheets) if (s.turned >= 0.99) s.finish();
    if (u > 4.6) marble.finish();
  }
  for (let i = 0; i < warm; i++) tick(0.034, true);
  changed = true;
  draw();
}
// Both studio plates change together. A reduced-motion visit only needs one pull of the press.
let pending = false;
function reprint() {
  if (pending || !still || document.hidden) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    wake();
  });
}
for (const s of sheets) Object.assign(s, { still, reprint, wake: () => wake(), play: (...a) => play(...a) });
fit();
hands({ book, sheets, lens, rag, newt, play, wake, heard });
addEventListener('resize', () => {
  if (innerWidth === book.W && Math.abs(innerHeight - book.H) < 90 && book.phone) return; // a phone's address bar
  fit();
  wake();
});
addEventListener('load', fit);
document.addEventListener('visibilitychange', () => !document.hidden && wake());
addEventListener('scroll', reprint, { passive: true });
if (pinned) pose(Number(query.get('u')), Number(query.get('warm') ?? 20));
else {
  if (still) {
    sheets.forEach((s) => s.finish());
    wake();
  } else
    whileVisible(loop, {
      pause: release,
      resume(time) {
        before = time;
      },
    });
  // the rest of the plates are got ready while nobody is waiting for them, one at a time
  const idle = () => whenIdle(next, { fallback: 200 });
  const next = () => {
    const s = sheets.find((one) => one.due);
    if (!s) return;
    s.ready();
    const [, top, , height] = s.rect;
    if (top < scrollY + book.H && top + height > scrollY) wake();
    setTimeout(idle, 60);
  };
  setTimeout(idle, 1200);
  // behind the loader there is nobody to wait for: every plate is got ready there
  const left = () => sheets.reduce((n, s) => n + (s.due ? 1 + (s.plate.needs?.length ?? 0) : 0), 0);
  const whole = async () => {
    for (let s; window.loading.on && (s = sheets.find((one) => one.due));) {
      s.ready();
      window.loading.to(1 - left() / jobs);
      await caughtUp(gl);
    }
  };
  const jobs = Math.max(1, left());
  window.loading?.wait(whole());
}
window.world = {
  run: (n) => {
    for (let i = 0; i < n; i++) tick(0.034, true);
    changed = true;
    draw();
  },
  state: () => ({
    u: +now.u.toFixed(2),
    made,
    D: book.D,
    soft,
    err: gl.getError(),
    size: [book.W, book.H],
    slow: Object.fromEntries(sheets.map((s, i) => [s.el.dataset.plate + i, Math.round(s.slow ?? 0)])),
    tall: book.end,
  }),
  sheets,
  book,
  lens,
  newt,
  marble,
  sound,
  gl,
};
window.photograph = pose;
if (pinned) document.title += ' ready';
