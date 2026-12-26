/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last picture: a wave of white paper on white card. Only light and shadow, and one coil that has kept its colour.
import { Sheet, soft } from './sheet.js';
import { shelf } from '../ink.js';
import { colour } from '../strips/coils.js';
import { clamp, TAU } from '../kit/shape.js';

const { cos, sin, hypot, atan2 } = Math;
const WHITE = '#faf5ec';
const SEA = shelf(['#0a2a5e', '#0f5a9c', '#1392b8', '#3cc4b8', '#a6e3c0', '#fff0c4'], 60);
const FOAM = shelf(['#ffd23c', '#ff8a3c', '#f0466a', '#b03aa8'], 40);
const CORAL = '#f4553a';
/* a wave from the sea behind it, up its back, over the crest and down again: its back and its hollow side, as parts of its own room. It breaks to the left */
const BACK = [[1.12, 0.3], [0.96, 0.34], [0.83, 0.5], [0.72, 0.76], [0.6, 0.93], [0.45, 0.985], [0.31, 0.93], [0.2, 0.8], [0.155, 0.66]]; // prettier-ignore
const HOLLOW = [[1.12, -0.06], [0.92, 0.0], [0.72, 0.08], [0.575, 0.24], [0.525, 0.45], [0.5, 0.62], [0.44, 0.7], [0.375, 0.68], [0.345, 0.6]]; // prettier-ignore

