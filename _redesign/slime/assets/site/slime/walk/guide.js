/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dog goes ahead, on the vein that everything follows, with the tide behind him. He stops when we stop, and looks round for us.
// At the end the robot is waiting for him under the spores.
import { clamp, mix, smooth } from '../../kit/shape.js';
import { small, still, pinned, noise } from '../page.js';
import { trip, throwUp } from './trip.js';
import { see } from './lens.js';
import { way, ahead, FOREST, END } from './road.js';
import { frame, head, face, slime, GLASS, GLOW } from './frame.js';

const SIZE = small ? 34 : 50, // his height
  AHEAD = small ? 285 : 330,
  RUN = 420, // the fastest he can go
  VEIN = small ? 9.5 : 12.5; // how high the vein is that he runs on
const YELLOW = slime(0.05),
  ORANGE = slime(0.55),
  RED = slime(1);

const dog = { d: 190, x: 0, v: 0, turn: 0, sit: 1, phase: 0, look: 0, glad: 0, hop: 0, on: false },
  robot = { wave: 0 };
const spot = () => {
  const { d, tide } = trip;
  if (d < 520) return clamp(tide - 110, d + (small ? 175 : 160), d + AHEAD);
  return Math.min(d + AHEAD, END + (small ? 215 : 250));
};
// beside the words at the start, on the way after that, and to the left at the end
const across = (d) =>
  mix(
    way(d) - (small ? 26 : 46) * (1 - smooth(500, 900, d)),
    ahead(d) - (small ? 31 : 64),
    smooth(FOREST, END + 100, d),
  );

export const again = () => Object.assign(dog, { d: 190, v: 0, on: false });
export const lead = (dt) => {
  const want = spot(),
    { t } = trip;
  if (!dog.on || still || pinned || Math.abs(want - dog.d) > 1200)
    Object.assign(dog, { d: want, on: true, v: 0 });
  const gap = want - dog.d,
    v = Math.sign(gap) * Math.min(RUN, Math.max(0, Math.abs(gap) - 14) * 3.4);
  dog.v = mix(dog.v, v, 1 - Math.exp(-dt * 6));
  dog.d += dog.v * dt;
  dog.x = across(dog.d);
  const running = smooth(10, 70, Math.abs(dog.v)),
    ease = (k) => 1 - Math.exp(-dt * k),
    round = pinned || still ? 1 : 0;
  dog.sit = round || mix(dog.sit, running > 0.1 ? 0 : 1, ease(5));
  dog.phase += (dog.v * dt) / (SIZE * 0.19);
  // on his way he looks where he goes; sitting, he turns to us
  dog.turn = mix(dog.turn, running > 0.1 ? (dog.v > 0 ? 0 : 1) : 0.8, round || ease(6));
  dog.look = mix(dog.look, running > 0.1 ? 0 : 0.3 + 0.35 * Math.sin(t * 0.7), round || ease(4));
  dog.hop = Math.max(0, dog.hop - dt * 2.2);
  robot.wave = Math.max(0, robot.wave - dt);
};
const ground = (d) =>
  d > FOREST - 200
    ? mix(VEIN * 0.9, 3, smooth(FOREST - 200, END, d))
    : d < 900
      ? mix(2, VEIN * 0.8, smooth(600, 900, d))
      : VEIN * 0.8;

