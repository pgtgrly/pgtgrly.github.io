/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The peacock: some hundreds of feathers, each an eye of four coils one inside the other, and a neck of blue scales. One of the eyes is a real one.
import { Field } from '../letters/field.js';
import { Fill, FILLS, shapeOf } from '../letters/fills.js';
import { Sheet, GAP } from './sheet.js';
import { shelf } from '../ink.js';
import { colour } from '../strips/coils.js';
import { clamp, TAU } from '../kit/shape.js';

const { cos, sin, PI, hypot, max, min } = Math;
const GREEN = shelf(['#0b5f7a', '#0c7f7c', '#168a52', '#4a9a34', '#94a62a', '#cf9a26'], 40);
const BRONZE = shelf(['#8c3b1e', '#c65a17', '#e98a17'], 20);
const SEA = shelf(['#0f9fd0', '#17b9c4', '#3fd0b4'], 20);
const NIGHT = shelf(['#141a66', '#1f2f9c'], 10);
const BLUE = shelf(['#1c1a70', '#1d37b4', '#1465d6', '#1192d2', '#1bb5c4'], 40);
// the eye that opens: from a feather's colours to an eye's
const WHITE = shelf(['#17b9c4', '#fff8ea'], 12);
const DEEP = shelf(['#1f2f9c', '#120f1c'], 12);
const [DARK, GOLD, PALE, BLACK] = ['#1c1650', '#f0a81e', '#fff6e4', '#15121c'];
// the neck and the head, from the breast up: place and half width, as parts of the whole height
const NECK = [
  [0.52, 0.16, 0.17], [0.51, 0.27, 0.175], [0.49, 0.38, 0.145], [0.5, 0.5, 0.1], [0.535, 0.61, 0.073],
  [0.555, 0.72, 0.06], [0.54, 0.81, 0.058], [0.5, 0.875, 0.07],
]; // prettier-ignore

