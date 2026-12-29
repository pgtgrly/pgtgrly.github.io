/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's corner. A payphone, a fuse box that Botch is mending, and Fetch with the spare fuse. Every app of the studio has the next block down the avenue to itself, with its picture bent out of tubes of light.
// The camera, Fetch and Botch (on his skateboard) go from one to the next. The word game has letters; the bomb on the telephone changes them, and the bang runs down every street.
import { clamp, rng, smooth } from './kit/shape.js';
import { loops } from './marks.js';
import { speller, guest, list, tiles } from './speller.js';
import { CORNER, block } from './city.js';
import { strokes } from './engrave.js';
import { lights } from './solid.js';
import { GLOW, PAINT, bench, mug, sag } from './build.js';
import { Botch, Fetch, towards } from './crew.js';
import { Puppet, ORIGIN, place, rod, times } from './joints.js';
import { touches } from './pin.js';

const STOP = 4; // the stop this belongs to
const NEXT = 58; // metres from one app's block to the next
const [X, Z] = block(CORNER.side, CORNER.i, CORNER.j);
export const ISLAND = { at: [X + 26, 0, Z + 31], face: 0.49 }; // where the telephone stands, turned to the camera
const HUES = [GLOW.orange, GLOW.cyan, GLOW.amber, GLOW.green, GLOW.red, GLOW.violet];
const FLY = 0.43; // seconds from one app to the next
const PICTURE = 15; // how tall an app's picture is, in metres
const TILE = 1.62; // half a letter's block
const APART = 3.75;
const FUSE = 1.1;
const SPREAD = 260; // how fast the bang runs, metres a second
const GONE = 900; // how far it runs

/* ---- one app's block: a tall clear case on a plinth, with its picture standing in light ---- */
class Show {
  constructor(app, n, model) {
    this.at = [X, 0, Z - n * NEXT];
    this.motion = app.motion;
    this.hue =
      { attract: GLOW.red, orbit: GLOW.violet, pour: GLOW.cyan }[app.motion] || HUES[n % HUES.length];
    this.lit = 0;
    this.boost = false;
    const b = bench(this.at, 0.63);
    const rods = [];
    for (const loop of loops(app, 3.4)) {
      const round = [...loop, loop[0]].map(([x, y]) => [x * PICTURE, 25.5 + y * PICTURE]);
      for (let i = 0; i < loop.length; i++) {
        const [x, y] = loop[i];
        const k =
          app.motion === 'attract'
            ? Math.hypot(Math.abs(x) - 0.26, y - 0.38)
            : app.motion === 'pour'
              ? 0.5 - y
              : app.motion === 'orbit'
                ? 0.5 + Math.atan2(x, y) / (Math.PI * 2)
                : i / loop.length;
        const [p, q] = [round[i], round[i + 1]];
        const [front] = b.line(
          [
            [...p, 1.6],
            [...q, 1.6],
          ],
          0.2,
          this.hue,
          { glow: 3.4 },
        );
        const [back] = b.line(
          [
            [...p, -1.6],
            [...q, -1.6],
          ],
          0.13,
          this.hue,
          { glow: 1.1 },
        );
        rods.push({ k, part: front }, { k, part: back });
        if (i % 7 === 0)
          rods.push({
            k,
            part: b.line(
              [
                [...p, 1.6],
                [...p, -1.6],
              ],
              0.08,
              this.hue,
              { glow: 0.8 },
            )[0],
          });
      }
    }
    b.parts.length = 0;
    b.box([0, 0.6, 0], [11, 0.6, 7], PAINT.night, { rough: 0.2, round: 0.12 });
    b.box([0, 1.35, 0], [9.6, 0.15, 5.4], this.hue, { kind: 'light', glow: 0.5 });
    for (const x of [-9, 9]) b.box([x, 1.5, 0], [0.18, 0.3, 5], PAINT.steel, { kind: 'metal' });
    this.solid = [...b.parts];
    b.parts.length = 0;
    b.box([0, 18.4, 0], [9.6, 17, 3.6], this.hue, { kind: 'clear', glow: 1.7, round: 0.14, seed: n + 3 });
    this.case = [...b.parts];
    this.rods = rods.sort((a, c) => a.k - c.k);
    this.group = model(
      this.rods.length + 8,
      lights(
        [
          {
            at: b.world([0, 25, 9]),
            u: [6, 0, 0],
            v: [0, 6, 0],
            hue: this.hue.map((h) => h * 0.5),
            both: true,
          },
        ],
        [],
      ),
    );
    this.drawn = -1;
    this.beat = 0;
    this.group.set([...this.solid, ...this.rods.map((r) => r.part), ...this.case]);
  }
  ring(still) {
    if (still) this.boost = !this.boost;
    else this.lit = 0;
    this.drawn = -1;
  }
  // the light runs through the tubes from one end to the other
  tick(dt, on, t, still) {
    this.lit = still ? Number(on) : clamp(this.lit + (on ? dt / 0.36 : -dt / 0.2), 0, 1);
    const beat = still || !on ? 0 : Math.floor(t * 19) / 19;
    if (this.lit === this.drawn && beat === this.beat) return;
    this.drawn = this.lit;
    this.beat = beat;
    for (const r of this.rods) {
      const sweep = 0.5 + 0.5 * Math.cos(6.283 * (r.k - beat * 0.57));
      const surge = beat ? 0.89 + 0.72 * sweep ** 8 : this.boost ? 2.8 : 1;
      r.part.glow =
        (r.full ??= r.part.glow) * (0.014 + surge * smooth(r.k * 0.71, r.k * 0.71 + 0.22, this.lit));
    }
    this.group.relamp(this.rods, this.solid.length);
  }
}

