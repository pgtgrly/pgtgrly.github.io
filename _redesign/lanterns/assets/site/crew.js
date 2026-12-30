/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch in their boat. He lights the lanterns and lets them go, he watches where they went. When enough of them
// are tied to the boat it flies. Metres; x runs along the boat to the bow, y is up.
import { sin, cos, clip, ease, mix, PI } from './paintbox.js';
import { mount, place, stay, worldPoint } from './rig.js';

const ORANGE = 0xf0641c,
  RUST = 0xb8420f,
  APRICOT = 0xffa53d,
  TEAL = 0x0f7f80,
  DEEP = 0x0a4a55,
  IVORY = 0xf6ead0,
  NIGHT = 0x0b1026,
  STEEL = 0x8f97a8,
  EYES = 0xc8f6ff,
  WOOD = 0xb98558,
  ROPE = 0xd8b98a,
  FLAME = 0xffb457;
export const LONG = 3.7; // metres from bow to stern

// eyes behind dark glass, on a round head
function face(d, head, { wide, high, deep, blink, look, happy, dim = 1 }) {
  place(d.ball, head, NIGHT, 0, -0.01 * high, deep * 0.13, wide * 0.8, high * 0.66, deep * 0.86, 0, 0, 0, 5);
  for (const s of [-1, 1]) {
    const x = s * wide * 0.155 + look * wide * 0.09,
      z = deep * 0.13 + deep * 0.43 * Math.sqrt(Math.max(0, 1 - ((x / wide) * 2.5) ** 2)) - 0.004;
    const eye = mount(head, x, high * 0.01, z, 1, 0, x * 1.9);
    place(
      d.ball,
      eye,
      EYES,
      0,
      0,
      0,
      wide * 0.085,
      high * 0.27 * blink * (1 - 0.35 * happy),
      0.02,
      0,
      0,
      -s * 0.12 * happy,
      2,
      1.9 * dim,
    );
  }
}
const lids = (t, k) => Math.max(0.1, 1 - clip((sin(t * 1.3 + k) - 0.985) * 120));

// `up`: how far his arms are raised, 0 to 1. `wave`: with one of them
function botch(d, boat, { x, z, yaw, up, wave, row, look, nod }, t) {
  const bob = 0.012 * sin(t * 1.7),
    p = mount(boat, x, 0.06, z, 1, 0, yaw);
  for (const s of [-1, 1]) {
    stay(d.hub, p, STEEL, s * 0.115, 0.08, 0, s * 0.1, 0.36, 0, 0.085, 3);
    place(d.cube, p, DEEP, s * 0.12, 0.055, 0.04, 0.17, 0.11, 0.27);
  }
  const chest = mount(p, 0, 0.34 + bob, 0, 1, -0.05, 0, 0.03 * sin(t * 0.9));
  place(d.ball, chest, ORANGE, 0, 0.17, 0, 0.5, 0.46, 0.4);
  place(d.ball, chest, RUST, 0, 0.03, 0, 0.42, 0.2, 0.36);
  place(d.hub, chest, APRICOT, 0, 0.2, 0.175, 0.17, 0.17, 0.05);
  place(d.hub, chest, FLAME, 0, 0.2, 0.198, 0.09, 0.09, 0.02, 0, 0, 0, 2, 1.1 + 0.4 * sin(t * 6));
  // a scarf, because the night is cold
  place(d.hub, chest, TEAL, 0, 0.385, 0.01, 0.34, 0.34, 0.1, -PI / 2, 0, 0, 6);
  stay(
    d.cube,
    chest,
    TEAL,
    0.12,
    0.38,
    -0.1,
    0.27 + 0.03 * sin(t * 2.1),
    0.2 + 0.03 * sin(t * 2.7),
    -0.24,
    0.1,
    6,
  );
  const head = mount(
    chest,
    0,
    0.62,
    0.01,
    1,
    -0.32 * nod + 0.03 * sin(t * 0.7),
    0.35 * look,
    0.05 * sin(t * 0.8),
  );
  place(d.ball, head, ORANGE, 0, 0, 0, 0.6, 0.5, 0.5);
  face(d, head, { wide: 0.6, high: 0.5, deep: 0.5, blink: lids(t, 0), look, happy: up });
  for (const s of [-1, 1]) {
    place(d.hub, head, DEEP, s * 0.285, 0, -0.01, 0.2, 0.2, 0.07, 0, PI / 2);
    place(d.hub, head, APRICOT, s * 0.315, 0, -0.01, 0.13, 0.13, 0.05, 0, PI / 2);
  }
  // on his feeler hangs the smallest lantern of all
  const tip = [0.05 + 0.02 * sin(t * 2.3), 0.44, 0];
  stay(d.peg, head, STEEL, 0, 0.23, 0, ...tip, 0.018, 3);
  place(
    d.ball,
    head,
    FLAME,
    tip[0],
    tip[1] + 0.045,
    0,
    0.095,
    0.12,
    0.095,
    0,
    0,
    0,
    2,
    1.5 + 0.25 * sin(t * 9),
  );
  // arms. Both hold the hoop of the lantern, or one waves and the other has the oar
  for (const s of [-1, 1]) {
    const from = [s * 0.235, 0.27, 0.02],
      hold = [s * 0.27, 0.52 + 0.42 * up, 0.3 - 0.06 * up],
      low = [s * 0.33, 0.02, 0.12],
      hi = [s * 0.5, 0.72 + 0.09 * sin(t * 7), 0.06 + 0.12 * cos(t * 7)];
    let to = up > 0 ? low.map((v, i) => mix(v, hold[i], ease(up * 2))) : low;
    if (s > 0 && wave > 0) to = to.map((v, i) => mix(v, hi[i], ease(wave)));
    if (s < 0 && row > 0) to = [-0.42 + 0.1 * sin(t * 1.4), 0.1 + 0.05 * cos(t * 1.4), 0.26];
    const knee = [
      (from[0] + to[0]) / 2 + s * 0.09,
      (from[1] + to[1]) / 2 - 0.07,
      (from[2] + to[2]) / 2 - 0.02,
    ];
    place(d.ball, chest, DEEP, ...from, 0.13);
    stay(d.hub, chest, STEEL, ...from, ...knee, 0.062, 3);
    place(d.ball, chest, RUST, ...knee, 0.085);
    stay(d.hub, chest, STEEL, ...knee, ...to, 0.056, 3);
    place(d.ball, chest, ORANGE, ...to, 0.13);
  }
}

