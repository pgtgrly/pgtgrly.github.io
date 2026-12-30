/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A skin is a square of paint that goes round a doll. It is painted here on one canvas that all of them share, in pieces, and
// sent to the card in strips. Its middle is her front, its top 42 percent are her head, and the sides get less room because
// they are mostly seen at an angle.
import { PI } from './paintbox.js';
import { FRONT } from './lathe.js';
import { HEAD } from './dolls.js';

export const LAYERS = {
  home: 0,
  studio: 1,
  talks: 2,
  writing: 3,
  end: 4,
  small: 5,
  wood: 6,
  crew: 7,
  toys: 8,
};
const AT_ONCE = 32; // ms
const STRIP = 90000; // dots that are sent to the card in one go

// `room` is what dolls.js says: how wide and high her head and belly are. f(c, half, high, back) paints in px on the wood,
// 0, 0 is the middle of the upper edge, and it is called for the front and for each half of the back, with a rest after each
function* zone(c, S, { r, high }, y0, y1, f) {
  const half = (PI / 2) * r,
    tall = ((y1 - y0) * S) / high;
  for (const [x, from, to, k, back] of [
    [0.5, 0.5 - FRONT / 2, 0.5 + FRONT / 2, FRONT / 2, false],
    [0, 0, 0.5 - FRONT / 2, 0.5 - FRONT / 2, true],
    [1, 0.5 + FRONT / 2, 1, 0.5 - FRONT / 2, true],
  ]) {
    c.save();
    c.beginPath();
    c.rect(from * S, y0 * S, (to - from) * S, (y1 - y0) * S);
    c.clip();
    c.translate(x * S, y0 * S);
    c.scale((k * S) / half, tall);
    f(c, half, high, back);
    c.restore();
    if (!back) yield;
  }
}
export const wrap = (c, S, room) => ({
  head: (f) => zone(c, S, room.head, 0, HEAD, f),
  belly: (f) => zone(c, S, room.belly, HEAD, 1, f),
});

// Small steps are for a page that is being scrolled. While it is still held, many of them go in one
export function* brisk(steps) {
  for (;;) {
    const from = performance.now();
    do {
      const { done, value } = steps.next();
      if (done) return value;
    } while (window.loading?.on && performance.now() - from < AT_ONCE);
    yield;
  }
}
export function easel(bench) {
  const S = bench.side;
  let canvas = null;
  const strip = document.createElement('canvas');
  function fresh() {
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.width = canvas.height = S;
    }
    const c = canvas.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.clearRect(0, 0, S, S);
    c.lineCap = c.lineJoin = 'round';
    return c;
  }
  // send all of it, or what lies between two heights
  function* send(layer, y0 = 0, y1 = S) {
    const high = Math.max(8, Math.floor(STRIP / S));
    for (let y = y0; y < y1; y += high) {
      const h = Math.min(high, y1 - y);
      strip.width = S;
      strip.height = h;
      strip.getContext('2d').drawImage(canvas, 0, -y);
      bench.skin(layer, 0, y, strip);
      yield;
    }
    strip.width = strip.height = 1;
    bench.smooth(layer);
    yield;
  }
  return {
    // paint is a generator: paint({ c, head, belly }), and each of the last two takes a function: yield* head(f)
    *skin(layer, room, paint) {
      const c = fresh();
      yield* paint({ c, ...wrap(c, S, room) });
      yield* send(layer);
    },
    // a sheet of small things: `cells` across and `rows` down, each painted from 0, 0 to 1, 1 by paint(c, i)
    *cells(layer, cells, rows, n, paint) {
      const c = fresh();
      for (let i = 0; i < n; i++) {
        c.save();
        c.translate(((i % cells) * S) / cells, (Math.floor(i / cells) * S) / rows);
        c.beginPath();
        c.rect(0, 0, S / cells, S / rows);
        c.clip();
        c.scale(S / cells, S / rows);
        paint(c, i);
        c.restore();
        yield;
      }
      yield* send(layer);
    },
    // one picture that goes on at its other side
    *tile(layer, paint) {
      const c = fresh();
      yield* paint(c, S);
      yield* send(layer);
    },
    done() {
      if (canvas) canvas.width = canvas.height = 1;
      canvas = null;
    },
  };
}
