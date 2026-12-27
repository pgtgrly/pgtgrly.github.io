/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap cuts a thread or greets one of the figures. The page owns all movement.
export class Hands {
  constructor(w, swarm, crew, fuse) {
    this.w = w;
    addEventListener('click', (e) => {
      if (e.target.closest?.('a,button') || w.still) return;
      w.idle = 0;
      const who = crew.at(e.clientX, e.clientY);
      if (who) return crew.touch(who);
      const i = swarm.pick(e.clientX, e.clientY);
      if (i < 0) return;
      swarm.cut(i, 0, 0.2, 0);
      crew.notice(i);
      w.sound.play('snip', { pan: (e.clientX / w.W) * 2 - 1 });
    });
    document.querySelector('.fuse')?.addEventListener('click', () => fuse.light());
  }
  home() {
    this.w.sway.X = this.w.sway.x = 0;
    this.w.idle = 0;
  }
}
