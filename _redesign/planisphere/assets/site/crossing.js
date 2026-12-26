/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things that cross the sky: meteors, and now and then a satellite that fades as it runs into the shadow of the Earth.
import { TAU, clamp, mix, smooth } from './kit/shape.js';
import { turned, flip, unitv, toDir } from './turns.js';
import { gl, make, use } from './gl.js';
import { METEOR_V, METEOR_F } from './light.js';
import { one } from './lines.js';
import { pic, fovAt } from './stage.js';
import { live } from './moment.js';

const OFTEN = 0.16, // meteors a second
  MOST = 3,
  LASTS = 1.1, // seconds
  SATELLITES = 0.05,
  CROSSES = 46; // seconds from one side to the other

let dash, strip;
const shots = [],
  sats = [];
export function begin() {
  dash = make(METEOR_V, METEOR_F, ['q']);
  strip = one();
}
// a meteor, from direction v if there is one, else anywhere in the picture
export function shoot(v) {
  const m = live.last;
  if (!m.cam || m.sun[2] > -0.15) return null;
  const K = fovAt(m.fov),
    any = () => [(Math.random() * 1.8 - 0.9) * K * pic.asp, (0.2 + Math.random() * 0.7) * K],
    back = flip(m.cam),
    a = v || turned(back, toDir(...any())),
    way = -0.6 - Math.random() * 1.9,
    long = 0.16 + Math.random() * 0.3,
    c = turned(m.cam, a),
    b = turned(back, unitv([c[0] + Math.cos(way) * long, c[1] + Math.sin(way) * long, c[2]])),
    shot = { a, b, t: 0, w: 1.4 + Math.random() * 1.6 };
  shots.push(shot);
  return shot;
}
// one that comes down at a place we know
export const fall = (from, to) => shots.push({ a: from, b: to, t: 0, w: 2.8 });
export function step(dt, byThemselves) {
  if (byThemselves) {
    if (Math.random() < dt * OFTEN && shots.length < MOST) shoot();
    if (Math.random() < dt * SATELLITES && !sats.length) {
      const from = Math.random() * TAU;
      sats.push({
        from,
        to: from + Math.PI + (Math.random() - 0.5) * 1.4,
        k: 0,
        high: 0.5 + Math.random() * 0.45,
      });
    }
  }
  for (const s of shots) s.t += dt;
  while (shots[0]?.t > LASTS) shots.shift();
  for (const s of sats) s.k += dt / CROSSES;
  if (sats[0]?.k > 1) sats.length = 0;
}
const streak = (all, from, to, wide, light) => {
  use(dash, { ...all, uA2: from, uB2: to, uW: wide, uHue: light });
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
};
export function draw(all, night) {
  if (!shots.length && !sats.length) return;
  gl.bindVertexArray(strip);
  for (const s of shots) {
    const at = (q) => unitv(s.a.map((v, j) => mix(v, s.b[j], q)));
    streak(all, at(Math.max(0, clamp(s.t * 1.2 - 0.35))), at(smooth(0, 0.55, s.t)), s.w, [
      1,
      0.96,
      0.86,
      1.15 * (1 - smooth(0.5, 1.05, s.t)),
    ]);
  }
  for (const s of sats) {
    const at = (q) =>
      unitv([
        mix(Math.sin(s.from), Math.sin(s.to), q),
        mix(Math.cos(s.from), Math.cos(s.to), q),
        Math.sin(q * Math.PI) * s.high * 2,
      ]);
    streak(all, at(s.k), at(s.k + 0.0012), 1.6, [
      1,
      0.95,
      0.85,
      1.1 * night * smooth(1, 0.7, s.k) * smooth(0, 0.06, s.k),
    ]);
  }
}
