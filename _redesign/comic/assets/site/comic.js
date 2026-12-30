/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The comic itself, for browsers that can draw it (main.js finds out): the press, the book and everybody in it.
import { Book } from './book.js';
import { bookmark, afterTurn } from './reader.js';
import { controls } from './controls.js';
import { Hand } from './hand.js';
import { photo } from './photo.js';
import { Press } from './press.js';
import { Sound } from './sound/sound.js';
import { Story } from './story.js';
import { plan } from './tune.js';

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const SMALL = 600; // a window narrower or lower than this gets finer dots and sharper lines
const FINE = 3.6;

/* asked: what the address asks for (?u, ?still, ?warm). lost(): the browser took the graphics away */
export async function comic(box, asked, lost) {
  const canvas = box.querySelector('.press');
  const press = new Press(canvas);
  const small = Math.min(innerWidth, innerHeight) < SMALL;
  if (small) press.U.uPitch.value = FINE;
  const sound = new Sound(plan);
  let book = null;
  let page = null;
  const story = new Story({
    still: reduced.matches || asked.has('still'),
    sound: (name) => sound.play(name),
    status: box.querySelector('[role=status]'),
    quake: () => {
      box.classList.remove('quake');
      void box.offsetWidth; // so that it starts again
      box.classList.add('quake');
    },
    changed: (what) => {
      if (what === 'letters') book.find('finale').fresh = false;
      else if (what === 'choice') story.still && page.settle();
      else book.layout();
    },
  });
  const sharp = Math.min(devicePixelRatio || 1, small ? 2 : 1.6);
  book = new Book({ box, canvas, press, story, hand: new Hand(box), sharp });
  const pinned = asked.has('u');
  page = controls(book, story, press, pinned);
  const go = photo(book, story);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    book.closed = true;
    lost();
  });

  const first = book.views.find((v) => v.el.getBoundingClientRect().bottom > 0) || book.views[0];
  await Promise.all([press.prepare(), book.prepare(first), document.fonts.ready]);
  if (book.closed) return;
  // The reader may have changed the app, or turned a page, while the
  // inks were mixing. Start with what they can see on the paper now.
  const visible = (v) => {
    const r = v.el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  };
  if (!pinned) await Promise.all(book.views.filter(visible).map((v) => book.prepare(v)));
  if (book.closed) return;
  const restore = bookmark('[data-stop]');
  root.classList.add('inked');
  book.size();
  restore();
  book.follow(true);
  if (pinned) await go(Number(asked.get('u') || 0), Number(asked.get('warm') || 26));
  else {
    story.woke ||= scrollY > 0;
    for (const v of book.views)
      if (v.ready && book.near(v)) book.settle(v, story.still ? 26 : 1, story.still);
    book.shoot();
  }
  const pages = [...box.querySelectorAll('[data-stop]')];
  const sheets = () =>
    pages.map((el) => ({ el, y: el.getBoundingClientRect().top + scrollY, h: el.offsetHeight }));
  let sheetsNow = sheets();
  // Some mobile browsers have already moved their scroll anchor when
  // resize fires. Keep the last position measured on the previous sheet.
  let previousY = scrollY,
    viewport = innerWidth;
  if (!pinned)
    addEventListener(
      'scroll',
      () => {
        if (innerWidth === viewport) previousY = scrollY;
      },
      { passive: true },
    );
  const measure = () => {
    if (book.closed) return;
    const turned = root.clientWidth !== book.wide;
    if (!turned && innerHeight <= book.tall * 1.02 && Math.abs(box.offsetHeight - book.long) <= 1) return;
    const line = (turned ? previousY : scrollY) + book.tall / 3;
    const at = sheetsNow.findLastIndex((p) => p.y <= line);
    const previous = sheetsNow[at];
    book.size();
    sheetsNow = sheets();
    if (turned && previous && !pinned) {
      const current = sheetsNow[at];
      const fraction = (line - previous.y) / Math.max(1, previous.h);
      const y = current.y + current.h * fraction - book.tall / 3;
      scrollTo({ top: afterTurn(y, current.el), behavior: 'instant' });
      book.follow(true);
    }
    viewport = innerWidth;
    previousY = scrollY;
    if (pinned) book.shoot();
  };
  new ResizeObserver(measure).observe(box);
  addEventListener('resize', measure);
  document.fonts.ready.then(() => book.layout());
  reduced.addEventListener('change', () => {
    story.still = reduced.matches;
    book.stale();
  });
  if (!pinned) book.run();
  // behind the loader all panels are made, without a breath in between
  const whole = book.open(pinned || window.loading?.on ? 0 : undefined);
  window.loading?.wait(whole);
  return whole;
}
