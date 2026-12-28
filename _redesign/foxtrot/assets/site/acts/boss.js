/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's own fight, with the clock from the hill. Three rounds: it throws its numbers; it runs down and the whole street has
// to hurry; it goes off. Botch squirts, Fetch heads the letters back, and the word ends up on the clock. Nobody counts and nobody
// loses. In the end it sleeps, and for once it is right: it shows the visitor's own time.
import { list, tiles as letters } from '../speller.js';
import { Clock, TEMPER } from '../cast/clock.js';
import { Fetch } from '../cast/fetch.js';
import { cheering, squirting } from '../cast/poses.js';
import { wait } from '../cast/steps.js';
import { glyph, tile } from '../draw/glyph.js';
import { PAINT } from '../draw/ink.js';
import { Act, clamp, mix } from './act.js';
import { leap } from './letters.js';

const TAU = Math.PI * 2,
  EX = 6, // beats for one throw and what comes of it
  // When there is no word game, Fetch still gets six blank boards for the app prints.
  tiles =
    letters.length || !list.length
      ? letters
      : Array.from({ length: 6 }, (_, i) => ({ letter: '', late: i >= 3 })),
  early = tiles.filter((q) => !q.late),
  late = tiles.filter((q) => q.late),
  THROWS = Math.max(3, early.length),
  A = 1,
  B = A + THROWS * EX,
  EACH = 1.5,
  C = B + 5 + Math.max(4, late.length * EACH) + 2,
  D = C + 13,
  LOOP = D + 27;
const NUMBERS = [9, 2, 11, 5, 7, 12, 4, 10];

