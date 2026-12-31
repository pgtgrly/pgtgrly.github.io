/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Somebody on four legs with a will of his own. He is told where he should be and runs there: he gathers, goes, jumps where
// the ridge is broken, brakes in the snow, stands, and looks round. Used for the fox and for the dog.
import { crest, GAPS } from './land.js';
import {
  blend,
  FEET,
  gallop,
  HEAD,
  HEADYAW,
  LONG,
  NECK,
  NECKYAW,
  PITCH,
  skeleton,
  standing,
  TAIL,
  Y,
} from './gait.js';
import { carry, place } from './rig.js';
import { tail as brush } from './tail.js';

const { abs, min, max, sin, cos, exp, sign, PI } = Math;
const near = (dt, k) => 1 - exp(-dt * k);

export function runner(who, rest, { bones, parts, quick = 1, floor = crest } = {}) {
  const run = new Float32Array(LONG),
    stand = new Float32Array(LONG),
    out = new Float32Array(bones * 12),
    tail = brush(who.brush);
  const me = {
    x: 0,
    z: 0,
    y: 0,
    v: 0,
    phase: 0,
    going: 0, // 0 stands, 1 runs
    side: 1, // which way he looks: 1 right
    turn: 0, // of the whole body, 0 to PI
    look: 0, // 0 ahead, 1 at you
    air: 0, // how high he is over the snow
    flick: 0, // seconds since the tail struck
    out,
    size: 1,
    over: 0, // how much further round he looks than at you
    limp: 0, // 0 runs well, 1 like somebody who has learnt it from a book
    tail,
    pose: run,
    bones: [],
    hits: [], // what touched the snow in the last step: { at, foot, power }
  };
  const gapAt = (x) => GAPS.find(([a, b]) => x > a - 0.75 && x < b + 0.75);
  // over a gap he flies
  function height(x) {
    const g = gapAt(x);
    if (!g) return [floor(x), null];
    const a = g[0] - 0.75,
      b = g[1] + 0.75,
      t = (x - a) / (b - a);
    return [floor(a) * (1 - t) + floor(b) * t + (b - a) * 0.52 * 4 * t * (1 - t) * 0.62, t];
  }
  let before = 0,
    aim = 0,
    pull = 0; // how fast the place moves that he wants to be at

  me.step = (
    dt,
    goal,
    { fast = 46, slow = 3.2, clock = 0, look = 1, still = false, led = null, leap = null, depth = 0 } = {},
  ) => {
    if (leap) {
      // somebody else says where he flies: { x, y, z, turn, t }
      Object.assign(me, {
        x: leap.x,
        y: leap.y,
        z: leap.z,
        turn: leap.turn,
        going: 1,
        side: 1,
        look: 0,
        v: 9,
      });
      before = me.phase;
      me.phase = Math.floor(me.phase) + 0.26 + 0.24 * leap.t;
      me.air = 1;
      return pose(dt, 3, leap.t, clock);
    }
    me.z += ((depth ?? 0) - me.z) * near(dt || 1, 4);
    const g = gapAt(goal);
    if (g && abs(pull) < 2) goal = goal > (g[0] + g[1]) / 2 ? g[1] + 0.9 : g[0] - 0.9;
    const away = goal - me.x,
      far = abs(away);
    const flying = height(me.x)[1] !== null;
    const start = me.going > 0.1 ? 0.06 : 0.9;
    if (dt) pull += ((goal - aim) / dt - pull) * near(dt, 12);
    aim = goal;
    const goes = abs(pull) > 0.5,
      steer = away * 2.4 + pull; // he sees where it is going and keeps up with it
    const wants =
      far < start && !flying && !goes
        ? 0
        : (sign(steer) || 1) * min(fast, max(goes ? min(slow, far * 5) : slow, abs(steer))) * quick;
    if (led !== null && dt) {
      me.v = (led - me.x) / dt;
      me.x = led;
    } else if (still) {
      me.x = goal;
      me.v = 0;
      me.going = 0;
    } else {
      me.v += (wants - me.v) * near(dt, wants ? 9 : 11);
      const step = me.v * dt;
      me.x += far < start || abs(step) < far || flying ? step : away;
    }
    if (abs(me.v) > 0.8) me.side = sign(me.v);
    me.turn += ((me.side > 0 ? 0 : PI) - me.turn) * near(dt, 9);
    me.going += ((abs(me.v) > 1.1 ? 1 : 0) - me.going) * near(dt, abs(me.v) > 1.1 ? 14 : 8);
    me.look += ((me.going < 0.2 ? look : 0) - me.look) * near(dt, me.going < 0.2 ? 4 : 12);
    const speed = abs(me.v),
      stride = min(4.2, max(1.7, 1.45 + speed * 0.125));
    const [y, t] = height(me.x);
    before = me.phase;
    if (t !== null)
      me.phase = Math.floor(me.phase) + 0.3 + 0.17 * t; // stretched out over the hole
    else me.phase += min(4.3, speed / stride) * dt * (me.going > 0.05 ? 1 : 0);
    me.y = y;
    me.air =
      t === null ? max(0, sin((me.phase - 0.28) * PI * 4)) * 0.05 * me.going : y - max(-5, floor(me.x));
    pose(dt, stride, t, clock);
  };

  function pose(dt, stride, jump, clock) {
    const dir = cos(me.turn) >= 0 ? 1 : -1,
      ph = ((me.phase % 1) + 1) % 1;
    const under = jump === null ? (f) => floor(me.x + f * dir) - me.y : () => -0.02;
    const slope = (floor(me.x + 0.3 * dir) - floor(me.x - 0.3 * dir)) / 0.6;
    gallop(who, ph, {
      stride,
      power: jump === null ? 0.75 + 0.35 * me.going : 1.25,
      ground: under,
      out: run,
    });
    const limp = me.limp;
    if (limp > 0.01) {
      // a robot's gallop: each leg a little out of time
      run[Y] += limp * 0.05 * sin(ph * PI * 6 + 1);
      run[PITCH] += limp * 0.16 * sin(ph * PI * 4 + 2);
      run[HEAD] += limp * 0.22 * sin(ph * PI * 6);
    }
    standing(who, clock, { ground: under, out: stand });
    blend(stand, run, me.going, run);
    if (jump === null) run[PITCH] += slope * 0.85;
    else run[PITCH] += 0.3 * (0.45 - jump) * 1.6;
    // he looks round at whoever holds the page
    const l = me.look * (1 - me.going);
    run[NECKYAW] = -(0.62 + 0.35 * me.over) * l * dir;
    run[HEADYAW] = -(0.72 + 0.35 * me.over) * l * dir;
    run[NECK] += 0.12 * l;
    run[HEAD] += 0.03 * sin(clock * 0.7) + 0.05 * l;
    if (me.lift) run[TAIL] += me.lift;
    tail.step(dt || 1 / 60, run, { drag: 26 * me.going, side: me.sway ?? 0 });
    me.bones = skeleton(who, run, tail.now);
    for (let b = 0; b < parts; b++) carry(out, b, rest[b], me.bones[b]);
    me.frame = { at: [me.x, me.y, me.z], turn: me.turn, size: me.size };
    place(out, parts, me.frame);
    // which feet came down since the last picture
    me.hits.length = 0;
    if (jump === null && me.going > 0.5 && dt) {
      [0, 0.075, 0.52, 0.41].forEach((at, i) => {
        const now = me.phase - at,
          was = before - at;
        if (Math.floor(now) !== Math.floor(was))
          me.hits.push({
            foot: i,
            at: me.point([run[FEET + i * 5], run[FEET + i * 5 + 1], run[FEET + i * 5 + 2]]),
            power: abs(me.v),
          });
      });
      const s = me.phase - 0.66,
        w = before - 0.66;
      if (Math.floor(s) !== Math.floor(w)) {
        me.flick = 0;
        me.hits.push({ tail: true, at: me.tip(), power: abs(me.v) });
      }
    }
    me.flick += dt;
  }
  // a place on him, in the world
  me.point = ([x, y, z]) => {
    const c = cos(me.turn),
      s = sin(me.turn);
    return [me.x + me.size * (c * x + s * z), me.y + me.size * y, me.z + me.size * (c * z - s * x)];
  };
  // the end of the tail: where it is, and where it strikes the snow
  me.end = () => me.point(me.bones[15][1]);
  me.tip = () => {
    const p = me.point(me.bones[15][1]);
    p[1] = floor(p[0]) + 0.02;
    return p;
  };
  return me;
}
