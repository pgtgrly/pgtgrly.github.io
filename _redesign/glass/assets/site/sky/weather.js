/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Rain, storm and snow. Rain comes in wherever a pane is missing, and makes a puddle under the hole.
import { $$ } from '../page.js';
import { w } from '../world.js';

const KINDS = {
  clear: { rain: 0, snow: 0, cloud: 0 },
  rain: { rain: 0.75, snow: 0, cloud: 0.62 },
  storm: { rain: 1, snow: 0, cloud: 0.9 },
  snow: { rain: 0, snow: 1, cloud: 0.55 },
};
let flashes = [],
  next = 2;

export function weather(kind, now = false) {
  w.want = kind;
  if (kind === 'storm') next = 0.6;
  for (const b of $$('[data-sky]')) b.setAttribute('aria-pressed', b.dataset.sky === kind);
  if (now) Object.assign(w, KINDS[kind], { pack: kind === 'snow' ? 0.42 : 0, flash: 0 });
}
// `thunder` is told when lightning strikes; `holes` are the panes that are out
export function blow(dt, holes, thunder) {
  const to = KINDS[w.want];
  for (const [key, rate] of [
    ['rain', 0.8],
    ['snow', 0.8],
    ['cloud', 0.7],
  ]) {
    w[key] += (to[key] - w[key]) * (1 - Math.exp(-dt * rate));
    if (w[key] < 0.004) w[key] = 0;
  }
  if (w.want === 'snow') w.pack = Math.min(0.5, w.pack + dt * 0.014);
  else w.pack = Math.max(0, w.pack - dt * (w.rain > 0.1 ? 0.09 : 0.03));
  lightning(dt, thunder);
  leak(
    dt,
    holes.find((p) => p.k > 0.5),
  );
}
function lightning(dt, thunder) {
  if (w.want === 'storm' && (next -= dt) < 0) {
    next = 4 + Math.random() * 6;
    flashes = [0, 0.16].map((t) => w.t + t); // two at a time, never a flicker
    thunder();
  }
  let f = w.flash * Math.exp(-dt * 5);
  flashes = flashes.filter((t) => {
    if (t > w.t) return true;
    f = Math.max(f, 0.8);
    return false;
  });
  w.flash = f < 0.01 ? 0 : f;
}
function leak(dt, hole) {
  const puddle = w.hall.mat.uniforms.uWet.value,
    { x: r, y: g, z: b } = w.light.u.uHor.value;
  if (!hole || w.rain < 0.2) {
    puddle.w = Math.max(0, puddle.w - dt * 0.012);
    return;
  }
  if (puddle.w < 0.02) puddle.set(hole.x, w.pl.tall ? 2.0 : 2.55, 0, 0);
  puddle.w = Math.min(0.85, puddle.w + dt * 0.06);
  const some = () => Math.random() - 0.5;
  for (let i = 0; i < 2; i++)
    w.drops.add(
      hole.x + some() * 0.2,
      hole.y + w.pl.sill,
      0.1,
      some() * 0.3,
      -0.4,
      1.5 + Math.random() * 0.7,
      1.1,
      0.006,
      0.8 * r,
      0.9 * g,
      b,
    );
}
