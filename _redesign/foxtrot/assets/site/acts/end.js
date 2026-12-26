/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The end. The camera steps back, and there is the frame with the glass, the lamps, the edge of the table with a number at every
// peg, and Botch, who has turned the whole street with a crank. The letters climb back on their board, one of them the wrong way
// round. Then the iris closes, and somebody has to hold it open.
import { PAINT, oval } from '../draw/ink.js';
import { hand } from '../cast/parts.js';
import { Hose } from '../draw/hose.js';
import { Fetch } from '../cast/fetch.js';
import { cranking } from '../cast/poses.js';
import { wait, walk, wrap } from '../cast/steps.js';
import { Act, clamp, ease, mix } from './act.js';
import { flat, leap, letters, line, STILL } from './letters.js';

const TAU = Math.PI * 2,
  HOP = 0.55, // beats from one letter to the next
  LAST = 2 + flat.length * HOP + 1.4, // all of them are up
  NOTICE = LAST + 3, // the last one sees that it hangs upside down
  ARM = 58, // of the crank
  SHUT = 7; // beats that a slammed iris takes to come open again

export class End extends Act {
  constructor(film, k) {
    super(film, k);
    this.arm = new Hose(120, { thick: 11, points: 15, stiff: 0.55, heavy: 0.5, kinks: true });
    this.r = 1;
    this.v = 0;
    this.slam = 0;
    this.turn = 0;
  }
  shot(w, h, phone) {
    return phone
      ? { unit: w * 0.118, feet: 0.385, eye: 2.1, away: 15, x: 0 }
      : {
          unit: Math.min(h * 0.118, w * 0.066),
          feet: 0.6,
          eye: 2.1,
          away: 15,
          x: -Math.min(2.5, (w / h) * 1.55),
        };
  }
  // a tall window: on the way here the table, a lamp and the frame fill the picture, and the iris takes them up to their place over the links.
  // s: the lens, t: how much of the way is done
  come(s, t) {
    if (!this.film.phone) return;
    const w = ease(t / 0.55) * (1 - ease((t - 0.74) / 0.26));
    s.feet += (0.63 - s.feet) * w;
    s.unit *= 1 + 0.06 * w;
    s.eye += 1.1 * w;
    s.x -= 2.2 * w;
  }
  get seen() {
    return this.film.calm ? 1 : clamp((this.film.u - this.k + 0.08) / 0.07);
  }
  // the crank is at the edge of the table, in front of everything
  marks() {
    return { botch: [-168, 286, 1, 1.95], fetch: [262, 286, -1, 1.8] };
  }
  get hub() {
    return [26, 150];
  }
  botch(b) {
    return { ...cranking(b, this.turn, this.hub, ARM), behind: undefined };
  }
  fetch(b) {
    return { ...Fetch.pose(b), look: [0.4, -0.3], tilt: -0.1 };
  }
  drop() {
    this.slam = SHUT;
    this.film.sound.play('slam');
    this.film.redraw();
  }
  still() {
    this.t = NOTICE + 6;
    this.r = 0.72;
    this.slam = 0;
  }
  // the middle of the hole and how far it reaches when it is wide open
  hole() {
    const { edge, phone } = this.film,
      w = edge.r - edge.l,
      h = edge.b - edge.t,
      up = ease((this.film.u - this.k + 0.26) / 0.26);
    return phone
      ? [0, edge.t + h * mix(0.5, 0.315, up), w * 0.59]
      : [0, edge.t + h * 0.5, Math.min(h * 0.475, w * 0.3)];
  }
  step() {
    const { film } = this,
      { b, sound, bits } = film,
      was = this.t;
    if (this.here || this.t > 0) this.t += film.calm ? 0 : 1 / 8;
    this.turn += 0.2 + Math.min(0.5, Math.abs(film.slid) / 60);
    this.climb();
    // the iris closes as soon as we are there, and stops when it meets a hand
    const at = film.u - this.k,
      come = clamp((at + 0.24) / 0.24),
      beat = Math.floor(wrap(b) * 4),
      push = [0.02, 0.012, -0.012, 0][beat];
    if (this.slam > 0) {
      this.slam -= film.calm ? SHUT : 1 / 8;
      const t = SHUT - this.slam;
      this.r =
        t < 0.6
          ? this.r * (1 - ease(t / 0.6))
          : t < 4
            ? 0
            : t < 5
              ? 0.09 * ease((t - 4) / 0.4)
              : mix(0.09, 0.72, ease((t - 5) / 1.8) ** 1.5);
      if (was && t > 0.5 && t < 0.63) {
        film.shake = 3;
        sound.play('land', { pitch: 0.5 });
      }
      this.v = 0;
    } else {
      const want =
        come < 1
          ? mix(2.4, 1, ease(come))
          : this.t < 1.2
            ? mix(1, 0.6, ease(this.t / 1.2))
            : 0.72 + push + 0.03 * Math.sin(this.t * 0.7);
      this.v = (this.v + (want - this.r) * 0.2) * 0.72;
      this.r = come < 1 ? want : this.r + this.v;
    }
    this.held = come >= 1 && (this.slam <= 0 || this.slam < SHUT - 4);
    if (this.held && !this.was) {
      sound.play('stretch');
      const [x, y] = this.rim();
      bits.shout(x, y, 1.4, 6, -Math.PI, 0);
    }
    this.was = this.held;
    // his other arm: as long as it has to be
    const { botch } = film.stars;
    if (!botch.shoulders) return;
    const s = botch.shoulders[0],
      from = [botch.x + s[0] * botch.size, botch.y + s[1] * botch.size],
      to = this.held ? this.rim() : [from[0] - 40, from[1] + 60],
      long = Math.hypot(to[0] - from[0], to[1] - from[1]);
    this.arm.length = Math.max(90, long * (1.05 + 0.02 * Math.sin(b * TAU)));
    this.arm.step(from, to, { pole: [0.3, -0.9] });
  }
  // where his hand is on the edge of the iris
  rim() {
    const [x, y, r] = this.hole(),
      a = 3.02;
    return [x + this.off + Math.cos(a) * r * this.r, y + Math.sin(a) * r * this.r];
  }
  // the letters run in from the side and jump up, one after another
  climb() {
    const { film } = this,
      { b, sound } = film,
      off = this.off,
      row = letters.flatMap((r, i) => (i ? [null, ...r] : r)),
      [size, xs] = line(row, 740, 10, 1),
      T = this.t,
      shake = Math.sin(b * Math.PI);
    let n = 0;
    this.up = 0;
    row.forEach((l, i) => {
      if (!l) return;
      const k = n++,
        go = 2 + k * HOP,
        home = [xs[i], -312, size],
        start = [xs[i] * 1.06 + (k % 2 ? 26 : -26), -4 + 10 * (k % 2), size * 0.92],
        last = k === flat.length - 1;
      l.out = 1;
      l.up = true;
      if (T < go) {
        const w = walk(wrap(b / 2 + k * 0.23)),
          run = clamp((T - k * 0.12) / 1.7);
        l.step(
          run < 1
            ? { ...w, look: [0.3, -0.4] }
            : {
                ...wait(b, l.me),
                look: [0, -0.8],
                hands: [
                  [-0.3, 0.44, -2, 'open'],
                  [0.3, 0.44, -1.1, 'open'],
                ],
              },
          start[0] - (1 - run) * 760 + off,
          start[1],
          1,
          start[2],
        );
        return;
      }
      const q = (T - go) / 1.3;
      if (q < 1) {
        const p = leap(start, home, q, 34);
        l.step(
          {
            ...wait(b, l.me),
            squash: p.squash,
            look: [0, -1],
            mouth: 'oh',
            hands: [
              [-0.3, 0.5, -1.9, 'open'],
              [0.3, 0.5, -1.2, 'open'],
            ],
            spin: last && p.air ? Math.PI * clamp((q - 0.22) / 0.78) : 0,
            feet: p.air
              ? [
                  [-0.2, 0.1, 0.7],
                  [0.2, 0.02, 0.9],
                ]
              : [
                  [-0.15, 0, 0],
                  [0.15, 0, 0],
                ],
          },
          p.at[0] + off,
          p.at[1],
          1,
          p.at[2],
        );
        l.hung = false;
        return;
      }
      if (!l.hung) {
        l.hung = true;
        sound.play('stick', { pitch: 1 + k * 0.07 });
      }
      // the last one hangs the wrong way up. It looks left and right, and then it sees
      const wrong = last ? 1 - ease((T - NOTICE - 1.4) / 0.7) : 0,
        sees = last && T > NOTICE && T < NOTICE + 3;
      this.up++;
      l.out = 0.001;
      l.step(
        {
          ...STILL,
          awake: 1,
          spin: Math.PI * wrong + 0.03 * shake * (k % 2 ? 1 : -1),
          squash: sees && T < NOTICE + 0.4 ? 1.12 : 1,
          look: sees ? [Math.sin((T - NOTICE) * 6), 0] : [Math.sin(T * 0.5 + k) * 0.5, 0.4],
          mouth: sees ? 'oh' : 'smile',
          open: (Math.floor(b * 2) + k * 3) % 19 ? 1 : 0.05,
        },
        home[0] + off,
        home[1],
        1,
        size,
      );
    });
    this.wide = 392;
  }
  back(pen) {
    // the board on its two strings
    const { wide: w } = this;
    if (!w) return;
    pen.push(this.off, 0);
    for (const s of [-1, 1])
      pen.tubes(
        [
          {
            p: [
              [s * w * 0.7, -420],
              [s * w * 0.7, -640],
            ],
            r: 3,
          },
        ],
        { fill: PAINT.bone, line: 0.7 },
      );
    pen.shape(
      [
        [-w - 14, -426],
        [w + 14, -426],
        [w + 14, -290],
        [-w - 14, -290],
      ],
      { fill: '#43201a', soft: false },
    );
    pen.shape(
      [
        [-w - 6, -418],
        [w + 6, -418],
        [w + 6, -298],
        [-w - 6, -298],
      ],
      { line: 0.9, ink: PAINT.ochre, soft: false, under: 0 },
    );
    pen.pop();
    for (const l of flat) if (l.pose && !l.hung) pen.shade(l.x, 4, l.w * 0.4 * l.size);
    for (const l of flat) if (l.pose) l.draw(pen);
    this.crank(pen);
  }
  // a wheel with teeth, in the edge of the table
  crank(pen) {
    const [x, y] = this.hub;
    pen.push(x + this.off, y, 0, 1.45);
    pen.shape(
      Array.from({ length: 48 }, (_, i) => {
        const a = (i / 48) * TAU + this.turn,
          r = i % 4 < 2 ? 58 : 49;
        return [Math.cos(a) * r, Math.sin(a) * r];
      }),
      {
        fill: PAINT.ochre,
        soft: false,
        line: 1.1,
        holes: [0, 1, 2, 3, 4].map((i) =>
          oval(Math.cos((i / 5) * TAU + this.turn) * 28, Math.sin((i / 5) * TAU + this.turn) * 28, 9.5),
        ),
      },
    );
    pen.tubes(
      [
        {
          p: [
            [0, 0],
            [(Math.cos(this.turn) * ARM) / 1.45, (Math.sin(this.turn) * ARM) / 1.45],
          ],
          r: 6,
        },
      ],
      { fill: PAINT.brick },
    );
    pen.shape(oval(0, 0, 10), { fill: PAINT.cream });
    pen.pop();
  }
  front(pen) {
    const { edge } = this.film,
      [x, y, r] = this.hole(),
      R = Math.max(0, r * this.r),
      far = 4000;
    if (this.r > 2.3) return;
    if (this.held && this.arm.p) this.hose(pen);
    pen.shape(
      [
        [edge.l - far, edge.t - far],
        [edge.r + far, edge.t - far],
        [edge.r + far, edge.b + far],
        [edge.l - far, edge.b + far],
      ],
      { fill: '#120c0a', line: 0, soft: false, holes: R > 2 ? [oval(x + this.off, y, R, R, 0, 84)] : [] },
    );
    if (R > 2) pen.shape(oval(x + this.off, y, R + 5, R + 5, 0, 84), { line: 1.2, ink: '#5b4334', under: 0 });
    if (R < 20 && this.slam > 0) this.dark(pen, x + this.off, y);
    if (!this.held) return;
    // fingers over the edge, and the sweat of it
    const [hx, hy] = this.rim(),
      a = Math.atan2(hy - y, hx - x - this.off);
    hand(pen, hx - Math.cos(a) * 24, hy - Math.sin(a) * 24, a + 0.05 * Math.sin(this.film.frame * 1.3), {
      kind: 'flat',
      side: -1,
      size: 3,
      cuff: PAINT.ochre,
    });
    for (const s of [-1, 1])
      pen.stroke(
        [
          [hx + Math.cos(a + s * 0.6) * 62, hy + Math.sin(a + s * 0.6) * 62],
          [hx + Math.cos(a + s * 0.55) * 98, hy + Math.sin(a + s * 0.55) * 98],
        ],
        { line: 1.2, ink: PAINT.cream, ends: [0.2, 0.9] },
      );
  }
  hose(pen) {
    const { p, r } = this.arm.line(5);
    pen.tubes([{ p, r }], { fill: PAINT.teal });
    pen.stroke(
      p.map(([a, b], i) => [a - r[i] * 0.3, b - r[i] * 0.3]),
      { line: 0.95, ink: PAINT.sea, ends: [1, 0.2], soft: false },
    );
  }
  // nobody can see anything now, but two pairs of eyes
  dark(pen, x, y) {
    const t = SHUT - this.slam;
    if (t < 1.4) return;
    for (const [dx, dy, s, n] of [
      [-70, 0, 1, 0],
      [90, 34, 0.62, 5],
    ]) {
      const open = Math.floor(t * 4 + n) % 7 ? 1 : 0.08;
      for (const k of [-1, 1])
        pen.shape(oval(x + dx + k * 24 * s + 10 * Math.sin(t * 2.6), y + dy, 13 * s, 27 * s * open), {
          fill: PAINT.mint,
          line: 0,
        });
    }
  }
}
