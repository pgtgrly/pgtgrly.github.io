/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's two characters, in the round: the robot with a screen for a face, and Fetch, its robot dog.
// They belong to the studio (the penguin belongs to one of its games), so they stay when the games change.
//
//   const bot = robot();            scene.add(bot.group);   feet at y = 0, facing +z, 2 units to the top of the head
//   bot.pose('wave');               stand, wave, cheer, point, mug, sit, sleep, walk, hold
//   bot.look(0.3, 0.1);             turn the head: sideways, up
//   bot.tick(dt);                   moves towards the pose, blinks, breathes. Call it once a frame
//
//   const dog = fetch();            stand, sit, trot, bow, sleep, sniff
//
// To build them yourself for one world, give a `Puppet` your own pieces under the same joint names, and every pose still works.
// For something quicker, pass `mat` (it gets painted vertex colours), other colours in `skin`,
// or `dress(geometry, part, role)` to give back a mesh of your own for each piece.
import * as T from './three.min.js';
import { TAU, clamp } from './shape.js';
import { V, at, ball, box, can, join, mesh, paint, painted, pipe } from './geo.js';
import { ROBOT, FETCH } from './mascot-flat.js';

export { ROBOT, FETCH };

/* A joint is a group with a rest angle; a pose is a list of angles for some of them. */
export class Puppet {
  constructor(poses, { mat, dress, seed = 1 }) {
    this.group = new T.Group();
    this.poses = poses;
    this.joints = {};
    this.mat = mat;
    this.dress = dress;
    this.now = 'stand';
    this.t = seed * 1.7;
    this.wink = 2 + (seed % 3);
    this.gaze = [0, 0];
    this.mood = null;
  }
  // role: 'solid' for painted shell, 'glow' for what shines
  add(name, parent, [x, y, z], pieces, role = 'solid') {
    const j = new T.Group();
    j.position.set(x, y, z);
    j.userData.home = j.position.clone();
    if (pieces) {
      const g = join(pieces);
      const m = this.dress?.(g, name, role) ?? mesh(g, this.mat);
      m.name = name;
      j.add(m);
    }
    (parent ? this.joints[parent] : this.group).add(j);
    return (this.joints[name] = j);
  }
  pose(name, { snap = false } = {}) {
    if (this.poses[name]) this.now = name;
    if (snap) for (let i = 0; i < 90; i++) this.tick(0.05, false);
    return this;
  }
  look(side = 0, up = 0) {
    this.gaze = [clamp(side, -1, 1), clamp(up, -0.6, 0.6)];
    return this;
  }
  // null goes back to what the pose asks for
  feel(eyes = null) {
    this.mood = eyes;
    return this;
  }
  tick(dt, live = true) {
    if (live) this.t += dt;
    const want = this.poses[this.now](this.t);
    const k = 1 - Math.exp(-dt * 9);
    for (const [name, j] of Object.entries(this.joints)) {
      const [x = 0, y = 0, z = 0] = want[name] ?? [];
      const headed = name === 'head';
      j.rotation.x += (x - (headed ? this.gaze[1] * 0.7 : 0) - j.rotation.x) * k;
      j.rotation.y += (y + (headed ? this.gaze[0] * 0.8 : 0) - j.rotation.y) * k;
      j.rotation.z += (z - j.rotation.z) * k;
    }
    this.lift = (this.lift ?? 0) + ((want.lift ?? 0) - (this.lift ?? 0)) * k;
    this.joints.body.position.y = this.joints.body.userData.home.y + this.lift;
    // eyes: open, happy or shut. A blink every few seconds
    this.wink -= live ? dt : 0;
    if (this.wink < -0.12) this.wink = 2.2 + ((this.t * 7.13) % 3.4);
    const eyes = this.mood ?? want.eyes ?? 'open';
    const show = eyes === 'open' && this.wink < 0 ? 'shut' : eyes;
    for (const e of ['open', 'happy', 'shut']) this.joints[e].visible = e === show;
    // whatever the arm does, the coffee stays level
    const { mug, armR, foreR, body } = this.joints;
    if (mug) {
      mug.visible = !!want.cup;
      mug.rotation.x = -(armR.rotation.x + foreR.rotation.x + body.rotation.x);
      mug.rotation.z = -(armR.rotation.z + foreR.rotation.z);
    }
    return this;
  }
}

const both = (f) => [f(-1), f(1)].flat();

