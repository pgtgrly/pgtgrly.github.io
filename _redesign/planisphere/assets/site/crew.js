/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch on their rock: how they stand, look, wave, run and bring back a star. camp.js says what they are made of.
import { M, TAU, add, clamp, mix, smooth, unit } from './make.js';
import { BONES, JOINTS, LANTERN, heightAt } from './camp.js';
import { mod } from './sky.js';
import { turned, flip, turnBy } from './turns.js';
import { front } from './views.js';
import { canvas, still } from './stage.js';
import { project, live } from './moment.js';
import { fall } from './crossing.js';
import { sign } from './written.js';

const BOTCH = [-0.02, 0.1], // where they stand on the rock
  FETCH = [-0.62, -0.08],
  AT_WORK = 0.86, // how far Botch is turned to the telescope: 0 is towards us
  LANDS = [1.7, 1.9], // where Fetch's stars come down
  SPOTS = [
    [0.12, -0.46],
    [0.46, -0.42],
    [-0.52, -0.5],
  ], // and where they are put
  FALLS = 0.62, // seconds a star takes to come down
  RUNS = 2.9, // metres a second
  WAVES = 3.4, // seconds
  WARM = [1, 0.62, 0.28],
  STAR = [1, 0.86, 0.55];

const near = (v, to, rate, dt) => (still ? to : v + (to - v) * (1 - Math.exp(-dt * rate)));
const at = (p, ...turns) => M.all(M.at(...p), ...turns);
const NOTHING = M.size(0);

/* ---------- a way for a dog ---------- */
// a smooth line through points, walked at an even pace
function way(points) {
  const P = [points[0], ...points, points.at(-1)],
    line = [];
  for (let i = 1; i < P.length - 2; i++)
    for (let k = 0; k < 12; k++) {
      const t = k / 12,
        [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
      line.push(
        [0, 1].map(
          (j) =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3),
        ),
      );
    }
  line.push(points.at(-1));
  const far = [0];
  for (let i = 1; i < line.length; i++)
    far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const long = far.at(-1);
  return {
    long,
    on(s) {
      const i = clamp(
          far.findIndex((v) => v >= s),
          1,
          far.length - 1,
        ),
        k = clamp((s - far[i - 1]) / (far[i] - far[i - 1] || 1)),
        [a, b] = [line[i - 1], line[i]];
      return { at: a.map((v, j) => mix(v, b[j], k)), turn: Math.atan2(b[0] - a[0], a[1] - b[1]) };
    },
  };
}
const OUT = way([FETCH, [-0.2, -0.72], [0.7, -0.74], [1.4, -0.1], [1.75, 0.95], LANDS]);
// back behind the telescope, round to the front, and it stops where its nose is over the place
const backTo = ([x, y]) =>
  way([LANDS, [1.2, 2.1], [0.2, 1.75], [-0.8, 1.2], [-1.25, 0.4], [-1.0, y - 0.05], [x - 0.27, y]]);

export class Crew {
  constructor(place) {
    this.crew = place.crew;
    this.frame = place.crew.at;
    this.size = Math.hypot(this.frame[0], this.frame[4]);
    this.bones = new Float32Array(BONES.length * 16);
    this.botch = { turn: AT_WORK, bend: 0, pitch: 0, yaw: 0, hop: 0, work: 1, wave: 0, glad: 0, wide: 0 };
    this.fetch = { at: FETCH, turn: 0.35, sit: 1, pitch: 0.2, yaw: 0, glad: 0, stride: 0, barks: 0, low: 0 };
    this.stars = SPOTS.map(() => ({ on: 0, at: [0, 0, 0], age: 0 }));
    this.wavesUntil = -1;
    this.looksUntil = -1;
    this.next = 6; // when Botch next takes an eye off the telescope
    this.job = null; // what Fetch is out for
    this.news = []; // noises to be made
    this.scope();
    this.step(0, live.last);
  }

