/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, out of what an Indian roof and the street below it have to offer: an orange water tank with loudspeakers
// for ears, and a dog that used to be a scooter. Botch works the crane. Fetch keeps the place of the missing letters.
import { V, at, ball, box, can, clamp, join, paint, pipe, T, TAU, turn } from './make.js';
import { ring } from '../kit/geo.js';
import { FETCH_POSES, Puppet, ROBOT_POSES, towards } from '../kit/mascot.js';

const TANK = '#f2641b';
const DARK = '#c94c10';
const STEEL = '#c9cfd2';
const PALE = '#f6eeda';
const IVORY = '#f3ead2';
const TEAL = '#0f6a66';
const SCREEN = '#0b1014';
const EYES = '#dffaf0';
const BIG = 2.5; // how many metres one of the puppets' own units is
const DOG = 2.3;

const shell = (g, c, rough = 0.38) => paint(g, c, rough);
const metal = (g, c = STEEL) => paint(g, c, 0.3, 0.6);
const lit = (g, c = EYES, k = 2.2) => paint(g, c, 0.4, 0, k);
const both = (f) => [-1, 1].flatMap(f);
const eyes = (gap, w, h) => ({
  open: both((s) => lit(at(box(w, h, 0.03, 0.012), s * gap, 0, 0))),
  happy: both((s) =>
    [-1, 1].map((k) =>
      lit(at(box(w * 1.3, w * 0.42, 0.03, 0.01), s * gap + k * w * 0.4, 0, 0, 0, 0, k * -0.75)),
    ),
  ),
  shut: both((s) => lit(at(box(w * 1.7, w * 0.36, 0.03, 0.01), s * gap, 0, 0))),
});

/* ---- what they do with their arms and legs ---- */
const DRIVE = (t, l = [0, 0]) => ({
  ...ROBOT_POSES.stand(t),
  armL: [-0.75 + l[0] * 0.12, 0, 0.2],
  armR: [-0.75 + l[1] * 0.12, 0, -0.2],
  foreL: [-0.85, 0, 0.35],
  foreR: [-0.85, 0, -0.35],
  body: [0, 0, l[0] * 0.05],
});
const BRACE = (t) => ({
  ...ROBOT_POSES.stand(t),
  armL: [-0.5, 0, -2.5],
  armR: [-0.5, 0, 2.5],
  foreL: [0, 0, 1.2],
  foreR: [0, 0, -1.2],
  body: [0.2, 0, 0],
  head: [0.2, 0, Math.sin(t * 34) * 0.02],
  lift: -0.09,
  eyes: 'shut',
});
const HIDE = (t) => ({ ...FETCH_POSES.sleep(t), head: [0.35, 0, 0], eyes: 'shut' });
const SCOLD = (t) => ({
  ...FETCH_POSES.stand(t),
  body: [-0.16, 0, 0],
  head: [-0.3 + Math.sin(t * 22) * 0.12, 0, 0],
  tail: [0, 0, Math.sin(t * 16) * 0.7],
});

