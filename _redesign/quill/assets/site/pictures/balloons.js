/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A balloon for every talk, over the white roofs of the city it was given in.
import { Sheet } from './sheet.js';
import { skyline } from './roofs.js';
import { shelf } from '../ink.js';
import { clamp } from '../kit/shape.js';

const { sin, PI, hypot } = Math;
const PAIRS = [
  [['#ffd23c', '#ff9a1f', '#f0541e'], ['#e8324a', '#b8145e', '#7a1466']],
  [['#7fe0d0', '#1fb3b8', '#0f6fa8'], ['#fff0cf', '#ffd98a', '#f7b04a']],
  [['#ff9ab0', '#ee4a86', '#b0206e'], ['#8a6be0', '#5a3cc0', '#33208a']],
  [['#c8e06a', '#6fb53a', '#1f7f4a'], ['#ffe08a', '#f7ae2e', '#d9701a']],
  [['#9fd4ff', '#3f8fe8', '#1f4fb8'], ['#ffb49a', '#f2683f', '#c23222']],
  [['#ffc6e0', '#e07ac8', '#9a3fae'], ['#a0ecd0', '#36b890', '#0f7a6e']],
]; // prettier-ignore
const ROPE = '#8a5a34';
const GORES = 6;
const WIDEST = 0.46; // how far down it is widest

