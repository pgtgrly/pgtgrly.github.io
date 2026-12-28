/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch as a wash house would have made them: a copper geyser with a washer door for a face, and a dog of chipped enamel.
import * as T from '../kit/three.min.js';
import { Puppet, ROBOT_POSES, FETCH_POSES, towards } from '../kit/mascot.js';
import { V, at, ball, blob, box, can, join, paint, pipe, ring, turn } from '../kit/geo.js';
import { TAU, clamp, mix, noise, smooth } from '../kit/shape.js';
import { any, back, foam, front, H0, drops, pinned, say, still, tall, u, uSoap, views } from './stage.js';
import { it } from './state.js';
import { skinMaterial } from './frames.js';

const COPPER = '#c9764a';
const ORANGE = '#f0641c';
const IVORY = '#f1ead6';
const TEAL = '#0e6460';
const EYES = '#eafff4';
// the last number says what a thing is made of: see `stone` in house.js
const beaten = (g, tone = COPPER) => paint(g, tone, 0.2, 1, 20);
const enamel = (g, tone) => paint(g, tone, 0.1, 0, 21);
const glass = (g) => paint(g, '#04070a', 0.02, 0, 22);
const lit = (g, tone = EYES, k = 1.5) => paint(g, tone, k, 0, 23);
const froth = (g) => paint(g, '#ffffff', 0.3, 0, 24);
const plain = (g, tone, rough = 0.6) => paint(g, tone, rough, 0, 25);
const steel = (g) => paint(g, '#c3ccd2', 0.16, 0.9, 26);
const both = (f) => [-1, 1].flatMap(f);

/* ---- how they stand in a tub ---- */
const HOLD = (t) => ({
  ...ROBOT_POSES.stand(t),
  armR: [-0.75, 0, 1.5 + Math.sin(t * 0.9) * 0.05],
  foreR: [-0.2, 0, 0.5],
  armL: [-0.75, 0, -0.5],
  foreL: [-1.1, 0, 0.3],
  head: [0, 0, Math.sin(t * 0.7) * 0.03],
});
const BOTCH = {
  ...ROBOT_POSES,
  stand: HOLD,
  dip: (t) => ({
    ...HOLD(t),
    armR: [-1.25, 0, 0.5],
    foreR: [-0.3, 0, 0],
    head: [0.3, 0.1, -0.06],
    body: [0.1, 0, 0],
  }),
  blow: (t) => ({ ...HOLD(t), head: [-0.04, 0.34, -0.12], body: [0, 0.1, -0.06], eyes: 'shut' }),
  hi: (t) => ({
    ...HOLD(t),
    armL: [-0.2, 0, -2.45 + Math.sin(t * 8) * 0.14],
    foreL: [0, 0, -0.3 - Math.sin(t * 8) * 0.35],
    head: [0, 0, 0.12],
    eyes: 'happy',
  }),
  brace: (t) => ({
    ...HOLD(t),
    armL: [-2.2, 0, 0.35],
    foreL: [-0.5, 0, 0.6],
    head: [0.1, -0.3, 0.1 + Math.sin(t * 30) * 0.02],
    eyes: 'shut',
  }),
  cheer: (t) => ({
    ...ROBOT_POSES.cheer(t),
    armR: [-0.2, 0, 2.3 + Math.sin(t * 9) * 0.2],
    lift: Math.abs(Math.sin(t * 6)) * 0.1,
  }),
};
const FETCH = {
  ...FETCH_POSES,
  stand: (t) => ({ ...FETCH_POSES.stand(t), body: [-0.08, 0, 0], head: [0.08, 0, Math.sin(t * 0.6) * 0.05] }),
  glad: (t) => ({
    ...FETCH_POSES.stand(t),
    body: [-0.12, 0, Math.sin(t * 14) * 0.05],
    head: [0, 0, 0.16],
    tail: [0, 0, Math.sin(t * 14) * 0.6],
    eyes: 'happy',
  }),
};