/* ---- the letters: each a clear block with a bent tube inside ---- */
class Tiles {
  constructor(model, room) {
    const b = bench(ISLAND.at, ISLAND.face - 0.18);
    this.base = b.base;
    this.all = tiles.map((t) => ({
      ...t,
      at: [0, 0, 0],
      v: [0, 0, 0],
      turn: [0, 0, 0],
      here: t.late ? 0 : 1,
      hue: t.late ? GLOW.green : GLOW.amber,
      tube: strokes(t.letter).flatMap((s) =>
        s
          .slice(1)
          .map((p, i) =>
            rod([(s[i][0] - 2) * 0.44, (s[i][1] - 4) * 0.27, 0], [(p[0] - 2) * 0.44, (p[1] - 4) * 0.27, 0]),
          ),
      ),
    }));
    this.group = model(tiles.length * 12 + 4);
    this.t = 0;
    this.room = room; // how many letters fit at full size
    this.size = 1;
    this.dice = rng(21);
  }
  // how many letters there are now. The first word stands in the middle until the rest arrives
  get now() {
    return this.all.filter((q) => q.here > 0.5 || q.coming).length;
  }
  home(t) {
    return [
      (t.i - (this.now - 1) / 2) * APART * this.size + (this.room < 4 ? 3.95 : 2.4),
      (this.room < 4 ? 11.15 : 10.4) + 0.3 * Math.sin(this.t * 0.9 + t.i * 0.8),
      -2.5,
    ];
  }
  reset() {
    for (const t of this.all) {
      t.coming = false;
      if (t.late) t.here = 0;
    }
  }
  // A still visitor gets the complete word on the first tap. Place
  // every tube on its peg without waiting for the next simulation tick.
  settle(long) {
    const n = long ? this.all.length : this.all.filter((t) => !t.late).length;
    this.size = Math.min(1, this.room / Math.max(n, 1));
    for (const t of this.all) {
      t.coming = false;
      t.here = long || !t.late ? 1 : 0;
      t.v.fill(0);
      t.turn.fill(0);
      t.spin = null;
    }
    for (const t of this.all) t.at = this.home(t);
  }
  bang() {
    for (const t of this.all) {
      t.v = [(this.dice() - 0.5) * 14, 13 + this.dice() * 12, (this.dice() - 0.5) * 12];
      t.spin = [(this.dice() - 0.5) * 12, (this.dice() - 0.5) * 14, 0];
      if (t.late) {
        t.coming = true;
        t.at = [4, 6, 2];
        t.wait = 0.25 + (t.i % 9) * 0.11;
      }
    }
  }
  tick(dt, shown) {
    this.t += dt;
    this.size += (Math.min(1, this.room / this.now) - this.size) * (1 - Math.exp(-dt * 5));
    const s = this.size;
    const parts = [];
    for (const t of this.all) {
      if (t.coming && (t.wait -= dt) <= 0 && t.here < 1) t.here = Math.min(1, t.here + dt * 3);
      const home = this.home(t);
      for (let i = 0; i < 3; i++) {
        t.v[i] += ((home[i] - t.at[i]) * 26 - t.v[i] * 5.2) * dt;
        t.at[i] += t.v[i] * dt;
        if (t.spin) t.turn[i] += t.spin[i] * dt;
      }
      if (t.spin) t.spin = t.spin.map((s) => s * Math.exp(-dt * 1.5));
      t.turn = t.turn.map((a) => a * Math.exp(-dt * 1.6));
      const k = t.here * shown;
      if (k < 0.02) continue;
      const m = times(
        this.base,
        place(t.at, [t.turn[0], t.turn[1] + 0.3 * Math.sin(this.t * 0.7 + t.i), t.turn[2]]),
      );
      for (const r of t.tube)
        parts.push({
          m: times(m, [...r.m.slice(0, 9), ...r.m.slice(9).map((v) => v * s)]),
          half: [0.17 * s, (r.long + 0.17) * s, 0.17 * s],
          round: 0.165 * s,
          coat: t.hue,
          kind: 'light',
          glow: 3.2 * k,
        });
      parts.push({
        m,
        half: [TILE * k * s, TILE * k * s, TILE * 0.62 * k * s],
        round: 0.16 * k * s,
        coat: t.hue,
        kind: 'clear',
        glow: 1.5,
        seed: t.i,
      });
    }
    this.group.set(parts);
  }
}

