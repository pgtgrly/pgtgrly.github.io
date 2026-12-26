/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// His words, over the picture. Each stop has a sheet that hangs in the upper part of the window while its age is on. When one age gives way to another, the sheets
// are cut along the very same ring as the pictures: so the letters change with the rest.
import { clamp } from './place.js';

export class Sheets {
  constructor(root) {
    this.stops = [...root.querySelectorAll('.stop')].map((el) => ({
      el,
      name: el.dataset.stop,
      age: +el.dataset.age,
      sheet: el.querySelector('.sheet'),
      aside: el.querySelector('.aside'),
      words: !!el.querySelector('.sheet h2'), // the name makes room for these
    }));
    this.now = 0; // the stop whose words are to be read
    this.ring = null;
  }

  // where every stop begins, and how low its sheet may hang: above the note at the foot of the window
  measure(H, top, floor) {
    let y = 0;
    for (const s of this.stops) {
      const low = (s.aside?.offsetHeight ?? 0) + 12;
      s.el.style.setProperty('--low', `${low}px`);
      s.el.style.setProperty('--top', `${top}px`);
      // where two windows come one after the other: this much room under the last one brings it to rest at the top
      const last = s.sheet?.lastElementChild?.offsetHeight ?? 0;
      s.el.style.setProperty('--last', `${last}px`);
      s.el.style.setProperty('--after', `${Math.max(0, floor - low - 12 - last - top)}px`);
      // a sheet that is taller than the window goes on up with the page until all of it has been seen
      const tall = s.sheet?.offsetHeight ?? 0;
      const hang = Math.min(top, floor - low - 12 - tall);
      s.el.style.setProperty('--hang', `${Math.round(hang)}px`);
      s.long = H * SPAN[s.name] + (top - hang);
      s.at = y;
      // it reaches one window further than its share, under the next one: so that its sheet can stay up while the ring crosses
      s.el.style.height = `${Math.round(s.long + H)}px`;
      s.el.style.marginBottom = s === this.stops.at(-1) ? '0' : `${-Math.round(H)}px`;
      y += Math.round(s.long);
      s.lead = top;
    }
    this.long = y;
  }

  // the stop at this place in the page, and how far through it we are
  find(y) {
    let i = 0;
    while (i < this.stops.length - 1 && y >= this.stops[i + 1].at - this.stops[i + 1].lead + 2) i++;
    const s = this.stops[i];
    return { i, k: clamp((y - s.at + s.lead) / s.long) };
  }

  // one sheet for each stop, and only the one that is on can be seen and clicked. Whoever goes from link to link is taken to the stop of that link (main.js)
  show(i, ring = null) {
    if (ring === null && i === this.now && !this.ring && this.set) return;
    this.set = true;
    this.stops.forEach((s, k) => {
      const on = k === i || (ring && k === ring.from);
      s.el.classList.toggle('on', on);
      s.el.classList.toggle('reads', k === i);
      for (const el of [s.sheet, s.aside]) if (el) this.cut(el, on ? ring : null, k === i);
    });
    this.now = i;
    this.ring = ring;
  }
  cut(el, ring, inside) {
    if (!ring) {
      if (el.style.clipPath) el.style.clipPath = '';
      if (el.style.maskImage) el.style.maskImage = '';
      return;
    }
    const box = el.getBoundingClientRect();
    const [x, y] = [ring.x - box.left, ring.y - box.top];
    const r = Math.max(0, ring.r);
    if (inside) el.style.clipPath = `circle(${r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
    else
      el.style.maskImage = `radial-gradient(circle at ${x.toFixed(1)}px ${y.toFixed(1)}px, transparent ${r.toFixed(1)}px, #000 ${(r + 1).toFixed(1)}px)`;
  }
}

// how much of the page each stop gets, in windows
const SPAN = {
  name: 1,
  job: 1.3,
  cells: 0.95,
  talks: 1.4,
  studio: 1.6,
  writing: 1.4,
  gloss: 0.95,
  bump: 0.95,
  field: 0.95,
  end: 1.4,
  fan: 1.8,
  dark: 0,
};