  /* ---------- what a visitor does ---------- */
  call(who) {
    if (who === 'botch') this.wavesUntil = live.t + WAVES;
    else {
      this.fetch.barks = live.t;
      if (!this.job) this.send();
    }
    return who;
  }
  startle() {
    this.looksUntil = live.t + 4;
    this.botch.hop = this.fetch.hop = live.t + 0.12;
  }
  glance() {
    this.looksUntil = Math.max(this.looksUntil, live.t + 1.8);
  }
  // a star comes down, and Fetch is off
  send() {
    let i = this.stars.findIndex((s) => !s.on);
    if (i < 0) {
      // all three places are taken: the oldest star goes home
      i = this.stars.reduce((a, s, j) => (s.age < this.stars[a].age ? j : a), 0);
      this.stars[i].goes = live.t;
      i = -1;
    }
    this.job = { t: 0, i, back: null };
    if (still) return this.settle();
    const down = this.inSky([...LANDS, this.high(...LANDS) + 0.05]),
      from = unit(add(down, [0.35, -0.1, 0.62]));
    fall(from, down);
  }
  settle() {
    const { i } = this.job;
    if (i >= 0) Object.assign(this.stars[i], { on: 1, at: [...SPOTS[i], 0.06], age: live.t });
    this.job = null;
  }

  /* ---------- places ---------- */
  high(x, y) {
    return heightAt(this.crew.ground, x, y);
  }
  // a place in their own frame as a direction in the sky
  inSky(p) {
    return unit(turned(turnBy(front('hill')), M.point(this.frame, p)));
  }
  // which way to turn to look at a direction v of the sky, as it is seen in the picture from place p
  towards(v, p) {
    const m = live.last,
      a = project(m, this.inSky(p)),
      b = project(m, v);
    if (!a || !b) return [0, 0.2];
    return [Math.atan((b[0] - a[0]) / 260), Math.atan((a[1] - b[1]) / 260)];
  }
  // who is under the finger
  at(m, x, y) {
    if (m.land[m.swap < 0.5 ? 0 : 1] !== 'hill') return null;
    const hit = (p, r) => {
      const c = project(m, this.inSky(p)),
        e = project(m, this.inSky(add(p, [0, 0, r])));
      return c && e && Math.hypot(x - c[0], y - c[1]) < Math.max(20, Math.hypot(e[0] - c[0], e[1] - c[1]));
    };
    const [fx, fy] = this.fetch.at;
    if (hit([fx, fy, this.high(fx, fy) + 0.24], 0.27)) return 'fetch';
    if (hit([...BOTCH, 0.52], 0.33) || hit([...BOTCH, 0.22], 0.24)) return 'botch';
    return null;
  }

