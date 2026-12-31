/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, who make glass out of a volcano: he has the pipe, a leather apron and thick gloves, she the bellows and a
// lamp on her collar. They are one and the same pair wherever the page is: at the foot of the name, at the furnace, in the boat.
import { OF } from './matter.js';
import { axis, times, turned, cross, dot, unit } from './eye.js';
import { sin, cos, hypot, min, max, PI, TAU } from './paintbox.js';

export const JOINTS = ['botch', 'head', 'visor', 'eyeL', 'eyeR', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'fetch', 'nose', 'lookL', 'lookR', 'ear', 'ear2', 'tail', 'legA', 'legB', 'jaw', 'lantern', 'hammer', 'pipe', 'gob', 'skin', 'bellows', 'boat', 'oar']; // prettier-ignore
const K = 0.042, // of a unit of the drawing: he is four metres tall, so that one sees him from a mountain
  ARM = 25; // units, upper arm and forearm

export function crewShape(s, fine, first) {
  const J = Object.fromEntries(JOINTS.map((n, i) => [n, first + i])),
    f = fine ? 16 : 8,
    g = fine ? 10 : 5;
  const on = (j, make) => s.on(J[j], () => s.at([0, 0, 0], 0, K, make));
  const ring = (at, r, t, of, nod = 0) =>
    s.at(at, 0, 1, () => {
      const n = fine ? 24 : 12;
      s.pipe(Array.from({ length: n + 1 }, (_, i) => [r * sin((i / n) * TAU), 0, r * cos((i / n) * TAU)]), t, of, { round: fine ? 7 : 4 }); // prettier-ignore
    }, nod); // prettier-ignore
  const n = fine ? 22 : 12;
  on('botch', () => {
    for (const x of [-1, 1]) {
      s.pipe([[13 * x, 32, 0], [14 * x, 10, 1]], 7.5, OF.rubber, { round: g });
      s.egg([15 * x, 7, 5], [13.5, 8.5, 18], OF.leather, { square: 0.75, fine: g });
      s.box([15 * x - 13, 0, -13], [15 * x + 13, 3, 23], OF.iron);
    } // prettier-ignore
    // a body like a boiler, with a hoop round it
    s.lathe([[14, 24], [25, 29], [28, 40], [28, 58], [24, 69], [12, 74]], OF.orange, { round: n, hard: false });
    ring([0, 60, 0], 28, 2, OF.brass);
    for (let i = 0; i < 9; i++) s.egg([28.6 * sin(i * 0.7 + 2), 60, 28.6 * cos(i * 0.7 + 2)], [2, 2, 2], OF.brass, { fine: 4 }); // prettier-ignore
    // the apron, burnt at its hem
    s.lathe([[30.5, 16], [30, 30], [29.6, 42], [29.2, 54]], OF.hide, { round: 9, from: -0.95, to: 0.95, hard: false });
    s.lathe([[31.2, 37], [31, 49]], OF.leather, { round: 5, from: -0.4, to: 0.4, hard: false });
    ring([0, 48, 0], 29, 1.7, OF.leather);
    ring([0, 75, 0], 13, 4, OF.rubber);
  }); // prettier-ignore
  on('head', () => {
    s.egg([0, 30, 0], [45, 36, 37], OF.orange, { square: 0.66, fine: f });
    s.egg([0, 28, 15], [37, 25, 25], OF.screen, { square: 0.64, fine: f });
    for (const x of [-1, 1]) {
      s.at([44 * x, 30, 0], x * PI * 0.5, 1, () => s.lathe([[13, 0], [13, 5], [8, 7], [0.4, 7]], OF.brass, { round: fine ? 16 : 8 })); // prettier-ignore
      s.egg([45 * x, 30, 0], [6, 13, 13], OF.brass, { square: 0.8, fine: g });
    }
    // a short chimney: he is steam-driven, a little
    s.lathe([[5, 62], [5, 74], [7.5, 75], [7.5, 79], [4, 79]], OF.iron, { round: 10 });
  }); // prettier-ignore
  // the welder's glass that he pulls down in front of the fire
  on('visor', () => {
    s.lathe([[41, -13], [43, 0], [41, 13]], OF.iron, { round: fine ? 14 : 8, from: -1.05, to: 1.05, hard: false });
    s.lathe([[42.6, -8], [44, 0], [42.6, 8]], OF.amber, { round: fine ? 12 : 6, from: -0.82, to: 0.82, hard: false });
  }); // prettier-ignore
  for (const e of ['eyeL', 'eyeR']) on(e, () => s.egg([0, 0, 0], [6.4, 10.5, 2.6], OF.eye, { square: 0.7, fine: g })); // prettier-ignore
  for (const n1 of ['L', 'R']) {
    const x = n1 === 'L' ? 1 : -1;
    on('arm' + n1, () => (s.pipe([[0, 0, 0], [0, ARM, 0]], 5, OF.rubber, { round: g }), s.egg([0, 0, 0], [8.5, 8.5, 8.5], OF.orange, { fine: g }))); // prettier-ignore
    on('fore' + n1, () => (s.pipe([[0, 0, 0], [0, 12, 0]], 5.2, OF.rubber, { round: g }), s.lathe([[6, 8], [9.5, 11], [10.5, ARM], [9, ARM + 1]], OF.hide, { round: g + 2, hard: false }))); // prettier-ignore
    on('hand' + n1, () => {
      s.egg([0, 0, 0], [11, 12, 10], OF.hide, { square: 0.75, fine: g });
      s.egg([8 * x, 2, 5], [4.8, 8, 5], OF.hide, { fine: g });
    });
  }
  on('fetch', () => {
    s.egg([0, 48, -12], [22, 21, 38], OF.ivory, { square: 0.78, fine: f });
    // a saddle cloth of leather, so that no spark burns her
    s.egg([0, 50, -14], [23, 20.6, 22], OF.hide, { square: 0.78, fine: f });
    s.pipe([[0, 56, 12], [0, 70, 22]], 13.5, OF.ivory, { round: f });
    ring([0, 67, 21], 15, 3.6, OF.teal, 0.5);
  }); // prettier-ignore
  for (const [x, z, j] of [[-13, 14, 'legA'], [13, 14, 'legB'], [-13, -36, 'legB'], [13, -36, 'legA']])
    on(j, () =>
      s.at([0, 0, 0], 0, 1, () => {
        s.pipe([[x, 40, z], [x, 24, z + 2], [x, 9, z]], 7.2, OF.ivory, { round: g });
        s.egg([x, 6.5, z + 3.5], [9.5, 7, 12], OF.teal, { square: 0.8, fine: g });
      }),
    ); // prettier-ignore
  on('nose', () => {
    s.egg([0, 14, 12], [29, 24, 27], OF.ivory, { square: 0.72, fine: f });
    s.egg([0, 19, 24], [22.5, 15.5, 17], OF.screen, { square: 0.68, fine: f });
    s.egg([0, 0, 36], [12.5, 9.5, 17], OF.ivory, { square: 0.82, fine: f });
    s.egg([0, 6, 51], [5.6, 4.4, 4.2], OF.rubber, { fine: g });
    // goggles, pushed up
    for (const x of [-1, 1]) s.at([10 * x, 38, 20], 0, 1, () => (s.lathe([[8, -3], [9, 4]], OF.brass, { round: n / 2 }), s.disc(8, 2.6, OF.amber, { round: n / 2 })), 0.9); // prettier-ignore
  });
  on('jaw', () => s.egg([0, 0, 12], [9.5, 4, 15], OF.ivory, { square: 0.85, fine: g }));
  for (const e of ['lookL', 'lookR']) on(e, () => s.egg([0, 0, 0], [4.6, 7.4, 2.2], OF.eye, { square: 0.8, fine: g })); // prettier-ignore
  on('ear', () => s.egg([0, -20, 0], [5.5, 25, 12], OF.teal, { square: 0.85, fine: g }));
  on('ear2', () => s.egg([0, 16, 0], [5.5, 18, 10], OF.teal, { square: 0.85, fine: g }));
  on('tail', () => {
    s.pipe([[0, 0, 0], [0, 10, -9], [0, 14, -20], [0, 24, -22], [0, 30, -32], [0, 42, -33]], 2.6, OF.copper, { round: 6 }); // prettier-ignore
    s.egg([0, 44, -33], [5, 5, 5], OF.orange, { fine: g });
  });
  on('lantern', () => {
    s.lathe([[1, 5], [6, 3], [7, 0]], OF.brass, { round: 8 });
    s.lathe([[5.4, 0], [6, -6], [5.4, -12]], OF.melt, { round: 8, hard: false });
    s.lathe([[7, -12], [7, -15], [0.4, -15]], OF.brass, { round: 8 });
  }); // prettier-ignore
  on('hammer', () => {
    s.pipe([[0, -8, 0], [0, 46, 0]], 2.4, OF.wood, { round: 6 });
    s.box([-15, 44, -7], [15, 58, 7], OF.steel);
  }); // prettier-ignore
  // the pipe, with which one takes glass out of the fire: y is along it, and its end is over 0
  on('pipe', () => {
    s.pipe([[0, 0, 0], [0, 84, 0]], 1.7, OF.steel, { round: 7, ends: true });
    s.pipe([[0, 60, 0], [0, 78, 0]], 2.8, OF.wood, { round: 7, ends: true });
  }); // prettier-ignore
  on('gob', () => s.lathe([[1, 3], [4, 0], [9, -7], [12, -15], [11, -23], [6, -29], [0.3, -31]], OF.melt, { round: n, hard: false })); // prettier-ignore
  on('skin', () => s.lathe([[1.2, 3], [4.4, 0], [9.6, -7], [12.8, -15], [11.6, -23.4], [6.4, -29.8], [0.3, -31.8]], OF.cobalt, { round: n, hard: false })); // prettier-ignore
  // the upper board of the bellows, hinged at 0
  on('bellows', () => {
    s.at([0, 0, 0], 0, 1, () => s.box([-20, 0, -2], [20, 4, 58], OF.wood, 0.05));
    s.box([-13, 4, 36], [13, 6, 54], OF.leather);
    for (const x of [-16, 16]) for (const z of [8, 30, 50]) s.egg([x, 4.4, z], [2, 1.2, 2], OF.brass, { fine: 4 });
  });
  on('boat', () => boat(s, fine));
  on('oar', () => {
    s.pipe([[0, 0, 0], [0, 104, 0]], 2.2, OF.pale, { round: 6 });
    s.egg([0, -10, 0], [7, 20, 1.6], OF.orange, { square: 0.7, fine: 6 });
  }); // prettier-ignore
}
// planks bent round ribs. Units of the drawing, the bow towards z
function boat(s, fine) {
  const long = 118,
    rows = 5,
    columns = fine ? 20 : 12;
  const at = (a, b, out = 0) => {
    const e = b * 2 - 1, // from the stern to the bow
      w = (1 - Math.abs(e) ** 2.4 * (e > 0 ? 1 : 0.55)) * 43,
      k = a ** 0.7;
    return [(w + out) * k, 4 + 25 * a ** 1.8 + 15 * Math.abs(e) ** 3, e * long * (0.93 + 0.07 * a)];
  };
  for (const x of [-1, 1])
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < columns; c++) {
        const q = (i, j, o) => {
          const p = at((r + i) / rows, (c + j) / columns, o);
          return [p[0] * x, p[1], p[2]];
        };
        const of = r === rows - 1 ? OF.teal : r % 2 ? OF.pale : OF.wood;
        const [a, b, d, e] = [q(0, 0, 1.4), q(0, 1, 1.4), q(1, 0, 0), q(1, 1, 0)];
        if (x > 0) s.sheet(a, b, d, e, of, [c / columns, r * 0.5, (c + 1) / columns, r * 0.5 + 0.45], { both: true });
        else s.sheet(b, a, e, d, of, [c / columns, r * 0.5, (c + 1) / columns, r * 0.5 + 0.45], { both: true });
      }
  for (const x of [-1, 1]) s.pipe(Array.from({ length: 13 }, (_, i) => { const p = at(1, i / 12, 1); return [p[0] * x, p[1] + 1, p[2]]; }), 2.4, OF.orange, { round: 6 }); // prettier-ignore
  for (const z of [-62, 6, 60]) s.box([-34 + Math.abs(z) * 0.14, 20, z - 8], [34 - Math.abs(z) * 0.14, 23, z + 8], OF.pale, 0.05); // prettier-ignore
  // a post with a lamp at the bow
  s.pipe([[0, 30, 104], [0, 84, 112]], 2, OF.wood, { round: 6 }); // prettier-ignore
  s.at([0, 78, 118], 0, 1.3, () => {
    s.lathe([[1, 8], [8, 4], [9, 0]], OF.brass, { round: 8 });
    s.hot(1.1, () => s.lathe([[6.6, 0], [7.4, -7], [6.6, -14]], OF.melt, { round: 8, hard: false }));
    s.lathe([[9, -14], [9, -17], [0.4, -17]], OF.brass, { round: 8 });
  }); // prettier-ignore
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
export const towards = (d) => {
  const n = unit(d),
    c = cross([0, 1, 0], n),
    q = [c[0], c[1], c[2], 1 + n[1]],
    l = hypot(...q);
  return l < 1e-4 ? [1, 0, 0, 0] : q.map((v) => v / l);
};

