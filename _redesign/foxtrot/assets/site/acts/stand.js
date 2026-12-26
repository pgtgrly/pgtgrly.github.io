/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bandstand on wheels: one number for every talk. The microphone is ill with nerves, swallows all the way down, and then sings
// as if nothing had been the matter. The cloth behind him says which town it is.
import { PAINT } from '../draw/ink.js';
import { Fetch } from '../cast/fetch.js';
import { Mike } from '../cast/mike.js';
import { cheering, leading } from '../cast/poses.js';
import { wrap } from '../cast/steps.js';
import { Act, clamp, ease } from './act.js';
import { town } from './view.js';

const LOOP = 20, // beats for one number
  GULP = 4.6,
  SING = 6,
  BOW = 16;

export class Stand extends Act {
  constructor(film, k) {
    super(film, k);
    this.mike = new Mike();
    this.rows = [...film.rows[k].querySelectorAll('[data-place]')];
    this.n = 0;
    this.roll = 1; // how far the cloth is down
    this.show(0);
  }
  get perch() {
    return 0.5;
  }
  shot(w, h, phone) {
    return phone
      ? this.above(w, h, 2.72, 2.3, { under: 0.24 })
      : this.beside(w, h, 0.29, 1.98, 1.42, { feet: 0.74 });
  }
  marks() {
    const { edge, phone } = this.film;
    return phone
      ? { botch: [edge.l + 44, 24, 1, 0.62], fetch: [edge.r - 54, 26, -1, 0.68] }
      : { botch: [-338, 58, 1, 1.02], fetch: [-196, 84, 1, 0.98] };
  }
  botch(b) {
    return this.t % LOOP > BOW ? cheering(b) : leading(b, { turn: 0.55 });
  }
  fetch(b) {
    const t = this.t % LOOP,
      howl = t > SING && t < BOW && Math.floor(b / 2) % 2;
    return {
      ...Fetch.pose(b),
      look: [0.3, -0.7],
      nod: howl ? -0.62 : -0.16,
      head: [howl ? -5 : 0, howl ? 3 : [4, 2, -2, 0][Math.floor(wrap(b) * 4)]],
      mouth: howl ? 'bark' : 'smile',
      happy: howl ? 1 : 0,
    };
  }
  // the talks that are on the page now: those in a closed list wait
  get list() {
    return this.rows.filter((li) => !li.closest('details:not([open])'));
  }
  show(n) {
    const { list } = this;
    if (!list.length) return;
    this.n = ((n % list.length) + list.length) % list.length;
    this.rows.forEach((li) => li.toggleAttribute('data-on', li === list[this.n]));
    this.place = list[this.n].dataset.place;
    this.year = list[this.n].dataset.year;
  }
  next() {
    this.t = Math.ceil(this.t / LOOP) * LOOP;
    this.change();
    this.film.redraw();
  }
  change() {
    this.show(this.n + 1);
    this.roll = 0;
    this.speed = 0;
    this.film.sound.play('blind');
  }
  press(x, y) {
    const m = this.mike;
    if (m.x === undefined || Math.abs(x - m.x) > 60 || y > m.y || y < m.y - 230) return false;
    this.fright = 14;
    this.film.sound.play('gulp', { pan: 0.3 });
    return true;
  }
  still() {
    this.t = SING + 1;
    this.roll = 1;
  }
  step() {
    const { film } = this,
      { b, bits, sound } = film,
      was = this.t % LOOP,
      passed = (at) => was < at && this.t % LOOP >= at;
    if (film.calm) this.t = Math.min(this.t + 1 / 8, SING + 2.2);
    else if (this.here || was > 0) this.t += 1 / 8;
    const t = this.t % LOOP;
    if (was > t && !film.calm) this.change();
    if (passed(GULP)) {
      this.mike.swallow();
      sound.play('gulp', { pan: 0.3 });
    }
    // the cloth falls, and bounces on its cord
    if (!film.calm) {
      this.speed = ((this.speed ?? 0) + (1 - this.roll) * 0.1) * 0.8;
      this.roll += this.speed;
    }
    this.fright = Math.max(0, (this.fright ?? 0) - 1);
    const sing = t > SING && t < BOW && !this.fright,
      nerves = this.fright ? 1 : t < GULP ? 0.8 : t < SING ? 0.25 : 0,
      [x, y, s] = this.at(0.05, 0.45, 8.75),
      phone = film.phone;
    let pose = Mike.pose(b, {
      nerves,
      sing: sing ? 0.35 + 0.6 * Math.abs(Math.sin(b * Math.PI * (Math.floor(b / 4) % 2 ? 1 : 0.5))) : 0,
      big: sing ? 1 : 0,
    });
    if (t >= BOW) {
      const d = Math.sin(clamp((t - BOW - 0.4) / 1.6) * Math.PI);
      pose = {
        ...pose,
        lean: 0.5 * d,
        bend: 0.3 * d,
        hands: [
          [-0.2 - 0.2 * d, -0.1, 2.6, 'open'],
          [0.02, 0.14, -2.7, 'flat'],
        ],
        mouth: 'smile',
        happy: 1,
        squash: 1,
        shake: 0,
      };
    }
    this.size = s * (phone ? 1.08 : 1.12);
    this.mike.step(pose, x, y, 1, this.size);
    if (nerves > 0.5 && film.frame % 5 === 0)
      bits.add('drop', x + (film.frame % 2 ? 26 : -26) * s, y - 190 * s, {
        vx: film.frame % 2 ? 5 : -5,
        vy: -6,
        g: 1.3,
        size: 0.7,
        life: 12,
      });
    if (sing && film.frame % 8 === 0)
      bits.add('note', x + (film.frame % 16 ? 34 : -44) * s, y - 160 * s, {
        vx: film.frame % 16 ? 3.4 : -3.4,
        vy: -4.5,
        size: 1.05,
        life: 22,
        two: film.frame % 32 > 15,
        paint: PAINT.ink,
      });
  }
  back(pen) {
    const [l, d, s] = this.at(-1.06, 0.62, 8.36),
      [r, u] = this.at(1.06, 1.93, 8.36),
      w = r - l,
      h = d - u,
      long = h * clamp(this.roll, 0.02, 1.08),
      mid = (l + r) / 2;
    if (r < this.film.edge.l || l > this.film.edge.r) return;
    pen.push(mid, u);
    pen.clip(
      [
        [-w / 2 - 3, -4],
        [w / 2 + 3, -4],
        [w / 2 + 3, long],
        [-w / 2 - 3, long],
      ],
      () => {
        pen.push(0, long - 13 * s);
        town(pen, this.place ?? '', w, h);
        pen.pop();
      },
      false,
    );
    pen.shape(
      [
        [-w / 2, 0],
        [w / 2, 0],
        [w / 2, long],
        [-w / 2, long],
      ],
      { line: 1, soft: false },
    );
    pen.shape(
      [
        [-w / 2, long - 14 * s],
        [w / 2, long - 14 * s],
        [w / 2, long + 2],
        [-w / 2, long + 2],
      ],
      { fill: PAINT.cream, line: 0.8, soft: false },
    );
    // the name of the place, on a ribbon
    if (this.place && this.roll > 0.4) {
      const at = long - h * 0.87,
        half = w * 0.4;
      pen.shape(
        [
          [-half - 16, at - 9],
          [half + 16, at - 9],
          [half + 7, at + 4],
          [half + 16, at + 17],
          [-half - 16, at + 17],
          [-half - 7, at + 4],
        ],
        { fill: PAINT.red, line: 0.8, soft: false },
      );
      pen.shape(
        [
          [-half, at - 15],
          [half, at - 15],
          [half, at + 13],
          [-half, at + 13],
        ],
        { fill: PAINT.cream, line: 0.9, soft: false },
      );
      pen.write(this.place, 0, at + 7, 23, { wide: half * 1.9 });
    }
    pen.tubes(
      [
        {
          p: [
            [-w / 2 - 7, 0],
            [w / 2 + 7, 0],
          ],
          r: 6 * s,
        },
      ],
      { fill: PAINT.ochre },
    );
    // the cord it is pulled by, with a ring
    const cord = 16 * (1 - ease(this.roll));
    pen.stroke(
      [
        [0, long + 2],
        [0, long + 14 + cord],
      ],
      { line: 0.8, ends: [0.9, 0.9], soft: false },
    );
    pen.pop();
    pen.shade(this.mike.x, this.mike.y + 2, 30 * this.size);
    this.mike.draw(pen);
  }
}
