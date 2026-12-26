/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The firing plan. Shells go up from the barges, letters are aimed star by star, and each line of the programme is its own sequence.
import { rng, clamp, mix, smooth, TAU } from './kit/shape.js';
import { PLACE } from './city.js';
import { NL } from './sky.js';
import { SHELL, SALT, pick } from './stars.js';
import './land.js';
import { writing } from './writing.js';
import { lances } from './lances.js';
import { studio } from './studio.js';
import { programme } from './programme.js';
import { pieces } from './pieces.js';
import { pictures } from './pictures.js';

export class Show {
  // a place on tonight's stage: the plane the camera is looking at. x across, y up, z further away
  P(x, y, z = 0) {
    const { o, r, u, n } = this.stage;
    return [0, 1, 2].map((i) => o[i] + r[i] * x + u[i] * y + n[i] * z);
  }

  constructor(sky, sound, { mult = 1, still = false } = {}) {
    this.sky = sky;
    this.sound = sound;
    this.mult = mult;
    this.still = still;
    this.live = [];
    this.todo = [];
    this.now = 0;
    this.r = rng(4711);
    this.seed = 1;
    this.cue = -1;
    this.turn = 0;
    this.word = { s: '', at: -9 };
    this.puffs = [];
    this.lamps = [];
    this.big = -9;
    this.stage = { o: [0, 0, 330], r: [1, 0, 0], u: [0, 1, 0], n: [0, 0, 1] };
    this.half = 200;
    this.top = 200;
    this.rows();
    this.power = 1;
    this.dark = 0;
  }

  // the two who work on the raft at the studio's stop: see raft.js
  crew(raft) {
    this.raft = raft;
  }

  add(o) {
    const u = new Float32Array(40),
      S = ++this.seed;
    const {
      at = this.P(0, 0),
      v = [0, 0, 0],
      c0 = SALT.none,
      c1 = c0,
      kind = 0,
      stuff = 0,
      life = 2,
      drag = 2,
      speed = 0,
      g = 9,
      shut = 0.5,
      n = 100,
      segs = 8,
      wide: wd = 1.5,
      X = [0, 0, 0, 0],
      gain = 1,
      T = 2600,
      dark = 0,
      sink = 0,
      hold = 0,
      ax = this.stage.r,
      up = this.stage.u,
    } = o;
    const N = Math.max(1, Math.round(n));
    u.set([
      ...at,
      0,
      ...v,
      life,
      ...c0,
      kind,
      ...c1,
      stuff,
      drag,
      speed,
      g,
      shut,
      N,
      segs,
      S,
      wd * (kind === 7 || kind === 14 ? 1 : this.sky.px || 1),
      ...X,
      gain,
      T,
      dark,
      sink,
      ...ax,
      kind === 5 ? clamp(X[1] / 45, 0.15, 1) : 1,
      ...up,
      0,
    ]);
    const s = {
      u,
      n: N,
      segs,
      t0: this.now,
      end: this.now + (o.end ?? life * 1.16 + shut * 3.4 + hold),
      tag: o.tag,
      thin: kind === 8 || kind === 6 || kind === 9 || kind === 4,
    };
    if (o.lamp) s.lamp = this.lamp({ tag: o.tag, ...o.lamp });
    this.live.push(s);
    return s;
  }

  // smoke: where, how many, how wide a cloud of it, how big each puff is and how thick
  smoke(at, n, spread, size, { d = 0.5, life = 11, v = [0, 1, 0], late = 0 } = {}) {
    for (let i = 0; i < n; i++) {
      const a = this.r() * TAU,
        y = this.r() * 2 - 1,
        q = Math.sqrt(1 - y * y),
        k = spread * (0.35 + 0.65 * this.r()),
        e = [Math.cos(a) * q, y, Math.sin(a) * q];
      this.puffs.push({
        p: at.map((c, j) => c + e[j] * k),
        v: v.map((c, j) => c + e[j] * size * 0.1),
        s: size * (0.45 + 0.3 * this.r()),
        g: size * (0.7 + 0.5 * this.r()),
        t0: this.now + this.r() * late,
        life: life * (0.7 + 0.6 * this.r()),
        id: this.r(),
        d: d * (0.6 + 0.8 * this.r()),
      });
    }
    if (this.puffs.length > 190) this.puffs.splice(0, this.puffs.length - 190);
  }

  later(d, f, always) {
    const id = this.cue;
    this.todo.push({
      t: this.now + d,
      f: () => {
        if (always || id === this.cue) f();
      },
    });
  }