export class Wave extends Sheet {
  /* waves: [[left, foot, wide, high]…] as parts of the room, the one behind first; the coloured coil lies in the hollow of the first */
  constructor(box, room, waves, sizes) {
    super(box, sizes, 88);
    const [l, b, r, t] = room;
    const [W, H] = [r - l, t - b];
    this.top = t;
    const own = waves.map(([x, y, w, h]) => [l + x * W, b + y * H, w * W, h * H]);
    const [x, y, w, h] = own[0];
    this.heart = { x: x + 0.24 * w, y: y + 0.36 * h, r: Math.min(w, h) * 0.125 };
    this.kept = this.round(this.heart.x, this.heart.y, this.heart.r, {
      a: CORAL,
      b: '#ffb13c',
      split: 0.55,
      h: this.h * 1.5,
    });
    own.forEach((o, i) => this.#swell(...o, i));
    this.#sea(b, box);
    this.done();
    const far = (c) => hypot(c.x - this.heart.x, c.y - this.heart.y);
    this.reach = this.coils.list.map(far);
    this.most = Math.max(...this.reach);
    this.dye(0);
  }
  #foam(x, y, r, t) {
    const { u, h, random, top } = this;
    if (y + r + 2 * h > top) return;
    // the small ones are low, or they would be sticks and not drops
    this.round(x, y, r, {
      a: WHITE,
      own: FOAM(t + (random() - 0.5) * 0.4),
      h: Math.min(h * (1.1 + 0.4 * random()), r * 2.1),
      tight: r < 6 * u,
    });
  }
  #swell(x, y, w, h, n) {
    const { u, random } = this;
    // its back begins outside the window
    const out = Math.max(1.12, (this.box[2] + 70 - x) / w);
    const at = ([a, b]) => [x + (a > 1 ? out : a) * w, y + b * h];
    // as many strips as stand next to one another where it is narrowest
    const many = clamp(Math.round((0.27 * h) / (7.4 * u)), 7, 26);
    for (let k = 0; k <= many; k++) {
      const t = k / many;
      const line = soft(
        BACK.map((p, i) => at([p[0] + (HOLLOW[i][0] - p[0]) * t, p[1] + (HOLLOW[i][1] - p[1]) * t])),
        false,
        12,
      );
      // each reaches a little less far than the last, in threes, so that the edge is torn into fingers
      const short = [0, 7, 3, 13, 5, 10][k % 6] + Math.round(random() * 4);
      const reach = line.slice(0, line.length - short);
      const [p, q] = [reach.at(-1), reach.at(-5)];
      const way = atan2(p[1] - q[1], p[0] - q[0]);
      const r = u * (5 + 6 * random()) * (k % 3 ? 0.85 : 1.35);
      // it ends in a coil that rolls inwards
      this.strip(reach, { a: WHITE, inks: [[SEA(0.95 - 0.9 * t, (random() - 0.5) * 0.05), 0], [WHITE, 1e9]], gap: 8 * u, h: this.h * (1.6 - 0.75 * t), wave: true }); // prettier-ignore
      this.#foam(
        p[0] + cos(way) * r * 0.5 + cos(way - 1.57) * r,
        p[1] + sin(way) * r * 0.5 + sin(way - 1.57) * r,
        r,
        0.3 * t,
      );
      if (k % 2) this.#foam(p[0] + cos(way) * r * 2.7, p[1] + sin(way) * r * 2.7, r * 0.5, 0.5);
    }
    // foam along the back of the crest, largest where it breaks
    const back = soft(BACK.map(at), false, 12);
    let d = 0;
    let next = 0;
    for (let i = 34; i < back.length - 1; i++) {
      const [p, q] = [back[i], back[i + 1]];
      d += hypot(q[0] - p[0], q[1] - p[1]);
      if (d < next) continue;
      const k = (i - 34) / (back.length - 35);
      const r = u * (3 + 9.5 * k * (0.5 + 0.5 * random()));
      const way = atan2(q[1] - p[1], q[0] - p[0]) - 1.57;
      const off = r + 1.6 * u;
      this.#foam(p[0] + cos(way) * off, p[1] + sin(way) * off, r, 0.2 + 0.5 * k);
      if (random() < 0.3 + 0.5 * k)
        this.#foam(
          p[0] + cos(way) * (off + r * 1.75),
          p[1] + sin(way) * (off + r * 1.75),
          r * (0.35 + 0.3 * random()),
          0.6,
        );
      next = d + r * 2 + 0.6 * u;
    }
    // spray
    const [cx, cy] = at([0.2, 0.86]);
    for (let i = 0; i < (n ? 9 : 22); i++) {
      const a = TAU * (0.28 + 0.34 * random());
      const far = w * (0.1 + 0.2 * random() ** 1.4);
      this.#foam(cx + cos(a) * far, cy + sin(a) * far * 0.8, u * (2.2 + 4 * random() ** 2), random());
    }
  }
  /* the water in front of them: long flat strips that never quite touch */
  #sea(foot, [l, low, r]) {
    const { u } = this;
    const step = 9 * u;
    for (let k = 0; foot - k * step > low - 20 && k < 40; k++) {
      const y = foot - 27 * u - k * step;
      const swing = (5 + k * 0.9) * u;
      const line = Array.from({ length: 34 }, (_, i, x = l - 40 + ((r - l + 80) * i) / 33) => [
        x,
        y + swing * sin(x / (150 * u) + k * 0.55) + swing * 0.5 * sin(x / (61 * u) - k),
      ]);
      this.strip(soft(line, false, 5), {
        a: WHITE,
        inks: [
          [SEA(0.3 - 0.02 * k), 0],
          [WHITE, 1e9],
        ],
        gap: step,
        h: this.h * (0.9 - 0.02 * k),
        wave: true,
      });
    }
  }
  /* the colour has got this far from the coil, 0 to 1 */
  dye(k) {
    const far = k * this.most * 1.35;
    for (const s of this.strips) if (s.wave) s.live.ends[0] = k <= 0 ? -1 : clamp(far * 2.6 - 40, 0, 1e6);
    const white = colour(WHITE);
    this.coils.list.forEach((c, i) => {
      if (c.own) this.coils.dye(i, this.reach[i] < far ? colour(c.own) : white);
    });
    this.coils.sendRest();
  }
  hit(x, y) {
    return hypot(x - this.heart.x, y - this.heart.y) < this.heart.r * 1.5;
  }
}
