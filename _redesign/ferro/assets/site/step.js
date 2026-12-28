/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One step of time.
import { state } from './state.js';
import { clamp, mix, smooth, TAU } from './kit/shape.js';
import { after as later } from './speller.js';
import { acts, pin, still, FORM, scenes, world } from './drop.js';
import { N, liquid } from './stage.js';
import { cam, aim, at, see, set_, extra } from './places.js';
import {
  pulse,
  power,
  m,
  ptr,
  mag,
  sway,
  pos,
  drops,
  bombAt,
  place,
  nearDrop,
  bang,
  magnet,
  rotI,
} from './hands.js';

export function advance(dt) {
  state.t += dt;
  m.on = Math.max(0, m.on - dt);
  if (!state.W) return;
  const go = place();
  state.u = state.u < -1 || still || pin ? go : state.u + (go - state.u) * Math.min(1, dt * 14);
  const i = clamp(Math.floor(state.u), 0, scenes.length - 1),
    j = Math.min(scenes.length - 1, i + 1),
    f = state.u - i,
    near = clamp(Math.round(state.u), 0, scenes.length - 1),
    S = set_[near],
    k = smooth(0.2, 0.8, f),
    A = set_[i].p,
    B = set_[j].p;
  const idle = m.on > 0 ? 0 : 1;
  sway[0] += ((idle ? Math.sin(state.t * 0.21) * 0.018 : -m.x * 0.035) - sway[0]) * Math.min(1, dt * 1.6);
  sway[1] += ((idle ? Math.sin(state.t * 0.17) * 0.7 : m.y * 1.6) - sway[1]) * Math.min(1, dt * 1.6);
  const C = aim(mix(A.pitch, B.pitch, k), 0, pin ? [0, 0] : sway);
  cam.eye0 = cam.eye;
  cam.m0.set(cam.m);
  cam.eye = C.eye;
  cam.m.set(C.m);
  cam.pitch = C.pitch;
  /* which word lies there, and how much of it */
  if (near !== state.here) {
    const first = state.here < 0;
    state.here = near;
    // Switch the entire inscription together, including its links and the app pocket.
    acts.forEach((act, i) => act.classList.toggle('current', i === near));
    if (!power) magnet(1);
    if (near === bombAt) {
      state.bang0 = -99;
      state.cat = still ? state.cat : 0;
    }
    liquid.become(S.word, first);
    if (first && !pin && !still) liquid.settle([0, 0]);
    state.stay = 0;
  }
  state.stay += dt;
  if (near === bombAt && state.emblem) {
    if (liquid.word !== S.word) {
      liquid.become(S.word, true);
      liquid.fill = 1;
    }
  } else if (near === bombAt) {
    const s = state.t - state.bang0,
      alt = s > 0.05 && s < 11.6;
    if (!still) {
      const now = liquid.word === extra.word;
      if (alt !== now) {
        liquid.become(alt ? extra.word : S.word, true);
        liquid.fill = 1;
      }
      state.cat = s < 0.1 || !later ? 0 : s < 11 ? 1 : 1 - smooth(11, 12.4, s);
      state.long = smooth(4.4, 5.4, s);
      if (state.stay > 9 && s > 20 && Math.abs(state.u - near) < 0.1) bang();
    } else {
      state.long = 1;
      const want = state.cat ? extra.word : S.word;
      if (liquid.word !== want) {
        liquid.become(want, true);
        liquid.settle([0, 0]);
      }
    }
  }
  state.boom = ((s) => (s < 2.8 ? smooth(0, 0.11, s) * (1 - smooth(1.5, 2.7, s)) * 1.3 : 0))(
    state.t - state.bang0,
  );
  const off = Math.abs(state.u - near),
    full_ = 1 - smooth(0.16, 0.46, off);
  /* the drop */
  const d = [
    mix(A.drop[0], B.drop[0], k),
    mix(A.drop[1], B.drop[1], k),
    mix(A.drop[2], B.drop[2], k),
    mix(A.drop[3], B.drop[3], k),
  ];
  {
    const c = state.tall ? [0, 0.12, 0.7, 0.5] : [0.6, -0.22, 0.64, 1.4],
      a =
        (i === bombAt || j === bombAt) && near === bombAt
          ? smooth(0, 0.6, state.cat) * (1 - smooth(0.1, 0.5, off))
          : 0;
    for (let b = 0; b < 4; b++) d[b] = mix(d[b], c[b], a);
  }
  if (state.emblem && state.tall && near === bombAt) {
    // Float the whole mark above the type, and leave space for the
    // two small spectators on its right.
    d[0] -= 0.088 * full_;
    d[1] += 0.063 * full_;
    d[3] += 0.37 * full_;
  } else if (!state.tall && near === bombAt) {
    // The audience stands under the suspended metal on a wide screen.
    d[1] += (state.emblem ? 0.222 : 0.137) * full_ * (1 - state.cat);
  }
  let goal = at(C, d[0], d[1], d[3] + Math.sin(state.t * 0.9) * 0.05),
    up = liquid.flow * 0.45,
    size =
      d[2] * (1 + 0.17 * Math.cbrt(liquid.in / N) - 0.1) * (1 + liquid.flow * 0.05 * Math.sin(state.t * 15)),
    quick = 4;
  const writing = S.s.form === 'nib' && off < 0.3 && liquid.fill < 0.995 && !still && !(pin && !world?.live),
    form = state.u > near ? S.s.form : S.s.form;
  if (form === 'lens' && off < 0.4) {
    const b = S.word.box,
      x0 = b[0].x0,
      x1 = Math.max(...b.map((r) => r.cx + (r.t.box.w * r.sx) / 2)),
      z0 = b[0].top,
      z1 = b.at(-1).base,
      z = (z0 + z1) / 2,
      sx = pin && !world?.live ? 0.97 : 0.5 + 0.5 * Math.sin(state.t * 0.42);
    let X = mix(x0 + 0.7, x1 + (state.tall ? -1.15 : 0.1), sx),
      Z = z + (pin && !world?.live ? 0.16 : Math.sin(state.t * 0.63) * 0.2) * (z1 - z0);
    if (!idle && m.y > -0.55) {
      X = state.tall ? clamp(ptr[0], x0 + 0.5, x1 - 1.1) : ptr[0];
      Z = clamp(ptr[1], z0, z1);
    }
    const v = [goal[0], goal[1], goal[2]],
      g = smooth(0.4, 0.1, off);
    goal = [mix(v[0], X, g), mix(v[1], d[3], g), mix(v[2], Z + 0.5, g)];
    quick = 2.6;
  }
  if (writing) {
    const L = S.word.list,
      tip = L[Math.min(L.length - 1, Math.floor(liquid.fill * L.length))] || L[0],
      tl = [-0.6 * size, ...rotI(-C.pitch * 0.85, -1.34 * size, 0.1 * size)];
    goal = [tip.x - tl[0], 0.1 - tl[1] + 0.02, tip.z - tl[2]];
    quick = 16;
  }
  if (!writing) goal[1] += up;
  for (let a = 0; a < 3; a++)
    pos[a] = state.seen ? pos[a] + (goal[a] - pos[a]) * Math.min(1, dt * quick) : goal[a];
  pos[3] = state.seen ? pos[3] + (size - pos[3]) * Math.min(1, dt * 6) : size;
  state.seen = 1;
  /* the magnet: your pointer, or a slow one of its own when you do nothing */
  const fl = idle
      ? (() => {
          const b = S.word.box;
          if (!b) return [Math.sin(state.t * 0.5) * 2, 0, 0];
          const r = b[Math.floor(state.t / 9) % b.length],
            v = (state.t % 9) / 9,
            x = mix(r.x0 - 0.4, r.cx + (r.t.box.w * r.sx) / 2 + 0.5, 0.5 - 0.5 * Math.cos(v * TAU));
          return [x, 0, r.cz + Math.sin(state.t * 0.8) * 0.3];
        })()
      : at(C, m.x, m.y, 0.12),
    pw = idle ? 0.55 : 1;
  for (const [a, b] of [
    [0, 0],
    [1, 2],
  ])
    ptr[a] += (fl[b] - ptr[a]) * Math.min(1, dt * (idle ? 2.5 : 14));
  ptr[2] += (pw * full_ * power - ptr[2]) * Math.min(1, dt * 4);
  state.front += dt * 7.5;
  if (state.front > 14) state.power0 = power;
  state.glow += (power - state.glow) * Math.min(1, dt * 5);
  m.down = Math.max(0, m.down - dt);
  state.hold = m.down > 0 ? state.hold + dt : 0;
  state.press += ((m.down ? 1 : 0) - state.press) * Math.min(1, dt * 7);
  if (pulse[2]) {
    pulse[2] += dt * 4.6;
    if (pulse[2] > 9) pulse[2] = 0;
  }
  {
    const s = see(C, pos),
      I =
        idle && !pin
          ? [Math.sin(state.t * 0.5) * 0.8, 0.35 + Math.sin(state.t * 0.37) * 0.5]
          : idle
            ? [-0.2, 0.7]
            : [(m.x - s[0]) * state.asp, m.y - s[1]],
      a = [I[0], I[1], 0.62],
      l = Math.hypot(...a),
      g = Math.min(1, dt * 4);
    for (let b = 0; b < 3; b++) mag[b] += (a[b] / l - mag[b]) * g;
  }
  /* the liquid */
  const foot = writing
      ? (() => {
          const L = S.word.list,
            p = L[Math.min(L.length - 1, Math.floor(liquid.fill * L.length))];
          return [p.x, p.z];
        })()
      : [pos[0], pos[2]],
    sw =
      form === 'lens' && off < 0.4
        ? [pos[0], pos[2] - 0.55 * pos[3] * 0.5, pos[3] * 0.98, 1.7 * full_, 1]
        : null;
  liquid.step(dt, {
    foot,
    fill: full_,
    rate: S.s.form === 'nib' ? 0.26 : 0.85,
    ptr,
    press: power && state.hold > 0.16 ? state.hold : 0,
    feed: !idle && nearDrop(),
    ring: [pulse[0], pulse[1], pulse[2], 1.9 * Math.exp(-pulse[2] * 0.3)],
    waves: form === 'wave' ? 1 : 0,
    front: [state.power0, power, state.front],
    swell: sw,
    t: state.t,
    run: state.tall ? 8 : 7,
  });
  drops.forEach((d) => {
    const w = state.t * d.s + d.a,
      r = 1.42 + 0.3 * Math.sin(state.t * 0.4 + d.b),
      g = [Math.cos(w) * r, Math.sin(w * 0.7 + d.b) * 0.62 + 0.34, Math.sin(w) * r * 0.6];
    for (let j = 0; j < 3; j++) {
      d.v[j] += ((g[j] - d.p[j]) * 5 - d.v[j] * 2) * dt;
      d.p[j] += d.v[j] * dt;
    }
  });
  state.shapes = (() => {
    const a = set_[i].s.form,
      b = set_[j].s.form,
      x = i === bombAt ? (state.emblem ? 'emblem' : state.cat > 0.5 ? 'cat' : 'bomb') : a,
      y = j === bombAt ? (state.emblem ? 'emblem' : state.cat > 0.5 ? 'cat' : 'bomb') : b;
    if (
      (near === bombAt && state.cat > 0 && state.cat < 1) ||
      (near === bombAt && state.t - state.bang0 < 1.4)
    )
      return [FORM.bomb, FORM.cat, state.cat];
    return i === j || f < 0.001 ? [FORM[x], FORM[x], 0] : [FORM[x], FORM[y], smooth(0.28, 0.72, f)];
  })();
  state.lift = liquid.flow * (writing ? 0 : 1);
}
