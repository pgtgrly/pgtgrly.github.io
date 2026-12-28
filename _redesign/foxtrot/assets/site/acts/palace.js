/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture palace. Every app has a title card of its own and a few seconds of cartoon in which its picture is the star. To
// change the programme the iris opens from the new star’s nose.
import { apps } from '../apps.js';
import { spelling } from '../words.js';
import { PAINT, oval } from '../draw/ink.js';
import { Fetch } from '../cast/fetch.js';
import { Letter } from '../cast/letter.js';
import { Mark } from '../cast/mark.js';
import { CRANK, Projector } from '../cast/projector.js';
import { cranking } from '../cast/poses.js';
import { wait, walk, wrap } from '../cast/steps.js';
import { SCREEN } from '../town/places.js';
import { Act, clamp, ease, mix } from './act.js';
import { line, PAIRS } from './letters.js';

const TAU = Math.PI * 2,
  Z = 7.2,
  W = SCREEN.w * 200, // the screen, in the units of the cartoon on it
  H = SCREEN.h * 200,
  FLOOR = -34,
  CARD = 6, // beats that the title card stays
  LATE = 13, // when the late letters come running
  END = 26,
  GREY = { sky: '#e6d6b0', far: '#b9a47d', near: '#8d7757', ground: '#d3c095' };

// what somebody without letters does with his three seconds. t: beats into it, b: the beat. Hands back a pose and where: [x, up, turn, size]
const GAGS = [
  // jumps higher and higher, and is quite flat afterwards
  (t, b) => {
    const n = Math.floor(t / 2),
      q = wrap(t / 2),
      high = Math.min(3, n % 4) * 15 + 24,
      flat = n % 4 === 0 && q < 0.45 && t > 2;
    return [
      {
        squash: flat ? 0.42 : q < 0.16 || q > 0.9 ? 0.74 : 1.1,
        mouth: 'oh',
        up: flat ? 0.12 : 0.3,
        hands:
          q > 0.16 && q < 0.9
            ? [
                [-0.36, 0.42, -2, 'open'],
                [0.36, 0.42, -1.1, 'open'],
              ]
            : undefined,
      },
      [
        30 * Math.sin(b * 0.4),
        high * Math.max(0, 4 * q * (1 - q)) * (flat ? 0 : 1),
        n % 4 === 3 ? q * TAU : 0,
        1,
      ],
    ];
  },
  // blows itself up, holds its breath, and lets go
  (t) => {
    const q = wrap(t / 8),
      big =
        q < 0.55
          ? 1 + 0.42 * ease(q / 0.55) + 0.02 * Math.sin(t * 20) * (q > 0.4)
          : mix(1.42, 0.82, ease((q - 0.55) / 0.12)) + (q > 0.67 ? 0.18 * ease((q - 0.67) / 0.33) : 0),
      fly = q > 0.55 && q < 0.95 ? (q - 0.55) / 0.4 : 0;
    return [
      { up: 0.3, open: q > 0.3 && q < 0.55 ? 0.1 : 1, squash: 1 },
      [
        fly ? 120 * Math.sin(fly * TAU) : 0,
        fly ? 50 * Math.sin(fly * Math.PI) + 20 * Math.sin(fly * TAU * 2) : 0,
        fly * TAU * 2,
        big,
      ],
    ];
  },
  // a tap dance along the whole stage and back
  (t, b) => {
    const x = 100 * Math.sin((t / 8) * TAU),
      i = Math.floor(wrap(b) * 4);
    return [
      {
        ...walk(wrap(b / 2), { stride: 0.2, lift: 0.3 }),
        going: 0,
        feet: [
          [-0.15 + (i < 2 ? 0.2 : 0), i < 2 ? 0.2 : 0, -0.6 * (i < 2)],
          [0.15 - (i > 1 ? 0.2 : 0), i > 1 ? 0.2 : 0, -0.6 * (i > 1)],
        ],
        hands: [
          [-0.42, 0.16, -2.6, 'open'],
          [0.42, 0.16, -0.5, 'open'],
        ],
        lean: 0.12 * Math.cos((t / 8) * TAU),
      },
      [x, 0, 0, 1],
    ];
  },
];

