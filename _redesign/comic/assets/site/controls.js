/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The buttons, and what happens when somebody pokes a panel.
import { apps } from './apps.js';

const STILL = 9; // a pointer that moved further than this was scrolling
const CHOICES = 30; // drawings from a choice to what comes of it, for a page that doesn't move

export function controls(book, story, press) {
  const { box, hand } = book;
  const again = () => {
    scrollTo({ top: 0, behavior: story.still ? 'auto' : 'smooth' });
    if (story.still) return book.stale();
    setTimeout(() => book.views.forEach((v) => (v.age = 0)), 500);
  };
  const plate = (button) => {
    const on = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', on);
    press.U.uInk.value.setComponent(Number(button.dataset.ink), on ? 1 : 0);
    book.stale();
  };
  document.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (button?.dataset.do === 'fuse') story.choose(story.fuse === 'out' ? 'lit' : 'out');
    if (button?.dataset.do === 'again') again();
    if (button?.dataset.ink) plate(button);
  });

  let down = [0, 0];
  addEventListener('pointerdown', (e) => (down = [e.clientX, e.clientY]), { passive: true });
  box.addEventListener('click', (e) => {
    const el = e.target.closest('[data-scene]');
    if (!el || e.target.closest('a, button, h2, h3')) return;
    if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > STILL) return;
    const v = book.views.find((one) => one.el === el);
    if (!v?.scene) return;
    v.scene.updateMatrixWorld(true);
    v.tap(hand.through(v, e.clientX, e.clientY), story);
    if (story.still) book.settle(v, 14, false);
  });
  // a post that is pointed at makes the letters jump
  for (const a of box.querySelectorAll('.list a'))
    a.addEventListener('pointerenter', () => {
      const v = book.find('mail');
      if (v?.scene && !story.still) v.tap(null, story);
    });
  apps.on(({ app }) => {
    const v = book.find('strip');
    if (!v?.scene) return null;
    const done = v.turn(app, story);
    if (story.still) book.settle(v, CHOICES);
    return done;
  });
  return {
    // every panel shows what came of a choice at once, when nothing moves
    settle: () => book.views.forEach((v) => v.scene && book.settle(v, CHOICES)),
  };
}
