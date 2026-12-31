/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything is, read off the page. A long list makes a tall box.
import { PI, max, min, mix, sin } from './paintbox.js';
import { clay } from './clay.js';
import { HEARD, name, pigs, tree, word } from './moulds.js';
import { brace, hammer, tank, tied, trough, wheel } from './works.js';
import { box } from './boxes.js';
import { fall } from './pour.js';

// where each letter of the heading is on the page
function written(h1, face) {
  const c = document.createElement('canvas').getContext('2d');
  return [...h1.children].map((span) => {
    const look = getComputedStyle(span),
      size = parseFloat(look.fontSize),
      all = span.getBoundingClientRect(),
      tall = all.height / span.offsetHeight || 1;
    c.font = `900 ${size}px ${face}`;
    const m = c.measureText('H'),
      line = (span.offsetHeight + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
    const base = all.top + scrollY + line * tall,
      node = span.firstChild;
    return [...node.data].map((q, i) => {
      const range = document.createRange();
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      return { q: q.toUpperCase(), x: r.left + scrollX, w: r.width, base, tall, size, high: m.actualBoundingBoxAscent * tall }; // prettier-ignore
    });
  });
}

// iron that shoots over an edge and falls: from a to b, where it lies again
const arc = (a, b, n = 6) =>
  Array.from({ length: n - 1 }, (_, i) => {
    const t = (i + 1) / n;
    return a.map((v, j) =>
      j === 1
        ? v + (b[1] - v) * t * t
        : j === 3
          ? mix(v, b[3], t) - 3.4 * sin(PI * t) * (v / 11)
          : j === 4
            ? 0.22 * sin(PI * t)
            : v + (b[j] - v) * t,
    );
  });

const around = (rects) => {
  const x = min(...rects.map((q) => q.x)),
    y = min(...rects.map((q) => q.y));
  return { x, y, w: max(...rects.map((q) => q.x + q.w)) - x, h: max(...rects.map((q) => q.y + q.h)) - y };
};
const HIDE = 30; // px of a box that lie behind its beams, above and below

export function* layout({ W, H, frames, beds, bands, solid, face, marks, old }) {
  const wide = W > 760,
    e = wide ? max(1.05, min(1.6, W / 1100)) : min(1.15, W / 390),
    far = max(1.1 * H, 0.98 * W);
  const k = { W, H, e, wide, far, frames, beds: [], lumps: [], bands: [], pieces: [], marks };
  const edge = HIDE * e,
    box1 = ({ x, y, w, h }) => ({ x, y: y - edge, w, h: h + 2 * edge });
  // four places at most where words stand
  const calm = (rects) => {
    // a long list: the last places share one
    const some = rects.length <= 4 ? rects : [...rects.slice(0, 3), around(rects.slice(3))];
    const out = some.map((q) => [q.x - 8 * e, -(q.y + q.h) - 6 * e, q.x + q.w + 8 * e, -q.y + 6 * e]);
    while (out.length < 4) out.push([1e5, 1e5, 1e5, 1e5]);
    return out.slice(0, 4).flat();
  };
  const add = function* (i, b, made, more) {
    const bed = yield* beds.bed({ ...b, regions: made.regions, also: made.also, px: e, old: old?.beds[i] });
    bed.gate = -(b.y + made.gate);
    k.beds.push(Object.assign(bed, { deepest: [26 * e, 0], t: -1, plug: -1, i, ...more }));
    return bed;
  };

  const drop = (b, from, width = 5) => [from, -(b.y + b.h) + 22 * e, 6 * e, width * e, 0];
  // iron in the air or in a trough: [x, y, z, how wide, how loose]. `after`: the page has to be so far down for it
  const run = (places, { page, more = {} }) => {
    const band = bands.band(places, 24 * e);
    k.bands.push(band);
    k.pieces.push({ band, after: page[0] - H * 0.74, page, lasts: fall(band.long, e), ...more });
    return band;
  };
  const pour = (bed, i) => {
    const last = k.pieces.length === 1;
    k.pieces.push({ bed, after: last ? -1 : bed.y - H * 0.8, page: [bed.y, bed.y + bed.h], lasts: bed.secs - 0.1, i }); // prettier-ignore
    k.pieces.push({ plug: bed, i, after: max(H * 0.06, bed.y + bed.h - H * 1.02), page: [bed.y + bed.h - 9, bed.y + bed.h], lasts: 0.1 }); // prettier-ignore
  };

  /* ---- the name ---- */
  const b0 = box1(frames[0].bed),
    words = written(document.querySelector('h1'), face).map((row) =>
      word(
        row.map((m) => ({ ...m, x: m.x - b0.x, base: m.base - b0.y })),
        face,
      ),
    );
  const cup = wide ? min(b0.w - 90 * e, words[0].x1 + 70 * e) : b0.w - 37 * e,
    n = name({ words, cup, w: b0.w, h: b0.h, px: e, wide });
  const bed = yield* add(0, b0, n, { calm: calm(frames[0].words), words });
  k.cup = b0.x + cup;
  k.lumps.push(box(k, solid, b0, { cup: k.cup, out: b0.x + n.out }));
  run([[k.cup, 150, 30 * e, 5 * e, 0.05], [k.cup, -b0.y + 40 * e, 14 * e, 5 * e, 0.15], [k.cup, -b0.y - 16 * e, 4 * e, 6 * e, 0]], { page: [0, b0.y], more: { after: -1 } }); // prettier-ignore
  pour(bed, 0);
  yield;

  /* ---- the talks ---- */
  const f1 = frames[1],
    b1 = box1(f1.bed),
    here = (b, m, i, list) => ({ x: m.x - b.x, y: m.y - b.y, w: m.w, h: m.h, d: list[i % list.length] }),
    rowsOf = (moulds) => {
      const rows = [];
      for (const m of moulds) {
        const row = rows.find((r) => Math.abs(r.y - m.y - m.h) < 20);
        if (row) row.moulds.push(m);
        else rows.push({ y: m.y + m.h, moulds: [m] });
      }
      return rows;
    };
  const m1 = f1.moulds.map((m, i) => here(b1, m, i, HEARD)),
    main1 = min(b1.w - 10 * e, max(...m1.map((m) => m.x + m.w), b1.w * 0.6) + (wide ? 34 : 11) * e),
    in1 = main1 - (wide ? 0 : 26 * e),
    t1 = tree({ rows: rowsOf(m1), main: main1, cup: in1, h: b1.h, px: e, foot: wide ? 13 : 8 });
  const bed1 = yield* add(1, b1, t1, { calm: calm(f1.words.map((q, i) => (i ? { ...q, w: q.w - 12 * e } : q))), moulds: m1 }); // prettier-ignore
  k.lumps.push(box(k, solid, b1, { cup: b1.x + in1, out: b1.x + t1.out }));
  yield;

  /* ---- the studio ---- */
  const f2 = frames[2],
    b2 = box1(f2.bed),
    room = f2.chamber && { x: f2.chamber.x - b2.x, y: f2.chamber.y - b2.y, w: f2.chamber.w, h: f2.chamber.h };
  const m2 = f2.moulds.map((m, i) => ({ ...here(b2, m, i, k.marks), gate: 7 })),
    edge2 = m2.length ? m2[0].x : 40 * e,
    main2 = max(10 * e, edge2 - (wide ? 30 : 11) * e),
    in2 = main2 + (wide ? 0 : 26 * e),
    exit = m2.length ? min(b2.w - 10 * e, m2.at(-1).x + m2.at(-1).w + (wide ? 30 : 11) * e) : 0;
  const t2 = tree({ rows: m2.length ? [{ ...rowsOf(m2)[0], secs: 1.1 }] : [], main: main2, cup: in2, exit, h: b2.h, px: e }); // prettier-ignore
  t2.also = room && ((c) => (c.beginPath(), c.roundRect(room.x, room.y, room.w, room.h, 16 * e), c.fill()));
  const bed2 = yield* add(2, b2, t2, { calm: calm(f2.words), moulds: m2, room });
  k.lumps.push(box(k, solid, b2, { cup: b2.x + in2, out: b2.x + t2.out }));
  yield;

  /* ---- the writing ---- */
  const f3 = frames[3],
    b3 = box1(f3.bed),
    bar = 'M0 22Q0 8 8 8H92Q100 8 100 22V78Q100 92 92 92H8Q0 92 0 78Z';
  const main3 = b3.w - (wide ? 40 : 10) * e,
    in3 = main3 - (wide ? 0 : 26 * e);
  const m3 = f3.rows.map((r) => ({ x: r.x + r.w - 50 * e - b3.x, y: r.y + r.h / 2 - 12 * e - b3.y, w: 40 * e, h: 24 * e, d: bar })); // prettier-ignore
  const t3 = pigs({ bars: m3, main: main3, cup: in3, h: b3.h, px: e });
  const bed3 = yield* add(3, b3, t3, { calm: calm(f3.words), moulds: m3 });
  k.lumps.push(box(k, solid, b3, { cup: b3.x + in3, out: b3.x + t3.out }));
  yield;

  /* ---- from the first box to the second: over two troughs, right past the eye ---- */
  const between = (a, b) => {
    const [up, low] = [-(a.y + a.h), -b.y];
    return Object.assign((t) => up + (low - up) * t, { page: [a.y + a.h, b.y], long: up - low });
  };
  {
    const at = between(b0, b1),
      c = clay(),
      from = b0.x + n.out,
      to = b1.x + in1,
      near = 215 * e,
      left = W * (wide ? 0.4 : 0.36);
    const one = [[from + 14 * e, at(0.27), -4 * e], [left, at(0.4), near]],
      two = [[left - 74 * e, at(0.7), near + 6 * e], [to - 26 * e, at(0.86), 4 * e]]; // prettier-ignore
    trough(k, c, one);
    trough(k, c, two);
    // it hangs on slanting chains from the box above, like a drawbridge, and the lower one stands on the box below
    for (const s of [-1, 1]) {
      const side = s * 27 * e;
      tied(k, c, [left + 40 * e + side, at(0.4) + 8 * e, near * 0.92 - side], [left + 60 * e + side * 1.6, at(0) + 6 * e, 4 * e]); // prettier-ignore
      tied(
        k,
        c,
        [from - 64 * e, at(0.29), 18 * e + side],
        [from - 70 * e, at(0) + 2 * e, 6 * e + side * 0.4],
      );
      brace(k, c, [left - 20 * e + side, at(0.72) - 16 * e, near * 0.94 - side], [left + 30 * e + side * 1.5, -b1.y - 4 * e, 8 * e]); // prettier-ignore
      brace(
        k,
        c,
        [to - 62 * e, at(0.85) - 16 * e, 18 * e + side],
        [to - 62 * e, -b1.y - 4 * e, 6 * e + side * 0.5],
      );
    }
    k.lumps.push(solid.lump(c, { from: at.page[0] - 200, to: at.page[1] + 200 }));
    run(
      [drop(b0, from), [from, at(0.12), 2 * e, 4.6 * e, 0.1], [from - 6 * e, one[0][1] + 2, 0, 7 * e, 0], [from - 40 * e, at(0.27) + (at(0.4) - at(0.27)) * 0.1, near * 0.1, 11 * e, 0], [left + 6 * e, at(0.4) + 1, near * 0.98, 11 * e, 0], ...arc([left + 6 * e, at(0.4) + 1, near * 0.98, 11 * e, 0], [left - 60 * e, two[0][1] - 1, near + 4 * e, 8 * e, 0]), [left - 60 * e, two[0][1] - 1, near + 4 * e, 8 * e, 0.05], [left - 30 * e, at(0.7) + (at(0.86) - at(0.7)) * 0.12, near * 0.9, 11 * e, 0], [to - 34 * e, at(0.86) - 1, 13 * e, 11 * e, 0], ...arc([to - 34 * e, at(0.86) - 1, 13 * e, 11 * e, 0], [to, -b1.y - 18 * e, 4 * e, 6 * e, 0], 5), [to, -b1.y - 18 * e, 4 * e, 6 * e, 0]], // prettier-ignore
      { page: at.page },
    );
    pour(bed1, 1);
    k.first = { at, left, near, one, two, from, to };
  }
  yield;

  /* ---- the hammer ---- */
  {
    const at = between(b1, b2),
      c = clay(),
      from = b1.x + t1.out,
      to = b2.x + in2;
    const line = [[from + 16 * e, at(0.8), 30 * e], [to + 30 * e, at(0.93), 40 * e]]; // prettier-ignore
    trough(k, c, line);
    for (const t of [0.12, 0.5, 0.88])
      for (const s of [-1, 1]) {
        const p = line[0].map((v, i) => v + (line[1][i] - v) * t);
        brace(k, c, [p[0] + s * 4 * e, p[1] - 14 * e, p[2] - 20 * e], [p[0] + s * 26 * e, -b2.y, -30 * e], 4);
      }
    k.lumps.push(solid.lump(c, { from: at.page[0], to: at.page[1] + 100 }));
    k.hammer = hammer(k, solid, {
      x: W * (wide ? 0.44 : 0.44),
      y: at(0.545),
      w: W * (wide ? 0.56 : 0.72),
      high: at.long * 0.545 - 20 * e,
    });
    run(
      [drop(b1, from), [from, at(0.3), 0, 4.6 * e, 0.25], [from - 4 * e, at(0.8) + 1, 30 * e, 7 * e, 0.2], [from - 36 * e, at(0.8) + (at(0.93) - at(0.8)) * 0.1, 31 * e, 11 * e, 0], [to + 34 * e, at(0.93) - 1, 40 * e, 11 * e, 0], ...arc([to + 34 * e, at(0.93) - 1, 40 * e, 11 * e, 0], [to, -b2.y - 18 * e, 4 * e, 6 * e, 0], 5), [to, -b2.y - 18 * e, 4 * e, 6 * e, 0]], // prettier-ignore
      { page: at.page },
    );
    pour(bed2, 2);
  }
  yield;

  /* ---- the tank, and the wheel under it ---- */
  {
    const at = between(b2, { y: f3.wheel.y }),
      c = clay(),
      from = b2.x + t2.out,
      to = b3.x + in3,
      v = f3.wheel,
      r = min(v.h * 0.36, W * 0.36),
      x = wide ? W * 0.4 : W * 0.45,
      y = -(v.y + v.h * 0.47);
    k.tank = tank(k, solid, { x: W * (wide ? 0.42 : 0.44), y: at(0.62), w: wide ? W * 0.5 : W * 0.76, h: min(at.long * 0.36, 330 * e) }); // prettier-ignore
    k.wheel = wheel(k, solid, { x, y, r, many: max(8, min(14, f3.rows.length * 2)) });
    const line = [[from + 14 * e, y + r + 128 * e, 40 * e], [x + r * 0.3, y + r + 58 * e, 10 * e]], // prettier-ignore
      out = [
        [x + r * 0.2, y - r - 34 * e, 10 * e],
        [to - 30 * e, -b3.y + 52 * e, 8 * e],
      ];
    trough(k, c, line);
    trough(k, c, out);
    const under = k.tank.y - k.tank.h / 2 - 14 * e;
    for (const s of [-1, 1]) {
      tied(k, c, [from - 30 * e, line[0][1] + 6 * e, 38 * e + s * 22 * e], [k.tank.x + k.tank.w * 0.46, under, -40 * e + s * 30 * e]); // prettier-ignore
      tied(k, c, [line[1][0] + 34 * e, line[1][1] + 8 * e, 12 * e + s * 24 * e], [line[1][0] + 34 * e, under, -40 * e + s * 30 * e]); // prettier-ignore
    }
    brace(k, c, [to - 60 * e, -b3.y + 44 * e, -10 * e], [to - 60 * e, -b3.y, -10 * e]);
    k.lumps.push(solid.lump(c, { from: at.page[1] - 260 * e, to: b3.y + 100 }));
    run(
      [drop(b2, from), [from, at(0.4), 0, 4.6 * e, 0.25], [from - 4 * e, line[0][1] + 1, 38 * e, 7 * e, 0.3], [from - 34 * e, line[0][1] - 7 * e, 36 * e, 11 * e, 0], [line[1][0] + 4 * e, line[1][1], 11 * e, 11 * e, 0], ...arc([line[1][0] + 4 * e, line[1][1], 11 * e, 11 * e, 0], [x + r * 0.13, y + r * 0.86, 4 * e, 7 * e, 0], 5), [x + r * 0.13, y + r * 0.86, 4 * e, 7 * e, 0]], // prettier-ignore
      { page: [at.page[0], -(y + r)], more: { wheel: true } },
    );
    run(
      [[x + r * 0.34, y - r * 0.8, 8 * e, 9 * e, 0.6], [x + r * 0.36, out[0][1] + 8 * e, 10 * e, 9 * e, 0.4], [x + r * 0.5, out[0][1] - 3 * e, 10 * e, 11 * e, 0], [to - 36 * e, -b3.y + 53 * e, 8 * e, 11 * e, 0], ...arc([to - 36 * e, -b3.y + 53 * e, 8 * e, 11 * e, 0], [to, -b3.y - 18 * e, 4 * e, 6 * e, 0], 5), [to, -b3.y - 18 * e, 4 * e, 6 * e, 0]], // prettier-ignore
      { page: [-(y - r), b3.y], more: { from: 'wheel' } },
    );
    pour(bed3, 3);
  }
  yield;

  /* ---- the last drop ---- */
  {
    const from = b3.x + t3.out,
      up = -(b3.y + b3.h);
    run([drop(b3, from), [from, up - H * 0.4, 2, 4.6 * e, 0.3], [from, up - H * 1.5, 0, 4 * e, 0.9]], {
      page: [b3.y + b3.h, b3.y + b3.h + H * 1.5],
      more: { ends() {} },
    });
    k.drip = { x: from, y: up - 6 * e, t: 0, low: -1e9 };
  }
  /* ---- what fell off: a heap of sand, and the last words on it ---- */
  {
    const { bed: b, view: v } = frames.at(-1),
      up = (wide ? 80 : 62) * e,
      at = { x: -20, y: b.y - up, w: W + 40, h: max(b.h + up, v.y + v.h - b.y + up) + 60 };
    k.floor = Object.assign(yield* beds.bed({ ...at, regions: [], px: e, old: old?.floor }), {
      heap: wide ? [at.h * 0.7, 0.16, 0.3] : [50 * e, 0.8, 0.34],
      calm: calm([{ x: b.x + 8 * e, y: b.y, w: wide ? b.w : b.w - 16 * e, h: b.h - 20 * e }]),
      deepest: [1, 0],
      clock: [-1, 1, 0, 0.42],
      i: 9,
    });
    // where one can stand on it
    k.ground = (x) => {
      const f = Math.exp(-(((x - at.x) / at.w - k.floor.heap[1]) ** 2) / k.floor.heap[2] ** 2);
      return -at.y - k.floor.heap[0] * (1 - f) - 7 * e;
    };
  }
  return k;
}
