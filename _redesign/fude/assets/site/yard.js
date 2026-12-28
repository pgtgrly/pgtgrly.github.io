/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's yard. A cracked bomb hangs in front of its orange drum like a bell that nobody should ring; letters hang on a line to dry; a big sheet stands ready for a painting.
// Light the fuse and the bang throws ink over the whole picture. When the ink has run off, everything it hit has been painted.
import {
  BODY,
  BROAD,
  DAB,
  DISC,
  FACES,
  GROWS,
  HUSH,
  LINE,
  SUMI,
  SWAYS,
  SWELL,
  Strokes,
  TAPER,
  TRAIL,
  pigment,
} from './brush.js';
import { dice, mix, smooth } from './chance.js';
import { PAPER, from, panel } from './farm.js';
import { GLYPH } from './kit/strokes.js';
import { loops } from './marks.js';
import { AWAKE, LATER } from './wake.js';
import { tiles } from './speller.js';

const ORANGE = pigment('#ff5a1f');
const IVORY = pigment('#f4f0e6');
const INK = pigment('#111215', 1.2);
const WOOD = pigment('#7b4f35');
const HUES = ['#d5644a', '#2d6fa3', '#2f7a5c', '#e3a23c', '#8a5a9c'].map((h) => pigment(h));
const FUSE = 1.5; // seconds
const BANG = 3.4; // until the ink has run off

