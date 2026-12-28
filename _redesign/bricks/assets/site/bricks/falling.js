/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Letting go: each brick falls by itself, bounces, and lies where there's room. Then somebody puts them back.
import { clamp, mix, rng, smooth } from '../kit/shape.js';
import { TYPES, mulq, qy } from './pieces.js';
import { shown as catalogue } from './apps.js';
import { $, STUDIO, arrived, now, state, time } from './now.js';
import {
  N,
  P,
  Q,
  box,
  current,
  isStudio,
  kinds,
  rest,
  sets,
  slotIn,
  spin,
  studio,
  turnTo,
  vel,
} from './set.js';
import { groups, send, stand } from './flight.js';
import { onPlate, unswing } from './room.js';
import { sound } from './sounds.js';
import { sortAway } from './sorting.js';
import { leave } from './loose.js';
import { flee } from './dog.js';
import { CX } from './builds/studio.js';
import { BIG } from './crew.js';

const PITCH = 2,
  GW = 150,
  GD = 110,
  qa = [0, 0, 0, 1],
  luck = () => rng((Math.random() * 1e6) | 0);
const pile = new Float32Array(GW * GD);
const axis = [0, 0, 0, 1];
// kick says how each brick sets off. `only` is a list, when the rest stays standing
function drop(kick, only) {
  const S = current(),
    picked = only && new Set(only);
  pile.fill(0);
  now.fall = { t: 0, S, only };
  rest.fill(0);
  for (let i = 0; i < N; i++) {
    if (S.spare[i] || (picked && !picked.has(i))) rest[i] = 2;
    else if (state.head && S.whole[S.G[i]]) rest[i] = 3;
    else kick(i, P[i * 4], P[i * 4 + 1], P[i * 4 + 2]);
  }
  now.trip = null;
}
// the first second of tipping over: all of it leans about its front edge
function lean(dt) {
  const f = now.fall,
    a = 1.12 * (f.t / 1.05) ** 3,
    da = a - (f.a || 0),
    c = Math.cos(da),
    s = Math.sin(da),
    h = [Math.sin(da / 2), 0, 0, Math.cos(da / 2)];
  f.a = a;
  for (let i = 0; i < N; i++) {
    if (rest[i]) continue;
    const k = i * 4,
      y = P[k + 1],
      z = P[k + 2] - f.lean;
    P[k + 1] = Math.max(0.2, y * c - z * s);
    P[k + 2] = f.lean + y * s + z * c;
    Q.set(mulq(h, turnTo(Q, i, qa)), k);
    vel[i * 3] = (slotIn[i] - 0.5) * 16;
    vel[i * 3 + 1] = ((-(P[k + 2] - f.lean) * da) / dt) * 0.5;
    vel[i * 3 + 2] = ((y * da) / dt) * 0.42;
  }
}
// a brick that has stopped lies flat on whichever side is nearest. Gives back half its height as it lies
function flatten(i) {
  const [w, d, h] = TYPES[box.T[i]],
    [a, b, c, e] = turnTo(Q, i, qa),
    ups = [2 * (a * b + c * e), 1 - 2 * (a * a + c * c), 2 * (b * c - a * e)];
  let ax = 0;
  for (let n = 1; n < 3; n++) if (Math.abs(ups[n]) > Math.abs(ups[ax])) ax = n;
  const sg = Math.sign(ups[ax]) || 1,
    [X0, X1, X2] = [
      [1 - 2 * (b * b + c * c), 2 * (a * b + c * e), 2 * (a * c - b * e)],
      [2 * (a * b - c * e), 1 - 2 * (a * a + c * c), 2 * (b * c + a * e)],
      [2 * (a * c + b * e), 2 * (b * c - a * e), 1 - 2 * (a * a + b * b)],
    ][ax].map((v) => v * sg),
    l = Math.hypot(X2, X0),
    n = Math.acos(clamp(X1, -1, 1)) / 2;
  if (l > 1e-4) Q.set(mulq([(-X2 / l) * Math.sin(n), 0, (X0 / l) * Math.sin(n), Math.cos(n)], qa), i * 4);
  return [w, h, d][ax] / 2;
}
export function tumble(dt) {
  const f = now.fall;
  f.t += dt;
  f.along?.(f.t);
  if (f.lean && f.t < 1.05) return lean(dt);
  let hits = 0;
  for (let i = 0; i < N; i++) {
    if (rest[i]) continue;
    const j = i * 3,
      k = i * 4,
      [w, d, h] = TYPES[box.T[i]],
      r = h / 2;
    vel[j + 1] -= 62 * dt;
    const x = (P[k] += vel[j] * dt),
      y = (P[k + 1] += vel[j + 1] * dt),
      z = (P[k + 2] += vel[j + 2] * dt),
      sl = Math.hypot(spin[j], spin[j + 1], spin[j + 2]);
    if (sl > 0.01) {
      const s = Math.sin((sl * dt) / 2) / sl;
      axis[0] = spin[j] * s;
      axis[1] = spin[j + 1] * s;
      axis[2] = spin[j + 2] * s;
      axis[3] = Math.cos((sl * dt) / 2);
      Q.set(mulq(axis, turnTo(Q, i, qa), qa), k);
    }
    const edge = z > 118 || z < -100 || Math.abs(x) > 140,
      at =
        clamp(Math.floor((z + 100) / PITCH), 0, GD - 1) * GW +
        clamp(Math.floor((x + (GW * PITCH) / 2) / PITCH), 0, GW - 1),
      floor = edge ? -90 : (onPlate(x, z) ? 0.2 : -0.34) + pile[at];
    if (y - r >= floor) continue;
    if (edge) {
      rest[i] = 1;
      continue;
    }
    P[k + 1] = floor + r;
    if (vel[j + 1] < -9) {
      hits++;
      vel[j + 1] *= -0.28 - slotIn[i] * 0.16;
      vel[j] *= 0.62;
      vel[j + 2] *= 0.62;
      for (let n = 0; n < 3; n++) spin[j + n] *= 0.6;
    } else {
      rest[i] = 1;
      hits += 0.3;
      pile[at] += (h * w * d) / 6;
      P[k + 1] = floor + flatten(i);
    }
  }
  if (hits) sound.rattle(hits);
  if (f.t > (f.lean ? 3.5 : f.only ? 2.3 : 3.9)) {
    now.fall = null;
    f.after?.();
  }
}

