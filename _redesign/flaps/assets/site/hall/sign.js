/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sign behind the wall: real words on an iron plate that stands across the way.
import { Parts, STUFF as S } from './parts.js';

export class Sign {
  constructor(el) {
    this.el = el;
  }
  /* the plate for these words, seen from where the way through ends. Its corners are for the hall's list */
  build({ vw, tall }, { eye, at }, deck) {
    const { el } = this;
    const px = tall ? Math.min(340, vw - 44) : 480;
    el.style.width = `${px}px`;
    const wide = tall ? 6.5 : 16.3;
    const [far, aside] = tall ? [14.5, 0] : [35, 12.4];
    const k = wide / px;
    const high = el.offsetHeight * k;
    const l = Math.hypot(at[0] - eye[0], at[2] - eye[2]);
    const [fx, fz] = [(at[0] - eye[0]) / l, (at[2] - eye[2]) / l];
    const mid = [eye[0] + fx * far - fz * aside, eye[2] + fz * far + fx * aside];
    const tilt = tall ? 0 : 0.34; // it looks a little towards the wheel
    const [s, c] = [fz * Math.cos(tilt) - fx * Math.sin(tilt), -(fx * Math.cos(tilt) + fz * Math.sin(tilt))];
    const top = [mid[0] + (s * wide) / 2, deck + (tall ? 0.7 : 2.4) + high, mid[1] + (c * wide) / 2];
    this.lies = [top, [-s * k, 0, -c * k], [0, -k, 0]];
    return this.#plate(top, s, c, wide, high, deck);
  }
  #plate(top, s, c, wide, high, deck) {
    const p = new Parts();
    // d to the right, h down, t towards you
    const at = (d, h, t) => [top[0] - s * d + c * t, top[1] - h, top[2] - c * d - s * t];
    const slab = (d0, h0, d1, h1, t0, t1, stuff) => {
      const q = (a, b, e, f, n) => p.quad(a, b, e, f, n, stuff);
      q(at(d0, h1, t1), at(d1, h1, t1), at(d1, h0, t1), at(d0, h0, t1), [c, 0, -s]);
      q(at(d0, h0, t0), at(d1, h0, t0), at(d1, h1, t0), at(d0, h1, t0), [-c, 0, s]);
      q(at(d0, h0, t0), at(d0, h0, t1), at(d1, h0, t1), at(d1, h0, t0), [0, 1, 0]);
      q(at(d0, h1, t0), at(d0, h1, t1), at(d1, h1, t1), at(d1, h1, t0), [0, -1, 0]);
      q(at(d0, h0, t0), at(d0, h1, t0), at(d0, h1, t1), at(d0, h0, t1), [s, 0, c]);
      q(at(d1, h0, t0), at(d1, h1, t0), at(d1, h1, t1), at(d1, h0, t1), [-s, 0, -c]);
    };
    const m = wide > 10 ? 0.7 : 0.3;
    const rim = m + (wide > 10 ? 0.22 : 0.12);
    slab(-m, -m, wide + m, high + m, -0.5, -0.08, S.plate);
    slab(-rim, -rim, wide + rim, -m, -0.6, 0.02, S.brass);
    slab(-rim, high + m, wide + rim, high + rim, -0.6, 0.02, S.brass);
    slab(-rim, -m, -m, high + m, -0.6, 0.02, S.brass);
    slab(wide + m, -m, wide + rim, high + m, -0.6, 0.02, S.brass);
    const foot = top[1] - deck;
    for (const d of [1, wide - 1]) slab(d - 0.16, high + rim, d + 0.16, foot, -0.42, -0.14, S.steel);
    return p.corners;
  }
  /* the words are laid on it as it is seen now. shown: how clearly */
  lay(cam, { vw, vh }, shown) {
    const m = shown > 0 ? cam.css(...this.lies, vw, vh) : '';
    if (m) this.el.style.transform = m;
    this.el.style.opacity = shown;
    this.el.classList.toggle('away', !m);
  }
}
