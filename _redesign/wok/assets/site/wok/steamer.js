/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Bamboo steamers, one bun in each. A letter is stamped on the bun in red, as such buns are marked; the late ones stay under their lids.
import * as T from '../kit/three.min.js';
import { at, drawn, join, paint, pipe, ring, turn } from '../kit/geo.js';
import { rng } from '../kit/shape.js';
import { lit } from './light.js';
import { thing, ware } from './ware.js';

const R = 3.25, // of a basket, in centimetres
  HIGH = 2.5;
const PALE = '#c89a55',
  DARK = '#8f6229';
const both = (f) => [f(-1), f(1)].flat();

// a hoop of bent bamboo with its ends tied, slats across the bottom
function basket() {
  const parts = [
    paint(
      turn(
        [
          [R - 0.22, 0.1],
          [R - 0.2, HIGH],
          [R, HIGH],
          [R + 0.02, 0],
          [R - 0.22, 0.1],
        ],
        60,
      ),
      PALE,
      0.5,
    ),
    paint(
      at(
        turn(
          [
            [R, 0],
            [R + 0.16, 0.02],
            [R + 0.16, 0.72],
            [R, 0.74],
          ],
          60,
        ),
        0,
        0,
        0,
      ),
      PALE,
      0.5,
    ),
    paint(
      at(
        turn(
          [
            [R, 0],
            [R + 0.13, 0.02],
            [R + 0.13, 0.42],
            [R, 0.44],
          ],
          60,
        ),
        0,
        HIGH - 0.5,
        0,
      ),
      DARK,
      0.5,
    ),
    ...Array.from({ length: 11 }, (_, i) => {
      const x = (i / 10 - 0.5) * 2 * (R - 0.5);
      return paint(
        at(new T.BoxGeometry(0.42, 0.1, 2 * Math.sqrt(Math.max(0.2, (R - 0.25) ** 2 - x * x))), x, 0.42, 0),
        DARK,
        0.6,
      );
    }),
    ...both((s) => paint(at(new T.BoxGeometry(0.16, 0.62, 0.3), s * 0.24, 0.36, R + 0.2), DARK, 0.6)),
  ];
  return join(parts);
}
// a low woven dome with a loop to lift it by
function lid() {
  const pts = [
    [0.01, 1.35],
    [1.2, 1.22],
    [2.3, 0.86],
    [3, 0.42],
    [R - 0.05, 0.1],
  ];
  return join([
    paint(turn([...pts, [R - 0.05, -0.1]], 60), PALE, 0.5, 0, 0),
    paint(
      turn(
        [
          [R - 0.08, -0.55],
          [R + 0.16, -0.55],
          [R + 0.18, 0.12],
          [R - 0.08, 0.14],
        ],
        60,
      ),
      DARK,
      0.5,
    ),
    ...[0.7, 1.4, 2.1].map((r, i) =>
      paint(at(ring(r, 0.05, 48, 6), 0, 1.33 - r * r * 0.095, 0, Math.PI / 2), i % 2 ? PALE : DARK, 0.6),
    ),
    paint(
      pipe(
        [
          [-0.55, 1.28, 0],
          [-0.35, 1.85, 0],
          [0.35, 1.85, 0],
          [0.55, 1.28, 0],
        ].map((p) => new T.Vector3(...p)),
        0.11,
        8,
        18,
      ),
      DARK,
      0.5,
    ),
  ]);
}
const WOVEN = `if (vL.y > .15 && length(vL.xz) < 3.1) { float a = atan(vL.z, vL.x), r = length(vL.xz); vec2 w = vec2(vL.x, vL.z) * 3.4; float over = step(.5, fract(floor(w.x) * .5 + floor(w.y) * .5)); vec2 f = abs(fract(w) - .5); float hill = over > 0. ? 1. - f.y * 2. : 1. - f.x * 2.; c *= .55 + .55 * sqrt(max(hill, 0.)); n = normalize(n + vec3(over > 0. ? 0. : (fract(w.x) - .5), 0., over > 0. ? (fract(w.y) - .5) : 0.) * .7); }`;

