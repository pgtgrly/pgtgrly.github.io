/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the two of them get up to, round and round: the dog sees the spark on the tail and goes after it, which sets the line humming;
// the robot notices, lifts a fist and thumps the line; a jolt runs along it, and it is still again. A visitor can start any part of it.
import { TAU, clamp, smooth } from './kit/shape.js';

const LOOK = 4.2,
  CHASE = 4.8,
  DIZZY = 7.6,
  WORRY = 7.3,
  LIFT = 8.2,
  THUMP = 8.75,
  OVER = 15;
export const story = (s, w, idle) => {
  s.clock ??= 1;
  if (idle) {
    const was = s.clock;
    s.clock = (was + w.dt) % OVER;
    const past = (at) => was < at && s.clock >= at;
    if (past(CHASE)) w.noise('bark', { gain: 0.6 });
    if (past(CHASE + 0.6)) w.noise('hum');
  }
  s.jolt = (s.jolt ?? 9) + w.dt;
  if (s.clock >= THUMP && s.thumped !== true) {
    s.thumped = true;
    if (s.clock < THUMP + 0.3) thump(s, w);
  }
  if (s.clock < THUMP) s.thumped = false;
};
const thump = (s, w) => {
  s.jolt = 0;
  w.noise('thump');
};
export const chase = (s, w) => {
  if (s.clock > LOOK && s.clock < DIZZY + 0.6) return;
  s.clock = LOOK;
};
export const fist = (s) => {
  if (s.clock > LIFT && s.clock < THUMP + 0.5) return;
  s.clock = LIFT;
};
// where everyone is in it, as the poses need it
export const poses = (s, w) => {
  const c = s.clock,
    lit = s.state === 'lit' ? clamp(s.when / s.burn) : 0,
    round = smooth(0, 1, clamp((c - CHASE) / (DIZZY - CHASE)));
  return {
    turn: round * TAU * 3,
    curl: Math.sin(clamp((c - CHASE + 0.2) / (DIZZY - CHASE + 0.3)) * Math.PI) ** 0.5 || 0,
    back: smooth(LOOK, LOOK + 0.35, c) * (1 - smooth(CHASE, CHASE + 0.3, c)) + (lit > 0 && lit < 0.2 ? 1 : 0),
    run: Math.max(
      smooth(CHASE, CHASE + 0.4, c) * (1 - smooth(DIZZY - 0.5, DIZZY, c)),
      lit ? 1 : 0,
      s.pounce || 0,
    ),
    sway: smooth(DIZZY - 0.1, DIZZY + 0.1, c) * (1 - smooth(DIZZY + 0.9, DIZZY + 1.6, c)),
    wag: clamp(
      0.35 +
        0.65 * smooth(LOOK - 0.8, LOOK, c) * (1 - smooth(DIZZY - 0.3, DIZZY, c)) +
        (s.near || 0) * 0.65 +
        lit,
    ),
    hum: lit ? 0 : smooth(CHASE + 0.6, WORRY + 0.6, c) * (1 - smooth(THUMP, THUMP + 0.12, c)),
    left: lit ? 1 : smooth(LIFT, LIFT + 0.35, c) * (1 - smooth(THUMP - 0.08, THUMP, c)),
    right: lit ? 1 : 0,
    crouch: c > THUMP && c < THUMP + 0.4 ? 1 : 0,
    face: lit
      ? 'wide'
      : c > THUMP + 0.4 && c < THUMP + 2.6
        ? 'glad'
        : c > WORRY && c < THUMP
          ? 'wide'
          : (w.t * 0.31) % 1 > 0.965
            ? 'shut'
            : 'calm',
    down: c > WORRY && c < LIFT ? -1 : 0,
  };
};
