/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everybody who is not paint: the coffin, the seated scribes, the tall wrapped statues, and one more.
import * as T from './kit/three.min.js';
import { PAINT } from './wall.js';
import { block, both, egg, limb, sculpt, without } from './clay.js';

const tone = (h) => new T.Color(h).convertSRGBToLinear().toArray();
const SKIN = tone('#b18e70');
const HAIR = tone('#2a211c');
const CLOTH = tone('#efe7d6');
const SHEET = tone('#ead9a8');
export const STONE = [0.5, 0.41, 0.28];
export const LINEN = [0.46, 0.39, 0.27];

/* A scribe, sitting on crossed legs with an open roll across his kilt. turn: where he looks. */
export function scribe(turn = 0) {
  const [s, c] = [Math.sin(turn), Math.cos(turn)];
  const head = (f) => (x, y, z) => f(x * c - (z + 0.02) * s, y, x * s + (z + 0.02) * c - 0.02);
  const wig = (x, y, z) =>
    Math.min(
      egg(0, 0.835, -0.02, 0.112, 0.098, 0.112)(x, y, z),
      block(0, 0.735, -0.045, 0.14 - (y - 0.735) * 0.18, 0.1, 0.075, 0.05)(x, y, z),
    );
  return sculpt(
    [
      [both((q) => limb([q * 0.12, 0.125, -0.05], [q * 0.355, 0.1, 0.17], 0.098, 0.074)), 0, SKIN],
      [both((q) => limb([q * 0.12, 0.135, -0.05], [q * 0.27, 0.125, 0.09], 0.104, 0.092)), 0.012, CLOTH],
      [both((q) => limb([q * 0.36, 0.095, 0.18], [q * -0.02, 0.062, 0.29], 0.07, 0.046)), 0.03, SKIN],
      [both((q) => egg(q * -0.1, 0.05, 0.31, 0.09, 0.036, 0.045)), 0.02, SKIN],
      [block(0, 0.17, 0.07, 0.29, 0.036, 0.17, 0.03, -0.08), 0.03, CLOTH],
      [egg(0, 0.24, -0.06, 0.175, 0.17, 0.135), 0.06, SKIN],
      [egg(0, 0.47, -0.045, 0.19, 0.17, 0.12), 0.09, SKIN],
      [both((q) => egg(q * 0.085, 0.51, 0.045, 0.085, 0.06, 0.04)), 0.05, SKIN],
      [limb([-0.185, 0.575, -0.045], [0.185, 0.575, -0.045], 0.068), 0.05, SKIN],
      [both((q) => limb([q * 0.225, 0.565, -0.045], [q * 0.275, 0.33, 0.0], 0.06, 0.05)), 0.03, SKIN],
      [both((q) => limb([q * 0.275, 0.33, 0.0], [q * 0.12, 0.262, 0.2], 0.05, 0.036)), 0.02, SKIN],
      [both((q) => egg(q * 0.085, 0.26, 0.215, 0.05, 0.026, 0.042)), 0.015, SKIN],
      [limb([0, 0.6, -0.035], [0, 0.7, -0.02], 0.058), 0.03, SKIN],
      [head(egg(0, 0.79, 0.012, 0.08, 0.112, 0.094)), 0.02, SKIN],
      [head(limb([0, 0.815, 0.098], [0, 0.775, 0.113], 0.009, 0.015)), 0.014, SKIN],
      [head(egg(0, 0.735, 0.092, 0.03, 0.011, 0.014)), 0.012, SKIN],
      [head(both((q) => egg(q * 0.033, 0.808, 0.09, 0.019, 0.009, 0.011))), 0.004, CLOTH],
      [head(both((q) => egg(q * 0.033, 0.808, 0.1, 0.008, 0.008, 0.004))), 0, HAIR],
      [head(both((q) => limb([q * 0.012, 0.832, 0.098], [q * 0.062, 0.826, 0.078], 0.0045))), 0.003, HAIR],
      [head(both((q) => egg(q * 0.088, 0.79, 0.0, 0.016, 0.03, 0.02))), 0.004, SKIN],
      // the wig: full at the sides, cut straight across the forehead
      [head(without(wig, block(0, 0.74, 0.12, 0.079, 0.125, 0.115, 0.02))), 0, HAIR],
      // the roll, and what is still rolled up of it
      [block(0, 0.226, 0.13, 0.25, 0.007, 0.115, 0.005, -0.1), 0, SHEET],
      [block(0, 0.175, 0.245, 0.25, 0.066, 0.007, 0.005, 0.12), 0, SHEET],
      [limb([-0.262, 0.112, 0.258], [0.262, 0.112, 0.258], 0.021), 0, SHEET],
      [both((q) => limb([q * 0.262, 0.112, 0.258], [q * 0.285, 0.112, 0.258], 0.009)), 0, HAIR],
    ],
    { min: [-0.5, -0.02, -0.24], max: [0.5, 0.98, 0.4], cell: 0.0125 },
  );
}

