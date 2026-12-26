/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The title card: a painted board with ten letters on it. They open their eyes, find their hands and feet, jump down and line up
// in the street as a chorus line. The board goes up, and the street is there.
import { PAINT } from '../draw/ink.js';
import { wait, wrap } from '../cast/steps.js';
import { holding } from '../cast/poses.js';
import { Fetch } from '../cast/fetch.js';
import { cast } from '../words.js';
import { Act, clamp, ease, mix } from './act.js';
import { board, flat, hands, leap, letters, line, STILL } from './letters.js';

const WAKE = 2.2, // the beat on which the first letter opens its eyes
  GROW = 4.4,
  LEAP = 6.2,
  FLY = 1.5, // beats in the air
  ROOM = 17; // how far down a letter goes to make room for its legs and its eyes

export class Title extends Act {
  constructor(film, k) {
    super(film, k);
    this.hop = flat.map(() => 0); // how much is left of a jump, for letters that somebody has touched
    this.kick = 0; // beats of kicking that are left
    this.down = flat.map(() => false);
  }
  skip() {
    this.t = 99;
    this.down.fill(true);
  }
  shot(w, h, phone) {
    return phone
      ? this.above(w, h, 2.6, 2.9, { under: 0.5 })
      : {
          unit: Math.min(h * 0.262, w / 4.9),
          feet: Math.min(0.7, ((this.film.words(this.k)?.[1] ?? h) - 40) / h), // never behind the card
          eye: 1.5,
          away: 8.2,
          x: 0,
        };
  }
  marks() {
    const c = this.card,
      { edge, phone } = this.film;
    if (phone) {
      // large in front of the board, and out of the way when the street is there
      const k = ease((this.t - LEAP - flat.length * 0.3) / 1.6),
        y = c[1] - 32;
      return {
        botch: [edge.l + mix(94, 62, k), y, 1, mix(1, 0.56, k)],
        fetch: [edge.l + mix(250, 160, k), y + 3, 1, mix(1.02, 0.62, k)],
      };
    }
    return { botch: [c[2] + 82, 158, -1, 0.88], fetch: [c[2] + 232, 162, -1, 0.9] };
  }
  botch(b) {
    const c = this.card,
      { phone } = this.film,
      bob = [2, 0, -3, -1][Math.floor(wrap(b) * 4)];
    if (phone) return { ...holding(b, null, 0, { wave: true, look: [-0.4, -0.4], turn: -0.3 }) };
    return holding(b, [c[2] + 12, c[1] + 34 + bob, 2.9, 'fist'], 0, {
      wave: Math.floor(b / 4) % 2 === 0,
      look: this.t < 12 ? [-0.3, -0.7] : [0, 0],
      turn: this.t < 12 ? -0.35 : 0,
    });
  }
  fetch(b) {
    const bark = this.t < 14 ? false : Math.floor(b) % 8 === 7;
    return { ...Fetch.pose(b), look: [0.5, -0.4], tilt: -0.12, mouth: bark ? 'bark' : 'smile' };
  }
  // where everybody stands in the street
  street() {
    const { edge, phone } = this.film,
      W = edge.r - edge.l;
    if (!phone) {
      const row = letters.flatMap((r, i) => (i ? [null, ...r] : r)),
        [size, xs] = line(row, W * 0.875, 17, 1.9);
      return row
        .map((l, i) => l && { l, x: xs[i], y: 0, size, with: hands.bind(null, row, xs, i) })
        .filter(Boolean);
    }
    // a tall window: the last word carries a plank, and everybody else stands on that
    const [low, ...rest] = [...letters].reverse(),
      [s1, x1] = line(low, W * 0.84, 20, 1.9),
      up = -150 * s1,
      out = [];
    rest.reverse().forEach((row) => {
      const [s0, x0] = line(row, W * 0.93, 15, 1.7);
      row.forEach((l, i) =>
        out.push({ l, x: x0[i], y: up - 12, size: s0, plank: true, with: hands.bind(null, row, x0, i) }),
      );
    });
    low.forEach((l, i) =>
      out.push({ l, x: x1[i], y: 0, size: s1, under: rest.length > 0, with: hands.bind(null, low, x1, i) }),
    );
    this.plank = rest.length ? [W, up] : null;
    return out;
  }
  dance() {
    this.kick = 16;
    this.film.sound.play('kick');
  }
  press(x, y) {
    const i = flat.findIndex(
      (l) => Math.abs(x - l.x) < l.w * 0.6 * l.size && y < l.y + 8 && y > l.y - 150 * l.size,
    );
    if (i < 0 || this.t < LEAP + FLY + 4) return false;
    this.hop[i] = 1;
    this.film.sound.play('hop', {
      pitch: 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21][i % 10] / 12),
      pan: x / 700,
    });
    return true;
  }
  step() {
    const { film } = this,
      { edge, b, phone } = film,
      off = this.off,
      gone = film.u > 0.04;
    this.t += gone && this.t < 14 ? 0.4 : 1 / 8;
    this.kick = Math.max(0, this.kick - 1 / 8);
    const W = edge.r - edge.l,
      hang = phone
        ? board(edge.l + W * 0.075, edge.t + W * 0.215, edge.r - W * 0.075, this.card[1] - 190, true)
        : board(edge.l + W * 0.12, edge.t + 76, edge.r - W * 0.12, Math.min(this.card[1], 40) - 88),
      T = this.t,
      last = LEAP + flat.length * 0.3,
      up = T - last;
    this.foot = Math.max(...hang.map(([, y]) => y));
    // the board dips before it goes up
    this.lift =
      up < 0
        ? 0
        : up < 0.5
          ? 16 * Math.sin((up / 0.5) * Math.PI * 0.8)
          : 9 - ease((up - 0.5) / 1.9) * (edge.b - edge.t + 120);
    this.gone = up > 2.6;
    const kicking = this.kick > 0 || (this.film.u < 0.02 && Math.floor(b / 16) % 3 === 2),
      i4 = Math.floor(wrap(b) * 4);
    this.street().forEach((s, i) => {
      const { l } = s,
        go = LEAP + i * 0.3;
      if (T < go) {
        const awake = T > WAKE + i * 0.16,
          grown = clamp((T - GROW - i * 0.1) / 0.9);
        if (awake && !l.up) film.sound.play('blink', { pitch: 1 + i * 0.09, gain: 0.7 });
        l.up = awake;
        l.out = grown < 1 ? grown * (1 + 0.5 * Math.sin(grown * Math.PI)) : 1;
        const [x, y, size, tall] = hang[i],
          w = wait(b, l.me);
        l.step(
          {
            ...STILL,
            ...(l.out ? w : {}),
            tall,
            up: 0.3 * l.out,
            awake: awake ? 1 : 0,
            open: awake ? clamp((T - WAKE - i * 0.16) / 0.4, 0.3, 1) : 0,
            look: grown ? [0.2, 0.8] : [Math.sin(T * 2.2 + i) * 0.8, 0],
            mouth: grown ? 'oh' : 'smile',
          },
          x + off,
          y + ROOM * size * clamp(l.out),
          1,
          size,
        );
        if (grown)
          l.pose.feet = [
            [-0.13, 0.02 * i4, 0.5],
            [0.13, 0.02 * (3 - i4), 0.5],
          ];
        return;
      }
      l.out = 1;
      l.up = true;
      if (T < go + FLY) {
        const q = (T - go) / FLY,
          [x, y, size, tall] = hang[i],
          p = leap([x, y + ROOM * size, size], [s.x, s.y, s.size], q, 16);
        l.step(
          {
            ...wait(b, l.me),
            tall: mix(tall, 1, clamp(q * 1.6)),
            up: p.air ? 0.3 : 0.2,
            squash: p.squash,
            lean: p.air ? 0.12 * Math.sign(s.x - x) * p.vy : 0,
            feet: p.air
              ? [
                  [-0.2, 0.1, 0.7],
                  [0.2, 0.02, 0.9],
                ]
              : [
                  [-0.15, 0, 0],
                  [0.15, 0, 0],
                ],
            hands: [
              [-0.36, 0.42, -2, 'open'],
              [0.36, 0.42, -1.1, 'open'],
            ],
            look: [0, p.vy],
            mouth: 'oh',
          },
          p.at[0] + off,
          p.at[1],
          1,
          p.at[2],
        );
        [l.fast, l.air] = [p.vy, p.air];
        if (p.air && !l.off) film.sound.play('hop', { pitch: 1.2 - i * 0.04, gain: 0.7 });
        l.off = p.air;
        return;
      }
      if (!this.down[i]) {
        this.down[i] = true;
        film.bits.thump(s.x + off, s.y, s.size);
        film.sound.play('land', { pitch: 0.9 + 0.05 * i, pan: s.x / 700 });
      }
      l.air = false;
      const since = T - go - FLY,
        h = (this.hop[i] = Math.max(0, this.hop[i] - 0.09)),
        air = h ? Math.sin(Math.PI * clamp((1 - h) * 1.35 - 0.2)) : 0,
        // a wave of heads that runs along the row
        run =
          Math.floor(b / 8) % 2 && !kicking ? Math.max(0, Math.sin((b % 8) * 0.9 - i * 0.5)) ** 6 * 0.1 : 0,
        pose = wait(b, phone && s.under ? 0.3 : l.me),
        turn = Math.floor(b) % 2,
        sings = Math.floor(b * 2) % flat.length === i || (kicking && turn);
      if (s.under)
        pose.hands = [
          [-0.14, 0.62, -1.7, 'flat'],
          [0.14, 0.62, -1.44, 'flat'],
        ];
      else Object.assign(pose, s.with(off, s.y, s.size, b));
      if (kicking && !s.plank) {
        const leg = turn ? 1 : 0,
          k = [0.5, 1, 1, 0.45][i4];
        pose.feet[leg] = [(leg ? 1 : -1) * (0.15 + 0.3 * k), 0.36 * k, -0.9 * k];
        pose.up = 0.35;
        pose.lean = (leg ? -1 : 1) * 0.07;
      }
      if (since < 0.7) pose.squash = since < 0.25 ? 0.68 : since < 0.5 ? 1.12 : 0.97;
      if (gone) {
        pose.grip = null;
        pose.hands = [
          [-0.2, -0.24, 1.9, 'limp'],
          [0.38, 0.36 + 0.1 * Math.sin(b * Math.PI), -0.9 + 0.4 * Math.sin(b * Math.PI), 'open'],
        ];
      }
      l.step(
        {
          ...pose,
          up: pose.up + run,
          squash: pose.squash * (h > 0.86 ? 0.75 : 1),
          mouth: h ? 'oh' : sings ? 'sing' : 'smile',
          sing: 0.8,
          look: gone
            ? [0.8, 0]
            : film.hand.seen
              ? [clamp((film.hand.x - s.x - off) / 300, -1, 1), clamp((film.hand.y + 100) / 300, -1, 1)]
              : [Math.sin(i * 2) * 0.4, 0.1],
          happy: h && h < 0.7 ? 1 : 0,
          open: (Math.floor(b * 2) + i * 3) % 17 ? 1 : 0.05,
        },
        s.x + off,
        s.y - air * 80 * s.size,
        1,
        s.size,
      );
    });
  }
  back(pen) {
    const { edge } = this.film,
      off = this.off;
    if (off < edge.l * 2.6) return;
    if (!this.gone) this.paint(pen, edge, off);
    if (this.gone || this.lift < -40)
      for (const s of this.street())
        if (!s.plank && this.down[flat.indexOf(s.l)]) pen.shade(s.x + off + 6, s.y, s.l.w * s.size * 0.62);
    const order = this.street();
    if (this.plank && this.down.every(Boolean)) {
      for (const s of order) if (!s.plank) s.l.draw(pen);
      const [W, up] = this.plank,
        low = order.find((s) => !s.plank).l,
        y = low.at[0][1] * low.size - 12;
      pen.shape(
        [
          [-W * 0.485, y - 12],
          [0, y - 10],
          [W * 0.485, y - 12],
          [W * 0.487, y + 2],
          [0, y + 4],
          [-W * 0.487, y + 2],
        ].map(([a, c]) => [a + off, c]),
        { fill: PAINT.bone, soft: false },
      );
      for (const s of order)
        if (s.plank) {
          s.l.y += y - 12 - up + 12;
          s.l.draw(pen);
        }
      return;
    }
    for (const { l } of order) if (!l.air) this.one(pen, l);
    for (const { l } of order) if (l.air) this.one(pen, l);
  }
  one(pen, l) {
    if (l.air) {
      // lines that stay behind for a moment
      const s = l.size;
      for (const k of [-0.32, 0, 0.32])
        pen.stroke(
          [
            [l.x + k * l.w * s, l.y - 50 * s - l.fast * 70 * s],
            [l.x + k * l.w * s, l.y - 50 * s - l.fast * (150 + 40 * Math.abs(k)) * s],
          ],
          { line: 1.5, ink: PAINT.cream, ends: [0.9, 0.1] },
        );
    }
    // on the board every letter has a pale edge, like a sign
    if (l.out < 0.99)
      pen.shape(
        l.lines[0].map(([x, y]) => l.warp(x, y)).map(([x, y]) => [l.x + x * l.size, l.y + y * l.size]),
        { line: 4.2, ink: PAINT.cream, soft: false, under: 0 },
      );
    l.draw(pen);
  }
  paint(pen, { l, t, r, b: d }, off) {
    const W = r - l,
      y = this.lift,
      box = (e, f = e) => [
        [l + e, t + f],
        [r - e, t + f],
        [r - e, d - f],
        [l + e, d - f],
      ];
    pen.push(off, y);
    pen.shape(box(-30), { fill: '#43201a', soft: false });
    const c = [(l + r) / 2, t + (d - t) * 0.42];
    pen.clip(
      box(14),
      () => {
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * Math.PI * 2,
            q = 0.09;
          pen.shape(
            [
              c,
              [c[0] + Math.cos(a - q) * W * 1.2, c[1] + Math.sin(a - q) * W * 1.2],
              [c[0] + Math.cos(a + q) * W * 1.2, c[1] + Math.sin(a + q) * W * 1.2],
            ],
            { fill: '#5a2c22', line: 0, soft: false },
          );
        }
      },
      false,
    );
    pen.shape(box(16), { line: 2.2, ink: PAINT.ochre, soft: false, under: 0 });
    pen.shape(box(25), { line: 0.9, ink: PAINT.cream, soft: false, under: 0 });
    const { phone } = this.film;
    pen.write(`with ${cast.robot} and ${cast.dog}`, c[0], this.foot + (phone ? 62 : 54), phone ? 27 : 34, {
      fill: PAINT.ochre,
      wide: W * 0.8,
    });
    // the ropes it hangs on
    for (const s of [-1, 1])
      pen.tubes(
        [
          {
            p: [
              [c[0] + s * W * 0.36, d + 60 - (d - t) - 90],
              [c[0] + s * W * 0.36, t - 900],
            ],
            r: 5,
          },
        ],
        { fill: PAINT.bone },
      );
    pen.pop();
  }
}
