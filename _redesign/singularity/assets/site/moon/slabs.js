/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The posts, each on a clear slab of ice that rises out of the broken moon and later goes the way of everything else.
// The words on them are the page's own links, laid onto the ice with a turn in perspective.
import { clamp, smooth } from '../kit/shape.js';
import { about, add, back, by, cross, D, dot, mul, RX, RY, RZ, times, unit } from '../space/vec.js';
import { HEIGHT, LAYER, WIDTH } from '../space/letters.js';
import { plank } from './rocks.js';

// how wide each is, in halves of the screen: the first says what they are, the others are posts, the last leads to all of them
const WIDE = [0.35, 0.315, 0.315, 0.315, 0.315, 0.3, 0.12];
const SHORT = [0.32, 0.406, 0.406, 0.406, 0.406, 0.406, 0.27];
const TALL = [0.6, 0.84, 0.84, 0.84, 0.84, 0.84, 0.42];
const LEAVE = [0, 0.06, 0.16, 0.3, 0.42, 0.54, 0.66];
const corners = [
  [-1, 1],
  [1, 1],
  [1, -1],
  [-1, -1],
];

/* where on the screen a place near you is seen, by following its light: shoot, see how far it misses, aim again */
export function seenNear(C, X) {
  const you = mul(C.E, C.r);
  const far = Math.hypot(...X);
  const steps = 6;
  let aim = unit(X);
  for (let k = 0; k < 2; k++) {
    let v = aim;
    let x = [0, 0, 0];
    const turn = cross(you, v);
    const h2 = dot(turn, turn);
    const pull = (at) => {
      const y = add(at, you);
      const r2 = Math.max(5, dot(y, y));
      return mul(y, (-3 * h2) / (r2 * r2 * Math.sqrt(r2)));
    };
    for (let i = 0; i < steps; i++) {
      v = add(v, pull(x), far / steps / 2);
      x = add(x, v, far / steps);
      v = add(v, pull(x), far / steps / 2);
    }
    aim = unit(add(aim, add(X, x, -1), 1 / far));
  }
  // the shader aims as somebody who falls or holds still, so this has to be taken back
  const beta = Math.sqrt(2 / C.r);
  const w = C.hover * beta;
  const along = dot(aim, C.h);
  const across = add(aim, C.h, -along);
  const size = Math.hypot(...across) || 1e-6;
  const a = along / size;
  const cr = (beta + a * Math.sqrt(Math.max(0, 1 + a * a - beta * beta))) / (1 + a * a);
  const cos = (cr - w) / (1 - w * cr);
  const d = add(mul(C.h, cos), across, Math.sqrt(Math.max(0, 1 - cos * cos)) / size);
  const ahead = dot(d, C.F);
  return ahead < 0.05 ? null : [(dot(d, C.R) / ahead) * C.foc, (dot(d, C.U) / ahead) * C.foc];
}

/* turns a box of w by h so that its corners come to these four places */
function lay(el, w, h, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const sx = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den;
  const i = (dx1 * sy - sx * dy1) / den;
  const m = [
    [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w],
    [(x3 - x0 + i * x3) / h, (y3 - y0 + i * y3) / h, 0, i / h],
    [0, 0, 1, 0],
    [x0, y0, 0, 1],
  ].flat();
  el.style.transform = `matrix3d(${m.map((v) => v.toFixed(7)).join()})`;
}