/* Somebody tall, wound in linen from head to foot, facing +z. arms: 'crossed' for the statues, 'draw' leaves the right arm off (see reaching), 'hide' puts both hands over the eyes. */
export function wrapped(arms, colour = LINEN) {
  const parts = [
    [both((q) => limb([q * 0.085, 0.9, 0], [q * 0.06, 0.48, 0.012], 0.095, 0.066)), 0, colour],
    [both((q) => limb([q * 0.06, 0.48, 0.012], [q * 0.05, 0.09, -0.01], 0.068, 0.044)), 0.03, colour],
    [both((q) => egg(q * 0.052, 0.05, 0.06, 0.045, 0.05, 0.12)), 0.03, colour],
    [egg(0, 0.98, -0.005, 0.155, 0.16, 0.115), 0.08, colour],
    [egg(0, 1.3, -0.01, 0.17, 0.23, 0.112), 0.12, colour],
    [limb([-0.155, 1.475, -0.02], [0.155, 1.475, -0.02], 0.062), 0.06, colour],
    [limb([0, 1.5, -0.02], [0, 1.62, 0.0], 0.05), 0.04, colour],
  ];
  const nod = { hide: 0.05, draw: -0.012 }[arms] ?? 0;
  parts.push([egg(0.012, 1.725, 0.012 + nod, 0.082, 0.118, 0.1), 0.03, colour]);
  const arm = (q, elbow, hand, r = 0.05) => {
    parts.push([limb([q * 0.2, 1.465, -0.02], elbow, r + 0.004, r - 0.006), 0.04, colour]);
    parts.push([limb(elbow, hand, r - 0.006, 0.032), 0.02, colour]);
    parts.push([egg(...hand, 0.036, 0.044, 0.032), 0.02, colour]);
  };
  if (arms === 'crossed') {
    arm(1, [0.235, 1.2, 0.03], [-0.06, 1.3, 0.125]);
    arm(-1, [-0.235, 1.2, 0.03], [0.06, 1.24, 0.14]);
  }
  if (arms === 'draw') arm(1, [0.245, 1.185, 0.0], [0.225, 0.92, 0.06]);
  if (arms === 'hide') {
    arm(1, [0.225, 1.3, 0.2], [0.05, 1.7, 0.165]);
    arm(-1, [-0.225, 1.3, 0.2], [-0.045, 1.7, 0.165]);
  }
  return sculpt(parts, { min: [-0.36, -0.02, -0.2], max: [0.36, 1.9, 0.32], cell: 0.016 });
}
/* the arm that holds the brush, hanging from its shoulder at 0, 0, 0 and reaching out along +z and up */
export function reaching(colour = LINEN) {
  const elbow = [-0.05, -0.04, 0.25];
  const hand = [0.0, 0.18, 0.4];
  return sculpt(
    [
      [limb([0, 0, 0], elbow, 0.052, 0.044), 0, colour],
      [limb(elbow, hand, 0.044, 0.03), 0.02, colour],
      [egg(...hand, 0.036, 0.04, 0.034), 0.02, colour],
      [limb([0.0, 0.14, 0.42], [0.0, 0.24, 0.47], 0.006), 0, tone('#4a3018')],
      [egg(0, 0.255, 0.476, 0.01, 0.022, 0.01), 0, tone('#7a2a1a')],
    ],
    { min: [-0.16, -0.12, -0.1], max: [0.12, 0.32, 0.54], cell: 0.011 },
  );
}
/* Four fingers round the edge of a doorway. The wall is z = 0, the edge x = 0, and the hand comes from behind it, x < 0. */
export function fingers(colour = LINEN) {
  const parts = [];
  for (let i = 0; i < 4; i++) {
    const y = 0.036 * (1.5 - i);
    const long = [0.082, 0.098, 0.094, 0.07][i];
    parts.push([limb([-0.03, y * 0.9, -0.05], [0.0, y, 0.016], 0.0155, 0.015), 0.006, colour]);
    parts.push([limb([0.0, y, 0.016], [long * 0.55, y - 0.004, 0.018], 0.015, 0.0135), 0.006, colour]);
    parts.push([limb([long * 0.55, y - 0.004, 0.018], [long, y - 0.01, 0.01], 0.0135, 0.011), 0.005, colour]);
    parts.push([egg(long + 0.004, y - 0.011, 0.009, 0.012, 0.011, 0.011), 0.003, tone('#16110e')]); // paint
  }
  return sculpt(parts, { min: [-0.06, -0.1, -0.08], max: [0.13, 0.1, 0.05], cell: 0.0055 });
}
/* a loose ribbon of linen through these points: [x, y, z, twist] */
export function strip(points, width = 0.09) {
  const pos = [];
  const col = [];
  const idx = [];
  points.forEach(([x, y, z, twist = 0], i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
    const [u, v] = [-(b[2] - a[2]) / l, (b[0] - a[0]) / l];
    for (const q of [-1, 1]) {
      const [s, c] = [Math.sin(twist) * q * width * 0.5, Math.cos(twist) * q * width * 0.5];
      pos.push(x + u * c, y + s, z + v * c);
      col.push(...LINEN.map((t) => t * (q > 0 ? 1.3 : 1.1)));
    }
    if (i) {
      const n = i * 2;
      idx.push(n - 2, n - 1, n, n - 1, n + 1, n);
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/* the coffin: a person's outline, a wig, no face, and an empty band where a name goes */
export function coffin() {
  const at = [
    [0, 0.17, 0.2],
    [0.07, 0.19, 0.23],
    [0.17, 0.175, 0.17],
    [0.4, 0.17, 0.13],
    [0.85, 0.215, 0.15],
    [1.25, 0.265, 0.165],
    [1.42, 0.275, 0.165],
    [1.5, 0.23, 0.15],
    [1.56, 0.185, 0.15],
    [1.7, 0.18, 0.175],
    [1.82, 0.15, 0.15],
    [1.9, 0.085, 0.09],
    [1.93, 0.002, 0.004],
  ];
  const get = (y, k) => {
    let i = 1;
    while (i < at.length - 1 && at[i][0] < y) i++;
    const [a, b] = [at[i - 1], at[i]];
    let t = (y - a[0]) / (b[0] - a[0]);
    t = t * t * (3 - 2 * t);
    return a[k] + (b[k] - a[k]) * t;
  };
  const U = 48;
  const R = 150;
  const pos = [];
  const col = [];
  const idx = [];
  const C = (h) => new T.Color(h).convertSRGBToLinear();
  const tone = Object.fromEntries(Object.entries(PAINT).map(([k, v]) => [k, C(v)]));
  const bare = new T.Color(0.62, 0.5, 0.34);
  for (let j = 0; j <= R; j++)
    for (let i = 0; i <= U; i++) {
      const y = (j / R) * 1.93;
      const a = (i / U) * Math.PI;
      const s = -Math.cos(a);
      const w = get(y, 1);
      const x = s * w;
      const face = Math.exp(-(((x / 0.082) ** 2 + ((y - 1.7) / 0.115) ** 2) ** 2));
      const z = Math.sin(a) ** 0.72 * get(y, 2) + face * 0.022;
      pos.push(x, y, z);
      const ax = Math.abs(x);
      const wig = y > 1.52 || (y > 1.16 && ax > 0.075 && ax < 0.175);
      let c = tone.white;
      if (face > 0.42) c = bare;
      else if (wig) c = Math.floor(y * 52) % 2 ? tone.blue : tone.yellow;
      else if (y > 1.2 && y < 1.5)
        c = [tone.green, tone.red, tone.blue, tone.white][Math.floor(Math.hypot(x, y - 1.56) * 34) % 4];
      else if (ax < 0.052) c = ax > 0.043 ? tone.blue : tone.yellow;
      else if (Math.floor(y * 26) % 6 === 0) c = tone.ochre;
      if (y < 0.05) c = tone.black;
      col.push(c.r, c.g, c.b);
      if (j && i) {
        const p = j * (U + 1) + i;
        idx.push(p - U - 2, p - U - 1, p, p - U - 2, p, p - 1);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
