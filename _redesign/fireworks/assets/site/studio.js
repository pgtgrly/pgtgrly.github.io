/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio part of the evening. A picture of burning stars hangs beside a matching lance sign. Both change with the featured act.
import { SALT, SHELL, pick } from './stars.js';
import { game, guest, list, tiles as LETTERS, before, mixed } from './speller.js';
import { guestPicture, markPicture, tilePicture } from './pictures.js';

const FIRST = 134, // the first row of points that is theirs
  ROWS = 24; // and how many there are

export const studio = {
  mark(o = {}) {
    const R = o.R ?? Math.min(this.top * 0.285, this.half * 0.8),
      mx = o.x ?? 0,
      my = o.y ?? this.top * 0.575;
    this.aim('mark', mx, my, R * 2, {
      c0: SALT.white,
      c1: SALT.orange,
      life: o.life ?? 4.8,
      g: o.life ? 1.0 : 1.5,
      gain: 0.85,
      shut: 0.2,
      wide: 2.1,
      rise: o.rise ?? 1.0,
      tag: 'mark',
    });
    this.later(
      (o.rise ?? 1) + 0.35,
      () => {
        this.wick = this.gerb(...this.P(mx + R * 0.469, my + R * 0.516), {
          dir: [0.1, 0.25, 0],
          spread: 1.6,
          speed: 19,
          life: 1.1,
          n: 420,
          secs: o.secs ?? 3.3,
          gain: 0.24,
          T: 3100,
        });
      },
      true,
    );
  },
  // Space for the round sign and the picture beside it.
  plot() {
    const t = this.top,
      h = this.half,
      b = this.cue === 1 && this.board;
    if (b) return { R: b.R, mx: 0, my: b.y, ...b.side };
    return {
      R: Math.min(t * 0.3, h * 0.43),
      mx: 0,
      my: t * 0.575,
      x: 0,
      y: t * 0.6,
      w: h * 1.6,
      h: t * 0.62,
    };
  },

  /* pictures that hang */
  // from one bright point every star flies to its place, and stays there. Gives back what `drop` needs to let go of it
  hang(points, { x, y, size, from, wide = 1, gain = 1.15, light = 0.8, flight = 0 }) {
    const high = Math.ceil(points.length / 1024),
      row = FIRST + (this.used + high > ROWS ? (this.used = 0) : (this.used ||= 0)),
      to = this.P(x, y),
      at = from || to;
    this.used += high;
    this.sky.points(row, points);
    return this.add({
      kind: 16,
      at,
      v: to,
      n: points.length,
      segs: 3,
      life: 9,
      g: 15,
      shut: 0.1,
      X: [row, size, flight ? 0.14 : 0.35, 1e6],
      speed: flight,
      dark: 0,
      gain,
      wide,
      end: 1e9,
      tag: 'hung',
      lamp: { p: to, c0: SALT.white, c1: SALT.gold, I: light, life: 1e6, rise: 0.4, R: 34 },
    });
  },
  // the stars let go and fall into the river
  drop(late = 0) {
    if (this.live.some((s) => s.tag === 'hung' && !s.gone))
      this.later(1.5, () => this.noise(this.P(0, 1), 'quench'), true);
    for (const s of this.live)
      if (s.tag === 'hung' && !s.gone) {
        s.gone = 1;
        s.u[27] = this.now - s.t0 + late;
        s.end = this.now + late + 5;
        s.lamp.life = Math.max(0.6, this.now - s.t0 + late) * 1.1;
      }
    this.said = null;
  },
  // the two on the raft send one up, and it opens there
  send(at, go) {
    const fly = (from) => {
      this.climb(at, 0.75, { from, tail: 0.8 });
      this.later(0.75, () => {
        this.flash(at, 6, 1.4, 0.09);
        this.noise(at, 'burst', 0.6);
        this.smoke(at, 4, 9, 14, { d: 0.18, late: 0.4 });
        go();
      });
    };
    if (this.cue === 1 && this.raft?.here) this.raft.acting.launch(() => fly(this.raft.tube()));
    else fly();
  },

  /* what is shown: the featured app as its letters and its guest, any other one as its own picture */
  turnTo(app, changed = false) {
    this.shown = app;
    this.said = this.waiting = null;
    this.takes = (this.takes || 0) + 1;
    this.lancesFor(app);
    if (this.cue !== 1) return;
    // Keep the river, the city and both performers. Extinguish only the
    // outgoing emblem. In particular a previous salvo must never relight it.
    this.live = this.live.filter((s) => s.tag !== 'hung' && s !== this.wick);
    this.lamps = this.lamps.filter((l) => l.tag !== 'hung');
    this.wick = null;
    if (!app) return;
    if (!this.board?.lit) this.signs();
    if (app === game && (LETTERS.length || guestPicture[guest])) this.evening(changed);
    else this.portrait(app);
    if (changed) {
      if (this.still) {
        for (const s of this.live)
          if (s.tag === 'hung') {
            s.t0 = this.now - 2;
            s.lamp.t0 = s.t0;
          }
      } else {
        this.raft?.acting.cheer();
        this.noise(this.P(0, this.plot().y), 'burst', 0.35);
      }
    }
  },
  portrait(app) {
    const { x, y, w, h } = this.plot(),
      size = Math.min(w, h) * 1.05;
    const flight = app.motion === 'attract' ? 1 : app.motion === 'orbit' ? 2 : 3;
    this.hang(markPicture(app, list.indexOf(app)), {
      x,
      y,
      size,
      flight,
      wide: this.fine(size, 0.019),
      gain: 0.91,
    });
  },
  encore(n) {
    const { x, y, w, h } = this.plot();
    const X = x + (n % 2 ? 0.33 : -0.33) * w,
      Y = y + 0.27 * h,
      spin = this.shown?.motion === 'orbit';
    this.fire(spin ? 'ring' : n % 2 ? 'palm' : 'crossette', X, Y, {
      rise: 0.34,
      size: 0.31,
      c0: SALT.gold,
      c1: SALT.white,
      gain: 0.71,
    });
  },
  // how wide a star is when `gap` of `size` lies between it and the next: they should nearly touch, and no more
  fine(size, gap) {
    const px = (size * gap * this.sky.lens[1] * this.sky.H) / (2 * this.stage.d) / (this.sky.px || 1);
    return Math.max(0.42, Math.min(1.5, px * 0.2));
  },
  // letters: which of them, and in what order
  letters(some, places, from) {
    const { x, y, w, h } = this.plot(),
      n = LETTERS.length,
      s = Math.min(w / (n * 1.1 - 0.1), h * (guestPicture[guest] ? 0.42 : 0.6)),
      top = y + h / 2,
      F = Math.min(h - s * 1.12, s * 2.1);
    this.spot = {
      s,
      y: guestPicture[guest] ? top - F - s * 0.62 : y,
      x: (i) => x + (i - (n - 1) / 2) * s * 1.1,
      F,
    };
    if (!some.length) return;
    this.hang(tilePicture(some, places, n), { x, y: this.spot.y, size: s, from, wide: this.fine(s, 0.04) });
  },
  visitor() {
    const make = guestPicture[guest],
      n = LETTERS.length,
      at = this.spot;
    if (!make) return;
    this.hang(make(), {
      x: n > 2 ? at.x(n - 1.5) : at.x((n - 1) / 2),
      y: at.y + at.s * 0.56 + at.F / 2,
      size: at.F,
      wide: this.fine(at.F, 0.03),
    });
  },
  evening(changed = false) {
    const id = (this.takes = (this.takes || 0) + 1),
      on = () => this.takes === id,
      early = LETTERS.filter((t) => !t.late),
      late = LETTERS.filter((t) => t.late),
      { x, y } = this.plot(),
      at = this.P(x, y);
    this.signs();
    if (changed) {
      const shown = this.still ? LETTERS : early;
      this.said = shown.map((t) => t.i);
      this.letters(shown, this.said);
      if (!late.length || this.still) this.visitor();
      // A still can be changed hundreds of times without the clock
      // advancing. It needs no pending show to start ten seconds later.
      if (this.still) return;
    } else
      this.later(0.05, () =>
        this.send(at, () => {
          if (!on()) return;
          this.letters(
            early,
            early.map((t) => t.i),
          );
          this.said = early.map((t) => t.i);
          if (!late.length) this.visitor();
        }),
      );
    if (late.length && !(this.still && changed))
      this.waiting = [
        this.now + 2.4,
        () => {
          if (!on()) return;
          this.send(at, () => {
            if (!on()) return;
            this.letters(
              late,
              late.map((t) => t.i),
            );
            this.said = LETTERS.map((t) => t.i);
            this.visitor();
          });
        },
      ];
    this.later(9.6, () => on() && this.said?.length && this.jumble());
    this.again(id, 16);
  },
  // the evening starts over
  again(id, d) {
    this.later(d, () => {
      if (this.takes !== id) return;
      if (this.busy > this.now) return this.again(id, 2);
      this.drop();
      this.later(1.1, () => this.takes === id && this.evening());
    });
  },
  // the word is taken as it stands
  take() {
    const { x, y, s } = this.spot || {},
      n = this.said?.length;
    this.waiting = null;
    if (!n) return;
    this.drop();
    for (let i = 0; i < n; i++) {
      this.crackle(this.P(x(i), y), s * 0.7, 0.05, 700);
      this.fire('peony', x(i), y, { rise: 0, size: s / 60, c0: SALT.gold, c1: SALT.white });
    }
    this.raft?.acting.cheer();
    this.again((this.takes = (this.takes || 0) + 1), 4);
  },
  // strange consequences: the bomb goes, and what flies out of it is the same letters in another order
  jumble(at) {
    const P = this.plot(),
      from = at || this.P(P.mx, P.my),
      k = P.R / 45,
      few = this.said?.length === before.length && before ? before.length : LETTERS.length;
    this.waiting = null;
    this.drop();
    this.signOut();
    if (this.wick) {
      this.wick.u[27] = Math.min(this.wick.u[27], this.now - this.wick.t0 + 0.05);
      this.wick = null;
    }
    if (!at) {
      this.flash(from, 26 * k, 5, 0.13, [1, 0.9, 0.74]);
      this.add({
        ...SHELL.palm,
        stuff: 1,
        n: 300 * this.mult,
        at: from,
        c0: SALT.orange,
        speed: 110 * k,
        drag: 2.6,
        g: 13 * k,
        T: 3300,
        life: 1.6,
        gain: 1.1,
        X: [0, 0, 0, 0.5],
        lamp: { p: from, c0: [1, 0.62, 0.26], c1: [1, 0.4, 0.1], I: 9, life: 1.8, rise: 0.16, R: 40 },
      });
      this.crackle(from, P.R * 0.9, 0.35, 900);
      this.smoke(from, 8, P.R * 0.6, P.R * 0.7, { d: 0.5 });
      this.noise(from, 'burst', 1.1, { crackle: true });
    }
    this.turns = (this.turns || 0) + 1;
    const places =
        few === LETTERS.length
          ? mixed(this.turns)
          : LETTERS.slice(0, few).map((_, i) => (i + this.turns) % few),
      some = LETTERS.slice(0, few);
    this.letters([], []);
    if (!few) return;
    // place i is taken by letter places[i]
    this.letters(
      places.map((p) => some[p]),
      places.map((_, i) => i),
      from,
    );
    this.said = places;
    this.later(1.2, () => this.said === places && this.settle(places, some, from));
  },
  // and then each letter bursts once more where it belongs, and those that were still to come are there too
  settle(places, some, from) {
    const { x, y, s } = this.spot,
      n = LETTERS.length;
    for (const o of this.live)
      if (o.tag === 'hung' && !o.gone) {
        o.end = this.now + 0.05;
        o.lamp.life = 0.1;
      }
    LETTERS.forEach((t, i) => {
      const was = places.findIndex((p) => some[p] === t);
      this.hang(tilePicture([t], [0], 1), {
        x: x(i),
        y,
        size: s,
        from: was < 0 ? from : this.P(x(was), y),
        wide: this.fine(s, 0.04),
        light: 0.8 / n,
      });
    });
    this.noise(this.P(x((n - 1) / 2), y), 'burst', 0.4, { big: 0.6, crackle: true });
    this.said = LETTERS.map((t) => t.i);
    this.visitor();
  },
  // one much too loud: the lights of the city trip, and come back street by street
  salute(then, on) {
    const [x, y] = on ? [on.mx, on.my] : [0, this.top * 0.45],
      at = this.P(x, y),
      k = on ? Math.max(0.1, on.R / (this.tall ? 58 : 45)) : this.tall ? 0.6 : 1;
    if (on) {
      const w = this.P(x + on.R * 0.469, y + on.R * 0.516);
      this.flash(w, 9 * k, 3, 0.1);
      this.gerb(...w, { spread: 1.6, speed: 40 * k, life: 0.7, n: 1100, secs: 0.75, gain: 0.8, T: 3200 });
    } else this.climb(at, 0.8, { tail: 2 });
    this.later(
      0.8,
      () => {
        this.big = this.now;
        this.flash(at, 60 * k, 13, 0.2, [1, 0.95, 0.88]);
        this.add({
          ...SHELL.palm,
          stuff: 1,
          n: 700 * this.mult,
          at,
          c0: SALT.white,
          speed: 230 * k,
          drag: 2.6,
          T: 3600,
          life: 2.6,
          gain: this.tall ? 1.2 : 1.7,
          X: [0, 0, 0, 0.5],
          lamp: { p: at, c0: [1, 0.92, 0.8], c1: [1, 0.5, 0.16], I: 9, life: 2.4, rise: 0.2, R: 60 },
        });
        this.smoke(at, 12, 40 * k, 34 * k, { d: 0.6, life: 14 });
        this.boom = 1;
        this.power = 0;
        this.dark = this.now;
        this.noise(at, 'burst', 1.2, { big: 1.6, crackle: true });
        then?.(at);
        this.later(
          0.5,
          () => {
            for (let i = 0; i < 7; i++)
              this.later(
                i * 0.3,
                () =>
                  this.fire(
                    'crossette',
                    (on && !this.tall ? this.r() * 0.9 : (this.r() * 2 - 1) * 0.8) * this.half,
                    this.top * (0.35 + 0.5 * this.r()),
                    {
                      rise: on ? 0 : 0.4, // at the studio's stop they come out of the bang itself
                      size: (0.5 + this.r() * 0.5) * k,
                      c0: pick(this.r, [SALT.white, SALT.orange]),
                    },
                  ),
                true,
              );
          },
          true,
        );
      },
      true,
    );
  },
  // the visitor lights the fuse
  light() {
    if (this.shown !== game || !LETTERS.length) {
      this.encore(0);
      this.encore(1);
      this.raft?.acting.cheer();
      return;
    }
    const id = (this.takes = (this.takes || 0) + 1);
    this.busy = this.now + 7;
    this.waiting = null;
    this.signs();
    this.salute((p) => {
      if (this.takes !== id || this.shown !== game) return;
      this.raft?.acting.blown();
      this.later(1.5, () => this.noise(p, 'kindle', 1, { wait: 0 }), true);
      this.jumble(p);
    }, this.plot());
    this.again(id, 8);
  },
  // two: the studio's sign over its own reflection, and the two who light it all
  c1() {
    this.signs();
    this.turnTo(this.shown === undefined ? (list[0] ?? null) : this.shown);
    this.every(6, 8.5, (n) => {
      if (this.shown && this.shown !== game && !(this.busy > this.now)) this.encore(n);
    });
    this.every(1.4, 12.5, () => {
      if (!this.shown || this.shown !== game || !LETTERS.length) return;
      const P = this.plot();
      this.wick = this.gerb(...this.P(P.mx + P.R * 0.469, P.my + P.R * 0.516), {
        dir: [0.1, 0.25, 0],
        spread: 1.6,
        speed: (19 * P.R) / 40,
        life: 1.1,
        n: 420 / this.drip,
        secs: 6.5,
        gain: 0.24,
        T: 3100,
      });
    });
  },
};
