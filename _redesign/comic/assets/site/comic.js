/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The comic itself, for browsers that can draw it (main.js finds out): the press, the book and everybody in it.
import { Book } from './book.js';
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
  root.classList.add('inked'); // the page loses its flat colours, and may change size
  book.size();
  if (pinned || story.still) {
    await go(Number(asked.get('u') || 0), Number(asked.get('warm') || 26));
  } else {
    // The name is already on the paper. The other panels draw themselves as they come into view.
    book.settle(first, 1, false);
    book.shoot();
  }
  const measure = () => {
    if (
      root.clientWidth === book.wide &&
      innerHeight <= book.tall * 1.02 &&
      Math.abs(box.offsetHeight - book.long) <= 1
    )
      return;
    book.size();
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
  return book.open(pinned ? 0 : undefined);
}
