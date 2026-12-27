/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap sends one ring of water out across the floor. Scrolling stays native over the dials.
export class Hands {
  constructor(el, on) {
    this.x = this.y = 0;
    this.sx = 0.5;
    el.addEventListener('click', (e) => {
      if (!document.documentElement.classList.contains('lit')) return;
      this.sx = e.clientX / innerWidth;
      const point = on.ground(this.sx, e.clientY / innerHeight);
      if (!point) return;
      [this.x, this.y] = point;
      const what = on.pick(...point);
      if (what?.startsWith('dial')) return on.turn(Number(what[4]));
      on.tap(what, ...point);
      if (what !== 'bomb') on.splash(...point);
    });
  }
}