// the penguin from the word game. He belongs to its letters and nowhere else
function penguin() {
  const lit = (at, half, round, coat, o) => ({ at, half, round, coat, glow: 0.5, rough: 0.2, ...o });
  const [ink, white, beak] = [[0.03, 0.07, 0.34], [0.95, 0.9, 0.8], GLOW.orange];
  return new Puppet(
    { body: [null, [0, 0.5, 0]], wl: ['body', [-0.36, 0.2, 0]], wr: ['body', [0.36, 0.2, 0]] },
    [
      ['body', lit([0, 0.1, 0], [0.38, 0.56, 0.34], 0.33, ink)],
      ['body', lit([0, 0, 0.12], [0.29, 0.42, 0.26], 0.25, white)],
      ['body', { ...lit([-0.13, 0.42, 0.33], [0.045, 0.06, 0.02], 0.02, white), kind: 'light', glow: 3 }],
      ['body', { ...lit([0.13, 0.42, 0.33], [0.045, 0.06, 0.02], 0.02, white), kind: 'light', glow: 3 }],
      ['body', lit([0, 0.3, 0.4], [0.09, 0.05, 0.1], 0.04, beak, { glow: 1.6 })],
      ['wl', lit([-0.05, -0.2, 0], [0.05, 0.26, 0.14], 0.045, ink)],
      ['wr', lit([0.05, -0.2, 0], [0.05, 0.26, 0.14], 0.045, ink)],
      ['body', lit([-0.17, -0.48, 0.12], [0.13, 0.05, 0.19], 0.045, beak)],
      ['body', lit([0.17, -0.48, 0.12], [0.13, 0.05, 0.19], 0.045, beak)],
    ],
    1.5,
  );
}

