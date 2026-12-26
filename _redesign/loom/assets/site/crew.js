/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch at work in the studio's cloth, eight poses a second. What each of them does now is a mood; a mood gives a pose for every beat.
import { clamp } from './kit/shape.js';
import * as robot from './crew/botch.js';
import * as dog from './crew/fetch.js';
import { Darner } from './crew/darner.js';

const BEAT = 1 / 8,
  RUN = 1 / 15; // she takes shorter steps when she runs
const BOTCH = { ...robot, draw: robot.botch },
  FETCH = { ...dog, draw: dog.fetch };
const RUNS = new Set(['runs', 'flees']);
const BRACED = { eyes: 'wide', mouth: 'oh', y: 2, left: [19, 40], right: [19, 40], chain: false };
// four steps of a run: how far each foot is out, and how high
const STEPS = [
  [
    [-9, 1],
    [8, 6],
    [9, 2],
    [-7, 7],
  ],
  [
    [-3, 0],
    [2, 9],
    [3, 0],
    [-1, 9],
  ],
  [
    [7, 6],
    [-8, 1],
    [-7, 7],
    [9, 1],
  ],
  [
    [2, 9],
    [-3, 0],
    [-1, 9],
    [3, 0],
  ],
];

export class Crew {
  constructor(w) {
    this.w = w;
    this.beat = this.stride = 0;
    this.n = 0; // beats so far
    this.card = 0; // where Botch is in the chain of cards
    this.robot = { mood: 'reads', since: 0 };
    this.dog = { mood: 'home', since: 0, x: 0, dir: -1, tug: 60 };
    this.darner = new Darner(w, FETCH, STEPS);
    this.stroked = 0;
  }
  // the page has been read again: put them where it says
  place() {
    const { w } = this,
      e = w.parts.find((p) => p.kind === 'studio');
    this.e = e?.crew.robot?.h > 1 ? e : null;
    this.darner.place();
    if (!this.e) return;
    const { robot: a, dog: b } = e.crew,
      ka = a.h / robot.SIZE[1],
      kb = b.h / dog.SIZE[1];
    this.robot.f = w.figures.add(BOTCH, ka);
    this.dog.f = w.figures.add(FETCH, kb, true);
    this.robot.at = [a.x, e.y0 + a.y];
    this.dog.at = [b.x, e.y0 + b.y];
    this.robot.mood = 'reads';
    this.dog.mood = 'home';
    this.#show();
  }
  #show() {
    const { figures } = this.w;
    figures.pose(this.robot.f, this.#botch(), ...this.robot.at);
    const d = this.dog,
      p = this.#fetch();
    if (RUNS.has(d.mood)) figures.pose(d.f, p, d.x - d.f.w * (d.dir > 0 ? 0.92 : 0.08), d.y, true);
    else if (d.mood === 'away') figures.pose(d.f, null);
    else figures.pose(d.f, p, d.at[0], d.at[1] + (p.up ?? 0) * d.f.k);
  }
  feel(who, mood) {
    Object.assign(this[who], { mood, since: 0 });
  }

  /* ---- what happens to them ---- */
  light() {
    this.feel('robot', 'strikes');
  }
  bang() {
    this.feel('robot', 'slipped');
    this.feel('dog', 'away');
  }
  // she takes the thread and runs; mend.js uncovers the picture where she has been
  mend() {
    if (!this.e) return this.w.mend.end();
    this.feel('dog', 'runs');
    this.after = () => {
      this.w.fuse.whole();
      this.feel('robot', 'cheers');
      this.w.sound.play('whole');
    };
  }
  // another app: the band is woven again in one run
  change(d) {
    const { w, e } = this;
    this.feel('robot', 'feeds');
    w.mend.begin({
      from: e.y0 + e.rows[0],
      to: e.y0 + e.rows[1],
      high: e.rows[1] - e.rows[0],
      pace: w.D.nx / 0.95,
      dir: d > 0 ? -1 : 1,
    });
    this.feel('dog', 'runs');
    this.after = null;
  }
  greet(who) {
    const { sound } = this.w,
      m = this[who].mood;
    if (who === 'robot' && (m === 'reads' || m === 'cheers')) {
      this.feel('robot', 'hello');
      sound.play('hello', { pan: -0.2 });
    }
    if (who === 'dog' && !RUNS.has(m) && m !== 'away') {
      this.feel('dog', 'barks');
      sound.play('bark', { pan: 0.5 });
    }
  }
  stroke() {
    if (this.dog.mood === 'home') this.stroked = 1.2;
  }
  // who is under this place on the page?
  under(x, y) {
    if (!this.e) return null;
    const { pitch } = this.w,
      [i, j] = [Math.floor(x / pitch), Math.floor(y / pitch)];
    if (this.dog.f.over(i, j)) return 'dog';
    if (this.robot.f.over(i, j)) return 'robot';
    const [a, b, r] = this.e.heart;
    return Math.hypot(i - a, j - b - this.e.y0) < r * 1.6 ? 'bomb' : null;
  }

