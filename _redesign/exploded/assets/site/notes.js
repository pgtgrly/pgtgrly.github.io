/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words come and go with the stops, and a thin line leads from them to the part they stand beside.
import { clamp, smooth as ease } from './kit/shape.js';

const NS = 'http://www.w3.org/2000/svg',
  svg = document.querySelector('.lines');
const make = (name, to = svg) => to.appendChild(document.createElementNS(NS, name));

// which place on the part the line goes to
const SPOTS = { minute: [0, 9, 0.1], balance: [0, 3.8, 0] },
  WHEELS = ['center', 'third', 'fourth', 'mainspring'];

/** As wide as its words are, not as wide as its box. */
const wordsBox = (el) => {
  const R = document.createRange();
  R.selectNodeContents(el.querySelector('h2') || el);
  const a = R.getBoundingClientRect(),
    { left, right, top, bottom } = el.getBoundingClientRect();
  return { left, right: Math.min(right, a.right), top, bottom };
};
const wire = (r, x, y, tall) => {
  if (tall || (x >= r.left && x <= r.right)) {
    const y0 = y > r.bottom ? r.bottom + 8 : r.top - 8;
    return `M${clamp(x, r.left + 6, r.right - 30)} ${y0}L${x} ${y}`;
  }
  const left = x > r.right,
    from = left ? r.right + 10 : r.left - 12,
    bend = from + (left ? 1 : -1) * Math.min(34, Math.abs(x - from) * 0.4),
    line = r.top + 17;
  return `M${from} ${line}L${bend} ${line}L${x} ${y}`;
};

export class Notes {
  constructor(w, stops) {
    this.w = w;
    this.stops = stops.map((el) => ({ el, on: 0 }));
    this.notes = stops.flatMap((stop, i) =>
      [...stop.querySelectorAll('[data-to]')].flatMap((el) => {
        const p = w.by(el.dataset.to);
        if (!p) return [];
        const g = make('g'),
          line = make('path', g),
          ring = make('circle', g);
        g.setAttribute('class', 'n');
        ring.setAttribute('r', 3);
        return [{ el, i, g, line, ring, p }];
      }),
    );
    this.many = document.querySelector('.talks.many');
    this.tag = document.querySelector('.tag');
    this.tagLine = make('path');
  }
  spot(p) {
    const { v, stage } = this.w;
    // End on the near rim on either face, clear of the enamel even as the teeth turn.
    if (p.kind === 'letters') {
      v.copy(p.mesh.position);
      v.x -= 4.72 * Math.abs(Math.cos(this.w.turntable.a));
      return stage.onWindow(v.applyMatrix4(p.mesh.parent.matrixWorld));
    }
    if (SPOTS[p.kind]) v.set(...SPOTS[p.kind]);
    else if (WHEELS.includes(p.kind))
      v.set(0, p.r * 0.868, 0).applyAxisAngle(this.w.axis, -p.mesh.rotation.z);
    else v.copy(p.c);
    return stage.onWindow(v.applyMatrix4(p.mesh.matrixWorld));
  }
  draw() {
    const { w, stops, notes } = this,
      [i, held, x] = w.at,
      { stacked: tall } = w.stage,
      gone = w.out > 0.02;
    // a phone has no room for two notes at once: where there are two, the second takes over half way through
    const second = tall ? ease(0.44, 0.56, held) : 0;
    stops.forEach((s, j) => {
      s.on = j === i ? 1 - ease(0.4, 0.5, x) : j === i + 1 ? ease(0.5, 0.6, x) : 0;
      s.el.style.setProperty('--on', (gone ? 0 : s.on).toFixed(3));
      s.el.classList.toggle('off', s.on < 0.02);
      s.el.style.setProperty('--second', (j < i ? 1 : j > i ? 0 : second).toFixed(3));
      s.el.classList.toggle('second', j < i || (j === i && second > 0.5));
    });
    // a long list of talks scrolls, and a line goes only to those that can be seen
    const list = this.many?.getBoundingClientRect(),
      passed = (el) => {
        if (!this.many?.contains(el)) return false;
        const { top } = el.getBoundingClientRect();
        return top < list.top - 4 || top > list.bottom - 30;
      };
    if (this.many) {
      const { scrollTop, clientHeight, scrollHeight } = this.many;
      this.many.classList.toggle('more', scrollTop + clientHeight < scrollHeight - 8);
    }
    for (const { el, i: stop, g, line, ring, p } of notes) {
      const on = gone ? 0 : stops[stop].on * (1 - w.picked),
        shown = on >= 0.02 && (!tall || el.classList.contains('a')) && !passed(el);
      g.style.opacity = p.kind === 'letters' ? on * (1 - this.w.turntable.hurry) : on;
      g.style.display = shown ? '' : 'none';
      if (!shown) continue;
      const [px, py] = this.spot(p),
        box = tall ? el.getBoundingClientRect() : wordsBox(el);
      // no line where the part lies behind the words themselves
      if (px > box.left - 14 && px < box.right && py > box.top && py < box.bottom) {
        g.style.display = 'none';
        continue;
      }
      line.setAttribute('d', wire(box, px, py, tall));
      ring.setAttribute('cx', px);
      ring.setAttribute('cy', py);
    }
    this.drawTag(tall);
  }
  drawTag(tall) {
    const { w, tag, tagLine } = this,
      p = w.pick,
      shown = p && !tag.hidden && w.picked > 0.5;
    tagLine.style.opacity = shown ? (w.picked - 0.5) * 2 : 0;
    if (!shown) return;
    const [cx, cy] = w.stage.onWindow(w.v.copy(p.c).applyMatrix4(p.mesh.matrixWorld)),
      r = wordsBox(tag),
      far = w.stage.vh * (tall ? 0.16 : 0.21),
      a = Math.atan2((tall ? r.top - 8 : r.top + 17) - cy, (tall ? cx : r.left - 12) - cx);
    tagLine.setAttribute('d', wire(r, cx + Math.cos(a) * far, cy + Math.sin(a) * far, tall));
  }
}
