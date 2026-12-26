/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch. Botch's head is the big sheet of the page, and everything else about them is a small sheet of its own, folded for real as well.
// Fetch has found the loose corner and pulls: Botch comes undone, looks about him, and folds himself up again. His body holds the cup all the while.
import { CELLS } from './shaders.js';
import { NUMBERS, Mesh, folded } from './paper.js';
import { RAD, clamp, mix, quiet, ss } from './page.js';
import { NONE, about, both, degrees, matrix } from './turn.js';
import { BACK, FRONT, GOLD, IVORY } from './inks.js';
import { line } from './stamp.js';

/* The small sheets. fold: how it is folded, and until: how far (all the way if nothing is said). size: next to the big sheet. front, back: its colours.
   Botch's are in sizes of the big sheet, Fetch's in sizes of his head */
const PIECES = {
  tummy: { fold: 'tummy', size: 0.62, front: FRONT, back: IVORY },
  footL: { fold: 'pad', size: 0.2, front: BACK, back: IVORY },
  footR: { fold: 'pad', size: 0.2, front: BACK, back: IVORY },
  earL: { fold: 'pad', size: 0.21, front: FRONT, back: IVORY },
  earR: { fold: 'pad', size: 0.21, front: FRONT, back: IVORY },
  aerial: { fold: 'strip', size: 0.4, front: IVORY, back: BACK },
  bulb: { fold: 'pad', until: 0, size: 0.12, front: FRONT, back: IVORY },
  armL: { fold: 'strip', size: 0.44, front: FRONT, back: FRONT },
  armR: { fold: 'strip', size: 0.37, front: FRONT, back: FRONT },
  cup: { fold: 'cup', size: 0.46, front: GOLD, back: IVORY },
  head: { fold: 'fetch', size: 1, front: IVORY, back: BACK, dog: true },
  snout: { fold: 'pad', until: 0.5, size: 0.24, front: IVORY, back: BACK, dog: true },
  nose: { fold: 'pad', until: 0.5, size: 0.095, front: BACK, back: IVORY, dog: true },
  flop: { fold: 'ear', size: 0.44, front: BACK, back: IVORY, dog: true },
  wire: { fold: 'strip', size: 0.3, front: BACK, back: IVORY, dog: true },
  spark: { fold: 'pad', until: 0, size: 0.13, front: FRONT, back: IVORY, dog: true },
  collar: { fold: 'strip', until: 2 / 3, size: 0.42, front: FRONT, back: IVORY, dog: true },
  coat: { fold: 'coat', size: 0.86, front: IVORY, back: IVORY, dog: true },
  pawL: { fold: 'pad', size: 0.22, front: IVORY, back: BACK, dog: true },
  pawR: { fold: 'pad', size: 0.22, front: IVORY, back: BACK, dog: true },
  tail: { fold: 'strip', size: 0.52, front: BACK, back: IVORY, dog: true },
  tuft: { fold: 'pad', until: 0, size: 0.16, front: IVORY, back: IVORY, dog: true },
  hip: { fold: 'pad', until: 0, size: 0.2, front: BACK, back: IVORY, dog: true },
};
const NAMES = Object.keys(PIECES),
  DOG = 0.56, // Fetch's head, next to the big sheet
  HOME = [1, -0.4], // where it is, from the middle of Botch's
  LOOSE = [0.52, -0.46, 0], // and where it peeps out while Botch is in one piece
  STEM = [0, -0.707, 0], // the lower end of a strip, and the end beyond its bend
  TIP = [0.42, -0.45, 0];

/* what happens when he pulls. seconds */
export const HELD = 2; // the corner of the sheet that he pulls, of the four in paper.js
const ACT = { grip: 0.45, tug: 1.25, loose: 2.05, stare: 3.9, up: 5.5, end: 7.6 },
  FIRST = 3.2, // left alone this long he starts by himself, and then every so often
  AGAIN = 15,
  HELLO = 1.5;

class Piece {
  constructor(name, i, model) {
    Object.assign(this, PIECES[name], { name, i, model });
    this.mesh = new Mesh(6 * model.joins.length + model.loops.reduce((n, l) => n + 3 * (l.length - 2), 0));
    this.at = -1;
  }
  // p: how far folded, of as far as it goes
  shape(p) {
    const r = clamp(p) * (this.until ?? 1);
    if (r === this.at) return;
    this.at = r;
    const steps = r * this.model.steps * 0.99999,
      k = Math.floor(steps);
    folded(this.mesh, this.model, k, steps - k, {});
  }
  // into the one mesh that all of them share, where it belongs
  lay(out, M) {
    const { data, n } = this.mesh,
      kind = 10 * (this.i + 1);
    for (let i = 0, o = 0; i < n; i++, o += NUMBERS) {
      const x = data[o],
        y = data[o + 1],
        z = data[o + 2],
        a = data[o + 3],
        b = data[o + 4],
        c = data[o + 5];
      out.put(
        M[0] * x + M[4] * y + M[8] * z + M[12],
        M[1] * x + M[5] * y + M[9] * z + M[13],
        M[2] * x + M[6] * y + M[10] * z + M[14],
        M[0] * a + M[4] * b + M[8] * c,
        M[1] * a + M[5] * b + M[9] * c,
        M[2] * a + M[6] * b + M[10] * c,
        data[o + 6],
        data[o + 7],
        kind + data[o + 8],
      );
    }
  }
}

