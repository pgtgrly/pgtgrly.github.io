/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two maintenance robots on the observation platform. The eyes are
// lights behind a curved screen, the joints turn with the hand cranks.
import { PI, sin, cos, clip, max, mix } from './paintbox.js';
import { mount, place, stay } from './rig.js';
import { bronze, shadow, steel, ceramic, flare } from './solids.js';
const orange = 0xff6214,
  apricot = 0xff9b23,
  teal = 0x065065,
  night = 0x031229,
  pearl = 0xfff5d2,
  cool = 0xabffff;
function face(d, p, dog, t, focus) {
  const enamel = dog ? pearl : orange;
  const wide = dog ? 265 : 328,
    high = dog ? 218 : 271;
  const h = mount(p, 0, 0, 0, wide / 328);
  place(d.ball, h, enamel, 0, 0, 0, 328, (high * 328) / wide, 255);
  for (const side of [-1, 1]) {
    const edge = mount(h, side * 147, 0, -7, 1, 0, PI * 0.5 * side);
    place(d.hub, edge, shadow, 0, 0, 0, 132, 132, 34);
    place(d.hub, edge, dog ? teal : apricot, 0, 0, 17, 108, 108, 29);
    place(d.hub, edge, bronze, 0, 0, 32, 68, 68, 12, 0, 0, 0, 4);
    place(d.hub, edge, shadow, 0, 0, 39, 31, 31, 11);
    place(d.bar, edge, ceramic, 0, 0, 45, 7, 21, 4, 0, 0, 0.47);
  }
  place(d.ball, h, dog ? teal : apricot, 0, -2, 70, 291, 235, 144);
  place(d.ball, h, night, 0, -2, 79, 273, 218, 140, 0, 0, 0, 5);
  const blink = max(0.081, 1 - clip((sin(t * 1.74 + (dog ? 0.92 : 0)) - 0.989) * 185));
  const offset = (dog ? -1 : 1) * (12 + 5 * sin(t * 0.94) - focus * 11);
  const look = 3 + 6 * cos(t * 1.72) + focus * 13;
  for (const side of [-1, 1]) {
    const x = offset + side * 42;
    const eye = mount(h, x, look, 151 - 0.00194 * x * x, 1, -0.07, x * 0.0041, dog ? 0.075 * side : 0);
    place(d.ball, eye, cool, 0, 0, 0, 27, 70 * blink, 14, 0, 0, 0, 2, 0.96);
    place(d.ball, eye, pearl, -3, 9 * blink, 5, 19, 45 * blink, 7, 0, 0, 0, 2);
    place(d.glow, eye, cool, 0, 0, 6, 57, 124 * blink, 1, 0, 0, 0, 9, 0.35);
    if (!dog)
      for (let i = 0; i < 3; i++) place(d.peg, h, shadow, side * (54 + i * 10), -113 + i * 3, 60, 5, 5, 8);
  }
  place(d.ball, h, 0xafefed, -65, 67, 119, 62, 9, 9, 0, -0.5, 0.39, 2, 0.59);
  place(d.ball, h, 0xd4ffff, -22, 79, 128, 14, 7, 5, 0, -0.3, 0.11, 2, 0.76);
  if (dog) {
    place(d.ball, h, ceramic, 0, -67, 134, 114, 73, 67);
    place(d.ball, h, night, 0, -53, 164, 61, 36, 31);
    place(d.ball, h, 0x38617a, -7, -48, 178, 17, 6, 4);
    for (const side of [-1, 1]) place(d.ball, h, teal, side * 21, -81, 166, 27, 6, 5, 0, 0, side * 0.23);
  }
}

