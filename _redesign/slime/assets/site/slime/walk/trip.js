/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the walk is right now. One object, so that everybody who works on it sees the same. d is how far along, x to the right of the way.
import { small } from '../page.js';

export const trip = {
  t: 0,
  d: 0,
  q: 0, // how far the plate has tipped up
  W: 0,
  H: 0,
  cam: null, // the lens: see lens.js
  net: null, // the two moulds: see mould/
  tide: 1500, // how far the yellow one still is, and it is coming
  red: 3300, // and the red one
  given: [], // oats that somebody threw
  salt: [],
  dust: [],
  ptr: null, // where the pointer was last, and when
};
export const WIDTH = small ? 1240 : 2500; // of the plate, at this height
export const toNet = (x) => x + WIDTH / 2;
export const fromNet = (x) => x - WIDTH / 2;

const any = (n) => (Math.random() - 0.5) * n;
// something thrown up from a point. up: how fast, at least and at most
export const throwUp = (x, d, z, { n, fast, up, big, life, ink, falls = true, most = 900 }) => {
  for (let i = 0; i < n && trip.dust.length < most; i++)
    trip.dust.push({
      x,
      y: -d,
      z,
      vx: any(fast[0]),
      vy: any(fast[1] ?? fast[0]),
      vz: up[0] + Math.random() * (up[1] - up[0]),
      s: big[0] + Math.random() * big[1],
      a: 0,
      life: life[0] + Math.random() * life[1],
      c: ink ?? [1, 0.6 + Math.random() * 0.2, 0.18],
      falls,
    });
};
// what is in the air: drops fall, spores drift
export const drift = (dt) => {
  const slow = Math.exp(-dt * 1.6);
  trip.dust = trip.dust.filter((p) => {
    p.life -= dt;
    if (p.life < 0 || p.z < 0) return false;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    p.vx *= slow;
    p.vy *= slow;
    if (p.falls) p.vz -= 160 * dt;
    else {
      p.vz *= Math.exp(-dt * 0.5);
      p.vx += Math.sin(trip.t * 1.3 + p.z * 0.03) * 14 * dt;
      p.vy += Math.cos(trip.t + p.x * 0.02) * 9 * dt;
    }
    p.a = Math.min(p.a + dt * 3, Math.min(1, Math.max(0, p.life * 0.8)) * 0.85);
    return true;
  });
};
