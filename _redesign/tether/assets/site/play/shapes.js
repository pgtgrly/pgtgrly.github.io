/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the world is made of, for bodies and for the lead: solid polygons, planks you can jump up through, and pegs only the lead catches on.
const GRID = 2; // size of a cell in the lookup, in the world's own units (Botch is about one unit tall)
const ROW = 4096; // and how many cells there may be one above the other

export class Shapes {
  constructor({ solids = [], planks = [], pegs = [] } = {}) {
    this.solids = [];
    this.planks = [];
    this.corners = [];
    this.cells = new Map();
    this.cornerCells = new Map();
    this.lists = [[], [], []]; // what was found last: edges, floors, corners
    this.looks = 0;
    this.moving = []; // things that shift about: { edges, x0, y0, x1, y1 }. Bodies feel them, the lead does not
    for (const s of solids) this.solid(s);
    for (const p of planks) this.plank(p);
    for (const p of pegs) this.peg(p);
  }

  /** A closed outline, anticlockwise with y up. Whatever sticks out of it is a corner the lead can bend round. */
  solid({ points, grip = 0.35, tag = null }) {
    let area = 0;
    points.forEach(([x, y], i) => {
      const [u, v] = points[(i + 1) % points.length];
      area += x * v - u * y;
    });
    const ring = area > 0 ? points : [...points].reverse();
    const s = { points: ring, tag };
    this.solids.push(s);
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      this.#edge({ a, b, solid: s, one: false });
      this.#corner(ring, i, grip, s);
    });
    return s;
  }

  /** A thin floor from left to right: stands you up, lets you through from below, and the lead hangs in front of it. */
  plank({ from, to, tag = null }) {
    const p = { from, to, tag };
    this.planks.push(p);
    this.#edge({ a: to, b: from, solid: p, one: true });
    return p;
  }

  /** A bar or a post that points at you: bodies pass in front, the lead goes round. `grip` 0 is a well-oiled wheel. */
  peg({ at: [x, y], r = 0.14, grip = 0.45 }) {
    const ring = Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return [x + Math.cos(a) * r, y + Math.sin(a) * r];
    });
    ring.forEach((_, i) => this.#corner(ring, i, grip, null));
  }

  #edge(e) {
    const dx = e.b[0] - e.a[0];
    const dy = e.b[1] - e.a[1];
    const l = Math.hypot(dx, dy) || 1;
    e.n = [dy / l, -dx / l]; // outwards
    e.id = this.edgeCount = (this.edgeCount ?? 0) + 1;
    this.#file(
      this.cells,
      e,
      Math.min(e.a[0], e.b[0]),
      Math.min(e.a[1], e.b[1]),
      Math.max(e.a[0], e.b[0]),
      Math.max(e.a[1], e.b[1]),
    );
  }

  #corner(ring, i, grip, solid) {
    const p = ring[(i + ring.length - 1) % ring.length];
    const c = ring[i];
    const n = ring[(i + 1) % ring.length];
    const turn = (c[0] - p[0]) * (n[1] - c[1]) - (c[1] - p[1]) * (n[0] - c[0]);
    if (turn <= 1e-9) return; // a hollow: the lead never touches the bottom of it
    const u = unit(c[0] - p[0], c[1] - p[1]);
    const v = unit(c[0] - n[0], c[1] - n[1]);
    const out = unit(u[0] + v[0], u[1] + v[1]);
    const k = { at: [c[0] + out[0] * 0.012, c[1] + out[1] * 0.012], grip, solid };
    this.corners.push(k);
    this.#file(this.cornerCells, k, ...k.at, ...k.at);
  }

  #file(map, thing, x0, y0, x1, y1) {
    thing.seen = 0;
    for (let i = Math.floor(x0 / GRID); i <= Math.floor(x1 / GRID); i++)
      for (let j = Math.floor(y0 / GRID); j <= Math.floor(y1 / GRID); j++) {
        const k = i * ROW + j;
        if (!map.has(k)) map.set(k, []);
        map.get(k).push(thing);
      }
  }

  /** Everything filed near a box, each thing once, put into `out`. Runs some thousand times a second, so nothing new is made here. */
  #in(map, out, x0, y0, x1, y1) {
    out.length = 0;
    const now = ++this.looks;
    for (let i = Math.floor(x0 / GRID); i <= Math.floor(x1 / GRID); i++)
      for (let j = Math.floor(y0 / GRID); j <= Math.floor(y1 / GRID); j++) {
        const cell = map.get(i * ROW + j);
        if (!cell) continue;
        for (const t of cell)
          if (t.seen !== now) {
            t.seen = now;
            out.push(t);
          }
      }
    return out;
  }

  /** The edges near a box. The list is used again by the next call. */
  edges(x0, y0, x1, y1, out = this.lists[0]) {
    this.#in(this.cells, out, x0, y0, x1, y1);
    for (const m of this.moving)
      if (m.x0 <= x1 && m.x1 >= x0 && m.y0 <= y1 && m.y1 >= y0) out.push(...m.edges);
    return out;
  }

  cornersIn(x0, y0, x1, y1) {
    return this.#in(this.cornerCells, this.lists[2], x0, y0, x1, y1);
  }

  /** The first floor straight below a point, or null. */
  floor(x, y, reach = 20) {
    let best = null;
    for (const e of this.edges(x - 0.01, y - reach, x + 0.01, y, this.lists[1])) {
      if (e.n[1] < 0.5) continue;
      const lo = Math.min(e.a[0], e.b[0]);
      const hi = Math.max(e.a[0], e.b[0]);
      if (x < lo || x > hi) continue;
      const k = (x - e.a[0]) / (e.b[0] - e.a[0]);
      const h = e.a[1] + (e.b[1] - e.a[1]) * k;
      if (h <= y + 1e-6 && (best === null || h > best)) best = h;
    }
    return best;
  }
}

/** A box or a thin floor that can be moved: put(x, y) sets its lower left corner, or the left end of the floor. */
export class Moving {
  constructor(wide, tall) {
    this.wide = wide;
    this.tall = tall; // 0 is a thin floor
    const e = (n, one) => ({ a: [0, 0], b: [0, 0], n, one, solid: this });
    this.edges = tall ? [e([0, 1]), e([1, 0]), e([-1, 0]), e([0, -1])] : [e([0, 1], true)];
  }

  put(x, y) {
    const { wide, tall, edges } = this;
    Object.assign(this, { x, y, x0: x, y0: y - (tall ? 0 : 0.5), x1: x + wide, y1: y + tall });
    const top = y + tall;
    const ends = [
      [x + wide, top, x, top],
      [x + wide, y, x + wide, top],
      [x, top, x, y],
      [x, y, x + wide, y],
    ];
    edges.forEach((e, i) => {
      [e.a[0], e.a[1], e.b[0], e.b[1]] = ends[i];
    });
  }
}

export const unit = (x, y) => {
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};
