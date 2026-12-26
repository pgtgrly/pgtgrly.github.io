/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch as a handful of solids, for every age that knows depth. One pose, worked out once a frame, and each age makes of the solids what it can:
// boxes with twelve triangles, round shapes with a few thousand, or the exact shapes themselves along a ray.
//
//   PARTS.robot, PARTS.dog     what they are made of: { shape: 'box' | 'egg' | 'rod', half: [x, y, z], r, stuff }
//                              a rod stands along y: half[1] is the straight half of it, r its thickness
//   pose(rally, view)          { left, right, dog }, each a list of matrices, one for each part, in the same order (rows of 4: turn, then place)
import { BAT, clamp, mix } from './place.js';

// what things are made of. Each age has its own colours for these.
export const STUFF = { shell: 1, pale: 2, dark: 3, face: 4, lamp: 5, accent: 6 };
const { shell, pale, dark, face, lamp, accent } = STUFF;
const box = (stuff, x, y, z, r) => ({ shape: 'box', half: [x, y, z], r, stuff });
const egg = (stuff, x, y, z) => ({ shape: 'egg', half: [x, y, z], r: 0, stuff });
const rod = (stuff, long, r) => ({ shape: 'rod', half: [r, long / 2, r], r, stuff });

export const PARTS = {
  robot: [
    box(shell, 0.2, 0.155, 0.155, 0.08), // body
    egg(pale, 0.125, 0.115, 0.05), // tummy
    box(face, 0.36, 0.265, 0.255, 0.1), // head
    egg(dark, 0.05, 0.11, 0.11), // ears
    egg(dark, 0.05, 0.11, 0.11),
    egg(pale, 0.03, 0.055, 0.055),
    egg(pale, 0.03, 0.055, 0.055),
    rod(dark, 0.13, 0.018), // aerial, bent
    rod(dark, 0.1, 0.016),
    box(lamp, 0.048, 0.048, 0.048, 0.014),
    rod(dark, 0.16, 0.05), // legs
    rod(dark, 0.16, 0.05),
    box(shell, 0.088, 0.052, 0.13, 0.045), // feet
    box(shell, 0.088, 0.052, 0.13, 0.045),
    rod(dark, 0.27, 0.045), // arms
    rod(dark, 0.27, 0.045),
    egg(pale, 0.075, 0.07, 0.075), // hands
    egg(pale, 0.075, 0.07, 0.075),
  ],
  dog: [
    egg(shell, 0.135, 0.13, 0.215), // body
    box(pale, 0.105, 0.05, 0.15, 0.045), // back plate
    egg(shell, 0.115, 0.125, 0.115), // chest
    box(face, 0.135, 0.112, 0.12, 0.05), // head
    box(pale, 0.062, 0.042, 0.075, 0.03), // snout
    egg(dark, 0.028, 0.021, 0.021), // nose
    box(accent, 0.02, 0.085, 0.05, 0.016), // ears: one up, one flopped over
    box(accent, 0.02, 0.085, 0.05, 0.016),
    egg(lamp, 0.105, 0.028, 0.105), // collar
    rod(dark, 0.07, 0.01), // aerial
    box(lamp, 0.026, 0.026, 0.026, 0.008),
    rod(accent, 0.17, 0.034), // legs
    rod(accent, 0.17, 0.034),
    rod(accent, 0.17, 0.034),
    rod(accent, 0.17, 0.034),
    rod(dark, 0.14, 0.017), // tail, a bent wire
    rod(dark, 0.12, 0.015),
    egg(pale, 0.032, 0.032, 0.032),
  ],
};