const angle = (deg) => about(0, 0, 1, deg * RAD);
const through = (M, p) =>
  [0, 1, 2].map((i) => M[i] * p[0] + M[i + 4] * p[1] + M[i + 8] * (p[2] ?? 0) + M[i + 12]);

export class Duo {
  constructor({ sound, light }) {
    this.sound = sound;
    this.light = light;
    this.mesh = new Mesh(40000);
    this.t = -1; // since Fetch took hold of the corner
    this.idle = 0;
    this.hello = -9;
    this.time = 0;
    this.first = true;
    this.eyes = new Float32Array([1, 1, 0, 0, 1, 1, 0, 0]);
    this.happy = new Float32Array(2);
    this.look = [0, 0];
  }
  // the models have to be there first
  open(models) {
    this.pieces = Object.fromEntries(NAMES.map((n, i) => [n, new Piece(n, i, models[PIECES[n].fold])]));
    this.light.creaseSmall(
      Object.values(this.pieces).map(({ model, size, dog }) => ({
        big: size * (dog ? DOG : 1),
        list: model.creases.flatMap((c, i) => [
          ...c.a,
          ...c.b,
          c.hill,
          c.step === model.steps - 1 ? 0.5 : 1,
          i * 0.37,
          0,
        ]),
      })),
    );
    this.#print();
  }
  #print() {
    const N = 1024,
      cell = N / CELLS,
      [front, back] = [0, 1].map(() =>
        Object.assign(document.createElement('canvas'), { width: N, height: N }).getContext('2d'),
      );
    const on = (c, name, draw) => {
      const { i } = this.pieces[name];
      c.save();
      c.translate(((i % CELLS) + 0.5) * cell, N - (Math.floor(i / CELLS) + 0.5) * cell);
      c.scale(cell, cell);
      draw(c);
      c.restore();
    };
    on(front, 'hip', (c) => {
      line(
        c,
        [
          [-0.24, 0],
          [0.24, 0],
        ],
        0.15,
        GOLD,
      );
      line(
        c,
        [
          [0, -0.24],
          [0, 0.24],
        ],
        0.15,
        GOLD,
      );
    });
    this.light.picture('tSmallFront', front.canvas);
    this.light.picture('tSmallBack', back.canvas);
  }
  isDog(kind) {
    return kind / 10 - 1 >= this.pieces.head.i;
  }
  get colours() {
    return Object.values(PIECES);
  }

  /* ---- what they do ---- */
  pull() {
    if (this.t >= 0) return;
    this.t = 0;
    this.idle = 0;
    this.first = false;
    this.sound.play('bark', { gain: 0.8 });
  }
  greet() {
    if (this.t >= 0 && this.t < ACT.up) return;
    this.hello = this.time;
    this.sound.play('hello');
  }
  // near: how close the visitor is to their stop
  tick(d, near, pointer) {
    const { sound } = this,
      was = this.t,
      now = (at) => was >= 0 && was < at && this.t >= at;
    this.time += d;
    if (this.t >= 0) this.t += d;
    if (near < 0.05) this.t = -1;
    if (this.t > ACT.end) this.t = -1;
    if (now(ACT.grip)) sound.play('crease', { gain: 0.5 });
    if (now(ACT.tug)) sound.play('undo');
    if (now(ACT.stare - 0.5)) sound.play('bark');
    if (now(ACT.up)) sound.play('hello');
    this.idle = near > 0.9 && this.t < 0 ? this.idle + d : 0;
    if (!quiet && this.idle > (this.first ? FIRST : AGAIN)) this.pull();
    const to = pointer ? [clamp(pointer[0], -1, 1) * 0.05, clamp(pointer[1], -1, 1) * 0.05] : [0, 0],
      k = 1 - Math.exp(-d * 6);
    this.look = this.look.map((v, i) => v + (to[i] - v) * k);
    this.#faces();
  }
  // how far the big sheet has come undone
  get undone() {
    const { t } = this;
    if (t < ACT.tug) return t < ACT.grip ? 0 : 0.05 * ss(ACT.grip, ACT.tug, t);
    return t < ACT.stare ? mix(0.05, 1, ss(ACT.tug, ACT.loose, t)) : 1 - ss(ACT.stare, ACT.up, t);
  }
  // Fetch has the corner between his teeth
  get held() {
    const { t } = this;
    return t < 0 ? 0 : ss(0, ACT.grip, t) * (1 - ss(ACT.stare - 0.45, ACT.stare + 0.1, t));
  }
  get cheer() {
    return this.t < 0
      ? 0
      : ss(ACT.up - 0.1, ACT.up + 0.15, this.t) * (1 - ss(ACT.end - 0.4, ACT.end, this.t));
  }
  // what the head itself does: how far it moves from its place, and how it turns
  get nod() {
    const { t, time } = this,
      jump = clamp((time - this.hello) / 0.7),
      up = Math.sin(Math.PI * jump) * (jump < 1 ? 0.1 : 0) + 0.07 * this.cheer * Math.abs(Math.sin(t * 7)),
      tugs = t > ACT.grip && t < ACT.loose ? Math.sin((t - ACT.grip) * 13) * 0.5 + 0.5 : 0,
      lost = ss(ACT.loose - 0.3, ACT.loose + 0.3, t) * (1 - ss(ACT.stare, ACT.up, t));
    return {
      at: [0.025 * tugs, up - 0.03 * tugs, 0],
      turn: [
        6 * lost * Math.sin(t * 3.1),
        9 * lost * Math.sin(t * 2.3 + 1),
        -7 * tugs + 1.6 * Math.sin(time * 1.1) + 5 * lost * Math.sin(t * 1.7),
      ],
    };
  }
  #faces() {
    const { t, time, look, eyes, happy } = this,
      blink = (at) => (quiet ? 1 : 1 - Math.exp(-(((((time + at) % 3.9) - 1.9) / 0.07) ** 2))),
      wide = ss(ACT.tug, ACT.tug + 0.2, t) * (1 - ss(ACT.stare, ACT.stare + 0.2, t)),
      busy = ss(ACT.stare + 0.1, ACT.stare + 0.3, t) * (1 - ss(ACT.up - 0.2, ACT.up, t)),
      dart = wide * Math.sign(Math.sin(t * 5.2)) * 0.07,
      greeting = time - this.hello < HELLO ? 1 : 0;
    happy[0] = Math.max(this.cheer, greeting);
    happy[1] = Math.max(this.cheer, greeting, t > ACT.grip * 0.6 && t < ACT.tug ? 1 : 0);
    const b = blink(0) * (1 - 0.9 * busy),
      f = blink(1.3);
    eyes.set([
      b * (1 + 0.42 * wide),
      b * (1 + 0.1 * wide),
      look[0] + dart + 0.05 * this.held * (1 - wide),
      look[1] - 0.05 * this.held * (1 - wide),
    ]);
    eyes.set([f, f, look[0] - 0.05 * wide, look[1] + 0.03 * wide], 4);
  }

  /* ---- where everything is ---- */
  // the first: { at, s } of Botch's place. corner: { at, out } of the corner that Fetch pulls, and how far it has come out. there: how much of the two is here yet
  build({ at, s }, corner, there, tall) {
    const { mesh, pieces } = this;
    mesh.n = 0;
    if (there <= 0 || !pieces) return;
    const p = ss(0.3, 0.96, there),
      off = 1 - ss(0, 0.8, there),
      put = (name, x, y, z, q = NONE, own = [0, 0, 0], size = 1) => {
        const e = pieces[name],
          i = e.i + 1,
          // on their way in they come from below, each on its own path, and unfolded
          way = [Math.sin(i * 2.4) * 0.9, -2.2 - (i % 5) * 0.3, 0.3 + (i % 3) * 0.2].map((v) => v * off),
          spun = off ? both(degrees(off * 90 * Math.sin(i), off * 140 * Math.cos(i * 1.7), off * 120), q) : q,
          M = matrix(
            spun,
            s * e.size * size * (e.dog ? DOG : 1),
            [x + way[0], y + way[1], Math.max(0.03, z + way[2])],
            own,
          );
        e.shape(p);
        e.lay(mesh, M);
        return M;
      };
    this.#botch(put, at, s);
    this.#fetch(put, at, s, corner, tall);
  }
  #botch(put, at, s) {
    const { time, cheer } = this,
      { at: moved, turn } = this.nod,
      spot = (x, y, z = 0) => [at[0] + x * s, at[1] + y * s, at[2] + z * s],
      carried = (x, y, z) => spot(x + moved[0] * 0.9, y + moved[1], z),
      breath = 0.006 * Math.sin(time * 2),
      gone = ss(0.05, 0.3, this.undone), // without a head, what sat on it waits a little lower, behind the sheet
      behind = -0.12 - 0.3 * gone;
    put('tummy', ...spot(0, -0.72 + breath + moved[1] * 0.6, -0.2), degrees(-4, 7, 0));
    put('footL', ...spot(-0.16, -1.04, -0.26), angle(184), [0, -0.35, 0]);
    put('footR', ...spot(0.16, -1.04, -0.26), angle(176), [0, -0.35, 0]);
    put(
      'earL',
      ...carried(-0.62 + 0.1 * gone, -0.02 - 0.1 * gone, behind),
      angle(-90 + turn[2]),
      [0, -0.1, 0],
    );
    put('earR', ...carried(0.62 - 0.1 * gone, -0.02 - 0.1 * gone, behind), angle(90 + turn[2]), [0, -0.1, 0]);
    const sway = 5 * Math.sin(time * 2.2) + turn[2] * 1.5,
      A = put('aerial', ...carried(0.05, 0.46 - 0.12 * gone, behind), angle(8 + sway), STEM);
    put('bulb', ...through(A, [TIP[0], TIP[1], 0.06]), angle(10 + sway * 2));
    // the arm with the cup never moves faster than what is in the cup would like
    const L = put('armL', ...spot(-0.2, -0.62, -0.12), angle(184 + 1.5 * Math.sin(time * 1.3)), STEM);
    put('cup', ...through(L, [TIP[0], TIP[1], 0.55]), angle(2 * Math.sin(time * 1.3)), [0, 0.1, 0]);
    put(
      'armR',
      ...spot(0.2, -0.62, -0.12),
      angle(-118 + 70 * cheer + 18 * cheer * Math.sin(time * 13)),
      STEM,
    );
  }
  #fetch(put, at, s, corner, tall) {
    const { time, held, cheer } = this,
      f = s * DOG,
      home = tall ? [HOME[0] - 0.05, HOME[1]] : HOME,
      rest = [at[0] + home[0] * s, at[1] + home[1] * s, at[2] - 0.06 * s],
      grip = LOOSE.map((v, i) => mix(at[i] + v * s, corner?.at[i] ?? 0, corner?.out ?? 0)),
      mouth = [grip[0] + 0.34 * f, grip[1] + 0.3 * f, Math.max(rest[2], grip[2] + 0.1 * s)],
      wild = Math.max(cheer, held * 0.7, time - this.hello < HELLO ? 1 : 0),
      hop = 0.06 * cheer * Math.abs(Math.sin(time * 9)),
      h = rest.map((v, i) => mix(v, mouth[i], held));
    h[1] += hop * s;
    const tilt = mix(5 + 2 * Math.sin(time * 0.9), -13, held),
      q = degrees(-6, -10, tilt),
      on = (x, y, z) => {
        const c = Math.cos(tilt * RAD),
          n = Math.sin(tilt * RAD);
        return [h[0] + (x * c - y * n) * f, h[1] + (x * n + y * c) * f, h[2] + z * f];
      },
      base = (x, y, z) => [
        rest[0] + x * f + (h[0] - rest[0]) * mix(0.6, 1, clamp(1.7 + y * 1.4)),
        rest[1] + y * f + (h[1] - rest[1]) * clamp(1.7 + y * 1.4),
        rest[2] + z * f,
      ];
    put('head', ...h, q);
    put('snout', ...on(0, -0.32, 0.14), both(q, angle(0)));
    put('nose', ...on(0, -0.265, 0.2), q);
    put(
      'flop',
      ...on(-0.53, 0.33, 0.12),
      both(q, angle(24 + 9 * wild * Math.sin(time * 17) + 3 * Math.sin(time * 1.7))),
      [0, 0.3, 0],
    );
    const W = put('wire', ...on(0.3, 0.36, -0.08), both(q, angle(-6 + 4 * Math.sin(time * 2.7))), STEM);
    put('spark', ...through(W, [TIP[0], TIP[1], 0.08]), angle(20));
    put('collar', ...base(0.02, -0.52, -0.05), angle(90 + tilt * 0.5));
    put('coat', ...base(0.05, -0.9, -0.2), degrees(-3, -8, -8 * held), [0, 0, 0], 1 + 0.1 * held);
    put('pawL', ...base(-0.2, -1.24, -0.08), angle(182), [0, -0.35, 0]);
    put('pawR', ...base(0.26, -1.24, -0.08), angle(178), [0, -0.35, 0]);
    const T = put(
      'tail',
      ...base(0.46, -1.14, -0.3),
      angle(-34 + (6 + 20 * wild) * Math.sin(time * (3 + 14 * wild))),
      STEM,
    );
    put('tuft', ...through(T, [TIP[0], TIP[1], 0.05]), angle(40));
    put('hip', ...base(0.3, -1, -0.02), angle(-6));
  }
  // for the light: whose eyes are where
  faces(big) {
    return { eyes: this.eyes, happy: this.happy, big, small: this.pieces?.head.i ?? -1 };
  }
}
