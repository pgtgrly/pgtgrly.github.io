/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, the studio's own two, as this kingdom builds things: a gatehouse that got up and walked, with somebody still on
// watch on top of him, and a little keep on four legs. Botch stacks the letter blocks that come out of the works, one too many, every time.
// Then he has his coffee, and Fetch brings the blocks back.
import { clamp, mix, smooth, rng, TAU } from '../kit/shape.js';
import { Puppet, ROBOT_POSES, FETCH_POSES } from '../kit/mascot.js';
import { hex } from './engine.js';
import { C } from './colours.js';

const HIGH = 6; // the block that is one too many
const BLOCK = 0.92; // how big they are
const TALL = 2.5; // times the size of the kit's robot, which is two units high
const DOG = 2.1;
const [REACH, LIFT, SET, REST] = [0.5, 1.4, 1.7, 2.6]; // one block: down for it by the first, up with it until the second, set down, look at it
const SWAY = 1.5; // seconds a tower that is too high stands there thinking about it
const SIDE = -0.15; // the way he sits, so that you see the length of him
const TROT = 5.2; // how fast Fetch goes, in tiles a second

const O = Object.fromEntries(
  Object.entries({
    shell: '#ff7a2e',
    light: '#ffa35c',
    dark: '#d9531a',
    ivory: '#fff4dc',
    pale: '#e9dcc3',
    screen: '#1b2140',
    glow: '#fff0c4',
    navy: '#27315f',
    teal: '#1f7d7a',
    deep: '#155a5c',
    wood: '#8b5a3c',
    hoop: '#4a4358',
    coffee: '#4a2b1e',
  }).map(([k, v]) => [k, hex(v)]),
);
const STONE = 14;
const both = (f) => [-1, 1].flatMap(f);