function arm(d, p, side, travel) {
  const a = side * 74,
    b = side * (139 + 21 * travel);
  const y = 144 + 39 * travel;
  place(d.ball, p, shadow, a, 165, 0, 62);
  stay(d.hub, p, bronze, a, 165, 9, b, 123, 42, 36, 4);
  place(d.ball, p, teal, b, 123, 42, 52);
  stay(d.hub, p, steel, b, 123, 42, b + side * 39, y, 103, 40);
  const wrist = mount(p, b + side * 39, y, 112, 1, 0.2, 0, -side * 0.26);
  place(d.hub, wrist, orange, 0, 0, 0, 68, 68, 64);
  place(d.hub, wrist, shadow, 0, 0, 33, 56, 56, 16);
  for (const j of [-1, 1]) {
    place(d.cube, wrist, ceramic, side * 13, j * 25, 45, 52, 21, 35, 0, 0, j * side * 0.12);
    place(d.bar, wrist, teal, side * 31, j * 21, 49, 15, 15, 38);
  }
}
export function mechanic(d, root, t, active) {
  const p = mount(root, -236, 0, 4, 1, 0.042, 0.17);
  for (const side of [-1, 1]) {
    place(d.hub, p, steel, side * 49, 55, 0, 44, 44, 70, -PI / 2);
    place(d.cube, p, teal, side * 49, 26, 12, 87, 51, 104, 0, -0.089 * side);
    place(d.cube, p, apricot, side * 49, 35, 26, 77, 33, 88, 0, -0.089 * side);
  }
  const chest = mount(p, 0, 77, 0, 1, 0, -active * 0.095, 0.025 + 0.05 * active);
  place(d.cube, chest, orange, 0, 61, 0, 161, 146, 119);
  place(d.bar, chest, shadow, 0, 47, 61, 101, 53, 12);
  for (let i = 0; i < 5; i++)
    place(d.bar, chest, active > 0.27 || i <= 2 ? cool : teal, (i - 2) * 16, 47, 69, 9, 28, 6, 0, 0, 0, 2);
  place(d.hub, chest, shadow, 0, 137, 0, 84, 84, 61, -PI / 2);
  arm(d, p, -1, -0.4 + 0.26 * sin(t * 2));
  arm(d, p, 1, active);
  const head = mount(
    chest,
    1,
    250,
    5,
    1,
    -0.07 - 0.14 * active,
    0.01 + 0.07 * cos(t * 0.64),
    -0.09 + 0.034 * sin(t * 1.4) - 0.13 * active,
  );
  face(d, head, false, t, active);
  const antenna = mount(head, -32, 106, -4, 1, 0, 0, 0.053 * sin(t * 3));
  place(d.hub, antenna, bronze, 0, 15, 0, 50, 50, 45, -PI / 2);
  stay(d.hub, antenna, night, 0, 25, 0, -6, 77, 0, 11);
  stay(d.hub, antenna, night, -6, 77, 0, -59, 103, 0, 11);
  place(d.ball, antenna, orange, -60, 103, 0, 37);
  place(d.ball, antenna, pearl, -66, 109, 15, 11);
  flare(d, antenna, -60, 103, 23, 120, 0xff9942, 0.34 + 0.48 * active);
}

export function hound(d, root, t, active) {
  const p = mount(root, 255, 0, 32, 0.99, 0.035, -0.41);
  const wag = sin(t * (active > 0.08 ? 7 : 3.7));
  const tail = mount(p, 81, 131, -44, 1, 0, -0.28, 0.18 * wag + 0.34 * active);
  stay(d.hub, tail, shadow, 0, 0, 0, 94, 48, -57, 12);
  stay(d.hub, tail, shadow, 94, 48, -57, 112, 153, -67, 12);
  stay(d.hub, tail, shadow, 112, 153, -67, 145, 172, -65, 12);
  place(d.ball, tail, orange, 145, 172, -65, 29);
  for (const x of [-61, 69])
    for (const z of [-49, 56]) {
      const knee = mount(p, x, 106, z, 1, 0, 0, x / 342);
      place(d.hub, knee, teal, 0, -33, 0, 42, 42, 86, -PI / 2);
      place(d.hub, knee, ceramic, 0, 0, 0, 55, 55, 42);
      place(d.hub, knee, steel, 0, 0, 20, 27, 27, 12);
      place(d.cube, knee, pearl, -4, -78, 9, 71, 50, 58);
      place(d.bar, knee, shadow, -5, -98, 10, 67, 12, 55);
    }
  place(d.ball, p, teal, 8, 136, 0, 229, 151, 138);
  place(d.ball, p, ceramic, 31, 151, -6, 187, 126, 130);
  const neck = mount(p, -47, 171, 13, 1, -0.01, 0.12);
  place(d.hub, neck, orange, 0, 9, 0, 145, 145, 42, -PI / 2);
  place(d.hub, neck, bronze, 0, -13, 75, 36, 36, 12, 0, 0, 0, 4);
  const skull = mount(
    neck,
    0,
    125,
    30,
    1,
    -0.07 - 0.13 * active,
    0.105 * sin(t * 0.81),
    0.092 + 0.064 * cos(t * 1.57) + active * 0.26,
  );
  face(d, skull, true, t, active);
  const ear = mount(skull, 107, 57, 4, 1, 0, 0, 0.19 - 0.13 * wag);
  place(d.ball, ear, teal, 25, -55, 62, 83, 202, 53, 0, 0, 0.17);
  place(d.ball, ear, 0x217789, 33, -57, 80, 39, 129, 20, 0, 0, 0.17);
  place(d.ball, skull, teal, -77, 100, -39, 66, 134, 55, 0, 0, 0.24);
  place(d.ball, skull, apricot, -74, 121, -20, 37, 73, 22, 0, 0, 0.24);
}

