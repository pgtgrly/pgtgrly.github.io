/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the kite with the name is: how far down the page somebody is, and how long ago they came. It begins with a dive that is
// caught by one tug. After that it flies in front of the eye all the way, so there is always something to follow.
import { clip, ease, mix, sin, cos, PI, TAU } from './paintbox.js';

const { exp } = Math;

export const HALF = 1.8; // metres, from its middle to its nose
export const CAUGHT = 1.05; // seconds after somebody came: the tug that stops it
const DIVE = 0.22,
  UP = 1.25; // seconds that it takes to climb to where it belongs
// [u, across, up (-1 to 1 in the picture), how many times as far away as at the beginning, roll in turns, nose away from the eye]
const WAY = [
  [0, 0, 0.27, 1, 0, 0.16],
  [0.14, 0.06, 0.3, 1.5, 0.03, 0.3],
  [0.34, 0.16, 0.34, 3.6, 0.06, 0.45],
  [0.54, 0.05, 0.02, 3.2, 0.42, 0.5],
  [0.76, -0.1, -0.12, 4.4, 0.52, 0.5],
  [0.92, 0.2, 0.4, 6, 0.9, 0.4],
  [1, 0.66, 0.7, 7.2, 1, 0.3],
  [1.3, 0.2, 0.55, 6, 1.06, 0.3],
  [1.7, 0.45, 0.5, 6.4, 0.94, 0.3],
  [2, 0.62, 0.72, 7.2, 1, 0.3],
  [2.4, 0.1, 0.62, 7, 1.05, 0.3],
  [2.7, 0.3, 0.66, 8, 0.95, 0.3],
  [3, 0.64, 0.7, 7.6, 1, 0.3],
  [3.4, 0.2, 0.62, 9, 1.04, 0.3],
  [4, 0.7, 0.88, 10, 1, 0.3],
];
const at = (u, n) => {
  let i = 0;
  while (i < WAY.length - 2 && u > WAY[i + 1][0]) i++;
  return mix(WAY[i][n], WAY[i + 1][n], ease((u - WAY[i][0]) / (WAY[i + 1][0] - WAY[i][0])));
};

// `eye`: the camera as it stands. `now`: seconds that pass, for the wind. Gives what namekite.js wants, and where the string ends
// where the hand is, at the lower edge or, when words are there, at the right one
export const hand = (u, tall) => {
  const near = Math.min(1, ...[1, 2, 3].map((n) => Math.abs(u - n) / 0.3)),
    k = u > 3.4 ? 0 : 1 - ease(near);
  return [mix(tall ? 0.5 : 0.24, 1.08, k), mix(-1.12, tall ? -0.42 : -0.9, k), 0.9];
};