/* ---- their pieces: shape, place, size, colour, what it is made of, turned how, then `sway` and a person's looks ---- */
const BOTCH = {
  body: [
    ['box', 0, -0.02, 0, 0.74, 0.66, 0.58, O.shell, STONE],
    ['box', 0, 0.6, 0, 0.82, 0.07, 0.66, O.light, 2],
    ['puff', 0, 0.3, 0.24, 0.52, 0.56, 0.2, O.ivory, 24],
    ['box', 0, 0.14, 0.32, 0.15, 0.22, 0.05, O.wood, 6],
    ['puff', 0, 0.36, 0.325, 0.15, 0.15, 0.05, O.wood, 6],
    ['can', 0, 0.64, 0, 0.34, 0.12, 0.34, O.navy, 2],
  ],
  head: [
    ['box', 0, 0, 0, 1.22, 0.9, 0.98, O.shell, STONE],
    ['box', 0, -0.03, 0, 1.28, 0.07, 1.04, O.dark, 2],
    ['box', 0, 0.86, 0, 1.36, 0.1, 1.12, O.light, 2],
    ['box', 0, 0.1, 0.47, 1.02, 0.72, 0.06, O.ivory, 2],
    ['box', 0, 0.16, 0.49, 0.88, 0.6, 0.07, O.screen, 24],
    // battlements
    ...[-0.56, -0.19, 0.19, 0.56].flatMap((x) => [
      ['box', x, 0.96, 0.47, 0.22, 0.2, 0.16, O.light, 2],
      ['box', x, 0.96, -0.47, 0.22, 0.2, 0.16, O.light, 2],
    ]),
    ...both((s) => [
      ['box', s * 0.6, 0.96, 0, 0.16, 0.2, 0.24, O.light, 2],
      // a round shield for each ear
      ['can', s * 0.74, 0.44, 0, 0.46, 0.12, 0.46, O.navy, 24, 0, 0, Math.PI / 2],
      ['can', s * 0.68 + (s > 0 ? 0.12 : 0), 0.44, 0, 0.3, 0.06, 0.3, O.ivory, 24, 0, 0, Math.PI / 2],
      ['bead', s * 0.77, 0.44, 0, 0.13, 0.13, 0.13, C.gold, 24],
    ]),
    // whoever has the watch
    ['who', 0.2, 0.95, 0.02, 0.5, 0.5, 0.5, C.blue, 20, 0.25, 0, 0, 50, 0.4],
    ['cone', 0.2, 1.36, 0.02, 0.17, 0.16, 0.17, C.gold, 2],
    ['can', 0.33, 0.95, 0.1, 0.022, 0.62, 0.022, O.wood, 2],
  ],
  // two tall windows with a light on behind them
  open: both((s) => [
    ['box', s * 0.2, -0.17, 0, 0.14, 0.28, 0.03, O.glow, 22],
    ['gable', s * 0.2, 0.11, 0, 0.14, 0.09, 0.03, O.glow, 22],
  ]),
  happy: both((s) =>
    [-1, 1].map((k) => ['box', s * 0.2 + k * 0.05, -0.05, 0, 0.17, 0.06, 0.03, O.glow, 22, 0, 0, k * -0.75]),
  ),
  shut: both((s) => [['box', s * 0.2, 0, 0, 0.2, 0.05, 0.03, O.glow, 22]]),
  // the bent pole, and the square flag at the end of it
  antenna: [
    ['can', 0, 0, 0, 0.05, 0.3, 0.05, O.hoop, 2],
    ['can', 0, 0.29, 0, 0.05, 0.26, 0.05, O.hoop, 2, 0, 0, 0.5],
    ['box', -0.13, 0.47, 0, 0.17, 0.17, 0.17, O.shell, 24],
    ['bead', -0.13, 0.68, 0, 0.07, 0.07, 0.07, O.glow, 8],
  ],
  ...Object.fromEntries(
    ['L', 'R'].flatMap((side, i) => {
      const s = i ? 1 : -1;
      return [
        [
          'arm' + side,
          [
            ['bead', 0, 0, 0, 0.26, 0.26, 0.26, O.dark, 24],
            ['box', 0, -0.27, 0, 0.13, 0.28, 0.13, O.wood, 2],
          ],
        ],
        [
          'fore' + side,
          [
            ['bead', 0, 0, 0, 0.17, 0.17, 0.17, O.hoop, 24],
            ['box', 0, -0.22, 0, 0.12, 0.22, 0.12, O.wood, 2],
            ['box', 0, -0.4, 0, 0.25, 0.2, 0.25, O.ivory, STONE],
          ],
        ],
        [
          'leg' + side,
          [
            ['can', 0, -0.28, 0, 0.27, 0.32, 0.27, O.dark, 24],
            ['box', s * 0.02, -0.42, 0.06, 0.34, 0.2, 0.48, O.shell, STONE],
            ['box', s * 0.02, -0.46, 0.06, 0.38, 0.06, 0.52, O.navy, 2],
          ],
        ],
      ];
    }),
  ),
  // a barrel of coffee
  mug: [
    ['can', 0, -0.1, 0.14, 0.38, 0.34, 0.38, O.wood, 6],
    ['can', 0, -0.05, 0.14, 0.4, 0.045, 0.4, O.hoop, 2],
    ['can', 0, 0.14, 0.14, 0.4, 0.045, 0.4, O.hoop, 2],
    ['can', 0, 0.235, 0.14, 0.32, 0.02, 0.32, O.coffee, 24],
  ],
};
const FETCH = {
  body: [
    ['box', 0, -0.22, 0, 0.52, 0.42, 1.04, O.ivory, STONE],
    ['gable', 0, 0.2, -0.04, 0.66, 0.26, 1.04, O.teal, STONE],
    ['can', 0, 0.1, 0.47, 0.34, 0.24, 0.34, O.ivory, 24, 0, 0.7],
    ['can', 0, 0.15, 0.52, 0.46, 0.1, 0.46, O.shell, 24, 0, 0.7],
    ['bead', 0, 0.02, 0.72, 0.12, 0.13, 0.12, C.gold, 24],
    // the slit an archer would shoot through is the plus on his hip
    ...both((s) => [
      ['box', s * 0.262, -0.17, -0.26, 0.04, 0.3, 0.075, O.navy, 24],
      ['box', s * 0.262, -0.06, -0.26, 0.04, 0.075, 0.26, O.navy, 24],
      ['box', s * 0.262, -0.1, 0.12, 0.04, 0.13, 0.1, O.glow, 5],
    ]),
    // and somebody who only wanted to sit on the roof for a moment
    ['who', 0, 0.32, -0.1, 0.5, 0.5, 0.5, C.red, 20, 0, 0, 0, 30, 0.2],
    ['cone', 0, 0.73, -0.1, 0.17, 0.16, 0.17, C.gold, 2],
  ],
  head: [
    ['box', 0, -0.03, 0.04, 0.6, 0.5, 0.52, O.ivory, STONE],
    ['box', 0, 0.46, 0.04, 0.66, 0.08, 0.58, O.teal, 2],
    ['box', 0, 0.15, 0.28, 0.48, 0.29, 0.05, O.screen, 24],
    ['box', 0, -0.05, 0.4, 0.36, 0.18, 0.34, O.pale, 2],
    ['box', 0, 0.09, 0.56, 0.14, 0.1, 0.08, O.navy, 24],
  ],
  open: both((s) => [['box', s * 0.11, -0.08, 0, 0.08, 0.17, 0.03, O.glow, 22]]),
  happy: both((s) =>
    [-1, 1].map((k) => ['box', s * 0.11 + k * 0.03, -0.02, 0, 0.1, 0.04, 0.03, O.glow, 22, 0, 0, k * -0.75]),
  ),
  shut: both((s) => [['box', s * 0.11, 0, 0, 0.12, 0.035, 0.03, O.glow, 22]]),
  ear: both((s) => [['box', s * 0.35, -0.36, -0.04, 0.09, 0.42, 0.26, O.teal, 2, 0, 0, s * 0.12]]),
  antenna: [
    ['can', 0, 0, 0, 0.04, 0.16, 0.04, O.hoop, 2],
    ['box', 0, 0.15, 0, 0.12, 0.12, 0.12, O.shell, 24],
  ],
  tail: [
    ['can', 0, 0, 0, 0.09, 0.26, 0.09, O.deep, 24, 0, -1],
    ['can', 0, 0.13, -0.2, 0.08, 0.36, 0.08, O.deep, 24, 0, -0.25],
    ['box', 0, 0.46, -0.29, 0.14, 0.16, 0.14, O.glow, 8],
  ],
  ...Object.fromEntries(
    ['FL', 'FR', 'BL', 'BR'].map((leg) => [
      'leg' + leg,
      [
        ['bead', 0, 0, 0, 0.2, 0.2, 0.2, O.deep, 24],
        ['can', 0, -0.44, 0, 0.13, 0.42, 0.13, O.ivory, 24],
        ['box', 0, -0.52, 0.04, 0.2, 0.11, 0.28, O.teal, 2],
      ],
    ]),
  ),
};
// where the kit's joints are, so that its poses fit: name, the one it hangs from, place
const BOTCH_JOINTS = [
  ['body', null, [0, 0.46, 0]],
  ['head', 'body', [0, 0.74, 0]],
  ['open', 'head', [0, 0.47, 0.545]],
  ['happy', 'head', [0, 0.5, 0.545]],
  ['shut', 'head', [0, 0.44, 0.545]],
  ['antenna', 'head', [-0.38, 0.94, -0.1]],
  ['armL', 'body', [-0.46, 0.5, 0]],
  ['foreL', 'armL', [0, -0.3, 0]],
  ['armR', 'body', [0.46, 0.5, 0]],
  ['foreR', 'armR', [0, -0.3, 0]],
  ['legL', 'body', [-0.2, 0, 0]],
  ['legR', 'body', [0.2, 0, 0]],
  ['mug', 'foreR', [0, -0.3, 0.1]],
];
const FETCH_JOINTS = [
  ['body', null, [0, 0.62, 0]],
  ['head', 'body', [0, 0.3, 0.6]],
  ['open', 'head', [0, 0.3, 0.315]],
  ['happy', 'head', [0, 0.31, 0.315]],
  ['shut', 'head', [0, 0.28, 0.315]],
  ['ear', 'head', [0, 0.42, -0.02]],
  ['antenna', 'head', [0.12, 0.53, 0]],
  ['tail', 'body', [0, 0.12, -0.5]],
  ['legFL', 'body', [-0.19, -0.1, 0.36]],
  ['legFR', 'body', [0.19, -0.1, 0.36]],
  ['legBL', 'body', [-0.19, -0.1, -0.34]],
  ['legBR', 'body', [0.19, -0.1, -0.34]],
];
function puppet(joints, poses, seed) {
  const p = new Puppet(poses, { seed });
  for (const [name, parent, at] of joints) p.add(name, parent, at, null);
  return p.tick(0);
}
function put(pen, p, pieces) {
  p.group.updateMatrixWorld(true);
  for (const [name, list] of Object.entries(pieces)) {
    if (!p.joints[name].visible) continue;
    pen.on(p.joints[name].matrixWorld);
    for (const q of list) pen.put(...q);
  }
  pen.home();
}
const turned = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
const bend = (k) => k * k * (3 - 2 * k);

