/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch at work. A beam with brass teeth rolls along the tray. He turns the crank, the dog's tail is the brush.
// Units as everywhere here; x runs along the beam, y is up, plus z looks at the visitor.
import { sin, cos, clip, ease, mix, PI } from './paintbox.js';
import { mount, place, stay, worldPoint } from './rig.js';

const ORANGE = 0xff6a1a,
  RUST = 0xb8400d,
  APRICOT = 0xffab45,
  TEAL = 0x109a98,
  DEEP = 0x0b4d59,
  IVORY = 0xfff2d8,
  NIGHT = 0x07101c,
  BRASS = 0xf0b95a,
  STEEL = 0xb9c4cc,
  EYES = 0xc8f6ff,
  WOOD = 0xb87a45,
  DARK = 0x7a4a28,
  FLAME = 0xffb457;
export const TOOTH = 0.112;

function face(d, head, { wide, high, deep, blink, look, happy }) {
  place(d.ball, head, NIGHT, 0, -0.01 * high, deep * 0.13, wide * 0.8, high * 0.66, deep * 0.86, 0, 0, 0, 5);
  for (const s of [-1, 1]) {
    const x = s * wide * 0.155 + look * wide * 0.09,
      z = deep * 0.13 + deep * 0.43 * Math.sqrt(Math.max(0, 1 - ((x / wide) * 2.5) ** 2)) - 0.004 * wide;
    const eye = mount(head, x, high * 0.01, z, 1, 0, x * 1.9);
    place(d.ball, eye, EYES, 0, 0, 0, wide * 0.085, high * 0.27 * blink * (1 - 0.35 * happy), 0.02 * wide, 0, 0, -s * 0.12 * happy, 2, 1.5); // prettier-ignore
  }
}
const lids = (t, k) => Math.max(0.1, 1 - clip((sin(t * 1.3 + k) - 0.985) * 120));

/* he stands behind the crank: `turn` is where it is, `wave` lifts the other arm, `hold`: both hands on a rope above him */
function botch(d, beam, { x, turn, wave, look, nod, hold, glad }, t) {
  const bob = 0.01 * sin(t * 1.7) + 0.03 * Math.abs(sin(t * 8)) * glad,
    p = mount(beam, x, 0, 0, 0.36);
  for (const s of [-1, 1]) {
    stay(d.hub, p, STEEL, s * 0.115, 0.08, 0, s * 0.1, 0.36, 0, 0.085, 3);
    place(d.cube, p, DEEP, s * 0.12, 0.055, 0.04, 0.17, 0.11, 0.27, 0, 0, 0, 8);
  }
  const chest = mount(p, 0, 0.34 + bob, 0, 1, 0.05 + 0.05 * sin(turn), 0, 0.04 * sin(t * 0.9));
  place(d.ball, chest, ORANGE, 0, 0.17, 0, 0.5, 0.46, 0.4, 0, 0, 0, 0, 1);
  place(d.ball, chest, RUST, 0, 0.03, 0, 0.42, 0.2, 0.36, 0, 0, 0, 8);
  // an apron with everything on it that was ever poured
  place(d.ball, chest, IVORY, 0, 0.13, 0.05, 0.36, 0.36, 0.33, 0, 0, 0, 0, 3);
  place(d.hub, chest, APRICOT, 0, 0.385, 0.01, 0.27, 0.27, 0.07, -PI / 2, 0, 0, 8);
  const head = mount(chest, 0, 0.6, 0.01, 1, nod + 0.03 * sin(t * 0.7), look, 0.06 * sin(t * 0.8));
  place(d.ball, head, ORANGE, 0, 0, 0, 0.6, 0.5, 0.5, 0, 0, 0, 0, 2);
  face(d, head, { wide: 0.6, high: 0.5, deep: 0.5, blink: lids(t, 0), look: 0, happy: Math.max(glad, wave) });
  for (const s of [-1, 1]) {
    place(d.hub, head, DEEP, s * 0.285, 0, -0.01, 0.2, 0.2, 0.07, 0, PI / 2, 0, 8);
    place(d.hub, head, BRASS, s * 0.315, 0, -0.01, 0.13, 0.13, 0.05, 0, PI / 2, 0, 3);
  }
  const tip = [0.05 + 0.02 * sin(t * 2.3), 0.4, 0];
  stay(d.peg, head, STEEL, 0, 0.23, 0, ...tip, 0.02, 3);
  place(d.ball, head, FLAME, ...tip, 0.085, 0.085, 0.085, 0, 0, 0, 2, 1.2);
  const crank = [-0.36, 0.42 + 0.13 * cos(turn), 0.1 + 0.13 * sin(turn)];
  for (const s of [-1, 1]) {
    const from = [s * 0.235, 0.27, 0.02],
      low = [s * 0.36, 0.05 + 0.02 * sin(t * 1.3), 0.14],
      up = [s * 0.46, 0.74 + 0.07 * sin(t * 7), 0.08 + 0.1 * cos(t * 7)],
      rope = [s * 0.12, 0.98 + 0.12 * sin(turn + (s > 0 ? PI : 0)), 0.2];
    let to =
      s < 0 ? [crank[0], crank[1] - 0.34 - bob, crank[2]] : low.map((v, i) => mix(v, up[i], ease(wave)));
    if (hold > 0) to = to.map((v, i) => mix(v, rope[i], ease(hold)));
    const elbow = [
      (from[0] + to[0]) / 2 + s * 0.09,
      (from[1] + to[1]) / 2 - 0.07,
      (from[2] + to[2]) / 2 - 0.02,
    ];
    place(d.ball, chest, DEEP, ...from, 0.13, 0.13, 0.13, 0, 0, 0, 8);
    stay(d.hub, chest, STEEL, ...from, ...elbow, 0.062, 3);
    place(d.ball, chest, RUST, ...elbow, 0.085, 0.085, 0.085, 0, 0, 0, 8);
    stay(d.hub, chest, STEEL, ...elbow, ...to, 0.056, 3);
    place(d.ball, chest, ORANGE, ...to, 0.13, 0.13, 0.13, 0, 0, 0, 8);
  }
  // the crank and its wheel
  place(d.hub, p, BRASS, -0.47, 0.42, 0.1, 0.34, 0.34, 0.05, 0, PI / 2, 0, 3);
  stay(d.peg, p, BRASS, -0.44, 0.42, 0.1, -0.44, crank[1], crank[2], 0.035, 3);
  stay(d.peg, p, DARK, -0.46, crank[1], crank[2], -0.3, crank[1], crank[2], 0.05, 7);
  stay(d.hub, p, BRASS, -0.47, 0.42, 0.1, -0.47, -0.1, 0.02, 0.05, 3);
}