export class Yard {
  constructor({ at, turn, small }) {
    Object.assign(this, {
      at,
      turn,
      small,
      app: null,
      shown: 1,
      fuse: 0,
      blast: 0,
      bangs: 0,
      soot: 0,
      shake: 0,
    });
    this.P = from(at, turn);
    this.blots = [];
    this.print = new Strokes(24);
    this.spelt = false; // whether the second word is on the line
    // the letters hang between two poles, the bomb and the sheet stand under them
    this.span = small ? 11.5 : 15.5;
    this.board = small ? { x: -3.1, w: 5.4, h: 6 } : { x: -3.9, w: 6.4, h: 6.6 };
    this.bomb = small ? { x: 3.2, y: 3.7, r: 1.55 } : { x: 4.1, y: 4, r: 1.85 };
  }
  get busy() {
    return this.fuse > 0 || this.blast > 0;
  }
  // what stays: the frame, the drum, poles, brushes in a jar, and flowers that only the bang brings out
  build(pad, solid) {
    const roll = dice(14);
    const { P, bomb, board, span, at } = this;
    const o = { at: [at[0], at[2]], asleep: 0.8 };
    const line = (places, more) =>
      pad.put(places, { ...o, w: 0.07, tone: 1.35, load: 1.05, seed: roll(), ...more });
    const pole = (x, z, high, w) => {
      line([P(x, high, z), P(x, high / 2, z), P(x, 0, z)], {
        w,
        kind: BROAD,
        dye: WOOD,
        tone: 1.7,
        asleep: 0.95,
      });
      line([P(x + w, high, z), P(x + w, 0, z)], { w: w * 0.3 });
    };
    // the frame of the bomb
    const [l, r, high] = [bomb.x - bomb.r * 2.15, bomb.x + bomb.r * 2.15, bomb.y + bomb.r * 2.1];
    for (const x of [l, r]) {
      pole(x, 0, high, 0.17);
      line([P(x, 1.6, 0), P(x + (x < bomb.x ? -1 : 1) * 0.9, 0, 0.4)], { w: 0.12, kind: BROAD, tone: 1.4 });
    }
    line([P(l - 0.7, high, 0), P(bomb.x, high + 0.06, 0), P(r + 0.7, high, 0)], {
      w: 0.2,
      kind: BROAD,
      tone: 1.6,
      dye: WOOD,
    });
    line([P(l - 0.7, high + 0.2, 0), P(bomb.x, high + 0.26, 0), P(r + 0.7, high + 0.2, 0)], { w: 0.06 });
    // behind it the drum: orange in an ivory ring
    const middle = [bomb.x, bomb.y, -0.6];
    const disc = (r2, dye, id, more) => {
      const c = P(...middle).slice(0, 3);
      pad.put(
        [
          [-r2, 0, 0],
          [r2, 0, 0],
        ],
        {
          ...o,
          pivot: c,
          w: r2,
          kind: DISC,
          flags: BODY | HUSH | FACES,
          dye,
          load: 1.6,
          id,
          seed: 0.3,
          ...more,
        },
      );
      for (const [a0, a1, w] of [
        [0.3, 3.6, 0.075],
        [3.4, 6.7, 0.1],
      ])
        pad.put(
          Array.from({ length: 8 }, (_, i) => {
            const a = mix(a0, a1, i / 7);
            return [Math.cos(a) * r2, Math.sin(a) * r2, 0.1];
          }),
          { ...o, pivot: c, w, flags: FACES, tone: 1.4, load: 1.1, seed: roll() },
        );
    };
    disc(bomb.r * 1.86, IVORY, 100);
    middle[2] += 0.42; // the bigger disc is lifted further off the paper
    disc(bomb.r * 1.58, ORANGE, 104, { tone: 0.95 });
    // the big sheet in its frame
    const [x0, x1, y0, y1, z] = [board.x - board.w / 2, board.x + board.w / 2, 0.9, 0.9 + board.h, 0.2];
    panel(
      solid,
      [P(x0, y1, z), P(x1, y1, z), P(x1, y0, z), P(x0, y0, z)].map((p) => p.slice(0, 3)),
      PAPER,
      0.44,
      0.02,
      at,
    );
    for (const [a, b] of [
      [
        [x0, y1],
        [x1, y1],
      ],
      [
        [x0, y0],
        [x1, y0],
      ],
      [
        [x0, y1 + 0.2],
        [x0, 0],
      ],
      [
        [x1, y1 + 0.2],
        [x1, 0],
      ],
    ])
      line([P(...a, z), P((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z), P(...b, z)], {
        w: 0.13,
        tone: 1.6,
        dye: WOOD,
      });
    // two poles for the line of letters
    const top = this.top();
    for (const s of [-1, 1]) pole(this.mid() + (s * span) / 2, -1.2, top + 0.5, 0.13);
    // a jar of brushes and a pot of ink
    const jar = [this.mid() - span / 2 - 1.2, 0, 1.4];
    pad.put([P(jar[0], 1.05, jar[2]), P(jar[0], 0.1, jar[2])], {
      ...o,
      w: 0.5,
      kind: BROAD,
      flags: BODY | HUSH,
      dye: HUES[1],
      tone: 0.8,
      load: 1.5,
      id: 210,
    });
    line(
      [
        P(jar[0] - 0.5, 1.1, jar[2]),
        P(jar[0] - 0.48, 0.1, jar[2]),
        P(jar[0], 0, jar[2]),
        P(jar[0] + 0.5, 0.12, jar[2]),
        P(jar[0] + 0.52, 1.1, jar[2]),
      ],
      { w: 0.07 },
    );
    line([P(jar[0] - 0.5, 1.1, jar[2]), P(jar[0], 1, jar[2] + 0.1), P(jar[0] + 0.52, 1.1, jar[2])], {
      w: 0.05,
    });
    for (let i = 0; i < 5; i++) {
      const [x, lean] = [jar[0] - 0.3 + i * 0.15, (i - 2) * 0.22];
      line([P(x, 1.1, jar[2] - 0.1), P(x + lean, 2.3 + (i % 2) * 0.4, jar[2] - 0.1)], {
        w: 0.05,
        dye: WOOD,
        short: true,
      });
      line(
        [
          P(x + lean, 2.3 + (i % 2) * 0.4, jar[2] - 0.1),
          P(x + lean * 1.4, 2.95 + (i % 2) * 0.4, jar[2] - 0.1),
        ],
        { w: 0.13, kind: SWELL, dye: i % 2 ? HUES[i % 5] : undefined, short: true, tone: 1.5 },
      );
    }
    // what the bang leaves on the ground: poppies and grass that were not there before
    for (let i = 0; i < 90; i++) {
      const [x, y, z2] = [roll.in(-13, 13), 0, roll.in(-7, 9)];
      if (this.stands().some((s) => Math.abs(s[0] - x) < 2.5 && z2 > s[1] - 1)) continue; // nobody looks through flowers
      const root = P(x, y, z2).slice(0, 3);
      const h = roll.in(0.7, 1.7);
      const bend = roll.in(-0.3, 0.3);
      const later = {
        at: LATER,
        turn: roll.in(0, 0.9),
        flags: GROWS | FACES | SWAYS,
        pivot: root,
        short: true,
        seed: roll(),
      };
      const [tx, ty] = [bend * h, h];
      pad.put(
        [
          [0, 0, 0],
          [bend * h * 0.3, h * 0.6, 0],
          [tx, ty, 0],
        ],
        { ...later, w: 0.035, dye: HUES[2], tone: 1.3, kind: LINE },
      );
      const dye = HUES[i % HUES.length];
      for (let k = 0; k < 4; k++) {
        const a = roll.in(0.2, 2.9);
        pad.put(
          [
            [tx, ty, 0.05],
            [tx + Math.cos(a) * 0.36, ty + Math.sin(a) * 0.36, 0.05],
          ],
          { ...later, w: 0.2, dye, tone: roll.in(0.7, 1.1), kind: DAB, load: 1.4, seed: roll() },
        );
      }
      pad.put(
        [
          [tx, ty + 0.1, 0.2],
          [tx + 0.03, ty + 0.16, 0.2],
        ],
        { ...later, w: 0.06, kind: DAB, tone: 1.6, load: 1.5 },
      );
    }
  }
  top = () => this.bomb.y + this.bomb.r * 2.1 + (this.small ? 2.7 : 2.9);
  mid = () => (this.small ? 0.1 : 0.4);
  // press: the fuse burns, then the bang
  light() {
    if (this.busy) return false;
    this.fuse = 1e-4;
    return true;
  }
  show(app, d) {
    this.app = app;
    this.print.clear();
    this.shown = 0.15;
    this.fuse = this.blast = this.soot = 0;
    this.blots.length = 0;
    this.way = d;
  }
  tick(dt, on) {
    this.shown = Math.min(1, this.shown + dt / 0.56);
    this.soot = Math.max(0, this.soot - dt / 6);
    if (this.fuse > 0 && (this.fuse += dt / FUSE) >= 1) {
      this.fuse = 0;
      this.blast = 1e-4;
      this.bangs++;
      this.spelt = !this.spelt;
      this.soot = 1;
      this.throw();
      on.bang();
    }
    if (this.blast > 0 && (this.blast += dt / BANG) >= 1) this.blast = 0;
  }
  // ink in all directions: blots that land on the sheet itself, long ones pointing away from the bomb
  throw() {
    const roll = dice(100 + this.bangs);
    this.blots = Array.from({ length: 64 }, (_, i) => {
      const a = i * 2.399 + roll.in(-0.3, 0.3);
      const far = 0.1 + 1.35 * Math.sqrt((i + 0.5) / 64);
      const big = roll() < 0.3;
      return {
        a,
        far,
        wide: (big ? roll.in(0.05, 0.13) : roll.in(0.012, 0.06)) * (1 - far * 0.25),
        long: big ? roll.in(0.02, 0.1) : roll.in(0.05, 0.34),
        spikes: big
          ? Array.from({ length: 13 }, (_, i) => [
              i * 0.48 + roll.in(-0.2, 0.2),
              1 + roll.in(0.25, 1) ** 3,
              roll.in(0.07, 0.24),
            ])
          : [],
        late: far * 0.05,
        runs: roll() < 0.4 ? roll.in(0.1, 0.42) : 0,
        seed: roll(),
      };
    });
  }
  drawBlots(pad, view) {
    const t = this.blast * BANG;
    if (!t || t > BANG) return;
    const near = 5;
    const c = this.P(this.bomb.x, this.bomb.y, 1);
    const back = (p) => p.map((v, k) => v - view.at[k]);
    const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    const to = back(c);
    const deep = -dot(to, view.back);
    const [cx, cy] = [(dot(to, view.right) / deep) * near, (dot(to, view.up) / deep) * near];
    const pivot = view.at.map((v, k) => v - view.back[k] * near);
    const half = (view.high / view.focal) * near * 0.62; // most of the way from the middle of the sheet to its edge
    const left = 1 - smooth(0.9, BANG - 0.2, t);
    for (const b of this.blots) {
      const out = smooth(b.late, b.late + 0.2, t);
      if (!out) continue;
      const [ux, uy] = [Math.cos(b.a), Math.sin(b.a)];
      const [r0, r1] = [half * b.far * out * 1.5, half * (b.far + b.long * 1.6) * out * 1.5];
      const [x, y] = [cx + ux * r1, cy + uy * r1];
      const o = {
        at: AWAKE,
        pivot,
        flags: FACES,
        tone: 1.9 * left,
        load: 1.25 - t * 0.2,
        dye: INK,
        seed: b.seed,
      };
      pad.put(
        [
          [cx + ux * r0, cy + uy * r0, 0, 0.25],
          [x, y, 0, 1],
        ],
        { ...o, load: 0.55, w: b.wide * half * 0.5, kind: SWELL },
      );
      pad.put(
        [
          [x - b.wide * half, y, 0],
          [x + b.wide * half, y, 0],
        ],
        { ...o, w: b.wide * half * 0.94, kind: DISC },
      );
      // the rim of a big one bursts into points, most of them the way it was flying, and small drops fly on
      for (const [turn, far, wide] of b.spikes) {
        const [vx, vy] = [Math.cos(turn) + ux * 0.35, Math.sin(turn) + uy * 0.35];
        const size = b.wide * half;
        const tip = [x + vx * size * far, y + vy * size * far, 0, 0.2];
        pad.put(
          [
            [x + vx * size * 0.4, y + vy * size * 0.4, 0, 1.5],
            [mix(x, tip[0], 0.75), mix(y, tip[1], 0.75), 0, 0.5],
            tip,
          ],
          { ...o, w: size * wide, short: true },
        );
        pad.put([tip, [tip[0] + vx * size * 0.1, tip[1] + vy * size * 0.1, 0]], {
          ...o,
          w: size * wide * 0.5,
          kind: SWELL,
          short: true,
        });
      }
      // and some of it runs down the paper
      const run = b.runs * smooth(0.25, 1.6, t) * half;
      if (run > 0.01)
        pad.put(
          [
            [x, y, 0, 0.7],
            [x + 0.01, y - run * 0.5, 0, 0.45],
            [x, y - run, 0, 0.8],
          ],
          { ...o, w: b.wide * half * 0.24 },
        );
    }
  }
  drawBomb(pad, t) {
    const roll = dice(3);
    const { bomb, fuse, blast } = this;
    const after = blast * BANG;
    const jolt = fuse > 0.8 ? (fuse - 0.8) * 0.8 : 0;
    const gone = blast > 0 && after < 2.4;
    const swing = Math.sin(t * 1.1) * 0.03 + (blast > 0.7 ? Math.sin(after * 9) * 0.12 * (1 - blast) * 3 : 0);
    const hang = this.P(bomb.x, bomb.y + bomb.r * 2.1, 0.7).slice(0, 3);
    const y = -bomb.r * 2.1;
    const r = bomb.r * (1 + jolt) * (gone ? 0 : 1);
    const at = [this.at[0], this.at[2]];
    const turned = ([px, py, near = 0, press = 1]) => [
      px * Math.cos(swing) - (y + py) * Math.sin(swing),
      px * Math.sin(swing) + (y + py) * Math.cos(swing),
      near,
      press,
    ];
    const put = (places, more) =>
      pad.put(places.map(turned), {
        at,
        pivot: hang,
        flags: FACES,
        asleep: 0.95,
        tone: 1.4,
        load: 1.2,
        seed: roll(),
        ...more,
      });
    if (gone)
      return put(
        [
          [0, -y],
          [0.1, -y * 0.8],
          [-0.1, -y * 0.62],
        ],
        { w: 0.06 },
      );
    put(
      [
        [0, -y],
        [0, r * 1.2],
      ],
      { w: 0.07 },
    );
    put(
      [
        [-r, 0],
        [r, 0],
      ],
      { w: r, kind: DISC, flags: FACES | BODY | HUSH, dye: INK, load: 1.7, id: 116 },
    );
    put(
      Array.from({ length: 8 }, (_, i) => [
        Math.cos(2.4 - i * 0.85) * r * 0.99,
        Math.sin(2.4 - i * 0.85) * r * 0.99,
        0.1,
      ]),
      { w: r * 0.07, dye: INK, tone: 1.6 },
    );
    put(
      [
        [-r * 0.25, r * 1.08, 0.2],
        [r * 0.25, r * 1.08, 0.2],
      ],
      { w: r * 0.2, kind: BROAD, flags: FACES | BODY | HUSH, dye: INK, load: 1.7, id: 118 },
    );
    // the light on its shoulder, and the crack
    put(
      [
        [-r * 0.68, r * 0.12, 0.9, 0.5],
        [-r * 0.6, r * 0.45, 0.9],
        [-r * 0.32, r * 0.68, 0.9, 0.6],
      ],
      { w: r * 0.075, flags: FACES | BODY | HUSH, kind: BROAD, dye: IVORY, id: 240 },
    );
    const crack = [
      [0.12, 0.92],
      [0.26, 0.58],
      [0.05, 0.36],
      [0.3, 0.08],
      [0.12, -0.16],
      [0.34, -0.42],
    ].map(([a, b], i) => [a * r, b * r, 0.9, 1.2 - i * 0.18]);
    for (let i = 1; i < crack.length; i++)
      put([crack[i - 1], crack[i]], {
        w: r * 0.05,
        kind: BROAD,
        flags: FACES | BODY | HUSH,
        dye: IVORY,
        id: 242,
        short: true,
      });
    put([crack[2], [-0.14 * r, 0.2 * r, 0.9, 0.4]], {
      w: r * 0.035,
      kind: BROAD,
      flags: FACES | BODY | HUSH,
      dye: IVORY,
      id: 242,
      short: true,
    });
    // the fuse, and at its end a spark with six arms
    const end = 1 - fuse * 0.92;
    const line = (f) => [r * (0.1 + 0.95 * f), r * (1.2 + 0.62 * Math.sin(f * 2.3)), 0.4];
    put(
      [0, 0.25, 0.5, 0.75, 1].map((f) => line(f * end)),
      { w: r * 0.055, dye: WOOD, tone: 1.8, load: 1.4 },
    );
    const [sx, sy] = line(end);
    const size = r * (0.36 + (fuse > 0 ? 0.24 + 0.1 * Math.sin(t * 31) : 0.02 * Math.sin(t * 3)));
    for (const [dye, w, id] of [
      [SUMI, 0.13, 0],
      [IVORY, 0.075, 246],
    ])
      for (let k = 0; k < 3; k++) {
        const a = k * 1.047 + (fuse > 0 ? t * 5 : 0.3);
        const [ax, ay] = [Math.cos(a) * size, Math.sin(a) * size];
        put(
          [
            [sx - ax, sy - ay, id ? 0.7 : 0.5],
            [sx + ax, sy + ay, id ? 0.7 : 0.5],
          ],
          {
            w: r * w,
            kind: BROAD,
            flags: FACES | BODY | HUSH,
            dye: id ? IVORY : INK,
            id: id || 119,
            short: true,
            load: 1.6,
            tone: dye === SUMI ? 1.4 : 1,
          },
        );
      }
    if (fuse > 0)
      for (let k = 0; k < 9; k++) {
        const a = roll.in(0, 6.28) + t * 7;
        const d = size * roll.in(1.2, 2.3);
        put(
          [
            [sx + Math.cos(a) * size, sy + Math.sin(a) * size, 0.8],
            [sx + Math.cos(a) * d, sy + Math.sin(a) * d, 0.8],
          ],
          { at: AWAKE, w: r * 0.04, kind: TAPER, dye: HUES[k % 2 ? 0 : 3], short: true, tone: 1.4 },
        );
      }
  }
  // the letters on their line, each on its own sheet. The late ones hang there empty until the bang has written them
  drawLetters(pad, solid, t, rest) {
    if (!tiles.length || rest) return;
    const { P, span, small } = this;
    const [top, mid, z] = [this.top(), this.mid(), -1.1];
    const at = [this.at[0], this.at[2]];
    const n = tiles.length;
    const w = Math.min(small ? 1.42 : 1.85, (span - 1) / n - 0.16);
    const sag = (x) => top - 0.55 * (1 - ((x - mid) / (span / 2)) ** 2);
    pad.put(
      Array.from({ length: 8 }, (_, i) => {
        const x = mid + (i / 7 - 0.5) * span;
        return P(x, sag(x), z);
      }),
      { at, w: 0.045, tone: 1.4, asleep: 0.8, seed: 0.3 },
    );
    const fly = this.blast ? Math.max(0, 1 - this.blast * 2.2) : 0;
    const now = this.spelt && this.blast === 0 ? 1 : this.spelt ? smooth(0.2, 0.32, this.blast) : 0;
    tiles.forEach((tile, i) => {
      const x = mid + (i - (n - 1) / 2) * (w + 0.16);
      const y = sag(x);
      const lift = Math.sin(t * 1.3 + i * 0.8) * 0.06 + fly * (0.9 + 0.3 * Math.sin(t * 24 + i));
      const [s, c] = [Math.sin(lift), Math.cos(lift)];
      const Q = (a, b, near = 0, press = 1) => P(x + a * w, y + b * w * c, z + near - b * w * s, press);
      panel(
        solid,
        [Q(-0.5, 0), Q(0.5, 0), Q(0.5, -1.16), Q(-0.5, -1.16)].map((p) => p.slice(0, 3)),
        PAPER,
        (170 + i * 3) / 255,
        0.02,
        this.at,
      );
      for (const [a, b, k] of [
        [[-0.5, 0], [-0.5, -1.16], 0.02],
        [[0.5, 0], [0.5, -1.16], 0.03],
        [[-0.5, -1.16], [0.5, -1.16], 0.035],
      ])
        pad.put([Q(...a, 0.02), Q(...b, 0.02)], {
          at,
          w: k * w,
          tone: 1.3,
          asleep: 0.8,
          short: true,
          seed: 0.1 + i * 0.09,
        });
      for (const a of [-0.32, 0.32])
        pad.put([Q(a, 0.1, 0.05), Q(a, -0.1, 0.05)], {
          at,
          w: 0.07,
          dye: WOOD,
          tone: 1.8,
          short: true,
          seed: 0.2,
        });
      const there = tile.late ? now : 1;
      if (there < 0.02) return;
      const [wide, parts] = GLYPH[tile.letter] ?? GLYPH.O;
      const k = 0.72;
      for (const [m, part] of parts.entries()) {
        const long = Math.max(2, Math.ceil(part.length * there));
        pad.put(
          part.slice(0, long).map(([a, b]) => Q((a - wide / 2) * k, (b - 1.28) * k * 1.04, 0.08)),
          {
            at,
            w: 0.085 * w,
            kind: BROAD,
            tone: 1.6,
            asleep: 1,
            load: 1.15,
            seed: 0.3 + i * 0.07 + m * 0.21,
            dye: tile.late ? HUES[i % 2 ? 0 : 1] : undefined,
          },
        );
      }
    });
  }
  // the picture of the app that is being shown, painted on the big sheet: first the line, then the colour
  drawPicture(pad) {
    if (!this.app) return;
    const { P, board, shown } = this;
    const size = Math.min(board.w, board.h) * 0.87;
    const [cx, cy, z] = [board.x, 0.9 + board.h * 0.5, 0.32];
    const at = [this.at[0], this.at[2]];
    const Q = ([a, b], near = 0, press = 1) => P(cx + a * size, cy + b * size, z + near, press);
    const colour = smooth(0.45, 1, shown);
    const dye = { attract: HUES[0], pour: HUES[1], orbit: HUES[2] }[this.app.motion] ?? HUES[4];
    for (let i = 0; i < 7 * colour; i++) {
      const y = 0.42 - i * 0.14;
      pad.put([Q([-0.46, y - 0.02], 0), Q([0, y + 0.03], 0), Q([0.46, y - 0.01], 0)], {
        at,
        w: size * 0.085,
        kind: BROAD,
        dye,
        tone: 0.55,
        load: 0.92,
        asleep: 0.6,
        seed: 0.05 + i * 0.13,
      });
    }
    const line = smooth(0, 0.6, shown);
    for (const loop of loops(this.app, 2)) {
      const all = [...loop, loop[0]];
      const n = Math.floor((all.length - 1) * line);
      const step = Math.hypot(all[1][0] - all[0][0], all[1][1] - all[0][1]) * size;
      for (let i = 0; i < n; i += 7) {
        const part = all.slice(i, Math.min(i + 8, n + 1));
        if (part.length > 1)
          pad.put(
            part.map((p) => Q(p, 0.12)),
            {
              at,
              w: size * 0.019,
              kind: TRAIL,
              tone: 1.6,
              load: 1.15,
              dip: 1.1,
              shift: i * step,
              asleep: 1,
              seed: 0.2,
            },
          );
      }
    }
  }
  // The drum turns to answer the sheet. Its calligraphy follows the grain
  // of the wood, with little flicks of dry ink left by the outer brush.
  drum(pad) {
    const { bomb, app, P, shown, way = 1 } = this;
    const at = [this.at[0], this.at[2]];
    const span = bomb.r * 2.64;
    const pivot = P(bomb.x, bomb.y, -0.6);
    const a = (1 - shown) ** 2;
    const orbit = app.motion === 'orbit';
    const angle = a * way * (orbit ? 2.3 : 0.5);
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const Q = ([x, y], z) => [span * (c * x + s * y), span * (c * y - s * x), z];
    for (const l of loops(app, 2)) {
      const path = [...l, l[0]];
      for (let i = 0; i < l.length; i += 7) {
        const points = path.slice(i, i + 8);
        for (const [w, dye, z] of [
          [0.044, INK, 1.07],
          [0.021, IVORY, 1.34],
        ])
          pad.put(
            points.map((p) => Q(p, z)),
            {
              at,
              pivot,
              flags: FACES | BODY | HUSH,
              id: dye === INK ? 122 : 244,
              w: span * w,
              dye,
              tone: dye === INK ? 1.35 : 1,
              load: 1.3,
              dip: 1.14,
              shift: i * 0.02 * span,
              kind: TRAIL,
              asleep: 1,
              seed: 0.42,
            },
          );
      }
    }
    const falling = app.motion === 'pour',
      pull = app.motion === 'attract';
    for (let i = 0; i < 14; i++) {
      const b = ((i + a * 2) * Math.PI) / 7;
      const [x, y] = [Math.cos(b) * 0.533, Math.sin(b) * 0.533];
      const tip = falling ? [x, y - 0.062] : pull ? [x * 0.88, y * 0.88] : [x - y * 0.18, y + x * 0.18];
      pad.put([Q([x, y], 0.91), Q(tip, 0.91)], {
        pivot,
        flags: FACES | BODY | HUSH,
        id: 241,
        short: true,
        at,
        w: span * 0.016,
        kind: TAPER,
        dye: IVORY,
        tone: 1.55,
        load: 1.2,
        seed: i / 15,
      });
    }
  }
  draw(pad, solid, view, t, rest) {
    if (!this.app) return;
    const drums = rest || !tiles.length;
    const surface = this.shown < 1 ? pad : this.print;
    if (surface === pad || !surface.count) {
      this.drawPicture(surface);
      if (drums) this.drum(surface);
    }
    if (surface !== pad) pad.append(surface);
    if (!drums) {
      this.drawLetters(pad, solid, t, false);
      this.drawBomb(pad, t);
      this.drawBlots(pad, view);
    }
  }
  // where Botch and Fetch stand: [x, z] in the yard, and in the valley
  stands() {
    const { x, r } = this.bomb;
    return [
      [x - r * (this.small ? 1.75 : 2.5), 2.6],
      [x + r * (this.small ? 1.3 : 1.75), 3.4],
    ];
  }
  spots() {
    return this.stands().map(([x, z]) => this.P(x, 0, z).slice(0, 3));
  }
  // was the bomb pressed?
  touches(view, x, y) {
    const [cx, cy, far] = view.spot(this.P(this.bomb.x, this.bomb.y, 0));
    return far > 0 && Math.hypot(x - cx, y - cy) < (this.bomb.r * 1.5 * view.focal) / far;
  }
}
