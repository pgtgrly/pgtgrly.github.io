/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, the robot, and Fetch, the robot dog, cut from flat plates for four levels of red. Both look towards us; their feet are at y = 0.
import { turned, nest } from './eye.js';
import { walls, show } from './solid.js';
import { inside } from './glyphs.js';

/** A plate with its front edge planed off: outline w by h, standing on y = 0, corners cut by `cut`, planed by `edge`. */
function plate(w, h, d, { cut = 0.1, edge = 0.06, kind = 'shell', taper = 0 } = {}) {
  const [x, t] = [w / 2, w / 2 - taper];
  const loop = [
    [-x + cut, 0],
    [x - cut, 0],
    [x, cut],
    [t, h - cut],
    [t - cut, h],
    [-t + cut, h],
    [-t, h - cut],
    [-x, cut],
  ];
  const small = inside(loop, edge);
  const flat = (l, z) => l.map(([a, b]) => [a, b, z]);
  const ring = (a, za, b, zb) =>
    a.map((p, i) => {
      const n = (i + 1) % a.length;
      return [
        [...p, za],
        [...b[i], zb],
        [...b[n], zb],
        [...a[n], za],
      ];
    });
  const [f, b] = [-d / 2, d / 2];
  return [
    { loops: [flat(small, f)], kind },
    ...ring(small, f, loop, f + edge).map((q) => ({ loops: [q], kind: `${kind}-edge` })),
    ...walls(loop, f + edge, b - edge).map((q) => ({ loops: [q], kind })),
    ...ring(loop, b - edge, small, b).map((q) => ({ loops: [q], kind })),
    { loops: [flat(small, b).reverse()], kind },
  ];
}
/** Something flat that lies on the front of a plate. */
const label = (loop, z, kind) => ({ loops: [loop.map(([a, b]) => [a, b, z])], kind });
const window_ = (w, h, y, c) => [
  [-w / 2 + c, y],
  [w / 2 - c, y],
  [w / 2, y + c],
  [w / 2, y + h - c],
  [w / 2 - c, y + h],
  [-w / 2 + c, y + h],
  [-w / 2, y + h - c],
  [-w / 2, y + c],
];
const lamp = (x, y, w, h) => [
  [x - w / 2, y - h / 2],
  [x + w / 2, y - h / 2],
  [x + w / 2, y + h / 2],
  [x - w / 2, y + h / 2],
];

