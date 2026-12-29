/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The day job, inside a glass for looking closely. The ring and the handle are only another colour of the same pattern.
import { letters } from '../line/pour.js';
import { $, POWDER } from '../page.js';
import { live } from '../live.js';
import { phone } from '../stage.js';
import { lamp } from '../floor/lamps.js';
import { TAU } from '../floor/things.js';

export function work(p) {
  // Keep the curved flour rim on the phone, with live lettering
  // inside it. The grain is too coarse for a sentence this small.
  if (!phone() && !live.plan.o.flat) letters(p, $('h2', p.el));
  const U = live.U,
    X = live.plan.X * U,
    Z = live.plan.Z * U;
  if (!phone()) {
    lamp(p.x - X - 0.015, p.y - Z * 0.62, { turn: 0.9, r: 0.046 });
    lamp(p.x + X + 0.01, p.y - Z * 0.8, { turn: -0.8, r: 0.046 });
    lamp(p.x + X * 0.98, p.y + Z * 0.86, { turn: -2.4, r: 0.046 });
    lamp(p.x - X * 0.98, p.y + Z * 0.98, { turn: 2.4, r: 0.044 });
  } else {
    lamp(p.x - X * 0.8, p.y - Z * 1.07, { turn: 0.6, r: 0.032, power: 0.8 });
    lamp(p.x + X * 0.8, p.y + Z * 1.07, { turn: 2.6, r: 0.032, power: 0.8 });
  }
}
export const glass = (x, r, path) => {
  const U = live.U,
    small = phone(),
    a = live.plan.o.work.rx - 0.1,
    b = live.plan.o.work.rz - 0.1,
    g = x.createRadialGradient(r.x, r.z, 3 * U, r.x, r.z, r.w * 0.55);
  ['#1746d6', '#3a2fd6', '#7a2bd0'].forEach((c, i) => g.addColorStop(i / 2, c));
  x.fillStyle = g;
  x.fill(path, 'evenodd');
  const paintIn = (c, area) => {
    x.save();
    x.clip(area, 'evenodd');
    x.fillStyle = c;
    x.fill(path, 'evenodd');
    x.restore();
  };
  const h = new Path2D(),
    an = small ? 1.12 : 0.56,
    dx = Math.cos(an),
    dz = Math.sin(an),
    l0 = 4.6 * U,
    l1 = 12 * U,
    t = 0.98 * U;
  h.moveTo(r.x + dx * l0 - dz * t, r.z + dz * l0 + dx * t);
  h.lineTo(r.x + dx * l1 - dz * t, r.z + dz * l1 + dx * t);
  h.lineTo(r.x + dx * l1 + dz * t, r.z + dz * l1 - dx * t);
  h.lineTo(r.x + dx * l0 + dz * t, r.z + dz * l0 - dx * t);
  h.closePath();
  paintIn(POWDER.red, h);
  const o = new Path2D();
  o.ellipse(r.x, r.z, (a + 1.55) * U, (b + 1.55) * U, 0, 0, TAU);
  const G = x.createLinearGradient(r.x1, r.z1, r.x2, r.z2);
  G.addColorStop(0.2, POWDER.yellow);
  G.addColorStop(0.8, POWDER.orange);
  paintIn(G, o);
};