  /* ---------- time ---------- */
  step(dt, m) {
    const { t } = live;
    this.sky = this.whatToSee(m);
    this.moveBotch(dt, t);
    this.moveFetch(dt, t);
    this.moveStars(dt, t);
    this.pose(t);
  }
  // what there is to look at: the sign above them while something happens in it, or whatever is under the pointer
  whatToSee(m) {
    if (!m.cam) return null;
    if (live.t < this.looksUntil && sign.middle) return turned(m.hand, sign.middle);
    return null;
  }
  moveBotch(dt, t) {
    const b = this.botch,
      waves = t < this.wavesUntil,
      looks = t < this.looksUntil;
    if (t > this.next) {
      this.looks = t + 2.4;
      this.next = t + 9 + Math.random() * 5;
    }
    const rests = t < this.looks,
      works = !waves && !looks && !rests,
      [yaw, pitch] = this.sky ? this.towards(this.sky, [...BOTCH, 0.6]) : [0, 0.34];
    b.work = near(b.work, Number(works), 6, dt);
    b.turn = near(b.turn, waves ? 0 : looks ? clamp(yaw, -0.6, 0.6) : AT_WORK - (rests ? 0.2 : 0), 5, dt);
    b.pitch = near(b.pitch, waves ? 0.05 : looks ? clamp(pitch, 0, 0.62) : 0.42, 7, dt);
    b.wave = near(b.wave, Number(waves), 7, dt);
    b.glad = near(b.glad, Number(waves || (looks && t > this.looksUntil - 2.6)), 12, dt);
  }
  moveFetch(dt, t) {
    const f = this.fetch;
    let sit = 1,
      low = 0,
      turn = 0.35;
    if (this.job) {
      const j = this.job,
        run = OUT.long / RUNS + FALLS * 0.6;
      j.t += dt;
      sit = 0;
      turn = f.turn;
      if (j.t < FALLS * 0.6) turn = 0.7;
      else if (j.t < run) {
        const p = OUT.on((j.t - FALLS * 0.6) * RUNS);
        f.at = p.at;
        turn = p.turn;
        f.stride += dt * 15;
      } else if (j.t < run + 0.35) low = 1;
      else {
        j.back ||= backTo(j.i < 0 ? [FETCH[0] + 0.27, FETCH[1]] : SPOTS[j.i]);
        const s = (j.t - run - 0.35) * RUNS * 0.92;
        if (s < j.back.long) {
          const p = j.back.on(s);
          f.at = p.at;
          turn = p.turn;
          f.stride += dt * 14;
        } else this.putDown(j, s - j.back.long);
        low = j.done ? 1 : 0;
      }
    } else {
      // home again
      const gone = [0, 1].map((k) => FETCH[k] - f.at[k]),
        far = Math.hypot(...gone);
      if (far > 0.02 && !still) {
        const s = Math.min(1, (dt * 0.9) / far);
        f.at = f.at.map((v, k) => v + gone[k] * s);
        f.stride += dt * 9;
        sit = far < 0.12 ? 1 : 0;
      }
    }
    f.turn = near(f.turn, f.turn + (mod(turn - f.turn + Math.PI, TAU) - Math.PI), 10, dt);
    f.sit = near(f.sit, sit, 7, dt);
    f.low = near(f.low, low, 12, dt);
    const barking = t - f.barks < 0.5 && f.barks > 0,
      [yaw, pitch] = this.job
        ? [0, this.job.t < FALLS ? 0.7 : 0.1]
        : this.sky || live.pt.on
          ? this.towards(this.sky || this.pointer(), [...f.at, 0.35])
          : [0.1 * Math.sin(t * 0.4), 0.3];
    f.yaw = near(f.yaw, clamp(yaw - (this.job ? 0 : f.turn), -0.95, 0.95), 6, dt);
    f.pitch = near(f.pitch, clamp(pitch, -0.25, 0.6) + (barking ? 0.3 : 0), 9, dt);
    f.glad = near(f.glad, Number(!this.job && t - (f.home ?? -9) < 3.2), 12, dt);
  }
  pointer() {
    const { pt, last } = live,
      K = [(pt.x / canvas.clientWidth) * 2 - 1, 1 - (pt.y / canvas.clientHeight) * 2];
    // a direction that is seen there: good enough for a dog
    return turned(flip(last.cam), unit([K[0] * 0.9, K[1] * 0.55, 1]));
  }
  putDown(j, over) {
    j.done = true;
    if (over < 0.5) return;
    if (j.i >= 0) Object.assign(this.stars[j.i], { on: 1, at: [...SPOTS[j.i], 0.055], age: live.t });
    this.fetch.home = live.t;
    this.job = null;
    this.news.push('join');
  }
  moveStars(dt, t) {
    for (const s of this.stars)
      if (s.goes) {
        const k = (t - s.goes) / 1.6;
        s.at[2] += dt * 5 * k * k + dt * 0.4;
        s.on = 1 - smooth(0.6, 1, k);
        if (k >= 1) Object.assign(s, { on: 0, goes: 0 });
      }
    const j = this.job;
    if (!j || j.i < 0) return;
    const s = this.stars[j.i];
    if (!j.fell && j.t > FALLS) {
      j.fell = true;
      this.news.push('star');
    }
    s.on = smooth(FALLS * 0.85, FALLS, j.t);
    s.lies = j.t < OUT.long / RUNS + FALLS * 0.6 + 0.2;
    if (s.lies) s.at = [...LANDS, this.high(...LANDS) + 0.05];
  }