const eyes = (gap, w, h) => ({
  open: both((s) => lit(at(box(w, h, 0.02, 0.012), s * gap, 0, 0))),
  happy: both((s) =>
    [-1, 1].map((k) =>
      lit(at(box(w * 1.3, w * 0.42, 0.02, 0.01), s * gap + k * w * 0.4, 0, 0, 0, 0, k * -0.75)),
    ),
  ),
  shut: both((s) => lit(at(box(w * 1.7, w * 0.36, 0.02, 0.01), s * gap, 0, 0))),
});
// a heap of foam: balls run together, with a rough skin
const heap = (balls, cell = 0.045) => {
  const far =
    0.12 + Math.max(...balls.map(([x, y, z, r]) => Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) + r));
  return blob(
    (x, y, z) => {
      let d = 9;
      for (const [a, b, c, r] of balls) {
        const e = Math.hypot(x - a, y - b, z - c) - r;
        const h = Math.max(0.09 - Math.abs(d - e), 0) / 0.09;
        d = Math.min(d, e) - h * h * 0.09 * 0.25;
      }
      return d + noise(x * 9 + 3, y * 9 + z * 4, 5) * 0.022;
    },
    [-far, -far, -far],
    [far, far, far],
    cell,
  );
};
// something fixed to a joint that the poses know nothing about
const hang = (p, joint, [x, y, z], pieces) => {
  const g = new T.Group();
  g.position.set(x, y, z);
  if (pieces) g.add(new T.Mesh(join(pieces), H0.m));
  p.joints[joint].add(g);
  return g;
};

