/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A chawan on a black lacquer saucer. Tap coordinates are projected
// onto the tea, including the foreshortening at the back of the bowl.
import { whisk } from './chasen.js';
import { vessel } from './vessel.js';
import { pose } from './pose.js';
import { scenery } from './foothills.js';
import { coil, wheel, brass, black, blue, porcel } from './wheel.js';
import { sin, cos, min, hypot, PI } from './paintbox.js';
import { clay } from './clay.js';

const wall = [
  [-0.501, 0.308],
  [-0.485, 0.417],
  [-0.447, 0.533],
  [-0.395, 0.631],
  [-0.337, 0.691],
  [-0.239, 0.761],
  [-0.113, 0.827],
  [0.051, 0.886],
  [0.242, 0.933],
  [0.365, 0.967],
  [0.428, 0.993],
  [0.449, 0.994],
];
const inner = [
  [0.442, 1],
  [0.458, 0.994],
  [0.47, 0.973],
  [0.469, 0.953],
  [0.448, 0.938],
  [0.34, 0.9],
  [0.265, 0.883],
  [0.071, 0.822],
  [-0.283, 0.66],
  [-0.357, 0],
];
const tray = [
  [-0.676, 0.009],
  [-0.676, 0.594],
  [-0.656, 0.773],
  [-0.599, 0.977],
  [-0.483, 1.141],
  [-0.415, 1.174],
  [-0.394, 1.162],
  [-0.398, 1.14],
  [-0.47, 1.079],
  [-0.526, 0.944],
  [-0.582, 0.696],
  [-0.596, 0.372],
  [-0.596, 0.008],
];
const teaLevel = 0.331;
function leaf() {
  const patch = clay();
  patch.grid(9, 16, (u, v) => {
    const arc = sin(PI * v) ** 0.87 * (0.25 + 0.143 * v);
    const x = u * 2 - 1;
    const edge = 1 + 0.045 * cos(v * 48);
    return [[x * arc * edge, 0.102 * x * x + 0.119 * v * v, -v], [x * 0.151, 1, -0.24 * v], [u, v], 1];
  });
  return patch;
}
export function tea(d) {
  const outside = d.mesh(vessel(wall, 156, 6, [2, 5]));
  const decal = d.texture(scenery(), true);
  const inside = d.mesh(wheel(inner, 103));
  const base = d.mesh(wheel(tray, 96));
  const foot = d.mesh(
    wheel(
      [
        [-0.609, 0.376],
        [-0.597, 0.388],
        [-0.489, 0.371],
        [-0.437, 0.285],
      ],
      73,
    ),
  );
  const trim = coil(d, 1, 0.014, 105);
  const surface = d.mesh(
    wheel(
      [
        [teaLevel, 0.911],
        [teaLevel, 0],
      ],
      94,
    ),
  );
  const maple = d.mesh(leaf());
  const bamboo = whisk(d);
  let frame,
    struck = -9,
    impact = [0, 0],
    turn = 0;
  function tap(s, x, y) {
    if (!frame) return;
    const dx = (x - frame.x) / frame.k;
    const dy = (frame.y - y) / frame.k;
    const a = frame.tilt;
    const z = (teaLevel - dy * cos(a)) / (sin(a) - (dy * cos(a)) / 5.4);
    const u = 1 - z / 5.4;
    const dz = z * cos(a) - dy * u * sin(a);
    const scale = min(1, 0.801 / (hypot(dx * u, dz) || 1));
    impact = [dx * u * scale, dz * scale];
    struck = s.t;
    turn++;
    document.dispatchEvent(new CustomEvent('noise', { detail: 'tea' }));
  }
  function draw(s, x, y, k) {
    const t = s.t,
      elapsed = t - struck;
    const beat = s.calm ? 0 : Math.exp(-elapsed * 2.26) * sin(elapsed * 12.12);
    const tilt = 0.507 + 0.021 * cos(t * 0.631) + 0.061 * beat;
    frame = { x: x - 0.112 * k, y: y - 0.052 * k, k: k * 0.966, tilt };
    d.view(s, x - 0.112 * k, y, k * 0.966);
    bamboo();
    d.shade(0.179, -0.648, 1.203, 0.471, 0.72, 0.33, 0.021);
    d.shade(0.044, -0.691, 1.021, 0.401, 0.81, 0.37);
    const root = pose(null, 0, 0.052, 0, 1, tilt);
    d.piece(base, root, black);
    d.shadow(pose(root, 0, -0.527, 0, [0.907, 0.91, 1], PI * 0.5), 0.86, 0.43);
    d.piece(trim, pose(root, 0, -0.402, 0, 1.156), brass, 1);
    d.piece(trim, pose(root, 0, -0.521, 0, 0.962), [0.493, 0.194, 0.063], 0.26);
    const bowl = pose(root, 0, 0, 0, 1, 0, 0.2 * sin(t * 0.656) + 0.14 * beat);
    d.piece(foot, bowl, blue);
    d.piece(outside, bowl, porcel, 0, decal, 1);
    d.piece(inside, bowl, blue);
    d.piece(trim, pose(bowl, 0, 0.461, 0, 0.984), brass, 1);
    d.piece(trim, pose(bowl, 0, 0.391, 0, 0.931), brass, 1);
    d.cracks(...impact, s.calm ? 10 : elapsed, 0);
    d.piece(surface, root, porcel, 0, null, 0, -1);
    d.cracks();
    // Floating maple leaf. Five individual folded lobes meet at the stalk.
    const spin = s.calm ? turn * 1.056 : sin(t * 0.714) * 0.595 + 0.276 * beat;
    const bud = pose(
      root,
      0.365 * cos(t * 0.38 + (s.calm ? turn * 0.3 : beat * 0.074)),
      teaLevel + 0.009 + 0.008 * beat,
      0.32 * sin(t * 0.38 + (s.calm ? turn * 0.3 : beat * 0.074)),
      1,
      0.021 * beat,
      spin,
    );
    for (let i = -2; i <= 2; i++) {
      const side = pose(bud, 0, 0.002 * i, 0, 0.23 - 0.044 * Math.abs(i), 0, i * 0.67);
      d.piece(maple, side, i % 2 === 0 ? [0.906, 0.202, 0.023] : [0.984, 0.471, 0.065]);
      d.piece(maple, pose(side, 0, 0.022, 0, [0.065, 0.6, 0.942]), brass, 1);
    }
    d.piece(maple, pose(bud, 0, 0.007, 0.01, [0.014, 0.046, 0.117], 0, PI + 0.17), [0.69, 0.145, 0.026]);
    d.steam(pose(null, -0.13, 0.652, -0.12, [0.511, 0.446, 1]));
  }
  return { tap, draw };
}
