/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, in the town's own paint. They are on every card, and they are the only two who look where they shouldn't.
import * as T from './kit/three.min.js';
import { TAU } from './kit/shape.js';
import { at, box, can, join, mesh, pipe, ring, V } from './kit/geo.js';
import { fetch, robot, towards } from './kit/mascot.js';
import { INK, gouache } from './paint.js';
import { dab } from './town/build.js';
import { height, PADS } from './town/land.js';
import { MACHINE, TOP, flake } from './town/stand.js';
import { STAND } from './town/plan.js';

const BOTCH = {
    shell: '#f0954a',
    dark: INK.brick,
    light: INK.butter,
    belly: INK.cream,
    screen: INK.navy,
    glow: '#d8f2de',
    lamp: INK.mint,
    steel: INK.slate,
    sole: INK.navy,
    mug: INK.cream,
    coffee: INK.bark,
  },
  FETCH = {
    shell: INK.cream,
    light: '#fffaf0',
    body: INK.teal,
    ear: INK.teal,
    joint: INK.slate,
    screen: INK.navy,
    glow: '#d8f2de',
    nose: INK.navy,
    collar: INK.coral,
    tail: INK.leaf,
    tip: INK.butter,
    paw: INK.cream,
  };

const [LX, LZ] = PADS.lookout,
  [BX, BZ] = PADS.bandstand,
  [SX, SZ] = STAND,
  [MX, MZ] = PADS.motel,
  TURNED = Math.PI;
// the front stage of the bandstand is turned a little: along it, and out from it
const FRONT = 0.35,
  stage = (a, b) => [
    BX + a * Math.cos(FRONT) + b * Math.sin(FRONT),
    1.08,
    BZ - a * Math.sin(FRONT) + b * Math.cos(FRONT),
  ],
  CRATE = 0.5, // he needs it to reach the handle
  ROUND = 4.2; // seconds from one piece of popcorn to the next
// for each picture: how big, and for each of them x, how high above the ground, z, which way they face, how they stand
const PLACES = {
  0: {
    size: 0.62,
    bot: [LX + 0.95, 0, LZ - 8.7, TURNED + 0.35, 'wave'],
    dog: [LX - 0.05, 0.7, LZ - 9.55, TURNED + 0.1, 'sit'],
  },
  // the band: a concertina and a drum
  6: {
    size: 0.95,
    bot: [...stage(-1.05, 6), FRONT + 0.1, 'squeeze'],
    dog: [...stage(1.15, 5.7), FRONT, 'drum'],
  },
  // selling: one turns the handle, the other tastes
  8: {
    size: 0.95,
    small: 0.82,
    bot: [SX - 3.62, CRATE, SZ + 0.3, 0.1, 'crank'],
    dog: [SX - 1.3, 0, SZ + 1.35, -0.12, 'sit'],
  },
  // about to leave
  9: {
    size: 0.72,
    bot: [MX + 8.6, 0, MZ + 18, TURNED - 0.5, 'stand'],
    dog: [MX + 7.2, 0, MZ + 18.9, TURNED - 0.2, 'stand'],
  },
};

// what they play, and what they pack
const concertina = () => {
  const out = [];
  for (let i = 0; i < 9; i++)
    out.push(
      dab(
        at(box(0.055, i % 2 ? 0.36 : 0.44, i % 2 ? 0.34 : 0.42, 0.02), (i - 4) * 0.06, 0, 0),
        i % 2 ? INK.brick : INK.cream,
        0.4,
      ),
    );
  for (const s of [-1, 1])
    out.push(
      dab(at(box(0.08, 0.48, 0.46, 0.05), s * 0.3, 0, 0), INK.teal, 0.4, 0.8),
      ...[0, 1, 2].map((k) =>
        dab(
          at(can(0.03, 0.03, 0.05, 8), s * 0.35, 0.12 - k * 0.12, 0.08, 0, 0, Math.PI / 2),
          INK.butter,
          0.6,
          1,
        ),
      ),
    );
  return join(out);
};
const drum = () => {
  const out = [
    dab(can(0.44, 0.44, 0.42, 26).translate(0, 0.27, 0), INK.coral, 0.6, 0.5),
    dab(can(0.41, 0.41, 0.03, 26).translate(0, 0.5, 0), INK.cream, 0.2),
  ];
  for (const y of [0.07, 0.48])
    out.push(dab(at(ring(0.445, 0.03, 30, 6), 0, y, 0, Math.PI / 2), INK.butter, 0.6, 0.8));
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU,
      b = ((i + 0.5) / 10) * TAU,
      c = ((i + 1) / 10) * TAU,
      p = (t, y) => [Math.sin(t) * 0.455, y, Math.cos(t) * 0.455];
    out.push(dab(pipe([p(a, 0.46), p(b, 0.09), p(c, 0.46)], 0.012, 5, 6), INK.cream, 0.5));
  }
  return join(out);
};
const suitcase = () =>
  join([
    dab(at(box(0.95, 0.66, 0.28, 0.07), 0, 0.33, 0), INK.wood, 0.4, 0.3),
    ...[-1, 1].map((s) => dab(at(box(0.09, 0.68, 0.3, 0.02), s * 0.27, 0.33, 0), INK.bark, 0.3)),
    dab(
      at(
        pipe(
          [
            [-0.14, 0.66, 0],
            [-0.1, 0.76, 0],
            [0.1, 0.76, 0],
            [0.14, 0.66, 0],
          ],
          0.025,
          7,
          12,
        ),
        0,
        0,
        0,
      ),
      INK.bark,
      0.5,
    ),
    dab(at(box(0.26, 0.18, 0.01, 0.004), -0.02, 0.4, 0.143, 0, 0, 0.2), INK.coral),
    dab(at(box(0.2, 0.14, 0.01, 0.004), 0.06, 0.2, 0.143, 0, 0, -0.15), INK.mint),
  ]);