function makeBotch() {
  const p = new Puppet(BOTCH, { mat: H0.m, seed: 3 });
  // a copper boiler with a pressure dial for a tummy
  p.add(
    'body',
    null,
    [0, 0.42, 0],
    [
      beaten(
        turn(
          [
            [0.2, -0.1],
            [0.33, 0],
            [0.385, 0.12],
            [0.39, 0.4],
            [0.34, 0.56],
            [0.18, 0.64],
          ],
          36,
        ),
      ),
      ...[0.08, 0.5].map((y) => steel(at(ring(0.375, 0.024, 40, 8), 0, y, 0, Math.PI / 2))),
      beaten(at(ring(0.235, 0.036, 36, 10), 0, 0.29, 0.365)),
      enamel(at(can(0.23, 0.23, 0.05, 36), 0, 0.29, 0.36, Math.PI / 2), IVORY),
      ...Array.from({ length: 9 }, (_, i) => {
        const a = -0.72 * Math.PI + (i / 8) * 1.44 * Math.PI;
        return plain(
          at(
            box(0.016, i > 5 ? 0.06 : 0.04, 0.01),
            Math.sin(a) * 0.175,
            0.29 + Math.cos(a) * 0.175,
            0.39,
            0,
            0,
            -a,
          ),
          i > 5 ? ORANGE : '#1c2326',
        );
      }),
      steel(at(can(0.15, 0.19, 0.14, 24), 0, 0.68, 0)),
      ...both((s) => beaten(at(ball(0.13, 18, 12), s * 0.38, 0.47, 0))),
    ],
  );
  const needle = hang(
    p,
    'body',
    [0, 0.29, 0.4],
    [
      plain(at(box(0.02, 0.17, 0.012), 0, 0.055, 0), '#b8361c'),
      steel(at(can(0.03, 0.03, 0.03, 14), 0, 0, 0, Math.PI / 2)),
    ],
  );
  // the drum: orange enamel, chipped, banded with copper. His face is the round door
  p.add(
    'head',
    'body',
    [0, 0.72, 0],
    [
      enamel(
        at(
          turn(
            [
              [0.3, 0],
              [0.48, 0.03],
              [0.575, 0.13],
              [0.6, 0.3],
              [0.6, 0.62],
              [0.57, 0.79],
              [0.45, 0.92],
              [0.2, 0.985],
              [0, 0.99],
            ],
            48,
          ),
          0,
          0,
          0,
          0,
          0,
          0,
          [1.04, 1, 0.92],
        ),
        ORANGE,
      ),
      ...[0.12, 0.83].map((y) =>
        beaten(at(ring(y < 0.5 ? 0.572 : 0.555, 0.03, 48, 8), 0, y, 0, Math.PI / 2, 0, 0, [1.04, 1, 0.92])),
      ),
      ...Array.from({ length: 16 }, (_, i) =>
        beaten(at(ball(0.026, 8, 6), Math.sin((i / 16) * TAU) * 0.6, 0.13, Math.cos((i / 16) * TAU) * 0.55)),
      ),
      beaten(at(ring(0.4, 0.068, 48, 12), 0, 0.48, 0.5, 0, 0, 0, [1.12, 0.86, 1])),
      glass(at(ball(0.41, 40, 24), 0, 0.48, 0.46, 0, 0, 0, [1.1, 0.84, 0.33])),
      // the hinge on one side of the door and the latch on the other
      ...[-0.13, 0.13].map((y) => steel(at(can(0.034, 0.034, 0.1, 12), -0.5, 0.48 + y, 0.49))),
      steel(at(box(0.16, 0.06, 0.05, 0.02), 0.5, 0.48, 0.55)),
      // for ears, the two taps
      ...both((s) => [
        steel(at(can(0.05, 0.05, 0.16, 14), s * 0.66, 0.46, -0.02, 0, 0, Math.PI / 2)),
        ...[0, 1, 2].map((i) =>
          beaten(at(can(0.026, 0.026, 0.42, 10), s * 0.73, 0.46, -0.02, (i / 3) * Math.PI)),
        ),
        ...Array.from({ length: 6 }, (_, i) =>
          beaten(
            at(
              ball(0.052, 12, 8),
              s * 0.73,
              0.46 + Math.cos((i / 6) * TAU) * 0.21,
              -0.02 + Math.sin((i / 6) * TAU) * 0.21,
            ),
          ),
        ),
        enamel(
          at(can(0.085, 0.085, 0.06, 20), s * 0.76, 0.46, -0.02, 0, 0, Math.PI / 2),
          s < 0 ? '#c22a1c' : '#2b6fc4',
        ),
      ]),
    ],
  );
  for (const [name, pieces] of Object.entries(eyes(0.16, 0.105, 0.25)))
    p.add(name, 'head', [0, 0.49, 0.602], pieces, 'glow');
  p.add(
    'antenna',
    'head',
    [-0.3, 0.92, -0.05],
    [
      steel(pipe([V(0, 0, 0), V(-0.01, 0.17, 0), V(-0.1, 0.27, 0), V(-0.09, 0.42, 0)], 0.033, 10, 18)),
      enamel(at(box(0.18, 0.18, 0.18, 0.045, 3), -0.09, 0.5, 0, 0, 0.3, 0.1), ORANGE),
      lit(at(box(0.09, 0.09, 0.02, 0.01), -0.075, 0.5, 0.093, 0, 0.3, 0.1), '#ffd9a0', 1.3),
    ],
  );
  // arms of shower hose, hands in orange rubber gloves
  const hose = (len) =>
    steel(
      turn(
        Array.from({ length: 34 }, (_, i) => [0.062 + (i % 2) * 0.013, -(i / 33) * len]),
        16,
      ),
    );
  for (const [side, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    p.add(
      'arm' + side,
      'body',
      [s * 0.42, 0.47, 0],
      [hose(0.33), beaten(at(ball(0.085, 14, 10), 0, -0.33, 0))],
    );
    p.add(
      'fore' + side,
      'arm' + side,
      [0, -0.33, 0],
      [
        hose(0.22),
        plain(at(can(0.1, 0.115, 0.1, 20), 0, -0.23, 0), ORANGE, 0.35),
        plain(at(ring(0.108, 0.022, 20, 8), 0, -0.18, 0, Math.PI / 2), ORANGE, 0.35),
        plain(at(ball(0.13, 18, 14), 0, -0.34, 0, 0, 0, 0, [0.95, 1.05, 0.8]), ORANGE, 0.35),
        plain(at(ball(0.055, 12, 10), -s * 0.11, -0.31, 0.06, 0, 0, 0, [0.9, 1.3, 0.9]), ORANGE, 0.35),
      ],
    );
  }
  // the wand: a ring of wire on a handle, for making bubbles with
  const wand = hang(
    p,
    'foreR',
    [0, -0.35, 0.05],
    [
      steel(pipe([V(0, -0.16, 0), V(0, 0.2, 0), V(0, 0.52, 0)], 0.021, 8, 8)),
      steel(at(ring(0.36, 0.021, 64, 8), 0, 0.88, 0)),
      plain(at(can(0.042, 0.036, 0.26, 14), 0, -0.06, 0), TEAL, 0.4),
    ],
  );
  const hat = hang(
    p,
    'head',
    [0.1, 0.96, 0],
    [
      froth(
        heap([
          [0, 0, 0, 0.27],
          [-0.24, -0.03, 0.05, 0.19],
          [0.25, -0.06, 0.04, 0.2],
          [0.02, 0.2, 0, 0.19],
          [0.09, 0.36, 0.01, 0.1],
          [0.03, -0.05, 0.22, 0.17],
          [0, -0.04, -0.2, 0.2],
        ]),
      ),
    ],
  );
  return Object.assign(p, { needle, wand, hat });
}

function makeFetch() {
  const p = new Puppet(FETCH, { mat: H0.m, seed: 5 });
  p.add(
    'body',
    null,
    [0, 0.62, 0],
    [
      enamel(at(new T.CapsuleGeometry(0.25, 0.54, 10, 28), 0, 0, 0, Math.PI / 2), IVORY),
      ...[-0.27, 0.28].map((z) => enamel(at(ring(0.252, 0.026, 32, 8), 0, 0, z), TEAL)),
      enamel(at(can(0.16, 0.2, 0.3, 24), 0, 0.17, 0.48, 0.75), IVORY),
      plain(at(ring(0.195, 0.05, 30, 10), 0, 0.2, 0.52, Math.PI / 2 + 0.75), ORANGE, 0.35),
      ...both((s) => [
        plain(at(box(0.05, 0.2, 0.07, 0.015), s * 0.25, 0.03, -0.02), TEAL, 0.3),
        plain(at(box(0.05, 0.07, 0.2, 0.015), s * 0.25, 0.03, -0.02), TEAL, 0.3),
      ]),
    ],
  );
  p.add(
    'head',
    'body',
    [0, 0.3, 0.6],
    [
      enamel(at(ball(0.33, 36, 24), 0, 0.24, 0.02, 0, 0, 0, [1, 0.93, 0.94]), IVORY),
      // a rim of teal where the enamel ends, the way a mug has one
      enamel(at(ring(0.2, 0.03, 40, 10), 0, 0.3, 0.255, -0.12, 0, 0, [1.24, 0.82, 1]), TEAL),
      glass(at(ball(0.2, 32, 18), 0, 0.3, 0.235, -0.12, 0, 0, [1.2, 0.8, 0.4])),
      enamel(at(box(0.33, 0.19, 0.36, 0.09, 5), 0, 0.07, 0.38), IVORY),
      plain(at(ball(0.07, 16, 12), 0, 0.165, 0.55, 0, 0, 0, [1.1, 0.8, 0.8]), '#0c1012', 0.12),
      enamel(at(can(0.045, 0.06, 0.05, 16), 0.1, 0.56, 0), TEAL),
    ],
  );
  const jaw = hang(
    p,
    'head',
    [0, -0.02, 0.24],
    [enamel(at(box(0.28, 0.07, 0.3, 0.03, 3), 0, -0.02, 0.14), TEAL)],
  );
  for (const [name, pieces] of Object.entries(eyes(0.093, 0.066, 0.135)))
    p.add(name, 'head', [0, 0.31, 0.322], pieces, 'glow');
  // ears cut from a flannel, with its white stripe
  p.add(
    'ear',
    'head',
    [0, 0.45, -0.02],
    both((s) => {
      const g = blob(
        (x, y, z) =>
          Math.hypot(x / 0.07, (y + 0.17) / 0.24, (z + 0.0) / 0.15) * 0.07 -
          0.07 +
          noise(y * 14, z * 14, 3) * 0.008,
        [-0.12, -0.46, -0.2],
        [0.12, 0.12, 0.2],
        0.03,
      );
      const a = plain(at(g, s * 0.33, 0, -0.03, 0, 0, s * (s < 0 ? 0.1 : 0.24)), TEAL, 0.95);
      const c = a.attributes.color;
      const y = a.attributes.position;
      for (let i = 0; i < c.count; i++)
        if (y.getY(i) > -0.29 && y.getY(i) < -0.23) c.setXYZ(i, 0.86, 0.84, 0.74);
      return a;
    }),
  );
  p.add(
    'antenna',
    'head',
    [0.1, 0.57, 0],
    [
      steel(at(can(0.018, 0.02, 0.17, 10), 0, 0.08, 0)),
      plain(at(ball(0.07, 16, 12), 0, 0.2, 0), ORANGE, 0.3),
      lit(at(ball(0.026, 10, 8), 0.02, 0.22, 0.055), '#ffe2b0', 1.2),
    ],
  );
  // his tail is a bubble wand too
  p.add(
    'tail',
    'body',
    [0, 0.1, -0.46],
    [
      steel(pipe([V(0, 0, 0), V(0, 0.12, -0.12), V(0.02, 0.2, -0.05), V(0, 0.42, -0.12)], 0.024, 8, 22)),
      steel(at(ring(0.17, 0.018, 40, 8), 0, 0.59, -0.12)),
    ],
  );
  const hoop = hang(p, 'tail', [0, 0.59, -0.12]);
  const hat = hang(
    p,
    'head',
    [-0.06, 0.53, -0.02],
    [
      froth(
        heap(
          [
            [0, 0, 0, 0.17],
            [-0.14, -0.05, 0, 0.13],
            [0.1, -0.04, 0.05, 0.12],
            [-0.02, 0.14, 0, 0.11],
          ],
          0.04,
        ),
      ),
    ],
  );
  // both paws up on the rim of the tub
  const paws = new T.Group();
  paws.add(
    new T.Mesh(
      join(
        both((s) => [
          enamel(at(can(0.075, 0.065, 0.42, 16), s * 0.17, -0.13, -0.16, 0.75), IVORY),
          enamel(at(box(0.18, 0.12, 0.25, 0.055, 4), s * 0.17, 0.03, 0.03), IVORY),
          ...[-1, 0, 1].map((k) => plain(at(ball(0.03, 10, 8), s * 0.17 + k * 0.05, 0.03, 0.155), TEAL, 0.4)),
        ]),
      ),
      H0.m,
    ),
  );
  p.group.add(paws);
  return Object.assign(p, { jaw, hoop, hat, paws });
}

/* ---- a round film that swells when it is blown into ---- */
class Pane {
  constructor(R, gain = 4.6) {
    this.R = R;
    this.N = 9;
    this.A = 30;
    const n = this.N * this.A + 1;
    const g = (this.g = new T.BufferGeometry());
    this.p = new Float32Array(n * 3);
    this.n = new Float32Array(n * 3);
    const e = new Float32Array(n);
    const I = [];
    for (let j = 0; j < this.N; j++)
      for (let i = 0; i < this.A; i++) {
        const b = (i + 1) % this.A;
        const at_ = 1 + j * this.A;
        e[at_ + i] = this.N - 1 - j;
        if (!j) I.push(0, 1 + i, 1 + b);
        else I.push(at_ - this.A + i, at_ + i, at_ + b, at_ - this.A + i, at_ + b, at_ - this.A + b);
      }
    e[0] = this.N;
    g.setAttribute('position', new T.BufferAttribute(this.p, 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('normal', new T.BufferAttribute(this.n, 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('aE', new T.BufferAttribute(e, 1));
    g.setIndex(I);
    const m = skinMaterial({ ...u, ...views[2], uGain: { value: gain }, uHue: { value: 0.88 } }, uSoap);
    m.uniforms.uSize.value = R * 1.2;
    m.uniforms.uSeed.value = R;
    this.mesh = new T.Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 4;
    this.mesh.matrixAutoUpdate = false;
    front.add(this.mesh);
    this.swell(0, 0);
  }
  // k: how far it bulges, as a part of its own width
  swell(k, t) {
    const { R, N, A, p, n } = this;
    const put = (o, x, y, r) => {
      const wave = 0.03 * Math.sin(x * 5 + t * 2.3) * Math.cos(y * 4 - t * 1.9);
      p[o] = x * R;
      p[o + 1] = y * R;
      p[o + 2] = R * (1 - r * r) * (k + wave);
      const s = 2 * (k + wave * 2);
      const l = Math.hypot(x * s, y * s, 1);
      n[o] = (x * s) / l;
      n[o + 1] = (y * s) / l;
      n[o + 2] = 1 / l;
    };
    put(0, 0, 0, 0);
    for (let j = 0; j < N; j++)
      for (let i = 0; i < A; i++) {
        const r = (j + 1) / N;
        const a = (i / A) * TAU;
        put((1 + j * A + i) * 3, Math.cos(a) * r, Math.sin(a) * r, r);
      }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}

/* ---- the two of them at their work ---- */
const UP = 285;
const DOG = 300;
const HIS_AT = V(885, 792, -830); // where Botch stands
const DOG_AT = V(1500, 700, -925); // and Fetch
const Q = new T.Quaternion();
const Q2 = new T.Quaternion();
const E = new T.Euler();
const p1 = V();
const p2 = V();

export class Crew {
  constructor() {
    this.botch = makeBotch();
    this.fetch = makeFetch();
    this.botch.group.scale.setScalar(UP);
    this.fetch.group.scale.setScalar(DOG);
    this.fetch.group.rotation.y = -0.55;
    this.film = new Pane(0.36);
    this.tail = new Pane(0.17);
    back.add(this.botch.group, this.fetch.group);
    this.kind = 'stand'; // what Botch is at: stand, dip, blow, hi, brace, cheer
    this.left = 2.4; // seconds until he is done with it
    this.full = 1; // whether there is a film in his ring
    this.swell = 0;
    this.up = 1; // the ring is held up, or down in the suds
    this.dive = -1; // seconds into a dive, or -1
    this.bottom = null; // told when Fetch is all the way down
    this.wag = 0;
    this.gape = 0;
    this.rest = 3;
    this.flung = null; // his hat of foam, once something has blown it off
    this.steam = 0.2;
    this.botch.pose('stand', { snap: true });
    this.fetch.pose('stand', { snap: true });
    for (let i = 0; i < 40; i++) this.#place(0.05);
  }
  do(kind, seconds) {
    this.kind = kind;
    this.left = seconds;
    this.botch.pose(kind);
  }
  // the middle of his ring, in the room
  get ring() {
    return this.botch.wand.localToWorld(p1.set(0, 0.88, 0));
  }
  get nose() {
    return this.fetch.joints.head.localToWorld(p2.set(0, 0.05, 0.62));
  }
  // was one of them touched?
  poke(from, d) {
    const near = (p, r) => {
      const s = p.sub(from);
      return s.addScaledVector(d, -s.dot(d)).length() < r;
    };
    if (it.shown < 1.4 || it.shown > 2.6) return null;
    if (this.dive < 0 && near(this.fetch.joints.head.localToWorld(V(0, 0.2, 0.15)), 125)) {
      this.bark();
      return 'fetch';
    }
    if (near(this.botch.joints.head.localToWorld(V(0, 0.45, 0.1)), 200)) {
      this.hello();
      return 'botch';
    }
    return null;
  }
  hello() {
    if (this.kind === 'brace') return;
    this.do('hi', 2.4);
    this.steam = 1;
    say.voice('hello');
    if (!this.flung) this.flung = { y: 0, v: 2.6, a: 0 };
    for (let i = 0; i < 3; i++) this.#bubble(this.ring, 20 + i * 11, [120 + i * 60, 160 - i * 20, 90]);
    this.full = 0;
  }
  bark() {
    this.wag = 1.8;
    this.gape = 0.5;
    say.voice('bark');
    const n = this.nose;
    for (let i = 0; i < 2; i++) this.#bubble(n, 30 - i * 11, [-190 + i * 60, 110 + i * 70, 260], 6);
  }
  #bubble(p, r, [x, y, z], life = 9) {
    if (foam.list.filter((b) => !b.pin).length > 26) return null;
    const b = foam.add(p.x, p.y, p.z, r, { life: life + any() * 5, alone: true });
    b.r = r * 0.35;
    b.v.set(x, y, z);
    foam.kick(b, 0.3, x, y);
    say.free(r / 2);
    return b;
  }
  // the fuse is lit, and then it goes off
  lit() {
    this.do('brace', 9);
  }
  bang() {
    this.do('cheer', 3);
    this.steam = 1.4;
    this.flung = { y: 0, v: 5.4, a: 0 };
    this.full = 0;
    this.duck();
  }
  // a new bubble for the bomb: he dips, and blows it out of the ring
  async wind() {
    this.do('dip', 1.1);
    this.big = true;
  }
  // under the foam and up again. Whoever asks is told when he is at the bottom
  duck() {
    this.bottom?.();
    if (!(this.dive >= 0)) this.dive = 0;
    return new Promise((done) => (this.bottom = done));
  }
  #splash(x, y, z, n, s = 1) {
    for (let i = 0; i < n; i++) {
      const a = any() * TAU;
      const v = 90 + any() * 330 * s;
      drops.add(
        x + Math.cos(a) * 70,
        y,
        z + Math.sin(a) * 50,
        Math.cos(a) * v,
        220 + any() * 620 * s,
        Math.sin(a) * v * 0.6,
        2 + any() * any() * 13,
        0.8 + any() * 0.7,
      );
    }
  }
  tick(dt) {
    const near = it.shown > 1.15 && it.shown < 2.85;
    for (const o of [this.botch.group, this.fetch.group, this.film.mesh, this.tail.mesh]) o.visible = near;
    if (!near) return;
    this.#work(dt);
    this.#play(dt);
    this.#place(dt);
  }
  #work(dt) {
    const { botch } = this;
    this.left -= dt;
    this.steam = Math.max(0.12 + 0.1 * Math.sin(it.t * 0.7), this.steam - dt * 0.45);
    if (this.left < 0) {
      if (this.kind === 'dip') {
        this.full = 1;
        this.swell = 0;
        this.do(this.big ? 'blow' : 'stand', this.big ? 1.3 : 2.5 + any() * 2.5);
      } else if (this.kind === 'blow') {
        const p = this.ring.clone();
        const n = V(0, 0, 1).applyQuaternion(this.botch.wand.getWorldQuaternion(Q));
        this.full = 0;
        this.swell = 0;
        this.#bubble(p, 34 + any() * 26, [n.x * 150 + 40, 90 + any() * 60, n.z * 150], 8);
        this.big = false;
        this.do('stand', 1);
      } else if (this.kind === 'stand' && this.full) this.do('blow', 1.5);
      else if (this.kind === 'brace') this.do('stand', 1);
      else this.do('dip', 1.4);
    }
    // His ring goes down into the foam for a new film. While Fetch
    // holds up another shape he tips it further, clear of the new wire.
    const down = this.kind === 'dip' && this.left > 0.25;
    const pose = it.word?.away ? -0.36 : down ? 0 : 1;
    this.up += (pose - this.up) * (still ? 1 : Math.min(1, dt * (it.word?.away ? 13 : 6)));
    this.swell +=
      ((this.kind === 'blow' ? 1.15 : 0.08 + 0.06 * Math.sin(it.t * 1.3)) - this.swell) *
      Math.min(1, dt * 2.6);
    if (this.kind === 'brace') botch.look(0.4, 0.1);
    else if (it.eye && this.kind === 'stand') towards(botch, it.eye);
    else botch.look(0.2 * Math.sin(it.t * 0.4), 0);
  }
  #play(dt) {
    const { fetch } = this;
    this.wag = Math.max(0, this.wag - dt);
    this.gape = Math.max(0, this.gape - dt);
    this.rest -= dt;
    fetch.pose(this.wag > 0 ? 'glad' : 'stand');
    // he follows whichever bubble is nearest, and eats it if it comes too close
    const n = this.nose.clone();
    let best = null;
    let far = 900;
    for (const b of foam.list) {
      if (b.pin || b.held || b.hide || b.r < 9) continue;
      const d = b.p.distanceTo(n) - b.r;
      if (d < far) {
        far = d;
        best = b;
      }
    }
    if (best) {
      towards(fetch, best.p);
      if (far < 90 && best.r < 80 && best.age > 1.2 && this.rest < 0 && this.dive < 0 && !still) {
        this.rest = 3.5;
        this.gape = 0.34;
        this.wag = 1.2;
        foam.pop(best);
      } else if (far < 260 && this.rest < 0) this.gape = Math.max(this.gape, 0.05);
    } else if (it.eye) towards(fetch, it.eye);
    else fetch.look(0.4 * Math.sin(it.t * 0.5), 0.1);
    if (this.wag > 0 && !still && any() < dt * 5) {
      const h = fetch.hoop.getWorldPosition(V());
      this.#bubble(h, 9 + any() * 12, [(any() - 0.5) * 160, 130 + any() * 90, 60], 5);
    }
    if (this.dive >= 0) {
      const was = this.dive;
      this.dive += dt;
      const g = fetch.group.position;
      if (was < 0.18 && this.dive >= 0.18) this.#splash(g.x - 90, 930, -700, 40);
      if (was < 0.5 && this.dive >= 0.5) {
        this.bottom?.();
        this.bottom = null;
      }
      if (was < 0.72 && this.dive >= 0.72) {
        this.#splash(g.x - 90, 940, -690, 70, 1.3);
        this.wag = 1.6;
        say.pop(0.6);
      }
      if (this.dive > 1.6) this.dive = -1;
    }
  }
  #place(dt) {
    const { botch, fetch } = this;
    const rise = smooth(1.15, 1.8, it.shown || (pinned ? 2 : 0));
    const under = (1 - rise) * 640;
    botch.group.position.set(HIS_AT.x, HIS_AT.y - under + Math.sin(it.t * 1.1) * 5, HIS_AT.z);
    botch.group.rotation.y = 0.24;
    const s = this.dive;
    const d =
      s < 0
        ? 0
        : s < 0.5
          ? smooth(0, 0.42, s)
          : 1 - smooth(0.62, 1.1, s) * (1 + 0.24 * Math.sin((s - 0.62) * 7) * Math.exp(-(s - 0.62) * 4));
    // Fetch peeks around the tiles on a phone, then stands on his
    // hind legs to lift the dipped sign clear of the studio's name.
    const portrait = tall(),
      beside = portrait && !it.word?.away,
      lift = beside ? 54 : portrait ? 154 : 0,
      step = beside ? Math.min(118, Math.max(0, (it.W / it.H - 0.36) * 1200)) : 0;
    fetch.group.position.set(
      DOG_AT.x + step,
      DOG_AT.y + lift - under - d * (470 + lift) + Math.sin(it.t * 1.3 + 1) * 5,
      DOG_AT.z,
    );
    fetch.group.rotation.x = s < 0 ? 0 : s < 0.5 ? smooth(0, 0.3, s) * 0.5 : -0.2 * (1 - smooth(0.7, 1.3, s));
    botch.tick(dt);
    fetch.tick(dt);
    fetch.jaw.rotation.x = 0.06 + 0.55 * smooth(0, 0.12, this.gape);
    const paws = fetch.paws;
    paws.position.set(-0.02, (912 - DOG_AT.y - lift) / DOG, (-560 - DOG_AT.z) / DOG / Math.cos(0.55) - 0.12);
    // the dial goes up when he is excited
    const w = botch.needle.rotation;
    w.z +=
      (mix(2.1, -2.1, clamp(this.steam)) + Math.sin(it.t * 23) * 0.03 * this.steam - w.z) *
      Math.min(1, dt * 5);
    // the ring keeps upright whatever his arm does, except when it goes under
    botch.group.updateMatrixWorld(true);
    const lean = E.set(
      mix(2.5, 0.12, this.up),
      0.95,
      mix(0, -0.1, this.up) + Math.sin(it.t * 0.9) * 0.05,
      'YXZ',
    );
    botch.wand.parent.getWorldQuaternion(Q).invert();
    botch.wand.quaternion.copy(
      Q.multiply(botch.group.getWorldQuaternion(Q2)).multiply(Q2.setFromEuler(lean)),
    );
    botch.wand.updateMatrixWorld(true);
    // foam that was blown off his head comes down again where it was
    const f = this.flung;
    if (f) {
      f.v -= 9.5 * dt;
      f.y += f.v * dt;
      f.a += dt * f.v;
      if (f.y <= 0) {
        this.flung = null;
        this.squash = 1;
      }
    }
    this.squash = Math.max(0, (this.squash || 0) - dt * 2.4);
    const q = this.squash * Math.cos(this.squash * 9) * 0.35;
    botch.hat.position.y = 0.96 + (this.flung?.y || 0);
    botch.hat.scale.set(1 + q * 0.5, 1 - q, 1 + q * 0.5);
    botch.hat.rotation.z = this.flung ? Math.sin(this.flung.y * 2) * 0.4 : 0;
    fetch.group.updateMatrixWorld(true);
    const { film, tail } = this;
    film.mesh.visible = this.full > 0 && this.up > 0.72 && it.shown > 1.15;
    film.mesh.matrix.copy(botch.wand.matrixWorld).multiply(LIFT);
    film.swell(this.swell, it.t);
    film.mesh.material.uniforms.uTop.value = tail.mesh.material.uniforms.uTop.value = it.down;
    tail.mesh.matrix.copy(fetch.hoop.matrixWorld);
    tail.swell(0.1 * Math.sin(it.t * 3), it.t + 2);
    for (const o of [film.mesh, tail.mesh]) o.matrixWorldNeedsUpdate = true;
  }
}
const LIFT = new T.Matrix4().makeTranslation(0, 0.88, 0);
