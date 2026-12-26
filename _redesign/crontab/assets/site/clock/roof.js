/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The roof: a bell, Botch who strikes it, Fetch who pulls its rope, and the mouse that comes up the clock.
import * as T from '../kit/three.min.js';
import { mix, smooth } from '../kit/shape.js';
import { V, at, ball, can, join, ring, mesh, pipe } from '../kit/geo.js';
import { bellShape } from '../parts/shapes.js';
import { Botch } from '../crew/botch.js';
import { Fetch } from '../crew/fetch.js';
import { TIN, tin, metal } from '../crew/tin.js';
import { add, gold, rose, W0 } from './stuffs.js';
import { pt } from '../jobs/props.js';
import { L } from './places.js';
import { band, pinned, still, tall, r, w } from './page.js';
import { scene } from './workshop.js';
import { play, playAt } from './sound.js';

const S = tall ? 0.96 : 1.2; // how big the two of them are
const s = tall ? 0.86 : 1;
export const y = L.top + 0.23;
const HOME = [-1.35 * S, 1.42 * S];
const NEAR = -0.62 * S; // as far as the mouse dares

// the bell hangs from the top of its hoop
const TOP = 1.82 * s - 0.15;
const DOWN = TOP - 0.3 * s; // from there to its rim
const bell = new T.Group();
bell.position.set(0, y + TOP, 0);
const cup = mesh(bellShape(0.52 * s), rose);
cup.position.y = -DOWN;
bell.add(cup, mesh(at(can(0.03, 0.03, DOWN - 0.4 * s, 10), 0, -(DOWN - 0.4 * s) / 2, 0), gold));
const lever = mesh(
  at(can(0.028, 0.028, 0.62 * s, 10), 0.25 * s, 0.7 * s - DOWN, 0, 0, 0, Math.PI / 2 + 0.2),
  gold,
);
bell.add(lever);
add(
  join([
    at(can(0.035, 0.035, 1.3, 12), -0.72 * s, 0.5, 0),
    at(can(0.035, 0.035, 1.3, 12), 0.72 * s, 0.5, 0),
    at(ring(0.72 * s, 0.035, 40, 10), 0, 1.1, 0),
    at(ball(0.1, 16, 12), 0, 1.92, 0),
  ]).scale(1, s, 1),
  gold,
  0,
  y - 0.15,
  -0.1,
);

const botch = new Botch(S);
botch.g.position.set(HOME[0], y, 0.12);
botch.g.rotation.y = 0.75;
botch.R.add(
  mesh(
    join([
      tin(at(can(0.02, 0.024, 0.5, 10), 0, -0.47, 0.14, Math.PI / 2), 'cream', 0.5),
      metal(at(can(0.085, 0.085, 0.22, 18), 0, -0.47, 0.38, 0, 0, 0), 'brass'),
    ]),
    TIN,
  ),
);
const fetch = new Fetch(S * 1.12);
fetch.g.position.set(HOME[1], y, 0.2);
fetch.g.rotation.y = Math.PI - 0.35;
const rope = mesh(
  pipe([V(0, 0, 0), V(0, 0.5, 0), V(0, 1, 0)], (t) => 0.017 + 0.003 * Math.sin(t * 90), 7, 40),
  new T.MeshStandardMaterial({ color: '#b3261e', roughness: 0.85 }),
);
const mouse = new T.Group();
mouse.add(
  mesh(
    join([
      pt(at(ball(0.12, 20, 14), 0, 0.1, 0, 0, 0, 0, [1.5, 0.9, 0.85]), '#8c8f98', 0.5),
      pt(at(ball(0.08, 16, 12), 0.17, 0.12, 0, 0, 0, 0, [1.25, 0.9, 0.85]), '#8c8f98', 0.5),
      ...[1, -1].flatMap((k) => [
        pt(at(ball(0.045, 12, 10), 0.13, 0.2, k * 0.055, 0, 0, 0, [0.4, 1, 1]), '#d99b9b', 0.6),
        pt(at(ball(0.013, 8, 6), 0.24, 0.15, k * 0.045), '#111', 0.2),
      ]),
      pt(at(ball(0.016, 8, 6), 0.272, 0.115, 0), '#d99b9b', 0.4),
      pt(
        pipe(
          [V(-0.16, 0.08, 0), V(-0.3, 0.06, 0.03), V(-0.42, 0.12, 0), V(-0.54, 0.1, 0.03)],
          (t) => 0.014 * (1 - t * 0.7),
          6,
          16,
        ),
        '#d99b9b',
        0.5,
      ),
    ]),
    W0,
  ),
);
mouse.scale.setScalar(tall ? 0.95 : 1.25);
mouse.visible = false;
const all = [bell, botch.g, fetch.g, rope, mouse];
if (!band) scene.add(...all);
export const crew = { botch, fetch };