// half as wide at v as it is at its widest: 0 at the crown, 1 at the mouth
const bulge = (v) => {
  if (v < WIDEST) return (1 - (1 - v / WIDEST) ** 2) ** 0.52;
  const k = (v - WIDEST) / (1 - WIDEST);
  return 1 - 0.79 * k ** 1.72;
};
export class Balloons extends Sheet {
  /* places: the city of each talk, in order; room: where they hang; ground: how high the roofs stand from the foot of the picture */
  constructor(box, room, places, sizes) {
    super(box, sizes, 21);
    const { u, h } = this;
    const n = places.length;
    const [l, b, r, t] = room;
    const [W, H] = [r - l, t - b];
    const roofs = Math.min(H * 0.3, W * 0.34);
    places.forEach((place, i) => skyline(this, place, l + (W * i) / n, l + (W * (i + 1)) / n, b, roofs, i));
    // as large as they can be: side by side, or the second one lower, between its neighbours
    const row = n > 3 && W < H * 1.3 ? Math.ceil(n / 2) : n;
    const lines = Math.ceil(n / row);
    const air = (H - roofs * 0.62) / lines;
    const plan = [
      { lift: 0.3, side: 2.16 },
      { lift: 1.75, side: 1.34 },
    ].map((p) => ({
      ...p,
      big: Math.min(W / (p.side * (row - 1) + 2.1), air / ((row > 1 ? p.lift : 0) + 2.95)),
    }));
    const { lift, big } = plan.reduce((a, p) => (p.big > a.big * 1.04 ? p : a));
    const wide = row > 1 ? (W - 2.1 * big) / (row - 1) : 0;
    this.all = places.map((_, i) => {
      const [k, j] = [i % row, Math.floor(i / row)];
      const x = row > 1 ? l + 1.05 * big + wide * k : l + W * 0.5;
      const y = t - air * j - big * 1.05 - (k % 2 ? lift * big : 0);
      return this.#one(x, y, big * (1 - 0.07 * ((i * 7) % 3)) - 3 * u, PAIRS[i % PAIRS.length], h);
    });
    this.done();
  }
  #one(cx, cy, R, colours, h) {
    const { u } = this;
    const [one, other] = colours.map((c) => shelf(c, 24));
    const tall = R * 2.36;
    const top = cy + R * 1.05;
    const at = (v, a) => [cx + sin(a) * R * bulge(v), top - v * tall];
    const first = [this.list.length, this.strips.length];
    for (let j = 0; j <= GORES; j++) {
      const a = (j / GORES - 0.5) * PI;
      const edge = j === 0 || j === GORES;
      this.bend(Array.from({ length: 27 }, (_, k) => at(0.002 + 0.998 * (k / 26) ** 1.5, a)), {
        a: edge ? '#3a1440' : (j % 2 ? one : other)(0.9, -0.08), h: h * (edge ? 1.35 : 1.15), gap: 4 * u, open: j === 0 ? -1 : edge ? 1 : 0,
      }); // prettier-ignore
    }
    this.round(cx, top + 1.5 * u, 5.4 * u, { tight: true, a: '#3a1440', h: h * 1.5 });
    for (let j = 0; j < GORES; j++)
      this.#gore(
        at,
        (j / GORES - 0.5) * PI,
        ((j + 1) / GORES - 0.5) * PI,
        tall,
        j % 2 ? one : other,
        Math.abs(j - 2.5),
      );
    // ropes, and a basket woven of brown rolls
    const mouth = top - tall;
    const [bw, by] = [R * 0.17, mouth - R * 0.3];
    for (const s of [-1, 1])
      this.strip(
        [
          [cx + s * R * 0.2, mouth],
          [cx + s * bw, by],
        ],
        { a: ROPE, h: h * 0.7 },
      );
    const c = Math.max(2.8 * u, R * 0.043);
    for (let row = 0; row < 3; row++)
      for (let k = -2; k <= 2; k++)
        this.round(cx + k * c * 2.05 + (row % 2 ? 0 : 0.2), by - c * (1.3 + row * 1.9), c, {
          tight: true,
          a: ['#b06a30', '#c8843f', '#94521f'][(row + k + 9) % 3],
        });
    this.strip(
      [
        [cx - c * 5.4, by],
        [cx - c * 5, by - c * 7.2],
        [cx + c * 5, by - c * 7.2],
        [cx + c * 5.4, by],
      ],
      { a: '#5f3214', h: h * 1.1 },
    );
    return {
      x: cx,
      y: cy,
      r: R,
      box: [cx - R, by - c * 8, cx + R, top],
      coils: [first[0], this.list.length],
      strips: [first[1], this.strips.length],
    };
  }
  /* one field between two seams: rolls from top to bottom, each as large as it may be there */
  #gore(at, a0, a1, tall, ink, out) {
    const { u, random } = this;
    let v = 0.03;
    while (v < 0.985) {
      const mid = at(v, a1)[0] - at(v, a0)[0];
      const high = clamp(mid * 0.46, 5 * u, 15 * u); // half as high as it will be
      const [v1, v2] = [v + (2 * high) / tall, v + high / tall];
      if (v1 > 0.995) break;
      const three = [v + 0.25 * (v2 - v), v2, v1 - 0.25 * (v2 - v)];
      const left = Math.max(...three.map((q) => at(q, a0)[0])) + 1.5 * u;
      const right = Math.min(...three.map((q) => at(q, a1)[0])) - 1.5 * u;
      const wide = right - left;
      v = v1;
      if (wide < 4.4 * u) continue;
      const y = at(v2, a0)[1];
      const many = Math.max(1, Math.round(wide / (high * 2.2)));
      for (let k = 0; k < many; k++) {
        const w = wide / many;
        const [r, half] = [high - 0.4 * u, w / 2 - 0.3 * u];
        const o = {
          a: ink(clamp(v * 1.05 + (random() - 0.5) * 0.05), -out * 0.02),
          b: ink(clamp(v * 1.05), 0.08),
          split: 0.5,
        };
        const x = left + w * (k + 0.5);
        // round where it is about as wide as high, else pressed flat between the seams
        if (half > r * 0.8)
          this.drop(x, y, half, 0, Math.min(1.1, r / half), {
            sharp: 0.06,
            sharp2: 0.06,
            turns: clamp((r + half) / (5.4 * u), 2.4, 9),
            ...o,
          });
        else
          this.drop(x, y, r, PI / 2, (half / r) * 1.06, {
            sharp: 0.3,
            sharp2: 0.3,
            turns: clamp((r + half) / (5 * u), 2.2, 9),
            ...o,
          });
      }
    }
  }
  hit(x, y) {
    return this.all.findIndex((b) => hypot(x - b.x, y - b.y) < b.r * 1.08);
  }
}