// `look` up and to the side, `joy`: how fast the tail goes, `hop`: off the boards
function fetch(d, boat, { x, z, yaw, look, high, joy, hop }, t) {
  const p = mount(boat, x, 0.12 + hop, z, 1, 0, yaw, 0.02 * sin(t * 1.1));
  // he sits: hips low, chest high
  place(d.ball, p, TEAL, -0.17, 0.17, 0, 0.36, 0.34, 0.34);
  place(d.ball, p, IVORY, 0.0, 0.29, 0, 0.36, 0.42, 0.31, 0, 0, 0.5);
  for (const s of [-1, 1]) {
    stay(d.hub, p, TEAL, 0.1, 0.3, s * 0.1, 0.14, 0.09, s * 0.1, 0.075);
    place(d.ball, p, IVORY, 0.17, 0.05, s * 0.1, 0.15, 0.09, 0.11);
    place(d.ball, p, TEAL, -0.16, 0.12, s * 0.15, 0.27, 0.23, 0.12);
    place(d.ball, p, IVORY, -0.02, 0.045, s * 0.17, 0.19, 0.09, 0.1);
  }
  const wag = sin(t * (3 + 9 * joy)) * (0.3 + 0.5 * joy),
    tail = mount(p, -0.33, 0.2, 0, 1, 0, wag);
  stay(d.hub, tail, DEEP, 0, 0, 0, -0.13, 0.13, 0, 0.045, 3);
  stay(d.hub, tail, DEEP, -0.13, 0.13, 0, -0.12, 0.27, 0, 0.04, 3);
  place(d.ball, tail, FLAME, -0.12, 0.3, 0, 0.075, 0.095, 0.075, 0, 0, 0, 2, 1.2);
  const neck = mount(p, 0.1, 0.5, 0);
  place(d.hub, neck, ORANGE, 0, 0, 0, 0.25, 0.25, 0.075, -PI / 2, 0, -0.15);
  // the head is turned round from the way the body looks
  const head = mount(neck, 0.06, 0.21, 0, 1, -0.55 * high, look + PI / 2, 0.08 * sin(t * 1.6));
  place(d.ball, head, IVORY, 0, 0, 0, 0.44, 0.39, 0.38);
  face(d, head, { wide: 0.44, high: 0.39, deep: 0.38, blink: lids(t, 2), look: 0, happy: joy });
  place(d.ball, head, IVORY, 0, -0.085, 0.17, 0.19, 0.14, 0.2);
  place(d.ball, head, NIGHT, 0, -0.045, 0.262, 0.075, 0.055, 0.05, 0, 0, 0, 5);
  if (joy > 0.3) place(d.ball, head, 0xe06a5a, 0.0, -0.15, 0.2, 0.07, 0.03, 0.12, 0.5);
  for (const s of [-1, 1]) {
    const flap = 0.12 * sin(t * 2.2 + s) + 0.5 * joy * Math.abs(sin(t * 5));
    const ear = mount(head, s * 0.18, 0.13, -0.02, 1, 0, 0, s * (0.35 + flap));
    place(d.ball, ear, TEAL, s * 0.04, -0.1, 0, 0.13, 0.31, 0.09);
  }
}