/* small matrices: rows of a turn with the place at the end of each row */
const place = (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z];
const times = (a, b) => {
  const o = new Array(12);
  for (let i = 0; i < 12; i += 4)
    for (let j = 0; j < 4; j++)
      o[i + j] = a[i] * b[j] + a[i + 1] * b[4 + j] + a[i + 2] * b[8 + j] + (j === 3 ? a[i + 3] : 0);
  return o;
};
const about = {
  x: (a) => [1, 0, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, 0, Math.sin(a), Math.cos(a), 0],
  y: (a) => [Math.cos(a), 0, Math.sin(a), 0, 0, 1, 0, 0, -Math.sin(a), 0, Math.cos(a), 0],
  z: (a) => [Math.cos(a), -Math.sin(a), 0, 0, Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1, 0],
};
const chain = (...all) => all.reduce(times);
const spot = (m, [x, y, z]) => [
  m[0] * x + m[1] * y + m[2] * z + m[3],
  m[4] * x + m[5] * y + m[6] * z + m[7],
  m[8] * x + m[9] * y + m[10] * z + m[11],
];
// a rod from a to b. `long` is what it measures at rest; it stretches a little rather than let go
const between = (a, b, long) => {
  const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l = Math.hypot(...v) || 1;
  const y = v.map((c) => c / l);
  const side = Math.abs(y[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  let x = [y[1] * side[2] - y[2] * side[1], y[2] * side[0] - y[0] * side[2], y[0] * side[1] - y[1] * side[0]];
  const xl = Math.hypot(...x);
  x = x.map((c) => c / xl);
  const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const k = l / long;
  return [
    x[0],
    y[0] * k,
    z[0],
    (a[0] + b[0]) / 2,
    x[1],
    y[1] * k,
    z[1],
    (a[1] + b[1]) / 2,
    x[2],
    y[2] * k,
    z[2],
    (a[2] + b[2]) / 2,
  ];
};

export const HANDLE = { back: 0.27, high: 0.43, half: 0.2 };

function robot(rally, bat, t) {
  const { side, z } = bat;
  const ball = rally.ball;
  const push = bat.kick * 0.05;
  const x = side * (rally.X + 0.57 - push);
  const step = bat.run * 5.2;
  const going = clamp(Math.abs(bat.v) / 1.6);
  const bob = Math.abs(Math.sin(step)) * 0.045 * going + Math.sin(t * 2.1 + side) * 0.006;
  const cheer = clamp(bat.glad * 1.6);
  const jump = cheer * Math.abs(Math.sin(t * 9)) * 0.1;
  const yaw = -side * mix(0.86, 0.3, cheer);
  const lean = clamp(bat.v * 0.045, -0.22, 0.22);
  const root = chain(place(x, bob + jump, z), about.x(lean * 0.7), about.y(yaw));
  const at = (...m) => chain(root, ...m);
  const look = Math.atan2(ball.x - x, ball.z - z + 5) * 0.75;
  const head = at(
    place(0, 0.72, 0.01),
    about.y(clamp(look - yaw * 0.72, -0.7, 0.7)),
    about.x(-0.2 + bat.sad * 0.45),
    about.z(-side * 0.05 + lean * 0.4),
  );
  const on = (...m) => chain(head, ...m);
  const aerial = [
    [-0.1, 0.24, 0],
    [-0.125, 0.37, 0],
    [-0.075 + Math.sin(t * 3.1) * 0.008 - lean * 0.1, 0.455, 0],
  ].map((p) => spot(head, p));
  const legs = [-1, 1].map((s) => {
    const a = step + (s > 0 ? Math.PI : 0);
    const foot = spot(chain(place(x, 0, z), about.y(yaw)), [s * 0.115, 0.052, 0.03]);
    foot[2] += Math.sin(a) * 0.17 * going * Math.sign(bat.v || 1);
    foot[1] += Math.max(0, Math.cos(a)) * 0.1 * going + jump;
    return { hip: spot(root, [s * 0.1, 0.2, 0]), ankle: [foot[0], foot[1] + 0.02, foot[2]], foot };
  });
  // the arms: both hands on the handle of the bat, or up in the air
  const arms = [-1, 1].map((s) => {
    const shoulder = spot(root, [s * 0.2, 0.4, 0.02]);
    const grip = [side * (rally.X + HANDLE.back - push), HANDLE.high, z + s * -side * HANDLE.half * 0.7];
    const up = spot(root, [s * 0.42, 0.78 + Math.sin(t * 9 + s) * 0.05, 0.1]);
    return { shoulder, hand: grip.map((g, i) => mix(g, up[i], cheer)) };
  });
  const [l, r] = legs;
  return [
    at(place(0, 0.31, 0)),
    at(place(0, 0.31, 0.128)),
    head,
    on(place(0.37, -0.01, 0)),
    on(place(-0.37, -0.01, 0)),
    on(place(0.405, -0.01, 0)),
    on(place(-0.405, -0.01, 0)),
    between(aerial[0], aerial[1], 0.13),
    between(aerial[1], aerial[2], 0.1),
    chain(place(...aerial[2]), about.z(0.35 - side * 0.1), about.y(yaw)),
    between(l.hip, l.ankle, 0.16),
    between(r.hip, r.ankle, 0.16),
    chain(place(...l.foot), about.y(yaw * 0.8)),
    chain(place(...r.foot), about.y(yaw * 0.8)),
    between(arms[0].shoulder, arms[0].hand, 0.27),
    between(arms[1].shoulder, arms[1].hand, 0.27),
    place(...arms[0].hand),
    place(...arms[1].hand),
  ];
}

function hound(rally, t) {
  const d = rally.dog;
  const ball = rally.ball;
  const runs = d.does !== 'sits' || d.h > 0;
  const step = d.run * 4.4;
  const k = runs ? 1 : 0;
  const hop = k * Math.abs(Math.sin(step)) * 0.07 + d.glad * Math.abs(Math.sin(t * 8)) * 0.08 + d.h;
  const yaw = runs ? d.dir * 1.25 : 0.42;
  const base = chain(place(d.x, hop, d.z), about.y(yaw));
  const tilt = runs ? Math.sin(step) * 0.09 : -0.72; // sitting, the body slopes down to the tail
  const body = chain(base, place(0, runs ? 0.27 : 0.2, runs ? 0 : -0.03), about.x(tilt));
  const neck = spot(body, [0, 0.07, 0.17]);
  const look = runs ? 0 : clamp(Math.atan2(ball.x - d.x, ball.z - d.z + 1.5), -1.2, 1.2) - yaw;
  const head = chain(
    place(neck[0], neck[1] + 0.15, neck[2]),
    about.y(yaw + look),
    about.x(runs ? 0.05 : -0.08),
    about.z(Math.sin(t * 0.7) * 0.05 + d.glad * Math.sin(t * 7) * 0.1),
    place(0, 0.04, 0.03),
  );
  const on = (...m) => chain(head, ...m);
  const wag = Math.sin(t * (runs || d.glad ? 16 : 6)) * (runs || d.glad ? 0.09 : 0.05);
  const tail = [
    [0, 0.05, -0.2],
    [wag * 0.6, 0.14, -0.28],
    [wag, 0.25, -0.25],
  ].map((p) => spot(runs ? body : chain(base, place(0, 0.05, 0)), p));
  const legs = [
    [1, 1, 0],
    [-1, 1, 2.4],
    [1, -1, 3.4],
    [-1, -1, 5.6],
  ].map(([s, front, late]) => {
    const hip = spot(body, [s * 0.085, -0.04, front * 0.13]);
    const at = [s * 0.09, 0.035, front > 0 ? 0.13 : runs ? -0.13 : 0.03];
    if (runs) {
      at[2] += Math.sin(step + late) * 0.13;
      at[1] += Math.max(0, Math.cos(step + late)) * 0.09;
    } else if (front < 0) at[0] = s * 0.15;
    return between(hip, spot(base, at), 0.17);
  });
  const up = on(place(0, 0.115, -0.02));
  return [
    body,
    chain(body, place(0, 0.095, -0.02)),
    chain(body, place(0, 0.03, 0.14)),
    head,
    on(place(0, -0.045, 0.165)),
    on(place(0, -0.02, 0.24)),
    on(place(0.142, 0.075, -0.01), about.z(-0.2)),
    on(place(-0.158, -0.005, 0.01), about.z(-0.22)),
    chain(place(neck[0], neck[1] + 0.045, neck[2]), about.y(yaw)),
    chain(up, place(0, 0.03, 0)),
    chain(up, place(0, 0.085, 0)),
    ...legs,
    between(tail[0], tail[1], 0.14),
    between(tail[1], tail[2], 0.12),
    place(...tail[2]),
  ];
}

// what the faces do: where the eyes look, how far they are shut, how glad they are
function mood(rally, x, z, glad, sad, t, seed) {
  const b = rally.ball;
  const beat = (t * 0.31 + seed) % 1;
  return [
    clamp((b.x - x) * 0.3, -1, 1),
    clamp((z - b.z) * 0.3, -1, 1),
    Math.max(beat > 0.965 ? 1 : 0, sad * 0.6),
    glad,
  ];
}

export function pose(rally) {
  const { t, bats, dog } = rally;
  const [a, b] = bats;
  return {
    left: robot(rally, a, t),
    right: robot(rally, b, t),
    dog: hound(rally, t),
    faces: [
      mood(rally, -rally.X, a.z, a.glad, a.sad, t, 0),
      mood(rally, rally.X, b.z, b.glad, b.sad, t, 0.43),
      mood(rally, dog.x, dog.z, dog.glad, 0, t, 0.71),
    ],
  };
}

export const moves = {
  place,
  times,
  about,
  chain,
  spot,
  between,
  bar: (bat, X) => ({ x: bat.side * (X - bat.kick * 0.05), z: bat.z, half: BAT.half }),
};