export class Slabs {
  #sizes = [];
  #boxes = [];
  #resting = new Map();
  #travel = [];
  #rim = 0;
  #short = false;
  #inset = 0;
  travel = 0;
  lift = 0;
  constructor(items) {
    this.items = items;
  }
  /* the words decide how high a slab is. sign: how much of its sheet the first one's word uses. w, h: the screen in points */
  measure(tall, sign, w, h) {
    this.tall = tall;
    this.h = h;
    this.w = w;
    this.#short = !tall && (w < 1000 || h < 660);
    // The first title is carved in the picture. The site links can
    // avoid the live post links, but need a strip of sky above that ice.
    this.#inset = tall || this.#short ? 58 : 0;
    // The bevel removes a little of both the dark face and its lower
    // corners. Leave enough ice under the final date, even in a short view.
    this.#rim = tall || this.#short ? clamp(36 / h, 0.05, 0.115) : 0.078;
    const widths = tall ? TALL : this.#short ? SHORT : WIDE;
    this.items.forEach((el, i) => {
      el.style.width = `${widths[i + 1] * w}px`;
    });
    this.#sizes = widths.map((wide, i) => {
      const px = wide * w;
      const half = px / h;
      if (!i)
        return { w: half, h: (half * sign.cap) / sign.used, sheet: [WIDTH / sign.used, HEIGHT / sign.cap] };
      const el = this.items[i - 1];
      if (!el) return null;
      const high = el.offsetHeight;
      return { w: half, h: high / h, px, high };
    });
    this.travel = 0;
    this.#resting = this.#rest(w / h);
  }
  // Bring a keyboard-selected post into view even when that part of
  // the moon is still below the window.
  read(item) {
    const i = this.items.indexOf(item) + 1;
    const pose = this.#resting.get(i);
    if (!pose) return 0;
    const center = ((1 - pose[1]) * this.h) / 2;
    return clamp(center - (innerHeight - 82 + this.#inset) / 2, 0, this.#travel[i]);
  }
  /* where they come to rest: across, up, how far, turned, tipped, leaning (degrees). They are stacked by their own heights,
     so that long titles never meet */
  #rest(asp) {
    const { tall } = this;
    const size = this.#sizes;
    const foot = 1 - (2 * (Math.min(this.h, innerHeight) - 82)) / this.h;
    const ceiling = 1 - (2 * this.#inset) / this.h;
    const high = (i) => size[i].h + this.#rim;
    const stack = (list, top, low) => {
      const used = list.reduce((a, i) => a + 2 * high(i), 0);
      const spaces = Math.max(0, list.length - 1);
      const margin = tall || this.#short ? clamp(32 / this.h, 0.032, 0.072) : 0.036;
      const gap = clamp((top - low - used) / Math.max(1, spaces), margin, tall ? 0.075 : 0.09);
      // Measure each stack just once. Extra text raises the ice and
      // its links together until the last date clears the sound control.
      const travel = Math.max(0, Math.ceil(((used + spaces * gap - (top - low)) * this.h) / 2));
      this.travel = Math.max(this.travel, travel);
      let y = top;
      return list.map((i) => {
        this.#travel[i] = travel;
        const middle = y - high(i);
        y = middle - high(i) - gap;
        return middle;
      });
    };
    const there = (list) => list.filter((i) => size[i]);
    if (tall) {
      const order = there([0, 1, 2, 3, 4, 5, 6]);
      const y = stack(order, Math.min(0.93, ceiling), foot);
      const how = [
        [1, 0, 8, 1.5],
        [1, 6, 13, -1.2],
        [0.95, -5, 10, 1.2],
        [0.92, 5, 14, -1],
        [0.9, -5, 11, 1],
        [0.88, 4, 13, -0.8],
        [0.9, 4, 10, 2],
      ];
      return new Map(order.map((i, k) => [i, [i === 0 ? -0.02 : i === 6 ? -0.18 : 0, y[k], ...how[i]]]));
    }
    if (this.#short) {
      const rows = new Map();
      const order = there([0, 1, 2, 3, 4, 5, 6]);
      const half = Math.ceil(order.length / 2);
      for (const side of [-1, 1]) {
        const column = side < 0 ? order.slice(0, half) : order.slice(half);
        const y = stack(column, Math.min(0.91, ceiling), foot);
        column.forEach((i, k) => {
          rows.set(i, [side * 0.48 * asp, y[k], 1 + k * 0.04, -side * 5, 8, i % 2 ? 1.2 : -1.2]);
        });
      }
      return rows;
    }
    const a = asp / 1.6;
    const from = (i) => (size[i]?.w || 0) * (1 + 0.16 * asp) + 0.07 - asp;
    const third = from(3) + 0.34 * a;
    const left = there([0, 1, 2, 3]);
    const right = there([6, 5, 4]);
    const L = stack(left, 0.92, foot + 0.06);
    const R = stack(right, 0.04, foot);
    const how = {
      0: [from(0) + 0.02, 1.15, 12, 9, 2],
      1: [from(1) + 0.02, 1, 13, 14, -3],
      2: [from(2) + 0.13 * a, 0.96, 9, 11, 1.8],
      3: [third, 0.92, 6, 15, -2.2],
      4: [Math.max(0.4 * a, third + (size[3]?.w || 0) + (size[4]?.w || 0) + 0.16), 1.02, -5, 12, 2],
      5: [a - 0.02, 1.16, -11, 13, -1.2],
      6: [1.27 * a, 1.35, -16, 11, 4],
    };
    const rows = [...left.map((i, k) => [i, L[k]]), ...right.map((i, k) => [i, R[k]])];
    return new Map(rows.map(([i, y]) => [i, [how[i][0], y, ...how[i].slice(1)]]));
  }
  /* g: the moon at this moment (ground.js) */
  put(table, g, C) {
    this.#boxes = [];
    const out = Math.max(0, g.u - 3.02) / 0.6;
    if (g.u <= 2.2 || out >= 1 || !this.#sizes.length) return;
    for (const [i, rest] of this.#resting) this.#one(table, g, C, i, rest, out);
  }
  #one(table, g, C, i, [sx, sy, far, ty, tx, rz], out) {
    const { u, t, tall } = g;
    const come = smooth(2.3 + i * 0.035, 2.86 + i * 0.02, u);
    if (come <= 0) return;
    const size = this.#sizes[i];
    sy += (2 * Math.min(this.lift, this.#travel[i])) / this.h;
    const hold = [(sx * far) / C.foc, (sy * far) / C.foc, -far];
    const start = [Math.sin(i * 2.1) * 0.3, 0.35 - i * 0.04, -0.25 + Math.cos(i * 1.7) * 0.25];
    let p = add(mul(back(g.view, g.world(start)), 1 - come), hold, come);
    p[1] += 0.28 * Math.sin(come * Math.PI) - (1 - come) * 0.1;
    p = add(p, [Math.sin(t * 0.23 + i) * 0.004, Math.sin(t * 0.31 + i * 1.7) * 0.005, 0]);
    const left = 1 - come;
    const way = i % 2 ? 1 : -1;
    const lean = RZ((rz + left * 40 * way) * D + Math.sin(t * 0.19 + i) * 0.008);
    const turn = RY((ty - left * 70 * way) * D + Math.sin(t * 0.17 + i * 2) * 0.012);
    let turned = times(g.view, times(times(lean, turn), RX((tx + left * 60) * D)));
    let at = by(g.view, p);
    let red = 1;
    if (out > 0) {
      const gone = clamp(out * 1.7 - LEAVE[i]);
      if (gone >= 1) return;
      const q = gone * gone * (2.2 - 1.2 * gone);
      at = g.sweep(at, tall ? 1 : 2, tall ? 4.2 : 8.5, q);
      turned = times(turned, about(unit([0.25, 1, 0.3 * ((i % 3) - 1)]), -q * 1.3));
      red = 1 - 0.9 * smooth(0.66, 1, gone);
    }
    const w = (size.w * far) / C.foc;
    const h = (size.h * far) / C.foc;
    const thick = (0.046 + 0.014 * (i % 3)) * (tall ? 0.7 : 1);
    const a = w + (((i ? 0.058 : 0.07) * far) / C.foc) * 1.4;
    const b = h + (this.#rim * far) / C.foc;
    table.put({
      at,
      far: Math.hypot(a, b, thick) * 1.02,
      turned,
      seed: i * 1.7,
      sides: plank(500 + i, a, b, thick),
      glass: 1,
      face: i ? [w, h, 0] : [w * size.sheet[0], h * size.sheet[1], LAYER.writing],
      red,
    });
    if (i) this.#boxes[i - 1] = { at, turned, w, h, thick, come, out };
  }
  /* lays the links on them. C: where you stand, your own turning included */
  words(C) {
    const S = this.h / 2;
    this.items.forEach((el, i) => {
      const b = this.#boxes[i];
      const size = this.#sizes[i + 1];
      let shown = 0;
      if (b && size) {
        const at = corners.map(([x, y]) => {
          const s = seenNear(C, add(b.at, by(b.turned, [x * b.w, y * b.h, b.thick])));
          return s && [this.w / 2 + s[0] * S, S - s[1] * S];
        });
        if (at.every(Boolean)) {
          shown = smooth(0.72, 0.98, b.come) * (1 - smooth(0.42, 0.62, b.out));
          if (shown > 0) lay(el, size.px, size.high, at);
        }
      }
      el.style.opacity = shown.toFixed(3);
      el.style.pointerEvents = shown > 0.6 ? 'auto' : 'none';
    });
  }
  hide() {
    this.#boxes = [];
    for (const el of this.items) Object.assign(el.style, { opacity: 0, pointerEvents: 'none' });
  }
}
