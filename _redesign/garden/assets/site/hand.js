/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap has one place on the ground. A moving finger belongs to the page.
export class Hand {
  constructor(w, view) {
    this.first = [];
    w.canvas.addEventListener(
      'click',
      (e) => {
        if (!w.ready) return;
        const b = w.canvas.getBoundingClientRect();
        const p = view.under(view.cam, e.clientX - b.left, e.clientY - b.top);
        if (this.first.some((hit) => hit(p))) w.redraw?.();
      },
      { signal: w.signal },
    );
  }
}
