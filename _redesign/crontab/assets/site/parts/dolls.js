/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Turned wood, painted by hand and chipped by years: peg dolls, a penguin, doves and a letter.
import * as T from '../kit/three.min.js';
import { TAU, mix } from '../kit/shape.js';
import { V, at, ball, can, join, turn, ring, pipe, paint, painted, mesh } from '../kit/geo.js';
import { lathe } from './shapes.js';

// noise in the piece's own space, for chips and scratches
export const GRAIN =
  'float cn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);\n#define CQ(o) fract(sin(dot(i+o,vec3(12.9898,78.233,37.719)))*43758.5453)\nreturn mix(mix(mix(CQ(vec3(0)),CQ(vec3(1,0,0)),f.x),mix(CQ(vec3(0,1,0)),CQ(vec3(1,1,0)),f.x),f.y),mix(mix(CQ(vec3(0,0,1)),CQ(vec3(1,0,1)),f.x),mix(CQ(vec3(0,1,1)),CQ(vec3(1)),f.x),f.y),f.z);}';
/* turned wood, painted by hand and chipped by years */
export const wood = () =>
  painted({
    coat: 0.75,
    head: GRAIN,
    frag: 'float w1=cn(vO*9.),w2=cn(vO*34.+7.);diffuseColor.rgb*=.88+.2*w1;float chip=smoothstep(.735,.76,w1*.62+w2*.42)*step(vM.y,.01);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.2,.09)*(.7+.5*w2),chip);pr=mix(pr,.8,chip);',
    key: 'wood',
  });
const SK = '#8a5330',
  HAIR = '#17120f';
