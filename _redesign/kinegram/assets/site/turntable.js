/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The big table and what lies on it: a wedge of colour for every disc, a deep edge that the words are painted on, and the discs themselves.
import * as T from './kit/three.min.js';
import { at, ball, can, drawn, join, paint } from './kit/geo.js';
import { TAU } from './kit/shape.js';
import { spare, phone } from './page.js';
import { head, loaded } from './faces.js';
import { PLASTER, lathe, wedges } from './parts.js';

export const RC = 10.2, // how far the middle of a disc is from the middle of the table
  RT = 15.2, // the table's edge
  HIGH = 0.5, // how thick a disc is
  RD = 4.4; // and how far it reaches
const DEEP = -70; // the edge goes down out of sight
await loaded;

/* the painted rim: one line, said once for every place on the disc, so it stands still when the figures do. Under it, the dots a record player has. */
export function rimTexture(d, text = d.text, old = null) {
  const W = d.k > 20 ? (spare ? 384 : 512) : spare ? 640 : phone ? 896 : d.k < 8 ? 2048 : 1024,
    H = Math.round((W * (HIGH * 0.94)) / ((TAU * RD) / d.k)),
    w = W,
    h = Math.min(512, Math.max(96, H));
  const paint = (x, w, h) => {
    x.fillStyle = d.rim[0];
    x.fillRect(0, 0, w, h);
    x.fillStyle = d.rim[1];
    const n = d.k > 20 ? 2 : d.k < 8 ? 24 : 8,
      arc = w / n;
    for (let i = 0; i < n; i++) x.fillRect((i + 0.25) * arc, h * 0.83, arc * 0.5, h * 0.11);
    let s = h * 0.62;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    const set = () => (x.font = `700 ${s}px ${head}`);
    set();
    const m = x.measureText(text).width;
    if (m > w * 0.86) {
      s *= (w * 0.86) / m;
      set();
    }
    x.fillText(text, w / 2, h * 0.43);
  };
  if (old) {
    old.repaint(paint);
    return old;
  }
  const t = drawn(w, h, paint);
  t.wrapS = T.RepeatWrapping;
  t.repeat.set(d.k, 1);
  t.offset.x = 0.5;
  return t;
}

/* a disc: its painted top with whatever steps it has, and the rim apart, because the rim has writing on it */
export function platter(d) {
  const R = RD,
    r = 0.05,
    top = join([
      wedges(0, R - r, HIGH, d.top, d.n, d.rough ?? 0.5),
      lathe(
        [
          [R, HIGH - 0.02],
          [R - 0.01, HIGH - 0.02],
          [R - r * 0.3, HIGH - r * 0.3],
          [R - r, HIGH],
        ],
        d.top[0],
      ),
      ...d.base(),
    ]),
    rim = new T.CylinderGeometry(R, R, HIGH - 0.02, 180, 1, true);
  rim.translate(0, (HIGH - 0.02) / 2, 0);
  return { top, rim };
}

// the table: a wedge of colour with a deep edge the words are painted on
export function table(discs) {
  const tops = discs.map((d) => d.table),
    n = discs.length,
    sides = discs.map((d) => d.edge),
    e = 0.09,
    L = [wedges(0.8, RT - e, 0, tops, n, 0.5, 60)];
  const lip = wedges(RT - e, RT - e * 0.3, 0, tops, n, 0.5, 60, -e * 0.3),
    lip2 = wedges(RT - e * 0.3, RT, -e * 0.3, sides, n, 0.5, 60, -e),
    side = wedges(RT, RT, -e, sides, n, 0.62, 60, DEEP);
  L.push(lip, lip2, side);
  return join(L);
}

/* the striped post in the middle, with a lamp on it */
export function post() {
  const L = [
    paint(at(can(0.75, 0.85, 0.3, 40), 0, 0.1, 0), PLASTER, 0.5),
    paint(at(ball(0.52, 32, 24), 0, 5.9, 0), '#fff6df', 0.4, 0, 2.2),
  ];
  for (let i = 0; i < 9; i++)
    L.push(paint(at(can(0.16, 0.16, 0.62, 24), 0, 0.3 + i * 0.6, 0), i % 2 ? PLASTER : '#e8391f', 0.4));
  return join(L);
}
