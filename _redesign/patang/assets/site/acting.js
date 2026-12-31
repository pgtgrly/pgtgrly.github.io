/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What Botch and Fetch do on the roofs: he lets out string and reels it in, beats the drum, writes on a kite while a monkey
// looks over his shoulder, and at night he pulls at the reel that all the lamps hang on. His dog helps.
import { clip, mix, sin, cos, hypot, PI, abs, max, min } from './paintbox.js';
import { unit, cross } from './eye.js';
import { PLACES } from './path.js';

const X = [1, 0, 0],
  Y = [0, 1, 0],
  Z = [0, 0, 1],
  NONE = [0, 0, 0, 1],
  SIZE = 0.0108; // metres for each hundredth of him
const add = (a, b) => a.map((v, i) => v + b[i]);
// turns, as four numbers
export const axis = (a, turn) => [...a.map((v) => v * sin(turn / 2)), cos(turn / 2)];
export const times = ([a, b, c, d], [e, f, g, h]) => [
  d * e + a * h + b * g - c * f,
  d * f - a * g + b * h + c * e,
  d * g + a * f - b * e + c * h,
  d * h - a * e - b * f - c * g,
];
export function turned(q, v) {
  const t = cross(q, v).map((x, i) => x + q[3] * v[i]),
    u = cross(q, t);
  return v.map((x, i) => x + 2 * u[i]);
}
// the turn that brings "up" onto a direction
function upTo(d) {
  const c = cross(Y, d),
    l = hypot(...c);
  return l < 1e-5 ? (d[1] > 0 ? NONE : axis(X, PI)) : axis(unit(c), Math.atan2(l, d[1]));
}
const ALL = ['botch', 'head', 'eyeL', 'eyeR', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'fetch', 'nose', 'lookL', 'lookR', 'ear', 'tail', 'legA', 'legB', 'jaw', 'reel', 'drum', 'stickL', 'stickR', 'monkey', 'face', 'lash', 'parrot', 'beak', 'lamp', 'brush']; // prettier-ignore