/* the dog lies or stands across the beam with his tail over the ink. `dip`: how low it hangs, `shake`: drops fly off it */
function fetch(d, beam, { x, yaw, look, high, joy, dip, shake, ink }, t) {
  const p = mount(beam, x, 0.07 + 0.05 * Math.abs(sin(t * 9)) * joy, 0, 0.36, 0, yaw, 0.02 * sin(t * 1.1));
  place(d.ball, p, TEAL, -0.17, 0.17, 0, 0.36, 0.34, 0.34, 0, 0, 0, 0, 4);
  place(d.ball, p, IVORY, 0.0, 0.29, 0, 0.36, 0.42, 0.31, 0, 0, 0.5, 0, 5);
  for (const s of [-1, 1]) {
    stay(d.hub, p, TEAL, 0.1, 0.3, s * 0.1, 0.14, 0.02, s * 0.1, 0.075, 8);
    place(d.ball, p, IVORY, 0.17, -0.09, s * 0.1, 0.15, 0.09, 0.11, 0, 0, 0, 8);
    place(d.ball, p, TEAL, -0.16, 0.1, s * 0.15, 0.27, 0.25, 0.12, 0, 0, 0, 0, 6);
    place(d.ball, p, IVORY, -0.02, -0.09, s * 0.17, 0.19, 0.09, 0.1, 0, 0, 0, 8);
  }
  // the tail: a brush of long hair, full of ink
  const wag = sin(t * (shake > 0 ? 24 : 3 + 7 * joy)) * (0.25 + 0.35 * joy + 0.5 * shake),
    tail = mount(p, -0.33, 0.22, 0, 1, 0, wag, 0.9 - 1.5 * dip);
  stay(d.hub, tail, WOOD, 0, 0, 0, -0.42, 0.05, 0, 0.05, 7);
  place(d.hub, tail, BRASS, -0.44, 0.053, 0, 0.085, 0.085, 0.1, 0, PI / 2, 0, 3);
  place(d.ball, tail, 0x2a1a14, -0.56, 0.05, 0, 0.26, 0.13, 0.13, 0, 0, 0, 6);
  place(d.ball, tail, ink, -0.67, 0.045, 0, 0.2, 0.085, 0.085, 0, 0, 0, 8);
  const neck = mount(p, 0.1, 0.5, 0);
  place(d.hub, neck, ORANGE, 0, 0, 0, 0.25, 0.25, 0.075, -PI / 2, 0, -0.15, 8);
  const head = mount(neck, 0.06, 0.21, 0, 1, -high, look, 0.08 * sin(t * 1.6));
  place(d.ball, head, IVORY, 0, 0, 0, 0.44, 0.39, 0.38, 0, 0, 0, 0, 7);
  face(d, head, { wide: 0.44, high: 0.39, deep: 0.38, blink: lids(t, 2), look: 0, happy: joy });
  place(d.ball, head, IVORY, 0, -0.085, 0.17, 0.19, 0.14, 0.2, 0, 0, 0, 8);
  place(d.ball, head, NIGHT, 0, -0.045, 0.262, 0.075, 0.055, 0.05, 0, 0, 0, 5);
  if (joy > 0.3) place(d.ball, head, 0xe06a5a, 0.0, -0.15, 0.2, 0.07, 0.03, 0.12, 0.5, 0, 0, 8);
  for (const s of [-1, 1]) {
    const flap = 0.12 * sin(t * 2.2 + s) + 0.5 * joy * Math.abs(sin(t * 5));
    const ear = mount(head, s * 0.18, 0.13, -0.02, 1, 0, 0, s * (0.35 + flap));
    place(d.ball, ear, TEAL, s * 0.04, -0.1, 0, 0.13, 0.31, 0.09, 0, 0, 0, 8);
  }
  return tail;
}

