/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Tap a brick to send a ripple through its neighbours, or turn the table.
import { TYPES } from './pieces.js';
import { arrived, canvas, now, settled, state } from './now.js';
import { N, P, Q, box, current, turnTo } from './set.js';
import { cam } from './room.js';
import { S1, aimCam, ray } from './view.js';
import { spun } from './flight.js';
import { brush } from './tiles.js';
import { patted } from './dog.js';
import { sound } from './sounds.js';
let goal = null;
let redraw = () => {};
export const whenMoved = (f) => (redraw = f);

/* what is under a point of the window: { id: a brick or -1, at: the place } */
export function pick(cx, cy, not = -1) {
  aimCam(S1);
  const d = ray(cx / now.W, cy / now.H),
    o = cam.position,
    q = [0, 0, 0, 1];
  let best = 1e9,
    id = -1;
  for (let i = 0; i < N; i++) {
    if (i === not) continue;
    const k = i * 4,
      x = P[k] - o.x,
      y = P[k + 1] - o.y,
      z = P[k + 2] - o.z,
      t = x * d.x + y * d.y + z * d.z,
      [w, dd, h] = TYPES[box.T[i]];
    if (t < 0 || x * x + y * y + z * z - t * t > (w * w + dd * dd + h * h) / 4) continue;
    turnTo(Q, i, q);
    const back = [-q[0], -q[1], -q[2], q[3]],
      a = spun(back, [-x, -y, -z]),
      b = spun(back, [d.x, d.y, d.z]);
    let near = -1e9,
      far = 1e9;
    [w / 2, h / 2, dd / 2].forEach((s, m) => {
      const p = (-s - a[m]) / b[m],
        r = (s - a[m]) / b[m];
      near = Math.max(near, Math.min(p, r));
      far = Math.min(far, Math.max(p, r));
    });
    if (near < far && near > 0 && near < best) {
      best = near;
      id = i;
    }
  }
  const g = -o.y / d.y;
  if (g > 0 && g < best) {
    best = g;
    id = -1;
  }
  return { id, at: o.clone().addScaledVector(d, best) };
}
export function turnRound() {
  const half = Math.round(now.turn / Math.PI);
  goal = (half + 1) * Math.PI;

  if (now.live) return;
  now.turn = goal % (2 * Math.PI);
  goal = null;
  now.moved = true;
  redraw();
}
export function plateTurns(dt) {
  const was = now.turn;
  if (!arrived(0.03) && now.turn) {
    // on to the next build: the front comes round again by the shortest way
    goal = Math.round(now.turn / (2 * Math.PI)) * 2 * Math.PI;
  }

  if (goal != null) {
    now.turn += (goal - now.turn) * (1 - Math.exp(-dt * 3.4));
    if (Math.abs(goal - now.turn) < 0.002) {
      now.turn = Math.abs(Math.cos(goal) - 1) < 1e-6 ? 0 : goal;
      goal = null;
    }
  }
  if (now.turn !== was) now.moved = true;
}
const happy = () => {
  state.jump = 1;
  state.glad = 2;
  sound.squeak();
};
const ripple = (at) => {
  const M = current().mos;
  if (!M) return;
  M.id.forEach(
    (b, j) => Math.hypot(P[b * 4] - at.x, P[b * 4 + 1] - at.y, P[b * 4 + 2] - at.z) < 5 && brush(j),
  );
};

export function hands() {
  canvas.addEventListener('click', (e) => {
    if (!now.live || !settled()) return;
    const { id, at } = pick(e.clientX, e.clientY);
    if (id < 0) return;
    if (box.mine[id]) patted();
    else if (current().G[id]) happy();
    else {
      ripple(at);
      state.jump = 0.55;
      sound.clicks(1);
    }
    now.moved = true;
  });
}