/* ---- the telephone, the bomb on it and the fuse box ---- */
function island() {
  const b = bench(ISLAND.at, ISLAND.face);
  const keys = [];
  const fuses = [];
  // the telephone
  const [px, pz] = [7.4, -0.6];
  const t = -0.24;
  b.box([0.9, 0.16, 0.3], [9.6, 0.16, 4.6], PAINT.night, { rough: 0.14, round: 0.1 });
  b.can([px, 1.7, pz - 0.3], [0.42, 1.6, 0.42], PAINT.steel, { kind: 'metal', rough: 0.3 });
  b.box([px, 5.3, pz], [1.7, 2.5, 0.75], PAINT.night, { round: 0.2, rough: 0.3, turn: [0, t, 0] });
  const face = bench(b.world([px, 5.3, pz]), ISLAND.face + t);
  face.box([0, 0, 0.78], [1.5, 2.3, 0.08], PAINT.steel, { kind: 'metal', rough: 0.34, round: 0.07 });
  face.box([0.42, 1.72, 0.88], [0.86, 0.3, 0.05], GLOW.cyan, { kind: 'light', glow: 1.3, round: 0.04 });
  for (let i = 0; i < 12; i++)
    keys.push(
      face.box(
        [0.42 + ((i % 3) - 1) * 0.52, 0.98 - Math.floor(i / 3) * 0.47, 0.9],
        [0.19, 0.17, 0.07],
        GLOW.ivory,
        { kind: 'light', glow: 0.75, round: 0.05 },
      ),
    );
  // the receiver, on its hook
  face.box([-1.0, 0.4, 1.12], [0.17, 1.0, 0.15], PAINT.black, { round: 0.14, rough: 0.2 });
  for (const y of [1.3, -0.5])
    face.can([-1.0, y, 1.0], [0.36, 0.2, 0.36], PAINT.black, {
      round: 0.1,
      rough: 0.2,
      turn: [Math.PI / 2, 0, 0],
    });
  face.line(sag([-1.0, -0.8, 1.05], [-0.4, -2.3, 0.6], 0.9, 12), 0.07, PAINT.steel, {
    kind: 'metal',
    glow: 0,
    rough: 0.3,
  });
  // two wings of lit acrylic and a roof keep the rain off
  for (const x of [-1.95, 1.95])
    face.box([x, 0.35, 0.75], [0.09, 2.9, 1.35], GLOW.cyan, { kind: 'lit', round: 0.05, glow: 0.7 });
  face.box([0, 3.35, 0.75], [2.1, 0.1, 1.45], GLOW.cyan, { kind: 'lit', round: 0.05, glow: 0.7 });
  // the studio's bomb: a sticker on the lower half
  const s = bench(face.world([0.42, -1.42, 0.88]), ISLAND.face + t);
  const flat = { turn: [Math.PI / 2, 0, 0], round: 0.02, rough: 0.35 };
  s.can([0, 0, 0], [0.88, 0.04, 0.88], PAINT.ivory, flat);
  s.can([0, 0, 0.05], [0.78, 0.04, 0.78], PAINT.orange, { ...flat, glow: 0.35 });
  s.box([-0.08, -0.08, 0.16], [0.46, 0.46, 0.16], PAINT.black, { round: 0.159, rough: 0.12 });
  s.box([-0.08, -0.08, 0.2], [0.43, 0.43, 0.2], PAINT.black, { round: 0.199, rough: 0.12 });
  s.box([0.27, 0.27, 0.2], [0.15, 0.12, 0.1], PAINT.black, { round: 0.04, rough: 0.2, turn: [0, 0, -0.78] });
  s.line(
    [
      [-0.3, 0.16, 0.42],
      [-0.12, 0.06, 0.45],
      [-0.16, -0.12, 0.45],
      [0.06, -0.24, 0.42],
    ],
    0.028,
    GLOW.ivory,
    { glow: 1 },
  );
  s.line(
    [
      [0.34, 0.34, 0.24],
      [0.44, 0.5, 0.26],
      [0.58, 0.5, 0.26],
    ],
    0.035,
    PAINT.ivory,
    { kind: 'paint', glow: 0 },
  );
  const spark = [0, 1, 2].map((i) =>
    s.box([0.62, 0.52, 0.28], [0.035, 0.19, 0.03], GLOW.ivory, {
      kind: 'light',
      glow: 2,
      round: 0.02,
      turn: [0, 0, (i * Math.PI) / 3],
    }),
  );
  // the fuse box, open, with his mug on top of it
  const [cx, cz, ct] = [1.7, -0.9, -0.72];
  const c = bench(b.world([cx, 0.32, cz]), ISLAND.face + ct);
  c.box([0, 2.5, -0.85], [1.7, 2.5, 0.12], PAINT.violet, { round: 0.06 });
  for (const x of [-1.62, 1.62]) c.box([x, 2.5, 0], [0.1, 2.5, 0.95], PAINT.violet, { round: 0.06 });
  for (const y of [0.1, 4.92]) c.box([0, y, 0], [1.74, 0.12, 0.97], PAINT.violet, { round: 0.06 });
  c.box([2.35, 2.5, 1.72], [0.07, 2.45, 0.92], PAINT.violet, { round: 0.05, turn: [0, 0.68, 0] });
  const r = rng(4);
  for (let row = 0; row < 5; row++) {
    c.box([0, 0.85 + row * 0.9, -0.66], [1.45, 0.06, 0.1], PAINT.steel, { kind: 'metal', round: 0.03 });
    for (let i = 0; i < 7; i++)
      fuses.push(
        c.box(
          [-1.26 + i * 0.42, 1.12 + row * 0.9, -0.62],
          [0.1, 0.24, 0.1],
          [GLOW.green, GLOW.amber, GLOW.cyan][Math.floor(r() * 3)],
          { kind: 'light', glow: 1.4, round: 0.07 },
        ),
      );
  }
  const cables = [
    [-1.2, 4.6, GLOW.orange],
    [-0.4, 3.5, GLOW.cyan],
    [0.5, 2.6, GLOW.green],
  ].map(([x, y, hue], i) =>
    c.line(sag([x, y, -0.4], [-1.9 + i * 0.7, 0.1, 2.0 + i * 0.4], 0.5, 9), 0.075, hue, { glow: 0.7 }),
  );
  const cup = bench(c.world([-0.35, 5.04, 0.1]), ISLAND.face + 0.5);
  const brew = mug(cup, [0, 0, 0], 1.15);
  const parts = [...b.parts, ...face.parts, ...s.parts, ...c.parts, ...cup.parts];
  const lamps = [
    {
      at: c.world([0, 2.6, -0.5]),
      u: [Math.cos(ISLAND.face + ct) * 1.3, 0, -Math.sin(ISLAND.face + ct) * 1.3],
      v: [0, 1.9, 0],
      hue: [1.0, 1.2, 0.55],
      both: true,
    },
    { at: b.world([px, 7.6, pz + 1.6]), u: [1.4, 0, 0], v: [0, 0, 1], hue: [0.15, 1.5, 2.5], both: true },
    { at: b.world([-8, 13, 9]), u: [4, 0, 1], v: [0, 3, 0], hue: [0.75, 0.34, 0.85], both: true },
    { at: b.world([14, 9, 7]), u: [1.5, 0, 3], v: [0, 3, 0], hue: [1.2, 0.42, 0.12], both: true },
  ];
  const shades = [
    { at: b.world([px, 5.3, pz]), half: [1.7, 2.5, 0.75], turn: ISLAND.face + t },
    { at: b.world([px, 1.6, pz - 0.3]), half: [0.42, 1.6, 0.42] },
    { at: c.world([0, 2.5, -0.85]), half: [1.7, 2.5, 0.12], turn: ISLAND.face + ct },
    { at: c.world([1.62, 2.5, 0]), half: [0.1, 2.5, 0.95], turn: ISLAND.face + ct },
    { at: c.world([-1.62, 2.5, 0]), half: [0.1, 2.5, 0.95], turn: ISLAND.face + ct },
    { at: c.world([0, 4.92, 0]), half: [1.74, 0.12, 0.97], turn: ISLAND.face + ct },
    { at: b.world([0.9, 0.16, 0.3]), half: [9.6, 0.16, 4.6], turn: ISLAND.face },
  ];
  return {
    parts,
    lamps,
    shades,
    keys,
    fuses,
    cables,
    spark,
    brew,
    bench: b,
    cup: cup.world([0, 1.1, 0]),
    bomb: s.world([0, 0, 0]),
    pad: face.world([0.42, 0.2, 0.9]),
    number: (i) => face.world([0.42 + ((i % 3) - 1) * 0.52, 0.98 - Math.floor(i / 3) * 0.47, 0.9]),
  };
}

