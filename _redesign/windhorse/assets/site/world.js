/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The whole painting: its pieces, which part of it is in view, how far each part has been painted, and where the wind has been.
// The cloth scrolls with the page: a unit of the painting is `unit` pixels everywhere, so words and paint stay where they belong.
import { clamp, smooth } from './kit/shape.js';
import { Brush } from './paint/brush.js';
import { MOST, Panel as Card } from './paint/panel.js';

export const ORDER = { back: 0, live: 100, horse: 200, over: 250, front: 300 };
const DONE = 6.7; // the last stage: gold, burnished
const SPREAD = 0.55; // how long after the first piece of a place the last one is begun
const PAINT = { edge: 0.13, middle: 0.8, passed: 2.4 }; // how fast it is painted at the lower edge of the window, in the middle, and where the horse passes
const HURRY = [0.7, 1.7]; // seconds a piece waits near the lower edge before the painter comes to it all the same
const REACH = 2.6; // how close the horse has to come to wake a piece
const WAKE = 2.2; // how fast it wakes, and how slowly it settles, a second
const SETTLE = 0.14;

export class World {
  // Panel: what shows it, the graphics card or (paint/plain.js) nothing but arithmetic
  constructor(canvas, { calm = false, Panel = Card } = {}) {
    this.panel = new Panel(canvas);
    this.calm = calm;
    this.time = 0;
    this.lean = [0, 0];
    this.empty();
  }
  // the graphics card forgot everything: begin again with a new panel
  renew(canvas) {
    this.panel = new Card(canvas);
  }
  empty() {
    this.pieces = [];
    this.places = [];
    this.free = [];
    this.panel.empty();
  }
  // o: { top: where its section begins, w: half its width, h: its height } in units, and what it needs to know about the page
  place(make, o) {
    const p = {
      ...o,
      live: [],
      span: [o.top - 1.5, o.top + o.h + 1.5],
      index: o.index ?? this.places.length,
    };
    this.places.push(p);
    const hand = (order) => {
      const B = new Brush(30000);
      B.order = order;
      // start a new piece round x, y. depth: -1 far to 1 near. late: 0..1, when it is painted. floor: how much it moves with no wind at all
      B.next = (x, y, { depth = 0, late = 0.3, sway = 0, reach = 1, floor = 0 } = {}) => {
        const id = this.take(p, { x, y: y + p.top, depth, late, reach, floor });
        B.piece(id, { sway });
        return id;
      };
      return B;
    };
    const [back, front] = [hand(ORDER.back + p.index), hand(ORDER.front + p.index)];
    const extra = make({ B: back, F: front, world: this, live: (l) => this.live(p, l), ...o }) ?? {};
    for (const B of [back, front])
      if (B.ni || B.ns) this.panel.sheet(B, { order: B.order, frame: [0, p.top, 1, 0], span: p.span });
    return Object.assign(p, extra);
  }
  take(place, o) {
    if (this.pieces.length >= MOST) return MOST - 1;
    this.pieces.push({
      awake: 0,
      done: this.calm || place?.index === 0 ? 1 : 0, // the first place is finished, the others begin as bare cloth
      seen: 0, // seconds in the window while it was not finished
      phase: (this.pieces.length * 0.618) % 1,
      place,
      ...o,
    });
    return this.pieces.length - 1;
  }
  // something drawn again every frame. draw(brush, t, it): its marks round 0, 0. it.x, it.y, size, turn and flip say where it is
  live(
    place,
    {
      draw,
      x = 0,
      y = 0,
      size = 1,
      turn = 0,
      order = ORDER.live,
      late = 0.6,
      depth = 0,
      floor = 0,
      reach = 1,
      rest = false,
      tall = 3,
    },
  ) {
    const top = place?.top ?? 0;
    const id = this.take(place, { x, y: y + top, depth, late, reach, floor });
    const it = {
      draw,
      id,
      x,
      y: y + top,
      size,
      turn,
      flip: 1,
      place,
      tall,
      rest,
      show: true,
      stale: true,
      piece: this.pieces[id],
      brush: new Brush(1500),
    };
    it.brush.piece(id);
    it.sheet = this.panel.sheet(it.brush, { live: true, order });
    (place ? place.live : this.free).push(it);
    return it;
  }
  near(p) {
    const { cam } = this.panel;
    return p.span[0] < cam.y + cam.h * 1.1 && p.span[1] > cam.y - cam.h * 1.1;
  }
  // wind: { x, y, blow }
  tick(dt, wind) {
    this.time += dt;
    const { cam } = this.panel;
    const top = cam.y - cam.h;
    for (const p of this.pieces) {
      if (p.place && !this.near(p.place)) {
        p.awake *= 1 - dt;
        continue;
      }
      const d = Math.hypot(p.x - wind.x, (p.y - wind.y) * 1.15) / (REACH * p.reach);
      const want = Math.max(p.floor, d < 1 ? wind.blow : 0);
      p.awake += (want - p.awake) * (1 - Math.exp(-dt * (want > p.awake ? WAKE : SETTLE)));
      if (p.done >= 1) continue;
      const f = (p.y - top) / (cam.h * 2); // 0 at the top of the window, 1 at its lower edge
      if (f > 1.12) continue;
      p.seen += dt;
      const near = Math.max(1 - smooth(0.45, 1, f), smooth(...HURRY, p.seen));
      const pace = PAINT.edge + (PAINT.middle - PAINT.edge) * near;
      p.done = Math.min(1, p.done + dt * (d < 1 ? Math.max(pace, PAINT.passed * wind.blow) : pace));
    }
  }
  finish() {
    for (const p of this.pieces) p.done = 1;
  }
  draw() {
    const { panel } = this;
    this.pieces.forEach((p, i) => {
      const k =
        p.stage ??
        Math.min(
          p.cap ?? DONE,
          Math.max(p.least ?? 0, clamp(p.done * (1 + SPREAD) - p.late * SPREAD) * DONE),
        );
      panel.set(i, p.awake, p.depth, k, p.phase);
    });
    const { cam } = panel;
    const seen = (it) =>
      it.show && it.y + it.tall * it.size > cam.y - cam.h && it.y - it.tall * it.size < cam.y + cam.h;
    const paint = (it) => {
      it.sheet.show = seen(it);
      if (!it.sheet.show) return;
      if (!it.rest || it.stale) {
        it.brush.clear().piece(it.id);
        it.draw(it.brush, this.time, it);
        panel.send(it.sheet);
        it.stale = false;
      }
      const { frame } = it.sheet;
      frame[0] = it.x;
      frame[1] = it.y;
      frame[2] = it.size;
      frame[3] = it.turn;
      it.sheet.flip = it.flip;
    };
    for (const p of this.places) for (const it of p.live) paint(it);
    for (const it of this.free) paint(it);
    panel.time = this.time;
    panel.lean = this.lean;
    panel.draw();
  }
}
