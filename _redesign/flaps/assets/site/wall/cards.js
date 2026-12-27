/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the cards move: they fall, land and bounce, swell in and out of the wall, and pass a push on to their neighbours.
import { clamp } from '../kit/shape.js';
import { C, dot, face, groundOf, inkOf, isLong, kindOf, plate, solid, swapped, valueOf } from './paint.js';

const PI = Math.PI;
const FALL = 105;
const BRIGHT = [C.butter, C.mint, C.coral, C.cobalt, C.cream];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// the long slow swell: crests that cross the wall, pushing modules out and lifting the cards on them
const crest = (x, y, t) => {
  const a =
    Math.sin(x * 0.13 + y * 0.09 - t * 0.62) * 0.6 + Math.sin(x * 0.045 - y * 0.16 + t * 0.38) * 0.5 + 0.12;
  return a > 0 ? a * a : 0;
};
// the door in the wall has a ragged edge
const ragged = (x, y) => 0.9 * Math.sin(x * 2.3 + y * 5.1) + 0.7 * Math.sin(x * 4.7 - y * 1.9);

export class Cards {
  time = 0;
  landed = 0; // cards that came down in the last step
  page = null;
  door = [0, 0, 0]; // where the wall is open, and how wide
  #waves = [];
  #rings = [];

  reset(grid, board) {
    this.grid = grid;
    this.board = board;
    const { N } = grid;
    const numbers = () => new Float32Array(N);
    this.want = new Uint32Array(N); // the face a module should show
    this.due = numbers(); // when it may start
    this.spin = new Uint8Array(N); // how many other cards go by first
    this.bright = new Uint8Array(N); // and whether they are bright ones
    this.quick = new Uint8Array(N); // cards of a moving picture fall faster
    this.fallen = numbers().fill(PI); // 0 is up, PI is down
    this.speed = numbers();
    this.lift = numbers(); // how far the lower card is lifted off
    this.liftSpeed = numbers();
    this.bare = numbers(); // until when it has no cards at all
    this.away = numbers(); // 1: slid back into the hall, out of the way
    this.to = numbers(); // how far it should stand out
    this.out = numbers();
    this.outSpeed = numbers();
    this.soft = numbers();
    this.row = numbers();
    this.#waves.length = this.#rings.length = 0;
  }

  set(n, f, after = 0, quick = false) {
    if (this.want[n] === f) return;
    this.want[n] = f;
    this.due[n] = this.time + after;
    this.quick[n] = quick ? 1 : 0;
  }
  /* back to what the page says */
  rest(n, after = 0, quick = false) {
    this.set(n, this.page.f[n], after, quick);
    this.to[n] = this.page.r[n];
  }
  /* a face for a while */
  ring(n, after, f, hold) {
    this.#rings.push({ n, f, from: this.time + after, until: this.time + after + hold });
  }
  /* a push that runs out over the wall. turns: how many cards it sets going. back: it comes from behind */
  wave({ x, y, speed = 46, force = 1, turns = 0, chance = 0, reach = 999, back = false }) {
    this.#waves.push({ x, y, r: 0, speed, force, turns, chance, reach, back });
  }
  nudge(n, by) {
    this.liftSpeed[n] += by;
  }
  /* one card more, in a bright paint */
  flick(n) {
    if (this.spin[n] || this.fallen[n] !== PI) return;
    this.spin[n] = 1;
    this.due[n] = 0;
    this.bright[n] = 1;
  }
  idle(n) {
    return this.fallen[n] === PI && this.spin[n] === 0;
  }

  /* the whole wall changes to another page, from one place outwards */
  turnTo(page, x0, y0, slow = 0.02) {
    const { grid, time } = this;
    this.page = page;
    this.#rings.length = this.#waves.length = 0;
    const far = (x, y) => Math.hypot((x - x0) * 0.55, (y - y0) * grid.ch) * slow;
    grid.every((x, y, n) => {
      this.want[n] = page.f[n];
      this.to[n] = page.r[n];
      this.due[n] = time + far(x, y) + Math.random() * 0.07;
      this.spin[n] = 1 + Math.floor(Math.random() * 2.4);
      this.quick[n] = this.bright[n] = 0;
      if (this.bare[n]) this.bare[n] = Math.min(this.bare[n], this.due[n]);
    });
    page.arrive();
    // A whole line has one hinge. Even if a previous wave is still
    // crossing it, turn to the correct row, never to a random fragment.
    grid.every((x, y, n) => {
      const j = n * 5;
      if (!isLong(this.want[n]) && !isLong(this.board.faces[j + 1])) return;
      this.due[n] = time;
      this.quick[n] = 1;
      this.bare[n] = this.bright[n] = this.spin[n] = this.speed[n] = 0;
      this.fallen[n] = this.board.poses[j + 2] = PI;
    });
  }