export class Peacock extends Sheet {
  /* cx, cy: where the tail opens from; r: how far it reaches; tall: the bird; from, to: how wide the fan is, in degrees; keep: places that stay free, [left, bottom, right, top] */
  constructor(box, { cx, cy, r, tall, from = -9, to = 189, keep = [] }, sizes) {
    super(box, sizes, 94);
    Object.assign(this, { cx, cy, feathers: [], keep });
    const [a, b] = [from, to].map((v) => (v * PI) / 180);
    const [w, h] = [box[2] - box[0] + 120, box[3] - box[1] + 80];
    this.origin = [box[0] - 60, box[1] - 40];
    // everywhere the tail can be
    const near = tall * 0.3;
    this.field = Field.of(w, h, 3 * max(0.7, this.u), (x, y) => {
      const [X, Y] = [x + this.origin[0], y + this.origin[1]];
      const d = hypot(X - cx, Y - cy);
      const turn = (Math.atan2(Y - cy, X - cx) + TAU + 1) % TAU;
      const side = min(turn - a - 1, b + 1 - turn) * d;
      const clear = min(
        99,
        ...keep.map(([p, q, s, t]) => hypot(X - clamp(X, p, s), Y - clamp(Y, q, t)) - 16 * this.u),
      );
      return min(r + 6 * this.u - d, d - near, side, clear, 60);
    });
    this.#bird(tall);
    this.#fan(r, near, a, b);
    this.#between(r);
    this.done();
    const at = new Map(this.coils.list.map((c, i) => [c.mark, i]));
    // the one that looks: well up in the fan, not under the bird
    const wish = [cx - r * 0.44, cy + r * 0.62];
    const f = this.feathers.reduce((p, q) =>
      hypot(q.x - wish[0], q.y - wish[1]) < hypot(p.x - wish[0], p.y - wish[1]) ? q : p,
    );
    this.eye = { ...f, slots: f.marks.map((m) => at.get(m)), open: 0, blink: 0, look: [0, 0] };
  }
  #free(x, y, r) {
    const { box, origin } = this;
    if (x < box[0] - r || x > box[2] + r || y < box[1] - r || y > box[3] + r) return false;
    return this.field.depth(x - origin[0], y - origin[1]) > r * 0.94;
  }
  #cover(coil, near = 30) {
    this.field.cover(
      shapeOf(coil, 20).map(([x, y]) => [x - this.origin[0], y - this.origin[1]]),
      near,
    );
  }
  // one feather's eye, `s` long, pointing back at the bird; t: 0 near the bird, 1 at the rim
  #eye(x, y, way, s, t) {
    const { u, h, random } = this;
    const [c, n] = [cos(way), sin(way)];
    const at = (d) => ({ x: x + c * d, y: y + n * d });
    const tone = (random() - 0.5) * 0.05;
    const deep = h * (0.95 + 0.45 * (1 - t));
    const drop = { turn: way + PI, sharp: 0.75, pin: -9 };
    const marks = [
      this.coil({ ...at(0), r: s * 0.475, width: 0.96, inner: s * 0.475 - 6 * u, turns: 2.05, off: 0, h: deep, a: GREEN(t, tone), b: GREEN(t - 0.14, tone + 0.03), split: 0.5, ...drop }),
      this.coil({ ...at(s * 0.06), r: s * 0.345, width: 0.96, inner: max(s * 0.345 - 5.6 * u, s * 0.25), turns: 2.05, off: 0, h: deep * 1.05, a: BRONZE(0.3 + 0.7 * t, tone), ...drop }),
      this.coil({ ...at(s * 0.13), r: s * 0.205, inner: s * 0.115, turns: clamp((s * 0.09) / (1.9 * u), 2, 6), turn: random() * TAU, h: deep * 1.1, a: SEA(t, tone) }),
      this.coil({ ...at(s * 0.13), r: s * 0.105, inner: 1.1 * u, turns: (s * 0.105) / (1.6 * u), turn: random() * TAU, h: deep * 1.25, a: NIGHT(random()) }),
    ]; // prettier-ignore
    this.#cover({ ...this.list.at(-4), r: s * 0.475 + 1.6 * u });
    this.feathers.push({ x: at(s * 0.13).x, y: at(s * 0.13).y, way, s, marks });
  }
  #fan(far, near, from, to) {
    const { cx, cy, u } = this;
    const rings = [];
    for (let r = far, s; r > near; r -= s * 0.78) {
      s = 0.105 * r + 24 * u;
      rings.push([r - s * 0.5, s]);
    }
    rings.forEach(([r, s], j) => {
      const n = max(3, Math.round(((to - from) * r) / (s * 0.8)));
      const step = (to - from) / n;
      for (let i = 0; i <= n; i++) {
        const a = from + (i + (j % 2 ? 0.5 : 0)) * step;
        const [x, y] = [cx + cos(a) * r, cy + sin(a) * r];
        if (this.#free(x - cos(a) * s * 0.05, y - sin(a) * s * 0.05, s * 0.4))
          this.#eye(x, y, a, s, 1 - j / (rings.length - 1));
      }
    });
  }
  // whatever is left between the feathers is filled with barbs and small rolls
  #between(far) {
    const { field, cx, cy, u, h, random } = this;
    for (let k = 0; k < 900; k++) {
      const [x, y, room] = field.roomiest();
      if (room < 2.7 * u) break;
      const [X, Y] = [x + this.origin[0], y + this.origin[1]];
      const t = clamp((hypot(X - cx, Y - cy) / far - 0.3) / 0.7);
      const way = Math.atan2(Y - cy, X - cx);
      const a = GREEN(clamp(t + (random() - 0.5) * 0.3), (random() - 0.6) * 0.09);
      const long = min(room * 1.5, 22 * u);
      const barb = { x: X, y: Y, r: long, turn: way + PI, width: 0.6, sharp: 0.9 };
      if (
        room > 5 * u &&
        shapeOf(barb, 12).every(([p, q]) => field.depth(p - this.origin[0], q - this.origin[1]) > -0.4 * u)
      ) {
        this.drop(X, Y, long, barb.turn, 0.6, { sharp: 0.9, a, h: h * 0.85 });
        this.#cover(barb, 14);
      } else {
        const r = min(room, 9 * u) - 0.3 * u;
        this.round(X, Y, r, { tight: r < 6 * u, a: random() < 0.1 ? GOLD : a, h: h * 0.8 });
        field.take(x, y, r + 0.5 * u);
      }
    }
  }
  #bird(tall) {
    const { cx, cy, u, h, random } = this;
    const wide = tall * 0.9;
    const [left, foot] = [cx - wide / 2, cy - tall * 0.12];
    const neck = NECK.map(([x, y, r]) => [x * wide, y * tall, r * tall]);
    const field = new Field([neck], wide, tall, 2, 12);
    const fill = new Fill(field, [neck], { r: tall * 0.075, edge: 4.4 * u, u, random });
    const [hx, hy, hr] = neck.at(-1);
    fill.round(hx - hr * 0.16, hy + hr * 0.1, hr * 0.44, {
      tight: true,
      a: PALE,
      b: BLACK,
      split: 0.62,
      lift: 1.12,
    });
    FILLS.scales(fill);
    for (const c of fill.list) {
      const t = (c.y - 0.05 * tall) / (0.9 * tall);
      const blue = {
        a: BLUE(t, (c.tone ?? 0) * 0.5 + (random() - 0.5) * 0.04),
        b: BLUE(t + 0.12, 0.04),
        split: 0.5,
      };
      this.coil({ ...blue, ...c, x: c.x + left, y: c.y + foot, h: h * 1.5 * (c.lift ?? 1) });
    }
    const put = (level, more) =>
      field.lines(level, GAP).map((p) => {
        const points = p.map(([x, y]) => [x + left, y + foot]);
        this.strips.push({ points, ...more });
        return points;
      });
    const skin = put(0, { h: h * 1.9, a: DARK, gap: 2.2 * u, open: -1 });
    put(2.2 * u, { h: h * 1.7, a: SEA(0.4), gap: 2.2 * u });
    for (const s of skin)
      this.field.cover(
        s.filter((_, i) => i % 4 === 0).map(([x, y]) => [x - this.origin[0], y - this.origin[1]]),
        60,
      );
    // the beak, and a crest of six stalks with a drop on each
    const [x0, y0] = [left + hx, foot + hy];
    this.drop(x0 - hr * 1.62, y0 - hr * 0.1, hr * 0.62, PI * 1.04, 0.62, { sharp: 1.2, a: GOLD, h: h * 1.6 });
    this.#cover(this.list.at(-1));
    for (let i = 0; i < 6; i++) {
      const a = PI * (0.33 + 0.068 * i);
      const [r0, r1] = [hr * 1.1, hr * (2.7 + 0.3 * sin((i / 5) * PI))];
      this.strip(
        [
          [x0 + cos(a) * r0, y0 + sin(a) * r0],
          [x0 + cos(a) * r1, y0 + sin(a) * r1],
        ],
        { h: h * 1.4, a: BLUE(0.35), gap: 9 * u },
      );
      const d = r1 + hr * 0.36;
      this.drop(x0 + cos(a) * d, y0 + sin(a) * d, hr * 0.4, a + PI, 0.9, {
        sharp: 0.9,
        turns: 3.4,
        h: h * 1.6,
        a: SEA(i / 5),
      });
    }
    const crest = [
      [-1.35, 0.5],
      [-1.85, 3.3],
      [-0.7, 3.75],
      [0.7, 3.75],
      [1.75, 3.1],
      [1.2, 0.5],
    ];
    this.field.cover(
      crest.map(([x, y]) => [x0 + x * hr - this.origin[0], y0 + y * hr - this.origin[1]]),
      60,
    );
  }
  /* the shiver that goes through the fan when somebody arrives */
  greet() {
    this.springs.shiver(this.cx, this.cy, 520, 0.8);
  }
  /* the eye opens, follows (x, y), and shuts now and then */
  watch(dt, near, at) {
    const { eye, springs } = this;
    const want = near ? 1 : 0;
    if (eye.open === want && !want) return;
    eye.open += clamp(want - eye.open, -dt * 1.6, dt * 1.6);
    eye.blink = (eye.blink + dt) % 4.7;
    const lid = eye.open * (eye.blink < 0.16 ? 0.25 : 1);
    const [dx, dy] = at ? [at[0] - eye.x, at[1] - eye.y] : [0, 0];
    const d = hypot(dx, dy) || 1;
    const far = min(d * 0.2, eye.s * 0.055) * eye.open;
    for (const [q, v] of [
      [0, dx],
      [1, dy],
    ])
      eye.look[q] += ((v / d) * far - eye.look[q]) * (1 - Math.exp(-dt * 9));
    const [, , white, pupil] = eye.slots;
    if (eye.lid !== lid) {
      eye.lid = lid;
      this.coils.dye(white, colour(WHITE(lid)));
      this.coils.dye(pupil, colour(DEEP(lid)), colour(PALE));
      this.coils.sendRest();
    }
    springs.hold(white, 0.8 + 0.42 * lid, 0, 0, 0);
    springs.hold(pupil, 0.7 + 0.42 * lid, ...eye.look, 0);
  }
  hit(x, y) {
    return hypot(x - this.eye.x, y - this.eye.y) < this.eye.s * 0.5;
  }
}