function makeBotch(town) {
  const p = new Puppet(
    { ...ROBOT_POSES, drive: (t) => DRIVE(t, town.levers), brace: BRACE },
    { mat: town.glossy, seed: 3 },
  );
  // a water tank is a drum with ribs. He is two of them
  const drum = (r, h, ribs) =>
    turn(
      [
        [0, 0],
        [r * 0.86, 0],
        [r, h * 0.08],
        ...Array.from({ length: ribs * 4 }, (_, i) => [
          r * (1 + (i % 4 === 1 || i % 4 === 2 ? 0.045 : 0)),
          h * (0.12 + (0.74 * i) / (ribs * 4 - 1)),
        ]),
        [r * 0.97, h * 0.92],
        [r * 0.72, h],
        [0, h],
      ],
      40,
    );
  p.add(
    'body',
    null,
    [0, 0.42, 0],
    [
      shell(at(drum(0.36, 0.62, 3), 0, -0.02, 0), TANK),
      // his tummy is a cooking pan, bottom out
      shell(at(ball(0.26, 26, 16), 0, 0.29, 0.26, 0, 0, 0, [1, 1.02, 0.55]), PALE, 0.3),
      metal(at(ring(0.262, 0.026, 34, 8), 0, 0.29, 0.262)),
      metal(at(can(0.17, 0.19, 0.14, 20), 0, 0.66, 0), '#7f878a'),
      ...both((s) => metal(at(ball(0.115, 16, 10), s * 0.38, 0.47, 0))),
    ],
  );
  // the box with the levers hangs round his neck
  const desk = new T.Group();
  desk.position.set(0, 0.2, 0.52);
  desk.rotation.x = 0.5;
  desk.add(
    new T.Mesh(
      join([
        shell(at(box(0.52, 0.16, 0.26, 0.04, 2), 0, 0, 0), '#f0b31a'),
        shell(at(box(0.44, 0.02, 0.19, 0.01, 1), 0, 0.085, 0), '#1a1d22'),
        lit(at(ball(0.026, 10, 8), 0, 0.1, 0.05), '#ff5a3c', 1.6),
        ...both((s) => [
          shell(
            pipe([V(s * 0.24, 0, -0.08), V(s * 0.3, 0.2, -0.3), V(s * 0.17, 0.42, -0.42)], 0.016, 5, 8),
            '#1a1d22',
          ),
        ]),
      ]),
      town.glossy,
    ),
  );
  const levers = [-1, 1].map((s) => {
    const o = new T.Mesh(
      join([
        metal(at(can(0.014, 0.014, 0.14, 8), 0, 0.07, 0)),
        shell(at(ball(0.036, 12, 8), 0, 0.15, 0), s < 0 ? '#d3382a' : '#2d6fc0'),
      ]),
      town.glossy,
    );
    o.position.set(s * 0.13, 0.08, 0);
    desk.add(o);
    return o;
  });
  p.joints.body.add(desk);

  p.add(
    'head',
    'body',
    [0, 0.72, 0],
    [
      shell(at(drum(0.6, 0.9, 4), 0, 0, 0, 0, 0, 0, [1.06, 1, 0.94]), TANK),
      // the lid, with its knob
      shell(at(can(0.3, 0.33, 0.09, 30), 0, 0.93, 0), DARK),
      shell(at(can(0.1, 0.12, 0.06, 18), 0, 1.0, 0), DARK),
      // somebody's old television, let into the side
      shell(at(box(0.98, 0.72, 0.3, 0.15, 5), 0, 0.46, 0.47), '#ecdfc0', 0.45),
      paint(at(box(0.84, 0.58, 0.1, 0.14, 5), 0, 0.46, 0.6), SCREEN, 0.08),
      // two loudspeakers from the roof of the hall, for ears
      ...both((s) => [
        metal(at(can(0.07, 0.07, 0.16, 14), s * 0.66, 0.46, -0.02, 0, 0, Math.PI / 2), '#7f878a'),
        ...[
          [0.1, 0.12, 0.72],
          [0.14, 0.2, 0.8],
          [0.2, 0.3, 0.88],
        ].map(([a, b, x]) =>
          shell(at(can(b, a, 0.08, 30), s * x, 0.46, -0.02, 0, 0, s * -Math.PI * 0.5), '#e6e2d6', 0.4),
        ),
        shell(at(ring(0.3, 0.028, 34, 8), s * 0.92, 0.46, -0.02, 0, Math.PI / 2), TEAL),
        shell(at(can(0.24, 0.24, 0.02, 28), s * 0.925, 0.46, -0.02, 0, 0, Math.PI / 2), '#4a5052'),
        shell(at(ball(0.07, 14, 10), s * 0.94, 0.46, -0.02), TANK),
      ]),
    ],
  );
  for (const [name, pieces] of Object.entries(eyes(0.18, 0.115, 0.27)))
    p.add(name, 'head', [0, 0.47, 0.655], pieces, 'glow');
  // a television aerial, bent by a kite
  p.add(
    'antenna',
    'head',
    [-0.24, 0.94, -0.06],
    [
      metal(pipe([V(0, 0, 0), V(0, 0.22, 0), V(-0.09, 0.34, 0), V(-0.08, 0.56, 0)], 0.026, 8, 18)),
      ...[
        [0.18, 0.3, -0.01],
        [0.44, 0.22, -0.09],
      ].map(([y, w, x]) => metal(at(can(0.014, 0.014, w, 6), x, y, 0, Math.PI / 2, 0.5, 0))),
      shell(at(box(0.18, 0.18, 0.18, 0.04, 2), -0.08, 0.63, 0, 0, 0.3, 0.12), TANK),
      lit(at(box(0.1, 0.1, 0.02, 0.01), -0.055, 0.63, 0.094, 0, 0.3, 0.12), '#ffd9a0', 1.3),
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
        metal(at(can(0.062, 0.062, 0.28, 14), 0, -0.14, 0)),
        metal(at(ball(0.086, 14, 10), 0, -0.27, 0), '#7f878a'),
      ],
    );
    p.add(
      'fore' + side,
      'arm' + side,
      [0, -0.27, 0],
      [
        metal(at(can(0.056, 0.056, 0.2, 14), 0, -0.1, 0)),
        shell(at(can(0.085, 0.1, 0.07, 18), 0, -0.19, 0), DARK),
        shell(at(ball(0.115, 18, 12), 0, -0.28, 0.01), TANK),
        shell(at(ball(0.05, 10, 8), -s * 0.09, -0.27, 0.06), TANK),
      ],
    );
    p.add(
      'leg' + side,
      'body',
      [s * 0.19, 0.04, 0],
      [
        metal(at(can(0.1, 0.1, 0.24, 18), 0, -0.13, 0), '#7f878a'),
        shell(at(box(0.31, 0.19, 0.43, 0.09, 4), 0, -0.28, 0.06), TANK),
        shell(at(box(0.32, 0.06, 0.44, 0.025, 2), 0, -0.39, 0.06), '#23262a', 0.8),
      ],
    );
  }
  // tea in a glass
  p.add(
    'mug',
    'foreR',
    [0, -0.29, 0.13],
    [
      paint(at(can(0.105, 0.08, 0.2, 20), 0, 0.02, 0), '#b8622c', 0.08),
      paint(at(can(0.112, 0.108, 0.05, 20), 0, 0.135, 0), '#f3e6d2', 0.1),
    ],
  );
  return Object.assign(p, { levers });
}

