/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One pulse of air sets the wheels in motion. The watchman is
// driven by a damped rotary spring, the plotter by a constant feed.
import { cos, PI, min } from './paintbox.js';
import { valve, route, pressurise } from './exchange.js';
import { pages } from './inkpaths.js';

const sounds = ['hiss', 'duet', 'stamp', 'nib', 'wings'];
export function state() {
  return {
    t: 0.74,
    house: valve(),
    voice: { side: 1, spool: 0, vent: 0 },
    post: { air: 0, door: 0, bot: 0, dog: 0, wise: 1, long: false },
    pen: { air: 0, index: 0, ink: 1 },
    vane: { goal: 0, turn: 0, dturn: 0, air: 0, planes: -1, start: 1, wind: 0 },
  };
}
export function deliver(d, s, dir) {
  const a = d.post;
  a.wise = dir > 0 ? 1 : -1;
  a.long = false;
  a.air = s.calm ? 0.28 : 1;
  a.door = s.calm ? 0 : 1;
  a.bot = dir > 0 ? 1 : 0.39;
  a.dog = dir > 0 ? 0.32 : 1;
}
function launch(a, instant) {
  a.start = cos(a.goal) < 0 ? -1 : 1;
  const front = a.start > 0;
  a.goal = front ? PI : 0;
  if (instant) {
    a.turn = a.goal;
    a.dturn = 0;
    a.wind += 150;
  }
  a.air = instant ? 0.53 : 1;
  a.planes = instant ? 0.531 : 0;
}
export function tap(d, s, x, i) {
  const right = x > s.frame(i).x;
  if (i === 0) route(d.house, s.calm);
  if (i === 1) {
    const a = d.voice;
    a.side = right ? 1 : -1;
    a.vent = 1;
    a.spool += s.calm ? 143 : 17;
  }
  if (i === 2) {
    const a = d.post;
    a.long = !a.long;
    a.bot = right ? 0.26 : 1;
    a.dog = right ? 1 : 0.36;
    a.air = s.calm ? 0.52 : 1;
  }
  if (i === 3) {
    const a = d.pen;
    a.index = (a.index + 1) % pages;
    a.air = s.calm ? 0.24 : 1;
    a.ink = s.calm ? 1 : 0;
  }
  if (i === 4) launch(d.vane, s.calm);
  if (s.calm) d.t += 0.39;
  document.dispatchEvent(new CustomEvent('noise', { detail: sounds[i] }));
}
function fly(v, dt) {
  v.wind += dt * v.air * 941;
  v.air *= Math.exp(-1.55 * dt);
  v.dturn += dt * (48 * (v.goal - v.turn) - 9 * v.dturn);
  v.turn += dt * v.dturn;
  if (v.planes >= 0) {
    v.planes += dt * 0.47;
    if (v.planes > 1) v.planes = -1;
  }
}
export function tick(d, s, dt) {
  if (s.calm) return;
  d.t += dt;
  if (s.u < 1) pressurise(d.house, dt);
  d.voice.spool += dt * d.voice.vent * 380;
  d.voice.vent *= Math.exp(-2.26 * dt);
  const a = d.post;
  a.air *= Math.exp(-2.7 * dt);
  a.door *= Math.exp(-9.3 * dt);
  a.bot *= Math.exp(-2.9 * dt);
  a.dog *= Math.exp(-2.41 * dt);
  d.pen.ink = min(1, d.pen.ink + dt * 0.371);
  d.pen.air *= Math.exp(-2.43 * dt);
  fly(d.vane, dt);
}