  every(first, gap, f) {
    let n = 0;
    const go = () => {
      f(n++);
      this.later(typeof gap === 'function' ? gap(n) : gap, go);
    };
    this.later(first, go);
  }

  flash(at, size = 9, gain = 5, life = 0.07, c = [1, 0.84, 0.62]) {
    this.add({ kind: 11, at, c0: c, speed: size, gain, life, segs: 1, n: 1, end: life * 3.2 });
  }

  // light first: a sound comes as late as it is far away. gain, and `more` that the noise itself wants to know
  noise(p, name, gain = 1, more) {
    if (this.still || !this.sound) return;
    const d = p.map((v, i) => v - this.sky.eye[i]),
      L = Math.hypot(...d),
      A = this.sky.axes;
    this.sound.play(name, {
      gain,
      pan: (0.8 * (d[0] * A[0] + d[2] * A[2])) / L,
      wait: L / 343,
      gap: 0.05,
      ...more,
    });
  }

  // which tube it leaves from: the nearest barge, or one right beside you when you stand among them
  from(p) {
    const s = this.stage;
    if (s.launch) return s.launch(p, this.r);
    const T = PLACE.tubes;
    let best = null,
      q = 1e9;
    for (let i = 0; i < 14; i++) {
      const t = T[(this.r() * T.length) | 0],
        e = Math.abs(t[0] - p[0]) + 60 * this.r();
      if (e < q) {
        q = e;
        best = t;
      }
    }
    return best.slice(0, 3);
  }

  climb(to, T, { from, tail = this.cue === 0 ? 0.5 : 1 } = {}) {
    const a = from || this.from(to),
      near = Math.hypot(...a.map((v, i) => v - this.sky.eye[i])) < 70;
    this.flash([a[0], a[1] + 0.6, a[2]], near ? 1.6 : 5, near ? 2 : 3.5, 0.07);
    this.add({
      kind: 4,
      stuff: 1,
      at: a,
      X: [...to, T],
      life: 0.95,
      drag: 1.4,
      g: 6,
      shut: 0.16,
      n: 190 * this.mult * tail,
      segs: 2,
      gain: 0.46,
      T: 2500,
      end: T + 1.7,
      wide: 1.1,
      lamp: near
        ? {
            p: [a[0], a[1] + 2.4, a[2]],
            v: [0, 0, 0],
            fall: -5,
            c0: [1, 0.66, 0.32],
            c1: [1, 0.42, 0.12],
            I: 11,
            life: 2.4,
            rise: 0.16,
            R: 6,
          }
        : null,
    });
    this.smoke([a[0], a[1] + (near ? 0.5 : 2), a[2]], near ? 3 : 2, near ? 0.5 : 2, near ? 2.2 : 7, {
      d: 0.4,
      life: near ? 7 : 9,
      v: [0.6, near ? 1.4 : 2.4, 0],
    });
    if (near)
      this.gerb(a[0], a[1], a[2], {
        spread: 0.3,
        speed: 16,
        life: 0.5,
        n: 380 / this.drip,
        secs: 0.22,
        gain: 0.5,
        T: 3000,
      });
    this.noise(a, 'lift');
  }

  // send one up and break it at a place in the sky. Two breaks close together share one flash, so the sky never flickers
  fire(kind, x, y, o = {}) {
    const at = o.at || this.P(x, y, o.z ?? 0),
      T = o.rise ?? 1.15,
      S = SHELL[kind],
      k = o.size ?? 1;
    if (T > 0) this.climb(at, T, { from: o.from && [...o.from] });
    const go = () => {
      const c = o.c0 ?? pick(this.r, [SALT.red, SALT.green, SALT.blue, SALT.gold, SALT.violet, SALT.pink]),
        c1 = o.c1 ?? c,
        R = S.r * k,
        soft = this.now - this.big < 0.55,
        ember = S.stuff === 1,
        life = S.life * (o.life ?? 1) * Math.sqrt(k);
      if (!soft) this.big = this.now;
      const warm = [1, 0.58, 0.2];
      const sh = this.add({
        ...S,
        tag: kind === 'giant' ? 'giant' : undefined,
        at,
        v: [this.r() * 4 - 2, 3, 0],
        c0: c,
        c1,
        n: S.n * (S.kind === 2 ? 1 : this.mult) * Math.min(1.5, Math.sqrt(k)),
        speed: R * S.drag,
        life,
        X: S.kind === 1 ? [this.r() - 0.5, 0.6 + this.r(), 0.5 + this.r(), 0] : S.X,
        gain: S.gain * (o.gain ?? 1),
        T: S.T,
        lamp: {
          p: o.shine || at,
          c0: ember ? warm : S.stuff === 2 ? warm : c,
          c1: ember ? [1, 0.42, 0.1] : c1,
          I: (o.I ?? 9 * Math.min(2.2, k * k)) * (o.gain ?? 1),
          life,
          rise: soft ? 0.3 : 0.12,
          R: o.R ?? 34 + 18 * k,
          fall: ember ? 7 : 3,
        },
      });
      this.flash(at, 13 * k, (soft ? 1.2 : 4) * (o.gain ?? 1), 0.08);
      this.smoke(at, Math.round(4 + 3 * Math.min(k, 2)), R * 0.8, R * 0.75, {
        d: 0.26,
        late: 0.5,
        v: [0.8, -0.6, 0],
      });
      if (o.crackle || (kind === 'chrysanthemum' && this.r() < 0.4)) this.crackle(at, R, S.life * 0.55);
      if (o.heart)
        this.add({
          ...SHELL.peony,
          at,
          v: [0, 3, 0],
          c0: o.heart,
          c1: o.heart,
          n: 60 * this.mult,
          speed: R * 0.42 * 2.5,
          X: [0, 0, 0, 0.03],
          life: 1.7,
          gain: 0.95,
        });
      this.noise(at, 'burst', 0.7 + 0.4 * Math.min(k, 1.5), { crackle: !!o.crackle });
      return sh;
    };
    if (T > 0) this.later(T, go, true);
    else return go();
  }

