/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Cues on the five reels. Set a final pose directly for stills.
import { min, max, sin, TAU, ease, mix } from './paintbox.js';

const noises = ['turn', 'clack', 'encore', 'rewind', 'rush'];
const pitch = 283;
export function cues() {
  return {
    t: 1.13,
    house: { late: false, turn: 0.3, wind: 0, wipe: 0 },
    slate: { knock: 0, angle: 0.24, at: 2, shut: 0 },
    crew: { late: false, bot: 0, dog: 0, dir: 1, flash: 0 },
    rush: { film: 0, to: 0, glass: 0, focal: 0, cut: 0, advance: 2.68 },
    avenue: { park: 94, stop: 94, hop: 0, ride: 0, pace: 0, wave: 0 },
  };
}
export function pick(b, s, dir) {
  const d = b.crew;
  d.late = false;
  d.dir = dir < 0 ? -1 : 1;
  d.flash = s.calm ? 0.06 : 0.88;
  d.bot = dir < 0 ? 0.67 : 0.12;
  d.dog = dir > 0 ? 0.88 : 0.21;
}
function advance(d, dir, x, calm) {
  const shift = x - d.focal;
  d.advance = 3.12;
  d.to += pitch * dir + shift;
  d.focal = x;
  d.cut = calm ? 0.41 : 1;
  if (calm) {
    d.film = d.to;
    d.glass = d.focal;
  }
}
export function cue(b, s, x, i) {
  const side = x >= s.frame(i).x ? 1 : -1;
  if (i === 0) {
    const d = b.house;
    d.late = !d.late;
    d.wipe = s.calm ? 0 : 1;
    if (s.calm) d.turn += 1.33;
    else d.wind = 1;
  }
  if (i === 1) {
    const d = b.slate;
    d.at = (d.at + 1) % 5;
    if (s.calm) {
      d.angle = d.angle > 0.1 ? 0 : 0.24;
      d.knock = d.angle > 0.1 ? 0 : 0.78;
    } else {
      d.shut = 1;
      d.knock = 0.48;
    }
  }
  if (i === 2) {
    const d = b.crew;
    d.late = !d.late;
    d.dir = side;
    d.bot = side < 0 ? 1 : 0.22;
    d.dog = side > 0 ? 1 : 0.22;
    d.flash = s.calm ? 0.1 : 1;
  }
  if (i === 3) {
    const d = b.rush;
    const x0 = side * 156 === d.focal ? 0 : side * 156;
    advance(d, -side, x0, s.calm);
  }
  if (i === 4) {
    const d = b.avenue;
    d.stop = d.park > 0 ? -127 : 131;
    d.hop = s.calm ? 0.21 : 1;
    d.wave = s.calm ? 0.44 : 1;
    if (s.calm) {
      d.park = d.stop;
      d.pace = d.ride = 0;
    } else d.pace = d.pace ? min(d.pace * 1.4, 1.6) : 0.54;
  }
  if (s.calm) b.t += 0.196;
  document.dispatchEvent(new CustomEvent('noise', { detail: noises[i] }));
}

export function advanceTime(b, s, dt) {
  if (s.calm) return;
  b.t += dt;
  const d = b.house;
  d.wind *= Math.exp(-2.6 * dt);
  d.turn = (d.turn + 14 * d.wind * dt) % TAU;
  d.wipe = max(0, d.wipe - 1.57 * dt);
  const q = b.slate;
  if (q.shut > 0) {
    q.shut = max(0, q.shut - 1.35 * dt);
    const t = 1 - q.shut;
    q.angle = 0.24 * (1 - ease(t * 9) + ease((t - 0.26) / 0.74));
    if (t > 0.12 && t < 0.24) q.knock = 1;
  } else q.angle = 0.242 + 0.019 * sin(b.t * 2.2);
  q.knock *= Math.exp(-4.7 * dt);
  const c = b.crew;
  c.flash *= Math.exp(-4.31 * dt);
  c.bot *= Math.exp(-3 * dt);
  c.dog *= Math.exp(-3.15 * dt);
  const v = b.rush;
  if (s.i === 3) v.advance -= dt;
  if (v.advance <= 0) advance(v, -1, 0, false);
  v.cut = max(0, v.cut - dt * 2.71);
  v.film = mix(v.film, v.to, 1 - Math.exp(-6 * dt));
  v.glass = mix(v.glass, v.focal, 1 - Math.exp(-9 * dt));
  const a = b.avenue;
  a.wave = max(0, a.wave - dt * 0.64);
  a.hop *= Math.exp(-3.6 * dt);
  if (a.pace > 0) {
    a.ride += a.pace * dt;
    if (a.ride >= 1) {
      a.pace = 0;
      a.ride = 0;
      a.park = a.stop;
      a.hop = 0.46;
    }
  }
}
