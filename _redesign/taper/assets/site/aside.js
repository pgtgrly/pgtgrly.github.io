/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sound button is always at hand, but it never lies on words: while some pass under it, it steps back.
const ROOM = 5; // pixels round it that words stay out of
const EVERY = 120; // milliseconds from one look to the next
const WORDS = 'h2, h3, p, a, span, button';

const range = document.createRange();
// where the letters really are, line by line, and not the boxes that they stand in
function* letters(el) {
  for (const e of [el, ...el.querySelectorAll(WORDS)]) {
    if (!e.checkVisibility()) continue; // the words of the other apps
    for (const n of e.childNodes) {
      if (n.nodeType !== Node.TEXT_NODE || !n.data.trim()) continue;
      range.selectNode(n);
      yield* range.getClientRects();
    }
  }
}
const meet = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

export class Aside {
  constructor(el, world) {
    Object.assign(this, { el, world, last: -EVERY });
  }
  look(now = this.last + EVERY) {
    const { el, world } = this;
    if (!el || now - this.last < EVERY) return;
    this.last = now;
    const r = el.getBoundingClientRect();
    const box = { left: r.left - ROOM, right: r.right + ROOM, top: r.top - ROOM, bottom: r.bottom + ROOM };
    const under = world.places
      .flatMap((p) => p.pins)
      .some((p) => {
        if (!(p.shown > 0.05) || !meet(p.el.getBoundingClientRect(), box)) return false;
        for (const line of letters(p.el)) if (meet(line, box)) return true;
        return false;
      });
    el.classList.toggle('back', under && document.activeElement !== el);
  }
}
