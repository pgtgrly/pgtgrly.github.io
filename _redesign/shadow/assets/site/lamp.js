/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The flame: a tap brings it to a new place. When nobody does, it wanders over the company by itself, and it is never quite still.
import { clamp, mix } from './kit/shape.js';

const FAR = 7, // how far the lamp hangs behind the cloth, in units of the stage
  CLOSE = 4.1, // and how far when it comes close
  PATIENCE = 7; // seconds without a visitor before it wanders

export const lamp = () => ({
  x: 0,
  y: 0.6,
  D: FAR,
  gx: 0,
  gy: 0.6,
  until: 0,
  out: 0,
  glow: 1.5,
  flicker: [1, 0, 0],
});

/** act: the one on stage. It may say how high the lamp should hang, and how brightly it burns. */
export function moveLamp(w, dt, act) {
  const P = w.lamp,
    { S, t } = w;
  if (!w.tap || t - w.tap.at > PATIENCE) {
    P.gx = mix(-1, 1, 0.5 + 0.5 * Math.sin(t * 0.23)) * Math.min(2.4, S.w * 0.22) + S.cx * 0.8;
    P.gy = (act.lamp?.(w, act.made) ?? 0.9) + Math.sin(t * 0.31) * 0.7;
  }
  const k = Math.min(1, dt * 5.5);
  P.x += (P.gx - P.x) * k;
  P.y += (clamp(P.gy, -3.4, 4.4) - P.y) * k;
  P.D += (mix(FAR, CLOSE, w.tap ? clamp(1 - (t - w.tap.at) / 0.9) : 0) - P.D) * Math.min(1, dt * 4);
  P.glow += ((act.glow ?? 1) - P.glow) * Math.min(1, dt * 2);
  const f = 0.5 + 0.5 * Math.sin(t * 11.3 + Math.sin(t * 7.1) * 2),
    g = Math.sin(t * 23.7 + 1.3) * 0.5 + Math.sin(t * 3.1);
  P.flicker = [
    clamp((1 - P.out) * (0.96 + 0.035 * f + 0.025 * g) * P.glow, 0, 2.4),
    g * 0.035 + (P.gx - P.x) * 0.02,
    f,
  ];
}
/** What light.js wants to know: where the flame is, how far behind the cloth, how wide. */
export const flame = ({ x, y, D, flicker }) => [x + flicker[1], y, D, 0.15 + 0.03 * flicker[2]];
