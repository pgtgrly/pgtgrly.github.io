/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a visitor can do: ride a marble, shut the gate, drop more marbles, and touch whatever is on the wall.
import * as T from './kit/three.min.js';
import { mix } from './kit/shape.js';
import { V } from './kit/geo.js';
import { apps } from './apps.js';
import { GAP } from './run/track.js';
import { legs } from './view/camera.js';

const X = V(),
  D = V();
const wall = new T.Plane(new T.Vector3(0, 0, 1), 0);
export const floorAt = (ray) => ray.intersectPlane(wall, V());

const says = (button, words, pressed) => {
  if (!button) return;
  button.textContent = words;
  if (pressed !== undefined) button.setAttribute('aria-pressed', pressed);
};

// the marble on the rails that a finger means, or -1
function near(w, ray, far = 0.85) {
  let best = -1;
  for (let k = 0; k < w.count; k++) {
    if (w.gone[k]) continue;
    const d = ray.distanceToPoint(X.fromArray(w.pos, k * 3));
    if (d < far) [far, best] = [d, k];
  }
  return best;
}
export function drop(w, x, y, n = 7) {
  const some = (by) => (w.rand() - 0.5) * by;
  for (let i = 0; i < n; i++) w.loose.add(x + some(1.6), y + i * 0.75, some(1.2), some(3), -2, 0);
  w.noise('spill', { pan: x / 16 });
}

/* ---- riding ---- */
function off(w) {
  if (!w.riding) return;
  w.riding = false;
  says(w.rideBtn, 'Ride a marble', false);
}
function on(w, k) {
  w.riding = true;
  w.ridden = k;
  w.rideT = (w.clock + k * GAP - w.lag[k]) % w.M.track.T;
  w.rideK = w.close || 0;
  w.noise('board');
  says(w.rideBtn, 'Get off', true);
}
// the marble nearest to where the visitor is on the page
function nearest(w) {
  const T0 = w.M.track.T;
  let best = 0,
    far = 1e9;
  for (let k = 0; k < w.count; k++) {
    const d = Math.abs(((w.clock + k * GAP - w.lag[k]) % T0) - (w.at + 0.5));
    if (!w.gone[k] && d < far) [far, best] = [d, k];
  }
  return best;
}
// riding turns the page: the scroll follows the marble, and goes back to the start with it
function follow(w) {
  let was = 0;
  return () => {
    if (!w.riding) return;
    const L = (w.legs ||= legs(w.M)),
      t = w.rideT;
    let u = 5;
    if (t < L[0]) u = 0;
    else for (let i = 0; i < 5; i++) if (t >= L[i] && t < L[i + 1]) u = i + (t - L[i]) / (L[i + 1] - L[i]);
    if (Math.abs(u - was) > 0.002) {
      was = u;
      scrollTo({ top: w.scrollFor(u), behavior: 'instant' });
    }
    if (w.gone[w.ridden]) off(w);
  };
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
  if (here && w.crew.touch(ray)) return;
  if (here && w.bomb.hit(ray)) return w.bomb.parked ? apps.go(0) : w.bomb.light();
  if (here && w.word.hit(p)) return w.word.serve();
  const k = near(w, ray);
  if (k >= 0 && !w.still) return on(w, k);
  if (here && w.board.hit(p)) return apps.next();
  drop(w, p.x, p.y + 0.5, w.still ? 12 : 7);
}

export function controls(w) {
  const q = (s) => document.querySelector(s);
  w.loose.hit = (x, y, v) => {
    if (Math.abs(y - w.A.y) < 14) w.noise('click', { gain: Math.min(1, v * 0.07), pan: x / 16, gap: 0.05 });
  };
  w.rideBtn = q('[data-do="ride"]');
  w.gateBtn = q('[data-do="gate"]');
  w.gateBtn?.addEventListener('click', () => {
    toggleGate(w);
    if (w.still) w.run(20);
  });
  w.rideBtn?.addEventListener('click', () => (w.riding ? off(w) : on(w, nearest(w))));
  for (const e of ['wheel', 'touchmove']) addEventListener(e, () => off(w), { passive: true });
  addEventListener('keydown', (e) => {
    if (/Escape|Arrow|Page|Home|End| /.test(e.key) && e.target.tagName !== 'BUTTON') off(w);
  });
  document.addEventListener('focusin', (e) => {
    const s = e.target.closest?.('.sign');
    if (!s) return;
    const at = +s.dataset.at,
      low = s.dataset.spot === 'hung' && w.over?.[at] ? 0.14 : 0, // the lower plate can start below the window
      top = w.scrollFor(at + low);
    if (w.still) scrollTo({ top });
    else if (e.target.matches(':focus-visible')) {
      off(w);
      scrollTo({ top, behavior: 'smooth' });
    }
  });
  w.pre.push(follow(w));
  w.acts.push((dt) => stir(w, dt));
  if (!w.still) w.acts.push(spill(w));
}
// the pointer stirs loose marbles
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