export class Duo {
  // spot: { botch, pile, stack, fetch }, each [x, z] on flat ground one tile up
  constructor(spot, life) {
    this.spot = spot;
    this.life = life;
    this.r = rng(17);
    this.aim = 0; // how high his hands are, from the ground
    const reach = (t) => {
      const a = -(Math.PI / 2 + Math.atan2(this.aim - 2.3, 1.5)),
        low = smooth(1.6, 0.4, this.aim);
      return {
        ...ROBOT_POSES.stand(t),
        body: [0.34 * low, 0, 0],
        head: [-0.2 * low - 0.16 * smooth(2.5, 5, this.aim), 0, 0],
        armL: [a, 0, 0.16],
        armR: [a, 0, -0.16],
        foreL: [-0.1],
        foreR: [-0.1],
      };
    };
    const oh = (t) => ({
      ...ROBOT_POSES.stand(t),
      armL: [0, 0, -2.2],
      armR: [0, 0, 2.2],
      foreL: [0, 0, 0.9],
      foreR: [0, 0, -0.9],
      head: [-0.12, 0, Math.sin(t * 16) * 0.05],
    });
    const hello = (t) => ({
      ...ROBOT_POSES.wave(t),
      armL: [-0.1, 0, -2.35 - Math.sin(t * 7) * 0.12],
      foreL: [0, 0, -0.35 - Math.sin(t * 7) * 0.38],
      armR: [-0.55, 0, 0.2],
      foreR: [-1.05, 0, 0],
      cup: true,
    });
    this.bot = puppet(BOTCH_JOINTS, { ...ROBOT_POSES, reach, oh, hello }, 1);
    this.dog = puppet(FETCH_JOINTS, FETCH_POSES, 2);
    const g = this.bot.group;
    g.position.set(spot.botch[0], 1, spot.botch[1]);
    g.scale.setScalar(TALL);
    g.rotation.y = Math.PI / 4;
    this.dog.group.position.set(spot.fetch[0], 1, spot.fetch[1]);
    this.dog.group.scale.setScalar(DOG);
    this.dog.group.rotation.y = SIDE;
    this.blocks = Array.from({ length: HIGH }, (_, i) => ({
      i,
      at: 'pile',
      x: 0,
      y: 1,
      z: 0,
      a: 0,
      v: [0, 0, 0],
      w: 0,
    }));
    this.phase = 'build';
    this.t = REACH; // the first picture has him with a block in his hands
    this.n = 3; // on the stack already
    this.blocks.slice(0, this.n).forEach((b) => (b.at = 'stack'));
    this.glad = this.jump = this.look = 0;
    this.lap = 9;
  }
  angle([x, z]) {
    return Math.atan2(x - this.spot.botch[0], z - this.spot.botch[1]);
  }