export const ROBOT_POSES = {
  stand: (t) => ({
    body: [0, 0, 0],
    head: [0, 0, Math.sin(t * 0.9) * 0.02],
    armL: [0, 0, -0.16],
    armR: [0, 0, 0.16],
    foreL: [-0.2],
    foreR: [-0.2],
    antenna: [0, 0, Math.sin(t * 1.7) * 0.05],
    lift: Math.sin(t * 1.8) * 0.008,
  }),
  wave: (t) => ({
    ...ROBOT_POSES.stand(t),
    armR: [-0.1, 0, 2.35 + Math.sin(t * 7) * 0.12],
    foreR: [0, 0, 0.35 + Math.sin(t * 7) * 0.38],
    head: [0, 0, -0.1],
    eyes: 'happy',
  }),
  cheer: (t) => ({
    ...ROBOT_POSES.stand(t),
    armL: [0, 0, -2.7],
    armR: [0, 0, 2.7],
    foreL: [0, 0, 0.2],
    foreR: [0, 0, -0.2],
    lift: Math.abs(Math.sin(t * 6)) * 0.14,
    antenna: [0, 0, Math.sin(t * 12) * 0.2],
    eyes: 'happy',
  }),
  point: (t) => ({ ...ROBOT_POSES.stand(t), armR: [-0.3, 0, 1.75], foreR: [0, 0, 0.05], head: [0, 0.3, 0] }),
  hold: (t) => ({
    ...ROBOT_POSES.stand(t),
    armL: [-1.35, 0, 0.1],
    armR: [-1.35, 0, -0.1],
    foreL: [-0.25],
    foreR: [-0.25],
  }),
  mug: (t) => ({ ...ROBOT_POSES.stand(t), armR: [-0.55, 0, 0.2], foreR: [-1.05, 0, 0], cup: true }),
  sit: (t) => ({
    ...ROBOT_POSES.stand(t),
    legL: [-1.45, 0, -0.22],
    legR: [-1.45, 0, 0.22],
    armL: [0.25, 0, -0.45],
    armR: [-0.5, 0, 0.25],
    foreR: [-1.1],
    cup: true,
    lift: -0.3 + Math.sin(t * 1.8) * 0.006,
  }),
  sleep: (t) => ({
    ...ROBOT_POSES.sit(t),
    cup: false,
    armL: [-0.5, 0, -0.1],
    armR: [-0.5, 0, 0.1],
    head: [0.32 + Math.sin(t * 1.1) * 0.02, 0, 0.1],
    antenna: [0.5, 0, 0.3],
    eyes: 'shut',
  }),
  walk: (t) => {
    const s = Math.sin(t * 7);
    return {
      ...ROBOT_POSES.stand(t),
      legL: [s * 0.6],
      legR: [-s * 0.6],
      armL: [-s * 0.6, 0, -0.14],
      armR: [s * 0.6, 0, 0.14],
      body: [0.04, 0, s * 0.05],
      lift: Math.abs(Math.cos(t * 7)) * 0.05,
      antenna: [s * 0.1, 0, s * 0.12],
    };
  },
};

