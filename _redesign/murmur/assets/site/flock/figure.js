/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Birds that hold the shape of the robot or the dog, as big as the sky. They stream round every limb while it moves.
import { rng } from '../kit/shape.js';
import { BUILD, point, stand } from '../crew/bones.js';
import { AWAY } from './birds.js';

const TAU = Math.PI * 2;
const STEPS = 96; // points round a limb
// how thick the birds fly on each stuff, and how much wing they show there
const THICK = {
  screen: 3.4,
  shell: 1.25,
  light: 0.8,
  belly: 0.9,
  body: 2.1,
  dark: 1.9,
  ear: 2.6,
  tail: 2.4,
  steel: 2.4,
  lamp: 3.4,
  collar: 3,
  eye: 9,
};
const TONE = {
  screen: 1,
  shell: 0.62,
  light: 0.4,
  belly: 0.4,
  body: 0.86,
  dark: 0.8,
  ear: 0.95,
  tail: 0.95,
  steel: 0.95,
  lamp: 2,
  collar: 1,
  eye: 2,
};

// a part as rings along its longest side: { from, along, one, two }, where `one` and `two` reach from the middle to the skin
function rings(part) {
  if (part.kind === 'bar') {
    const { at, to, thick } = part;
    const d = to.map((v, i) => v - at[i]);
    const long = Math.hypot(...d);
    const axis = d.map((v) => v / long);
    const other = Math.abs(axis[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const one = [
      axis[1] * other[2] - axis[2] * other[1],
      axis[2] * other[0] - axis[0] * other[2],
      axis[0] * other[1] - axis[1] * other[0],
    ];
    const two = [
      axis[1] * one[2] - axis[2] * one[1],
      axis[2] * one[0] - axis[0] * one[2],
      axis[0] * one[1] - axis[1] * one[0],
    ];
    return {
      mid: at.map((v, i) => (v + to[i]) / 2),
      axis: d.map((v) => v / 2),
      one: one.map((v) => v * thick),
      two: two.map((v) => v * thick),
      square: 1,
      area: long * 2 * thick,
      cap: thick / (long / 2),
    };
  }
  const [a, b, c] = part.r;
  const wide = a >= b;
  return {
    mid: part.at,
    axis: wide ? [a, 0, 0] : [0, b, 0],
    one: wide ? [0, b, 0] : [a, 0, 0],
    two: [0, 0, c],
    square: part.kind === 'box' ? 0.52 : 1,
    area: 4 * a * b * (part.kind === 'box' ? 0.95 : 0.78),
    cap: 0,
  };
}
const curl = (v, p) => Math.sign(v) * Math.abs(v) ** p;

// who: 'robot' or 'dog'. pose(time) gives the turns of the joints. on: { x, y, size, side } in pixels: where their feet are, and side 1 or -1
// for which way they face, and `front`: nothing of him behind that place can be seen. Birds that would be under `floor` stay out of sight
export function figure(who, pose, on, { seed = 3, lag = 0.35, floor = Infinity } = {}) {
  const build = BUILD[who];
  const names = Object.keys(build.joints);
  const { eyes } = build;
  // his eyes are parts too, of birds with the light on them, a little larger than life
  const lit = [-1, 1].map((s) => ({
    kind: 'box',
    on: eyes.on,
    role: 'eye',
    at: [eyes.at[0] + s * eyes.gap, eyes.at[1], eyes.at[2]],
    r: [eyes.size[0] * 1.25, eyes.size[1] * 1.2, 0.002],
  }));
  const parts = [...build.parts, ...lit].map((p) => ({
    ...p,
    ...rings(p),
    thick: THICK[p.role] ?? 1,
    joint: names.indexOf(p.on),
  }));
  const total = parts.reduce((sum, p) => sum + p.area * p.thick, 0);
  const r = rng(seed);
  const profile = parts.map((p) =>
    Float32Array.from({ length: STEPS * 2 }, (_, i) =>
      curl((i % 2 ? Math.sin : Math.cos)(((i >> 1) / STEPS) * TAU), p.square),
    ),
  );
  let places = null; // for each place: part, how far along, how far out, where round
  const share = (many) => {
    places = new Float32Array(many * 4);
    const order = [];
    parts.forEach((p, i) => {
      for (let n = Math.round((many * p.area * p.thick) / total); n > 0; n--) order.push([i, r()]);
    });
    order.sort((a, b) => a[1] - b[1]);
    for (let i = 0; i < many; i++) {
      const j = order[i % order.length][0];
      const p = parts[j];
      let a = r() * 2 - 1;
      let out;
      if (p.kind === 'bar') {
        a *= 1 + p.cap * 0.8;
        const over = Math.max(0, (Math.abs(a) - 1) / p.cap);
        out = Math.sqrt(Math.max(0, 1 - over * over));
      } else out = p.kind === 'box' ? (1 - Math.abs(a) ** 5) ** 0.3 : Math.sqrt(1 - a * a);
      places.set([j, a, out * (0.62 + 0.38 * Math.sqrt(r())), r() * STEPS], i * 4);
    }
  };
  const face = names.indexOf(eyes.on);
  return {
    on,
    // where a point on a joint is on the page
    spot(time, joint, at) {
      const [x, y] = point(stand(build, pose(time - lag))[joint], at);
      return [on.x + (on.side ?? 1) * x * on.size, on.y - y * on.size];
    },
    place(time, { goal, look, own: birds }, from, to) {
      if (!places || places.length !== (to - from) * 4) share(to - from);
      const M = names.map(() => null);
      const now = pose(time - lag);
      const at = stand(build, now);
      const open = 1 - 0.84 * (now.shut?.[0] ?? 0);
      names.forEach((n, i) => (M[i] = at[n]));
      const { side = 1, front = -9 } = on;
      const heads = parts.map((p) => {
        const m = M[p.joint];
        const x = (m[0] * p.axis[0] + m[1] * p.axis[1] + m[2] * p.axis[2]) * side;
        const y = -(m[4] * p.axis[0] + m[5] * p.axis[1] + m[6] * p.axis[2]);
        const l = Math.hypot(x, y) || 1;
        return [x / l, y / l];
      });
      for (let i = from, j = 0; i < to; i++, j += 4) {
        const k = i * 4;
        const n = places[j];
        const p = parts[n];
        const m = M[p.joint];
        const a = places[j + 1];
        const out = places[j + 2];
        const round = (Math.floor(places[j + 3] + time * (5 + 5 * birds[k + 1])) % STEPS) * 2;
        const c = profile[n][round] * out;
        const s = profile[n][round + 1] * out;
        let x = p.mid[0] + p.axis[0] * a + p.one[0] * c + p.two[0] * s;
        let y = p.mid[1] + p.axis[1] * a + p.one[1] * c + p.two[1] * s;
        const z = p.mid[2] + p.axis[2] * a + p.one[2] * c + p.two[2] * s;
        if (p.role === 'eye') y = eyes.at[1] + (y - eyes.at[1]) * open;
        else if (p.joint === face) {
          // nobody else flies across the eyes
          const ex = Math.abs(x - eyes.at[0]) - eyes.gap;
          if (Math.abs(ex) < eyes.size[0] * 1.6 && Math.abs(y - eyes.at[1]) < eyes.size[1] * open * 1.4)
            x += (ex > 0 ? eyes.size[0] * 1.6 - ex : -eyes.size[0] * 1.6 - ex) * Math.sign(x - eyes.at[0]);
        }
        const X = m[0] * x + m[1] * y + m[2] * z + m[3];
        const Y = m[4] * x + m[5] * y + m[6] * z + m[7];
        const Z = m[8] * x + m[9] * y + m[10] * z + m[11];
        const stray = p.role === 'eye' ? 1 : 5;
        goal[k] = on.x + side * X * on.size + (birds[k] - 0.5) * stray;
        goal[k + 1] = on.y - Y * on.size + (birds[k + 2] - 0.5) * stray;
        goal[k + 2] = Z * on.size * 1.2 - 60;
        goal[k + 3] = goal[k + 1] > floor || X < front ? AWAY : (TONE[p.role] ?? 0.7);
        const h = heads[n];
        const w = p.role === 'eye' ? 0 : 0.35 * Math.sin(time * 1.3 + X * 6 + Y * 5);
        look[i * 2] = h[0] - h[1] * w;
        look[i * 2 + 1] = h[1] + h[0] * w;
      }
    },
  };
}
