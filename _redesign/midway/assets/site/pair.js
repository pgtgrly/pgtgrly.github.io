/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, the two that make the fair go: he has the lever, his dog runs in the wheel. Lacquered tin, orange and ivory.
// They are one and the same pair wherever the page is: in the engine house, in a cabin of the big wheel, by the chair ride.
import { solids } from './solids.js';
import { OF } from './stuff.js';
import { axis, times, turned, cross, dot, unit } from './eye.js';
import { sin, cos, hypot, min, max, PI, TAU } from './paintbox.js';

export const JOINTS = ['botch', 'head', 'eyeL', 'eyeR', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'fetch', 'nose', 'lookL', 'lookR', 'ear', 'tail', 'legA', 'legB', 'jaw', 'drum', 'lever']; // prettier-ignore
const K = 0.0168, // metres in a unit of the drawing: he is 1.6 m tall
  ARM = 25; // units, upper arm and forearm
export const DRUM = 1.12; // metres, how far the running board is from the axle

export function pairShape(fine, first) {
  const s = solids(),
    J = Object.fromEntries(JOINTS.map((n, i) => [n, first + i])),
    f = fine ? 18 : 8,
    g = fine ? 11 : 5;
  const on = (j, make) => s.on(J[j], () => s.at([0, 0, 0], 0, K, make));
  const ring = (at, r, t, of, nod = 0) =>
    s.at(at, 0, 1, () => {
      const n = fine ? 26 : 12;
      s.pipe(Array.from({ length: n + 1 }, (_, i) => [r * sin((i / n) * TAU), 0, r * cos((i / n) * TAU)]), t, of, { round: fine ? 7 : 4 }); // prettier-ignore
    }, nod); // prettier-ignore
  on('botch', () => {
    for (const x of [-1, 1]) {
      s.pipe(
        [
          [13 * x, 30, 0],
          [14 * x, 9, 1],
        ],
        8,
        OF.hoof,
        { round: g },
      );
      s.egg([15 * x, 6, 6], [13, 7, 17], OF.orange, { square: 0.8, fine: g });
    }
    s.egg([0, 47, 0], [28, 29, 23], OF.orange, { square: 0.76, fine: f });
    // three buttons and a bow tie: he is at work
    for (const y of [38, 47, 56]) s.egg([0, y, 22.5], [2.4, 2.4, 1.6], OF.gold, { fine: 5 });
    for (const x of [-1, 1]) s.egg([8 * x, 69, 20], [8, 5.5, 3], OF.crimson, { fine: g });
    ring([0, 74, 0], 13, 4, OF.hoof);
  });
  on('head', () => {
    s.egg([0, 30, 0], [44, 37, 38], OF.orange, { square: 0.7, fine: f });
    s.egg([0, 30, 15], [36, 28, 25.4], OF.screen, { square: 0.68, fine: f });
    for (const x of [-1, 1]) s.egg([45 * x, 30, -1], [6, 12, 12], OF.cream, { square: 0.7, fine: g });
    // a straw hat with a ribbon
    s.at([-4, 63, -2], 0, 1, () => {
      const n = fine ? 28 : 12;
      s.lathe([[0.5, 1], [45, 1], [45, 4], [28, 4.5]], OF.cream, { round: n });
      s.lathe([[28, 4], [28, 11]], OF.crimson, { round: n });
      s.lathe([[28, 11], [27, 17], [0.5, 18]], OF.cream, { round: n });
    }, 0.05, 0.1); // prettier-ignore
  });
  for (const e of ['eyeL', 'eyeR']) on(e, () => s.egg([0, 0, 0], [6, 11.5, 2.6], OF.eye, { square: 0.8, fine: g })); // prettier-ignore
  for (const n of ['L', 'R']) {
    on('arm' + n, () => { s.pipe([[0, 0, 0], [0, ARM, 0]], 5, OF.hoof, { round: g }); s.egg([0, 0, 0], [7.5, 7.5, 7.5], OF.orange, { fine: g }); }); // prettier-ignore
    on('fore' + n, () => { s.pipe([[0, 0, 0], [0, ARM, 0]], 5.4, OF.hoof, { round: g }); s.egg([0, 0, 0], [6, 6, 6], OF.hoof, { fine: g }); }); // prettier-ignore
    on('hand' + n, () => {
      s.egg([0, 0, 0], [11, 12, 9.5], OF.cream, { square: 0.8, fine: g });
      s.egg([8 * (n === 'L' ? 1 : -1), 1, 4], [4.6, 7.5, 4.6], OF.cream, { fine: g });
    });
  }
  on('fetch', () => {
    s.egg([0, 48, -12], [23, 22, 38], OF.ivory, { square: 0.8, fine: f });
    s.pipe(
      [
        [0, 56, 12],
        [0, 70, 22],
      ],
      14,
      OF.ivory,
      { round: f },
    );
    ring([0, 68, 21], 15.5, 4, OF.orange, 0.5);
  });
  // four legs on two joints, they swing about the hip
  for (const [x, z, j] of [[-13, 14, 'legA'], [13, 14, 'legB'], [-13, -36, 'legB'], [13, -36, 'legA']])
    on(j, () =>
      s.at([0, 0, 0], 0, 1, () => {
        s.pipe([[x, 40, z], [x, 24, z + 2], [x, 9, z]], 7.4, OF.ivory, { round: g });
        s.egg([x, 6, z + 4], [9.5, 6.5, 12], OF.teal, { square: 0.85, fine: g });
      }),
    ); // prettier-ignore
  on('nose', () => {
    s.egg([0, 14, 12], [30, 25, 27], OF.ivory, { square: 0.74, fine: f });
    s.egg([0, 19, 24], [23, 16, 17], OF.screen, { square: 0.7, fine: f });
    s.egg([0, 0, 36], [13, 9.5, 17], OF.ivory, { square: 0.85, fine: f });
    s.egg([0, 6, 51], [5.4, 4.2, 4], OF.hoof, { fine: g });
    s.egg([23, 41, 8], [6, 17, 10], OF.teal, { square: 0.9, fine: g });
  });
  on('jaw', () => s.egg([0, 0, 12], [10, 4, 15], OF.ivory, { square: 0.85, fine: g }));
  for (const e of ['lookL', 'lookR']) on(e, () => s.egg([0, 0, 0], [4.4, 7.6, 2.2], OF.eye, { square: 0.85, fine: g })); // prettier-ignore
  on('ear', () => s.egg([0, -20, 0], [6, 25, 12], OF.teal, { square: 0.9, fine: g }));
  on('tail', () => {
    s.pipe([[0, 0, 0], [0, 10, -9], [0, 14, -20], [0, 24, -22], [0, 30, -32], [0, 42, -33]], 2.6, OF.brass, { round: 6 }); // prettier-ignore
    s.egg([0, 44, -33], [5, 5, 5], OF.orange, { fine: g });
  });
  // the wheel he runs in turns round x: two rims, spokes behind, slats to run on
  s.on(J.drum, () => {
    const n = fine ? 40 : 20,
      r = DRUM + 0.05;
    for (const x of [-0.55, 0.55]) s.pipe(Array.from({ length: n + 1 }, (_, i) => [x, r * sin((i / n) * TAU), r * cos((i / n) * TAU)]), 0.055, OF.crimson, { round: 6 }); // prettier-ignore
    const slats = fine ? 30 : 16;
    for (let i = 0; i < slats; i++) {
      const a = (i / slats) * TAU,
        w = 0.075;
      const p = (e, q, x) => [x, q * sin(a + e), q * cos(a + e)];
      s.sheet(p(-w, r, -0.55), p(-w, r, 0.55), p(w, r, -0.55), p(w, r, 0.55), OF.wood, [0, i * 0.3, 1, i * 0.3 + 0.12], { both: true }); // prettier-ignore
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      s.pipe(
        [
          [-0.6, 0, 0],
          [-0.6, r * sin(a), r * cos(a)],
        ],
        0.04,
        OF.gold,
        { round: 5 },
      );
    }
    s.egg([-0.62, 0, 0], [0.12, 0.16, 0.16], OF.gold, { fine: 8 });
  });
  // the lever, as tall as he is. It turns about its foot
  s.on(J.lever, () => {
    s.pipe(
      [
        [0, 0, 0],
        [0, 1.24, 0],
      ],
      0.034,
      OF.steel,
      { round: 7 },
    );
    s.pipe(
      [
        [0, 1.2, 0],
        [0, 1.5, 0],
      ],
      0.055,
      OF.crimson,
      { round: 8, ends: true },
    );
    s.egg([0, 1.56, 0], [0.085, 0.085, 0.085], OF.gold, { fine: 8 });
    s.at([0, 0, 0], 0, 1, () => s.plank([[-0.2, -0.05], [0.2, -0.05], [0.16, 0.16], [-0.16, 0.16]], -0.09, 0.09, OF.iron, OF.gold)); // prettier-ignore
  });
  return s;
}