function makeFetch(town) {
  const p = new Puppet({ ...FETCH_POSES, hide: HIDE, scold: SCOLD }, { mat: town.glossy, seed: 5 });
  p.add(
    'body',
    null,
    [0, 0.62, 0],
    [
      // the two cowls of the scooter, with the seat between them
      ...both((s) => shell(at(ball(0.3, 26, 18), s * 0.14, -0.01, -0.22, 0, 0, 0, [0.72, 0.8, 1.2]), IVORY)),
      shell(at(new T.CapsuleGeometry(0.2, 0.5, 8, 22), 0, 0, 0.05, Math.PI / 2), IVORY),
      shell(at(box(0.34, 0.12, 0.66, 0.055, 4), 0, 0.23, -0.2), TEAL, 0.5),
      shell(at(box(0.42, 0.05, 0.5, 0.02, 2), 0, -0.19, 0.12), TEAL),
      // the leg shield is his chest
      shell(at(box(0.5, 0.42, 0.1, 0.05, 4), 0, 0.02, 0.44, -0.2), IVORY),
      metal(at(ring(0.2, 0.02, 30, 6), 0, -0.02, 0.485, -0.2, 0, 0, [1.12, 0.9, 1])),
      shell(at(can(0.12, 0.15, 0.26, 20), 0, 0.2, 0.5, 0.6), IVORY),
      // a string of marigolds round his neck
      ...Array.from({ length: 15 }, (_, i) => {
        const a = (i / 15) * TAU;
        return shell(
          at(ball(0.068, 9, 7), Math.cos(a) * 0.2, 0.2 + Math.sin(a) * 0.1, 0.52 + Math.sin(a) * -0.16),
          i % 3 ? '#ff8a14' : '#ffc02e',
          0.85,
        );
      }),
      ...both((s) => [
        metal(at(box(0.04, 0.2, 0.066, 0.012), s * 0.352, 0.0, -0.22)),
        metal(at(box(0.04, 0.066, 0.2, 0.012), s * 0.352, 0.0, -0.22)),
      ]),
      lit(at(ball(0.05, 12, 8), 0, 0.12, -0.57), '#ff4a30', 1.4),
    ],
  );
  p.add(
    'head',
    'body',
    [0, 0.3, 0.6],
    [
      // the headlamp and its housing
      shell(at(ball(0.33, 30, 20), 0, 0.25, 0.0, 0, 0, 0, [1.04, 0.94, 0.95]), IVORY),
      metal(at(ring(0.21, 0.034, 34, 10), 0, 0.29, 0.262, 0, 0, 0, [1.22, 0.86, 1])),
      paint(at(ball(0.21, 28, 16), 0, 0.29, 0.24, 0, 0, 0, [1.18, 0.82, 0.36]), SCREEN, 0.06),
      shell(at(box(0.32, 0.18, 0.34, 0.085, 5), 0, 0.06, 0.37), IVORY),
      shell(at(ball(0.068, 14, 10), 0, 0.15, 0.545, 0, 0, 0, [1.1, 0.8, 0.8]), '#15181c'),
      shell(at(box(0.27, 0.05, 0.28, 0.022, 2), 0, -0.05, 0.35), TEAL),
      shell(at(box(0.09, 0.05, 0.4, 0.02, 2), 0, 0.555, -0.02), TEAL),
    ],
  );
  for (const [name, pieces] of Object.entries(eyes(0.1, 0.07, 0.15)))
    p.add(name, 'head', [0, 0.3, 0.322], pieces, 'glow');
  // ears cut from the vinyl of the seat
  p.add(
    'ear',
    'head',
    [0, 0.46, -0.03],
    both((s) => [
      shell(at(box(0.07, 0.36, 0.24, 0.034, 4), s * 0.345, -0.15, 0, 0, 0, s * 0.2), TEAL, 0.5),
      shell(at(box(0.12, 0.08, 0.22, 0.035, 3), s * 0.29, 0.035, 0, 0, 0, s * -0.5), TEAL, 0.5),
    ]),
  );
  p.add(
    'antenna',
    'head',
    [0.13, 0.55, -0.06],
    [metal(at(can(0.016, 0.018, 0.16, 8), 0, 0.08, 0)), shell(at(ball(0.062, 14, 10), 0, 0.18, 0), TANK)],
  );
  p.add(
    'tail',
    'body',
    [0, 0.14, -0.52],
    [
      metal(pipe([V(0, 0, 0), V(0, 0.16, -0.13), V(0.02, 0.24, -0.05), V(0, 0.52, -0.14)], 0.02, 7, 22)),
      shell(at(ball(0.06, 14, 10), 0, 0.54, -0.145), PALE),
    ],
  );
  for (const [name, x, z] of [
    ['legFL', -0.17, 0.36],
    ['legFR', 0.17, 0.36],
    ['legBL', -0.17, -0.34],
    ['legBR', 0.17, -0.34],
  ])
    p.add(
      name,
      'body',
      [x, -0.12, z],
      [
        metal(at(can(0.05, 0.05, 0.3, 12), 0, -0.16, 0), '#7f878a'),
        shell(at(can(0.082, 0.09, 0.16, 16), 0, -0.2, 0), TEAL),
        shell(at(box(0.19, 0.16, 0.28, 0.07, 4), 0, -0.4, 0.04), IVORY),
        shell(at(box(0.195, 0.05, 0.29, 0.02, 2), 0, -0.475, 0.04), '#23262a', 0.8),
      ],
    );
  return p;
}

