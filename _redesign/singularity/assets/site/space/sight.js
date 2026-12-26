/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Between the screen and the place where a thing is, along the bent light. The screen is measured in halves of its height, from its middle.
import { clamp } from '../kit/shape.js';
import { ANGLES, FAR, seenAt, STEPS } from './light.js';
import { add, between, dot, mul, unit } from './vec.js';

const ray = (C, sx, sy) => unit(add(add(mul(C.F, C.foc), C.R, sx), C.U, sy));

/* a place by how far it is from the hole, how far round it from you, and which way (0: to the right, a quarter turn: up) */
export const orbit = (C, { r, turn, way }) =>
  mul(add(mul(C.E, Math.cos(turn)), add(mul(C.R1, Math.cos(way)), C.U1, Math.sin(way)), Math.sin(turn)), r);
export const polar = (C, X) => {
  const d = unit(X);
  return {
    r: Math.hypot(...X),
    turn: Math.acos(clamp(dot(d, C.E), -1, 1)),
    way: Math.atan2(dot(d, C.U1), dot(d, C.R1)),
  };
};

/* where light has to come from, r out from the hole, to be seen at that point of the screen; or as near to it as that ray gets */
export function place(C, L, sx, sy, r) {
  const d = ray(C, sx, sy);
  const cos = clamp(dot(d, C.h), -1, 1);
  const n = unit(add(d, C.h, -cos));
  const th = Math.acos(cos);
  const x =
    th > L.edge
      ? 0.5 + 0.5 * Math.cbrt((th - L.edge) / (Math.PI - L.edge))
      : 0.5 - 0.5 * Math.cbrt((L.edge - th) / L.edge);
  const i = clamp(Math.floor(x * (ANGLES - 1)), 0, ANGLES - 2);
  const f = x * (ANGLES - 1) - i;
  const at = (j) => L.U[j * ANGLES + i] * (1 - f) + L.U[j * ANGLES + i + 1] * f;
  let best = 0;
  let u = at(0);
  for (let j = 1; j < STEPS; j++) {
    const v = at(j);
    if (v >= 1 / r) {
      best = j - 1 + (1 / r - u) / (v - u || 1);
      u = 1 / r;
      break;
    }
    if (v < u) break;
    best = j;
    u = v;
  }
  const turn = (best / (STEPS - 1)) * FAR;
  return mul(add(mul(C.E, Math.cos(turn)), n, Math.sin(turn)), 1 / u);
}

/* and back: where on the screen a place is seen, or null when it is behind you */
export function seen(C, L, X) {
  const r = Math.hypot(...X);
  const out = mul(X, 1 / r);
  const cos = clamp(dot(out, C.E), -1, 1);
  const n = unit(add(out, C.E, -cos));
  const th = seenAt(L, r, Math.acos(cos));
  const d = add(mul(C.h, Math.cos(th)), n, Math.sin(th));
  const ahead = dot(d, C.F);
  return ahead < 0.05 ? null : [(dot(d, C.R) / ahead) * C.foc, (dot(d, C.U) / ahead) * C.foc];
}

/* how large a thing has to be there to fill that much of the screen */
export const sized = (C, X, half) => (half * Math.hypot(...add(X, mul(C.E, C.r), -1))) / C.foc;

/* k of the way from A to B, round the hole and not through it */
export function arc(A, B, k) {
  const a = Math.hypot(...A);
  const b = Math.hypot(...B);
  return mul(unit(between(mul(A, 1 / a), mul(B, 1 / b), k)), a + (b - a) * k);
}
/* some places along a line between two others that is pulled a little towards the hole */
export const line = (A, B, count, slack) =>
  Array.from({ length: count }, (_, i) => {
    const k = i / (count - 1);
    return mul(arc(A, B, k), 1 - slack * 4 * k * (1 - k));
  });