  /* everything where it belongs, at once */
  settle() {
    const { grid, board, page, time } = this;
    grid.every((x, y, n) => {
      board.faces[n * 5] = board.faces[n * 5 + 1] = this.want[n];
      const w = crest(x, y, time) * page.calm[n] * page.swell;
      this.fallen[n] = PI;
      this.speed[n] = this.spin[n] = this.bare[n] = this.due[n] = this.liftSpeed[n] = this.outSpeed[n] = 0;
      this.out[n] = this.to[n] + w;
      this.soft[n] = w * 0.34;
      this.lift[n] = isLong(this.want[n]) ? 0 : this.soft[n];
      board.poses[n * 5 + 2] = PI - this.lift[n];
    });
    this.heave(0.0001);
  }

  step(dt, last = true) {
    this.time += dt;
    if (last) this.landed = 0;
    this.#turnRings();
    this.#runWaves(dt);
    for (let n = 0; n < this.grid.N; n++) if (!this.#fall(n, dt)) this.#sway(n, dt);
  }
  #turnRings() {
    const list = this.#rings;
    for (let k = list.length; k--;) {
      const ring = list[k];
      if (ring.from && this.time >= ring.from) {
        this.want[ring.n] = ring.f;
        this.due[ring.n] = 0;
        ring.from = 0;
      } else if (!ring.from && this.time >= ring.until) {
        if (this.want[ring.n] === ring.f) this.want[ring.n] = this.page.f[ring.n];
        list[k] = list[list.length - 1];
        list.pop();
      }
    }
  }
  #runWaves(dt) {
    const { W, H, MX, MY, ch } = this.grid;
    for (let k = this.#waves.length; k--;) {
      const w = this.#waves[k];
      const was = w.r;
      w.r += dt * w.speed;
      w.force *= Math.exp(-dt * (w.back ? 0.55 : 1.5));
      const top = Math.max(-MY, Math.floor(w.y - w.r / ch));
      const low = Math.min(H + MY - 1, Math.ceil(w.y + w.r / ch));
      for (let y = top; y <= low; y++)
        for (let x = Math.max(-MX, Math.floor(w.x - w.r)); x <= Math.min(W + MX - 1, w.x + w.r); x++) {
          const d = Math.hypot(x - w.x, (y - w.y) * ch);
          if (d > was && d <= w.r) this.#pushed(this.grid.id(x, y), w);
        }
      if (w.r > w.reach || w.force < 0.05) this.#waves.splice(k, 1);
    }
  }
  #pushed(n, w) {
    const words = isLong(this.want[n]);
    if (!words) this.outSpeed[n] += (w.back ? -60 : 17) * w.force;
    if (!words && this.idle(n) && Math.random() < w.force * w.chance) {
      this.spin[n] = w.turns || 1;
      this.due[n] = 0;
      if (!w.turns) this.bright[n] = 1;
    } else this.liftSpeed[n] += 9 * w.force;
  }

  /* a card on its way down, or the next one if there is a next one. False: nothing falls here */
  #fall(n, dt) {
    const { faces, poses } = this.board;
    const j = n * 5;
    if (this.bare[n]) {
      if (this.time < this.bare[n]) return true;
      this.bare[n] = this.speed[n] = this.fallen[n] = 0;
      faces[j] = solid(this.page.ground);
      faces[j + 1] = this.want[n];
    }
    if (this.fallen[n] < PI || this.speed[n] !== 0) {
      let w = this.speed[n] + (FALL * Math.sin(Math.max(this.fallen[n], 0.22)) + 16) * dt;
      let t = this.fallen[n] + w * dt;
      if (t >= PI) {
        this.landed++;
        if (w > 9 && !this.quick[n]) {
          w *= -0.2;
          t = PI - 0.001;
        } else {
          w = 0;
          t = PI;
        }
      }
      this.speed[n] = w;
      this.fallen[n] = poses[j + 2] = t;
      return true;
    }
    if (this.time < this.due[n] || (!this.spin[n] && faces[j + 1] === this.want[n])) return false;
    faces[j] = faces[j + 1];
    if (this.spin[n]) {
      this.spin[n]--;
      faces[j + 1] = this.bright[n] ? this.accent(n) : this.#between(n);
      this.bright[n] = 0;
    } else faces[j + 1] = this.want[n];
    this.fallen[n] = poses[j + 2] = 0;
    this.speed[n] = this.quick[n] ? 26 : isLong(faces[j + 1]) ? 6.4 : 5 + Math.random() * 3;
    return true;
  }
  /* at rest a card still gives a little when it is pushed, and long ones pull on each other */
  #sway(n, dt) {
    const { poses } = this.board;
    const words = isLong(this.want[n]);
    const rest = words ? 0 : this.soft[n];
    let l = this.lift[n];
    let v = this.liftSpeed[n];
    if (words) {
      const a = isLong(this.want[n - 1]) ? this.lift[n - 1] : l;
      const b = isLong(this.want[n + 1]) ? this.lift[n + 1] : l;
      if (a > 0.001 || b > 0.001) v += ((a + b) * 0.5 - l) * 420 * dt;
    }
    if (l <= 0.0005 && v <= 0.01 && rest <= 0.004) {
      poses[n * 5 + 2] = PI;
      return;
    }
    v += ((rest - l) * 95 - v * (words ? 10 : 7)) * dt;
    l += v * dt;
    if (l < 0) {
      l = 0;
      v *= -0.25;
    } else if (l > 0.95) {
      l = 0.95;
      v = 0;
    }
    this.lift[n] = l;
    this.liftSpeed[n] = v;
    poses[n * 5 + 2] = PI - l;
  }

  /* the cards that go by on the way to the next one */
  #between(n) {
    const { page } = this;
    const f = this.want[n];
    if (isLong(f) && page.lines.length)
      return plate(
        page.lines[((valueOf(f) >> 1) * 7 + this.spin[n] * 3) % page.lines.length],
        valueOf(f) & 1,
        groundOf(f),
        inkOf(f),
      );
    const r = Math.random();
    if (r < 0.3) return solid(page.ground);
    if (r < 0.62) return dot(2 + Math.random() * 12, page.ground, page.ink);
    return face(0, 17 + Math.floor(Math.random() * 62), page.ground, page.ink);
  }
  accent(n) {
    const f = this.want[n];
    const kind = kindOf(f);
    if (kind === 1) {
      if (Math.random() < 0.4) return solid(pick(BRIGHT));
      const ink = inkOf(f) === groundOf(f) ? this.page.ink : inkOf(f);
      return dot(15 - valueOf(f), groundOf(f), ink);
    }
    if (kind === 0 || kind === 4) return swapped(f);
    if (kind === 3) return face(3, valueOf(f), [C.butter, C.mint, C.coral, C.sky][n % 4], inkOf(f));
    return solid([C.butter, C.mint, C.coral, C.cream][n % 4]);
  }

  /* the modules slide in and out. pointer: where it presses, or nothing */
  heave(dt, pointer = null, held = false) {
    const { grid, board, page, time, out, to, soft } = this;
    const { poses, heights } = board;
    const [dx, dy, dr] = this.door;
    grid.every((x, y, n) => {
      const calm = page.calm[n];
      let goal = to[n];
      soft[n] = 0;
      if (calm > 0.01) {
        const w = crest(x, y, time) * calm * page.swell;
        goal += w;
        soft[n] = w * 0.34;
        if (pointer) {
          const d = ((x - pointer.x) ** 2 + ((y - pointer.y) * grid.ch) ** 2) / 20;
          if (d < 5) goal += 1.7 * calm * Math.exp(-d);
        }
      }
      if (time < this.due[n] && !held) goal = out[n];
      const [pull, drag] = this.quick[n] ? [420, 28] : [60, 11];
      this.outSpeed[n] += ((goal - out[n]) * pull - this.outSpeed[n] * drag) * dt;
      out[n] += this.outSpeed[n] * dt;
      if (dr > 0 || this.away[n] > 0) {
        const open =
          dr > 0 && Math.hypot(x + 0.5 - dx, (grid.H - y - 0.5) * grid.ch - dy) + ragged(x, y) < dr;
        const by = dt < 0.001 ? 1 : dt * 3.5;
        this.away[n] = clamp(this.away[n] + (open ? by : -by));
      }
      poses[n * 5 + 3] = this.bare[n] ? 1 : this.away[n];
      poses[n * 5 + 4] = heights[n * 2] = out[n];
    });
    this.#shadeIn();
  }
  /* how high the ground is round each module, for the soft shade in the valleys */
  #shadeIn() {
    const { TW, TH } = this.grid;
    const { out, row } = this;
    const { heights } = this.board;
    for (let y = 0; y < TH; y++) {
      const o = y * TW;
      let sum = 0;
      for (let x = -2; x < 3; x++) sum += out[o + clamp(x, 0, TW - 1)];
      for (let x = 0; x < TW; x++) {
        row[o + x] = sum / 5;
        sum += out[o + Math.min(TW - 1, x + 3)] - out[o + Math.max(0, x - 2)];
      }
    }
    for (let x = 0; x < TW; x++) {
      let sum = 0;
      for (let y = -2; y < 3; y++) sum += row[clamp(y, 0, TH - 1) * TW + x];
      for (let y = 0; y < TH; y++) {
        heights[(y * TW + x) * 2 + 1] = sum / 5;
        sum += row[Math.min(TH - 1, y + 3) * TW + x] - row[Math.max(0, y - 2) * TW + x];
      }
    }
  }
}