  /* ---------- how that looks ---------- */
  set(name, joint) {
    const i = BONES.indexOf(name) * 16,
      k = M.mul(this.frame, joint);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 3; r++) this.bones[i + c * 4 + r] = k[r * 4 + c];
      this.bones[i + c * 4 + 3] = c === 3 ? 1 : 0;
    }
  }
  headOf(b) {
    const root = at([...BOTCH, this.hopOf(b)], M.rz(b.turn)),
      body = M.mul(root, at(JOINTS.body, M.rx(0.14 * b.work))),
      head = M.mul(body, at(JOINTS.head, M.rz(b.yaw), M.rx(-b.pitch - 0.14 * b.work)));
    return { root, body, head };
  }
  hopOf(b) {
    const k = (live.t - (b.hop || -9)) / 0.42;
    return k > 0 && k < 1 ? Math.sin(k * Math.PI) * 0.09 : 0;
  }
  // the telescope stands where Botch's eye is when at work
  scope() {
    const { head } = this.headOf({ ...this.botch, work: 1, pitch: 0.42, turn: AT_WORK });
    this.eyepiece = M.mul(head, at(add(JOINTS.eye, [0, -0.028, 0])));
    this.held = M.point(this.eyepiece, [0, -0.3, -0.05]);
  }
  pose(t) {
    const { botch: b, fetch: f } = this;
    this.set('still', M.one);
    this.set('camp', M.one);
    this.set('scope', this.eyepiece);
    this.set('tripod', M.at(...this.held));
    this.poseBotch(b, t);
    this.poseFetch(f, t);
    const halos = [[LANTERN, 0.2, [255, 190, 110], 1]],
      lamps = [[LANTERN, WARM, 0.5 * (1 + 0.06 * Math.sin(t * 9.1) * Math.sin(t * 4.3))]];
    this.stars.forEach((s, i) => {
      const beat = 1 + 0.08 * Math.sin(t * 2.6 + i * 2);
      this.set('star' + i, s.on ? at(s.at, M.rz(0.3 - i * 0.4), M.rx(0.25), M.size(s.on * beat)) : NOTHING);
      if (!s.on) return;
      halos.push([s.at, 0.17, [255, 236, 180], s.on]);
      lamps.push([s.at, STAR, 0.2 * s.on * beat]);
    });
    const place = (p) => M.point(this.frame, p);
    this.halos = halos.map(([p, size, c, on]) => [place(add(p, [0, -0.09, 0])), size * on, c]);
    this.lamps = lamps.map(([p, c, k]) => ({ p: place(p), c, k }));
    // round stand-ins, for their shadows
    const [fx, fy] = f.at,
      z = this.high(fx, fy);
    this.balls = [
      [...BOTCH, 0.24, 0.15],
      [...BOTCH, 0.63, 0.22],
      [fx, fy, z + 0.15, 0.12],
      [fx + Math.sin(f.turn) * 0.18, fy - Math.cos(f.turn) * 0.18, z + 0.36, 0.1],
    ].flatMap(([x, y, h, r]) => [...place([x, y, h]), r * this.size]);
  }
  poseBotch(b, t) {
    const { root, body, head } = this.headOf(b),
      free = 1 - b.work,
      blink = (t % 4.3 < 0.13 && t > 1) || t % 11.7 < 0.12 ? 0.1 : 1,
      eye = (side) => {
        const [x, y, z] = JOINTS.eye,
          // at work the eye that is not at the telescope is shut
          open = (side < 0 ? mix(0.14, 1, free) : 1) * blink * (1 - b.glad);
        return M.mul(head, at([x * side, y, z], M.size(open > 0.03 ? 1 : 0, 1, open)));
      };
    this.set('legs', root);
    this.set('body', M.mul(body, M.size(1, 1, 1 + 0.008 * Math.sin(t * 1.7))));
    this.set('head', head);
    this.set(
      'aerial',
      M.mul(head, at(JOINTS.aerial, M.ry(0.07 * Math.sin(t * 2.1) + b.wave * 0.16 * Math.sin(t * 9)))),
    );
    this.set('eyeL', eye(1));
    this.set('eyeR', eye(-1));
    this.set(
      'smile',
      b.glad > 0.05 ? M.mul(head, at([0, JOINTS.eye[1], JOINTS.eye[2]], M.size(1, 1, b.glad))) : NOTHING,
    );
    // up is how far an arm is lifted forward, out how far to the side, el how far it is bent
    const arm = (name, side, up, out, el, tip) => {
      const [x, y, z] = JOINTS.shoulder,
        A = M.mul(body, at([x * side, y, z], M.ry(-out * side), M.rx(-up)));
      this.set('arm' + name, A);
      this.set('fore' + name, M.mul(A, at(JOINTS.elbow, M.ry(-tip * side), M.rx(-el))));
    };
    arm('R', -1, 0.16, 0.36 + 0.05 * Math.sin(t * 0.9), Math.PI / 2 - 0.12 + 0.14 * b.work, 0);
    const wags = 0.42 * Math.sin(t * 9.5) * b.wave;
    arm(
      'L',
      1,
      mix(0.25, 1.35, b.work) * (1 - b.wave),
      mix(0.24, 2.25, b.wave),
      mix(0.5, 0.55, b.work) * (1 - b.wave),
      0.35 * b.wave + wags,
    );
  }
  poseFetch(f, t) {
    const [x, y] = f.at,
      runs = this.job || f.sit < 0.6 ? 1 - f.sit : 0,
      ph = f.stride,
      up = 0.66 * f.sit,
      bark = f.barks
        ? smooth(0, 0.06, t - f.barks) * (1 - smooth(0.06, 0.2, (t - f.barks) % 0.22)) * (t - f.barks < 0.44)
        : 0,
      z =
        this.high(x, y) +
        mix(0.2, 0.135, f.sit) +
        runs * 0.03 * Math.abs(Math.sin(ph)) +
        this.hopOf(f) +
        bark * 0.02,
      trunk = at([x, y, z], M.rz(f.turn), M.rx(-up + runs * 0.1 * Math.sin(ph) + f.low * 0.3)),
      lean = up - runs * 0.1 * Math.sin(ph) - f.low * 0.3;
    this.set('trunk', M.mul(trunk, M.size(1, 1, 1 + 0.012 * Math.sin(t * 2.3))));
    const leg = (name, joint, side, swing, long) =>
      this.set(
        name,
        M.mul(trunk, at([joint[0] * side, joint[1], joint[2]], M.rx(lean + swing), M.size(1, 1, long))),
      );
    leg('legFL', JOINTS.chest, 1, runs * 0.85 * Math.sin(ph), 1.05);
    leg('legFR', JOINTS.chest, -1, runs * 0.85 * Math.sin(ph + 0.7), 1.05);
    leg('legBL', JOINTS.hip, 1, runs * 0.85 * Math.sin(ph + 2.6) - 1.35 * f.sit, 1);
    leg('legBR', JOINTS.hip, -1, runs * 0.85 * Math.sin(ph + 3.2) - 1.35 * f.sit, 1);
    const skull = M.mul(
      trunk,
      at(
        JOINTS.neck,
        M.rx(lean),
        M.rz(f.yaw),
        M.rx(-f.pitch + f.low * 1.05),
        M.ry(0.12 * Math.sin(t * 0.7) * f.sit),
      ),
    );
    this.set('skull', skull);
    this.set(
      'ear',
      M.mul(
        skull,
        at(JOINTS.ear, M.ry(-0.12 * Math.sin(t * 1.9) - runs * (0.5 + 0.4 * Math.sin(ph * 2)) - bark * 0.5)),
      ),
    );
    this.set(
      'tail',
      M.mul(
        trunk,
        at(
          JOINTS.rump,
          M.rx(lean * 0.6),
          M.ry(Math.sin(t * (runs ? 6 : 8 + f.glad * 7)) * (0.35 + 0.4 * f.glad)),
        ),
      ),
    );
    const shut = t % 5.1 < 0.12 ? 0.1 : 1 - f.glad,
      [ex, ey, ez] = JOINTS.sight;
    this.set('spark', shut > 0.05 ? M.mul(skull, at([ex, ey, ez], M.size(1, 1, shut))) : NOTHING);
    this.set('grin', f.glad > 0.05 ? M.mul(skull, at([ex, ey, ez], M.size(1, 1, f.glad))) : NOTHING);
    // the star it carries
    const j = this.job;
    if (j && j.i >= 0 && !this.stars[j.i].lies) this.stars[j.i].at = M.point(skull, [0, -0.2, 0.0]);
  }
}
