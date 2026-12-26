/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lamp of the person on the boulder: what it points at, and how brightly. It follows the pointer, and otherwise the figure of the stop.
import { mix, smooth } from './kit/shape.js';
import { turned, flip, unitv, local, toDir, turnBy } from './turns.js';
import { gl, quad, make, use } from './gl.js';
import { QUAD, BEAM } from './light.js';
import { pinned, still, fovAt, onSheet } from './stage.js';
import { front } from './views.js';
import { live } from './moment.js';

const FOLLOWS = 6; // seconds it stays where the pointer was

let ray;
export let beam = null; // { on, from, to }: strength and two directions
export const begin = () => (ray = make(QUAD, BEAM, ['p']));

// hill: the place, once it is there
export function step(m, dt, hill) {
  const leaving = m.a.beam ? 1 - smooth(0.45, 0.75, m.f) : 0,
    coming = m.b.beam && m.b !== m.a ? smooth(0.72, 0.95, m.f) : 0,
    on = Math.max(leaving, coming);
  if (!hill || on < 0.01 || m.land[0] !== 'hill') {
    beam = null;
    return;
  }
  const { t, pt } = live,
    { fig } = m.a.beam ? m.a : m.b;
  let to = fig ? turned(m.hand, turned(local(m.lst, m.lat), turned(m.P, fig.mid))) : [0, 0.6, 0.8];
  if (pt.on > 0 && t - pt.at < FOLLOWS && !still) {
    to = turned(flip(m.cam), toDir(...onSheet(pt.x, pt.y, fovAt(m.fov))));
    to = unitv([to[0], to[1], Math.max(to[2], 0.22)]);
  } else if (!still)
    to = unitv([
      to[0] + Math.sin(t * 0.31) * 0.1,
      to[1] + Math.cos(t * 0.23) * 0.1,
      to[2] + Math.sin(t * 0.19) * 0.05,
    ]);
  const q = beam && !pinned && !still ? 1 - Math.exp(-dt * 3.2) : 1,
    was = beam?.to || to;
  beam = {
    on,
    from: unitv(turned(turnBy(front('hill')), hill.seek)),
    to: unitv(was.map((x, i) => mix(x, to[i], q))),
  };
}
export function draw(m, all, night) {
  if (!beam) return;
  gl.bindVertexArray(quad);
  use(ray, { ...all, uFrom: turned(m.cam, beam.from), uTo: turned(m.cam, beam.to), uOn: beam.on * night });
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
