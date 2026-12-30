/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fireflies of one place. Each has a clock of its own that runs a little fast or a little slow, and a look at the ones
// next to it: when they are ahead it hurries, when they are behind it waits. Nobody tells them to agree.
//
//   const f = flies(perches, { seed, wide });      perches: [{ x, y, z, size, group }]. Group 0 flashes on the beat, 1 half way
//   f.wake(from, long)                             one after the other they begin, each in its own time
//   f.step(dt, t, beat, pull)                      `pull`: how much they mind each other, 0 not at all
//   f.stir(x, y, fast)                                 a tap: a ring runs out from there, and whoever it reaches loses his step
//   f.lit[i]                                       how bright each one is now
import { flash } from './beat.js';
import { random, clip } from './paintbox.js';

const CELLS = 7, // across and down: a firefly sees those in its own cell and the ones around
  SLACK = 0.035, // of a beat: nobody is quite exact
  SHY = 1, // seconds between two flashes of the same one, at the least
  TAU = Math.PI * 2;
const { sin, cos, floor, min, max } = Math;
const near = (x) => x - Math.round(x); // of two phases, the short way round

export function flies(perches, { seed = 7, thin = 1 } = {}) {
  const n = perches.length,
    r = random(seed),
    list = () => new Float32Array(n);
  const phase = list(),
    pace = list(),
    off = list(),
    lit = list(),
    since = list().fill(9), // seconds since it last began to flash
    mute = new Uint8Array(n),
    awake = list(), // when it begins, in seconds
    jump = list().fill(9), // seconds since a ring reached it
    lost = list(), // how much it has lost its step
    cell = new Uint8Array(n);
  let x0 = 1e9,
    x1 = -1e9,
    y0 = 1e9,
    y1 = -1e9;
  for (const p of perches) {
    x0 = min(x0, p.x);
    x1 = max(x1, p.x);
    y0 = min(y0, p.y);
    y1 = max(y1, p.y);
  }
  perches.forEach((p, i) => {
    phase[i] = r();
    pace[i] = 0.93 + 0.14 * r();
    off[i] = (r() + r() - 1) * SLACK;
    cell[i] =
      min(CELLS - 1, floor(((p.x - x0) / (x1 - x0 + 1e-6)) * CELLS)) +
      CELLS * min(CELLS - 1, floor(((p.y - y0) / (y1 - y0 + 1e-6)) * CELLS));
  });
  const S = new Float32Array(CELLS * CELLS * 2),
    C = new Float32Array(CELLS * CELLS * 2);
  let rings = [],
    clock = 0;

  const f = {
    n,
    perches,
    lit,
    // for a picture that is held still, or a place nobody has been to: all in step at once
    settle(b, t) {
      for (let i = 0; i < n; i++) {
        phase[i] = b.at(t) + off[i] - (perches[i].group && b.answers ? 0.5 : 0);
        phase[i] -= floor(phase[i]);
        awake[i] = 0;
        since[i] = 9;
        jump[i] = 9;
        lost[i] = 0;
        mute[i] = 0;
      }
      rings = [];
    },
    // the first ones come one by one, and then more and more
    wake(from, long, first = []) {
      for (let i = 0; i < n; i++) {
        phase[i] = 0;
        awake[i] = clock + from + long * Math.sqrt(r()) + 0.12 * r();
        since[i] = 9;
      }
      first.forEach(([i, when]) => (awake[i] = clock + when));
    },
    stir(x, y, fast, reach = fast * 3.6) {
      if (rings.length < 6) rings.push({ x, y, t: 0, fast, reach });
    },
    get rings() {
      return rings;
    },
    step(dt, t, b, pull = 1) {
      clock += dt;
      const every = b.every,
        half = b.answers ? 0.5 : 0,
        beat = b.at(t);
      // what each cell is doing: the middle of all its clocks
      S.fill(0);
      C.fill(0);
      for (let i = 0; i < n; i += thin) {
        if (awake[i] > clock) continue;
        const a = phase[i] * TAU,
          k = cell[i] + CELLS * CELLS * (perches[i].group ? 1 : 0);
        S[k] += sin(a);
        C[k] += cos(a);
      }
      for (const q of rings) q.t += dt;
      rings = rings.filter((q) => q.t * q.fast < q.reach);
      for (let i = 0; i < n; i++) {
        lit[i] = 0;
        if (awake[i] > clock) continue;
        const p = perches[i],
          g = p.group ? 1 : 0,
          before = phase[i];
        // the neighbours
        let s = 0,
          c = 0;
        const at = cell[i],
          cx = at % CELLS,
          cy = (at / CELLS) | 0;
        for (let v = max(0, cy - 1); v <= min(CELLS - 1, cy + 1); v++)
          for (let u = max(0, cx - 1); u <= min(CELLS - 1, cx + 1); u++) {
            s += S[v * CELLS + u + g * CELLS * CELLS];
            c += C[v * CELLS + u + g * CELLS * CELLS];
          }
        const m = Math.hypot(s, c) + 1e-6,
          a = phase[i] * TAU;
        let push = ((s * cos(a) - c * sin(a)) / m) * 2.2 * pull * (1 - lost[i]);
        // and the whole hill, which is what the neighbours of the neighbours come to
        const to = near(beat + off[i] - g * half - phase[i]);
        push += to * 5.2 * pull * pull * (1 - 0.8 * lost[i]);
        lost[i] = max(0, lost[i] - dt * 1.1);
        phase[i] += dt * max(0.25 / every, min(2.1 / every, pace[i] / every + push * 0.42));
        since[i] += dt;
        jump[i] += dt;
        for (const q of rings) {
          const d = Math.hypot(p.x - q.x, (p.y - q.y) * 1.15, (p.z - (q.z ?? p.z)) * 0.5),
            now = q.t * q.fast;
          if (d > now || d <= now - dt * q.fast) continue;
          if (since[i] > SHY) {
            jump[i] = 0;
            since[i] = 0;
          }
          lost[i] = 1;
          phase[i] += (r() - 0.5) * 0.5 * clip(1.2 - d / q.reach);
        }
        // it begins to flash a fifth of a second before its clock strikes
        const edge = 1 - 0.2 / every;
        if (before % 1 < edge && (phase[i] % 1 >= edge || phase[i] % 1 < before % 1)) {
          mute[i] = since[i] < SHY ? 1 : 0;
          if (!mute[i]) since[i] = 0;
        }
        phase[i] -= floor(phase[i]);
        lit[i] = max(
          mute[i] ? 0 : flash(phase[i], every),
          jump[i] < 1 ? flash(((jump[i] - 0.2 + every) / every) % 1, every) : 0,
        );
      }
    },
    // how well they agree: 0 not at all, 1 like one
    get order() {
      let s = 0,
        c = 0,
        m = 0;
      for (let i = 0; i < n; i++) {
        if (awake[i] > clock || perches[i].group) continue;
        s += sin(phase[i] * TAU);
        c += cos(phase[i] * TAU);
        m++;
      }
      return m ? Math.hypot(s, c) / m : 0;
    },
  };
  return f;
}