const face = (o = {}) => {
  const y = 0,
    eye = (s) => paint(at(ball(0.026, 10, 8), s * 0.095, 0.02 + y, 0.243), '#0f0d0c', 0.2),
    P = [
      paint(ball(0.26, 32, 24), o.skin || SK, 0.42),
      eye(1),
      eye(-1),
      paint(at(ball(0.04, 12, 10), 0, -0.035, 0.26), o.skin || SK, 0.4),
      ...[1, -1].map((s) =>
        paint(at(ball(0.05, 14, 10), s * 0.14, -0.075, 0.198, 0, s * 0.6, 0, [1, 0.8, 0.35]), '#b5492f', 0.5),
      ),
      ...[1, -1].map((s) =>
        paint(
          at(new T.CapsuleGeometry(0.0095, 0.06, 3, 8), s * 0.1, 0.083, 0.236, 0, 0, Math.PI / 2 + s * 0.22),
          HAIR,
          0.5,
        ),
      ),
    ];
  const m = [];
  for (let i = 0; i <= 8; i++) {
    const a = mix(-1, 1, i / 8);
    m.push(V(a * 0.062, -0.115 - 0.028 * (1 - a * a), 0.226));
  }
  P.push(paint(pipe(m, 0.0095, 6, 12), '#5a1512', 0.5));
  if (o.hair !== false)
    P.push(
      paint(
        at(new T.SphereGeometry(0.272, 30, 16, 0, TAU, 0, 1.25), 0, 0.012, -0.018, -0.42),
        o.hair || HAIR,
        0.5,
      ),
    );
  if (o.specs)
    for (const s of [1, -1])
      P.push(paint(at(ring(0.062, 0.008, 22, 6), s * 0.098, 0.018, 0.265), '#c79a45', 0.3, 1));
  return P;
};
const HATS = {
  cap: (c) => [
    paint(at(new T.SphereGeometry(0.285, 30, 12, 0, TAU, 0, 1.35), 0, 0.06, -0.02, -0.12), c, 0.55),
    paint(at(can(0.17, 0.17, 0.025, 24), 0, 0.14, 0.22, 0.2, 0, 0, [1, 1, 0.8]), c, 0.55),
  ],
  top: (c) => [
    paint(at(can(0.36, 0.36, 0.03, 32), 0, 0.19, 0), c, 0.4),
    paint(at(can(0.235, 0.215, 0.34, 28), 0, 0.37, 0), c, 0.4),
    paint(at(can(0.226, 0.222, 0.07, 28), 0, 0.235, 0), '#a3231a', 0.5),
  ],
  pointy: (c) => [
    paint(
      at(
        lathe(
          [
            [0.275, 0],
            [0.29, 0.03],
            [0.25, 0.1],
            [0.12, 0.36],
            [0.03, 0.56],
            [0, 0.58],
          ],
          26,
        ),
        0,
        0.12,
        -0.02,
        -0.16,
      ),
      c,
      0.5,
    ),
    paint(at(ball(0.055, 14, 10), 0, 0.69, -0.13), '#e8b93e', 0.35, 0.6),
  ],
};
/* a peg doll: lathe-turned coat, ball head that turns, two arms that swing from the shoulder */
export function doll(
  mat,
  {
    coat = '#a3231a',
    trim = '#e8b93e',
    hat = null,
    arms = 1,
    base = true,
    bust = false,
    belly = 1,
    extra = [],
    armLen = 0.4,
    ...f
  } = {},
) {
  const g = new T.Group(),
    b = belly,
    prof = bust
      ? [
          [0, 0.66],
          [0.236, 0.661],
          [0.215, 0.78],
          [0.13, 0.87],
          [0.085, 0.9],
          [0, 0.9],
        ]
      : [
          [0, 0],
          [0.3 * b, 0],
          [0.315 * b, 0.04],
          [0.31 * b, 0.12],
          [0.255 * b, 0.3],
          [0.225 * b, 0.5],
          [0.235, 0.66],
          [0.215, 0.78],
          [0.13, 0.87],
          [0.085, 0.9],
          [0, 0.9],
        ],
    P = [
      paint(turn(prof, 36), coat, 0.42),
      ...(bust
        ? []
        : [
            paint(at(ring(0.312 * b, 0.02, 40, 8), 0, 0.08, 0, Math.PI / 2), trim, 0.35, 0.3),
            paint(at(ring(0.226 * b, 0.017, 40, 8), 0, 0.49, 0, Math.PI / 2), trim, 0.35, 0.3),
            ...[0.6, 0.7].map((y) => paint(at(ball(0.021, 10, 8), 0, y, 0.232), trim, 0.3, 0.7)),
          ]),
      ...extra,
    ];
  if (base) P.push(paint(at(can(0.36 * b, 0.38 * b, 0.07, 36), 0, -0.03, 0), '#3b2416', 0.5));
  g.add(mesh(join(P), mat));
  const head = new T.Group();
  head.position.y = 1.08;
  head.add(mesh(join([...face(f), ...(hat ? HATS[hat[0]](hat[1]) : [])]), mat));
  g.add(head);
  const arm = (s) => {
    const a = new T.Group();
    a.position.set(s * 0.225, 0.74, 0.02);
    a.add(
      mesh(
        join([
          paint(at(new T.CapsuleGeometry(0.062, armLen - 0.1, 6, 12), 0, -armLen / 2, 0), coat, 0.42),
          paint(at(ring(0.064, 0.014, 18, 6), 0, -armLen + 0.03, 0, Math.PI / 2), trim, 0.35, 0.3),
          paint(at(ball(0.07, 14, 12), 0, -armLen - 0.04, 0), f.skin || SK, 0.42),
        ]),
        mat,
      ),
    );
    g.add(a);
    return a;
  };
  return { g, head, L: arms ? arm(-1) : null, R: arms ? arm(1) : null };
}
/* Fizz the penguin, in turned wood */
export function penguin(mat) {
  const B = '#1f4fa8',
    g = new T.Group();
  g.add(
    mesh(
      join([
        paint(
          turn(
            [
              [0, 0],
              [0.3, 0],
              [0.38, 0.1],
              [0.42, 0.34],
              [0.37, 0.62],
              [0.3, 0.8],
              [0.27, 0.95],
              [0.2, 1.12],
              [0.08, 1.2],
              [0, 1.21],
            ],
            40,
          ),
          B,
          0.4,
        ),
        paint(at(ball(0.34, 28, 22), 0, 0.42, 0.125, 0, 0, 0, [1, 1.2, 0.92]), '#fbf8ef', 0.45),
        paint(at(ball(0.19, 24, 18), 0.075, 0.95, 0.135, 0, 0, 0, [0.8, 0.9, 0.75]), '#fbf8ef', 0.45),
        paint(at(ball(0.19, 24, 18), -0.075, 0.95, 0.135, 0, 0, 0, [0.8, 0.9, 0.75]), '#fbf8ef', 0.45),
        ...[1, -1].map((s) => paint(at(ball(0.03, 12, 10), s * 0.085, 0.99, 0.268), '#0d1830', 0.15)),
        ...[1, -1].map((s) => paint(at(ball(0.009, 8, 6), s * 0.092, 1.002, 0.293), '#ffffff', 0.2)),
        paint(
          at(new T.ConeGeometry(0.055, 0.15, 16), 0, 0.925, 0.33, Math.PI / 2, 0, 0, [1, 1, 0.7]),
          '#f5a623',
          0.35,
        ),
        ...[1, -1].map((s) =>
          paint(at(ball(0.13, 18, 10), s * 0.15, 0.02, 0.16, 0, 0, 0, [1, 0.35, 1.3]), '#f5a623', 0.4),
        ),
      ]),
      mat,
    ),
  );
  const w = (s) => {
    const a = new T.Group();
    a.position.set(s * 0.33, 0.78, 0);
    a.add(mesh(paint(at(ball(0.2, 20, 14), 0, -0.2, 0, 0, 0, 0, [0.28, 1.15, 0.7]), B, 0.4), mat));
    g.add(a);
    return a;
  };
  return { g, L: w(-1), R: w(1) };
}
/* a dove on a wire */
export function dove(mat, c = '#fbf7ec') {
  const g = new T.Group();
  g.add(
    mesh(
      join([
        paint(at(ball(0.16, 24, 16), 0, 0, 0, 0, 0, 0.15, [1.45, 0.92, 0.85]), c, 0.45),
        paint(at(ball(0.098, 18, 14), 0.2, 0.13, 0), c, 0.45),
        paint(at(new T.ConeGeometry(0.032, 0.1, 12), 0.315, 0.125, 0, 0, 0, -Math.PI / 2), '#e8963e', 0.4),
        ...[1, -1].map((s) => paint(at(ball(0.014, 8, 8), 0.245, 0.155, s * 0.078), '#111', 0.2)),
        paint(at(can(0.02, 0.1, 0.26, 14), -0.29, 0.0, 0, 0, 0, 1.35, [1, 1, 0.4]), c, 0.5),
      ]),
      mat,
    ),
  );
  const w = (s) => {
    const a = new T.Group();
    a.position.set(-0.01, 0.07, s * 0.1);
    a.add(
      mesh(
        paint(
          at(ball(0.15, 18, 12), -0.03, 0.0, s * 0.15, 0, s * 0.25, 0, [0.82, 0.13, 1.35]),
          '#d9e2ee',
          0.5,
        ),
        mat,
      ),
    );
    g.add(a);
    return a;
  };
  return { g, L: w(-1), R: w(1) };
}
/* an envelope, a bell */
export const letter = () =>
  join([
    paint(new T.BoxGeometry(0.24, 0.15, 0.012), '#fdf9ee', 0.7),
    paint(at(new T.BoxGeometry(0.13, 0.01, 0.016), -0.055, 0.038, 0, 0, 0, -0.55), '#c9bfa6', 0.7),
    paint(at(new T.BoxGeometry(0.13, 0.01, 0.016), 0.055, 0.038, 0, 0, 0, 0.55), '#c9bfa6', 0.7),
    paint(at(ball(0.022, 10, 8), 0, 0, 0.006, 0, 0, 0, [1, 1, 0.5]), '#a3231a', 0.3),
  ]);