/* `s`: z, high (how far the beam is over the ink), low (0: the teeth hang in the ink, 1: they are lifted), and the two */
export function carriage(d, s, t, half) {
  const beam = mount(null, 0, s.high, s.z);
  place(d.bar, beam, WOOD, 0, 0, 0, half * 2 + 0.5, 0.075, 0.11, 0, 0, 0, 7);
  place(d.bar, beam, BRASS, 0, -0.045, 0, half * 2 + 0.4, 0.018, 0.075, 0, 0, 0, 3);
  // the teeth
  const long = mix(s.high + 0.02, 0.05, s.lift);
  for (let x = -half; x <= half + 0.01; x += TOOTH)
    place(d.peg, beam, STEEL, x, -0.05 - long / 2, 0, 0.011, 0.011, long, PI / 2, 0, 0, 3);
  // the wheels on the edge of the tray
  for (const k of [-1, 1]) {
    stay(d.hub, beam, DARK, k * (half + 0.17), 0, 0, k * (half + 0.17), -s.high + 0.11, 0, 0.06, 7);
    place(
      d.hub,
      beam,
      BRASS,
      k * (half + 0.17),
      -s.high + 0.1,
      0,
      0.17,
      0.17,
      0.05,
      0,
      PI / 2 + 0.001,
      s.z * 11,
      3,
    );
  }
  // a pot of ink, and a lamp for the evening
  const pots = [0xc3241b, 0x173f96, 0xf4a51c];
  pots.forEach((c, i) => {
    place(d.hub, beam, IVORY, s.pots + i * 0.085, 0.07, 0, 0.072, 0.072, 0.07, -PI / 2, 0, 0, 8);
    place(d.hub, beam, c, s.pots + i * 0.085, 0.104, 0, 0.056, 0.056, 0.008, -PI / 2, 0, 0, 8);
  });
  if (s.lamp > 0.01) {
    const x = s.pots - 0.12;
    stay(d.peg, beam, BRASS, x, 0.03, 0, x, 0.32, 0, 0.012, 3);
    place(d.ball, beam, FLAME, x, 0.36, 0, 0.075, 0.095, 0.075, 0, 0, 0, 2, 0.4 + 7 * s.lamp);
  }
  const on = mount(beam, 0, 0.04, 0);
  botch(d, on, s.botch, t);
  const tail = fetch(d, on, s.fetch, t);
  return { tip: worldPoint(tail, -0.76, 0.04, 0), lamp: worldPoint(beam, s.pots - 0.12, 0.36, 0) };
}