// the handle on the side of the popcorn machine, and what he stands on. Both are measured from him
const handle = () =>
  join([
    dab(at(can(0.045, 0.045, 0.34, 10), 0.1, 0, 0, 0, 0, Math.PI / 2), INK.slate, 0.8, 1),
    dab(at(box(0.05, 0.09, 0.3, 0.02), -0.06, 0, 0.11), INK.slate, 0.8, 1),
    dab(at(can(0.05, 0.05, 0.24, 10), -0.18, 0, 0.21, 0, 0, Math.PI / 2), INK.coral, 0.6, 0.8),
  ]);
const crate = () =>
  join(
    [-1, 0, 1]
      .flatMap((i) =>
        [-1, 1]
          .map((s) => dab(at(box(1, 0.14, 0.05, 0.01), 0, 0.26 + i * 0.17, s * 0.4), INK.wood, 0.2, 0.2))
          .concat(
            [-1, 1].map((s) =>
              dab(at(box(0.05, 0.14, 0.8, 0.01), s * 0.5, 0.26 + i * 0.17, 0), INK.wood, 0.2, 0.2),
            ),
          ),
      )
      .concat([dab(at(box(1.04, 0.05, 0.86, 0.01), 0, 0.5, 0), INK.wood, 0.2, 0.3)]),
  );
const SPEED = 3.4; // of the handle, in radians a second
const squeeze = (t) => Math.sin(t * 2.2) * 0.16;
const more = {
  bot: (poses) => ({
    crank: (t) => ({
      ...poses.stand(t),
      armR: [0, -0.4 * Math.cos(t * SPEED), 1.62 + 0.36 * Math.sin(t * SPEED)],
      foreR: [0, 0, 0.06],
      armL: [-0.2, 0, -0.5 + 0.08 * Math.sin(t * SPEED)],
      foreL: [-0.9],
      body: [0, 0, 0.03 * Math.sin(t * SPEED)],
      eyes: 'open',
    }),
    squeeze: (t) => ({
      ...poses.hold(t),
      armL: [-1.3, 0, 0.02 - squeeze(t)],
      armR: [-1.3, 0, -0.02 + squeeze(t)],
      body: [0, 0, Math.sin(t * 1.1) * 0.05],
      lift: Math.abs(Math.sin(t * 2.2)) * 0.03,
    }),
  }),
  dog: (poses) => ({
    drum: (t) => {
      const beat = (o) => -0.75 + 0.55 * Math.max(0, Math.sin(t * 4.4 + o));
      return { ...poses.sit(t), legFL: [beat(0)], legFR: [beat(Math.PI)] };
    },
  }),
};