  crackle(p, R = 40, at = 1.4, n = 1500) {
    this.add({
      kind: 3,
      stuff: 1,
      at: p,
      v: [0, 3, 0],
      speed: R * 2.4,
      drag: 2.4,
      g: 8,
      n: n * this.mult,
      segs: 3,
      life: 0.3,
      shut: 0.05,
      wide: 1.5,
      X: [at, 1.0, 9, 0],
      T: 3500,
      gain: 1.0,
      end: at + 1.9,
    });
  }

  cut(tag, left = 0.25) {
    for (const s of this.live)
      if (s.tag === tag) {
        s.u[7] = Math.min(s.u[7], this.now - s.t0 + left);
        s.end = Math.min(s.end, this.now + 1.2);
        if (s.lamp) s.lamp.life = Math.min(s.lamp.life, this.now - s.t0 + left);
      }
  }

  /* the programme */
  // letters and pictures still hanging in the sky make way for the next ones
  retire() {
    this.takes = (this.takes || 0) + 1; // a shell still on its way up opens to nothing
    this.drop();
    for (const s of this.live)
      if (s.u[11] === 5) {
        const age = this.now - s.t0;
        s.u[7] = Math.min(s.u[7], Math.max(0.1, age + 0.3));
        s.end = Math.min(s.end, this.now + 1);
        if (s.lamp) s.lamp.life = Math.min(s.lamp.life, age + 0.3);
      } else if ((s.u[11] === 6 || s.u[11] === 9) && s.tag !== 'fuse')
        s.u[27] = Math.min(s.u[27], this.now - s.t0 + 0.8);
  }

  enter(i) {
    if (i === this.cue) return;
    this.retire();
    this.cut('giant', 0.9);
    if (this.cue === 0) this.out();
    for (const l of this.lamps)
      if (l.tag === 'deck') {
        l.t0 = this.now;
        l.life = 1.5;
        l.rise = 0.01;
      }
    if (this.cue === 1 && this.board) {
      this.out('sign');
      this.board.lit = 0;
    }
    this.cue = i;
    this.sound?.mood(i);
    this.waiting = null;
    this.setStage?.(i);
    [this.c0, this.c1, this.c2, this.c3, this.c4, this.c5][i]?.call(this);
  }

  lamp(l) {
    this.lamps.push({ t0: this.now, fall: 0, ...l });
    return this.lamps.at(-1);
  }