/* the hour: as many strokes as it has come to, his hammer and then the rope by turns */
const state = { hit: 9, n: 0, was: 0, ring: 0, chase: -1 };
export const strike = (n = 1) => {
  state.n = Math.min(12, n);
  state.hit = 0;
};
const letMouse = () => {
  if (state.chase < 0) state.chase = 0;
};
const PER = 0.95; // from one stroke to the next, in seconds

// the mouse runs up to the bell, Fetch has it back over the edge, and trots home
function hunt(dt) {
  const t = (state.chase += dt);
  const out = -L.half - 0.4;
  const back = smooth(2.5, 3.9, t);
  mouse.visible = t < 4;
  mouse.position.set(
    t < 2.5 ? mix(out, NEAR, smooth(0, 2, t)) : mix(NEAR, out - 0.6, back),
    y + Math.abs(Math.sin(t * 22)) * 0.03,
    0.62,
  );
  mouse.rotation.y = t > 2.4 ? Math.PI : 0;
  if (t > 2.1 && t - dt <= 2.1) {
    fetch.bark();
    playAt('bark', HOME[1]);
  }
  if (t > 4.3 && t - dt <= 4.3) {
    fetch.bark();
    playAt('bark', -6, { gain: 0.8 });
  }
  const run = smooth(2.5, 4.1, t) - smooth(5, 7.4, t);
  fetch.g.position.x = mix(HOME[1], -L.half + 0.9, run);
  fetch.g.position.z = mix(0.2, 0.78, Math.min(1, run * 6));
  fetch.g.rotation.y =
    t < 4.8
      ? Math.PI - 0.35 * (1 - Math.min(1, run * 6))
      : t < 7.4
        ? mix(Math.PI, 0, smooth(4.7, 5.1, t))
        : Math.PI - 0.35;
  if (t > 7.6) state.chase = -1;
  return t < 2.5 ? 0 : t < 4.2 ? 1.6 : t > 5 && t < 7.4 ? 0.9 : 0;
}

const teeth = V();
const end = V();
export function roof(dt, seen) {
  for (const o of all) if (o !== mouse) o.visible = seen;
  if (!seen) return void (mouse.visible = false);
  state.hit += dt;
  const k = state.hit / PER;
  const on = k < state.n;
  const his = on && Math.floor(k) % 2 === 0;
  const f = k % 1;
  const swing = on ? (f < 0.5 ? smooth(0, 0.42, f) : 1 - smooth(0.5, 0.6, f)) : 0;
  if (on && state.was < 0.6 && f >= 0.6) {
    state.ring = 1;
    play('bell');
  }
  state.was = on ? f : 0;
  state.ring *= Math.exp(-dt * 1.6);
  if (!still && !pinned && state.hit > 9 && r() < dt * 0.03) letMouse();
  const walk = state.chase >= 0 ? hunt(dt) : 0;
  const t = w.t;
  botch.R.rotation.x = -0.9 - (his ? swing * 1.25 : 0);
  botch.L.rotation.x = -0.25 + Math.sin(t * 1.1) * 0.12;
  botch.update(t, dt, { look: state.chase > 0 && state.chase < 4.5 ? -0.9 : Math.sin(t * 0.5) * 0.25 });
  const tug = on && !his ? swing : 0;
  fetch.update(t, dt, {
    walk,
    nod: walk ? 0 : 0.12 - tug * 0.5,
    tilt: Math.sin(t * 0.6) * 0.08,
    wag: walk ? 0.3 : 1,
  });
  if (!walk && state.chase < 0) fetch.g.position.x = HOME[1] + tug * 0.12;
  bell.rotation.z = Math.sin(t * 11) * 0.05 * state.ring - tug * 0.1;
  // the rope goes from the lever on the bell to his teeth, while he has it
  const holds = state.chase < 0 || state.chase < 2.1;
  bell.updateMatrixWorld();
  bell.localToWorld(end.set(0.55 * s, 0.76 * s - DOWN, 0));
  if (holds) fetch.teeth(teeth);
  else teeth.lerp(end.clone().setY(y + 0.12), Math.min(1, dt * 9));
  rope.position.copy(end);
  rope.scale.set(1, end.distanceTo(teeth), 1);
  rope.quaternion.setFromUnitVectors(UP, teeth.clone().sub(end).normalize());
}
const UP = V(0, 1, 0);
// a finger on one of them
export function poke(p) {
  if (Math.abs(p.y - y - 0.6 * S) > 0.8 * S) return false;
  if (Math.abs(p.x - botch.g.position.x) < 0.5 * S) {
    botch.pop(0.8);
    playAt('hello', p.x);
  } else if (Math.abs(p.x - fetch.g.position.x) < 0.6 * S) {
    fetch.bark();
    playAt('bark', p.x);
    letMouse();
  } else if (Math.abs(p.x) < 0.7 * S) strike(1);
  else return false;
  return true;
}
