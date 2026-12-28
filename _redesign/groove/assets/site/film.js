/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Takes a raw picture through the lens and onto the screen, at as many dots as this machine can keep up with.
import { BLUR, DOWN, FILM, UP, VEILS } from './look/lens.js';

const { max, min, round } = Math;
export class Film {
  constructor(m, canvas) {
    Object.assign(this, { m, canvas, scale: 1, w: 0, h: 0 });
    this.p = {
      blur: m.make(BLUR, undefined, 'blur'),
      down: m.make(DOWN, undefined, 'down'),
      up: m.make(UP, undefined, 'up'),
      film: m.make(FILM, undefined, 'film'),
    };
  }
  // as large as the window, times `scale`. Says whether anything has changed
  size() {
    const { m, canvas } = this,
      area = max(1, innerWidth * innerHeight),
      phone = min(innerWidth, innerHeight) < 640 || navigator.deviceMemory <= 4,
      pixels = m.weak ? 600000 : phone ? 1500000 : 2450000,
      d =
        min(devicePixelRatio || 1, 2, 2600 / max(innerWidth, innerHeight, 1), Math.sqrt(pixels / area)) *
        this.scale,
      w = max(2, round(innerWidth * d)),
      h = max(2, round(innerHeight * d));
    if (w === this.w && h === this.h) return false;
    // Changing either dimension clears the drawing buffer. Change only
    // what actually moved when the browser toolbar slides away.
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    this.w = w;
    this.h = h;
    this.dots = d;
    if (this.raw) [this.raw, this.clear, ...this.small, ...this.big].forEach(m.kill);
    const at = (k) => m.target(m.tex(max(1, w >> k), max(1, h >> k), m.gl.RGBA16F));
    Object.assign(this, {
      raw: at(0),
      clear: at(0),
      small: [1, 2, 3, 4, 5].map(at),
      big: [1, 2, 3, 4].map(at),
    });
    return true;
  }
  // soft: whether anything can be out of focus. seed: which grain. edge: how much darker the corners are. veils: what lies behind words
  develop({ soft = true, most = 0.022, edge = 0.6, seed = 0, veils = [] }) {
    const { m, p } = this;
    let from = this.raw;
    if (soft) {
      m.use(p.blur, this.clear, { uFrom: from.t[0], uMost: most });
      m.tri();
      from = this.clear;
    }
    const seen = from;
    this.small.forEach((f, i) => {
      m.use(p.down, f, { uFrom: from.t[0], uFirst: i ? 0 : 1 });
      m.tri();
      from = f;
    });
    for (let i = 3; i >= 0; i--) {
      m.use(p.up, this.big[i], { uFrom: from.t[0], uOver: this.small[i].t[0] });
      m.tri();
      from = this.big[i];
    }
    const boxes = Array.from({ length: VEILS }, (_, i) => veils[i] ?? { box: [0, 0, 0, 0], dark: 0 });
    m.use(p.film, null, {
      uFrom: seen.t[0],
      uGlow: from.t[0],
      uSeed: seed,
      uEdge: edge,
      uVeil: Object.assign(
        boxes.flatMap(({ box: [x, y, r, b] }) =>
          [x, innerHeight - b, r, innerHeight - y].map((v) => v * this.dots),
        ),
        { n: 4 },
      ),
      uDark: Object.assign(
        boxes.map((b) => b.dark),
        { n: 1 },
      ),
    });
    m.tri();
  }
}
