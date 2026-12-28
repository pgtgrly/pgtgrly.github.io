/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A knife cuts the app's outline. Its offcut peels from the sheet, so the
// visitor can see the moving landscape through the part that came away.
import { loops } from '../marks.js';
import { botch, sitting } from './crew.js';
import { area, box, gap, put, solid, smooth } from './shapes.js';

const SCENES = ['sun', 'reef', 'dunes', 'valley', 'clouds'];
const TIME = 0.72;
const GOLD = [0.95, 0.68, 0.34];
const STOCK = [0.09, 0.33, 0.3];

// A ring inside a shape leaves paper. Test a point half a chord in from
// the edge, as some of the slots touch the edge of their outer shape.
function inside([x, y], ring) {
  let odd = false;
  ring.forEach(([a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length];
    if (b > y !== d > y && x < a + ((y - b) * (c - a)) / (d - b)) odd = !odd;
  });
  return odd;
}

const patterns = new Map();
function stencil(app) {
  const rings = loops(app, 1.15).map((p) => p.map(([x, y]) => [x, -y]));
  const [l, u, r, b] = box(rings);
  const size = Math.max(r - l, b - u, 0.001);
  return rings.map((ring) => {
    const [x, y] = ring[0],
      [a, b1] = ring[Math.floor(ring.length / 2)];
    const inner = [(x + a) * 0.5, (y + b1) * 0.5];
    const nesting = rings.filter((p) => Math.abs(area(p)) > Math.abs(area(ring)) && inside(inner, p)).length;
    const shape = ring.map(([x, y]) => [(x - (l + r) / 2) / size, (y - (u + b) / 2) / size]);
    return nesting % 2 ? gap(shape) : solid(shape);
  });
}

export class Opening {
  constructor(app, at, t, d = 1) {
    if (!patterns.has(app)) {
      if (patterns.size >= 3) patterns.delete(patterns.keys().next().value);
      patterns.set(app, stencil(app));
    }
    this.shape = patterns.get(app);
    this.index = { attract: 3, orbit: 0, pour: 1 }[app.motion] ?? Math.max(0, at - 1) % SCENES.length;
    this.cut = t;
    this.side = d;
  }

  turn(t) {
    this.index = (this.index + 1) % SCENES.length;
    this.side *= -1;
    this.cut = t;
  }

  draw({ box, scroll, t, still, add, flat, frames, hang }) {
    const age = still ? 2 : (t - this.cut) / TIME;
    const peel = 0.17 + 0.83 * smooth(0, 1, age);
    const b = box.bomb,
      x = b.cx,
      y = b.cy - scroll;
    const size = Math.min(b.w * 0.91, b.h * 0.84);
    const world = SCENES[this.index];
    frames[world] = hang(b, 1, size * 0.67);
    const opening = put(this.shape, x, y, size);
    // Burnished edges and the last loose piece clinging to one corner.
    flat(put(opening, 1.5, 3), [0.02, 0.1, 0.095]);
    add(1, opening, world, { deep: 1.32, rim: GOLD });
    if (peel < 1) {
      const a = peel * Math.PI * 0.5;
      const turn = Math.cos(a);
      const cx = x + this.side * (1 - turn) * size * 0.5;
      const lift = 0.13 * size * Math.sin(a);
      const free = put(this.shape, cx, y - lift * 0.25, size * turn, 0, 1, size);
      flat(put(free, lift * 0.2, lift), [0, 0, 0, 0.22]);
      flat(
        free,
        STOCK.map((c) => c * (1.25 - turn * 0.48)),
      );
    }
    // Botch and Fetch take a bow under the cutting. The same little
    // meadow runs right through them.
    const shelf = box.tiles,
      s = Math.min(shelf.h * 0.52, shelf.w * 0.18);
    const floor = shelf.cy - scroll + s * 0.96;
    const jump = Math.sin(Math.PI * smooth(0, 0.9, age));
    const left = shelf.cx - s * 1.07,
      right = shelf.cx + s * 1.08;
    const crew = [
      ...put(botch({ t, arm: jump }), left, floor - jump * s * 0.32, s),
      ...put(sitting({ t }), right, floor, s, 0, -1),
    ];
    add(1, crew, 'poppies', { deep: 0.88 });
    frames.poppies ??= { mid: [shelf.cx, floor - s], size: s * 1.35 };
  }
}