const PARTS = {
  botch: {
    legs: {
      at: [0, 0, 0],
      faces: [-0.27, 0.27].flatMap((x) => [
        ...moved(plate(0.44, 0.22, 0.62, { cut: 0.07, edge: 0.03, kind: 'dark' }), [x, 0, -0.06]),
        ...moved(plate(0.24, 0.3, 0.26, { cut: 0.03, edge: 0.02, kind: 'joint' }), [x, 0.18, 0]),
      ]),
    },
    body: {
      at: [0, 0.46, 0],
      faces: [
        ...plate(1.02, 0.78, 0.66, { cut: 0.16, edge: 0.09, taper: 0.1 }),
        label(window_(0.46, 0.3, 0.26, 0.06), -0.336, 'dark'),
        label(lamp(-0.1, 0.41, 0.1, 0.1), -0.34, 'glow'),
        label(lamp(0.1, 0.41, 0.1, 0.1), -0.34, 'half'),
      ],
    },
    neck: { at: [0, 1.2, 0], faces: plate(0.34, 0.14, 0.3, { cut: 0.02, edge: 0.02, kind: 'joint' }) },
    head: {
      at: [0, 1.32, 0],
      faces: [
        ...plate(1.36, 0.96, 0.92, { cut: 0.24, edge: 0.13 }),
        label(window_(1.0, 0.46, 0.26, 0.12), -0.466, 'screen'),
      ],
    },
    eyes: {
      on: 'head',
      at: [0, 0.49, -0.472],
      faces: [label(lamp(-0.2, 0, 0.15, 0.24), 0, 'glow'), label(lamp(0.2, 0, 0.15, 0.24), 0, 'glow')],
    },
    ears: {
      on: 'head',
      at: [0, 0.34, 0],
      faces: [-0.72, 0.72].flatMap((x) =>
        moved(plate(0.14, 0.34, 0.34, { cut: 0.05, edge: 0.03, kind: 'dark' }), [x, 0, 0]),
      ),
    },
    mast: {
      on: 'head',
      at: [0.12, 0.94, 0],
      way: [0, 0, -0.12],
      faces: plate(0.07, 0.34, 0.07, { cut: 0.01, edge: 0.01, kind: 'joint' }),
    },
    bent: {
      on: 'mast',
      at: [0, 0.32, 0],
      way: [0, 0, -1.05],
      faces: [
        ...plate(0.07, 0.3, 0.07, { cut: 0.01, edge: 0.01, kind: 'joint' }),
        ...moved(plate(0.2, 0.2, 0.2, { cut: 0.06, edge: 0.05, kind: 'glow' }), [0, 0.27, 0]),
      ],
    },
    armL: { on: 'body', at: [-0.56, 0.62, 0], faces: arm() },
    armR: { on: 'body', at: [0.56, 0.62, 0], faces: arm() },
    handL: { on: 'armL', at: [0, -0.44, 0], faces: hand() },
    handR: { on: 'armR', at: [0, -0.44, 0], faces: hand() },
  },
  fetch: {
    body: {
      at: [0, 0.44, 0],
      faces: moved(side(plate(1.12, 0.44, 0.46, { cut: 0.12, edge: 0.07 })), [0, 0, 0]),
    },
    pack: {
      on: 'body',
      at: [0, 0.43, 0.06],
      faces: side(plate(0.5, 0.12, 0.3, { cut: 0.04, edge: 0.03, kind: 'dark' })),
    },
    legs: {
      at: [0, 0, 0],
      faces: [
        [-0.15, -0.38],
        [0.15, -0.38],
        [-0.15, 0.4],
        [0.15, 0.4],
      ].flatMap(([x, z]) => [
        ...moved(plate(0.15, 0.4, 0.17, { cut: 0.03, edge: 0.02, kind: 'joint' }), [x, 0.08, z]),
        ...moved(plate(0.2, 0.13, 0.28, { cut: 0.04, edge: 0.03, kind: 'dark' }), [x, 0, z - 0.03]),
      ]),
    },
    neck: {
      on: 'body',
      at: [0, 0.26, -0.5],
      way: [0, 0.55, 0],
      faces: plate(0.24, 0.42, 0.24, { cut: 0.03, edge: 0.03, kind: 'joint' }),
    },
    head: {
      on: 'neck',
      at: [0, 0.36, 0],
      way: [0, -0.55, 0],
      faces: [
        ...plate(0.62, 0.5, 0.56, { cut: 0.13, edge: 0.08 }),
        ...moved(plate(0.36, 0.24, 0.3, { cut: 0.07, edge: 0.05, kind: 'light' }), [0, 0.02, -0.38]),
        ...moved(plate(0.14, 0.09, 0.06, { cut: 0.02, edge: 0.01, kind: 'screen' }), [0, 0.15, -0.55]),
        label(window_(0.5, 0.2, 0.25, 0.06), -0.285, 'screen'),
      ],
    },
    eyes: {
      on: 'head',
      at: [0, 0.35, -0.29],
      faces: [label(lamp(-0.11, 0, 0.09, 0.12), 0, 'glow'), label(lamp(0.11, 0, 0.09, 0.12), 0, 'glow')],
    },
    earL: {
      on: 'head',
      at: [-0.2, 0.46, 0.08],
      way: [0, 0, 0.2],
      faces: plate(0.17, 0.3, 0.1, { cut: 0.05, edge: 0.02, kind: 'dark', taper: 0.03 }),
    },
    earR: {
      on: 'head',
      at: [0.2, 0.46, 0.08],
      way: [0, 0, -0.2],
      faces: plate(0.17, 0.3, 0.1, { cut: 0.05, edge: 0.02, kind: 'dark', taper: 0.03 }),
    },
    tail: {
      on: 'body',
      at: [0, 0.36, 0.52],
      way: [0, -0.6, 0],
      faces: [
        ...plate(0.08, 0.46, 0.08, { cut: 0.01, edge: 0.01, kind: 'joint' }),
        ...moved(plate(0.16, 0.16, 0.16, { cut: 0.05, edge: 0.04, kind: 'glow' }), [0, 0.44, 0]),
      ],
    },
  },
};
function moved(faces, [x, y, z]) {
  return faces.map((f) => ({
    ...f,
    loops: f.loops.map((l) => l.map((p) => [p[0] + x, p[1] + y, p[2] + z])),
  }));
}
/** Turned a quarter, so that its long side runs from front to back. */
function side(faces) {
  return faces.map((f) => ({ ...f, loops: f.loops.map((l) => l.map(([x, y, z]) => [-z, y, x])) }));
}
function arm() {
  return [
    ...moved(plate(0.28, 0.28, 0.32, { cut: 0.08, edge: 0.04, kind: 'dark' }), [0, -0.14, 0]),
    ...moved(plate(0.2, 0.44, 0.22, { cut: 0.03, edge: 0.03, kind: 'joint' }), [0, -0.44, 0]),
  ];
}
function hand() {
  return moved(plate(0.32, 0.34, 0.34, { cut: 0.09, edge: 0.06, kind: 'dark' }), [0, -0.3, 0]);
}

/** How bright a kind of plate is in the shade, and how much the light adds. */
const LOOK = {
  shell: [1.15, 2.6],
  'shell-edge': [2.7, 1.3],
  light: [1.9, 2.1],
  'light-edge': [3.2, 0.8],
  dark: [0.45, 1.9],
  'dark-edge': [1.6, 1.6],
  joint: [0.3, 1.3],
  'joint-edge': [0.8, 1.2],
  half: [2, 0],
  glow: [4, 0],
  'glow-edge': [4, 0],
  screen: [0, 0],
  'screen-edge': [0.8, 0.8],
};
const PAINT = Object.fromEntries(Object.entries(LOOK).map(([k, [a, b]]) => [k, (lit) => a + b * lit]));

/** Puts one of them into the picture. bends: how each joint is turned, { arm: [yaw, pitch, roll] }, on top of how it is at rest. */
export function draw(tube, who, frame, bends = {}) {
  const frames = {};
  for (const [name, part] of Object.entries(PARTS[who])) {
    const own = (part.way ?? [0, 0, 0]).map((v, i) => v + (bends[name]?.[i] ?? 0));
    frames[name] = nest(part.on ? frames[part.on] : frame, { at: part.at, way: turned(...own) });
    if (bends[name] !== null) show(tube, part, frames[name], PAINT);
  }
  return frames;
}
