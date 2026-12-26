/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small things every panel may need: a camera, springs, a printed sheet for the back wall, puffs of smoke, a needle.
import * as T from '../kit/three.min.js';
import { at, ball, can, ring } from '../kit/geo.js';
import { rng } from '../kit/shape.js';
import { INKS as I, solid } from '../cast/gear.js';
import { merge, P, pen } from '../pen.js';

export const cam = (fov, from, to) => {
  const c = new T.PerspectiveCamera(fov, 1, 0.1, 80);
  c.position.set(...from);
  c.lookAt(...to);
  return c;
};
// how much of the world a lens shows above the middle, for each unit of distance
export const half = (fov) => Math.tan((fov * Math.PI) / 360);
// something that throws no shadow
export const still = (m) => {
  m.userData.noCast = true;
  return m;
};

export const sp = (x = 0) => ({ x, v: 0, to: x });
export const spring = (o, k, d, dt) => {
  o.v += (o.to - o.x) * k * dt;
  o.v *= Math.exp(-d * dt);
  o.x += o.v * dt;
  return o.x;
};
// arrives, goes a little too far, comes back
export const back = (t) => {
  const c = 1.9;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};
export const blink = (t, n) => (t % n < 0.13 ? 0.05 : 1);

/* a flat sheet at the back with something printed on it: q is where on the sheet, c the inks */
export const flat = (w, h, frag, z = -3, y = 0, u = {}, head = '') =>
  still(
    solid(
      P(at(new T.PlaneGeometry(w, h), 0, y, z), [0, 0, 0], { flat: 1, line: 0.6 }),
      pen({ uniforms: u, head, frag: `vec2 q=vP.xy;${frag}` }),
    ),
  );
const vec = (a) => `vec3(${a.map((v) => v.toFixed(3)).join(',')})`;
export const rays = (x, y, n, a, b, z, w = 40) =>
  flat(
    w,
    w,
    `vec2 r=q-vec2(${x.toFixed(2)},${y.toFixed(2)});float an=atan(r.y,r.x);float s=step(.5,fract(an*${(n / 6.2832).toFixed(5)}));c=mix(${vec(a)},${vec(b)},s);c*=smoothstep(0.,7.,length(r))*.75+.35;`,
    z,
  );

export const puffs = (n, c, seed, o = {}) => {
  const r = rng(seed);
  return [...Array(n)].map((_, i) => {
    const m = solid(P(ball(1, 14, 10), c, { id: 100 + (i % 12), ...o }));
    m.r = [r(), r(), r(), r()];
    return m;
  });
};
export const pin = () =>
  solid(
    merge([
      P(at(can(0.006, 0.02, 0.5, 8), 0, 0.1, 0), I.steel, { id: 37 }),
      P(at(ring(0.03, 0.009, 14, 6), 0, 0.38, 0), I.steel, { id: 38 }),
    ]),
  );