/* `s`: { x, y, z, yaw, pitch, roll } of the boat, and what the two are doing. Gives back where the lantern is that he holds */
export function crew(d, s, t) {
  const boat = mount(null, s.x, s.y, s.z, 1, s.roll, s.yaw, s.pitch);
  place(d.hull, boat, WOOD, 0, 0, 0, LONG, LONG, LONG, 0, 0, 0, 7);
  for (const x of [-1.12, 0.12, 1.12])
    place(d.bar, boat, 0xc79566, x, 0.17, 0, 0.2, 0.03, x === 0.12 ? 0.74 : 0.5, 0, 0, 0, 7);
  // folded lanterns, one on the other, and a lamp on the bow
  const left = Math.round(7 * s.stack);
  for (let i = 0; i < left; i++)
    place(
      d.hub,
      boat,
      i % 2 ? 0xf3dcb6 : 0xe0a070,
      -1.1 + 0.02 * sin(i * 5),
      0.21 + i * 0.045,
      0.02 * (i % 3),
      0.46,
      0.46,
      0.03,
      -PI / 2,
      0,
      0,
      6,
    );
  stay(d.peg, boat, WOOD, 1.7, 0.4, 0, 1.76, 0.98, 0, 0.045, 7);
  stay(d.peg, boat, WOOD, 1.76, 0.96, 0, 1.96, 0.9, 0, 0.032, 7);
  const swing = 0.03 * sin(t * 1.7);
  place(d.ball, boat, FLAME, 1.96 + swing, 0.74, 0, 0.17, 0.21, 0.17, 0, 0, 0, 2, 1.6 + 0.2 * sin(t * 8));
  place(d.hub, boat, NIGHT, 1.96 + swing * 0.7, 0.86, 0, 0.1, 0.1, 0.035, -PI / 2);
  // the oar: at rest it lies along the side, else it dips
  const o = s.botch.row,
    e = t * 1.4;
  if (o > 0)
    stay(
      d.peg,
      boat,
      0xa87848,
      s.botch.x - 0.4,
      0.62,
      0.3,
      s.botch.x - 1.25 + 0.35 * cos(e),
      -0.34 + 0.16 * sin(e),
      0.95,
      0.045,
      7,
    );
  else stay(d.peg, boat, 0xa87848, -1.5, 0.34, -0.36, 1.2, 0.36, -0.4, 0.045, 7);
  botch(d, boat, s.botch, t);
  fetch(d, boat, s.fetch, t);
  return {
    boat,
    held: worldPoint(boat, s.botch.x, 0.98 + 0.42 * s.botch.up, s.botch.z + 0.3),
    bow: worldPoint(boat, 1.96, 0.74, 0),
  };
}
// the strings, from the boat to the hoops of the lanterns that carry it
export function strings(d, boat, lifts) {
  lifts.forEach(([x, y, z, k, seat], i) => {
    if (k < 0.02) return;
    const far = Math.max(-1.5, Math.min(1.5, seat[0] * 1.5)),
      a = worldPoint(boat, far, 0.29 + 0.05 * far * far, (seat[2] > 0 ? 1 : -1) * (0.43 - 0.13 * far * far));
    stay(d.peg, null, ROPE, ...a, x, y, z, 0.012, 6);
  });
}
