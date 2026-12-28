/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Who lives where, from the name at the top to the sea bed.
import { state } from './state.js';
import { clamp, mix, TAU } from './kit/shape.js';
import { write } from './kit/strokes.js';
import * as crew from './crew.js';
import * as flesh from './flesh.js';
import { vista } from './vista.js';
import words, { tiles } from './speller.js';
import { FIRST, FEW, still, PI, add, ro, alongX, alongY, qv } from './abyss.js';
import { VH, tall, hw, R, herd, T, cam, mouse } from './stage.js';
import { near, light } from './moves.js';

export function name() {
  const lines = words.name.toUpperCase().trim().split(/\s+/);
  const row = lines[0].length;
  const w = write([lines[0], lines.slice(1).join(' ')], { height: 1, gap: T(0.3, 0.34), lead: 1 });
  const k1 = T(10.4, 3.06) / w.letters.slice(0, row).reduce((m, l) => Math.max(m, l.x + l.w / 2), 0) / 2,
    hgt = T(1.86, 1.62),
    list = [],
    gone = T(-Math.max(0, hw - 6.14) * 0.72, 0),
    left = -T(10.4, 3.06) / 2 + gone,
    seen = new Map(),
    step = T(0.108, 0.05),
    size = T(0.128, 0.056),
    half = T(0.158, 0.052),
    y0 = T(1.72, 1.98) + (VH - 7.677) * 0.32,
    dy = T(2.34, 2.04);
  const x2 = w.letters.slice(row).reduce((m, l) => Math.min(m, l.x - l.w / 2), 9);
  const at = (x, y, line) =>
    line
      ? [left + (x - x2) * k1, state.Y[0] + y0 - dy + (y + 0.5 + 0.5 - 0.0) * hgt - hgt / 2 - 0, 0]
      : [x * k1 + gone, state.Y[0] + y0 + (y - 0.5) * hgt, 0];
  const rock = [];
  w.strokes.forEach((s, si) => {
    const line = w.of[si] >= row ? 1 : 0,
      P = s.map(([x, y]) => at(x, y, line));

    const len = P.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0),
      n = Math.max(1, Math.round(len / step));
    let j = 1,
      acc = 0,
      seg = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]);
    for (let i = 0; i <= n; i++) {
      const q = (len * i) / n;
      while (q > acc + seg + 1e-6 && j < P.length - 1) {
        acc += seg;
        j++;
        seg = Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]);
      }
      const f = clamp((q - acc) / (seg || 1)),
        dx = (P[j][0] - P[j - 1][0]) / (seg || 1),
        dyy = (P[j][1] - P[j - 1][1]) / (seg || 1),
        c = [mix(P[j - 1][0], P[j][0], f), mix(P[j - 1][1], P[j][1], f)];
      if (i % 2 === 0) rock.push([c[0], c[1], -0.05, half * (1.02 + R() * 0.25)]);
      for (let r = -2; r <= 2; r++) {
        const o = (r + (i % 2 ? 0.5 : 0) + (R() - 0.5) * 0.35) / 2.2;
        if (Math.abs(o) > 1.12) continue;
        const x = c[0] - dyy * o * half,
          y = c[1] + dx * o * half,
          key = Math.round(x / (step * 0.82)) + ',' + Math.round(y / (step * 0.82));
        if (seen.has(key)) continue;
        seen.set(key, 1);
        const a = o * 1.15;
        list.push({
          p: [x, y, Math.sqrt(Math.max(0, 1 - o * o * 0.75)) * half * 0.85],
          n: [
            -dyy * Math.sin(a) + (R() - 0.5) * 0.3,
            dx * Math.sin(a) + (R() - 0.5) * 0.3 + 0.05,
            Math.cos(a),
          ],
          h: clamp((x / T(10.4, 3.2) + 0.5) * 0.55 + line * 0.42 + (R() - 0.5) * 0.22),
          g: (w.of[si] + R() * 0.5 + (i / n) * 0.4) * 0.16,
          s: size * (0.72 + R() * 0.55),
        });
      }
    }
  });
  const h = herd('polyp', list.length, { y: [state.Y[0] - 3, state.Y[0] + 4] });
  list.forEach((q, i) => h.put(i, q.p, q.s, alongY(q.n, R() * 6), [R(), q.h, q.g, 0]));
  const g = herd('hard', rock.length, {
    key: 'knob',
    geo: () => flesh.knob(),
    less: [[26, () => flesh.knob(5)]],
    dark: [[60, () => flesh.knob(4)]],
    reach: 1.5,
    y: h.y,
  });
  rock.forEach((q, i) => g.put(i, q.slice(0, 3), q[3], ro(R() * 6, R() * 6, 0), [R(), 0, 0, 0]));
  state.L.colony = h;
}
export function snow() {
  state.L.snow = herd('snow', T(3000, 1700));
}
export const put1 = (h, i, o) => h.put(i, o.p, o.s, o.q, o.c);
export const mid = (u) => {
  const i = Math.min(state.Y.length - 1, Math.floor(u)),
    j = Math.min(state.Y.length - 1, i + 1);
  return mix(state.Y[i], state.Y[j], u - i);
};

