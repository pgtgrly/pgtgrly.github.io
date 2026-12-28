/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a visitor can do: shut the gate, drop more marbles, and touch whatever is on the wall.
import { PAGE } from './view/camera.js';
import * as T from './kit/three.min.js';
import { mix } from './kit/shape.js';
import { V } from './kit/geo.js';
import { apps } from './apps.js';
const X = V(),
  D = V();
const wall = new T.Plane(new T.Vector3(0, 0, 1), 0);
export const floorAt = (ray) => ray.intersectPlane(wall, V());

const says = (button, words, pressed) => {
  if (!button) return;
  button.textContent = words;
  if (pressed !== undefined) button.setAttribute('aria-pressed', pressed);
};

export function drop(w, x, y, n = 7) {
  const some = (by) => (w.rand() - 0.5) * by;
  for (let i = 0; i < n; i++) w.loose.add(x + some(1.6), y + i * 0.75, some(1.2), some(3), -2, 0);
  w.noise('spill', { pan: x / 16 });
}

function toggleGate(w) {
  const g = w.jams.gate;
  g.on = !g.on;
  w.noise('gate', { pitch: g.on ? 0.8 : 1.1 });
  says(w.gateBtn, g.on ? 'Open the gate' : 'Shut the gate');
}

// a finger on the picture: the first of these that it lands on
export function tap(w, ray) {
  const p = floorAt(ray);
  if (!p) return;
  if (w.band) return drop(w, p.x, p.y + 2);
  const here = Math.abs(w.A.y - w.M.C[2][1]) < 20; // at the studio
  if (ray.distanceToPoint(X.copy(w.gate.position).add(D.set(-1.4, 0.6, 0.3))) < 1.9) return toggleGate(w);
  if (here && w.crew?.touch(ray)) return;
  if (here && w.bomb?.hit(ray)) return w.bomb.light();
  if (here && w.word?.hit(p)) return w.word.serve();
  if (here && w.board?.hit(p)) return apps.next();
  drop(w, p.x, p.y + 0.5, w.still ? 12 : 7);
}

export function platePosition(w, at, hung) {
  return w.scrollFor(at + (hung && w.over?.[at] ? PAGE : 0));
}
export function controls(w) {
  const q = (s) => document.querySelector(s);
  w.loose.hit = (x, y, v) => {
    if (Math.abs(y - w.A.y) < 14) w.noise('click', { gain: Math.min(1, v * 0.07), pan: x / 16, gap: 0.05 });
  };
  w.gateBtn = q('[data-do="gate"]');
  w.gateBtn?.addEventListener(
    'click',
    () => {
      toggleGate(w);
      if (w.still) w.run(20);
    },
    { signal: w.signal },
  );
  document.addEventListener(
    'focusin',
    (e) => {
      const s = e.target.closest?.('.sign');
      if (!s) return;
      const top = platePosition(w, +s.dataset.at, s.dataset.spot === 'hung');
      if (w.still) scrollTo({ top });
      else if (e.target.matches(':focus-visible')) {
        scrollTo({ top, behavior: 'smooth' });
      }
    },
    { signal: w.signal },
  );

  w.acts.push((dt) => stir(w, dt));
  if (!w.still) w.acts.push(spill(w));
}
// a tap stirs loose marbles
function stir(w, dt) {
  if (!w.pointing() || w.still) return;
  const p = w.floorAt(w.ray());
  if (!p) return;
  const l = w.loose;
  for (let i = 0; i < l.n; i++) {
    if (!l.on[i]) continue;
    const dx = l.p[i * 3] - p.x,
      dy = l.p[i * 3 + 1] - p.y,
      d = Math.hypot(dx, dy);
    if (d > 2.2 || d < 0.01) continue;
    l.v[i * 3] += (dx / d) * 40 * dt;
    l.v[i * 3 + 1] += (dy / d) * 40 * dt;
  }
}
// every now and then a few get away at the top, so the first screen is never quite tidy
function spill(w) {
  let next = 5;
  const { M } = w;
  return (dt) => {
    if ((next -= dt) > 0 || w.u > 0.4) return;
    next = 9 + w.rand() * 6;
    drop(w, mix(M.left + 3, M.left + M.W - 3, w.rand()), M.H + 4, 4);
  };
}
