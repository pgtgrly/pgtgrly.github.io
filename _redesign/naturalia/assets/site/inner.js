/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The head of a blog page, a post, or a page that isn't there: paper, one plate or three, and whoever has got out of it.
// It draws while something grows or walks, and then it stops.
import { whenIdle } from './visible.js';
import { open } from './folio/gl.js';
import { Press } from './folio/press.js';
import { Sheet } from './folio/sheet.js';
import { $, $$, Book } from './book.js';
import { Runaway } from './runaway.js';
import lost from './plates/lost.js';
import plant from './plates/plant.js';

const PLATES = { plant, lost };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const canvas = $('.world');
const mast = $('.mast');

async function start() {
  const gl = open(canvas);
  if (!gl) return root.classList.remove('js');
  const press = new Press(gl);
  await press.ready();
  const sheets = $$('[data-plate]').map(
    (el) => new Sheet(el, PLATES[el.dataset.plate](press, null, el), press),
  );
  const book = Object.assign(Object.create(Book.prototype), {
    press,
    canvas,
    sheets,
    extras: [],
    holes: Array(8).fill(-999),
    fold: null,
    y: 0,
  });
  const newt = document.body.classList.contains('lost') ? new Runaway(press, book) : null;
  let [before, awake] = [0, false];

  function fit() {
    book.W = root.clientWidth;
    book.phone = book.W < 720;
    book.D = Math.min(devicePixelRatio || 1, 2);
    const y = scrollY;
    for (const s of sheets) {
      s.measure(book.D, y, book.phone);
      s.turned = 1;
    }
    const ends = [mast, ...sheets.map((s) => s.el)].map((el) => el.getBoundingClientRect().bottom + y);
    book.H = Math.round(Math.max(...ends) + 70);
    [canvas.width, canvas.height] = [Math.round(book.W * book.D), Math.round(book.H * book.D)];
    canvas.style.height = `${book.H}px`;
    if (newt) {
      newt.long = book.phone ? 104 : 150;
      const [x, t, w, h] = sheets[0].rect;
      newt.spots = [[x + w * 0.3, t + h + newt.long * 0.12, -0.5]];
      newt.out = true;
    }
    draw();
  }
  function draw() {
    for (const s of sheets) s.cut(0, book.H);
    const view = [0, 0, book.W, book.H];
    press.page(view, [canvas.width, canvas.height], book.W);
    press.sheet(view, {});
    for (const s of sheets) book.print(s, view);
    for (const more of book.extras) more(view);
  }
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - before) / 1000));
    before = now;
    let busy = false;
    for (const s of sheets) {
      if (still) {
        s.ready(true);
        s.finish();
      } else s.ready();
      s.tick(dt);
      busy ||= s.due || !s.done || s.stale.some(Boolean);
    }
    if (newt?.tick(dt, still) && !still) busy = true;
    draw();
    awake = busy && !document.hidden;
    if (awake) requestAnimationFrame(loop);
  }
  const wake = () => {
    if (awake) return;
    awake = true;
    before = performance.now();
    requestAnimationFrame(loop);
  };
  for (const s of sheets) {
    Object.assign(s, { still, wake });
    // a plant that is touched sways
    s.el.addEventListener('click', (e) => {
      const b = s.el.getBoundingClientRect();
      const it = s.who(e.clientX - b.left, e.clientY - b.top);
      if (it) s.touch(it);
      wake();
    });
  }
  document.addEventListener('click', (e) => newt?.touch(e.clientX, e.clientY + scrollY) && wake());
  document.addEventListener('visibilitychange', () => !document.hidden && wake());
  let wide = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === wide) return;
    wide = innerWidth;
    fit();
    wake();
  });
  fit();
  wake();
  window.world = { sheets, book, newt };
}
// the words come first
document.fonts.ready.then(() => whenIdle(() => start().catch(() => root.classList.remove('js'))));
