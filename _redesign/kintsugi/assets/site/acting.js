/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What Botch and Fetch do. He holds the plate, lets go to wave, and it is gone. Both look over the edge. Then the dog brings
// the pieces, he lets the lamp down, and in the dark the two of them hold up what came of it.
import { ease, clip, mix, sin, cos, hypot, PI, abs, max, min } from './paintbox.js';
import { axis, times, turned, unit, cross } from './eye.js';
import { SLIP, HIT, BENCH, lying, FLAT } from './pieces.js';
import { TILT } from './plate.js';

const X = [1, 0, 0],
  Y = [0, 1, 0],
  Z = [0, 0, 1];
const add = (a, b) => a.map((v, i) => v + b[i]);
const lerp = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
// the turn that brings "up" onto a direction
function upTo(d) {
  const c = cross(Y, d),
    l = hypot(...c);
  return l < 1e-5 ? (d[1] > 0 ? [0, 0, 0, 1] : axis(X, PI)) : axis(unit(c), Math.atan2(l, d[1]));
}

const BOTCH = ['botch', 'head', 'eyeL', 'eyeR', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR'];

export function acting(joints) {
  const SIZE = 0.86;
  // root: where he stands and which way he looks. The rest are his joints
  function botch({ at, yaw = 0, lean = 0, nod = 0, tilt = 0, look = 0, left, right, wide = 1, size = SIZE }) {
    if (!size) return void BOTCH.forEach((n) => joints.set(n, [0, 0, 0, 1], at, 0));
    const q = times(axis(Y, yaw), axis(X, lean)),
      put = (p) =>
        add(
          at,
          turned(
            q,
            p.map((v) => v * size),
          ),
        );
    joints.set('botch', q, at, size);
    const neck = put([0, 74, 0]),
      hq = times(q, times(axis(Y, look), times(axis(X, nod), axis(Z, tilt))));
    joints.set('head', hq, neck, size);
    for (const [n, x] of [['eyeL', -1], ['eyeR', 1]])
      joints.set(n, hq, add(neck, turned(hq, [13 * x * size, 31 * size, 40.2 * size])), size, [1, wide, 1]); // prettier-ignore
    for (const [n, x, hand] of [['L', -1, left], ['R', 1, right]]) {
      const shoulder = put([25 * x, 60, 0]),
        to = hand ?? put([38 * x, 22, 8]),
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
      joints.set('hand' + n, times(hq, axis(Z, 0)), to, size);
    } // prettier-ignore
    return put;
  }
  function fetch({
    at,
    yaw = 0,
    lean = 0,
    nod = 0,
    look = 0,
    tilt = 0,
    jaw = 0,
    trot = 0,
    wag = 0,
    ear = 0,
    wide = 1,
    size = SIZE,
  }) {
    const q = times(axis(Y, yaw), axis(X, lean)),
      put = (p) =>
        add(
          at,
          turned(
            q,
            p.map((v) => v * size),
          ),
        );
    joints.set('fetch', q, at, size);
    const neck = put([0, 74, 24]),
      hq = times(q, times(axis(Y, look), times(axis(X, nod), axis(Z, tilt)))),
      on = (p) =>
        add(
          neck,
          turned(
            hq,
            p.map((v) => v * size),
          ),
        );
    joints.set('nose', hq, neck, size);
    joints.set('jaw', times(hq, axis(X, 0.1 + jaw * 0.5)), on([0, -8, 22]), size);
    joints.set('lookL', hq, on([-9, 20, 41]), size, [1, wide, 1]);
    joints.set('lookR', hq, on([9, 20, 41]), size, [1, wide, 1]);
    joints.set('ear', times(hq, axis(Z, -0.25 - ear)), on([-27, 32, 10]), size);
    joints.set('tail', times(q, times(axis(Y, wag), axis(X, 0.1))), put([0, 58, -46]), size);
    for (const [n, s] of [['legA', 1], ['legB', -1]]) joints.set(n, times(q, axis(X, trot * s * 0.5)), put([0, trot ? abs(trot) * 3 * (s > 0 ? 1 : 0.6) : 0, 0]), size); // prettier-ignore
    return on;
  }
  // a blink now and then
  const blink = (t, more = 0) => 1 - 0.92 * clip(1 - abs(((t + more) % 3.7) - 3.5) * 14);

  // gives back where Fetch holds a piece, if he holds one
  return function act({ t, u, lamp, plate, raise, spin, wide = 0 }) {
    joints.set('bench', [0, 0, 0, 1], [0, BENCH, -100], u < 0.7 ? 1 : 0);
    joints.set('wheel', [0, 0, 0, 1], [0, 0, 60], u > 0.7 ? 1 : 0);
    joints.set('lamp', axis(Y, 0.4), lamp, 1);
    joints.set('cord', [0, 0, 0, 1], add(lamp, [0, 34, 0]), 1, [1, 1700, 1]);
    if (u < 0.7) {
      // on the bench
      const wave = ease((t - 0.3) / 0.25) * (1 - ease((t - 1.12) / 0.2)),
        oh = ease((t - SLIP - 0.06) / 0.2),
        down = ease((t - 1.25) / 0.6),
        c = plate.at;
      const rim = (a) => add(c, turned(plate.q, [100 * cos(a), 100 * sin(a), 8]));
      const at = lerp([0, BENCH + 118, -172], [-60, BENCH, -146], down);
      const hold = (a, k, off) => lerp(rim(a), off, k);
      const face = (x) => add(at, [x * 41, 97, 34]);
      const shrug = 0.5 + 0.5 * sin(t * 0.7);
      botch({
        at,
        yaw: 0.1 * down,
        nod: mix(0.02, 0.36, ease((t - SLIP) / 0.3)) + 0.02 * sin(t * 1.7),
        tilt: 0.12 * wave + 0.05 * sin(t * 0.8) * down,
        look: mix(0, 0.22 * shrug, down),
        left: hold(2.2, oh, lerp(face(-1), add(at, [-30, 60, 30]), 0)),
        right: lerp(hold(0.92, wave, add(at, [66 + 9 * sin(t * 17), 108, 30])), face(1), oh),
        wide: blink(t) * mix(1, 1.24, oh),
      });
      const drop = ease((t - HIT) / 0.3);
      fetch({
        at: lerp([92, BENCH, -150], [60, BENCH, -150], down),
        yaw: mix(-0.35, -0.12, down),
        nod: mix(-0.05, 0.42, ease((t - SLIP) / 0.25)) + 0.03 * sin(t * 1.3),
        look: mix(-0.25, -0.35 * (1 - shrug), down),
        wag: sin(t * 13) * 0.7 * (1 - ease((t - SLIP) / 0.1)) + 0.25 * sin(t * 1.4) * down,
        ear: 0.5 * drop + 0.1 * sin(t * 2),
        jaw: 0.6 * drop,
        wide: blink(t, 1.3) * mix(1, 1.2, oh),
      });
      return null;
    }
    if (u < 2.2) {
      // on the floor in front of the window: one looks for pieces, the other lets the lamp down
      const a = t * 0.42,
        x = 150 * sin(a),
        z = 300 + 46 * cos(a),
        run = sin(t * 9);
      const on = fetch({ at: [x, abs(run) * 4, z], yaw: Math.atan2(cos(a) * 150, -sin(a) * 46), trot: run, nod: 0.12 + 0.05 * run, wag: 0.5 * sin(t * 11), jaw: 0.5, ear: 0.2 * run, wide: blink(t) }); // prettier-ignore
      const at = [-150, 0, 330];
      botch({ at, yaw: PI + 0.5, nod: -0.3, look: -0.2, left: add(at, [18, 150 + 10 * sin(t), -10]), right: add(at, [-4, 124 - 10 * sin(t), -14]), wide: blink(t, 2) }); // prettier-ignore
      return {
        at: on([0, -6, 56]),
        q: times(axis(Y, Math.atan2(cos(a) * 150, -sin(a) * 46)), axis(X, -1.2)),
      };
    }
    if (u < 2.5) {
      // from the bottom of the crack: the dog jumps over it, as large as a cloud
      const k = clip((u - 2.24) / 0.22),
        x = mix(-190, 190, k);
      const on = fetch({ at: [x * 1.1, 24 - 16 * wide + 26 * sin(k * PI), 226], yaw: PI / 2, lean: 0.25 - 0.5 * k, trot: 1, nod: -0.05, look: 0.35, wag: sin(t * 9), jaw: 0.5, ear: 0.6, wide: blink(t) }); // prettier-ignore
      botch({ at: [0, BENCH, 0], size: 0 });
      return { at: on([0, -6, 56]), q: times(axis(Y, PI / 2), axis(X, -1.3)) };
    }
    // behind the far rim, as large as mountains. Then behind the plate, which the two of them hold up
    const p = lying(raise, FLAT + (-TILT - FLAT) * spin),
      up = ease(raise * 1.4),
      rim = (a) =>
        add(
          p.at,
          turned(times(axis(Y, PI), axis(X, (-PI / 2) * (1 - raise))), [100 * cos(a), 100 * sin(a), 0]),
        );
    const b = lerp([33, 4, 226], [41, 150, 92], up),
      f = lerp([-39, 6, 222], [-37, 155, 98], up);
    const bow = ease((u - 2.72) / 0.16) * (1 - ease((u - 3.08) / 0.16));
    const hands = up > 0.5;
    botch({
      at: b,
      yaw: PI + mix(0.12, 0.05, up),
      nod: mix(0.34, 0.3, up) + 0.02 * sin(t * 1.1),
      tilt: 0.06 * sin(t * 0.6),
      look: mix(-0.1, -0.12 + 0.14 * sin(t * 0.5), up),
      left: hands ? rim(1.3) : add(b, [-32, 60 + 2 * sin(t * 1.5), -26]),
      right: hands ? rim(2.45) : add(b, [34, 28, -18]),
      wide: blink(t),
    });
    const on = fetch({
      at: f,
      yaw: PI - mix(0.14, 0.05, up),
      lean: 0.22 * bow,
      nod: mix(0.12 + 0.5 * bow, 0.24, up) + 0.02 * sin(t * 1.4),
      look: mix(0.1, 0.1 + 0.12 * sin(t * 0.43), up),
      wag: 0.6 * sin(t * mix(5, 9, up)),
      jaw: 0.3,
      wide: blink(t, 1.9),
      ear: 0.1 * sin(t * 1.9),
    });
    return { at: on([0, -12, 56]), q: axis(X, -PI / 2 - 0.2) };
  };
}