export function jellies() {
  const c = [
    [T(4.05, 1.25), state.Y[0] + T(-0.55, -1.55), T(1.4, 1.2), T(0.74, 0.42)],
    [T(-2.7, -0.55), mid(0.46), 3.2, T(1.35, 0.78)],
    [T(2.8, 0.9), mid(0.58), 1.2, T(1.15, 0.62)],
    [T(0.4, -0.5), mid(T(0.68, 0.48)), -1.6, T(1.0, 0.6)],
    [T(4.3, 1.1), mid(1.4), 0.2, T(0.8, 0.5)],
    [T(-3.6, -1.0), mid(2.44), 1.2, T(1.0, 0.56)],
  ];
  state.L.combs = c.map(([x, y, z, s], i) => ({
    o: [x, y, z],
    p: [x, y, z],
    s,
    q: ro(0, 0, 0),
    c: [i * 0.137 + 0.1, 0, 0, 0],
    tilt: i % 2 ? 0.35 : -0.4,
  }));
  state.L.comb = herd('comb', c.length);
  state.L.comb.last = 1;
  const far = 26;
  state.L.crowns = [];
  for (const [x, y, z, s] of [
    [T(-4.6, -1.1), mid(0.3), -2.5, 1.1],
    [T(-3.9, -0.8), mid(1.68), 1.0, T(1.05, 0.62)],
    [T(4.4, 1.0), mid(1.33), -1.5, T(0.85, 0.5)],
    [T(3.4, 0.8), mid(2.7), 0.5, T(1.0, 0.6)],
    [T(-5.4, -1.2), mid(3.62), 3, 0.55],
  ])
    state.L.crowns.push({ o: [x, y, z], p: [x, y, z], s, q: ro(0.25, 0, 0), c: [R(), 0, 0, 0], a: 0 });
  for (let i = 0; i < far; i++) {
    const y = mix(1, state.Y.at(-1) - 1, (i + R()) / far);
    state.L.crowns.push({
      o: [(R() - 0.5) * 26, y, -7 - R() * 9],
      p: [0, 0, 0],
      s: 0.5 + R() * 0.7,
      q: ro(0.2, 0, 0),
      c: [R(), 0, 0, 0],
      a: 0,
    });
  }
  state.L.crown = herd('crown', state.L.crowns.length);
}
export function shoal() {
  const n = T(150, 80),
    y = mid(0.62);
  state.L.fish = Array.from({ length: n }, () => ({
    p: [(R() - 0.5) * 7, y + (R() - 0.5) * 3, -2 + (R() - 0.5) * 4],
    v: [1, 0, 0],
    f: 0,
    h: R(),
  }));
  state.L.shoal = herd('fish', n, { y: [y - 7, y + 7] });
  state.L.fishY = y;
}
export function mine() {
  const p = T([3.35, state.Y[1] + 1.25, -0.2], [-0.62, state.Y[1] + 2.62, -0.4]),
    s = T(0.94, 0.44);
  state.L.mine = { o: p, p: [...p], s, q: ro(0, -0.12, 0), away: 0, heat: 0 };
  const y = [state.Y[1] - 9, state.Y[1] + 3];
  state.L.iron = herd('hard', 1, { key: 'mine', geo: flesh.mine, reach: 2.8, y });
  state.L.chain = herd('hard', 1, { key: 'chain', geo: flesh.chain, reach: 10.6, y });
  state.L.dumbos = Array.from({ length: 9 }, (_, i) => ({
    p: [0, -999, 0],
    v: [0, 0, 0],
    s: 0.001,
    i,
    born: 0,
  }));
}
export function octopods() {
  const vp = T([-1.5, mid(1.4), 3.2], [-0.1, mid(1.38), 2.4]),
    dp = T([1.3, mid(2.52), 3.3], [0.1, mid(2.5), 2.4]);
  state.L.vamp = { p: vp, s: T(1.75, 0.92), w: 0 };
  state.L.dumbo = { p: [...dp], o: dp, s: T(1.6, 0.86) };
  state.L.ceph = herd('ceph', 2 + 9 + 1);
  state.L.squidAt = {
    o: T([1.7, mid(1.66), 2.6], [0.35, mid(1.66), 1.8]),
    p: [0, 0, 0],
    v: [0, 0, 0],
    s: T(1.45, 0.8),
    seen: 0,
    gone: 0,
    w: 0,
    a: 0,
  };
  state.L.squidAt.p = [...state.L.squidAt.o];
  state.L.squid = herd('squid', 1);
}
export function word() {
  const s = T(0.86, 0.52) * FEW;
  state.L.box = tiles.map(({ i, late }) => ({ i, late, s, p: [0, 0, 0], k: late ? 0 : 1 }));
  state.L.word = {
    x: T(0.94, -1.2),
    y: state.Y[1] + T(-1.58, 1.46),
    gap: T(0.93, 0.6) * FEW,
    spell: FIRST,
    want: '',
    t: 99,
    z: T(1.1, 0.3),
  };
  state.L.box.forEach((b) => {
    b.p = [state.L.word.x + b.i * state.L.word.gap + (b.late ? 9 : 0), state.L.word.y, state.L.word.z];
    b.v = [0, 0, 0];
    b.r = 0;
    b.g = 0;
  });
  state.L.boxes = herd('box', Math.max(1, tiles.length), { y: [state.Y[1] - 6, state.Y[1] + 6] });
  state.L.dog = { p: [9, state.Y[1], 1], v: [0, 0, 0], off: [0, 0, 0], spin: 0, t: 99, s: T(0.86, 0.5) };
  state.L.dogs = herd('hard', 1, {
    key: 'fetch',
    geo: crew.fetch,
    reach: 1.5,
    y: [state.Y[1] - 6, state.Y[1] + 6],
  });
  state.L.bots = herd('hard', 1, {
    key: 'botch',
    geo: crew.botch,
    reach: 1.5,
    y: [state.Y[1] - 6, state.Y[1] + 6],
  });
  state.L.bot = { p: [12, state.Y[1] - 1, 0], q: 0 };
  state.L.bubbles = Array.from({ length: 70 }, () => ({ p: [0, -999, 0], v: 0, s: 0.01, h: R() }));
  state.L.lanterns = herd('lanterns', 864, { y: [state.Y[1] - 4, state.Y[1] + 5] });
  state.L.lanterns.on = false;
  state.L.air = herd('puff', 70);
  state.L.nb = 0;
}
export function angler() {
  state.L.ang = {
    o: T([2.75, state.Y[2] - 0.15, 1.6], [0.35, state.Y[2] + 2.0, 0.8]),
    p: [0, 0, 0],
    s: T(1.62, 0.84),
    jaw: 0.35,
    snap: 0,
    lure: 1,
    q: [0, 0, 0, 1],
  };
  state.L.ang.p = [...state.L.ang.o];
  state.L.angler = herd('hard', 1, {
    key: 'angler',
    geo: flesh.angler,
    reach: 2.6,
    me: [0, 1, 0, 0],
    y: [state.Y[2] - 3, state.Y[2] + 4],
  });
}
export function view2() {
  if (state.Y.length > 3)
    state.L.far = vista({ herd, T, Y: state.Y, hw, cam, mouse, near, ro, alongX, qv, add, light, still });
}
export function rope() {
  state.line = [state.Y[0], 0.6, (2 * TAU) / (state.Y[1] - state.Y[3]), T(4.7, 1.7)];
  const s0 = T(6.4, 7.6),
    len = (state.Y[0] - state.Y.at(-1) - 5) / 0.6 - s0,
    n = T(8, 6);
  state.L.stem = herd('stem', 1, { me: [len, s0, 0, 0] });
  const m = Math.floor(len * n);
  // the shader hangs them on the rope. For who is in sight, near it is good enough
  const rope1 = (i) => {
    const a = (s0 + i / n) * state.line[1];
    return [
      state.line[3] * Math.cos(a * state.line[2]),
      state.line[0] - a,
      -3.4 - 2.6 * Math.cos(a * state.line[2]),
    ];
  };
  state.L.zoo = herd('zooid', m, { at: rope1 });
  for (let i = 0; i < m; i++)
    state.L.zoo.put(i, [0, 0, 0], 1, [0, 0, 0, 1], [s0 + i / n, (i * 0.382) % 1, 0.75 + R() * 0.6, 0]);
}
export function floorPlan() {
  return [state.Y[3] + T(-2.9, 1.65), state.Y[4] - T(2.75, 3.1), T(0.5, 0.2), T(34, 17)];
}
export function bottom() {
  const [top, low, edge, width] = floorPlan(),
    g = flesh.ground(top, low, edge, width);
  state.L.g = g;
  state.L.ground = herd('ground', 1, {
    key: 'ground',
    geo: g.mesh,
    me: [1, 0, 0, 0],
    y: [low - 2, top + 3],
  });
  const o = T([2.75, 0, -2.2], [0.45, 0, -1.7]),
    s = T(1.0, 0.52);
  o[1] = g.up(o[0], o[2]) + 0.56 * s;
  state.L.whaleO = o;
  state.L.bones = herd('hard', 1, { key: 'bones', geo: flesh.whalefall, reach: 6.6, y: [top - 2, top + 4] });
  const q = ro(0, PI - T(0.62, 0.16), 0);
  state.L.bones.put(0, o, s, q, [0, 0, 0, 0]);
  const on = (x, y, z) => add(o, qv(q, [x * s, y * s, z * s]));
  // the town on the bones: polyps, worms, crabs, sea pigs
  const an = [];
  for (let i = 0; i < 90; i++) {
    const k = R(),
      c = flesh.spineAt(k);
    if (i < 34)
      an.push({
        p: on(c[0] + (R() - 0.5) * 0.2, c[1] + 0.15 + R() * 0.22, c[2] + (R() - 0.5) * 0.3),
        n: [R() - 0.5, 1, R() - 0.2],
        s: (0.1 + R() * 0.1) * s,
      });
    else if (i < 58) {
      const a = R();
      an.push({
        p: on(-1.7 - a * 2.9, 0.62 - a * 0.42 + 0.0, (R() - 0.5) * 0.7 * (1 - a)),
        n: [(R() - 0.5) * 0.6, 1, (R() - 0.3) * 0.8],
        s: (0.09 + R() * 0.12) * s,
      });
    } else {
      const x = (R() - 0.5) * T(13, 4.5),
        z = edge - 0.6 - R() * 5;
      an.push({ p: [x, g.up(x, z) + 0.02, z], n: [(R() - 0.5) * 0.4, 1, 0.4], s: (0.08 + R() * 0.16) * s });
    }
  }
  const bed = Array.from({ length: 11 }, () => [(R() - 0.5) * T(13, 4), R()]);
  for (let i = 0; i < 100; i++) {
    const b = bed[i % 11],
      k = R() + R() + R() - 1.5,
      x = i % 4 ? b[0] + k * T(1.6, 0.8) : (R() - 0.5) * T(15, 5),
      y = mix(top - 0.5, low + 1, clamp(i % 4 ? b[1] + (R() + R() - 1) * 0.12 : R())),
      p = g.wall(x, y);
    if (tall && y > state.Y[3] - 3.9) continue;
    an.push({ p, n: [(R() - 0.5) * 0.8, 0.35, 1], s: (0.07 + R() * R() * 0.3) * T(1, 0.7) });
  }
  state.L.town = herd('polyp', an.length, { y: [low, top + 3] });
  an.forEach((a, i) =>
    state.L.town.put(i, a.p, a.s, alongY(a.n, R() * 6), [
      R(),
      R() < 0.5 ? R() * 0.25 : 0.6 + R() * 0.4,
      0,
      2,
    ]),
  );
  const wm = [];
  for (let i = 0; i < T(150, 90); i++) {
    const k = R() ** 0.8,
      c = flesh.spineAt(k);
    wm.push([
      on(c[0] + (R() - 0.5) * 0.22, c[1] + 0.1, c[2] + (R() - 0.5) * 0.3),
      (0.16 + R() * 0.22) * s,
      0.55 + R() * 0.5,
    ]);
  }
  state.L.vents = T(
    [
      [2.9, -1.6, 1.9, 4.6],
      [4.9, 0.2, 1.3, 3.1],
      [1.35, 0.6, 0.95, 2.0],
      [-4.9, -3.0, 1.7, 3.9],
    ],
    [
      [0.75, -0.6, 0.95, 2.7],
      [-1.0, -1.2, 0.72, 1.9],
      [0.0, 0.8, 0.5, 1.1],
    ],
  ).map(([x, z, r, h]) => ({ p: [x, g.down(x, edge + z) - 0.25, edge + z], r, h: h / r }));
  state.L.vent = herd('vent', state.L.vents.length, { y: [low - 1, low + 6] });
  state.L.vents.forEach((v, i) => {
    v.top = [
      v.p[0] + v.r * 0.18 * Math.sin(3 + i * 0.37 * 20),
      v.p[1] + v.h * v.r,
      v.p[2] + v.r * 0.1 * Math.cos(4 + i * 0.37 * 9),
    ];
    state.L.vent.put(i, v.p, v.r, [0, 0, 0, 1], [i * 0.37, v.h, 0, 0]);
  });
  for (let i = 0; i < T(420, 220); i++) {
    const v = state.L.vents[i % state.L.vents.length],
      a = R() * TAU,
      d = v.r * (0.55 + R() * R() * 1.5),
      x = v.p[0] + Math.cos(a) * d,
      z = v.p[2] + Math.abs(Math.sin(a)) * d * 0.9 + 0.1;
    wm.push([[x, g.down(x, z) - 0.05, z], T(1.0, 0.62) * (0.75 + R() * 0.5), 0.5 + R() * 0.9]);
  }
  state.L.worms = herd('worm', wm.length, { y: [low - 1, top + 3] });
  wm.forEach(([p, s, h], i) => state.L.worms.put(i, p, s, [0, 0, 0, 1], [R(), h, 0, 0]));
  const sp = [];
  for (let i = 0; i < T(20, 11); i++) {
    const f = i < T(4, 0),
      x = f ? 4.7 + i * 0.85 : (R() - 0.5) * T(13, 3.4),
      y = f ? top : mix(tall ? state.Y[3] - 4 : top - 1, low + 1.6, R()),
      w = f ? [x, g.up(x, edge - 4.6 - (i % 2)), edge - 4.6 - (i % 2)] : g.wall(x, y);
    sp.push([w, T(0.95, 0.6) * (0.55 + R() * 0.75)]);
  }
  state.L.sponge = herd('sponge', sp.length, { y: [low, top + 3] });
  sp.forEach(([p, s], i) =>
    state.L.sponge.put(i, p, s, alongY([(R() - 0.5) * 0.5, 1, 0.42]), [R(), 0, 0, 0]),
  );
  state.L.crabs = Array.from({ length: 7 }, (_, i) => {
    const up = i < 4,
      x = T([-2.9, 0.7, 4.6, -5.2, 0.7, 2.7, -3.0], [-1.0, 0.9, 0.3, -1.4, -0.8, 1.2, 0.5])[i],
      z = up ? edge - [0.9, 0.5, 1.0, 1.6][i] : edge + [2.6, 3.4, 3.0][i - 4];
    return { x, z, up, s: T(0.42, 0.25) * (0.8 + R() * 0.5), a: R() * 6, v: 0, tx: x, tz: z };
  });
  state.L.crab = herd('hard', 7, { key: 'crab', geo: flesh.crab, reach: 2.6, y: [low - 1, top + 2] });
  state.L.pigs = Array.from({ length: 8 }, (_, i) => ({
    x: (R() - 0.5) * T(9, 3),
    z: edge + 2.2 + R() * 3.4,
    a: R() * 6,
    s: T(0.42, 0.26) * (0.7 + R() * 0.5),
  }));
  state.L.pig = herd('hard', 8, { key: 'pig', geo: flesh.seapig, reach: 1, y: [low - 1, low + 3] });
  state.L.smoke = [];
  state.L.vents.forEach((v, i) => {
    for (let j = 0; j < 26; j++) state.L.smoke.push({ v, k: j / 26, h: R(), i });
  });
  state.L.puffs = herd('puff', state.L.smoke.length, { y: [low, low + 9] });
}
export function rest() {
  state.L.big = herd('hard', 1, { key: 'giant', geo: flesh.giant, me: [0, 1, 0, 0], shade: false });
  state.L.big.on = false;
  state.L.leviathan = { t: 99 };
}