export class Boss extends Act {
  constructor(film, k) {
    super(film, k);
    this.clock = new Clock();
    this.clock.slots = tiles.length;
    this.flying = []; // letters on their way to the plate
    this.reset();
    this.hit = 0; // pictures since water went into its face
    this.jet = 0;
    this.target = [0, -240];
  }
  // it is not on its hill while it is in the street
  get down() {
    return Math.abs(this.film.u - this.k) < 1.4;
  }
  shot(w, h, phone) {
    return phone
      ? this.above(w, h, 2.6, 2.75, { under: 0.36 })
      : this.beside(w, h, 0.268, 2, 1.45, { feet: 0.745 });
  }
  marks() {
    const { edge, phone } = this.film;
    return phone
      ? { botch: [edge.l + 62, 34, 1, 0.8], fetch: [edge.l + 150, 58, 1, 0.78] }
      : { botch: [-344, 56, 1, 1.05], fetch: [-196, 92, 1, 1.02] };
  }
  reset() {
    this.clock.word = tiles.map(() => null);
    this.clock.gone.clear();
    this.flying = [];
  }
  get part() {
    const t = this.t % LOOP;
    return t < A ? 'up' : t < B ? 'throws' : t < C ? 'runs' : t < D ? 'rings' : 'sleeps';
  }
  squirt() {
    this.go = 13;
    this.aim = null;
    this.film.redraw();
  }
  press(x, y) {
    const c = this.clock;
    if (Math.abs(x - c.x) > 130 * c.size || y > c.y || y < c.y - 440 * c.size) return false;
    this.go = 13;
    this.aim = [x - c.x, y - c.y];
    return true;
  }
  still() {
    // round one, at the moment when everything is in the air
    this.t = A + EX * (THROWS - 1) + 3.5;
    this.clock.word = tiles.map((q, i) => (i < early.length ? q.letter : null));
    this.clock.gone = new Set(NUMBERS.slice(0, THROWS));
  }
  botch(b) {
    const t = this.t % LOOP,
      p = (t - A) % EX,
      { part } = this,
      aim = this.sight ?? -0.6;
    if (this.jet > 0) return squirting(b, aim, 1, true);
    if (this.go > 9) return squirting(b, aim, 1, false);
    if (part === 'throws') {
      if (p > 1.3 && p < 2.6)
        return {
          ...wait(b, 0.5, { up: 0.18, wide: 0.26 }),
          squash: 0.74,
          hands: [
            [-0.1, 0.42, -1.2, 'flat'],
            [0.1, 0.42, -1.9, 'flat'],
          ],
          look: [0.5, -0.8],
          turn: 0.4,
          mouth: 'worry',
          open: p > 1.9 ? 0.1 : 1,
        }; // ducks
      if (p >= 2.6 && p < 3.4) return squirting(b, aim, (p - 2.6) / 0.8, false);
      return {
        ...wait(b, 0.5),
        turn: 0.5,
        look: [0.6, -0.5],
        hands: [
          [-0.16, -0.24, -0.3, 'fist'],
          [0.36, 0.16, -0.7, 'fist'],
        ],
      };
    }
    if (part === 'runs')
      return {
        ...wait(b, 0.5),
        hands: [
          [-0.34, 0.3 * Math.sin(b * Math.PI), -2.4, 'open'],
          [0.34, -0.3 * Math.sin(b * Math.PI), -0.8, 'open'],
        ],
        turn: 0.3,
        look: [0.4, -0.5],
        mouth: 'oh',
      };
    if (part === 'rings') {
      if (t > C + 8 && t < C + 9) return squirting(b, aim, t - C - 8, false);
      return {
        ...wait(b, 0.5, { up: 0.24 }),
        hands: [
          [-0.02, 0.3, -0.5, 'fist'],
          [0.02, 0.3, -2.6, 'fist'],
        ],
        turn: 0,
        look: [0.4, -0.4],
        mouth: 'worry',
        open: 0.1,
        squash: 0.9,
      }; // a finger in each ear
    }
    if (part === 'sleeps' && t < D + 5) return cheering(b);
    if (part === 'sleeps')
      return {
        ...wait(b, 0.5),
        hands: [
          [-0.34, 0.02 + 0.05 * Math.sin(b * Math.PI), -2.9, 'flat'],
          [0.34, 0.02 + 0.05 * Math.sin(b * Math.PI), -0.24, 'flat'],
        ],
        turn: 0.2,
        look: [0, 0.3],
        mouth: 'smile',
      }; // quiet, everybody
    return { ...wait(b, 0.5), turn: 0.4, look: [0.5, -0.6] };
  }
  fetch(b) {
    const up = this.dog ?? 0,
      { part } = this;
    if (part === 'sleeps' && this.t % LOOP > D + 5)
      return {
        ...Fetch.pose(b, { wag: 0.4 }),
        up: 17,
        squash: 0.94,
        open: 0.1,
        head: [6, 16],
        nod: 0.24,
        feet: [
          [9, 0, 0],
          [6, 0, 0],
          [-7, 0, 0],
          [-10, 0, 0],
        ],
      };
    return {
      ...Fetch.pose(b, { wag: 1.4 }),
      jump: up * 118,
      look: [0.5, up ? -0.9 : -0.6],
      tilt: up ? -0.36 : -0.14,
      mouth: up || part === 'rings' ? 'bark' : 'smile',
      feet: up
        ? [
            [8, 9, -0.4],
            [9, 6, -0.4],
            [-8, 4, 0.8],
            [-9, 6, 0.8],
          ]
        : Fetch.pose(b).feet,
      happy: up > 0.5 ? 1 : 0,
    };
  }
  // a letter comes out of the clock, Fetch heads it, and it sticks to the plate
  send(q, slot) {
    this.flying.push({ letter: q?.letter, slot, t: 0 });
    this.film.sound.play('pop', { pitch: 1 + slot * 0.12, pan: 0.2 });
  }
  step() {
    const { film, clock: c } = this,
      { b, bits, sound, phone } = film,
      was = this.t % LOOP;
    if (film.calm) {
      if (this.jet < 6) this.jet = 6;
    } else if (this.here || was > 0) this.t += 1 / 8;
    const t = this.t % LOOP,
      { part } = this,
      p = (t - A) % EX,
      n = Math.floor((t - A) / EX),
      passed = (at) => was < at && t >= at,
      off = this.off,
      size = phone ? 0.82 : 0.96;
    if (was > t) this.reset();
    film.rate = part === 'runs' && this.here ? 2 : 1;
    const f = Math.floor(b * 4) % 4,
      i = f < 0 ? f + 4 : f;
    let pose = {
      ...wait(b, 0.08, { up: 0.3, wide: 0.15 }),
      up: 0.44 + 0.02 * [-2, -1, 1, 0][i],
      hands: [
        [-0.42, -0.5, 1.9, 'fist'],
        [0.42, -0.5, 1.2, 'fist'],
      ],
      look: [-0.7, 0.35],
      open: 0.72,
      cross: 1,
      mouth: 'line',
      swing: b / 2,
    };
    // the hoses of the arms are very long: they hang in a bow
    if (part === 'throws' && !film.calm) {
      const num = NUMBERS[n % NUMBERS.length],
        at = A + n * EX;
      if (p < 1)
        pose = {
          ...pose,
          lean: 0.07,
          bend: 0.05,
          hands: [[-0.36, 0.78, -1.9, 'fist'], pose.hands[1]],
          mouth: 'grr',
          look: [-0.8, 0.3],
        };
      else if (p < 2)
        pose = {
          ...pose,
          lean: -0.13,
          squash: 1.05,
          hands: [
            [-1.12, -0.05, 2.7, 'open'],
            [0.5, 0.1, -0.6, 'open'],
          ],
          mouth: 'grr',
        };
      if (passed(at + 0.05)) c.gone.add(num);
      if (passed(at + 1)) {
        this.ball = {
          num,
          from: c.at ? [c.x + c.at[0][0] * size, c.y + c.at[0][1] * size] : [off - 200, -340],
          t: 0,
        };
        sound.play('throw', { pan: 0.2 });
      }
      if (passed(at + 3.4)) this.jet = 13;
      if (passed(at + 4) && n < Math.max(early.length, 3)) this.send(early[n], n);
    } else if (part === 'runs') {
      const w = b * Math.PI;
      pose = {
        ...pose,
        cross: 0,
        open: 1,
        mouth: 'oh',
        sing: 0.4,
        lean: 0.08 * Math.sin(w),
        hands: [
          [-0.75 * Math.abs(Math.cos(w)) - 0.2, 0.75 * Math.sin(w), 2.6 - Math.sin(w), 'open'],
          [0.75 * Math.abs(Math.cos(w)) + 0.2, -0.75 * Math.sin(w), 0.5 + Math.sin(w), 'open'],
        ],
        feet: [
          [-0.15, i < 2 ? 0.24 : 0, i < 2 ? -0.5 : 0],
          [0.15, i < 2 ? 0 : 0.24, i < 2 ? 0 : -0.5],
        ],
        swing: b * 2,
        look: [Math.sin(w) * 0.7, 0],
      };
      for (let q = 0; q < Math.max(4, late.length); q++)
        if (passed(B + 3 + q * EACH)) this.send(late[q], early.length + q);
    } else if (part === 'rings') {
      const calm = clamp((t - C - 9.4) / 1.6),
        shake = (1 - calm) * (film.frame % 2 ? 1 : -1);
      pose = {
        ...pose,
        cross: 0,
        open: 1,
        up: 0.44 + 0.05 * Math.abs(shake),
        lean: 0.035 * shake,
        squash: 1 + 0.03 * shake,
        mouth: calm > 0.5 ? 'oh' : 'laugh',
        sing: 0.8,
        look: [0.5 * shake, -0.2],
        ring: calm < 1 ? film.frame : 0,
        hands: [
          [-0.6, 0.72 + 0.05 * shake, -2.2, 'open'],
          [0.6, 0.72 - 0.05 * shake, -0.9, 'open'],
        ],
        swing: film.frame * 0.4,
      };
      if (calm < 0.3 && !film.calm) {
        film.shake = Math.max(film.shake, 1.6);
        if (film.frame % 4 === 0) {
          const [x, y] = c.on(24, 425);
          bits.shout(x, y, 1.5 * size, 6, -Math.PI * 1.1 + 0.1 * (film.frame % 3), 0.1);
          sound.play('ring', { gap: 0.1 });
        }
        if (film.frame % 6 === 0)
          bits.add('screw', c.x, c.y - 260 * size, {
            vx: 9 * Math.sin(film.frame),
            vy: -12,
            g: 1.6,
            spin: 0.4,
            size: 1.3,
            life: 24,
          });
      }
      if (passed(C + 9)) [this.jet, this.aim] = [18, [24 * size, -420 * size]];
      if (calm > 0 && film.frame % 3 === 0)
        bits.add('puff', ...c.on(24 + 20 * Math.sin(film.frame), 420), {
          vx: 2 * Math.sin(film.frame * 2),
          vy: -7,
          size: 1.3,
          life: 14,
        });
    } else if (part === 'sleeps') {
      const deep = clamp((t - D) / 2.4),
        breath = Math.sin(((t - D) / 6) * TAU);
      pose = {
        ...pose,
        up: mix(0.44, 0.18, deep),
        squash: 0.95 + 0.035 * breath * deep,
        lean: 0.06 * deep,
        bend: 0.05 * deep,
        cross: 0,
        open: deep > 0.4 ? 0 : 0.5,
        look: [0, 0.4],
        mouth: 'sleep',
        sing: 0.5 + 0.5 * breath,
        hands: [
          [-0.2, -0.92, 1.7, 'limp'],
          [0.2, -0.92, 1.4, 'limp'],
        ],
        feet: [
          [-0.3, 0, -0.3 * deep],
          [0.3, 0, -0.3 * deep],
        ],
        swing: (t / 3) * 2,
      };
      // three beats to a second: this once it ticks right
      if (Math.floor(t / 3) !== Math.floor(was / 3))
        sound.play('tick', { pitch: Math.floor(t / 3) % 2 ? 1 : 0.84 });
      if (Math.floor(t / 6) !== Math.floor(was / 6) && deep === 1) this.zed = { t: 0 };
    } else pose = { ...pose, open: clamp(t * 1.4, 0, 0.8), mouth: 'grr' };
    // the moustache
    const now = new Date(),
      real = [
        ((now.getHours() % 12) + now.getMinutes() / 60) / 12,
        (now.getMinutes() + now.getSeconds() / 60) / 60,
      ].map((v) => v * TAU);
    if (part === 'runs') c.hands = c.hands.map((a, q) => a + (q ? 0.5 : 0.09));
    else if (part === 'rings')
      c.hands = c.hands.map((a, q) => a + (q ? 0.9 : -0.6) * (1 - clamp((t - C - 9) / 2)));
    else c.turnTo(part === 'sleeps' ? real : this.hit > 0 ? TEMPER.merry : TEMPER.cross, 0.28);
    this.water(c, size);
    // water in the face: it can't help laughing. Every third time it sneezes instead
    if (this.hit > 0) {
      const h = 1 - this.hit / 26;
      if (part === 'sleeps')
        pose = { ...pose, open: h < 0.6 ? 0.35 : 0, squash: pose.squash * (h < 0.2 ? 0.93 : 1) };
      else if (this.laughs % 3 === 2)
        pose = {
          ...pose,
          lean: h < 0.55 ? 0.1 * (h / 0.55) : -0.16 * (1 - (h - 0.55) / 0.45),
          squash: h < 0.55 ? 1 + 0.07 * h : 0.86,
          open: 0.1,
          mouth: h < 0.55 ? 'oh' : 'laugh',
          cross: 0,
        };
      else
        pose = {
          ...pose,
          happy: 1,
          cross: 0,
          mouth: 'laugh',
          sing: 0.6 + 0.4 * Math.sin(film.frame * 1.6),
          squash: 1 + 0.05 * Math.sin(film.frame * 1.6),
          lean: 0.05 * Math.sin(film.frame * 0.8),
          hands: [
            [0.1, -1.3, 0.2, 'flat'],
            [-0.1, -1.3, 2.9, 'flat'],
          ],
          up: 0.42,
        };
      this.hit--;
    }
    c.step(pose, off, phone ? 0 : 6, 1, size);
    this.fly(c);
    if (this.ball && ++this.ball.t > 34) this.ball = null;
    if (this.ball?.t === 13) {
      film.shake = 2;
      bits.thump(...this.where(), 1);
      sound.play('land', { pitch: 0.6 });
    }
    if (this.zed && ++this.zed.t > 60) this.zed = null;
  }
  // Botch's hose, and where it hits
  water(c, size) {
    const { film } = this,
      { stars, bits, sound } = film;
    if (this.go > 0 && --this.go === 9) this.jet = Math.max(this.jet, 11);
    const w = this.aim ?? [Math.sin(this.t) * 16 * size, -212 * size],
      to = [c.x === undefined ? this.off : c.x + w[0], (c.y ?? 0) + w[1]],
      from = stars.botch.at
        ? [
            stars.botch.x + stars.botch.at[1][0] * stars.botch.size,
            stars.botch.y + stars.botch.at[1][1] * stars.botch.size,
          ]
        : [this.off - 300, -80];
    this.target = to;
    this.nozzle = from;
    this.sight = Math.atan2(to[1] - from[1] - 60, to[0] - from[0]);
    if (this.jet <= 0) return;
    this.jet--;
    this.ran = (this.ran ?? 0) + 1;
    if (this.ran === 1) sound.play('squirt');
    if (this.ran === 4) {
      this.hit = 26;
      this.laughs = (this.laughs ?? -1) + 1;
      sound.play(this.laughs % 3 === 2 ? 'sneeze' : 'laugh', { wait: 0.1, pan: 0.2 });
    }
    if (this.ran >= 4 && this.ran % 2 === 0) bits.splash(to[0], to[1], 4, 1.1);
    if (this.jet === 0) {
      this.ran = 0;
      this.aim = null;
      stars.botch.arms[1].gulp(0.8);
    }
  }
  // letters: out of the clock, on to Fetch's head, up to the plate
  fly(c) {
    const { film } = this,
      mark = this.marks().fetch;
    this.dog = 0;
    for (const q of this.flying) {
      q.t += film.rate / 8;
      const from = c.on(0, 40),
        head = [mark[0] + 16 * mark[3], mark[1] - 190 * mark[3], 1],
        to = c.slot(q.slot);
      if (q.t < 1.5) {
        const l = leap([...from, 0.4], head, q.t / 1.5, 60);
        q.at = [l.at[0], l.at[1], 40 * l.at[2] * mark[3], q.t * 3];
      } else if (q.t < 2.9) {
        const l = leap(head, [to[0], to[1], to[2] / (40 * mark[3])], clamp((q.t - 1.5) / 1.4), 90);
        q.at = [l.at[0], l.at[1], 40 * l.at[2] * mark[3], (1 - clamp((q.t - 1.5) / 1.4)) * 6];
        if (!q.headed) {
          q.headed = true;
          film.sound.play('head', { pitch: 1 + 0.1 * q.slot });
          film.bits.shout(head[0], head[1], 1, 5, -2.6, -0.5);
        }
      } else {
        if (q.letter != null) c.word[q.slot] = q.letter;
        film.bits.add('star', to[0], to[1], { size: 2, life: 9, spin: 0.2 });
        film.sound.play('stick', { pitch: 1 + 0.1 * q.slot });
        q.done = true;
      }
      const near = 1 - Math.abs(q.t - 1.5) / 0.9;
      if (near > 0) this.dog = Math.max(this.dog, Math.sin((near * Math.PI) / 2));
    }
    this.flying = this.flying.filter((q) => !q.done);
  }
  // a thrown number: over in an arc, once on the street, and out of the picture
  where() {
    const { from, t } = this.ball,
      m = this.marks().botch,
      ground = [m[0] + 70 * m[3], m[1] - 16];
    if (t <= 13) {
      const k = t / 13;
      return [mix(from[0], ground[0], k), mix(from[1], ground[1], k) - 260 * k * (1 - k)];
    }
    const k = (t - 13) / 20;
    return [ground[0] - 560 * k, ground[1] - 980 * k * (1 - 0.5 * k) - 20]; // over the card with his words
  }
  back(pen) {
    const c = this.clock;
    if (c.x === undefined) return;
    pen.shade(c.x + 10, c.y + 2, 128 * c.size);
    c.draw(pen);
    for (const q of this.flying) {
      if (!q.at) continue;
      if (q.letter != null) tile(pen, q.letter, q.at[0], q.at[1], q.at[2], q.at[3]);
      else {
        pen.push(q.at[0], q.at[1], q.at[3], q.at[2] / 24);
        pen.shape(
          Array.from({ length: 10 }, (_, i) => [
            Math.sin((i / 10) * TAU) * (i % 2 ? 6 : 13),
            -Math.cos((i / 10) * TAU) * (i % 2 ? 6 : 13),
          ]),
          { fill: PAINT.ochre, soft: false },
        );
        pen.pop();
      }
    }
  }
  front(pen) {
    const c = this.clock;
    if (c.x === undefined) return;
    if (this.jet > 0 || (this.ran ?? 0) > 0) this.stream(pen);
    if (this.ball) {
      const [x, y] = this.where(),
        { t, num } = this.ball,
        s = 62 * c.size;
      if (t < 13 && t > 1)
        for (const k of [-0.3, 0.1, 0.4])
          pen.stroke(
            [
              [x + 26, y - 30 + k * 50],
              [x + 78, y - 62 + k * 50],
            ],
            { line: 1.4, ink: PAINT.cream, ends: [0.9, 0.1] },
          );
      pen.push(4, 5);
      glyph(pen, `${num}`, x, y, s, { fill: PAINT.brick, line: 1, turn: -t * 0.32 });
      pen.pop();
      glyph(pen, `${num}`, x, y, s, { fill: PAINT.cream, line: 1.1, turn: -t * 0.32 });
    }
    if (this.zed) {
      const t = this.zed.t / 60,
        [x, y] = c.on(58, 200);
      for (let i = 0; i < 3; i++) {
        const k = t * 1.5 - i * 0.2;
        if (k > 0 && k < 1)
          glyph(
            pen,
            'Z',
            x + (40 + 80 * k + 14 * Math.sin(k * 9)) * c.size,
            y - 130 * k * c.size,
            (14 + 22 * k) * c.size,
            { fill: PAINT.cream, line: 0.9, turn: 0.2 * Math.sin(k * 7) },
          );
      }
    }
  }
  stream(pen) {
    const [x, y] = this.nozzle,
      [u, v] = this.target,
      ran = this.ran ?? 6,
      long = this.film.calm ? 1 : clamp(ran / 4),
      p = [];
    for (let i = 0; i <= 12; i++) {
      const t = (i / 12) * long;
      p.push([mix(x, u, t), mix(y, v, t) - 78 * t * (1 - t) * 4 * 0.5 + 3 * Math.sin(i * 1.7 + ran * 1.9)]);
    }
    pen.tubes([{ p, r: p.map((_, i) => 5 + 5.5 * (i / 12) + Math.sin(i * 2.1 + ran * 2) * 1.2) }], {
      fill: PAINT.sea,
    });
    pen.stroke(
      p.map(([a, b]) => [a, b - 3]),
      { line: 1.4, ink: PAINT.cream, ends: [0.5, 0.2] },
    );
    if (long === 1) {
      const n = 11;
      pen.shape(
        Array.from({ length: n * 2 }, (_, i) => {
          const a = (i / (n * 2)) * TAU + ran,
            r = i % 2 ? 15 : 27 + 7 * Math.sin(i * 3 + ran);
          return [u + Math.cos(a) * r, v + Math.sin(a) * r];
        }),
        { fill: PAINT.sea, line: 0.9 },
      );
      pen.shape(
        Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * TAU,
            r = 9 + (i % 2) * 3;
          return [u + Math.cos(a) * r, v + Math.sin(a) * r];
        }),
        { fill: PAINT.cream, line: 0 },
      );
    }
  }
}
