/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What happens on the deck at the studio's stop: a bomb on the label, a bang that throws the arm and cracks the record, a crack that comes round once a turn until the robot tapes it, a dog who runs against the record and jumps the crack, and letters that turn up. Lengths are millimetres.
import { mixed, tiles } from './speller.js';
import { clamp, ease, mix } from './ride.js';

const { abs, atan2, cos, exp, max, min, PI, round, sin, sqrt } = Math,
  TAU = PI * 2;
export const R0 = 96;
const FLOOR = -14, // the top of the deck
  HOME = { x: 112, y: -122, turn: -0.42 },
  EDGE = { x: 66, y: -108, turn: -1.25 },
  RUN = 106, // the dog's place: this far from the middle
  FRONT = -1.62, // and at this angle
  NEEDLE = 1.05, // about where the needle comes down
  CRACK = 0.4, // where on the record it breaks
  BURN = 2.7, // seconds of fuse
  AGAIN = 13.5; // so long after a bang there is a new bomb
const wrap = (a) => a - round(a / TAU) * TAU,
  toward = (now, goal, rate, dt) => now + (goal - now) * (1 - exp(-rate * dt)),
  wiggle = (t, speed, fade) => sin(t * speed) * exp(-t * fade);

export class Crew {
  // on: { play(name, more), sparks(kind, place, many) }
  constructor({ calm, play, sparks }) {
    Object.assign(this, {
      calm,
      play,
      sparks,
      time: 0,
      fuse: -1,
      since: -1,
      bangs: 0,
      taped: 0,
      broken: 0,
      legs: 0,
      wag: 0,
      drift: 0,
      side: 1,
      hop: 0,
      jump: 0,
      wave: 0,
      rate: 1,
      ate: 0,
      last: 0,
      turned: 0,
    });
    this.place = { ...HOME };
    this.count = tiles.filter((t) => !t.late).length;
    this.tiles = tiles.map((t) => ({
      ...t,
      at: t.i,
      x: 0,
      z: t.late ? 260 : 0,
      fall: 0,
      spin: 0,
      turn: 0,
      here: !t.late,
    }));
    this.tiles.forEach((t) => (t.x = this.seat(t.at)));
  }
  seat(i) {
    return -82 + (i - (this.count - 1) / 2) * 24.5;
  }
  get bomb() {
    return this.since < 0 || this.since > AGAIN;
  }
  // Reduced motion still gets the payoff, in one pose.
  finish(turn) {
    if (this.fuse < 0) return;
    this.#bang(turn);
    this.since = AGAIN + 1;
    this.broken = this.taped = 1;
    for (const t of this.tiles) {
      t.x = this.seat(t.at);
      t.here = true;
      t.z = t.fall = t.wait = t.spin = t.turn = 0;
    }
  }
  light() {
    if (this.fuse >= 0 || !this.bomb) return false;
    this.since = -1;
    this.fuse = 0;
    this.play('strike');
    return true;
  }
  #bang(turn) {
    this.fuse = -1;
    this.since = 0;
    this.bangs++;
    this.taped = 0;
    this.stop = null;
    this.play('bang');
    this.play('drag', { wait: 0.05 });
    this.sparks('bang', [-R0, 0, 26], 1);
    this.count = tiles.length;
    const order = mixed(this.bangs - 1);
    this.tiles.forEach((t) => {
      t.at = order.indexOf(t.i);
      if (t.here) t.fall = 120 + 50 * ((t.i * 37) % 5) * 0.4;
      t.spin = ((t.i * 53) % 7) - 3;
      t.wait = t.here ? 0 : 0.5 + 0.16 * (t.at - tiles.length / 2 + 2);
    });
    this.broken = 0.001;
    this.crack = CRACK + turn - wrap(turn); // near where it is now
  }
  // how fast the record may go round: the robot brings it to a stop, with the crack in front of him, to tape it
  brake(turn) {
    const t = this.since;
    if (t < 5.4 || this.taped >= 1) return 1;
    const here = atan2(EDGE.y, EDGE.x + R0) + 0.05;
    if (this.stop === null) {
      const left = (((this.crack - here - turn) % TAU) + TAU) % TAU;
      this.stop = turn + left + (left < 2.2 ? TAU : 0);
      this.from = this.stop - turn;
    }
    return clamp(sqrt(max(0, this.stop - turn) / this.from) * 1.05 - 0.01);
  }
  step(dt, turn) {
    this.time += dt;
    const omega = dt > 0 ? (turn - this.turned) / dt : 0;
    this.turned = turn;
    if (this.fuse >= 0) {
      this.fuse += dt;
      if (this.fuse > this.ate) {
        this.ate = this.fuse + 0.07;
        this.sparks('fuse', this.tip(turn), 1);
        this.play('spit', { gap: 0.06, pitch: 0.8 + (this.fuse / BURN) * 0.7 });
      }
      if (this.fuse > BURN) this.#bang(turn);
    } else this.ate = 0;
    if (this.since >= 0) {
      const was = this.since;
      this.since += dt;
      if (this.broken < 1) this.broken = min(1, this.broken + dt * 5);
      if (was < 3.4 && this.since >= 3.4) this.play('drop', { pitch: 0.8 });
      if (was < AGAIN && this.since >= AGAIN) this.play('drop');
    }
    this.#tick(turn, omega);
    this.#botch(dt, turn);
    this.#fetch(dt, turn, omega);
    this.#letters(dt);
  }
  // the crack goes by under the needle: once a turn
  #tick(turn, omega) {
    if (!this.broken) return;
    const now = Math.floor((this.crack - turn - NEEDLE) / TAU);
    if (now !== this.last && this.since > 3.5 && abs(omega) > 0.4)
      this.play(this.taped > 0.5 ? 'patch' : 'crack', { gain: this.near ?? 1 });
    this.knock = now !== this.last && this.taped < 0.5 ? this.time : (this.knock ?? -9);
    this.last = now;
  }
  #botch(dt, turn) {
    const t = this.since,
      busy = t > 4.4 && this.taped < 1.4,
      goal = busy ? EDGE : HOME,
      far = Math.hypot(goal.x - this.place.x, goal.y - this.place.y),
      k = min(1, (dt * 62) / max(far, 0.01));
    this.walk = toward(this.walk ?? 0, far > 1 ? 1 : 0, 9, dt);
    this.place.x += (goal.x - this.place.x) * k;
    this.place.y += (goal.y - this.place.y) * k;
    const heading = far > 3 ? atan2(goal.y - this.place.y, goal.x - this.place.x) + PI / 2 : goal.turn;
    this.place.turn += wrap(heading - this.place.turn) * (1 - exp(-7 * dt));
    if (busy && this.stop !== null && this.stop - turn < 0.02) {
      if (!this.taped) {
        this.play('tape');
        this.sparks('tape', [EDGE.x - 22, EDGE.y + 14, 2], 1);
      }
      this.taped += dt * 0.95;
      if (this.taped >= 1.4) this.cheer = this.time;
    }
    this.wave = max(0, this.wave - dt);
  }
  #fetch(dt, turn, omega) {
    const slow = clamp(omega / 3.5, -3, 3); // 1 when the record turns as it should
    this.drift = toward(this.drift, clamp((1 - slow) * 0.16, -0.32, 0.42), 1.6, dt);
    this.legs += dt * (omega * RUN * 0.052);
    this.fast = toward(this.fast ?? 0, clamp(abs(slow)), 6, dt);
    if (abs(slow) > 0.1) this.side = slow > 0 ? 1 : -1;
    this.face = toward(this.face ?? 1, this.side, 7, dt);
    this.dogAt = FRONT + this.drift;
    // here comes the crack
    const ahead = wrap(this.crack - turn - this.dogAt) * this.side,
      high = this.broken && this.taped < 0.5 ? max(0, 1 - ((ahead - 0.03) / 0.36) ** 2) * this.fast : 0;
    if (high > 0.05 && !this.hop) this.play('hop', { gain: this.near ?? 1 });
    this.hop = high;
    this.jump = max(0, this.jump - dt);
    this.wag += dt * 13;
  }
  #letters(dt) {
    for (const t of this.tiles) {
      t.x = toward(t.x, this.seat(t.at), 6, dt);
      if (t.wait > 0) {
        t.wait -= dt;
        if (t.wait <= 0) t.here = true;
        continue;
      }
      if (!t.z && !t.fall) t.turn *= exp(-14 * dt); // it settles on its flat side
      if (!t.here || (!t.z && !t.fall)) continue;
      t.fall -= 900 * dt;
      t.z += t.fall * dt;
      t.turn += t.spin * dt * 2.4;
      if (t.z <= 0) {
        t.z = 0;
        if (abs(t.fall) > 90)
          this.play('drop', {
            gain: min(1, abs(t.fall) / 500),
            pitch: 1 + t.i * 0.06,
            pan: t.x / 240,
            gap: 0.03,
          });
        t.fall = abs(t.fall) > 90 ? -t.fall * 0.34 : 0;
        t.turn = wrap(t.turn);
      }
      if (t.z < 12) t.turn *= exp(-14 * dt);
    }
  }
  // somebody taps one of them
  touch(who) {
    if (who === 'dog') {
      this.jump = 0.5;
      this.play('bark');
    } else {
      this.wave = 1.2;
      this.play('hello');
    }
  }
  get dogPlace() {
    const a = this.dogAt ?? FRONT;
    return [-R0 + cos(a) * RUN, sin(a) * RUN, 24];
  }
  // how much of the needle is in the air
  get lifted() {
    return this.since < 0 ? 0 : ease(0, 0.12, this.since) * (1 - ease(3.2, 3.4, this.since));
  }
  // the end of the wick
  tip(turn) {
    const left = 1 - clamp(this.fuse / BURN),
      [a, b, c] = [
        [7, 3, 26],
        [17, 6, 36],
        [20, 10, 48],
      ],
      p = left < 0.5 ? a.map((v, i) => mix(v, b[i], left * 2)) : b.map((v, i) => mix(v, c[i], left * 2 - 1)),
      [s, k] = [sin(-turn), cos(-turn)];
    return [-R0 + p[0] * k - p[1] * s, p[0] * s + p[1] * k, p[2] + 23.2];
  }
  // what the shader wants to know. own: is the spelling app the one that is being shown (its bomb and its letters step aside for the others)
  uniforms(turn, own, room) {
    const { time, since: t, fuse, calm } = this,
      still = calm ? 0 : 1,
      thrown = t < 0 ? 0 : ease(0, 0.16, t) * (1 - ease(2.3, 3.4, t)),
      swing = t < 0 ? 0 : wiggle(max(0, t - 0.1), 9, 1.4) * 0.05 * (1 - ease(2.3, 3.4, t)),
      knock = max(0, 1 - (time - (this.knock ?? -9)) * 9) * (1 - thrown),
      grown = t < 0 ? 1 : t > AGAIN ? 1 : 0,
      drop = t > AGAIN ? 1 - ease(AGAIN, AGAIN + 0.35, t) : 0,
      cover = fuse >= 0 ? ease(0.5, 0.9, fuse) : t >= 0 && t < 0.7 ? 1 - ease(0.35, 0.7, t) : 0,
      happy = this.cheer ? max(0, 1 - abs(time - this.cheer - 0.6) / 0.7) : 0,
      bow =
        this.taped > 0 && this.taped < 1.4 ? ease(0, 0.2, this.taped) * (1 - ease(1.1, 1.4, this.taped)) : 0,
      shy = t > 0.6 && t < 3.6 ? 1 : 0,
      hello = this.wave > 0 ? 1 : 0,
      { x, y, turn: face } = this.place,
      step = this.walk ?? 0,
      bob =
        (abs(sin(time * 11)) * 0.035 * step +
          max(0, sin(clamp((t - 0.05) / 0.5) * PI)) * 0.25 * (t >= 0 ? 1 : 0) +
          happy * abs(sin(time * 12)) * 0.12) *
        still,
      blink = time % 3.7 < 0.12 ? 1 : 0,
      a = this.dogAt ?? FRONT,
      jump = (this.hop * 25 + (this.jump > 0 ? sin((this.jump / 0.5) * PI) * 26 : 0)) * still,
      away = ease(1.05, 1.5, room) * 420, // at the end somebody has cleared the deck
      shown = own ? this.tiles.filter((q) => q.here) : [],
      put = Array.from({ length: 8 }, (_, i) => shown[i] ?? null),
      list = (v, n) => Object.assign(v, { n });
    return {
      uBomb: [
        own ? grown * (1 + (fuse > BURN - 0.25 ? 0.09 : 0)) : 0,
        clamp(fuse / BURN),
        fuse >= 0 ? 0.7 + 0.3 * sin(time * 50) : 0,
        drop * 200 + away,
      ],
      uArm: [
        mix(0.075, -0.229, ease(1.15, 1.7, room)) + 0.005 * sin(turn) + thrown * 0.3 + swing,
        1 + thrown * 34 + knock * 3 + abs(swing) * 60,
        thrown * 0.05,
        0,
      ],
      uCrack: [this.crack ?? 0, this.broken * 0.86, clamp(this.taped * 1.1), t >= 0 ? exp(-t * 7) : 0],
      uBotch: [x, y, FLOOR, face],
      uPose: [
        mix(mix(0.62 + 0.25 * ease(0.92, 1, sin(time * 0.6)) * still, 2.1, cover), 2.7, happy),
        mix(mix(mix(0.1, 2.1, cover), 2.7 + 0.3 * sin(time * 14) * still, max(happy, hello)), 1.1, bow),
        step * sin(time * 11),
        bow * 1.2 + cover * 0.2,
      ],
      uEyes: [
        shy ? sin(time * 9) * 1.4 : t > 3.6 && t < 9 ? 1.2 : sin(time * 0.43) * 1.1,
        fuse >= 0 ? 0.5 : bow * -1.6,
        max(blink, cover * 0.85, happy * 0.6),
        bob,
      ],
      uRoll: t > 4.3 && this.taped < 1.4 ? 1 : 0,
      uFetch: [-R0 + cos(a) * RUN, sin(a) * RUN, 0.2 + jump, a + PI / 2 + ((1 - (this.face ?? 1)) / 2) * PI],
      uRun: [
        this.legs,
        max(this.fast ?? 0, 0.02),
        0.18 * this.hop - 0.05 + 0.03 * sin(time * 2) * still,
        sin(this.wag) * still,
      ],
      uTiles: shown.length,
      uTile: list(
        put.flatMap((q) => (q ? [q.x, -178, FLOOR + 11 + q.z + away, q.turn] : [0, 0, -500, 0])),
        4,
      ),
      uGlyph: list(
        put.map((q) => (q ? q.i : 0)),
        1,
      ),
    };
  }
}
