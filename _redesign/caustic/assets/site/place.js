/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything on the page is, in px from its top: what the light writes on, the print, and the borders between the cloths.
import { $$, band, root } from './page.js';
import { clamp } from './kit/shape.js';

const NONE = 1e6; // a cloth that isn't there

export const rect = (el) => {
  const b = el.getBoundingClientRect();
  return { x: b.left, y: b.top + scrollY, w: b.width, h: b.height };
};

export class Place {
  constructor() {
    this.W = this.H = 0;
    // each spot of light: which word it shows (data-word), or the words themselves (data-says, lines apart with |)
    this.spots = $$('.glow').map((el) => ({
      el,
      key: el.dataset.word,
      lines: (el.dataset.says ?? '').toUpperCase().split('|').filter(Boolean),
      cloth: +(el.closest('[data-cloth]')?.dataset.cloth ?? 0),
    }));
  }
  size(W, H) {
    Object.assign(this, { W, H, phone: W < 700 || W <= H, U: clamp(W / 12.8, 56, 130) });
  }
  measure() {
    this.page = Math.max(root.scrollHeight, this.H);
    this.edges = new Float32Array([0, NONE, NONE, NONE, NONE, NONE]);
    if (!band) for (const el of $$('[data-cloth]')) this.edges[+el.dataset.cloth] = rect(el).y;
    for (const s of this.spots) {
      Object.assign(s, rect(s.el));
      s.aspect = Math.round((s.w / s.h) * 20) / 20;
    }
    this.print = $$('.say, .nav, .foot').map(rect);
    this.says = $$('.say > *, .say li')
      .filter((el) => el.tagName !== 'UL')
      .map((el) => ({ el, ...rect(el), lit: -1 }));
  }
  // which cloth lies at this height
  cloth(y) {
    return this.edges.reduce((at, e, i) => (y > e ? i : at), 0);
  }
  // what the window shows of the pool: [top, end] in px of the window, or null
  pool(sy) {
    const top = this.edges[2] - sy,
      end = this.edges[3] - sy;
    return !band && top < this.H && end > 0 ? [top, end] : null;
  }
}