  /* ---- what can happen to them ---- */
  // a tap on one of them, by its place on the screen: true if it was one
  tapped(x, y, unit, eye) {
    const [B, F] = [this.bot.group.position, this.dog.group.position];
    const far = (p, h) => {
      const [X, Y] = eye.on(p.x, p.y + h, p.z);
      return Math.hypot(x - X, y - Y) / unit;
    };
    if (far(F, 1.3) < 1.7) {
      this.bark();
      return true;
    }
    if (far(B, 3.2) < 2.3 || far(B, 1.2) < 1.4) {
      this.glad = 2.4;
      this.life.say('hello', B.x, B.z);
      this.life.cheer(B.x, B.z, 7);
      return true;
    }
    return false;
  }
  bark() {
    const F = this.dog.group.position;
    this.jump = 1;
    this.life.say('bark', F.x, F.z);
    this.life.cheer(F.x, F.z, 8);
    this.life.dust(F.x, 1.2, F.z, 7);
    if (this.phase !== 'fetch') this.lap = 0; // once round the tower
  }
  notice() {
    this.look = 2.2;
  }
  // the bomb has gone off next to a tower of blocks
  shaken() {
    if (this.n) this.topple();
    this.shock = 1.6;
  }
  topple() {
    const [x, z] = this.spot.stack,
      r = this.r;
    for (const b of this.blocks)
      if (b.at === 'stack' || b.at === 'hands') {
        const h = (b.y - 1) / 5;
        b.at = 'air';
        b.v = [1.2 + r() * 2.6 * h, 2 + r() * 3, 0.6 + r() * 3.4 * h];
        b.w = (r() - 0.5) * 9;
      }
    this.n = 0;
    this.phase = 'fall';
    this.t = 0;
    this.life.say('tumble', x, z);
    this.life.cheer(x, z, 8);
  }