export function crew(poses) {
  const at = (name) => poses.of('crew', JOINTS.indexOf(name)),
    NONE = [0, 0, 0, 1],
    hide = (...names) => names.forEach((n) => poses.set(at(n), NONE, [0, -900, 0], 0.001));
  const PROPS = ['hammer', 'pipe', 'gob', 'skin', 'bellows', 'boat', 'oar'];
  hide(...JOINTS);
  return {
    K,
    hide,
    clear: () => hide(...PROPS),
    // his feet are there, he looks that way. hands: where they are, seen from his feet, in units of the drawing
    // look: his head to the side and up. visor: 0 up on his forehead, 1 in front of his eyes
    botch({ foot, turn = 0, size = 1, hands, look = [0, 0], bob = 0, shut = 0, tip = 0, visor = 0, seat = 0 }) {
      const base = times(axis([0, 1, 0], turn), axis([1, 0, 0], tip)),
        k = K * size,
        spot = (p, q = base) => turned(q, p.map((v) => v * k)).map((v, i) => v + foot[i]); // prettier-ignore
      poses.set(at('botch'), base, spot([0, -seat, 0]), size);
      const neck = spot([0, 73 + bob - seat, 0]),
        head = times(base, times(axis([0, 1, 0], look[0]), axis([1, 0, 0], -look[1]))),
        on = (p) => turned(head, p.map((v) => v * k)).map((v, i) => v + neck[i]); // prettier-ignore
      poses.set(at('head'), head, neck, size);
      poses.set(at('visor'), times(head, axis([1, 0, 0], -0.95 * (1 - visor))), on([0, 30, 1]), size * 1.06);
      for (const [n, x] of [['eyeL', -1], ['eyeR', 1]])
        poses.set(at(n), times(head, axis([1, 0, 0], shut * 1.45)), on([14.5 * x, 29, 40.6]), size); // prettier-ignore
      for (const [n, x] of [['L', -1], ['R', 1]]) {
        const from = spot([28 * x, 61 - seat, 0]),
          to = spot(hands[x < 0 ? 0 : 1]),
          [mid, end] = elbow(from, to, ARM * k, turned(base, [x * 0.8, -0.7, -0.3]));
        poses.set(at('arm' + n), towards(mid.map((v, i) => v - from[i])), from, size);
        poses.set(at('fore' + n), towards(end.map((v, i) => v - mid[i])), mid, size);
        poses.set(at('hand' + n), base, end, size);
      } // prettier-ignore
      return { spot };
    },
    // bend: she sits. paws: her front legs reach out so far
    fetch({ foot, turn = 0, size = 1, run = null, look = [0, 0], tip = 0, pant = 0, t = 0, wag = 1, lit = 1 }) {
      const base = times(axis([0, 1, 0], turn), axis([1, 0, 0], tip)),
        k = K * size,
        rock = run === null ? 0 : 0.06 * sin(run * 2),
        body = times(base, axis([1, 0, 0], rock)),
        hop = run === null ? 0 : 3 * Math.abs(cos(run)),
        put = (p, q = body) => turned(q, p.map((v) => v * k)).map((v, i) => v + foot[i]); // prettier-ignore
      poses.set(at('fetch'), body, put([0, hop, 0]), size);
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
      poses.set(at('lookL'), head, on([-9.5, 20, 40.4]), size);
      poses.set(at('lookR'), head, on([9.5, 20, 40.4]), size);
      poses.set(at('jaw'), times(head, axis([1, 0, 0], 0.16 + 0.12 * pant * sin(t * 13))), on([0, -9, 22]), size);
      const flap = 0.14 * sin((run ?? t * 1.7) * 2);
      poses.set(at('ear'), times(head, axis([0, 0, 1], -0.4 + flap)), on([-24, 34, 8]), size);
      poses.set(at('ear2'), times(head, axis([0, 0, 1], -0.35 - flap * 0.4)), on([23, 30, 8]), size);
      poses.set(at('tail'), times(body, axis([0, 1, 0], 0.5 * wag * sin(t * 9))), put([0, 58 + hop, -44]), size);
      const lamp = put([0, 52 + hop, 36]);
      poses.set(at('lantern'), times(base, axis([1, 0, 0], 0.16 * sin((run ?? t * 0.9) * 2))), lamp, size);
      poses.extra(at('lantern'), lit);
      return { lamp };
    },
    // a prop: its turn, its place, how large, how hot
    thing(name, q, where, size = 1, heat = 0) {
      poses.set(at(name), q, where, size);
      poses.extra(at(name), heat);
    },
  };
}