/* what only one brick held up comes down when that brick is pulled. It falls out to the front, where Fetch can get at it */
export function topple(S, list) {
  if (!list.length || !now.live) return;
  const r = luck();
  drop((i) => {
    vel.set([(r() - 0.5) * 9, 2 + r() * 5, 9 + r() * 9], i * 3);
    spin.set([2 + r() * 6, (r() - 0.5) * 6, (r() - 0.5) * 8], i * 3);
  }, list);
  now.fall.after = () => {
    for (const i of list) {
      const [x, y, z] = unswing([P[i * 4], P[i * 4 + 1], P[i * 4 + 2]]);
      leave(S, i, [x, y, z], mulq(qy(-now.turn), turnTo(Q, i, [0, 0, 0, 1])));
    }
    now.moved = true;
  };
}

export function tip() {
  if (now.fall || now.trip || !now.live || !arrived()) return;
  const r = luck(),
    S = current();
  flee(S);
  drop((i) => {
    if (box.mine[i]) {
      rest[i] = 2;
      return;
    }
    spin.set([1 + r() * 5, (r() - 0.5) * 6, (r() - 0.5) * 6], i * 3);
    vel.fill(0, i * 3, i * 3 + 3);
  });
  now.fall.lean = S.box[5];
  now.fall.after = () => send(3.6);
  sound.creak();
}

/* the bang, and what Botch makes of it */
let shown = 0, // which app stands at his feet
  wrong = false,
  rebuilding = 0;
const swap = () => {
  studio(box.studios[shown][wrong ? 1 : 0]);
  state.swap = wrong;
  if (isStudio()) kinds(sets[STUDIO], true);
  const b = $('[data-bang]');
  const act = catalogue[shown]?.picture ? 'Shake it up' : 'Set it off';
  if (b) b.textContent = wrong ? 'Put it right' : act;
  const note = $('[data-instruction]');
  if (note) note.textContent = act;
  now.moved = true;
};
export const isWrong = () => wrong;
const Z180 = [0, 0, 1, 0],
  ground = 10.9;