const drawDog = () => {
  const { t } = trip,
    s = dog.sit,
    r = 1 - s,
    f = dog.phase,
    hop = Math.sin(dog.hop * Math.PI) * 14,
    a = Math.PI * (-0.5 + dog.turn) + (dog.turn > 0.1 ? 0.12 : 0), // away from us is -y
    { out, P, bar, limb, dab } = frame([dog.x, -dog.d, ground(dog.d) + hop], a, SIZE),
    bounce = r * 0.04 * Math.sin(f * 2),
    hip = [mix(-0.25, -0.16, s), 0, mix(0.42, 0.21, s) + bounce],
    sho = [mix(0.18, 0.12, s), 0, mix(0.45, 0.46, s) - bounce],
    wag = Math.sin(t * (dog.glad > t ? 19 : 8)) * 0.12;
  // the tail goes down into the vein behind him
  limb(
    [
      [hip[0] - 0.1, 0, hip[2] + 0.04],
      [hip[0] - 0.24, wag * 0.6, hip[2] + 0.13],
      [hip[0] - 0.38, wag, mix(0.3, 0.2, s)],
      [hip[0] - 0.52, wag * 0.5, 0.07],
      [hip[0] - 0.78, 0, -0.04],
    ],
    0.036,
    YELLOW,
    0.055,
  );
  bar(P(...hip), P(...sho), 0.165, YELLOW);
  dab(hip, 0.18, YELLOW);
  const leg = (x, y, z, back, off) => {
    const q = f + off,
      fx = x + r * 0.2 * Math.cos(q) + (back && s > 0.5 ? 0.22 : 0.02),
      fz = 0.05 + r * Math.max(0, Math.sin(q)) * 0.15;
    limb(
      [
        [x, y, z],
        [(x + fx) / 2 + (back ? -0.04 : 0.03), y, (z + fz) / 2],
        [fx, y, fz],
      ],
      0.064,
      YELLOW,
      0.052,
    );
    limb(
      [
        [fx, y, fz],
        [fx + 0.06, y, fz - 0.005],
      ],
      0.055,
      YELLOW,
    );
  };
  leg(hip[0], 0.13, hip[2] - 0.05, true, 0);
  leg(hip[0] + 0.03, -0.13, hip[2] - 0.05, true, 0.7);
  leg(sho[0], 0.09, sho[2] - 0.1, false, 3);
  leg(sho[0] + 0.03, -0.09, sho[2] - 0.1, false, 3.6);
  for (const e of [-1, 1]) {
    limb(
      [
        [hip[0] - 0.05, e * 0.185, hip[2]],
        [hip[0] + 0.05, e * 0.185, hip[2]],
      ],
      0.022,
      ORANGE,
    );
    limb(
      [
        [hip[0], e * 0.185, hip[2] - 0.05],
        [hip[0], e * 0.185, hip[2] + 0.05],
      ],
      0.022,
      ORANGE,
    );
  }
  const neck = [sho[0] + 0.12, 0, sho[2] + mix(0.2, 0.24, s)];
  bar(P(sho[0] + 0.02, 0, sho[2] + 0.04), P(...neck), 0.105, YELLOW);
  const c = [mix(sho[0], neck[0], 0.6), 0, mix(sho[2], neck[2], 0.6)];
  limb(
    [
      [c[0], -0.075, c[2]],
      [c[0] + 0.02, 0.075, c[2]],
    ],
    0.075,
    RED,
  );
  const H = head(P, [neck[0] + 0.05, 0, neck[2] + 0.13], dog.look, r * -0.1);
  bar(H(-0.05, 0, 0.01), H(0.05, 0, 0), 0.19, YELLOW);
  bar(H(0.14, 0, -0.085), H(0.21, 0, -0.09), 0.09, YELLOW);
  bar(H(0.3, 0, -0.055), H(0.3, 0, -0.055), 0.034, RED);
  bar(H(-0.03, 0, 0.16), H(-0.05, 0, 0.28), 0.017, YELLOW);
  bar(H(-0.05, 0, 0.3), H(-0.05, 0, 0.3), 0.04, RED);
  const flap = r * 0.5 + dog.hop;
  bar(H(-0.04, 0.15, 0.12), H(-0.07, 0.22 + flap * 0.06, 0.03), 0.055, ORANGE);
  bar(H(-0.07, 0.22 + flap * 0.06, 0.03), H(-0.08, 0.23 + flap * 0.12, -0.1 + flap * 0.1), 0.068, ORANGE);
  face(bar, H, {
    ahead: 0.235,
    up: 0.045,
    w: 0.15,
    h: 0.1,
    gap: 0.058,
    tall: 0.085,
    r: 0.022,
    shut: !still && (t * 0.23) % 1 < 0.03,
    glad: dog.glad > t,
  });
  return out;
};
const STAND = END + (small ? 245 : 285), // where the robot stands: along, and across
  HOME = [ahead(STAND) + (small ? 18 : 47), -STAND];
