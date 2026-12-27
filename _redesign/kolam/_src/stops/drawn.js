/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stop where you draw one yourself: washing it off, having one drawn, the bowls of powder and the buttons.
import { pick, $, $$, POWDER } from '../page.js';
import { field, toXY, count } from './field.js';
import { flour, phone, solids } from '../stage.js';
import { dots, figure, radial, letters } from '../line/pour.js';
import { splash } from '../floor/falling.js';
import { rng, bowl, painted, T, paint, heap } from '../floor/things.js';
import { lots, strew, flower } from '../floor/flowers.js';
import { part } from '../line/place.js';
import { live } from '../live.js';
import { lamp } from '../floor/lamps.js';
import { press } from '../buttons.js';
import * as K from '../line/knot.js';

export function wash(quick) {
  const p = field.p;
  field.g.bonds.length = 0;
  field.now = new Map();
  p.jobs = p.jobs.filter((j) => j.keep);
  /* only as far as its own outline: the line goes on close by */ for (
    let i = 0, n = 44, d = (field.half * 2.04) / n;
    i < n;
    i++
  ) {
    const z = -field.half * 1.02 + i * d,
      h = Math.min(
        field.half * 1.02,
        (field.n - 1 - field.cut + 0.72) * field.u - Math.min(Math.abs(z), Math.abs(z + d)),
      );
    flour.wipe(field.x - h, field.z + z, field.x + h, field.z + z + d);
  }
  p.start(
    dots(
      field.g.dots.map((d, i) => toXY(i)),
      field.u * 0.11,
      { time: quick ? 0.01 : 0.5 },
    ),
  );
  if (!quick) splash(field.x, field.zz, field.half * 0.8);
  count();
}
function mine(seed, slow = 3.2) {
  wash(true);
  const g = field.g;
  g.bonds.push(
    ...K.pattern(field.n, seed, {
      ways: 4,
      cut: field.cut,
      loose: [0.02, 0.1, 0.2, 0.05][seed % 4],
      tries: 12,
    }).bonds,
  );
  K.single(g);
  field.now = K.pieces(g);
  const r = rng(seed),
    c = pick(
      [
        ['yellow', 'orange', 'red'],
        ['sky', 'blue', 'violet'],
        ['yellow', 'green', 'blue'],
        ['pink', 'violet', 'blue'],
        ['orange', 'pink', 'violet'],
      ],
      r,
    );
  figure(field.p, g, field.x, field.z, field.u, {
    fill: radial(...c),
    time: slow,
    w: 0.15,
    seed,
    spots: false,
  });
  count();
}
const bowls = lots(bowl(), painted({ side: T.DoubleSide }), 10);
const heaps = lots(paint(heap(), '#ffffff', 0.95), painted({}), 10, { colours: true });
export function drawing(p) {
  const q = part('draw'),
    small = phone(),
    U = live.U;
  field.p = p;
  field.n = live.plan.M;
  field.cut = small ? 2 : 3;
  field.x = p.x;
  field.z = field.zz = p.y + live.plan.o.drawn.z * U;
  field.u = U;
  field.half = (field.n / 2) * U;
  field.g = q.g;
  field.now = K.pieces(q.g);
  field.cur = -1;
  field.auto = true;
  count();
  letters(p, $('h2', p.el));
  $$('.bowls button', p.el).forEach((e, i) => {
    const b = p.box(e),
      r = Math.min(small ? 0.034 : 0.044, b.h * 0.45),
      x = small ? b.x : b.x - b.w / 2 + r * 1.15,
      z = small ? b.z - b.h / 2 + r * 1.3 : b.z;
    bowls.put(x, 0, z, 0, 0, 0, r);
    const k = heaps.put(x, 0, z, 0, i * 2, 0, r);
    heaps.tint(k, new T.Color(POWDER[e.dataset.powder]));
    solids.push([x, r * 0.35, z, r * 0.95]);
  });
  const s = field.half;
  if (!small) {
    lamp(p.x - s * 0.92, p.y - s * 0.9, { turn: 0.7, r: 0.046 });
    lamp(p.x + s * 0.8, p.y - s * 0.98, { turn: -0.9, r: 0.044 });
    lamp(p.x - s * 0.95, p.y + s * 0.88, { turn: 2.3, r: 0.046 });
    strew(p.x - s * 0.92, p.y - s * 0.8, 14, 0.05);
  } else if (live.plan.o.drawn.free < 1.4) {
    const x = p.w / 2 - U * 0.75;
    lamp(p.x - x, field.z + s * 0.86, { turn: 0.8, r: 0.03 });
    lamp(p.x + x, field.z + s * 0.86, { turn: -0.8, r: 0.03 });
  } else {
    const z = p.y + Math.min(p.h / 2 - U * 1.05, (live.plan.o.drawn.bowls.z + 2.5) * U);
    lamp(p.x - s * 0.62, z, { turn: 0.6, r: 0.032 });
    lamp(p.x + s * 0.38, z + U * 0.15, { turn: -0.4, r: 0.032 });
    flower(p.x - s * 0.3, z + U * 0.1, 0.018);
    strew(p.x - s * 0.2, z, 14, 0.035, 0.02);
  }
}
for (const b of $$('[data-ways]'))
  b.addEventListener('click', () => {
    field.ways = +b.dataset.ways;
    for (const o of $$('[data-ways]')) o.setAttribute('aria-pressed', o === b);
  });
for (const b of $$('[data-powder]'))
  b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    field.powder = on ? b.dataset.powder : null;
    for (const o of $$('[data-powder]')) o.setAttribute('aria-pressed', on && o === b);
  });
press('[data-do=mine]', () => {
  field.auto = true;
  mine(Math.floor(Math.random() * 9999));
});
press('[data-do=clear]', () => {
  field.auto = false;
  wash();
});