  // the ten brightest things burning, as lights for everything else. A light fades to nothing before it drops off the list
  shine() {
    const N = this.now,
      A = this.sky.lights,
      C = this.sky.colours,
      L = [];
    this.lamps = this.lamps.filter((l) => N - l.t0 < l.life * 1.1);
    for (const l of this.lamps) {
      const t = N - l.t0,
        f = t / l.life,
        v = l.I * (1 - Math.exp(-t / l.rise)) * (1 - smooth(l.life > 50 ? 0.985 : 0.45, 1.05, f));
      if (v > 0.01) L.push([l.R > 25 ? v * (this.sky.shade ?? 1) : v, l, f, t]);
    }
    // the small lights beside us come first: they never have to give way to a shell far off
    L.sort((a, b) => (b[1].near || 0) - (a[1].near || 0) || b[0] - a[0]);
    const cut = L[NL]?.[0] || 0;
    A.fill(0);
    C.fill(0);
    for (let i = 0; i < NL; i++) {
      C[i * 4 + 3] = 1;
      if (!L[i]) continue;
      const [v, l, f, t] = L[i],
        k = l.near ? v : v - cut,
        m = smooth(0.38, 0.62, f),
        q = l.life > 50 ? 0.9 + 0.1 * Math.sin(N * 9 + i * 7) * Math.sin(N * 5.3 + i) : 1;
      A.set(
        [
          l.p[0] + (l.v ? l.v[0] * t : 0),
          Math.max(l.near ? 0.2 : 1.5, l.p[1] - l.fall * t),
          l.p[2] + (l.v ? l.v[2] * t : 0),
          1,
        ],
        i * 4,
      );
      C.set(
        [0, 1, 2].map((j) => k * q * mix(l.c0[j], l.c1[j], m)),
        i * 4,
      );
      C[i * 4 + 3] = 1 / (l.R * l.R);
    }
  }

  // smoke for this frame, furthest first
  drift(eye, axes) {
    const N = this.now,
      w = this.sky.wind,
      F = [axes[6], axes[7], axes[8]],
      out = [];
    this.puffs = this.puffs.filter((p) => N - p.t0 < p.life);
    for (const p of this.puffs) {
      const t = N - p.t0;
      if (t < 0) continue;
      const f = t / p.life,
        e = (1 - Math.exp(-1.1 * t)) / 1.1,
        x = p.p[0] + p.v[0] * e + w * 0.42 * t,
        y = Math.max(1.2, p.p[1] + p.v[1] * e),
        z = p.p[2] + p.v[2] * e,
        d = (x - eye[0]) * F[0] + (y - eye[1]) * F[1] + (z - eye[2]) * F[2],
        s = p.s + p.g * (1 - Math.exp(-0.45 * t));
      if (d < -s) continue;
      out.push([d, x, y, z, s, p.id, p.d * smooth(0, 0.1, f) * (1 - smooth(0.35, 1, f))]);
    }
    out.sort((a, b) => b[0] - a[0]);
    const P = this.sky.puffs;
    out.forEach((o, i) => {
      P[i * 8] = o[1];
      P[i * 8 + 1] = o[2];
      P[i * 8 + 2] = o[3];
      P[i * 8 + 3] = o[4];
      P[i * 8 + 4] = o[5];
      P[i * 8 + 5] = o[6];
    });
    this.sky.smoke = out.length;
  }

  step(dt) {
    this.now += dt;
    const N = this.now;
    for (let i = 0; i < this.todo.length; i++)
      if (this.todo[i].t <= N) {
        const [j] = this.todo.splice(i--, 1);
        j.f();
      }
    if (this.waiting && N > this.waiting[0]) {
      const f = this.waiting[1];
      this.waiting = null;
      f();
    }
    const w = this.word;
    if (w.s && N - w.at > 1.15 && !w.done) {
      const s = w.s;
      w.s = '';
      w.at = -9;
      if (s.trim().length > 1) this.whole(s);
    }
    this.live = this.live.filter((s) => N < s.end);
    for (const s of this.live) s.u[3] = N - s.t0;
    if (this.dark) {
      const d = N - this.dark;
      this.power = d < 2.2 ? 0 : clamp((d - 2.2) / 3.5);
      if (d > 6) {
        this.dark = 0;
        this.power = 1;
      }
    }
    this.boom = (this.boom || 0) * Math.exp(-dt * 5);
    // the name and the sign smoke all the time
    if (this.lit && this.name && !this.band && N > (this.fume || 0)) {
      this.fume = N + 0.5;
      const n = this.name,
        x = (this.r() * 2 - 1) * n.half;
      this.smoke([n.at[0] + x, n.top + 1, n.at[2] + 1], 1, 2, 9 * this.fire1, {
        d: 0.12,
        life: 6,
        v: [0, 5, 2],
      });
    }
  }

  clear() {
    this.cheered = -99;
    this.live = [];
    this.todo = [];
    this.lamps = [];
    this.puffs = [];
    this.waiting = null;
    this.cue = -1;
    this.busy = 0;
    this.power = 1;
    this.dark = 0;
    this.big = -9;
    if (this.board) this.board.lit = 0;
    this.takes = (this.takes || 0) + 1;
    this.said = null;
    this.wick = null;
    this.raft?.clear();
  }
}
Object.assign(Show.prototype, writing, lances, studio, programme, pieces, pictures);