const DOUGH = /* glsl */ `
uniform vec3 uEye; uniform sampler2D uStamp; uniform float uMarked; varying vec3 vP, vN, vL;
void main(){
  vec3 v = normalize(uEye - vP), n = normalize(vN); vec3 fine = vec3(vn(vL * 6.), vn(vL * 6. + 20.), vn(vL * 6. + 40.)) - .5; n = normalize(n + fine * .08);
  vec2 q = vec2(vL.x / 3.5 + .5, (vL.y * .80 - vL.z * .60 - .42) / 3.0 + .5); float s = 0.;
  if (uMarked > .5 && min(q.x, q.y) > 0. && max(q.x, q.y) < 1.) { s = texture2D(uStamp, q).r; float e = .012; vec2 d = vec2(texture2D(uStamp, q + vec2(e, 0.)).r - texture2D(uStamp, q - vec2(e, 0.)).r, texture2D(uStamp, q + vec2(0., e)).r - texture2D(uStamp, q - vec2(0., e)).r); n = normalize(n + (vec3(1., 0., 0.) * d.x + vec3(0., .8, -.6) * d.y) * .55); }
  vec3 c = vec3(.93, .87, .76) * (.94 + .1 * vn(vL * 1.4)); c = mix(c, vec3(.50, .012, .008), smoothstep(.35, .6, s) * (.86 + .14 * vn(vL * 9.)));
  gl_FragColor = vec4(cook(Food(c, vec3(1., .80, .52), .55, .34, .35), vP, n, v, 1.), 1.);
}`;
const bunShape = () => {
  // round, a little slumped, not quite even
  const g = new T.SphereGeometry(1, 48, 32),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    p.setXYZ(i, x * 2.55, (y > 0 ? y * 2.05 : y * 1.0) - 0.12 * x * x, z * 2.55);
  }
  g.computeVertexNormals();
  return g;
};
const stamp = (letter) =>
  drawn(256, 256, (x) => {
    x.fillStyle = '#000';
    x.fillRect(0, 0, 256, 256);
    x.fillStyle = '#fff';
    x.font = '176px "Potta One", sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(letter, 128, 138);
  });

export class Steamers {
  constructor(eye) {
    this.eye = eye;
    this.group = new T.Group();
    this.bamboo = ware(eye, 'bamboo');
    this.woven = ware(eye, 'bamboo', { more: WOVEN });
    this.shapes = { basket: basket(), lid: lid(), bun: bunShape() };
    this.list = [];
  }
  // tiles: [{ letter, late }]. With none, three plain buns. gap: from one basket to the next. lift, under: how high the two rows stand
  fill(tiles, { gap = 7, back = -6.5, front = 1.2, lift = 5, under = 0 } = {}) {
    this.group.clear();
    this.list = [];
    const plain = tiles.length ? tiles : [0, 1, 2].map(() => ({ letter: '', late: false })),
      now = plain.filter((t) => !t.late),
      later = plain.filter((t) => t.late),
      rows = later.length ? [now, later] : [now];
    rows.forEach((row, j) =>
      row.forEach((tile, i) => {
        const g = new T.Group(),
          y = j ? under : lift;
        // they stand on other baskets
        g.position.set((i - (row.length - 1) / 2) * gap + (j ? gap * 0.3 : 0), y, j ? front : back);
        for (let k = 1; k <= y / HIGH; k++)
          g.add(at3(thing(this.shapes.basket, this.bamboo), 0, -k * HIGH, 0, k * 0.4));
        g.add(thing(this.shapes.basket, this.bamboo));
        const bun = thing(
          this.shapes.bun,
          lit(
            'varying vec3 vP, vN, vL; void main(){ vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vL = position; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * p; }',
            DOUGH,
            {
              uEye: this.eye,
              uStamp: { value: tile.letter ? stamp(tile.letter) : null },
              uMarked: { value: tile.letter ? 1 : 0 },
            },
          ),
        );
        bun.position.y = 1.75;
        const top = thing(this.shapes.lid, this.woven);
        g.add(bun, top);
        this.group.add(g);
        this.list.push({
          ...tile,
          g,
          bun,
          top,
          open: tile.late ? 0 : 1,
          want: tile.late ? 0 : 1,
          hop: 0,
          seed: i * 1.7 + j,
        });
      }),
    );
  }
  // every lid jumps; the late ones do not come back down over their buns
  jump() {
    for (const s of this.list) s.hop = 1;
  }
  uncover(late = true) {
    for (const s of this.list) if (s.late) s.want = late ? 1 : 0;
  }
  // rest: 1 while another app is shown, and all the lids are on
  tick(dt, rest, slow = 1) {
    const r = rng(5);
    for (const s of this.list) {
      const want = rest ? 0 : s.want,
        lean = 0.5 + r() * 0.5;
      s.open += (want - s.open) * Math.min(1, dt * 3.2 * slow);
      s.hop = Math.max(0, s.hop - dt * 0.55 * slow);
      const air = Math.sin(Math.min(1, (1 - s.hop) * 1.05) * Math.PI) * (s.hop > 0 ? 1 : 0),
        o = s.open;
      // open means: leaning against the back of the basket
      s.top.position.set(
        0,
        HIGH + 0.35 + air * (5 + lean * 4) + Math.sin(o * Math.PI) * 2.4 - o * 0.4,
        -o * (R + 0.9),
      );
      s.top.rotation.set(-o * 1.25 + air * (lean - 0.7) * 1.6, 0, air * (lean - 0.75) * 2);
      s.bun.scale.setScalar(1 + 0.03 * air);
    }
  }
}
const at3 = (m, x, y, z, turnBy) => {
  m.position.set(x, y, z);
  m.rotation.y = turnBy;
  return m;
};
export { R as BASKET, HIGH };