export class Cast {
  constructor() {
    const paint = gouache(),
      lit = gouache({ coat: '' });
    // eyes shine: the same colour in sun and shade
    lit.fragmentShader = lit.fragmentShader.replace('gouache(c, n, vP, vM.x, vM.y)', 'c');
    const dress = (g, name, role) => {
      const m = g.attributes.aM;
      if (m) for (let i = 0; i < m.count; i++) m.setXYZ(i, m.getX(i), Math.min(1, m.getY(i) * 1.4 + 0.25), 0);
      return mesh(g, role === 'glow' ? lit : paint);
    };
    this.bot = robot({ skin: BOTCH, dress, mug: false });
    this.dog = fetch({ skin: FETCH, dress });
    for (const who of ['bot', 'dog']) this[who].poses = { ...this[who].poses, ...more[who](this[who].poses) };
    this.box = mesh(concertina(), paint);
    this.box.position.set(0, 0.42, 0.56);
    this.bot.joints.body.add(this.box);
    this.drum = mesh(drum(), paint);
    this.drum.position.set(0, 0, 0.95);
    this.dog.group.add(this.drum);
    this.bag = mesh(suitcase(), paint);
    this.bag.position.set(0.95, 0, 0.1);
    this.bot.group.add(this.bag);
    this.crank = mesh(handle(), paint);
    this.crank.position.set((MACHINE - 0.64 + 3.62) / 0.95, (TOP + 0.6 - CRATE) / 0.95, -0.3);
    this.crate = mesh(crate(), paint);
    this.crate.position.y = -0.53;
    this.bot.group.add(this.crank, this.crate);
    this.piece = mesh(flake(0.13), paint);
    this.group = new T.Group();
    this.group.add(this.bot.group, this.dog.group, this.piece);
    this.at = null;
    this.t = 0;
    this.fish = V();
    this.growls = 0; // seconds left of it
  }
  // where they are in picture k, with their eyes on the fish
  place(k, fish) {
    const p = PLACES[k];
    this.group.visible = !!p;
    this.fish.copy(fish);
    if (!p || this.at === k) return;
    this.at = k;
    this.box.visible = this.drum.visible = +k === 6;
    this.bag.visible = +k === 9;
    this.crank.visible = this.crate.visible = +k === 8;
    this.piece.visible = false;
    for (const who of ['bot', 'dog']) {
      const [x, up, z, turn, pose] = p[who],
        q = this[who];
      q.group.scale.setScalar(who === 'dog' ? (p.small ?? p.size) : p.size);
      q.group.position.set(x, height(x, z) + up, z);
      q.group.rotation.y = turn;
      this.watch(q);
      q.pose(pose, { snap: true });
    }
    this.group.updateMatrixWorld(true);
  }
  // somebody touched the picture there (-1..1 each way): was it one of them?
  touched(eye, x, y) {
    if (!this.group.visible) return;
    for (const who of ['dog', 'bot']) {
      const p = this[who].joints.head.getWorldPosition(V()),
        far = p.distanceTo(eye.position);
      p.project(eye);
      if (p.z > 1 || Math.hypot((p.x - x) * eye.aspect, p.y - y) > Math.max(0.09, 2 / far)) continue;
      this.glad = 1.6;
      this.dog.pose('bow');
      if (who === 'bot') this.bot.pose('cheer');
      document.dispatchEvent(new CustomEvent('noise', { detail: 'bark' }));
      return;
    }
  }
  // somewhere else to look than at the fish: a place, or nothing
  mind(spot = null) {
    this.spot = spot;
  }
  watch(q) {
    q.group.updateMatrixWorld(true);
    const fish = V(this.fish.x, this.fish.y + 11, this.fish.z);
    let to = this.spot ? V(...this.spot) : fish;
    // at work they look at the customers and at the popcorn. Now and then he looks over there
    if (this.at === 8 && !this.spot)
      to =
        q === this.dog && this.piece.visible
          ? this.piece.position
          : q === this.bot && this.t % 11 > 9
            ? fish
            : V(SX - 1, 3, SZ + 16);
    towards(q, to);
  }
  // a piece of popcorn goes up out of the machine and comes down in somebody's mouth
  serve() {
    const s = this.t % ROUND,
      k = s / 1.15,
      mouth = this.dog.joints.head.getWorldPosition(V()).add(V(0.12, 0.25, 0.3)),
      from = V(SX + MACHINE, height(SX, SZ) + TOP + 1.3, SZ);
    this.piece.visible = k < 1;
    this.piece.position.lerpVectors(from, mouth, Math.min(1, k));
    this.piece.position.y += 4 * 1.5 * k * (1 - k);
    this.piece.rotation.set(k * 7, k * 5, 0);
    this.dog.feel(s > 1.1 && s < 2.6 ? 'happy' : null);
    // up to meet it
    if (s > 0.85 && s < 1.35) this.dog.group.position.y += Math.sin(((s - 0.85) / 0.5) * Math.PI) * 0.22;
  }
  tick(dt) {
    this.t += dt;
    if (this.glad > 0 && (this.glad -= dt) <= 0)
      for (const who of ['bot', 'dog']) this[who].pose(PLACES[this.at][who][4]);
    if (this.at === 8) {
      this.dog.group.position.y = height(SX - 1.3, SZ + 1.35);
      this.serve();
      this.crank.rotation.x = -this.bot.t * SPEED;
    } else this.dog.feel();
    this.watch(this.bot);
    this.watch(this.dog);
    this.bot.tick(dt);
    this.dog.tick(dt);
    if (this.box.visible) this.box.scale.x = 1 + squeeze(this.bot.t) * 0.9;
    if (this.growls > 0) {
      // low, with the whole body in it
      this.growls -= dt;
      this.dog.joints.head.rotation.z += Math.sin(this.t * 60) * 0.02;
      this.dog.joints.ear.rotation.x = 0.35;
    }
  }
}