// from a to b in two pieces of the same length, the elbow towards `side`
function elbow(a, b, long, side) {
  const d = b.map((v, i) => v - a[i]),
    l = min(hypot(...d), long * 1.995),
    n = unit(d),
    s = side.map((v, i) => v - n[i] * dot(side, n)),
    out = Math.sqrt(max(0, long * long - (l * l) / 4)),
    w = unit(s);
  return [a.map((v, i) => v + (n[i] * l) / 2 + w[i] * out), a.map((v, i) => v + n[i] * l)];
}
// the turn that brings the y axis there
const towards = (d) => {
  const n = unit(d),
    c = cross([0, 1, 0], n),
    q = [c[0], c[1], c[2], 1 + n[1]],
    l = hypot(...q);
  return l < 1e-4 ? [1, 0, 0, 0] : q.map((v) => v / l);
};

export function pair(poses) {
  const at = (name) => poses.of('pair', JOINTS.indexOf(name)),
    hide = (...names) => names.forEach((n) => poses.set(at(n), [0, 0, 0, 1], [0, -50, 0], 0.001));
  return {
    hide,
    // his feet are there, he looks that way. hands: where they are, seen from his feet, in units; look: his head to the side and up
    botch({ foot, turn = 0, size = 1, hands, look = [0, 0], bob = 0, shut = 0, tip = 0 }) {
      const base = times(axis([0, 1, 0], turn), axis([0, 0, 1], tip)),
        k = K * size,
        spot = (p, q = base) => turned(q, p.map((v) => v * k)).map((v, i) => v + foot[i]); // prettier-ignore
      poses.set(at('botch'), base, foot, size);
      const neck = spot([0, 72 + bob, 0]),
        head = times(base, times(axis([0, 1, 0], look[0]), axis([1, 0, 0], -look[1])));
      poses.set(at('head'), head, neck, size);
      for (const [n, x] of [['eyeL', -1], ['eyeR', 1]]) {
        const p = turned(head, [14.5 * x * k, 31 * k, 41.5 * k]);
        poses.set(at(n), times(head, axis([1, 0, 0], shut * 1.45)), p.map((v, i) => v + neck[i]), size);
      } // prettier-ignore
      for (const [n, x] of [['L', -1], ['R', 1]]) {
        const from = spot([27 * x, 60, 0]),
          to = spot(hands[x < 0 ? 0 : 1]),
          [mid, end] = elbow(from, to, ARM * k, turned(base, [x * 0.8, -0.7, -0.3]));
        poses.set(at('arm' + n), towards(mid.map((v, i) => v - from[i])), from, size);
        poses.set(at('fore' + n), towards(end.map((v, i) => v - mid[i])), mid, size);
        poses.set(at('hand' + n), base, end, size);
      } // prettier-ignore
    },
    fetch({ foot, turn = 0, size = 1, run = null, look = [0, 0], tip = 0, pant = 0, t = 0 }) {
      const base = times(axis([0, 1, 0], turn), axis([1, 0, 0], tip)),
        k = K * size,
        rock = run === null ? 0 : 0.06 * sin(run * 2),
        body = times(base, axis([1, 0, 0], rock)),
        hop = run === null ? 0 : 3 * Math.abs(cos(run)),
        put = (p, q = body) => turned(q, p.map((v) => v * k)).map((v, i) => v + foot[i]); // prettier-ignore
      const middle = put([0, hop, 0]);
      poses.set(at('fetch'), body, middle, size);
      // the legs swing round the hips, 40 units up
      for (const [n, side] of [['legA', 0], ['legB', PI]]) {
        const q = times(body, axis([1, 0, 0], run === null ? 0 : 0.62 * sin(run + side)));
        const hip = put([0, 40 + hop, -11]),
          back = turned(q, [0, -40 * k, 11 * k]);
        poses.set(at(n), q, hip.map((v, i) => v + back[i]), size);
      } // prettier-ignore
      const head = times(base, times(axis([0, 1, 0], look[0]), axis([1, 0, 0], -look[1]))),
        neck = put([0, 66 + hop, 20]),
        on = (p) => turned(head, p.map((v) => v * k)).map((v, i) => v + neck[i]); // prettier-ignore
      poses.set(at('nose'), head, neck, size);
      poses.set(at('lookL'), head, on([-9.5, 20, 41]), size);
      poses.set(at('lookR'), head, on([9.5, 20, 41]), size);
      poses.set(
        at('jaw'),
        times(head, axis([1, 0, 0], 0.16 + 0.12 * pant * sin(t * 13))),
        on([0, -9, 22]),
        size,
      );
      poses.set(at('ear'), times(head, axis([0, 0, 1], -0.35 + 0.16 * sin((run ?? t) * 2))), on([-24, 34, 8]), size); // prettier-ignore
      poses.set(at('tail'), times(body, axis([0, 1, 0], 0.5 * sin(t * 9))), put([0, 58 + hop, -44]), size);
    },
    thing: (name, q, where, size = 1) => poses.set(at(name), q, where, size),
  };
}
