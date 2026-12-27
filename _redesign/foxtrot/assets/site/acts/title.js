/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The whole name is dancing in the street on the first beat.
import { PAINT } from '../draw/ink.js';
import { wait, wrap } from '../cast/steps.js';
import { holding } from '../cast/poses.js';
import { Fetch } from '../cast/fetch.js';
import { Act, clamp } from './act.js';
import { flat, hands, letters, line } from './letters.js';

export class Title extends Act {
  constructor(film, k) {
    super(film, k);
    this.hop = flat.map(() => 0); // how much is left of a jump, for letters that somebody has touched
    this.kick = 0; // beats of kicking that are left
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
      const y = c[1] - 32;
      return { botch: [edge.l + 62, y, 1, 0.56], fetch: [edge.l + 160, y + 3, 1, 0.62] };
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
      this.plank = null;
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
    if (i < 0) return false;
    this.hop[i] = 1;
    this.film.sound.play('hop', {
      pitch: 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21][i % 10] / 12),
      pan: x / 700,
    });
    return true;
  }
  step() {
    const { film } = this,
      { b, phone } = film,
      off = this.off,
      gone = film.u > 0.04;
    this.t += 1 / 8;
    this.kick = Math.max(0, this.kick - 1 / 8);
    const kicking = this.kick > 0 || (this.film.u < 0.02 && Math.floor(b / 16) % 3 === 2),
      i4 = Math.floor(wrap(b) * 4);
    this.street().forEach((s, i) => {
      const { l } = s;
      l.out = 1;
      const h = (this.hop[i] = Math.max(0, this.hop[i] - 0.09)),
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
    const order = this.street();
    for (const s of order) if (!s.plank) pen.shade(s.x + off + 6, s.y, s.l.w * s.size * 0.62);
    if (this.plank) {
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
    for (const { l } of order) l.draw(pen);
  }
}