export class Corner {
  constructor({ model, play, two, signal }) {
    Object.assign(this, { play, two });
    // Only the island at the head of the avenue has a bench and fuse.
    // Put the letter game there without reordering the visitor's menu.
    this.street = speller ? [speller, ...list.filter((app) => app !== speller)] : list;
    this.shows = this.street.map((app, n) => new Show(app, n, model));
    this.set = island();
    this.ground = model(this.set.parts.length + 14, lights(this.set.lamps, this.set.shades));
    this.tiles = new Tiles(model, two() ? 3.4 : 4.9);
    this.fizz = guest === 'fizz' && tiles.length ? penguin() : null;
    this.botch = new Botch(2.9);
    this.dog = new Fetch(3.1, [0, 0, 0, 0]);
    this.cast = model(175);
    this.spacing = NEXT;
    this.app = 0; // which one is shown
    this.along = 0; // how far down the street we are, in apps
    this.fly = null;
    this.shown = +!!speller; // the letters, 0 when another app is on
    this.fire = 0; // seconds since the fuse was lit, 0 when it is not
    this.blast = [this.set.bomb[0], this.set.bomb[2], -100, 0];
    this.last = -1; // the key that was pressed
    this.press = 0;
    this.poke = 0;
    this.t = 0;
    this.snap = false;
    this.action = document.querySelector('.fire');
    this.action?.addEventListener('click', () => this.light(), { signal });
  }
  get bench() {
    return !this.app && !!speller;
  }
  // On a narrow street Botch and Fetch ride a high maintenance platform
  // alongside the neon. In the wide shot they are down by the telephone.
  spot(who, along) {
    if (this.high) {
      const side = smooth(0, 1, Math.abs(along));
      const x = (who === 'dog' ? -8.1 : -4.1) + side * 12.2;
      const p = this.set.bench.world([x, 7.25, 0.2]);
      p[2] -= along * NEXT;
      return p;
    }
    const at = this.set.bench.world(who === 'dog' ? [-5.6, 0.3, 1.3] : [-1.5, 0.3, 0.9]);
    return [at[0], at[1] * clamp(1 - along * 8), at[2] - along * NEXT];
  }
  // The avenue is already built. Only the position of the camera and the lit tubes change.
  go(index, snap = false, force = false) {
    const n = this.street.indexOf(list[index]);
    if (n < 0 || (!force && n === this.app)) return;
    this.app = n;
    if (this.action) this.action.textContent = n || !tiles.length ? 'Pulse the sign' : 'Light the fuse';
    this.snap = snap;
    this.fly = null;
    this.fire = this.jolt = 0;
    this.blast[2] = -100;
    this.blast[3] = 0;
    this.long = false;
    this.tiles.room = this.two() ? 3.4 : 4.9;
    this.tiles.reset();
    if (snap) {
      if (this.bench) this.tiles.settle(false);
      this.along = n;
      this.shown = +this.bench;
      this.dog.face = ISLAND.face + 0.35;
      this.botch.face = ISLAND.face + 0.12;
      this.shows.forEach((s, i) => s.tick(0, i === n, this.t, true));
      return;
    }
    this.fly = {
      from: this.along,
      to: n,
      k: 0,
      secs: FLY * (1 + 0.11 * Math.min(3, Math.abs(n - this.along) - 1)),
    };
    this.play('swap');
    this.play('slide', { wait: 0.04, gain: 0.56 });
  }
  light() {
    if (this.app || !tiles.length) {
      this.shows[this.app]?.ring(this.snap);
      this.botch.does = 'wave';
      this.dog.joy = 1.5;
      this.poke = 1.3;
      this.play('dial', { n: this.app });
      return;
    }
    if (this.snap) {
      this.long = !this.long;
      this.tiles.settle(this.long);
      this.shows[this.app].ring(true);
      this.poke = this.botch.joy = this.dog.joy = 1.9;
      this.botch.does = this.long ? 'cheer' : 'work';
      this.dog.does = this.long ? 'bow' : 'sit';
      if (this.action) this.action.textContent = this.long ? 'Set it back' : 'Light the fuse';
      this.play(this.long ? 'bang' : 'dial', { n: 0 });
      return;
    }
    if (this.fire) return;
    this.tiles.reset();
    this.fire = 0.001;
    this.play('fuse');
    this.botch.does = 'duck';
    this.dog.does = 'bow';
  }
  dial(n) {
    this.last = n;
    this.press = 1;
    this.play('dial', { n });
    this.botch.look = [0.9, 0.1];
    this.poke = 1.2;
  }
  // which of the things here is under this point of the window? `on(p)` gives a point of the city in dots of the page
  touch(x, y, on) {
    const near = (p, r) => touches(on, x, y, p, r);
    if ((this.app || !tiles.length) && near([X, 25.5, Z - this.app * NEXT], 9)) {
      this.light();
    } else if (!this.app && near(this.set.bomb, 0.95) && tiles.length) this.light();
    else if (this.bench && near(this.set.pad, 1.2)) {
      let best = 0;
      let far = 1e9;
      for (let i = 0; i < 12; i++) {
        const q = on(this.set.number(i));
        const d = q ? Math.hypot(q[0] - x, q[1] - y) : 1e9;
        if (d < far) [best, far] = [i, d];
      }
      this.dial(best);
    } else if (near([this.botch.at[0], this.botch.at[1] + 2.9, this.botch.at[2]], 2.6)) {
      this.botch.does = 'wave';
      this.botch.joy = 1.8;
      this.poke = 1.8;
      this.play('hello');
    } else if (near([this.dog.at[0], this.dog.at[1] + 2.4, this.dog.at[2]], 2.2)) {
      this.dog.joy = 2;
      this.dog.paw = true;
      this.poke = 1.8;
      this.play('bark');
    } else return false;
    return true;
  }
  tick(dt, clock, ride) {
    this.t += dt;
    const near = Math.abs(ride.u - STOP) < 0.68;
    this.high = near && this.two();
    if (near) this.tiles.room = this.high ? 3.4 : 4.9;
    this.move(dt);
    ride.shift = -this.along * NEXT * smooth(0.55, 0.12, Math.abs(ride.u - STOP));
    this.burn(dt);
    this.uniforms = { uBlast: this.blast };
    this.models = [];
    this.pools = [];
    if (!near) return;
    this.poke = Math.max(0, this.poke - dt);
    this.press = Math.max(0, this.press - dt * 3);
    const { set, botch, dog } = this;
    const home = !this.fly && this.bench;
    if (!this.bench) this.shown = 0;
    else
      this.shown +=
        ((home || (this.fly && this.fly.to === 0 && this.fly.k > 0.6) ? 1 : 0) - this.shown) *
        (1 - Math.exp(-dt * 7));

    if (!this.fire && !this.fly && !this.poke) {
      botch.does = home ? 'work' : 'stand';
      dog.does = 'sit';
      dog.paw = false;
    }
    const eye = ride.pose.eye;
    if (!this.poke || botch.does === 'wave')
      botch.look = home && botch.t % 7 < 3.6 && !this.fire ? [0.1, 0.05] : towards(botch, eye);
    dog.look = this.poke && this.press ? towards(dog, set.pad) : towards(dog, eye);
    botch.tick(dt);
    dog.tick(dt);
    this.dress(dt);
    if (this.shown > 0.01) this.tiles.tick(dt, this.shown);
    this.shows.forEach((s, i) =>
      s.tick(dt, i === Math.round(this.along) && !(this.fly && this.fly.k < 0.28), this.t, this.snap),
    );
    this.models = [
      ...this.shows
        .filter((s, i) => (i || !this.app) && Math.abs(s.at[2] - (Z - this.along * NEXT)) < NEXT * 1.6)
        .map((s) => ({ group: s.group, at: s.at, wide: 9 })),
      ...(this.bench ? [{ group: this.ground, at: ISLAND.at, wide: 6 }] : []),
      { group: this.cast, at: botch.at, wide: 7 },
      ...(this.shown > 0.02 && tiles.length
        ? [{ group: this.tiles.group, at: set.bench.world([1, 0, -5]), wide: 0 }]
        : []),
    ];
    const now = this.shows[Math.round(this.along)];
    this.pools = [
      { x: ISLAND.at[0], z: ISLAND.at[2] + 3, wide: 9, hue: [0.05, 0.09, 0.1] },
      ...(now
        ? [{ x: now.at[0] + 6, z: now.at[2] + 8, wide: 17, hue: now.hue.map((h) => h * 0.22 * now.lit) }]
        : []),
    ];
  }
  move(dt) {
    const { fly, botch, dog } = this;
    if (fly) {
      fly.k = Math.min(1, fly.k + dt / fly.secs);
      this.along = fly.from + (fly.to - fly.from) * smooth(0, 1, fly.k);
      const way = fly.to > fly.from ? Math.PI : 0;
      dog.does = 'run';
      dog.speed = 60;
      botch.does = 'ride';
      dog.face += (way - dog.face) * (1 - Math.exp(-dt * 12));
      botch.face += (way * 0.7 - botch.face) * (1 - Math.exp(-dt * 12));
      if (fly.k === 1) {
        this.fly = null;
        dog.joy = 1.6;
        this.poke = 1.4;
        dog.does = 'sit';
        botch.does = this.app ? 'wave' : 'work';
        this.play('bark', { gain: 0.6 });
      }
    } else {
      const ease = 1 - Math.exp(-dt * 6);
      const work = this.app === 0 && !this.poke && !this.fire;
      dog.face += (ISLAND.face + 0.35 - dog.face) * ease;
      botch.face += (ISLAND.face + (work ? 0.95 : 0.1) - botch.face) * ease;
    }
    // each goes a little ahead of the other, and neither quite in a straight line
    const lead = fly ? Math.sin(fly.k * Math.PI) * 0.12 * Math.sign(fly.to - fly.from) : 0;
    dog.at = this.spot('dog', this.along + lead);
    botch.at = this.spot('bot', this.along + lead * 0.4);
    if (fly) botch.at[0] += Math.sin(fly.k * Math.PI) * 5;
  }
  burn(dt) {
    if (!this.fire) return;
    const was = this.fire;
    this.fire += dt;
    if (was < FUSE && this.fire >= FUSE) {
      this.tiles.bang();
      this.play('bang');
      this.jolt = 1;
    }
    const after = this.fire - FUSE;
    this.blast = [
      this.set.bomb[0],
      this.set.bomb[2],
      after > 0 ? after * SPREAD : -100,
      after > 0 ? smooth(GONE + 300, GONE - 200, after * SPREAD) : 0,
    ];
    if (after > 0.75 && this.botch.does === 'duck') {
      this.botch.does = 'cheer';
      this.botch.joy = 2.6;
      this.dog.joy = 2.6;
      this.dog.does = 'sit';
      this.play('hello', { gain: 0.8 });
    }
    if (after * SPREAD > GONE + 300) {
      this.fire = 0;
      this.blast = [0, 0, -100, 0];
    }
  }
  // the moving parts of the corner, and everybody in it
  dress(dt) {
    const { set, botch, dog, t } = this;
    this.jolt = Math.max(0, (this.jolt ?? 0) - dt * 0.9);
    set.keys.forEach((k, i) => (k.glow = 0.75 + (i === this.last ? 5 * this.press : 0)));
    set.fuses.forEach(
      (f, i) =>
        (f.glow =
          0.5 +
          1.3 * smooth(0.2, 0.8, 0.5 + 0.5 * Math.sin(t * (0.8 + (i % 5) * 0.3) + i * 1.9)) +
          (this.fire > FUSE ? 2.5 * this.jolt : 0)),
    );
    set.cables.forEach((c, n) =>
      c.forEach(
        (p, i) => (p.glow = 0.35 + 1.9 * Math.exp(-4 * ((i / c.length - t * 0.55 - n * 0.37) % 1) ** 2 * 3)),
      ),
    );
    const burning = this.fire && this.fire < FUSE ? this.fire / FUSE : 0;
    for (const p of set.spark) {
      p.glow = 1.6 + burning * 9;
      p.half = [0.035 * (1 + burning), 0.19 * (1 + burning * 1.5), 0.03];
    }
    for (const p of set.brew)
      p.m = [
        ...(p.home ??= p.m).slice(0, 10),
        p.home[10] + 0.9 * Math.abs(Math.sin(this.jolt * 9)) * this.jolt,
        p.home[11],
      ];
    if (this.bench) this.ground.set([...set.parts, ...this.steam()]);

    const parts = [...botch.parts(), ...dog.parts()];
    // the spare fuse, held very carefully
    const [a, b] = [dog.point('head', [-0.36, -0.17, 0.47]), dog.point('head', [0.36, -0.17, 0.47])];
    const held = rod(a, b);
    if (this.bench)
      parts.push({
        m: held.m,
        half: [0.13, held.long, 0.13],
        round: 0.12,
        coat: GLOW.green,
        kind: 'light',
        glow: 1.9,
      });
    if (this.high) {
      const x = (botch.at[0] + dog.at[0]) * 0.5,
        z = (botch.at[2] + dog.at[2]) * 0.5;
      const axis = [0, ISLAND.face, 0];
      const span = Math.max(4.1, Math.hypot(botch.at[0] - dog.at[0], botch.at[2] - dog.at[2]) * 0.5 + 1.85);
      parts.push(
        { m: place([x, 7, z], axis), half: [span, 0.27, 1.7], round: 0.14, kind: 'metal', coat: PAINT.steel },
        {
          m: place([x, 6.61, z], axis),
          half: [span - 0.48, 0.11, 1.62],
          round: 0.09,
          kind: 'light',
          coat: this.shows[this.app]?.hue ?? GLOW.cyan,
          glow: 2.8,
        },
      );
    }
    if (this.fly) {
      const m = place([botch.at[0], 0.45 + (this.high ? 7.25 : 0), botch.at[2]], [0, botch.face, 0]);
      parts.push({
        m: times(m, ORIGIN),
        half: [0.62, 0.07, 1.7],
        round: 0.06,
        coat: GLOW.red,
        kind: 'lit',
        glow: 1.2,
      });
      for (const [x, z] of [
        [-0.4, -1.1],
        [0.4, -1.1],
        [-0.4, 1.1],
        [0.4, 1.1],
      ])
        parts.push({
          m: times(m, place([x, -0.22, z])),
          half: [0.12, 0.16, 0.16],
          round: 0.11,
          coat: GLOW.green,
          kind: 'light',
          glow: 1.6,
        });
    }
    if (this.fizz && this.shown > 0.3) {
      const seat = this.tiles.all.filter((q) => q.here > 0.9).at(-1);
      const to = seat
        ? times(this.tiles.base, place([seat.at[0], seat.at[1] + TILE * this.tiles.size, seat.at[2]])).slice(
            9,
          )
        : null;
      if (to) {
        const f = this.fizz;
        const d = to.map((v, i) => v - f.at[i]);
        const far = Math.hypot(d[0], d[2]);
        f.at = f.at.map((v, i) => v + d[i] * (1 - Math.exp(-dt * (far > 30 ? 99 : 7))));
        f.at[1] = Math.max(f.at[1], to[1]) + (far > 0.4 && far < 30 ? 0.12 : 0);
        f.face = ISLAND.face;
        const flap = far > 0.4 || this.fire ? 1.6 + 0.7 * Math.sin(t * 24) : 0.15 + 0.1 * Math.sin(t * 2.2);
        f.aim({ body: [0, 0, 0.06 * Math.sin(t * 2.2)], wl: [0, 0, -flap], wr: [0, 0, flap] }, dt, 14);
        parts.push(...f.parts());
      }
    }
    this.cast.set(parts);
  }
  steam() {
    const [x, y, z] = this.set.cup;
    return Array.from({ length: 6 }, (_, i) => {
      const k = (this.t * 0.32 + i / 6) % 1;
      const at = (q) => [x + 0.35 * Math.sin(q * 5 + this.t * 0.9 + (i % 2) * 2) * q, y + q * 2.7, z];
      const { m, long } = rod(at(k), at(k + 0.13));
      return {
        m,
        half: [0.09 + k * 0.12, long, 0.09],
        round: 0.08,
        coat: [0.8, 0.75, 0.9],
        kind: 'light',
        glow: 0.16 * Math.sin(k * Math.PI),
        rough: -1,
      };
    });
  }
}