  /* ---- a frame ---- */
  tick(dt, t) {
    const age = this.life.w.age(1),
      on = smooth(1.2, 1.6, age);
    if (!on) return;
    this.glad = Math.max(0, this.glad - dt);
    this.jump = Math.max(0, this.jump - dt * 1.3);
    this.look = Math.max(0, this.look - dt);
    this.shock = Math.max(0, (this.shock || 0) - dt);
    if (dt) this.work(this.glad ? 0 : dt);
    this.robot(dt, t);
    this.hound(dt, t);
    this.lay(dt, on);
    this.bot.group.scale.setScalar(TALL * on);
    this.dog.group.scale.setScalar(DOG * on);
    put(this.life.pen, this.bot, BOTCH);
    put(this.life.pen, this.dog, FETCH);
    if (dt && this.bot.joints.mug.visible && this.r() < dt * 5) {
      const m = this.bot.joints.mug.matrixWorld.elements;
      this.life.puff(m[12], m[13] + 0.8, m[14] + 0.3, { s: 0.26, c: C.cream, life: 1.3 });
    }
  }
  // where in the round he is: build, fall, and Fetch bringing the blocks back
  work(dt) {
    this.t += dt;
    const { stack } = this.spot;
    if (this.phase === 'build') {
      const b = this.blocks.find((q) => q.at === 'hands') ?? this.blocks.find((q) => q.at === 'pile');
      if (b && this.t > REACH && this.t < SET && b.at === 'pile') b.at = 'hands';
      if (this.t >= SET && b?.at === 'hands') {
        b.at = 'stack';
        b.level = this.n++;
        this.life.say('tile', ...stack, { i: b.level });
        for (const s of [-1, 1])
          this.life.puff(stack[0] + s * 0.6, 1.1 + b.level * BLOCK, stack[1] - s * 0.6, {
            s: 0.3,
            c: C.cream,
            life: 0.5,
          });
      }
      if (this.t >= REST) {
        this.t = 0;
        if (this.n >= HIGH) this.phase = 'sway';
      }
    } else if (this.phase === 'sway' && this.t > SWAY) this.topple();
    else if (this.phase === 'fall' && this.t > 1.7) {
      this.phase = 'fetch';
      this.t = 0;
    } else if (this.phase === 'fetch' && this.blocks.every((b) => b.at === 'pile')) {
      this.phase = 'build';
      this.t = 0;
    }
  }
  robot(dt) {
    const { bot } = this,
      g = bot.group,
      front = Math.PI / 4;
    let face = front,
      pose = 'mug',
      eyes = null;
    if (this.phase === 'build') {
      const up = clamp((this.t - REACH) / (LIFT - REACH)),
        a = this.angle(this.spot.pile),
        b = this.angle(this.spot.stack),
        level = 1 + (this.n - (this.t > SET ? 1 : 0)) * BLOCK - 1;
      pose = this.t < SET + 0.15 ? 'reach' : 'stand';
      face = this.t < REACH ? a : turned(a, b, bend(up));
      if (this.t > SET + 0.15) [face, eyes] = [turned(b, front, 0.6), 'happy'];
      this.aim =
        this.t < REACH ? 0.5 : mix(0.5, level + 0.55, bend(clamp(up * 1.25))) + 0.5 * Math.sin(Math.PI * up);
    } else if (this.phase === 'sway') [pose, face] = ['oh', this.angle(this.spot.stack)];
    else if (this.phase === 'fall') [pose, face, eyes] = ['oh', this.angle(this.spot.stack), 'shut'];
    if (this.shock) [pose, eyes] = ['oh', 'open'];
    if (this.glad) [pose, face, eyes] = ['hello', front, 'happy'];
    g.rotation.y = turned(g.rotation.y, face, dt ? 1 - Math.exp(-dt * 7) : 1);
    g.position.y = 1 + (this.shock > 1 ? Math.abs(Math.sin(this.shock * 9)) * 0.7 : 0);
    const p = this.life.w.pointer;
    if (p && (pose === 'mug' || pose === 'stand') && Math.hypot(p.x - g.position.x, p.z - g.position.z) < 16)
      bot.look(Math.sin(Math.atan2(p.x - g.position.x, p.z - g.position.z) - g.rotation.y), -0.1);
    else if (this.look && pose !== 'reach') bot.look(0.7, 0.5);
    else bot.look(0, 0);
    bot.feel(eyes).pose(pose);
    if (dt) bot.tick(dt);
    else for (let i = 0; i < 40; i++) bot.tick(0.05, false);
  }
  // Fetch waits by the pile, runs a lap when he is patted, and brings back what fell down
  hound(dt) {
    const { dog, spot } = this,
      F = dog.group.position,
      loose = this.phase === 'fetch' ? this.blocks.filter((b) => b.at === 'ground' || b.at === 'mouth') : [],
      held = loose.find((b) => b.at === 'mouth');
    let to = spot.fetch,
      stop = 0.15;
    if (held) [to, stop] = [spot.pile, 1.9];
    else if (loose.length) {
      const b = loose.reduce((m, q) =>
        Math.hypot(q.x - F.x, q.z - F.z) < Math.hypot(m.x - F.x, m.z - F.z) ? q : m,
      );
      [to, stop] = [[b.x, b.z], 1.7];
    } else if (this.lap < 1) {
      const a = this.angle(spot.fetch) + this.lap * TAU;
      to = [spot.botch[0] + Math.sin(a) * 4.2, spot.botch[1] + Math.cos(a) * 3.2];
      stop = 0;
      this.lap += dt * 0.34;
    }
    const dx = to[0] - F.x,
      dz = to[1] - F.z,
      far = Math.hypot(dx, dz),
      go = far > stop + 0.05;
    if (dt && go) {
      const s = Math.min(far - stop, TROT * dt);
      F.x += (dx / far) * s;
      F.z += (dz / far) * s;
      dog.group.rotation.y = turned(dog.group.rotation.y, Math.atan2(dx, dz), 1 - Math.exp(-dt * 11));
    } else if (!loose.length)
      dog.group.rotation.y = turned(dog.group.rotation.y, SIDE, 1 - Math.exp(-dt * 4));
    if (dt && !go && loose.length) {
      if (held) {
        held.at = 'pile';
        this.life.say('tile', F.x, F.z, { i: held.i, gain: 0.5 });
      } else {
        const b = loose.find((q) => Math.hypot(q.x - to[0], q.z - to[1]) < 0.01);
        if (b) b.at = 'mouth';
      }
    }
    F.y = 1 + Math.sin(Math.PI * clamp(this.jump)) * 1.1;
    dog.feel(this.jump ? 'happy' : null).pose(go ? 'trot' : this.jump ? 'bow' : 'sit');
    const p = this.life.w.pointer;
    if (p && !go) dog.look(Math.sin(Math.atan2(p.x - F.x, p.z - F.z) - dog.group.rotation.y), 0);
    else if (!go) dog.look(0.5 * Math.sin(this.dog.t * 0.6), 0.1);
    else dog.look(0, held ? 0.1 : -0.1);
    if (dt) dog.tick(dt);
    else for (let i = 0; i < 40; i++) dog.tick(0.05, false);
  }
  lay(dt, on) {
    const { pen } = this.life,
      { pile, stack } = this.spot,
      sway = this.phase === 'sway' ? 0.16 * this.t * Math.sin(this.t * 7) : 0;
    let heap = 0;
    for (const b of this.blocks) {
      let lean = 0;
      if (b.at === 'pile') {
        const k = heap++;
        b.x = pile[0] + [0, -0.95, 0.1, -0.85, 0, -0.9][k];
        b.z = pile[1] + [0, 0.1, 0.95, 1, 0.1, 0.2][k];
        b.y = 1 + (k > 3 ? BLOCK : 0);
        b.a = [0.1, -0.2, 0.3, 0, 0.5, 0.2][k];
      } else if (b.at === 'hands') {
        const y = this.bot.group.rotation.y,
          far = this.t < LIFT ? 2.15 : 2.3;
        b.x = this.spot.botch[0] + Math.sin(y) * far;
        b.z = this.spot.botch[1] + Math.cos(y) * far;
        b.y = 1 + this.aim - BLOCK / 2;
        b.a = y;
      } else if (b.at === 'stack') {
        const k = (b.level ??= b.i);
        b.x = stack[0] + 0.1 * Math.sin(k * 2.3) + sway * k * 0.5;
        b.z = stack[1] + 0.1 * Math.cos(k * 1.7);
        b.y = 1 + k * BLOCK;
        b.a = 0.16 * Math.sin(k * 5.1);
        lean = -sway * 0.35;
      } else if (b.at === 'air') {
        b.v[1] -= 22 * dt;
        b.x += b.v[0] * dt;
        b.y += b.v[1] * dt;
        b.z += b.v[2] * dt;
        b.a += b.w * dt;
        if (b.y < 1) {
          b.y = 1;
          if (b.v[1] < -4) this.life.dust(b.x, 1.1, b.z, 2);
          b.v = [b.v[0] * 0.5, Math.abs(b.v[1]) * 0.3, b.v[2] * 0.5];
          b.w *= 0.5;
          if (b.v[1] < 0.7) b.at = 'ground';
        }
        lean = b.y > 1.05 ? b.a * 0.4 : 0;
      } else if (b.at === 'mouth') {
        const g = this.dog.group;
        b.x = g.position.x + Math.sin(g.rotation.y) * 2.5;
        b.z = g.position.z + Math.cos(g.rotation.y) * 2.5;
        b.y = 1.75 + (g.position.y - 1);
        b.a = g.rotation.y;
      }
      const s = BLOCK * on;
      pen.put('box', b.x, b.y, b.z, s, s, s, b.i % 2 ? C.gold : C.cream, 11, b.a, 0, lean);
    }
  }
}