export function crew(town) {
  const { stage, still } = town;
  town.levers = [0, 0];
  const botch = makeBotch(town);
  const fetch = makeFetch(town);
  botch.group.scale.setScalar(BIG);
  fetch.group.scale.setScalar(DOG);
  botch.group.position.copy(stage.botch);
  town.scene.add(botch.group, fetch.group);
  const stop = town.stops.indexOf('studio');
  const home = stage.wait ?? stage.room; // where Fetch likes to be
  const pos = fetch.group.position.copy(home);
  let to = home.clone();
  let hop = null; // { from, to, t }: up to the shelf or down from it
  let face = 0;
  let mood = 0; // seconds of joy left
  let scold = 0;
  let wave = 0;
  let pull = 0;
  let fear = false;
  let sip = 6;
  const P = V();
  const Q = V();

  const go = (p) => {
    if (still) return void pos.copy(p);
    if (Math.abs(p.y - pos.y) > 0.3) hop = { from: pos.clone(), to: p.clone(), t: 0 };
    to = p.clone();
  };
  const runs = (dt) => {
    if (hop) {
      hop.t += dt * 1.5;
      const k = clamp(hop.t);
      pos.lerpVectors(hop.from, hop.to, k).y += Math.sin(k * Math.PI) * 2.2;
      face = Math.atan2(hop.to.x - hop.from.x, hop.to.z - hop.from.z);
      if (k >= 1) hop = null;
      return 'trot';
    }
    const d = to.x - pos.x;
    if (Math.abs(d) > 0.06) {
      pos.x += clamp(d, -dt * 8, dt * 8);
      face = d > 0 ? 1.35 : -1.35;
      return 'trot';
    }
    face = 0;
    return fear
      ? 'hide'
      : scold > 0
        ? 'scold'
        : mood > 0 || town.party > 0.2
          ? 'bow'
          : stage.wait && to.distanceTo(stage.wait) < 0.1
            ? 'sit'
            : 'stand';
  };
  const his = (dt) => {
    if (fear) return 'brace';
    if (mood > 0 || town.party > 0.2) return 'cheer';
    if (wave > 0) return 'wave';
    const busy = town.levers[0] || town.levers[1] || pull > 0;
    sip = busy ? 3 : sip - dt;
    if (sip < -5) sip = 7;
    return sip < 0 ? 'mug' : 'drive';
  };
  let turned = 0;
  const tick = (dt) => {
    const near = Math.abs(town.u - stop) < 1.05;
    botch.group.visible = fetch.group.visible = near;
    if (!near) return;
    [mood, scold, wave, pull] = [mood, scold, wave, pull].map((v) => Math.max(0, v - dt));
    botch.pose(his(dt), { snap: still });
    fetch.pose(runs(dt), { snap: still });
    turned +=
      Math.atan2(Math.sin(face - 0.12 - turned), Math.cos(face - 0.12 - turned)) *
      (still ? 1 : 1 - Math.exp(-dt * 9));
    fetch.group.rotation.y = turned;
    botch.group.rotation.y = -0.16;
    // they look where the work is, or else at whoever is looking at them
    const m = town.mouse;
    if (m && !still) {
      const g = town.ground(town.ray(...m), stage.shelf.y + 2);
      if (g) P.copy(g).z += 7;
    } else P.copy(town.cam.position);
    const work = town.levers[0] || town.levers[1] ? town.word?.hook.position : null;
    towards(botch, work ? Q.copy(work) : P);
    towards(fetch, work ? Q.copy(work) : P);
    if (pull > 0) town.levers = [Math.sin(pull * 9), -1];
    botch.levers.forEach(
      (o, i) => (o.rotation.x += (town.levers[i] * 0.6 - o.rotation.x) * Math.min(1, dt * 10)),
    );
    botch.tick(dt);
    fetch.tick(dt);
  };
  botch.pose('drive', { snap: true });
  fetch.pose(stage.wait ? 'sit' : 'stand', { snap: true });

  const voice = (name) => town.heard(name);
  town.crew = {
    botch,
    fetch,
    hello() {
      wave = 2.6;
      voice('hello');
    },
    bark() {
      scold = 0.8;
      voice('bark');
    },
    cheer() {
      mood = 4;
      voice('hello');
      town.after(0.5, () => voice('bark'));
    },
    // the missing letters are on their way, and he is sitting on their places
    makeRoom: () => go(stage.room),
    goBack: () => go(home),
    // the fuse is lit: hands over the ears, and a dog behind them
    brace() {
      fear = true;
      go(stage.hide);
    },
    brave() {
      fear = false;
      mood = 3.4;
      go(stage.room);
      voice('bark');
    },
    // another app: one lever, all the way
    turn() {
      pull = 0.7;
      scold = 0.9;
    },
    poke(near) {
      const head = (p, y, z) => p.joints.head.localToWorld(P.set(0, y, z));
      if (
        near(head(botch, 0.45, 0.1), 0.85 * BIG) ||
        near(P.copy(stage.botch).setY(stage.botch.y + 1.6), 1.5)
      ) {
        this.hello();
        return true;
      }
      if (near(head(fetch, 0.1, 0), 0.6 * DOG)) {
        this.bark();
        mood = Math.max(mood, 0.9);
        return true;
      }
      return false;
    },
  };
  town.every(tick);
}
