/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The post: ten letters on their way through the pipe. How far they are is the page's business. That they are soft, that
// they get kicked along by the pump, that they queue where somebody holds the pipe shut, happens here. Numbers only.
//
//   const m = mail(way, { slot, looks, split });    looks: which picture each of them has on the sheet with the reliefs. split:
//                                                   the last letter of the first word
//   m.lead = 900;            how far the first of them should be: the last letter of the name, for it is swallowed first
//   m.step(dt);
//   m.d[i], m.v[i]           where letter i is, and how fast
//   m.write(state, from, to) the pipe's shape between two slices, for the graphics card
//   m.pinch(d)               a finger. m.kick(power) a stroke of the pump
//   m.told                   since the last step: { what: 'gulp' | 'pop' | 'pinch' | 'burst' | 'pass', … }
import { ease, max, min, abs, mix } from './paintbox.js';

export const MANY = 10;
const FULL = 0.9, // how much wider the pipe gets around a letter
  HOLD = 1.35, // seconds that a pinch lasts
  REACH = 1.78, // half the sheet of a letter's relief, in halves of the pipe
  WAVE = 950; // px a second that a puff of air runs

export function mail(way, { slot = 3.05, count = MANY, looks, split = -9 } = {}) {
  const d = new Float32Array(count).fill(-1),
    v = new Float32Array(count),
    // how much there is of it in the pipe: it squeezes in and out
    fat = new Float32Array(count),
    waves = [],
    dents = [];
  let held = null,
    told = [];
  const tell = (what, more) => told.push({ what, ...more });
  // far enough from the next one that both have room
  const most = Math.min(...way.slices.map((s) => s.wide)) * 1.75;
  const gap = (at) => min(most, way.at(at).wide) * slot;
  const m = {
    d,
    v,
    fat,
    dents,
    // those that are not in the pipe: 1 is not in it yet, 2 has left it at the other end
    out: new Uint8Array(count),
    lead: 0,
    plug: Infinity, // nothing gets past this place until it is taken away
    patch: -1, // the letter that was in the way of a finger
    get held() {
      return held;
    },
    // where each wants to be, the first one at \`lead\`
    goals(lead = m.lead) {
      const out = new Float32Array(count);
      let at = lead;
      for (let i = count - 1; i >= 0; i--) {
        out[i] = at;
        at -= at > 0 ? gap(at) : gap(0);
        // somebody travels between the two words where one can see him
        if (i === split + 1 && at > 0 && way.at(at).glass) at -= gap(at) * 0.75;
      }
      return out;
    },
    // at once, without a way there
    jump() {
      d.set(m.goals());
      v.fill(0);
      for (let i = 0; i < count; i++) {
        if (d[i] > m.plug) d[i] = m.plug - (count - 1 - i) * gap(m.plug) * 0.66;
        fat[i] = d[i] > 0 && d[i] < way.long ? 1 : 0;
      }
      waves.length = 0;
      held = null;
      dents.forEach((q) => (q.k = 1));
    },
    kick(power = 1, at = way.long, back = true) {
      waves.push({ d: at, v: back ? -WAVE : WAVE, power });
    },
    pinch(at) {
      if (held) return false;
      held = { d: at, t: 0, k: 0 };
      tell('pinch', { d: at });
      return true;
    },
    step(dt) {
      const goals = m.goals();
      if (held) {
        held.t += dt;
        held.k = min(1, held.t * 9);
        // the more there is behind it, the sooner it gives
        const queue = d.reduce((n, q) => n + (q < held.d && q > held.d - 340 ? 1 : 0), 0);
        held.press = min(1, held.t / HOLD) * (0.35 + 0.13 * min(5, queue));
        if (held.t > HOLD) {
          const at = held.d;
          let first = -1;
          for (let i = 0; i < count; i++)
            if (d[i] < at && (first < 0 || d[i] > d[first]) && d[i] > at - 340) first = i;
          if (first >= 0) {
            m.patch = first;
            for (let i = 0; i < count; i++) if (d[i] < at && d[i] > at - 340) v[i] += 1500 - (at - d[i]) * 2;
          }
          dents.push({ d: at, k: 0, patch: true });
          if (dents.length > 6) dents.shift();
          m.kick(2.4, at, false);
          m.kick(1.6, at, true);
          tell('burst', { d: at, letter: first });
          held = null;
        }
      }
      for (const w of waves) {
        const before = w.d;
        w.d += w.v * dt;
        w.power *= Math.exp(-dt * 0.55);
        for (let i = 0; i < count; i++)
          if ((before - d[i]) * (w.d - d[i]) <= 0 && d[i] > 0) v[i] += Math.sign(w.v) * 170 * w.power;
      }
      for (let i = waves.length; i--;) if (waves[i].d < -50 || waves[i].d > way.long + 50) waves.splice(i, 1);
      for (const q of dents) q.k = min(1, q.k + dt * 1.6);
      for (let i = count - 1; i >= 0; i--) {
        if (m.out[i]) {
          d[i] = m.out[i] === 2 ? way.long + 1 : -1;
          v[i] = 0;
          fat[i] *= Math.exp(-dt * 14);
          continue;
        }
        const far = goals[i] - d[i];
        // quick when it is far behind, soft when it is nearly there
        v[i] += (max(-26000, min(26000, far * 46)) - v[i] * 9.5) * dt;
        const before = d[i];
        d[i] += v[i] * dt;
        const most = i < count - 1 && m.out[i + 1] !== 2 ? d[i + 1] - gap(d[i]) * 0.66 : Infinity;
        if (d[i] > most) {
          d[i] = most;
          v[i] = min(v[i], v[i + 1]);
        }
        if (held && before <= held.d && d[i] > held.d - way.at(held.d).wide * 1.5) {
          d[i] = held.d - way.at(held.d).wide * 1.5;
          v[i] = min(0, v[i]);
        }
        if (d[i] > m.plug) {
          d[i] = m.plug;
          v[i] = min(0, v[i]);
        }
        const inside = d[i] > 0 && d[i] < way.long;
        fat[i] += ((inside ? 1 : 0) - fat[i]) * min(1, dt * 16);
      }
    },
    gap,
    calm: () =>
      !held &&
      !waves.length &&
      v.every((q) => abs(q) < 3) &&
      fat.every((f) => f < 0.01 || f > 0.99) &&
      dents.every((q) => q.k === 1),
    // eight numbers for a slice: how wide, how steep, whose letter, where in it, pinched, dented, painted, how large the letter
    write(state, from, to) {
      const { slices, step } = way;
      const wide = (k) => slices[max(0, min(slices.length - 1, k))].wide;
      const size = new Float32Array(to - from + 3);
      for (let k = from; k <= to; k++) state.set([1, 0, -1, 0, 0, 0, 0, wide(k) * REACH], k * 8);
      const bump = (at, reach, power, f) => {
        for (
          let k = max(from - 1, Math.ceil((at - reach) / step));
          k <= min(to + 1, (at + reach) / step);
          k++
        ) {
          const x = (k * step - at) / reach;
          f(k, k - from + 1, power * (1 - x * x) ** 2, k * step - at);
        }
      };
      for (let i = 0; i < count; i++) {
        if (fat[i] < 0.02 || d[i] < -80) continue;
        const w = way.at(max(0, d[i])).wide,
          long = min(1.5, 1 + abs(v[i]) / 2600);
        bump(d[i], w * 2.05 * long, (FULL * fat[i]) / long ** 0.5, (k, n, p, x) => {
          if (!slices[max(0, min(slices.length - 1, k))].glass) size[n] = max(size[n], p);
          if (k < from || k > to || abs(x) > w * REACH + step || fat[i] < 0.5 || slices[k].glass) return;
          const old = state[k * 8 + 2];
          if (old >= 0 && abs(state[k * 8 + 3]) < abs(x)) return;
          state[k * 8 + 2] = looks?.[i] ?? i;
          state[k * 8 + 3] = x;
        });
      }
      for (const q of waves) bump(q.d, 70, 0.16 * q.power, (_, n, p) => (size[n] += p));
      if (held) {
        const w = way.at(held.d).wide;
        // it swells behind the finger
        bump(held.d - w * 4, w * 6, held.press * 1.1, (_, n, p) => (size[n] += p));
        bump(held.d, w * 1.9, held.k, (k, n, p) => {
          size[n] = mix(size[n], 0, p);
          if (k >= from && k <= to) state[k * 8 + 4] = p;
        });
      }
      for (const q of dents)
        bump(q.d, 34, ease(q.k), (k, _, p) => {
          if (k < from || k > to) return;
          state[k * 8 + 5] = max(state[k * 8 + 5], p * 0.5);
          if (q.patch && p > 0.12) state[k * 8 + 6] = 1;
        });
      for (let k = from; k <= to; k++) {
        const n = k - from + 1;
        state[k * 8] = 1 + size[n];
        state[k * 8 + 1] = (size[n + 1] - size[n - 1]) / 2 / step;
      }
    },
    // how much wider than empty the pipe is at a place
    width(at) {
      let w = 0;
      for (let i = 0; i < count; i++) {
        const x = (d[i] - at) / (way.at(max(0, d[i])).wide * 2.05);
        if (abs(x) < 1 && !m.out[i]) w = max(w, FULL * fat[i] * (1 - x * x) ** 2);
      }
      for (const q of waves) {
        const x = (q.d - at) / 70;
        if (abs(x) < 1) w += 0.16 * q.power * (1 - x * x) ** 2;
      }
      return 1 + w;
    },
    get told() {
      const all = told;
      told = [];
      return all;
    },
  };
  return m;
}