// his head lands on its top, and stays like that
function headFalls(t) {
  const up = smooth(0, 1.2, t),
    first = clamp(t / 1.2),
    second = clamp((t - 1.2) / 0.5),
    a = 3 * Math.PI * up;
  state.head = {
    p: [
      CX + 3 * up,
      mix(BIG.head, ground, first) + 4 * 15 * first * (1 - first) + 4 * 2.4 * second * (1 - second),
      5 * up,
    ],
    q: [0, 0, Math.sin(a / 2), Math.cos(a / 2)],
  };
  const S = now.fall.S,
    L = groups(S),
    p = [0, 0, 0],
    q = [0, 0, 0, 1];
  for (let i = 0; i < N; i++)
    if (rest[i] === 3) {
      stand(S, L, i, p, q);
      P.set(p, i * 4);
      Q.set(q, i * 4);
    }
}
// and on the way back it is lifted by what is put together under it; or it is turned the right way up
export function headRises() {
  const h = state.head;
  if (!h) return;
  const t = now.trip?.t ?? 1,
    e = smooth(0.38, 0.62, t),
    home = [CX, BIG.head, 0];
  h.from ||= [...h.p];
  if (wrong) {
    h.p = h.from.map((v, n) => mix(v, home[n], e));
    h.q = Z180;
  } else {
    const a = Math.PI * (1 - smooth(0.25, 0.75, t));
    h.p = [home[0], home[1] + 13 * Math.sin(Math.PI * smooth(0.15, 0.9, t)), home[2]];
    h.q = [0, 0, Math.sin(a / 2), Math.cos(a / 2)];
  }
  if (t >= 1) state.head = null;
}
export function bang() {
  if (now.fall || now.trip || state.lit || rebuilding) return;
  if (!now.live) {
    sortAway();
    wrong = !wrong;
    swap();
    return;
  }
  if (wrong) return putRight();
  state.lit = 1;
  state.dog.scared = true;
  const toy = catalogue[shown]?.picture;
  if (toy) sound.rattle(11);
  else sound.fuse();
  rebuilding = setTimeout(
    () => {
      rebuilding = 0;
      state.lit = 0;
      state.dog.scared = false;
      if (!isStudio() || now.fall) return;
      sound.bang(toy?.motion ? 0.45 : 1);
      state.shock = 1;
      sortAway();
      const r = luck(),
        at = [CX + 33, 18, -3];
      now.turn = 0;
      state.head = { p: [CX, BIG.head, 0], q: [0, 0, 0, 1] };
      drop((i, x, y, z) => {
        const v = [x - at[0], y - at[1] + 5, z - at[2] + 3],
          d = Math.hypot(...v) + 0.1,
          k = (95 * (0.45 + r())) / (1 + d * 0.045);
        vel.set(
          [
            (v[0] / d) * k + (r() - 0.5) * 18,
            Math.abs(v[1] / d) * k * 0.8 + 12 + r() * 26,
            (v[2] / d) * k * 0.9 + r() * 16,
          ],
          i * 3,
        );
        spin.set(
          [r() - 0.5, r() - 0.5, r() - 0.5].map((a) => a * 26),
          i * 3,
        );
      });
      now.fall.along = headFalls;
      now.fall.after = () => {
        wrong = true;
        swap();
        send(2.3);
      };
    },
    toy ? 440 : 1150,
  );
}
function putRight() {
  state.no = 1;
  sound.squeak();
  const from = time.value;
  rebuilding = setTimeout(() => {
    rebuilding = 0;
    if (!isStudio() || now.fall || now.trip || time.value < from) return;
    wrong = false;
    swap();
    state.head = { p: [CX, BIG.head, 0], q: Z180 };
    send(1.75);
  }, 470);
}
// another app: its letters or its picture come together out of the same bricks
export function showApp(i, repacked = false) {
  if (!box.studios[i] || (i === shown && !repacked)) return;
  // A fuse from an earlier choice must never blow up the new one.
  clearTimeout(rebuilding);
  rebuilding = state.lit = 0;
  state.dog.scared = false;
  if (i !== shown) wrong = false;
  shown = i;
  if (isStudio()) {
    sortAway();
    now.fall = state.head = null;
  }
  swap();
  if (!repacked && isStudio() && now.live) send(0.78, 0.48);
}
