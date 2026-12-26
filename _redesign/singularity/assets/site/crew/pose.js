/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a body needs whatever it is: joints that follow a hand, and one pose that turns into the next.
import { clamp } from '../kit/shape.js';
import { add, cross, dot, mul, RX, RY, RZ, times, unit } from '../space/vec.js';

/* where the elbow goes when a limb of two equal parts (each `part` long) reaches from a to b, bent towards `to`. A place too far away is brought near */
export function reach(a, b, part, to) {
  let v = add(b, a, -1);
  const long = Math.hypot(...v) || 1e-6;
  const most = part * 1.98;
  if (long > most) {
    v = mul(v, most / long);
    b = add(a, v);
  }
  const l = Math.min(long, most);
  const along = mul(v, 1 / l);
  const out = unit(add(to, along, -dot(to, along)));
  return [add(add(a, v, 0.5), out, Math.sqrt(Math.max(0, part * part - (l * l) / 4))), b];
}

/* turned to the side, tipped forward, leaning */
export const turned = (yaw, pitch, roll) => times(RY(yaw), times(RX(pitch), RZ(roll)));
export const sideways = (a) => cross(a, [0, 1, 0]);

/* a pose is a plain list of numbers and places. Every number goes its own way to the next pose, soon but never at once */
export function ease(pose, want, dt, pace = 7) {
  const k = 1 - Math.exp(-clamp(dt, 0, 0.1) * pace);
  for (const [name, v] of Object.entries(want)) {
    const has = pose[name];
    if (has === undefined) pose[name] = Array.isArray(v) ? [...v] : v;
    else if (Array.isArray(v)) v.forEach((x, i) => (has[i] += (x - has[i]) * k));
    else pose[name] = has + (v - has) * k;
  }
  return pose;
}

/* now and then a blink: 1 is open, 0 is shut */
export const blink = (t, seed) => {
  const a = (t + seed) % 4.3;
  const b = (t + seed * 2) % 7.1;
  return Math.min(1, Math.abs(a - 2) / 0.09, Math.abs(b - 3) / 0.09);
};
