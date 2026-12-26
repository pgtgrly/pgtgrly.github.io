/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Langurs: long silver-brown bodies, black faces in a pale ruff, tails longer than they are. They bound on all fours and sit upright.
import * as T from './kit/three.min.js';
import { mix, TAU } from './kit/shape.js';
import { V, bend } from './kit/geo.js';
import { Limbs } from './kit/life.js';
import { thinner } from './lighter.js';

const COAT = new T.Color(0.4, 0.335, 0.25),
  PALE = new T.Color(0.62, 0.56, 0.45),
  DARK = new T.Color(0.022, 0.018, 0.016),
  EYE = new T.Color(0.16, 0.07, 0.02);
// fur in the shader: fine hairs along each limb, clumped, darker along the back and pale below
const FUR = `if(vLs<.05&&vLc.r>.1){float fa=atan(vLp.y,vLp.x),cl=ln(vec2(fa*3.,vLp.z*3.+4.)),hr=ln(vec2(fa*46.+cl*7.,vLp.z*5.))*.6+ln(vec2(fa*90.+cl*9.,vLp.z*9.))*.4;diffuseColor.rgb*=(.62+.55*hr)*(.8+.4*cl);diffuseColor.rgb*=mix(vec3(1.22,1.22,1.22),vec3(.62,.56,.50),smoothstep(-.35,.85,vLp.y));}`;
export function troop(w, n) {
  const all = new Limbs(w, n * 38, { rough: 0.88, sheen: 0.55, frag: FUR, a: 10, b: 3 });
  thinner(w, all, 10, 3);
  return all;
}

const P = Array.from({ length: 48 }, () => V()),
  O = V(),
  K = V(),
  F = V(),
  Q = V();
let pi = 0;
export function langur(L, m, go, t) {
  const s = m.size * 1.3,
    l = Math.hypot(m.d.x, m.d.z) || 1,
    dx = m.d.x / l,
    dz = m.d.z / l,
    sit = 1 - go,
    c = m.ph * TAU,
    hop = go * Math.abs(Math.sin(c * 0.5)) * 0.2,
    pit = go * Math.sin(c) * 0.11,
    br = Math.sin(t * 1.7 + m.i) * 0.006;
  const f = (r, u, a) =>
      P[(pi = (pi + 1) % 48)].set(
        m.p.x + (-dz * r + dx * a) * s,
        m.p.y + u * s,
        m.p.z + (dx * r + dz * a) * s,
      ),
    add = (a, b, ra, rb, col, sh = 0) => L.add(a, b, ra * s, rb * s, col, sh);
  const hy = mix(0.13, 0.43 + hop - pit, go),
    hz = mix(-0.1, -0.25, go),
    cy = mix(0.47, 0.45 + hop + pit, go),
    cz = mix(0.03, 0.22, go),
    look = m.look,
    yaw = Math.sin(look),
    fwd = Math.cos(look);
  const hips = f(0, hy, hz),
    chest = f(0, cy, cz);
  add(
    hips,
    f(0, (hy + cy) / 2 + go * 0.02, (hz + cz) / 2 - sit * 0.05),
    mix(0.125, 0.1, go),
    0.105 + br,
    COAT,
  );
  add(f(0, (hy + cy) / 2 + go * 0.02, (hz + cz) / 2 - sit * 0.05), chest, 0.105 + br, 0.11 + br, COAT);
  const hu = cy + mix(0.2, 0.13, go),
    hf = cz + mix(0.05, 0.2, go),
    h = (r, u, a) => f(r * fwd + yaw * a, hu + u, hf + a * fwd - r * yaw);
  add(chest, h(0, -0.03, -0.02), 0.085, 0.062, COAT);
  add(h(0, 0.012, -0.01), h(0, 0.03, 0.012), 0.088, 0.086, PALE);
  for (const e of [-1, 1]) {
    add(h(e * 0.045, -0.03, 0.02), h(e * 0.062, 0.045, 0.026), 0.05, 0.043, PALE);
    add(h(e * 0.088, 0.02, 0.0), h(e * 0.108, 0.035, -0.01), 0.026, 0.02, DARK);
    add(h(e * 0.027, 0.022, 0.092), h(e * 0.027, 0.022, 0.094), 0.013, 0.012, EYE, 1);
  }
  add(h(0, 0.078, 0.04), h(0, 0.092, 0.02), 0.034, 0.05, PALE);
  add(h(0, 0.008, 0.05), h(0, -0.018, 0.068), 0.052, 0.044, DARK);
  add(h(0, -0.032, 0.09), h(0, -0.038, 0.108), 0.032, 0.026, DARK, 0.02);
  for (const e of [-1, 1])
    for (const fr of [1, 0]) {
      const o = (m.ph + (fr ? 0 : 0.46) + (e > 0 ? 0.07 : 0)) % 1,
        sw = o < 0.42,
        q = sw ? o / 0.42 : (o - 0.42) / 0.58,
        x = go * 0.27 * (sw ? mix(-1, 1, q * q * (3 - 2 * q)) : mix(1, -1, q)),
        y = go * (sw ? Math.sin(q * Math.PI) * 0.12 : 0) + hop * (sw ? 1 : 0.3);
      const a = fr ? f(e * 0.075, cy - 0.02, cz) : f(e * 0.075, hy, hz + 0.02),
        b = fr
          ? f(
              e * mix(0.05 + 0.03 * Math.sin(m.i), 0.08, go),
              mix(0.05, 0.035 + y, go),
              mix(0.24, 0.24 + x, go),
            )
          : f(e * mix(0.13, 0.085, go), 0.035 + y, mix(0.14, -0.22 + x, go));
      O.set(dx * (fr ? -1 : 1), fr ? 0.1 : 0.5 + sit, dz * (fr ? -1 : 1));
      if (sit > 0.5) O.add(F.set(-dz * e * 0.4, 0, dx * e * 0.4));
      bend(a, b, (fr ? 0.235 : 0.25) * s, (fr ? 0.235 : 0.25) * s, O, K);
      Q.copy(K).lerp(b, 0.72);
      add(a, K, fr ? 0.05 : 0.075, fr ? 0.036 : 0.042, COAT);
      add(K, Q, 0.036, 0.027, COAT);
      add(Q, b, 0.027, 0.023, DARK);
      add(
        b,
        f(
          e * mix(0.13, 0.085, go) * (fr ? 0.7 : 1),
          0.02 + y * go,
          mix(fr ? 0.3 : 0.24, (fr ? 0.31 : -0.13) + x, go),
        ),
        0.026,
        0.017,
        DARK,
      );
    }
  let u = hy + 0.03,
    z = hz - 0.08,
    r = 0,
    q = f(0, u, z),
    n = 7,
    side = m.i % 2 ? 1 : -1;
  for (let i = 0; i < n; i++) {
    const k = i / n,
      a = mix(-0.55 + k * 0.5, 1.0 + k * 1.75 + Math.sin(c - i * 0.7) * 0.16, go);
    u = Math.max(0.025, u + Math.sin(a) * 0.155);
    z -= Math.cos(a) * 0.155 * (1 - sit * k * 0.5);
    r += side * sit * k * 0.13 + Math.sin(t * 0.9 + m.i + i * 0.5) * 0.008;
    const e = f(r, u, z);
    add(q, e, 0.026 - k * 0.006, 0.025 - k * 0.006, COAT);
    q = e;
  }
  add(q, q, 0.024, 0.024, PALE);
}