export class Palace extends Act {
  constructor(film, k) {
    super(film, k);
    this.box = new Projector();
    this.casts = new Map();
    this.app = apps.app;
    this.hole = 1; // the iris: 0 is shut
    this.speed = 1;
    const encore = document.querySelector('[data-do="encore"]');
    if (film.calm && encore) encore.textContent = 'Another take';
    this.s = 0; // beats into the film that is on
    apps.onFrame(({ app }) => this.change(app));
  }
  get perch() {
    return 0.9;
  }
  shot(w, h, phone) {
    return phone
      ? this.above(w, h, 2.1, 2.36, { under: 0.24 })
      : this.beside(w, h, 0.345, 1.82, 1.5, { feet: 0.855, eye: 1.5 });
  }
  marks() {
    return this.film.phone
      ? { botch: [-150, 30, 1, 0.66], fetch: [112, 34, -1, 0.74] }
      : { botch: [-262, 26, 1, 0.9], fetch: [142, 34, -1, 0.94] };
  }
  botch(b) {
    const { box } = this;
    if (box.x === undefined) return null;
    return cranking(b, box.turn, box.hub, CRANK * box.size);
  }
  fetch(b) {
    const hop = this.speed > 1.2 && Math.floor(b) % 2;
    return {
      ...Fetch.pose(b, { wag: this.speed > 1.2 ? 2 : 1 }),
      look: [0.5, -0.9],
      tilt: -0.3 + 0.06 * Math.sin(b),
      jump: hop ? 26 * Math.sin(wrap(b) * Math.PI) : 0,
      mouth: hop ? 'bark' : 'smile',
    };
  }
  // the players of an app: its picture, and its letters when it has some
  troupe(app) {
    if (!this.casts.has(app)) {
      if (this.casts.size === 4) this.casts.delete(this.casts.keys().next().value);
      const n = Math.max(0, apps.list.indexOf(app)),
        { before, after } = spelling(app),
        [paint, shade] = PAIRS[{ attract: 0, orbit: 2, pour: 1 }[app.motion] ?? (n * 2) % PAIRS.length];
      this.casts.set(app, {
        n,
        paint,
        star: new Mark(app, { paint, shade }),
        letters: [...after].map((c, i) => {
          const [p, q] = PAIRS[(i + 1) % PAIRS.length];
          return Object.assign(new Letter(c, { paint: p, shade: q, me: wrap(i * 0.37) }), {
            late: i >= before.length,
          });
        }),
      });
    }
    return this.casts.get(app);
  }
  change(app) {
    this.app = app;
    this.otherTake = false;
    this.fast = 0;
    this.s = 0;
    this.hole = this.here && !this.film.calm ? 0.69 : 1;
    this.nose = [0, -H * 0.6];
    if (this.here) this.film.sound.play('iris');
    this.film.redraw();
  }
  encore() {
    if (this.film.calm) {
      this.otherTake = !this.otherTake;
      return;
    }
    this.fast = 14;
    this.s = Math.max(this.s, CARD);
    this.film.sound.play('reel');
  }
  press(x, y) {
    const [l, d] = this.at(-SCREEN.w / 2, SCREEN.y + 0.09, Z),
      [r, u] = this.at(SCREEN.w / 2, SCREEN.y + SCREEN.h + 0.09, Z);
    if (x < l || x > r || y < u || y > d) return false;
    if (apps.list.length > 1) apps.next();
    else this.encore();
    return true;
  }
  still() {
    this.hole = 1;
    this.s = spelling(this.app).after
      ? LATE + 5
      : CARD + ({ attract: 2.6, orbit: 2.2, pour: 2.7 }[this.app?.motion] ?? 3);
    if (this.otherTake) this.s = spelling(this.app).after ? CARD + 3.8 : 2;
    if (this.app) this.play();
  }
  step() {
    const { film, box } = this,
      { b, phone } = film;
    if (!this.app) return;
    this.fast = Math.max(0, (this.fast ?? 0) - 1 / 8);
    const want = this.fast > 1.5 ? 2.6 : 1;
    this.speed += (want - this.speed) * 0.12;
    if (!film.calm) {
      if (this.here || this.s > 0) this.s += this.speed / 8;
      box.turn += (TAU / 16) * this.speed;
    }
    const m = this.marks().botch,
      size = phone ? 0.8 : 1.08;
    box.spill += ((this.speed > 1.6 ? 1 : 0) - box.spill) * 0.1;
    box.step(
      {
        ...wait(b, 0.05),
        up: 0.44 + 0.02 * Math.sin(b * TAU),
        lean: -0.05 + 0.03 * Math.sin(box.turn),
        hands: [
          [-0.1, -0.24, -0.2, 'fist'],
          [0.12, -0.2, 3.3, 'fist'],
        ],
        look: [0.8, -0.5],
        open: this.speed > 1.6 ? 1 : 0.8,
      },
      m[0] + this.off + (phone ? 72 : 104),
      m[1] - 14,
      1,
      size,
    );
    // the iris: shut on the nose of whoever is on, open on the next
    if (this.s > END) {
      this.hole = Math.max(0, this.hole - 0.11);
      if (!this.hole) {
        this.s = 0;
        film.sound.play('pop');
      }
    } else this.hole = Math.min(1, this.hole + 0.12);
    this.play();
  }
  // everybody on the screen, one step on
  play() {
    const { star, letters, n } = this.troupe(this.app),
      t = this.s - CARD,
      beat = this.s;
    this.nose = [0, -H * 0.5];
    if (t < -0.6) return;
    if (!letters.length) {
      const role = this.app.motion;
      const gag = { attract: 2, orbit: 1, pour: 0 }[role] ?? n % GAGS.length;
      const [p, [x, up, spin, size]] = GAGS[gag](Math.max(0, t), beat),
        w = wait(beat, 0.3),
        s = Math.min(1.34, 1.16 * size),
        come = mix(-W * 0.75, 0, ease(t / 1.6 + 0.4));
      star.step(
        { ...w, ...p, hands: p.hands ?? w.hands, spin, look: [0.3 * Math.sin(beat), 0] },
        x + come,
        FLOOR - Math.min(53, up),
        1,
        s,
      );
      this.nose = [star.x, star.y - 72 * s];
      return;
    }
    // hand in hand, with room for those who are still to come
    const late = clamp((this.s - LATE) / 3),
      first = letters.filter((l) => !l.late),
      [s1, x1] = line(letters, W * 0.86, 13, 1.02),
      [s0, x0] = line(first, W * 0.8, 15, 1.02),
      e = ease((this.s - LATE + 1) / 1.6);
    letters.forEach((l, i) => {
      const size = l.late ? s1 : mix(s0, s1, e),
        home = l.late ? x1[i] : mix(x0[i], x1[i], e),
        run = l.late ? clamp((late * 3 - (i - first.length) * 0.35) / 1.7) : 1,
        i4 = Math.floor(wrap(beat) * 4),
        leg = Math.floor(beat) % 2,
        kick = [0.5, 1, 1, 0.4][i4],
        w = wait(beat, l.late ? 0.3 : 0.1),
        pose =
          run < 1
            ? {
                ...walk(wrap(beat / 1.4 + i * 0.2), { stride: 0.32, lift: 0.26 }),
                look: [-0.8, 0],
                mouth: 'oh',
              }
            : {
                ...w,
                mouth: (Math.floor(beat) + i) % 2 ? 'sing' : 'smile',
                look: [Math.sin(beat * 0.8 + i) * 0.6, 0],
                hands: [
                  [-0.34, 0.24 + 0.14 * Math.sin(beat * Math.PI + i), -2.2, 'open'],
                  [0.34, 0.24 - 0.14 * Math.sin(beat * Math.PI + i), -0.9, 'open'],
                ],
              };
      if (run >= 1 && this.s > LATE + 4) {
        pose.feet[leg] = [(leg ? 1 : -1) * (0.15 + 0.24 * kick), 0.32 * kick, -0.9 * kick];
        pose.lean = (leg ? -1 : 1) * 0.07;
      }
      l.step(pose, mix(W * 0.75, home, run), FLOOR + 6, run < 1 ? -1 : 1, size);
    });
    const mid = letters[Math.floor((first.length - 1) / 2)];
    this.nose = [mid.x, mid.y - 84 * mid.size];
    // its picture hangs over them like a moon, and nods along
    star.step(
      { ...wait(beat, 0.6), up: 0, lean: 0.12 * Math.sin(beat * Math.PI * 0.5) },
      W * 0.33,
      -H * 0.62,
      1,
      0.42,
    );
  }
  back(pen) {
    if (!this.app) return;
    const { film } = this,
      s = SCREEN,
      corners = [
        [-s.w / 2, s.y],
        [s.w / 2, s.y],
        [s.w / 2, s.y + s.h],
        [-s.w / 2, s.y + s.h],
      ].map(([x, y]) => this.at(x, y + 0.09, Z)),
      [x, y, k] = this.at(0, s.y + 0.09, Z);
    if (corners[1][0] < film.edge.l || corners[0][0] > film.edge.r) return;
    pen.clip(
      corners,
      () => {
        pen.push(x, y, 0, k);
        if (this.s < CARD) this.bill(pen);
        else this.scene(pen);
        this.iris(pen);
        pen.pop();
      },
      false,
    );
    pen.shape(corners, { line: 1.3, soft: false });
    // the light that carries it there
    const { box } = this;
    if (box.x === undefined) return;
    const [, , c, d] = corners,
      lens = box.lens;
    pen.shape(
      [lens, d, c, corners[1]].map((p) => p.slice(0, 2)),
      { fill: 'rgba(255,238,190,.10)', line: 0, soft: false },
    );
    pen.shade(box.x + 4, box.y, 42 * box.size);
    box.draw(pen);
  }
  // the name of the film
  bill(pen) {
    const { star, paint } = this.troupe(this.app),
      b = this.s;
    pen.shape(
      [
        [-W / 2 - 9, 9],
        [W / 2 + 9, 9],
        [W / 2 + 9, -H - 9],
        [-W / 2 - 9, -H - 9],
      ],
      { fill: '#2b1a14', line: 0, soft: false },
    );
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU + b * 0.05;
      pen.shape(
        [
          [0, -H / 2],
          [Math.cos(a - 0.1) * W, -H / 2 + Math.sin(a - 0.1) * W],
          [Math.cos(a + 0.1) * W, -H / 2 + Math.sin(a + 0.1) * W],
        ],
        { fill: '#4a2c20', line: 0, soft: false },
      );
    }
    pen.shape(oval(0, -H * 0.6, 84, 84, 0, 24), { fill: GREY.sky, line: 1.2 });
    star.step(
      {
        ...wait(b, 0.4),
        up: 0.2,
        hands: [
          [-0.3, 0.3, -2.1, 'open'],
          [0.3, 0.3, -1, 'open'],
        ],
        look: [0, 0.6],
      },
      0,
      -H * 0.35,
      1,
      0.86,
    );
    star.draw(pen);
    const pop = clamp(b / 0.8);
    pen.push(0, -32, 0, 1 + 0.4 * (1 - pop) * Math.cos(pop * 5));
    pen.write(this.app.name, 3, 4, 58, { fill: PAINT.ink, wide: W * 0.86, line: 9 });
    pen.write(this.app.name, 0, 0, 58, {
      fill: paint === PAINT.sea || paint === PAINT.ochre ? paint : PAINT.cream,
      wide: W * 0.86,
      line: 7,
    });
    pen.pop();
  }
  // a cartoon in the cartoon: everything in it is grey but the players
  scene(pen) {
    const { star, letters, n } = this.troupe(this.app),
      go = this.s * 3;
    pen.shape(
      [
        [-W / 2 - 9, 9],
        [W / 2 + 9, 9],
        [W / 2 + 9, -H - 9],
        [-W / 2 - 9, -H - 9],
      ],
      { fill: GREY.sky, line: 0, soft: false },
    );
    const hill = (x, y, r, paint) => pen.shape(oval(x, y, r, r * 0.62, 0, 22), { fill: paint, line: 0.8 });
    for (let i = -2; i < 4; i++)
      hill(
        ((((i * 190 - go * 0.5 + n * 70) % 760) + 760) % 760) - 330,
        -52,
        92 + 20 * Math.sin(i * 3 + n),
        GREY.far,
      );
    for (let i = 0; i < 4; i++) {
      const x = ((((i * 170 - go + n * 45) % 680) + 680) % 680) - 340,
        tall = 58 + 22 * Math.sin(i * 5 + n);
      if (n % 3 === 1)
        pen.shape(
          [
            [x - 26, -40],
            [x - 24, -40 - tall],
            [x, -62 - tall],
            [x + 24, -40 - tall],
            [x + 26, -40],
          ],
          { fill: GREY.near, line: 0.9, soft: false },
        );
      else {
        pen.tubes(
          [
            {
              p: [
                [x, -40],
                [x + 4 * Math.sin(this.s * Math.PI), -40 - tall],
              ],
              r: 5,
            },
          ],
          { fill: GREY.near },
        );
        pen.shape(oval(x + 5 * Math.sin(this.s * Math.PI), -48 - tall, 26, n % 3 ? 36 : 24), {
          fill: GREY.near,
          line: 0.9,
        });
      }
    }
    pen.shape(
      [
        [-W / 2 - 9, 9],
        [-W / 2 - 9, -48],
        [0, -54],
        [W / 2 + 9, -48],
        [W / 2 + 9, 9],
      ],
      { fill: GREY.ground, line: 1, soft: false },
    );
    if (letters.length) {
      if (star.pose) {
        pen.push(0, 0);
        star.out = 0;
        star.draw(pen);
        star.out = 1;
        pen.pop();
      }
      for (const l of letters) {
        if (!l.pose) continue;
        pen.shade(l.x, l.y + 2, l.w * 0.5 * l.size);
        l.draw(pen);
      }
    } else if (star.pose) {
      this.props(pen, star);
      pen.shade(star.x, FLOOR + 2, 46);
      star.draw(pen);
    }
  }
  // The supporting cast of each short. Even in a held cel, put the
  // iron filings, planets or splash in the star's line of sight.
  props(pen, star) {
    const role = this.app.motion;
    const t = this.s - CARD;
    if (role === 'attract') {
      for (const side of [-1, 1])
        for (let i = 0; i < 5; i++) {
          const q = wrap(t * 0.46 + i * 0.2),
            u = ease(q);
          const x = mix(side * 228, star.x + side * 57, u);
          const y = mix(-73 - i * 16, star.y - 105, u) - Math.sin(q * Math.PI) * 38;
          pen.push(x, y, side * (0.8 + q * TAU));
          pen.shape(
            [
              [-7, -3],
              [5, -3],
              [9, 0],
              [5, 3],
              [-7, 3],
            ],
            { fill: PAINT.cream, line: 1, soft: false },
          );
          pen.shape(oval(-7, 0, 2.4, 6, 0, 8), { fill: PAINT.teal, line: 0.8 });
          pen.pop();
        }
    } else if (role === 'orbit') {
      for (let i = 0; i < 5; i++) {
        const a = t * 1.38 + (i * TAU) / 5,
          r = i % 2 ? 8 : 12;
        const x = star.x + 116 * Math.cos(a);
        const y = star.y - 92 + 50 * Math.sin(a) - 26 * Math.cos(a);
        pen.shape(oval(x, y, r, r, 0, 12), { fill: i % 2 ? PAINT.teal : PAINT.salmon, line: 1 });
        pen.shape(oval(x - r * 0.26, y - r * 0.26, r * 0.22, r * 0.22, 0, 8), { fill: PAINT.cream, line: 0 });
        pen.shape(oval(x, y, r * 1.56, r * 0.45, -0.43, 14), { line: 0.82 });
      }
    } else if (role === 'pour') {
      const q = wrap(t * 0.5);
      pen.shape(oval(star.x, FLOOR + 1, 83 + 16 * Math.cos(q * TAU), 12, 0, 22), {
        fill: PAINT.sea,
        line: 1,
      });
      for (let i = 0; i < 6; i++) {
        const k = wrap(q + i * 0.093),
          side = i % 2 ? 1 : -1;
        const x = star.x + side * (30 + 115 * k);
        const y = FLOOR - ((i % 3) * 18 + 46) * 4 * k * (1 - k);
        pen.shape(oval(x, y, 4 + 3 * (i % 2), 10, side * (k * 2 - 1), 11), { fill: PAINT.sea, line: 0.9 });
      }
    }
  }
  iris(pen) {
    if (this.hole > 0.995) return;
    const r = this.hole ** 1.3 * W * 0.62,
      [x, y] = [mix(this.nose[0], 0, this.hole), mix(this.nose[1], -H / 2, this.hole)],
      all = [
        [-W, 40],
        [W, 40],
        [W, -H * 1.3],
        [-W, -H * 1.3],
      ];
    pen.shape(all, { fill: PAINT.ink, line: 0, soft: false, holes: r > 1 ? [oval(x, y, r, r, 0, 28)] : [] });
  }
}
