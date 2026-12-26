/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the camera is: at a stop, on the road behind the ball, or where a player stands.
import { camera } from './view.js';
import { mix, smooth } from './sums.js';

const { PI, atan, cos, hypot, max, sin, tan } = Math;
const NUMBERS = ['far', 'down', 'turn', 'tall', 'strength'];
const none = [0, 0];

const between = (a, b, t) => {
  const out = {
    at: a.at.map((v, i) => mix(v, b.at[i], t)),
    shift: (a.shift ?? none).map((v, i) => mix(v, (b.shift ?? none)[i], t)),
  };
  for (const n of NUMBERS) out[n] = mix(a[n], b[n], t);
  return out;
};

// a pose from stops.js, as a camera. shape: what the window should be like; a narrower one steps back until everything fits
export function stand(pose, shape, push = 0) {
  const { at, far, down, turn, shift = none } = pose;
  const aspect = innerWidth / innerHeight;
  const fit = max(1, shape / aspect);
  const tall = 2 * atan(tan((pose.tall * PI) / 360) * fit);
  const [a, b] = [(down * PI) / 180, (turn * PI) / 180];
  const eye = [at[0] + far * cos(a) * sin(b), at[1] + far * sin(a), at[2] + far * cos(a) * cos(b)];
  const view = camera(eye, at, tall, aspect, {
    near: far * 0.06,
    far: far * 1.6 + 60,
    shift: [shift[0] + push * 0.012, shift[1]],
  });
  return { view, tall };
}

// i, road: from stop i so far to the next; ball: where it is; play: 0 to 1, how much of the player's view
export function pose(plan, i, road, ball, playing, play) {
  const next = plan[Math.min(plan.length - 1, i + 1)];
  let out = between(plan[i], next, smooth(0.02, 0.98, road));
  // on the road the camera leans after the ball and comes closer
  const chase = i < plan.length - 1 ? sin(PI * road) : 0;
  const lean = chase * 0.62;
  out.at = out.at.map((v, k) => mix(v, ball[k], lean));
  out.far *= 1 - 0.3 * lean;
  out.shift = out.shift.map((v) => v * (1 - chase * 0.8));
  if (play > 0.001) {
    const p = {
      ...playing,
      at: [playing.at[0] + ball[0] * 0.05, playing.at[1], playing.at[2] + ball[2] * 0.09],
    };
    out = between(out, p, smooth(0, 1, play));
  }
  out.close = chase * (1 - play); // how much of the sharpness belongs to the ball
  return out;
}
export const away = (view, p) => hypot(...p.map((v, i) => v - view.eye[i]));