const drawRobot = () => {
  const { t } = trip,
    s = SIZE * 1.55,
    at = [...HOME, 2],
    { out, P, bar, limb, dab } = frame(at, Math.PI * 0.5 + 0.2, s),
    w = smooth(0, 0.3, robot.wave) * (0.8 + 0.2 * Math.sin(t * 10)),
    breath = Math.sin(t * 1.8) * 0.01;
  for (const e of [-1, 1]) {
    limb(
      [
        [0, e * 0.1, 0.2],
        [0, e * 0.11, 0.07],
      ],
      0.066,
      slime(0.7),
    );
    limb(
      [
        [0, e * 0.11, 0.045],
        [0.09, e * 0.13, 0.045],
      ],
      0.055,
      ORANGE,
    );
  }
  bar(P(0, 0, 0.36), P(0, 0, 0.25), 0.18, ORANGE);
  bar(P(0.09, 0, 0.27), P(0.09, 0, 0.26), 0.11, YELLOW);
  // one arm holds the mug, the other waves
  limb(
    [
      [0.02, -0.17, 0.4],
      [0.1, -0.27, 0.28],
      [0.24, -0.24, 0.32],
    ],
    0.05,
    slime(0.7),
  );
  bar(P(0.32, -0.25, 0.3), P(0.32, -0.25, 0.39), 0.09, YELLOW);
  limb(
    [
      [0.32, -0.33, 0.4],
      [0.32, -0.41, 0.36],
      [0.32, -0.34, 0.27],
    ],
    0.018,
    YELLOW,
  );
  dab([0.32, -0.25, 0.425], 0.078, GLASS);
  for (const [x, y, z] of [
    [0.35, -0.29, 0.5],
    [0.36, -0.22, 0.51],
    [0.29, -0.25, 0.53],
  ])
    bar(P(x, y, z), P(x + 0.02, y + 0.03, z + 0.02), 0.025, GLOW);
  limb(
    [
      [0.02, 0.17, 0.4],
      [0.04, mix(0.28, 0.4, w), mix(0.3, 0.42, w)],
      [0.06, mix(0.28, 0.46, w), mix(0.18, 0.62, w)],
    ],
    0.05,
    slime(0.7),
  );
  dab([0.06, mix(0.28, 0.46, w), mix(0.16, 0.65, w)], 0.06, ORANGE);
  const H = head(P, [0.02, 0, 0.7 + breath], 0.2 * Math.sin(t * 0.5) - 0.1, 0.06);
  bar(H(0, -0.16, 0), H(0, 0.16, 0), 0.25, ORANGE);
  for (const e of [-1, 1]) bar(H(0, e * 0.4, 0), H(0, e * 0.43, 0), 0.085, slime(0.75));
  bar(H(0, 0.02, 0.2), H(0, 0.06, 0.34), 0.022, ORANGE);
  bar(H(0, 0.06, 0.34), H(0, -0.01, 0.43), 0.019, ORANGE);
  bar(H(0, -0.03, 0.45), H(0, -0.03, 0.45), 0.05, RED);
  face(bar, H, {
    ahead: 0.2,
    up: -0.005,
    w: 0.32,
    h: 0.175,
    gap: 0.11,
    tall: 0.13,
    r: 0.034,
    shut: !still && (t * 0.19) % 1 < 0.026,
    glad: robot.wave > 0,
  });
  return out;
};
export const bars = () => {
  const { d, q } = trip;
  if (q < 0.5) return [];
  const out = drawDog();
  return d > END - 420 ? out.concat(drawRobot()) : out;
};
const under = (p, x, y, s) => p[2] > 0 && Math.hypot(p[0] - x, p[1] - y) < (s * trip.cam.f) / p[2];
// true when a finger was on one of them
export const touch = (x, y) => {
  const { t, d } = trip;
  if (under(see([dog.x, -dog.d, ground(dog.d) + SIZE * 0.5]), x, y, SIZE * 0.7)) {
    dog.glad = t + 2;
    dog.hop = 1;
    noise('bark');
    throwUp(dog.x, dog.d, 10, {
      n: 10,
      fast: [70],
      up: [20, 70],
      big: [1, 2],
      life: [0.5, 0.4],
      ink: [1, 0.72, 0.1],
    });
    return true;
  }
  if (d > END - 420 && under(see([...HOME, SIZE * 0.8]), x, y, SIZE)) {
    robot.wave = 2;
    noise('hello');
    return true;
  }
  return false;
};
