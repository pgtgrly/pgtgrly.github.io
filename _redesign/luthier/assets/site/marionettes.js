/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two carved players at the tuning bench. The brass pegs give the
// hands their position; the shoulder and wrist determine the elbows.
import { sin, cos, atan2, hypot, max, clip, place, line, brush, wash, bloom, oval } from './paintbox.js';
import {
  wood,
  pearl,
  metal,
  black,
  screw,
  reed,
  fill,
  bark,
  wine,
  flax,
  honey,
  gold,
  lake,
  milk,
  ebony,
} from './tonewood.js';

function wire(c, path, thickness, col) {
  line(c, path, ebony, thickness + 4.5);
  line(c, path, col, thickness);
  line(c, path, flax, thickness * 0.25);
}
function auricle(c) {
  const shape = 'M-19-24Q19-48 42-18C59 20 88 28 77 93C72 138 28 161 2 125C-24 84-45 27-19-24Z';
  wood(c, shape, -41, -39, 124, 181, 'teal', 0.49);
  line(c, shape, ebony, 4.6);
  line(c, 'M-14 33Q-4 93 24 111Q58 141 69 74', lake, 7);
  line(c, 'M-18-4Q-17 71 39 100M-9 64Q12 85 27 80M-12 30Q12 64 27 59', gold, 2);
  screw(c, 3, 1, 17);
}
function fox(c) {
  const shape = 'M-119 8C-132-88-71-129-16-133C66-143 117-85 120-7Q120 82 34 93Q-89 124-119 8Z';
  brush(c, shape, pearl(c, -103, -147, 195, 208), bark, 6);
  const shadow = 'M-109-41Q-80-124-1-121Q68-129 106-42Q32-105-26-94Q-72-90-109-41Z';
  brush(c, shadow, '#7b321729');
  const screen = 'M-113 6Q-113-63-73-68Q-21-81 30-67Q61-48 39-7L23 21Q-11 31-87 29Q-104 27-113 6Z';
  wood(c, screen, -117, -74, 178, 108, 'teal', 0.21);
  line(c, screen, ebony, 7);
  line(c, 'M-96-27Q-75-65-32-59', milk, 4);
  const snout = 'M-153 37Q-150-3-88 3Q-17 5 10 29Q28 55 6 78Q-45 116-112 89Q-158 72-153 37Z';
  brush(c, snout, pearl(c, -131, 1, 158, 76), bark, 6);
  line(c, 'M-125 49Q-123 76-84 63Q-52 87-37 49', wine, 4.4);
  brush(c, 'M-161 24Q-129-1-103 17Q-85 29-120 48Q-143 63-161 36Z', black(c, -156, 0, 53, 0), ebony, 5);
  oval(c, -137, 23, 12, 6, milk, -0.27);
  for (const [x, y] of [
    [-86, 29],
    [-69, 40],
    [-44, 29],
  ])
    reed(c, x, y, 4, '#b18b60');
  for (let j = 0; j < 6; j++) {
    const x = 9 * j + 50;
    line(c, `M${x}-45q-6 37 8 69`, '#58331d52', 2.4);
  }
}
function windUp(c) {
  wire(c, 'M-65-99L-94-148L-47-191', 10, metal(c, -94, 0, 49, 0));
  reed(c, -48, -193, 20, ebony);
  reed(c, -48, -193, 17, bloom(c, -53, -202, 25, flax, '#fd8036', wine));
  reed(c, -54, -202, 6, milk);
  for (const x of [-124, 133]) {
    oval(c, x, -3, 27, 52, metal(c, 0, -41, 0, 95), 0, bark, 5);
    screw(c, x, -3, 13);
  }
  const head = 'M-128 0C-132-89-75-121-9-125C65-133 136-91 137-13C147 116 72 117 7 120Q-122 132-128 0Z';
  wood(c, head, -138, -131, 283, 256, 'maple', 0.67, true);
  line(c, head, bark, 6);
  line(c, 'M-102-64Q-49-137 44-106M-11 111Q102 120 123 22', flax, 5);
  const pane = 'M-98-29C-76-74 55-95 104-47Q131-3 105 35Q75 74-46 58Q-111 52-98-29Z';
  brush(c, pane, wash(c, -90, -57, 118, 62, '#395158', '#181419', '#10141b', '#4b4732'), ebony, 9);
  line(c, pane, metal(c, -94, 0, 204, 0), 4);
  line(c, 'M-87-32Q-71-55-34-55M71 43Q131 18 101-22', milk, 4.2);
  for (let j = 0; j < 5; j++) oval(c, 14 + 13 * (j - 2), 85, 4.4, 7.9, ebony, j * 0.07 - 0.17);
  screw(c, -105, 39, 9);
  screw(c, 111, 52, 9);
  // A tiny pencil ready behind the right ear.
  place(c, 133, -57, 0.25, 0.93, () => {
    fill(c, -7, -81, 15, 119, wine);
    fill(c, -3, -81, 5, 119, gold);
    brush(c, 'M-7-80L0-109 8-80Z', flax, bark, 2);
    brush(c, 'M-3-99L0-110 4-99Z', ebony);
  });
}
function smock(c, dog) {
  const path = 'M-58-68Q-108-39-89 18L-98 93L-1 110L94 93L89 34Q102-40 61-68Z';
  wood(c, path, -104, -68, 201, 185, dog ? 'teal' : 'nut', 0.82);
  line(c, path, ebony, 5);
  line(c, 'M-46-54L-43 23Q1 43 42 20L47-58M-48 28L-62 104M44 27L57 98', flax, 6);
  line(c, 'M-88 71Q-38 89 0 86Q37 89 88 71', metal(c, -86, 0, 153, 0), 6);
  for (const s of [-1, 1]) {
    screw(c, s * 41, 17, 11);
    oval(
      c,
      s * 57,
      107,
      48,
      23,
      dog ? pearl(c, -83, 0, 143, 0) : metal(c, -42, -9, 84, 16),
      -0.103 * s,
      bark,
      5,
    );
  }
  if (dog) {
    brush(
      c,
      'M-78-37Q-3-8 80-34L83-61Q2-29-81-67Z',
      wash(c, -87, -9, 164, 0, '#a53415', '#ff7e22', '#ffa029', '#cf4816'),
      bark,
      4,
    );
    oval(c, -29, -18, 17, 22, metal(c, -43, -11, 34, 0), 0, bark, 4);
  }
}
function penguin(c) {
  const body = 'M-68 39Q-88-34-45-65Q-4-93 41-63Q83-31 61 53Q40 86 0 86Q-52 86-68 39Z';
  wood(c, body, -83, -81, 162, 172, 'ebony', 0.42);
  line(c, body, ebony, 5);
  brush(c, 'M-55 5Q-47-53 0-33Q39-59 50-6Q58 53 9 64Q-48 72-55 5Z', pearl(c, -41, -39, 67, 88), bark, 4);
  for (const s of [-1, 1]) {
    oval(c, s * 23, -7, 6.5, 12, ebony);
    oval(c, s * 31, 70, 21, 12, honey, 0.13 * s, ebony, 3);
  }
  brush(c, 'M-18 9L17 6L1 28Z', gold, bark, 3);
  line(c, 'M-78-34Q-11-111 71-42', metal(c, -63, 0, 122, 0), 7);
  for (const x of [-67, 64]) oval(c, x, -4, 14, 32, lake, 0.05, bark, 4);
}
function elbow(c, x, y, X, Y, r, ink) {
  const dx = X - x,
    dy = Y - y,
    m = hypot(dx, dy);
  place(c, x, y, atan2(dy, dx), 1, () => {
    oval(c, m / 2, 0, m * 0.659, r, ink, 0, ebony, 4.5);
    fill(c, m * 0.52, -r + 4, m * 0.26, 3, '#fff2bc71');
  });
  screw(c, x, y, r * 0.59);
}
function arm(c, x, y, X, Y, sign) {
  const dx = X - x,
    dy = Y - y;
  const m = max(1, hypot(dx, dy));
  const elbowRise = Math.sqrt(max(1, 73 ** 2 - m ** 2 * 0.25));
  const u = (x + X) * 0.5 + (dy / m) * sign * elbowRise;
  const v = (y + Y) * 0.5 - (dx / m) * sign * elbowRise;
  elbow(c, x, y, u, v, 27, sign === 1 ? lake : '#9f552e');
  elbow(c, u, v, X, Y, 25, sign === 1 ? milk : gold);
  for (let j = -1; j <= 1; j++) oval(c, X + j * 16, Y + 5 - 6 * j * j, 13, 19, milk, -0.18 * sign, bark, 3);
  screw(c, u, v, 16);
}
export function players(stock) {
  const bot = stock(368, 368, windUp, 183, 227);
  const dog = stock(316, 278, fox, 173, 155);
  const ear = stock(151, 219, auricle, 51, 48);
  const jacket = stock(232, 218, (c) => smock(c, false), 116, 79);
  const vest = stock(232, 218, (c) => smock(c, true), 116, 79);
  const helper = stock(186, 185, penguin);
  const tail = stock(
    161,
    187,
    (c) => {
      wire(c, 'M3 6L51-26L28-86L87-117L113-81', 9, metal(c, 0, 0, 111, 0));
      screw(c, 112, -81, 14);
    },
    14,
    153,
  );
  return (c, t, guest, turn, dy, pulse) => {
    const bounce = sin(t * 2.17);
    place(c, -441, 117, 0, 1, () => {
      jacket(c);
      place(c, 1, -177 + bounce * 9, 0.164 + 0.136 * bounce + 0.14 * pulse, 0.94, () => {
        bot(c);
        const eye = 1 - 0.92 * clip((sin(2.37 * t) - 0.971) / 0.029);
        oval(c, -18, -6, 17, 38 * eye, milk);
        oval(c, 54, -10, 17, 38 * eye, milk);
      });
    });
    place(c, 441, 117, 0, 1, () => {
      tail(c, 64, 24, 0.23 * sin(t * 3.74) + 0.36 * pulse, 0.78);
      vest(c);
      place(c, 11, -174 - bounce * 7, -0.152 + 0.069 * bounce - 0.184 * pulse, 0.94, () => {
        dog(c);
        ear(c, 58, -59, 0.28 * sin(t * 2.98) + 0.195 * pulse, 1);
        const eye = 1 - 0.88 * clip((sin(t * 1.72) - 0.985) / 0.015);
        oval(c, -68, -28, 10, 19 * eye, milk);
        oval(c, -2, -27, 10, 19 * eye, milk);
      });
    });
    for (const s of [-1, 1]) {
      arm(c, s * 371, 93, s * (284 + 26 * cos(turn)), 39 + dy, s);
    }
    if (guest === 'fizz') helper(c, 0, -321 - pulse * 7, -0.106 + 0.15 * sin(2.6 * t), 0.87);
  };
}