// Fetch on his own legs. `way`: 1 when he goes to the right. `run`, `crouch` and `sit`: 0 to 1. `air`: 1 going up, -1 coming
// down. `look`: to the side he goes, 0 is to us. `high`: how far he looks up
export function runner(d, root, { way: s, run, gait, crouch, sit, air, look, high, tilt }, t) {
  const p = mount(root, 0, 0, 0, 1, 0, -0.34 * s);
  const bound = run * sin(gait),
    nose = 0.16 * bound + 0.5 * air - 0.3 * crouch + 0.62 * sit,
    tall = 152 - 34 * crouch - 34 * sit + 12 * run * cos(gait);
  const body = mount(p, -s * 22 * sit, tall, 0, 1, 0, 0, s * nose);
  const long = 1 + 0.14 * Math.abs(air) + 0.1 * bound;
  place(d.ball, body, teal, -s * 52 * long, 0, 0, 148, 132, 124);
  place(d.ball, body, shadow, 0, 0, 0, 150, 104, 104);
  place(d.ball, body, ceramic, s * 50 * long, 8, 0, 156, 138, 134);
  place(d.hub, body, bronze, 0, 52, 0, 40, 40, 14, -PI / 2, 0, 0, 4);
  // legs: from the body to a paw that knows where the ground is
  const c = cos(nose),
    n = sin(nose);
  const leg = (front, z, phase) => {
    const x0 = (front ? 72 : -74) * long,
      hip = [s * (x0 * c + 22 * n) - s * 22 * sit, tall + x0 * n - 26 * c, z];
    const step = gait + phase,
      flying = Math.abs(air);
    let x = hip[0] + s * run * 74 * cos(step) + s * flying * (front ? 74 : -78),
      y = run * max(0, 46 * sin(step));
    if (sit > 0) x = mix(x, front ? s * 66 : s * 4, sit);
    if (crouch > 0) x += s * crouch * (front ? 42 : -8);
    if (flying > 0) y = mix(y, hip[1] - (front ? 62 : 84), flying);
    const bend = front ? -16 : 22 + 34 * sit;
    const knee = [(hip[0] + x) / 2 - s * bend, (hip[1] + y) / 2 + 12, z];
    place(d.ball, p, front ? ceramic : teal, ...hip, 62);
    stay(d.hub, p, teal, ...hip, ...knee, 40);
    stay(d.hub, p, shadow, ...knee, x, y + 26, z, 26);
    place(d.cube, p, pearl, x + s * 10, y + 19, z, 66, 38, 50);
  };
  leg(true, 42, 0);
  leg(true, -42, 0.5);
  leg(false, 44, 2.9);
  leg(false, -44, 3.4);
  const wag = sin(t * (9 + 6 * crouch)) * (0.35 + 0.35 * crouch + 0.2 * sit);
  const tail = mount(body, -s * 112 * long, 34, 0, 1, wag, 0, -s * (0.25 + 0.5 * run));
  stay(d.hub, tail, shadow, 0, 0, 0, -s * 44, 52, 0, 15);
  stay(d.hub, tail, shadow, -s * 44, 52, 0, -s * 36, 112, 0, 13);
  place(d.ball, tail, orange, -s * 36, 118, 0, 34);
  const neck = mount(body, s * 100 * long, 52, 0, 1, 0, 0, -s * nose * 0.75);
  place(d.hub, neck, orange, 0, 4, 0, 118, 118, 40, -PI / 2, 0, -s * 0.25);
  const skull = mount(neck, s * 26, 106, 16, 0.94, -0.42 * high, s * (look * 1.05 + 0.34), tilt);
  face(d, skull, true, t, 0.5 + 0.5 * crouch);
  // the long ear is late
  const ear = mount(skull, 107, 57, 4, 1, 0, 0, 0.19 + 0.8 * run * (0.6 + 0.4 * sin(gait * 2)) - 0.9 * air);
  place(d.ball, ear, teal, 25, -55, 30, 83, 202, 53, 0, 0, 0.17);
  place(d.ball, ear, 0x217789, 33, -57, 48, 39, 129, 20, 0, 0, 0.17);
  place(d.ball, skull, teal, -77, 100, -39, 66, 134, 55, 0, 0, 0.24);
  place(d.ball, skull, apricot, -74, 121, -20, 37, 73, 22, 0, 0, 0.24);
}
