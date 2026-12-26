/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The boards of black leather that carry the words. The page says where each one is and how big; it is cut to that size, and hung there on two rods.
import { board } from './cast/frame.js';
import { Puppet } from './puppet.js';

const OUT = 20; // pixels: a board this far off the screen isn't drawn

export class Boards {
  /** sections: the parts of the page. put: hands a cut piece to the graphics chip. */
  constructor(sections, light, put) {
    Object.assign(this, { sections, light, put });
    this.all = sections.map((s) => s.querySelector('.board'));
    this.cut = [];
  }
  /** Cuts again whatever has changed its size. high: of the window. */
  fit(high) {
    this.all.forEach((b, i) => this.sections[i].style.setProperty('--h', `${b.offsetHeight}px`));
    // one that is too long for the window goes by behind the menu
    const long = this.all.some((b) => !b.closest('.wide') && b.offsetHeight > high * 0.88 - 52);
    document.documentElement.classList.toggle('long', long);
    this.all.forEach((b, i) => {
      const W = Math.round((b.offsetWidth * 1000) / high),
        H = Math.round((b.offsetHeight * 1000) / high),
        old = this.cut[i];
      if (old?.W === W && old.H === H) return;
      this.light.drop(old?.piece);
      this.cut[i] = { W, H, piece: this.put(board(W, H)), a: 0, v: 0 };
    });
  }
  step(dt) {
    for (const b of this.cut) {
      b.v += (-b.a * 30 - b.v * 2.2) * dt;
      b.a += b.v * dt;
    }
  }
  /** Something has shaken the frame. */
  shake(by) {
    for (const b of this.cut) b.v += by;
  }
  draw({ vw, vh, hx }) {
    const px = 10 / vh,
      L = this.light;
    this.all.forEach((e, i) => {
      const r = e.getBoundingClientRect();
      if (r.bottom < -OUT || r.top > vh + OUT) return;
      const b = this.cut[i],
        x = (((r.left + r.right) / 2 / vw) * 2 - 1) * hx,
        y = 5 - r.top * px,
        s = (r.width * px) / b.W,
        c = Math.cos(b.a * 0.02),
        n = Math.sin(b.a * 0.02),
        { classList } = this.sections[i],
        // the first board stands on its rods, the others hang from them
        foot = classList.contains('wide') && !classList.contains('last');
      for (const k of [-1, 1])
        L.draw(
          Puppet.stick,
          [0.0032, 0, 0, -0.09, x + k * r.width * px * 0.36, foot ? y - r.height * px + 0.1 : y + 9],
          [0.1, 0, 0],
          0.9,
        );
      L.draw(b.piece, [c * s, -n * s, -n * s, -c * s, x, y], [0.07, 0, 0.0002]);
    });
  }
}
