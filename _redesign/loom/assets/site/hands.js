/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Only a completed tap reaches the cloth. A finger anywhere else can keep scrolling.
export class Hands {
  constructor(w) {
    this.slack = { x: 0, y: 0, a: 0 };
    this.on = 0;
    w.canvas.addEventListener(
      'click',
      (e) => {
        this.x = e.clientX;
        this.y = e.clientY + (w.band ? scrollY : 0);
        this.on = 1.8;
        if (!w.band) {
          const who = w.crew.under(this.x, this.y + w.Y);
          if (who === 'bomb') w.fuse.light();
          else if (who) w.crew.greet(who);
        }
        if (!w.calm) w.air.push(this.x, this.y, 70, 11);
        w.redraw();
      },
      { signal: w.signal },
    );
    const actions = {
      snip: () => {
        const { r } = w.air;
        w.holes.snip(w.W * (0.25 + r() * 0.5), w.Y + w.H * (0.2 + r() * 0.4));
      },
      fuse: () => w.fuse.light(),
      wave: () => ['robot', 'dog'].forEach((who) => w.crew.greet(who)),
    };
    for (const b of document.querySelectorAll('[data-do]')) {
      b.addEventListener(
        'click',
        () => {
          actions[b.dataset.do]?.();
          w.redraw();
        },
        { signal: w.signal },
      );
    }
  }
  step(dt) {
    this.on = Math.max(0, this.on - dt);
    this.slack.a = Math.max(0, this.slack.a - dt * 0.16);
  }
}