export function robot({ skin = {}, mat = painted({ coat: 0.35 }), dress = null, seed = 1, mug = true } = {}) {
  const c = { ...ROBOT, ...skin };
  const p = new Puppet(ROBOT_POSES, { mat, dress, seed });
  const shell = (g, tone = c.shell) => paint(g, tone, 0.42, 0.05);
  const steel = (g) => paint(g, c.steel, 0.35, 0.8);

  p.add(
    'body',
    null,
    [0, 0.42, 0],
    [
      shell(at(box(0.7, 0.64, 0.54, 0.22, 4), 0, 0.3, 0)),
      paint(at(ball(1, 24, 16), 0, 0.31, 0.17, 0, 0, 0, [0.24, 0.27, 0.13]), c.belly, 0.45),
      paint(at(box(0.07, 0.17, 0.05, 0.02), 0, 0.33, 0.29), c.lamp, 0.3, 0, 1.4),
      steel(at(can(0.15, 0.17, 0.16), 0, 0.66, 0)),
      ...both((s) => shell(at(ball(0.13, 18, 12), s * 0.36, 0.47, 0), c.dark)),
    ],
  );
  p.add(
    'head',
    'body',
    [0, 0.7, 0],
    [
      shell(at(box(1.2, 0.94, 0.96, 0.27, 6), 0, 0.47, 0)),
      // the lit edge round the screen, then the screen
      shell(at(box(1.0, 0.74, 0.1, 0.05, 3), 0, 0.47, 0.455), c.light),
      paint(at(box(0.86, 0.6, 0.08, 0.04, 3), 0, 0.47, 0.485), c.screen, 0.12, 0.1),
      steel(at(box(0.17, 0.045, 0.02, 0.01), 0, 0.27, 0.53)),
      ...both((s) => [
        shell(at(can(0.25, 0.27, 0.12, 28), s * 0.63, 0.44, -0.04, 0, 0, s * -Math.PI * 0.5), c.dark),
        shell(at(can(0.16, 0.17, 0.08, 28), s * 0.7, 0.44, -0.04, 0, 0, s * -Math.PI * 0.5), c.light),
        steel(at(ball(0.06, 12, 8), s * 0.745, 0.44, -0.04)),
      ]).flat(),
    ],
  );
  const eye = (pieces) => pieces.map((g) => paint(g, c.glow, 0.3, 0, 1.6));
  p.add(
    'open',
    'head',
    [0, 0.5, 0.535],
    eye(both((s) => at(box(0.12, 0.3, 0.02, 0.01), s * 0.2, 0, 0))),
    'glow',
  );
  p.add(
    'happy',
    'head',
    [0, 0.52, 0.535],
    eye(
      both((s) =>
        [-1, 1].map((k) => at(box(0.15, 0.055, 0.02, 0.01), s * 0.2 + k * 0.05, 0, 0, 0, 0, k * -0.75)),
      ),
    ),
    'glow',
  );
  p.add(
    'shut',
    'head',
    [0, 0.47, 0.535],
    eye(both((s) => at(box(0.2, 0.045, 0.02, 0.01), s * 0.2, 0, 0))),
    'glow',
  );
  p.add(
    'antenna',
    'head',
    [-0.32, 0.9, -0.08],
    [
      steel(pipe([V(0, 0, 0), V(-0.02, 0.2, 0), V(-0.09, 0.4, 0)], 0.036, 8, 10)),
      shell(at(box(0.17, 0.17, 0.17, 0.045, 3), -0.11, 0.48, 0), c.shell),
      paint(at(box(0.1, 0.1, 0.1, 0.03, 2), -0.13, 0.52, 0.05), c.light, 0.3, 0, 1.1),
    ],
  );
  for (const [side, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    p.add(
      'arm' + side,
      'body',
      [s * 0.4, 0.48, 0],
      [
        shell(at(new T.CapsuleGeometry(0.085, 0.17, 6, 14), 0, -0.13, 0)),
        steel(at(ball(0.088, 14, 10), 0, -0.27, 0)),
      ],
    );
    p.add(
      'fore' + side,
      'arm' + side,
      [0, -0.27, 0],
      [
        shell(at(new T.CapsuleGeometry(0.08, 0.13, 6, 14), 0, -0.12, 0)),
        shell(at(ball(0.125, 18, 12), 0, -0.27, 0.01), c.light),
      ],
    );
    p.add(
      'leg' + side,
      'body',
      [s * 0.19, 0.04, 0],
      [
        shell(at(can(0.13, 0.12, 0.26, 20), 0, -0.12, 0), c.dark),
        shell(at(box(0.3, 0.2, 0.42, 0.09, 4), 0, -0.29, 0.06)),
        paint(at(box(0.31, 0.06, 0.43, 0.025, 2), 0, -0.39, 0.06), c.sole, 0.7),
      ],
    );
  }
  if (mug) {
    p.add(
      'mug',
      'foreR',
      [0, -0.28, 0.1],
      [
        paint(at(can(0.17, 0.15, 0.27, 28), 0, 0.03, 0.12), c.mug, 0.3),
        paint(at(can(0.145, 0.145, 0.01, 24), 0, 0.168, 0.12), c.coffee, 0.15),
        paint(at(new T.TorusGeometry(0.085, 0.028, 8, 20), 0.18, 0.03, 0.12), c.mug, 0.3),
      ],
    );
  }
  return p.tick(0);
}

export const FETCH_POSES = {
  stand: (t) => ({
    tail: [Math.sin(t * 5) * 0.1, 0, Math.sin(t * 5) * 0.35],
    head: [0, 0, 0],
    ear: [0],
    lift: Math.sin(t * 2.2) * 0.006,
  }),
  sit: (t) => ({
    ...FETCH_POSES.stand(t),
    body: [-0.52, 0, 0],
    head: [0.5, 0, 0],
    legBL: [-1.0],
    legBR: [-1.0],
    legFL: [0.52],
    legFR: [0.52],
    lift: -0.08,
  }),
  trot: (t) => {
    const s = Math.sin(t * 9);
    return {
      ...FETCH_POSES.stand(t),
      legFL: [s * 0.65],
      legBR: [s * 0.65],
      legFR: [-s * 0.65],
      legBL: [-s * 0.65],
      head: [Math.cos(t * 18) * 0.04, 0, 0],
      lift: Math.abs(Math.cos(t * 9)) * 0.05,
    };
  },
  bow: (t) => ({
    ...FETCH_POSES.stand(t),
    body: [0.42, 0, 0],
    head: [-0.32, 0, 0.12],
    legFL: [-1.5],
    legFR: [-1.5],
    legBL: [-0.42],
    legBR: [-0.42],
    tail: [0, 0, Math.sin(t * 14) * 0.7],
    lift: -0.12,
    eyes: 'happy',
  }),
  sniff: (t) => ({
    ...FETCH_POSES.stand(t),
    head: [0.75 + Math.sin(t * 8) * 0.05, Math.sin(t * 1.3) * 0.35, 0],
    body: [0.1, 0, 0],
  }),
  sleep: (t) => ({
    ...FETCH_POSES.stand(t),
    legFL: [-1.5],
    legFR: [-1.5],
    legBL: [1.45],
    legBR: [1.45],
    head: [0.25, 0.25, 0.1],
    tail: [-0.9, 0, 0.5],
    lift: -0.36 + Math.sin(t * 1.2) * 0.008,
    eyes: 'shut',
  }),
};

export function fetch({ skin = {}, mat = painted({ coat: 0.35 }), dress = null, seed = 2 } = {}) {
  const c = { ...FETCH, ...skin };
  const p = new Puppet(FETCH_POSES, { mat, dress, seed });
  const shell = (g, tone = c.shell) => paint(g, tone, 0.45, 0.05);
  const steel = (g) => paint(g, c.joint, 0.4, 0.6);

  p.add(
    'body',
    null,
    [0, 0.62, 0],
    [
      shell(at(box(0.5, 0.42, 1.02, 0.19, 5), 0, 0, 0), c.body),
      shell(at(box(0.54, 0.24, 0.92, 0.11, 4), 0, 0.15, -0.02)),
      shell(at(can(0.17, 0.19, 0.24, 20), 0, 0.17, 0.5, 0.75, 0, 0), c.body),
      paint(
        at(new T.TorusGeometry(0.19, 0.05, 10, 26), 0, 0.2, 0.52, Math.PI / 2 + 0.75, 0, 0),
        c.collar,
        0.4,
      ),
      // the four-way pad on the hip
      ...both((s) => [
        steel(at(box(0.05, 0.2, 0.07, 0.015), s * 0.26, -0.04, -0.3)),
        steel(at(box(0.05, 0.07, 0.2, 0.015), s * 0.26, -0.04, -0.3)),
      ]).flat(),
      ...both((s) => paint(at(box(0.04, 0.07, 0.07, 0.015), s * 0.255, 0.0, 0.12), c.tip, 0.3, 0, 0.9)),
    ],
  );
  p.add(
    'head',
    'body',
    [0, 0.3, 0.6],
    [
      shell(at(box(0.58, 0.54, 0.5, 0.17, 5), 0, 0.24, 0.04)),
      shell(at(box(0.52, 0.12, 0.44, 0.06, 3), 0, 0.47, 0.03), c.light),
      paint(at(box(0.46, 0.27, 0.06, 0.03, 3), 0, 0.29, 0.28), c.screen, 0.12, 0.1),
      shell(at(box(0.36, 0.2, 0.36, 0.08, 4), 0, 0.06, 0.38), c.light),
      paint(at(box(0.3, 0.06, 0.3, 0.025, 2), 0, -0.05, 0.36), c.body, 0.5),
      paint(at(box(0.13, 0.09, 0.09, 0.035, 3), 0, 0.17, 0.55), c.nose, 0.3),
    ],
  );
  const eye = (pieces) => pieces.map((g) => paint(g, c.glow, 0.3, 0, 1.6));
  p.add(
    'open',
    'head',
    [0, 0.3, 0.315],
    eye(both((s) => at(box(0.07, 0.16, 0.02, 0.01), s * 0.11, 0, 0))),
    'glow',
  );
  p.add(
    'happy',
    'head',
    [0, 0.31, 0.315],
    eye(
      both((s) =>
        [-1, 1].map((k) => at(box(0.085, 0.036, 0.02, 0.01), s * 0.11 + k * 0.028, 0, 0, 0, 0, k * -0.75)),
      ),
    ),
    'glow',
  );
  p.add(
    'shut',
    'head',
    [0, 0.28, 0.315],
    eye(both((s) => at(box(0.11, 0.03, 0.02, 0.01), s * 0.11, 0, 0))),
    'glow',
  );
  p.add(
    'ear',
    'head',
    [0, 0.42, -0.02],
    both((s) => [
      shell(at(box(0.09, 0.4, 0.24, 0.04, 3), s * 0.335, -0.15, -0.04, 0, 0, s * 0.12), c.ear),
      paint(at(box(0.06, 0.07, 0.07, 0.02), s * 0.36, 0.03, 0.05), c.collar, 0.35),
    ]),
  );
  p.add(
    'antenna',
    'head',
    [0.1, 0.52, 0],
    [
      steel(at(can(0.022, 0.022, 0.14, 10), 0, 0.06, 0)),
      paint(at(box(0.12, 0.12, 0.12, 0.03, 3), 0, 0.18, 0), c.collar, 0.35, 0, 0.5),
    ],
  );
  p.add(
    'tail',
    'body',
    [0, 0.12, -0.48],
    [
      shell(
        pipe(
          [V(0, 0, 0), V(0, 0.12, -0.2), V(0, 0.34, -0.3), V(0, 0.52, -0.34)],
          (t) => 0.055 - t * 0.012,
          10,
          18,
        ),
        c.tail,
      ),
      paint(at(box(0.12, 0.14, 0.12, 0.035, 3), 0, 0.56, -0.35), c.tip, 0.35, 0, 0.5),
    ],
  );
  for (const [end, z] of [
    ['F', 0.36],
    ['B', -0.34],
  ])
    for (const [side, s] of [
      ['L', -1],
      ['R', 1],
    ])
      p.add(
        'leg' + end + side,
        'body',
        [s * 0.19, -0.1, z],
        [
          steel(at(ball(0.11, 16, 10), 0, 0, 0)),
          shell(at(can(0.065, 0.055, 0.4, 14), 0, -0.22, 0)),
          shell(at(box(0.17, 0.11, 0.25, 0.045, 3), 0, -0.465, 0.05), c.paw),
        ],
      );
  return p.tick(0);
}

/* What they may keep an eye on: turn a point in the scene into the two numbers `look` wants. */
export function towards(puppet, point) {
  const q = puppet.group.worldToLocal(point.clone());
  const eye = puppet.joints.body.userData.home.y + 0.9;
  return puppet.look(Math.atan2(q.x, q.z) / (TAU / 4), Math.atan2(q.y - eye, Math.hypot(q.x, q.z)));
}

/* For a picture that holds still: the puppet as it stands, as one geometry (without the eyes it is not showing). */
export function frozen(puppet, dress = (g) => g) {
  const parts = [];
  puppet.group.updateMatrixWorld(true);
  const back = puppet.group.matrixWorld.clone().invert();
  const walk = (o) => {
    if (!o.visible) return;
    if (o.isMesh)
      parts.push(dress(o.geometry.clone(), o.name).applyMatrix4(back.clone().multiply(o.matrixWorld)));
    o.children.forEach(walk);
  };
  walk(puppet.group);
  return join(parts);
}

/* The two of them as one thing to place: const two = duo({ mat }); group.add(two.group); two.tick(dt).
   `dog` is where Fetch stands beside Botch: x, y, z, which way he faces, and how big. */
export function duo({ mat, dress, dog = [1.35, 0, 0.15, -0.3, 0.9], mug = false, skins = {} } = {}) {
  const bot = robot({ mat, dress, mug, skin: skins.robot }).pose('wave');
  const pup = fetch({ mat, dress, skin: skins.fetch }).pose('sit');
  const group = new T.Group();
  const [x, y, z, turn, size] = dog;
  pup.group.position.set(x, y, z);
  pup.group.rotation.y = turn;
  pup.group.scale.setScalar(size);
  group.add(bot.group, pup.group);
  return {
    group,
    bot,
    dog: pup,
    // glad: 0 waving and waiting, 1 beside themselves
    tick(dt, glad = 0) {
      bot.pose(glad > 0.02 ? 'cheer' : 'wave').tick(dt);
      pup.pose(glad > 0.02 ? 'bow' : 'sit').tick(dt);
    },
  };
}