// `room`: [middle, half of the height] of what the menu and the words leave free at the beginning, from -1 to 1
export function flight({ u, t, now, eye, wide, aspect = 0.5, jump = 0, calm, room }) {
  // it fills the window from side to side, or as much of its height as the words leave free
  const near = Math.max(
      HALF / (0.94 * eye.across),
      HALF / (Math.min(room[1], mix(0.44, 0.66, wide)) * eye.high),
    ),
    free = calm ? 0 : 1;
  let x = at(u, 1),
    y = Math.max(at(u, 2) + wide * 0.03 * (1 - ease(u * 4)), room[0] * (1 - ease(u * 5))),
    far = near * at(u, 3),
    roll = at(u, 4) * TAU,
    nod = at(u, 5),
    yaw = 0,
    billow = 0.45,
    shake = 0.25;
  // in a wide window the talks hang on the right, where it would be hidden
  const aside = wide * ease(1 - Math.abs(u - 2) / 0.25);
  x -= 0.55 * aside;
  y += 0.07 * aside;
  // the wind
  const w = free * (1 - 0.4 * ease(u * 3));
  x += w * (0.018 * sin(now * 0.9) + 0.01 * sin(now * 2.1 + 1));
  y += w * (0.012 * sin(now * 1.3 + 2) + 0.05 * jump);
  roll += w * (0.045 * sin(now * 0.9 + 0.8) + 0.02 * sin(now * 2.6));
  yaw += w * 0.14 * sin(now * 0.7 + 1.9);
  nod += w * 0.05 * sin(now * 1.7) + 0.22 * jump;
  billow += w * 0.25 * sin(now * 1.9) + 0.9 * jump;
  shake += 0.8 * jump;
  if (t < 5 && u < 0.5) {
    if (t < CAUGHT) {
      // far up, beside the sun, where the loader let it rise to, it loses the wind and comes down, spinning, towards the eye
      const k = clip((t - DIVE) / (CAUGHT - DIVE)),
        fast = k * k * (0.35 + 0.65 * k),
        high = 90,
        deep = near * 0.36;
      far = 1 / mix(1 / high, 1 / deep, fast);
      x = mix(0.194 / aspect + 0.02 * sin(t * 30), -0.04, ease(k)) + 0.42 * sin(k * PI) * (1 - k);
      y = mix(0.56, -0.06, k * k);
      roll = 0.5 * sin(t * 26) * (1 - k) + k * k * TAU * 2.42;
      nod = mix(0.3, -0.25, k);
      yaw = 0.7 * sin(k * 9);
      shake = 1;
      billow = 0.2;
    } else {
      // the string is tight: it stands still in the air for a moment, fills with wind, and climbs
      const s = t - CAUGHT,
        k = clip((s - 0.1) / UP),
        spring = exp(-s * 3.1);
      far = mix(near * 0.36, far, 1 - (1 - k) ** 3) * (1 + 0.1 * spring * sin(s * 9) * k);
      x = mix(-0.04, x, ease(k)) + 0.05 * spring * sin(s * 11);
      y = mix(-0.06, y, ease(k * 1.2)) + 0.06 * spring * sin(s * 7.5);
      roll += 0.42 * TAU * exp(-s * 5.2) * cos(s * 9) + 0.12 * spring * sin(s * 12);
      nod += -0.42 * exp(-s * 4) + 0.35 * spring * sin(s * 8);
      yaw += 0.3 * spring * sin(s * 10);
      billow += 2.2 * exp(-s * 3) * Math.min(1, s * 12);
      shake += 1.2 * exp(-s * 2.4);
    }
  }
  return { x, y, far, half1: HALF, roll, nod, yaw, billow, shake, mid: eye.place(x, y, far) };
}

// Between the first and the second stop: a red kite, as wide as the window, cuts in front of the eye, its string saws through
// another one's, and that one falls like a leaf. Gives both as kites.js wants them, and their strings: from, to, dice, slack.
export function duel(u, now, eye) {
  if (u < 1.1 || u > 1.97) return null;
  const k = clip((u - 1.12) / 0.34),
    cut = clip((u - 1.46) / 0.46);
  const from = (x, y, far) => eye.place(x, y, far),
    nose = (a) => eye.right.map((v, i) => v * sin(a) + eye.up[i] * cos(a));
  // red comes from the left behind the eye's shoulder, goes round the other one, and leaves upwards
  const a = -0.6 + k * 4.6,
    red = from(mix(-2.1, 0.15, ease(k * 1.5)) + 0.45 * sin(a) * k + cut * 1.6, mix(0.5, 0.36, k) + 0.3 * cos(a * 1.2) * k + cut * 0.7, mix(1.9, 7, ease(k * 1.2)) + cut * 4),
    redNose = 1.75 - k * 2.4 + 0.12 * sin(now * 3) - cut * 0.4;
  const fall = cut * cut * (0.4 + 0.6 * cut),
    swing = sin(cut * 15 + now * 0.4) * clip(cut * 3),
    blue = from(mix(0.2, -0.1, k) + 0.05 * sin(now * 1.3) + swing * 0.34 * (1 - cut * 0.3), mix(0.62, 0.42, k) - fall * 1.35 + 0.07 * Math.abs(swing), mix(9, 7.4, k) + cut * 5),
    blueNose = 0.2 * sin(now * 1.7) + swing * 1.25 + cut * 5;
  const low = from(-0.5, -1.5, 14),
    mine = from(1.1, -1.5, 9),
    // a kite without a string turns its face away from everybody
    looks = cut > 0 ? blue.map((v, i) => v - eye.front[i] * 4 + eye.up[i] * 7 * swing + eye.right[i] * 3 * cos(now + cut * 9)) : mine;
  return {
    kites: [
      [...red, 0.62, nose(redNose), 0.7555, low],
      [...blue, 0.6, nose(blueNose), 0.624, looks],
    ],
    strings: [
      [low, red, 0.3, 0.02],
      cut > 0 ? [blue.map((v, i) => v + eye.right[i] * -swing * 1.5 - (i === 1 ? 2.6 : 0)), blue, 0.8, 0.5] : [mine, blue, 0.8, 0.01],
    ],
    cut,
  };
}; // prettier-ignore