  /* ---- time ---- */
  get seen() {
    const { w, e } = this;
    return e && w.Y + w.H > e.y0 * w.pitch && w.Y < (e.y0 + e.n) * w.pitch && w.weaving.fell > e.y0 * w.pitch;
  }
  step(dt) {
    const { w, dog: d } = this;
    this.darner.step(dt);
    if (!this.e) return;
    this.stroked = Math.max(0, this.stroked - dt);
    if (d.mood === 'runs') this.#run(dt);
    if (d.mood === 'flees') this.#flee(dt);
    if (!this.seen) return;
    this.beat += dt;
    this.stride += dt;
    if (this.beat >= BEAT) {
      this.beat = Math.min(BEAT, this.beat - BEAT);
      this.n++;
      this.robot.since++;
      if (!w.mend.torn) w.figures.pose(this.robot.f, this.#botch(), ...this.robot.at);
      if (!RUNS.has(d.mood)) {
        d.since++;
        const p = this.#fetch();
        if (d.mood !== 'away') w.figures.pose(d.f, p, d.at[0], d.at[1] + (p.up ?? 0) * d.f.k);
        else if (d.f.now) w.figures.pose(d.f, null);
      }
    }
    if (RUNS.has(d.mood) && this.stride >= RUN) {
      this.stride = 0;
      d.since++;
      this.#show();
    }
  }
  // out over the edge of the cloth, before it blows up
  #flee(dt) {
    const { w, dog: d } = this;
    d.dir = 1;
    d.x += (w.D.nx / 0.8) * dt;
    if (d.x > w.D.nx + d.f.w * 1.4) this.feel('dog', 'away');
  }
  #run(dt) {
    const { w, dog: d, e } = this,
      { mend } = w;
    if (mend.on) {
      const strip = mend.row;
      d.dir = mend.dir;
      const done = mend.step(dt);
      if (mend.on && mend.row !== strip) w.sound.play('shuttle', { pan: -mend.dir * 0.6 });
      d.x = mend.x;
      const ground = Math.min(e.y0 + e.ground, mend.on ? mend.row + mend.high : 1e9);
      d.y = ground - d.f.h + 2;
      if (!done) return;
      w.sound.play('beat');
      this.after?.();
      this.after = null;
      // she comes out of the edge she ran to, on her way home
      d.dir = d.x > w.D.nx / 2 ? -1 : 1;
      return;
    }
    const home = d.at[0] + d.f.w * (d.dir > 0 ? 0.92 : 0.08),
      left = home - d.x,
      go = (w.D.nx / 0.7) * dt;
    d.y = d.at[1];
    if (Math.abs(left) <= go) {
      d.x = home;
      this.feel('dog', 'home');
    } else d.x += Math.sign(left) * go;
  }

  /* ---- poses ---- */
  // which way to look: at the ember, else at the pointer, else about
  #look() {
    const { w, e, n } = this,
      { ember } = w.fuse;
    let to = null;
    if (ember.k > 0) to = [ember.x, ember.y];
    else if (w.hands?.on > 0) to = [w.hands.x, w.hands.y + w.Y];
    if (!to) return [Math.sin(n * 0.045) > 0.6 ? 3 : Math.sin(n * 0.045) < -0.75 ? -2 : 0, 0];
    const { robot: a } = e.crew,
      [u, v] = [to[0] / w.pitch - a.x - a.w / 2, to[1] / w.pitch - e.y0 - a.y - a.h * 0.3];
    return [clamp(Math.round(u / 26), -3, 3), clamp(Math.round(v / 30), -2, 2)];
  }
  #botch() {
    const { n, w } = this,
      { mood, since } = this.robot,
      calm = w.calm,
      pull = calm ? 0 : Math.floor(n / 4) % 6,
      p = {
        y: calm || n % 10 < 6 ? 0 : 1,
        look: this.#look(),
        eyes: !calm && n % 37 === 0 ? 'shut' : 'open',
        card: this.card,
        left: [24, 72 + (pull === 1 ? -5 : pull === 2 ? 3 : 0)],
        right: [25, 76],
      };
    if (mood === 'reads') {
      if (!calm && pull === 2 && n % 4 === 0) this.card++;
      return p;
    }
    if (mood === 'hello') {
      if (since > 13) this.feel('robot', 'reads');
      return {
        ...p,
        eyes: 'happy',
        lean: since & 2 ? 1 : -1,
        right: since & 1 ? [36, 32] : [31, 28],
        glow: since & 1,
      };
    }
    if (mood === 'strikes') return this.#strikes(p, since);
    if (mood === 'slipped') return { ...p, ...BRACED };
    if (mood === 'feeds') {
      this.card += 2;
      if (since > 9) this.feel('robot', 'reads');
      return { ...p, look: [2, 2], y: since & 1, left: since & 1 ? [24, 64] : [25, 78], glow: since & 1 };
    }
    // cheers: it is whole again
    if (since > 15) this.feel('robot', 'reads');
    const up = since & 1 ? 34 : 29;
    return {
      ...p,
      eyes: 'happy',
      y: since & 1 ? -1 : 1,
      left: [30, up],
      right: [30, up],
      glow: since & 1,
      chain: false,
    };
  }
  // the match goes to the end of the cord; then it is wise to step back
  #strikes(p, since) {
    const { fuse } = this.w,
      { spark, crew } = this.e,
      { f } = this.robot,
      hand = [(spark[0] - crew.robot.x) / f.k - 40 - 9, (spark[1] - crew.robot.y) / f.k + 9];
    if (!fuse.lit) this.feel('robot', 'reads');
    if (since < 7) return { ...p, look: [3, 2], match: since > 0, right: hand };
    if (fuse.burn > 0.72) return { ...p, ...BRACED, lean: -1 };
    return { ...p, right: [22, 74] };
  }
  #fetch() {
    const { n, w } = this,
      d = this.dog,
      { mood, since } = d,
      { fuse } = w;
    if (RUNS.has(mood)) {
      const s = STEPS[since & 3];
      return {
        feet: s,
        right: d.dir > 0,
        y: since & 1 ? -2 : 1,
        tail: since & 1 ? 4 : -3,
        ear: since & 1 ? 7 : 4,
        head: [-2, since & 1 ? 1 : 0],
        open: 1,
      };
    }
    const wag = this.stroked > 0 ? (n & 1 ? 5 : -4) : n % 6 < 3 ? 2 : -1,
      p = {
        tail: w.calm ? 0 : wag,
        eyes: this.stroked > 0 ? 'happy' : !w.calm && n % 29 === 3 ? 'shut' : 'open',
      };
    if (fuse.lit && fuse.burn > 0.55) {
      // she has seen this before
      if (fuse.burn > 0.84) {
        this.feel('dog', 'flees');
        Object.assign(d, { x: d.at[0] + d.f.w * 0.92, y: d.at[1] });
      }
      return { ...p, eyes: 'wide', ear: 5, y: 3, tail: 0, right: 1, head: [0, 2] };
    }
    if (mood === 'barks') {
      if (since > 9) this.feel('dog', 'home');
      const up = [0, -5, -9, -6, 0, 0, -5, -8, -4, 0][since] ?? 0;
      return {
        ...p,
        up,
        eyes: 'happy',
        open: +(since % 5 < 3),
        ear: up ? 6 : 1,
        tail: since & 1 ? 5 : -4,
        feet: up ? STEPS[1] : undefined,
      };
    }
    if (mood === 'tugs') return this.#tugs(p, since);
    if (!w.calm && --d.tug < 0 && !fuse.lit && !w.mend.on) {
      d.tug = 110;
      this.feel('dog', 'tugs');
    }
    return p;
  }
  // a loose end sticks out of the cloth, and she cannot leave it alone. The cloth really puckers
  #tugs(p, since) {
    const { w, dog: d } = this,
      { slack } = w.hands,
      k = clamp((since - 3) / 8) * (since & 1 ? 1 : 0.82);
    if (since > 13) {
      this.feel('dog', 'home');
      w.sound.play('twang', { pan: 0.4 });
      return p;
    }
    if (since > 2) {
      const [a, b] = dog.mouth({ head: [-4, 8] });
      slack.x = (d.at[0] + (a - 4) * d.f.k) * w.pitch;
      slack.y = (d.at[1] + (b + 1) * d.f.k) * w.pitch;
      slack.a = 0.75 * k;
    }
    return {
      ...p,
      head: [-4 + (since > 3 ? (since & 1) * 2 : 0), 8],
      ear: 4,
      y: 2,
      eyes: since & 1 ? 'open' : 'happy',
      tail: since & 1 ? 5 : -4,
    };
  }
}
