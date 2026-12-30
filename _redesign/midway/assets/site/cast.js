/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything that moves is, for every picture: letters and chairs, horses, cabins, visitors, the band, Botch and Fetch.
import { axis, times } from './eye.js';
import { CAROUSEL, WHEEL_AT } from './rides.js';
import { ORGAN_AT, ENGINE } from './booths.js';
import { pair, DRUM } from './pair.js';
import { sin, cos, PI, TAU, max, mix } from './paintbox.js';

const UP = [0, 1, 0],
  round = (a) => axis(UP, a);
// a place in the room of a stall, in the world
export const inside = ({ at, turn }, [x, y, z]) => [
  at[0] + x * cos(turn) + z * sin(turn),
  at[1] + y,
  at[2] - x * sin(turn) + z * cos(turn),
];
const COATS = [
  [0.86, 0.82, 0.74],
  [0.7, 0.62, 0.5],
  [0.2, 0.09, 0.05],
  [0.86, 0.82, 0.74],
  [0.42, 0.44, 0.5],
  [0.86, 0.78, 0.62],
  [0.06, 0.05, 0.06],
];

export function directions(poses, { ride, people, horses }) {
  const two = pair(poses);
  let theirs = -1, // the cabin that Botch and Fetch sit in
    turned1 = 0,
    turned2 = 0,
    run = 0;
  horses.forEach((h, i) => {
    h.coat = COATS[(i * 5 + (h.r > 5 ? 0 : 3)) % COATS.length];
  });
  return {
    get carousel() {
      return turned1;
    },
    // `lever`: how far the brake is on, 0 to 1
    act({ t, u, dt, on, lever, beat, wave, eye }) {
      turned1 += dt * 0.42 * on;
      turned2 += dt * 0.085 * on;
      run += dt * 11 * (0.25 + 0.75 * on);
      poses.set(poses.of('ride'), round(-ride.turn), [0, 0, 0]);
      ride.all.forEach((h, i) => {
        const p = ride.pose(i, h.chair ? -PI / 2 : 0);
        poses.set(poses.of('hung', i), p.q, p.at);
      });
      // the carousel comes towards whoever stands beside it
      const c = CAROUSEL.at;
      poses.set(poses.of('carousel'), round(-turned1), c);
      // the nearest ones first: those are drawn with every curl of the mane
      for (const h of horses) {
        const a = h.a - turned1;
        h.p = [c[0] + h.r * sin(a), 0, c[2] + h.r * cos(a)];
        h.far = (h.p[0] - eye[0]) ** 2 + (h.p[2] - eye[2]) ** 2;
      }
      horses.sort((a, b) => a.far - b.far);
      horses.forEach((h, i) => {
        const a = h.a - turned1,
          jump = sin(t * 1.9 + h.step);
        const q = times(round(a - PI / 2), axis([1, 0, 0], -0.09 * cos(t * 1.9 + h.step)));
        poses.set(poses.of('horse', i), q, [h.p[0], 1.72 + 0.32 * jump, h.p[2]], h.size);
        poses.tint(poses.of('horse', i), h.coat);
      });
      const [x, y, z] = WHEEL_AT.at;
      poses.set(poses.of('wheel'), axis([0, 0, 1], -turned2), [x, y, z]);
      for (let i = 0; i < WHEEL_AT.cabins; i++) {
        const a = (i / WHEEL_AT.cabins) * TAU + turned2,
          p = [x + WHEEL_AT.r * sin(a), y + WHEEL_AT.r * cos(a), z];
        poses.set(poses.of('cabin', i), axis([0, 0, 1], 0.05 * sin(t * 1.1 + i * 2)), p);
      }
      // the band on the ledge of the organ turns and strikes with the notes
      for (let k = 0; k < 3; k++) {
        const p = inside(ORGAN_AT, [(k - 1) * 2.62, 1.4, 0.62]);
        poses.set(poses.of('band', k), times(round(ORGAN_AT.turn + 0.55 * sin(t * 1.7 + k * 2)), axis([1, 0, 0], 0.12 * beat * (k % 2 ? 1 : -1))), p, 0.95); // prettier-ignore
      }
      // two gears, the small one goes round faster
      poses.set(poses.of('gear', 0), times(round(ENGINE.turn), axis([0, 0, 1], run * 0.1)), inside(ENGINE, [-1.85, 2.75, -1.75])); // prettier-ignore
      poses.set(poses.of('gear', 1), times(round(ENGINE.turn), axis([0, 0, 1], -run * 0.172)), inside(ENGINE, [-0.95, 3.12, -1.75])); // prettier-ignore
      visitors(t, eye);
      if (u < 2.7 || u > 3.62) theirs = -1;
      staff({ t, u, on, lever, wave });
    },
  };

  function visitors(t, eye) {
    for (const p of people) {
      if (p.r) {
        p.now = p.a + (p.way * p.pace * t) / p.r;
        p.x = p.r * sin(p.now);
        p.z = p.r * cos(p.now);
        p.face = p.now + (p.way * PI) / 2;
      } else if (p.line) {
        // there and back again
        const [x, z, dx, dz, long] = p.line,
          k = (((p.from + p.way * p.pace * t) % (2 * long)) + 2 * long) % (2 * long),
          back = k > long;
        p.x = x + dx * (back ? 2 * long - k : k);
        p.z = z + dz * (back ? 2 * long - k : k);
        p.face = Math.atan2(dx, dz) + (back === p.way > 0 ? PI : 0);
      }
      p.far = (p.x - eye[0]) ** 2 + (p.z - eye[2]) ** 2;
      // everybody makes room for whoever flies by at the height of their heads
      const room = 2.9 - max(0, eye[1] - 2.6) * 0.9;
      p.aside = p.far < room * room ? room / Math.sqrt(p.far + 0.01) : 1;
    }
    people.sort((a, b) => a.far - b.far);
    people.forEach((p, i) => {
      const j = poses.of('people', i),
        x = eye[0] + (p.x - eye[0]) * p.aside,
        z = eye[2] + (p.z - eye[2]) * p.aside;
      if (p.pace) {
        poses.set(j, round(p.face), [x, 0, z], p.size);
        poses.tint(j, p.coat, (((t + p.t0) * p.pace * 4.6) / p.size) % TAU || 0.01);
      } else {
        const q = times(round(p.face + 0.16 * sin(t * 0.7 + p.t0 * 3)), axis([0, 0, 1], 0.03 * sin(t * 1.3 + p.t0 * 5))); // prettier-ignore
        poses.set(j, q, [x, 0.02 * max(0, sin(t * 2.2 + p.t0 * 7)), z], p.size);
        poses.tint(j, p.coat, 0);
      }
    });
  }
  function staff({ t, u, lever, wave }) {
    const blink = (t % 3.7) / 0.16 < 1 ? 1 : 0;
    if (u > 1 && u < 2.7) {
      // in the engine house
      const floor = 0.34,
        turn = ENGINE.turn,
        foot = inside(ENGINE, [1.25, floor, 0.55]),
        base = inside(ENGINE, [0.62, floor, 0.75]),
        tip = mix(0.42, -0.35, lever);
      two.thing('lever', times(round(turn), axis([0, 0, 1], tip)), base);
      const grip = [(-0.63 - 1.36 * sin(tip)) / 0.0168, (1.36 * cos(tip)) / 0.0168, 12];
      two.botch({
        foot,
        turn: turn - 0.12,
        hands: [grip, wave ? [48, 92 + 8 * sin(t * 9), 10] : [40, 34 + 2 * sin(t * 2), 16]],
        look: [0.25 * sin(t * 0.6), 0.02 + 0.06 * sin(t * 0.9)],
        bob: 1.5 * sin(t * 2.4),
        shut: blink,
        tip: 0.05 * sin(t * 1.2) - 0.08 * lever,
      });
      const axle = inside(ENGINE, [-1.6, floor + DRUM + 0.12, 0.7]);
      two.thing('drum', times(round(turn - PI / 2), axis([1, 0, 0], -run * 0.32)), axle);
      const f = inside(ENGINE, [-1.7, floor + 0.16, 0.72]);
      two.fetch({ foot: f, turn: turn + PI / 2, size: 1.02, run, look: [-0.85 + 0.2 * sin(t * 0.8), 0.04], pant: 1, t }); // prettier-ignore
    } else if (u >= 2.7 && u < 3.62) {
      // in a cabin of the big wheel, and they wave
      const places = Array.from({ length: WHEEL_AT.cabins }, (_, i) => poses.get(poses.of('cabin', i)).at);
      // the one that comes up on this side. They stay in it for as long as it can be seen
      const off = (i) => Math.abs(places[i][1] - 17) + (places[i][0] < WHEEL_AT.at[0] ? 0 : 40);
      if (theirs < 0 || off(theirs) > 9.5) theirs = places.reduce((a, _, i) => (off(i) < off(a) ? i : a), 0);
      const at = places[theirs];
      const foot = [at[0] - 0.36, at[1] - 1.98, at[2] - 0.1];
      two.botch({ foot, turn: PI + 0.35, size: 0.86, hands: [[-46, 96 + 10 * sin(t * 8), 8], [30, 50, 26]], look: [0.1 * sin(t), -0.05], shut: blink }); // prettier-ignore
      two.fetch({ foot: [at[0] + 0.45, at[1] - 1.75, at[2] - 0.25], turn: PI - 0.2, size: 0.72, look: [0.2 * sin(t * 1.4), 0], pant: 1, t }); // prettier-ignore
      two.hide('drum', 'lever');
    } else {
      // beside the chair ride: here is the brake
      const foot = [1.55, 0.52, 2.35],
        base = [0.85, 0.52, 2.45],
        tip = mix(0.42, -0.35, lever);
      two.thing('lever', axis([0, 0, 1], tip), base);
      two.botch({ foot, turn: -0.1, hands: [[(-0.7 - 1.36 * sin(tip)) / 0.0168, (1.36 * cos(tip)) / 0.0168, 6], wave ? [48, 92 + 8 * sin(t * 9), 10] : [40, 34, 16]], look: [0, 0.35], shut: blink, bob: 1.5 * sin(t * 2.4) }); // prettier-ignore
      two.fetch({ foot: [-1.35, 0.52, 2.5], turn: -0.2, look: [0.1, 0.4], pant: 1, t });
      two.hide('drum');
    }
  }
}