export function acting(joints) {
  // root: where he stands and which way he looks. The rest are his joints
  function botch({ at, yaw = 0, lean = 0, nod = 0, tilt = 0, look = 0, left, right, wide = 1, size = SIZE }) {
    const q = times(axis(Y, yaw), axis(X, lean)),
      put = (p) => add(at, turned(q, p.map((v) => v * size))); // prettier-ignore
    joints.set('botch', q, at, size);
    const neck = put([0, 74, 0]),
      hq = times(q, times(axis(Y, look), times(axis(X, nod), axis(Z, tilt))));
    joints.set('head', hq, neck, size);
    for (const [n, x] of [['eyeL', -1], ['eyeR', 1]])
      joints.set(n, hq, add(neck, turned(hq, [13 * x * size, 31 * size, 40.2 * size])), size, [1, wide, 1]); // prettier-ignore
    for (const [n, x, hand] of [['L', -1, left], ['R', 1, right]]) {
      const shoulder = put([25 * x, 60, 0]),
        to = hand ? put(hand) : put([38 * x, 22, 8]),
        d = to.map((v, i) => v - shoulder[i]),
        long = 30 * size,
        far = hypot(...d),
        reach = max(long, far / 2),
        half = min(far / 2, reach),
        out = Math.sqrt(max(0, reach * reach - half * half)),
        side = unit(cross(cross(d, add(turned(q, [x, -0.7, -0.5]), [0, 0, 1e-4])), d)),
        elbow = shoulder.map((v, i) => v + d[i] / 2 + side[i] * out);
      const upper = elbow.map((v, i) => v - shoulder[i]),
        fore = to.map((v, i) => v - elbow[i]);
      joints.set('arm' + n, upTo(unit(upper)), shoulder, size, [1, hypot(...upper) / size, 1]);
      joints.set('fore' + n, upTo(unit(fore)), elbow, size, [1, hypot(...fore) / size, 1]);
      joints.set('hand' + n, q, to, size);
    } // prettier-ignore
    return { put, q };
  }
  function fetch({ at, yaw = 0, lean = 0, nod = 0, look = 0, tilt = 0, jaw = 0, trot = 0, wag = 0, ear = 0, wide = 1, size = SIZE }) {
    const q = times(axis(Y, yaw), axis(X, lean)),
      put = (p) => add(at, turned(q, p.map((v) => v * size)));
    joints.set('fetch', q, at, size);
    const neck = put([0, 74, 24]),
      hq = times(q, times(axis(Y, look), times(axis(X, nod), axis(Z, tilt)))),
      on = (p) => add(neck, turned(hq, p.map((v) => v * size)));
    joints.set('nose', hq, neck, size);
    joints.set('jaw', times(hq, axis(X, 0.1 + jaw * 0.5)), on([0, -8, 22]), size);
    joints.set('lookL', hq, on([-9, 20, 41]), size, [1, wide, 1]);
    joints.set('lookR', hq, on([9, 20, 41]), size, [1, wide, 1]);
    joints.set('ear', times(hq, axis(Z, -0.25 - ear)), on([-27, 32, 10]), size);
    joints.set('tail', times(q, times(axis(Y, wag), axis(X, 0.1))), put([0, 58, -46]), size);
    for (const [n, s] of [['legA', 1], ['legB', -1]]) joints.set(n, times(q, axis(X, trot * s * 0.5)), put([0, trot ? abs(trot) * 3 * (s > 0 ? 1 : 0.6) : 0, 0]), size);
    return on;
  } // prettier-ignore
  // a blink now and then
  const blink = (t, more = 0) => 1 - 0.92 * clip(1 - abs(((t + more) % 3.7) - 3.5) * 14);
  function monkey({ at, yaw, look, nod = 0.1, t }) {
    joints.set('monkey', axis(Y, yaw), at, SIZE);
    const q = times(axis(Y, yaw + look), axis(X, nod));
    joints.set('face', q, add(at, [0, 57 * SIZE, 2 * SIZE]), SIZE);
    joints.set('lash', times(axis(Y, yaw), axis(Z, 0.12 * sin(t * 1.3))), add(at, turned(axis(Y, yaw), [0, 8 * SIZE, -12 * SIZE])), SIZE);
  } // prettier-ignore
  function parrot({ at, yaw, look, t }) {
    joints.set('parrot', times(axis(Y, yaw), axis(X, 0.05 * sin(t * 2))), at, SIZE);
    joints.set('beak', times(axis(Y, yaw + look), axis(X, 0.1 + 0.12 * sin(t * 3.1))), add(at, turned(axis(Y, yaw), [0, 26 * SIZE, 5 * SIZE])), SIZE); // prettier-ignore
  }
  const lamp = (at, sway = 0) => joints.set('lamp', axis(Z, sway), at, SIZE);

  // Gives back where the reel is, or the kite that Fetch has caught. `beat`: seconds since the last beat of the drum, `pull`: how
  // far the lamps are pulled up, `tug`: 1 when somebody has just pulled at the string, `stand`: his place at night, and how
  // much room there is behind him
  return function act({ t, u, beat, side, pull = 0, tug = 0, stand }) {
    for (const n of ALL) joints.set(n, NONE, [0, 0, 0], 0);
    if (u < 1.5) {
      // hand over hand: the reel lies in the crook of his arm and turns
      const { x, y, z } = PLACES.studio,
        haul = sin(t * 3.4),
        lean = -0.12 - 0.05 * haul - 0.2 * tug;
      const at = [x + 0.26, y, z];
      const { put, q } = botch({
        at,
        yaw: 0.12,
        lean,
        nod: -0.2 + 0.03 * sin(t * 1.3),
        look: 0.16 * sin(t * 0.6),
        tilt: 0.05 * sin(t * 0.9),
        left: [-22 + 4 * haul, 76 + 15 * haul, 42],
        right: [18, 70 - 17 * haul, 44],
        wide: blink(t) * (1 + 0.2 * tug),
      });
      const reel = put([3, 30, 40]);
      joints.set('reel', times(times(q, axis(Y, 0.25)), axis(X, -t * 5 - 3 * tug)), reel, SIZE);
      const hop = max(0, sin(t * 5.2)) * 0.1;
      fetch({ at: [x - 0.86, y + hop, z + 0.05], yaw: 0.5, lean: -0.12 - hop, nod: -0.32 + 0.08 * sin(t * 5.2), look: 0.15 * sin(t * 0.8), wag: 0.7 * sin(t * 13), ear: 0.5 * hop * 8, jaw: 0.3 + 0.7 * max(0, sin(t * 5.2)), wide: blink(t, 1.3) }); // prettier-ignore
      return { hand: put([-22 + 4 * haul, 80 + 15 * haul, 46]) };
    }
    if (u < 2.5) {
      const { x, y, z } = PLACES.talks,
        hit = Math.exp(-beat * 9),
        up = side ? 1 : 0;
      const at = [x + 0.26, y + 0.05 * Math.exp(-beat * 6) * sin(min(1, beat * 5) * PI), z];
      const { put, q } = botch({
        at,
        yaw: -0.12,
        lean: 0.02,
        nod: 0.12 - 0.22 * hit + 0.05 * sin(t * 1.4),
        tilt: (up ? 0.14 : -0.14) * (0.5 + hit),
        look: 0.1 * sin(t * 0.7),
        left: [-52, 52 + (up ? 4 : 34 * (1 - hit)), 28],
        right: [52, 52 + (up ? 34 * (1 - hit) : 4), 28],
        wide: blink(t) * (1 + 0.15 * hit),
      });
      joints.set('drum', times(q, axis(X, t * 0.02)), put([0, 34, 36]), SIZE);
      for (const [n, s] of [['L', -1], ['R', 1]]) {
        const mine = (s > 0) === !!up;
        joints.set('stick' + n, times(q, times(axis(Z, s * (mine ? mix(1.25, 0.6, 1 - hit) : 1.0)), axis(X, 0.3))), put([s * 52, 52 + (mine ? 34 * (1 - hit) : 4), 28]), SIZE);
      } // prettier-ignore
      // the dog dances to it, on two legs
      const step = sin(t * 7.2);
      const snout = fetch({ at: [x - 0.88, y + 0.06 * abs(step), z + 0.05], yaw: 0.35 + 0.5 * sin(t * 1.8), lean: -0.75 + 0.1 * step, nod: 0.5, look: 0.2 * step, tilt: 0.2 * step, wag: 0.8 * sin(t * 12), ear: 0.4 + 0.4 * step, jaw: 0.6, trot: step, wide: blink(t, 1.3) }); // prettier-ignore
      // the children ran after the kite that was cut, and he has it
      const swing = 0.5 + 0.16 * step;
      return {
        caught: {
          at: add(snout([4, -10, 46]), [0.24 * sin(swing), -0.3 * cos(swing), 0.1]),
          nose: [-sin(swing), cos(swing), 0.12],
        },
      };
    }
    if (u < 3.4) {
      // he sits on the wall and writes on a kite that leans on his knees
      const { x, y, z } = PLACES.writing,
        line = (t * 0.32) % 1,
        dab = 0.5 + 0.5 * sin(t * 9);
      const at = [x + 0.3, y - 0.16, z];
      const pen = [mix(20, -4, 1 - line), 66 - 5 * Math.floor((t * 0.32) % 3) + 2 * dab, 40];
      const { put, q } = botch({
        at,
        yaw: -0.3,
        lean: 0.05,
        nod: 0.34,
        look: mix(0.1, -0.12, line),
        tilt: 0.06 * sin(t * 0.7),
        left: [-34, 40, 34],
        right: pen,
        wide: blink(t),
      });
      joints.set(
        'brush',
        times(q, times(axis(Z, -0.35), axis(X, -0.7))),
        put([pen[0], pen[1], pen[2] + 6]),
        SIZE,
      );
      monkey({ at: [x - 0.5, y, z - 0.05], yaw: 0.45, look: 0.3 + 0.25 * sin(t * 0.8), nod: 0.3, t });
      lamp([x + 1.12, y + 0.5, z + 0.1], 0.06 * sin(t * 1.4));
      parrot({ at: put([4, 156, -3]), yaw: 0.6, look: 0.5 * sin(t * 0.9), t });
      fetch({ at: [x - 1.0, y, z - 0.75], yaw: 0.5, nod: 0.05 + 0.06 * sin(t * 1.1), look: 0.3 * sin(t * 0.5), tilt: 0.25, wag: 0.3 * sin(t * 4), ear: 0.1, jaw: 0.2, wide: blink(t, 2.1) }); // prettier-ignore
      return { paper: { at: put([2, 48, 38]), up: turned(q, [0, 0.94, -0.34]), q } };
    }
    // at night, on the next roof: he throws himself back with the reel, and the dog hangs on it with his teeth
    const [x, y, z, room] = stand,
      haul = clip(pull),
      shake = 0.02 * sin(t * 23) * haul;
    const { put, q } = botch({
      at: [x, y, z],
      yaw: 0.55,
      lean: mix(0.16, -0.42, haul) + shake,
      nod: mix(0.15, -0.35, haul),
      look: 0.1 * sin(t * 0.6),
      left: [mix(-16, -14, haul), mix(34, 58, haul), 44],
      right: [mix(20, 16, haul), mix(34, 58, haul), 44],
      wide: blink(t) * mix(1, 1.15, haul),
    });
    const reel = put([1, mix(36, 60, haul), 46]);
    joints.set('reel', times(q, axis(X, -haul * 9)), reel, SIZE);
    fetch({ at: [x + mix(0.2, 0.05, haul), y, z - room], yaw: 0.2, lean: mix(0.05, -0.2, haul), nod: 0.1, wag: 0.6 * sin(t * 10), ear: 0.3, jaw: 0.2, wide: blink(t, 1.9) }); // prettier-ignore
    lamp(room > 0.9 ? [x - 0.7, y + 0.35, z + 0.2] : [-5.8, 13.4, -7.2]);
    return { reel };
  };
}
