/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Eight starlings close to you, in front of all the others: one, and the seven that are nearest to it. Press another and it is the one.
const EIGHT = {
  wide: [
    [0.665, 0.42, 0.25],
    [0.5, 0.2, 0.14],
    [0.585, 0.68, 0.16],
    [0.8, 0.18, 0.17],
    [0.865, 0.5, 0.2],
    [0.755, 0.72, 0.13],
    [0.94, 0.27, 0.12],
    [0.485, 0.47, 0.11],
  ],
  tall: [
    [0.5, 0.29, 0.2],
    [0.2, 0.17, 0.11],
    [0.25, 0.42, 0.13],
    [0.66, 0.14, 0.12],
    [0.84, 0.31, 0.14],
    [0.62, 0.45, 0.1],
    [0.9, 0.17, 0.08],
    [0.1, 0.3, 0.09],
  ],
};
export class Eight {
  #main = 0;
  #since = -9;
  #frights = [];

  layout(view) {
    this.view = view;
    this.places = EIGHT[view.wide ? 'wide' : 'tall'];
  }
  // all eight at a moment. show: how far they have come in, 0 to 1
  birds(time, show) {
    if (show < 0.01) return [];
    const { w, h } = this.view;
    this.now = this.places.map(([x, y, size], i) => {
      const t = time + i * 1.7;
      const since = time - (this.#frights[i] ?? Infinity);
      const start = since >= 0 ? Math.max(0, 1 - since / 0.8) : 0;
      const glide = !start && Math.sin(t * 0.7 + i) > 0.62;
      return {
        x: w * (x + 0.012 * Math.sin(t * 0.8) - (1 - show) * (0.5 + 0.1 * (i % 3))),
        y: h * (y + 0.014 * Math.sin(t * 1.1) - 0.05 * start * Math.sin(start * Math.PI)),
        head: [0.92, -0.12 + 0.1 * Math.sin(t * 0.6) - start * 0.4, 0.34 + 0.12 * Math.sin(t * 0.43)],
        roll: 0.62 + 0.3 * Math.sin(t * 0.5 + i) + start * 0.6,
        beat: t * (13 + (i % 3)) + start * 9,
        glide,
        size: h * size * (0.6 + 0.4 * show),
        show: Math.min(1, show * 1.6),
      };
    });
    return this.now;
  }
  // lines from the one to its seven: [x, y, x, y, how bright]
  links(time, show) {
    if (show < 0.5 || !this.now) return [];
    const from = this.now[this.#main];
    return this.now.flatMap((b, i) => {
      if (i === this.#main) return [];
      const t = Math.min(1, Math.max(0, (time - this.#since) * 2.6 - i * 0.12));
      return [[from.x, from.y, from.x + (b.x - from.x) * t, from.y + (b.y - from.y) * t, (show - 0.5) * 2]];
    });
  }
  // make the one under the pointer the first to know
  press(x, y, time) {
    if (!this.now) return null;
    let best = null;
    this.now.forEach((b, i) => {
      const d = Math.hypot(b.x - x, b.y - y);
      if (d < b.size * 0.62 && (best === null || d < best.d)) best = { i, d };
    });
    if (!best) return null;
    this.#main = best.i;
    this.#since = time;
    const from = this.now[best.i];
    this.#frights = this.now.map((b) => time + Math.hypot(b.x - from.x, b.y - from.y) / 900);
    return from;
  }
}
