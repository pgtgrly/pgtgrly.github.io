/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch leads a visitor down the avenue. Each tower holds the text of a different post or talk.
import { clamp, smooth } from './kit/shape.js';
import { COLUMN } from './engrave.js';
import { READ } from './city.js';
import { Fetch, towards } from './crew.js';
import { rod } from './joints.js';
import { before } from './ride.js';

const SIZE = 3.5; // metres to one of his units: he is about as tall as two floors
const LANE = 9; // how far from the middle of the avenue he runs
const FAST = 105; // metres a second
const HIGH = 11.2; // how high up a found line stops, in metres
const TRAIL = 26; // how many pieces of light he leaves behind him
const NEXT = 1; // the stop he belongs to

export class Hunt {
  constructor({ ride, shelves, at, model, pictures, two, play, signal }) {
    Object.assign(this, { ride, shelves, two, play, wear: pictures.wear });
    this.word = [0, pictures.spare, 1, 0]; // where the word he wears is written, and how long it is
    this.dog = new Fetch(SIZE, this.word);
    this.group = model(80);
    this.tower = shelves[0];
    this.row = 0; // the line that is level with the eyes. A tower that is opened starts with its title
    this.goal = 0;
    this.mark = [0, 0];
    this.run = null;
    this.after = 0;
    this.trail = [];
    this.dog.at = this.spot(this.tower);
    this.reading = { uWho: this.tower.seed, uLine: this.row, uMark: this.mark };
    // A very long article can take up two towers. Visit the one with its title.
    const choices = shelves.map((t) => t.shelf).filter((i) => at[i - 1]?.of !== at[i].of);
    const follow = document.querySelector('.follow');
    const label = document.querySelector('.tower');
    const link = document.createElement('a');
    let stop = 0;
    const show = () => {
      const shelf = choices[stop];
      const { title, url } = at[shelf].of;
      link.href = url;
      link.textContent = title;
      const badge = at[shelf].lines[0].split(' ')[0].slice(0, 9);
      this.wear(badge);
      this.word[3] = badge.length;
    };
    label.append(link);
    show();
    follow.hidden = choices.length < 2;
    follow.addEventListener(
      'click',
      () => {
        stop = (stop + 1) % choices.length;
        show();
        const shelf = choices[stop];
        this.seek({ shelf, from: 0, to: Math.min(COLUMN.signs, at[shelf].lines[0].length) });
      },
      { signal },
    );
  }
  // which line is level with the eyes while a tower shows its text from the top
  rest(t) {
    return (t.h - 1 - READ.eye) / t.line;
  }
  spot(t) {
    return this.two() ? [t.x - 9.5, 0, t.z + 15] : [t.x - 14.2, 0, t.z + 14]; // at the edge of the page, not in front of it
  }
  seek(hit) {
    const t = this.shelves[hit.shelf];
    const from = [...this.dog.at];
    const to = this.spot(t);
    const row = Math.floor(hit.from / COLUMN.step);
    this.found = { row: hit.to ? row - (READ.eye - HIGH) / t.line : 0, mark: [hit.from, hit.to] };
    this.mark = [0, 0];
    this.dog.puzzled = false;
    if (t === this.tower && !this.run) {
      this.dog.does = 'sniff';
      this.after = 0.55;
      this.ride.go(before(t, this.two()), 0.8);
      return;
    }
    const x = clamp(from[0], -LANE, LANE);
    const way = [
      from,
      [x, 0, from[2] + (to[2] > from[2] ? 12 : -12)],
      [clamp(to[0], -LANE, LANE), 0, to[2] + (to[2] > from[2] ? -12 : 12)],
      to,
    ];
    const long = way.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - way[i][0], p[2] - way[i][2]), 0);
    this.run = { way, k: 0, secs: clamp(long / FAST, 0.75, 1.9), t };
    this.ride.go(before(t, this.two()), this.run.secs + 0.75);
    this.dog.does = 'run';
    this.play('run', { secs: this.run.secs });
  }
  arrive() {
    const { t } = this.run;
    this.run = null;
    this.tower = t;
    this.row = this.rest(t);
    this.dog.does = 'sniff';
    this.after = 0.5;
  }
  tick(dt) {
    const { dog, ride } = this;
    const near = Math.abs(ride.u - NEXT) < 0.62;
    this.models = near ? [{ group: this.group, at: dog.at, wide: 1 }] : [];
    if (Math.abs(ride.u - NEXT) > 0.16 && ride.off?.to) ride.go(null, 0.9);
    if (!near) return;
    if (this.run) this.gallop(dt);
    else if (this.after > 0) {
      this.after -= dt;
      if (this.after <= 0) {
        dog.does = 'sit';
        if (this.found) {
          this.goal = this.found.row;
          this.mark = this.found.mark;
          if (this.mark[1]) {
            dog.joy = 2.4;
            this.play('bark');
            this.play('find', { wait: 0.12 });
          }
        }
      }
    } else if (this.after < 0) {
      this.after = Math.min(0, this.after + dt);
      if (!this.after) dog.does = 'sit';
    }
    const t = this.tower;
    const goal = this.run || this.after > 0 ? this.row : this.goal;
    this.row += (goal - this.row) * (1 - Math.exp(-dt * 6));
    const line = this.run && this.run.k > 0.6 ? this.rest(this.run.t) : this.row;
    this.reading = {
      uWho: (this.run && this.run.k > 0.6 ? this.run.t : t).seed,
      uLine: line,
      uMark: this.mark,
    };
    if (!this.run) {
      const face = Math.atan2(ride.pose.eye[0] - dog.at[0], ride.pose.eye[2] - dog.at[2]);
      dog.face += (face + 0.7 - dog.face) * (1 - Math.exp(-dt * 5)); // half towards us, half towards the tower
      dog.look = towards(dog, this.mark[1] && dog.t % 5 < 3 ? [t.x, HIGH, t.z + t.d] : ride.pose.eye);
    }
    dog.tick(dt);
    this.light(dt);
    this.pools = [{ x: dog.at[0], z: dog.at[2], wide: 5, hue: [0.05, 0.13, 0.1] }];
  }
  gallop(dt) {
    const { run, dog } = this;
    run.k = Math.min(1, run.k + dt / run.secs);
    const u = smooth(0, 1, run.k) * 0.5 + run.k * 0.5;
    const [a, b, c, d] = run.way;
    // a soft curve through the four points of the way
    const v = 1 - u;
    const was = dog.at;
    dog.at = [0, 1, 2].map(
      (i) => v ** 3 * a[i] + 3 * v * v * u * (b[i] * 1.05) + 3 * v * u * u * (c[i] * 1.05) + u ** 3 * d[i],
    );
    dog.speed = Math.hypot(dog.at[0] - was[0], dog.at[2] - was[2]) / Math.max(dt, 1e-3);
    if (dt) dog.face = Math.atan2(dog.at[0] - was[0], dog.at[2] - was[2]);
    // he sniffs along the towers, and each one he passes wakes up
    for (const t of this.shelves)
      if (Math.abs(t.z + t.d - dog.at[2]) < 20) {
        if (!run[t.shelf]) this.play('pass', { pan: t.side * 0.7, gain: 0.7 });
        run[t.shelf] = true;
        t.glow = 1.7;
      }
    if (run.k === 1) this.arrive();
  }
  // the shutter is open while he runs, so his collar, his feather of a tail and his back leave lines in the air
  light(dt) {
    const { dog } = this;
    const parts = dog.parts();
    const fast = clamp((dog.speed - 14) / 40, 0, 1) * (this.run ? 1 : 0);
    if (this.run)
      this.trail.unshift({
        a: dog.point('tail3', [0, 0.26, 0]),
        b: dog.point('neck', [0, 0.05, 0]),
        c: dog.point('body', [0, 0.27, 0]),
        k: fast,
      });
    this.trail.length = Math.min(this.trail.length, TRAIL);
    for (const t of this.trail) t.k *= Math.exp(-dt * 3.4);
    if (!this.run && this.trail[0]?.k < 0.02) this.trail.length = 0;
    const lines = [];
    for (let i = 0; i < this.trail.length - 1; i++)
      for (const [n, hue, wide] of [
        ['a', [0.62, 1, 0.75], 0.1],
        ['b', [1, 0.34, 0.06], 0.13],
      ]) {
        const { m, long } = rod(this.trail[i][n], this.trail[i + 1][n]);
        if (long < 40)
          lines.push({
            m,
            half: [wide, long, wide],
            round: wide * 0.9,
            coat: hue,
            kind: 'light',
            glow: 1.5 * this.trail[i].k,
            rough: -1,
          });
      }
    this.group.set([...parts, ...lines.slice(0, 80 - parts.length)]);
  }
}
