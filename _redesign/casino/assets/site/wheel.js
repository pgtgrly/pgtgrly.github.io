/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's place at the table: a wheel whose ball is a lit bomb, and a letter machine with Botch and Fetch on top.
import * as T from './kit/three.min.js';
import { TAU, clamp, mix } from './kit/shape.js';
import { V, at, box, ball, can, turn, join, mesh } from './kit/geo.js';
import { bomb } from './kit/studio.js';
import { robot, fetch } from './kit/mascot.js';
import { Sparks } from './kit/nature.js';
import { write } from './kit/strokes.js';
import words, { game, before, after, tiles } from './speller.js';
import { apps } from './apps.js';
import { U, strips } from './mats.js';
import { BOX, REST } from './body.js';
import {
  as,
  ticket,
  brass,
  wood,
  enamel,
  cut,
  cell,
  PLATE,
  MARKED,
  REELS,
  LETTERS,
  PRINT,
  REEL,
  REEL2,
  GLOW,
  PLAIN,
  IVORY,
  ICE,
} from './stuff.js';
// the machine has room for five reels, or more of them narrower. The ones for the later letters go on turning
const PITCH = 5 / REELS,
  LATE = tiles.filter((t) => t.late).map((t) => t.i),
  SPEED = (i) => 13 + 2.5 * LATE.indexOf(i);
const PI = Math.PI,
  R0 = 4.52,
  BR = 0.44,
  FRET = TAU / LETTERS;
// how high the wheel stands at each distance from its middle
const slope = [
    [0, 1.2],
    [1.9, 1.16],
    [4.0, 0.55],
    [4.06, 0.13],
    [4.95, 0.13],
    [4.97, 0.4],
    [5.7, 0.46],
    [7.25, 0.98],
    [7.62, 1.08],
    [7.95, 1.5],
  ],
  high = (r) => {
    let i = 0;
    while (i < slope.length - 2 && r > slope[i + 1][0]) i++;
    const [a, y] = slope[i],
      [b, z] = slope[i + 1];
    return mix(y, z, clamp((r - a) / (b - a)));
  };

function wheel(w, g) {
  const M = w.M.stuff,
    S = w.phone ? 56 : 96,
    L = (p, n = S) => turn(p, n);
  g.add(
    mesh(
      join([
        wood(
          L(
            [
              [9.0, 0],
              [9.32, 0.25],
              [9.36, 0.8],
              [9.2, 1.32],
              [8.85, 1.62],
              [8.45, 1.66],
              [8.12, 1.54],
            ]
              .reverse()
              .map((p) => p)
              .reverse(),
          ),
        ),
        brass(
          L([
            [8.12, 1.54],
            [8.06, 1.58],
            [7.97, 1.52],
            [7.94, 1.36],
          ]),
        ),
        wood(
          L([
            [7.94, 1.36],
            [7.86, 1.18],
            [7.62, 1.05],
            [7.25, 0.98],
            [5.74, 0.46],
          ]),
          '#7a4120',
        ),
        brass(
          L([
            [5.8, 0.44],
            [5.76, 0.5],
            [5.7, 0.46],
            [5.7, 0.2],
          ]),
        ),
        ...Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * TAU + 0.2,
            s = join(
              [0, 1, 2].map((k) => at(new T.CapsuleGeometry(0.075, 0.5, 3, 8), 0, 0, 0, 0, 0, (k * PI) / 3)),
            );
          s.scale(1, 1, 1.4);
          s.rotateX(-PI / 2 + 0.34);
          s.rotateY(-a - PI / 2 + PI);
          return brass(at(s, Math.cos(a) * 6.5, high(6.5) + 0.07, Math.sin(a) * 6.5), '#e3b058', 0.16);
        }),
      ]),
      M,
    ),
  );
  const R = new T.Group();
  g.add(R);
  const strip = L(
      [
        [5.68, 0.455],
        [4.97, 0.4],
      ],
      LETTERS * 4,
    ),
    u = strip.attributes.uv,
    p = strip.attributes.position;
  for (let i = 0; i < u.count; i++) {
    const r = Math.hypot(p.getX(i), p.getZ(i));
    u.setXY(i, 1 - u.getX(i), 1 - (r > 5.3 ? 6 : 122) / 2048);
  }
  as(strip, '#fff', 0.2, PRINT);
  const floor = L(
      [
        [4.97, 0.13],
        [4.03, 0.13],
      ],
      LETTERS * 4,
    ),
    fu = floor.attributes.uv;
  for (let i = 0; i < fu.count; i++) fu.setXY(i, 1 - fu.getX(i), 1 - 4 / 2048);
  as(floor, '#fff', 0.35, PRINT);
  const top = new T.CircleGeometry(1.72, 48);
  top.rotateX(-PI / 2);
  top.translate(0, 1.205, 0);
  cut(top, ...MARKED);
  as(top, '#fff', 0.16, PRINT);
  R.add(
    mesh(
      join([
        strip,
        floor,
        top,
        brass(
          L([
            [4.97, 0.1],
            [4.97, 0.41],
          ]).scale(1, 1, 1),
        ),
        brass(
          L(
            [
              [4.06, 0.6],
              [4.0, 0.6],
              [4.0, 0.1],
            ].reverse(),
          ),
          '#d9a24b',
          0.18,
        ),
        wood(
          L(
            [
              [1.98, 1.14],
              [4.02, 0.58],
            ].reverse(),
          ),
          '#8a4a22',
        ),
        brass(
          L(
            [
              [1.7, 1.2],
              [1.74, 1.28],
              [1.86, 1.3],
              [1.98, 1.22],
              [2.0, 1.1],
            ].reverse(),
          ),
          '#d9a24b',
          0.16,
        ),
        ...Array.from({ length: LETTERS }, (_, i) =>
          brass(at(box(0.98, 0.4, 0.055, 0.02, 1), 4.5, 0.28, 0).rotateY(-(i + 0.5) * FRET), '#d9a24b', 0.2),
        ),
        ...Array.from({ length: 4 }, (_, i) =>
          brass(
            join([
              at(can(0.085, 0.13, 1.5, 10), 2.7, 1.02, 0, 0, 0, PI / 2 + 0.27),
              at(ball(0.2, 14, 10), 3.5, 0.84, 0),
            ]).rotateY((i * PI) / 2 + 0.4),
            '#e3b058',
            0.16,
          ),
        ),
      ]),
      M,
    ),
  );
  return R;
}
// the bomb. It has a real way round the wheel: it leans on the wall while it is fast, and comes down when it is slow
class Ball {
  constructor(w, g, rotor) {
    this.w = w;
    this.rotor = rotor;
    const b = bomb({ fine: w.phone ? 0.6 : 1 }),
      o = (this.o = new T.Group());
    const body = join([
      enamel(b.body, '#141519', 0.2),
      as(b.cap, '#33363d', 0.4),
      as(b.fuse, '#b99a68', 0.8),
      as(b.crack, IVORY, 0.5),
    ]);
    this.body = mesh(body, w.M.stuff);
    this.pearl = mesh(enamel(ball(1, 20, 12), '#fff4bf', 0.13), w.M.stuff);
    this.pearl.visible = false;
    o.add(this.body, this.pearl);
    this.star = mesh(as(b.star, '#ffd9a0', 0.55, GLOW), w.M.stuff, { cast: false });
    o.add(this.star);
    this.end = b.end;
    o.scale.setScalar(BR);
    g.add(o);
    this.a = 1;
    this.r = 7.4;
    this.va = 0;
    this.vr = 0;
    this.y = 0;
    this.vy = 0;
    this.on = false;
    this.pocket = 7;
    this.q = new T.Vector3();
    this.tip = new T.Vector3();
    this.lit = 1;
    this.wait = 0;
    this.t = 0;
    this.tumble = [0, 0, 0];
    this.settle();
  }
  settle() {
    this.on = false;
    this.r = R0;
    this.spin = 0;
    this.y = high(R0);
    this.vy = 0;
    this.pose();
  }
  throw() {
    this.on = true;
    this.va = 5.6 + Math.random() * 1.6;
    this.r = 7.55;
    this.vr = 0;
    this.y = high(7.55);
    this.vy = 0;
    this.t = 0;
    this.w.say?.('');
  }
  hop(v) {
    this.vy = v;
    this.y += 0.01;
    this.w.click?.('fret', v / 6);
  }
  update(dt) {
    const rot = this.rotor.rotation;
    for (let k = 0; k < 4 && this.on; k++) {
      const h = dt / 4;
      this.t += h;
      const s = (high(this.r + 0.05) - high(this.r - 0.05)) / 0.1,
        g = 34,
        y0 = high(this.r),
        air = this.y > y0 + 0.02;
      if (!air) {
        const steep = this.r > 7.62 ? 3.2 : clamp(s, -0.5, 0.6);
        this.vr += (this.r * this.va * this.va * (this.r > 7.3 || this.va < 1.7 ? 1 : 0.16) - g * steep) * h;
        this.va *= Math.exp(-h * (this.r > 7.3 ? 0.3 : 0.5));
        this.vr *= Math.exp(-h * 0.9);
        this.y = y0;
        this.vy = 0;
      } else {
        this.vy -= 46 * h;
        this.y += this.vy * h;
        if (this.y < y0) {
          this.y = y0;
          if (this.vy < -1.6) this.hop(-this.vy * 0.42);
          else this.vy = 0;
        }
      }
      this.a += this.va * h;
      this.r = clamp(this.r + this.vr * h, 4.32, 7.62);
      if (this.r >= 7.62 && this.vr > 0) this.vr = 0;
      if (Math.abs(this.r - 6.5) < 0.34 && this.y < high(6.5) + 0.3) {
        const c = (((this.a - 0.2) / TAU) * 8 + 80) % 1,
          d = (Math.min(c, 1 - c) / 8) * TAU * 6.5;
        if (d < 0.36 && !this.hitAt) {
          this.hitAt = 0.25;
          this.va *= Math.random() < 0.3 ? -0.35 : 0.55;
          this.vr = -1.5 - Math.random() * 2.5;
          this.hop(2.4 + Math.random() * 3);
          this.tumble = [Math.random() * 9, 0, Math.random() * 9];
        }
      }
      this.hitAt = Math.max(0, (this.hitAt || 0) - h);
      if (this.r < 5.0) {
        const low = this.y < 0.56;
        let f = (((this.a + rot.y) / FRET + 1000.5) % 1) - 0.5;
        const rel = this.va + this.w.spinning;
        if (low) {
          this.vr += (R0 - this.r) * 40 * h;
          this.vr *= Math.exp(-h * 8);
          if (Math.abs(f) > 0.16) {
            const out = Math.sign(f);
            if (rel * out > 0) {
              if (Math.abs(rel) > 1.1) {
                this.va = -this.w.spinning - rel * 0.45;
                this.hop(1.6 + Math.abs(rel) * 0.8);
                if (Math.random() < 0.4) this.vr += 1.2;
              } else {
                this.va = -this.w.spinning;
                this.a -= (f - out * 0.15) * FRET;
              }
            }
          }
          this.va = mix(this.va, -this.w.spinning, 1 - Math.exp(-h * 2.6));
          if (Math.abs(this.va + this.w.spinning) < 0.05 && !air && Math.abs(this.r - R0) < 0.06) {
            this.on = false;
            this.spin = (((this.a + rot.y) % TAU) + TAU) % TAU;
            const n = Math.round(this.spin / FRET) % LETTERS;
            this.spin = n * FRET;
            this.landed?.(String.fromCharCode(65 + ((LETTERS - n) % LETTERS)));
          }
        }
      }
    }
    if (!this.on) {
      this.a = this.spin - rot.y;
      this.r = mix(this.r, R0, 0.2);
      this.y = high(R0);
    }
    this.pose(dt);
  }
  pose(dt = 0) {
    const o = this.o,
      x = Math.cos(this.a) * this.r,
      z = Math.sin(this.a) * this.r;
    o.position.set(x, this.y + BR, z);
    const air = this.on && this.y > high(this.r) + 0.05;
    for (let i = 0; i < 3; i++) this.tumble[i] *= Math.exp(-dt * 2.2);
    o.rotation.set(
      this.on ? -Math.sin(this.a) * 0.25 * Math.min(1, this.va / 4) : 0.12,
      -this.a - (this.on ? 0.9 : 0.6) + this.tumble[1],
      this.on ? 0.3 : 0.16,
    );
    if (dt && air) {
      this.roll = (this.roll || 0) + dt * this.tumble[0];
    } else this.roll = (this.roll || 0) * Math.exp(-dt * 9);
    o.rotation.x += this.roll || 0;
    o.updateMatrixWorld(true);
    this.tip.copy(this.end).applyMatrix4(o.matrixWorld);
    this.star.visible = this.lit > 0.01;
    this.star.scale.setScalar(1);
  }
}
/* the machine. Its front leans back so that you can read it from where you sit */
function machine(w, g) {
  const M = w.M.stuff,
    F = new T.Group();
  F.rotation.x = -0.62;
  F.position.set(0, 0.55, 0);
  const W = 3.05,
    s = new T.Shape();
  s.moveTo(-W, -0.2);
  s.lineTo(-W, 3.2);
  s.bezierCurveTo(-W, 4.4, -1.9, 4.75, 0, 4.75);
  s.bezierCurveTo(1.9, 4.75, W, 4.4, W, 3.2);
  s.lineTo(W, -0.2);
  s.closePath();
  const hole = (x0, y0, x1, y1, r) => {
    const p = new T.Path();
    p.moveTo(x0 + r, y0);
    p.lineTo(x1 - r, y0);
    p.quadraticCurveTo(x1, y0, x1, y0 + r);
    p.lineTo(x1, y1 - r);
    p.quadraticCurveTo(x1, y1, x1 - r, y1);
    p.lineTo(x0 + r, y1);
    p.quadraticCurveTo(x0, y1, x0, y1 - r);
    p.lineTo(x0, y0 + r);
    p.quadraticCurveTo(x0, y0, x0 + r, y0);
    return p;
  };
  s.holes.push(hole(-2.5, 1.35, 2.5, 2.55, 0.16));
  const body = new T.ExtrudeGeometry(s, {
    depth: 2.5,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.16,
    bevelSegments: 4,
    curveSegments: 18,
    steps: 1,
  });
  body.translate(0, 0, -2.6);
  enamel(body, ICE, 0.16);
  const frame = (x0, y0, x1, y1, r, t) => {
    const o = new T.Shape(),
      a = hole(x0 - t, y0 - t, x1 + t, y1 + t, r + t);
    o.curves = a.curves;
    o.holes.push(hole(x0, y0, x1, y1, r));
    return new T.ExtrudeGeometry(o, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 2,
      curveSegments: 8,
    });
  };
  const plate = new T.PlaneGeometry(4.6, 0.72);
  cut(plate, ...PLATE);
  as(plate, '#fff', 0.16, PRINT);
  plate.translate(0, 3.42, 0.075);
  const bars = Array.from({ length: REELS - 1 }, (_, i) =>
    brass(at(can(0.035, 0.035, 1.3, 8), -2.5 + (i + 1) * PITCH, 1.95, 0.08), '#e3b058', 0.16),
  );
  const st = [
    body,
    brass(frame(-2.5, 1.35, 2.5, 2.55, 0.16, 0.14), '#d9a24b', 0.18),
    brass(frame(-2.3, 3.06, 2.3, 3.78, 0.06, 0.07), '#d9a24b', 0.18),
    plate,
    ...bars,
    as(at(new T.PlaneGeometry(5.4, 1.6), 0, 1.95, -2.4), '#0b0d12', 0.6),
    brass(at(box(3.4, 0.12, 0.5, 0.04, 1), 0, 0.62, 0.16), '#d9a24b', 0.2),
    as(at(box(2.7, 0.62, 0.3, 0.05, 1), 0, 0.3, -0.02), '#0a0c10', 0.5),
  ];
  for (const [x, y] of [
    [-2.75, 0.1],
    [2.75, 0.1],
    [-2.75, 3.1],
    [2.75, 3.1],
  ])
    st.push(brass(at(ball(0.1, 12, 8), x, y, 0.06, 0, 0, 0, [1, 1, 0.5]), '#e3b058', 0.16));
  F.add(mesh(join(st), M));
  g.add(
    mesh(
      join([
        wood(at(box(7.0, 0.55, 5.6, 0.16, 2), 0, 0.275, -1.7)),
        brass(at(box(7.06, 0.09, 5.66, 0.04, 1), 0, 0.5, -1.7)),
        enamel(at(box(5.9, 2.2, 3.0, 0.3, 2), 0, 1.2, -2.75), ICE),
      ]),
      M,
    ),
  );
  g.add(F);
  const reels = Array.from({ length: REELS }, (_, i) => {
    const c = new T.CylinderGeometry(1, 1, 0.93 * PITCH, 48, 1, true);
    c.rotateZ(PI / 2);
    const u = c.attributes.uv;
    for (let k = 0; k < u.count; k++) {
      const a = u.getX(k),
        b = u.getY(k);
      u.setXY(k, (i * 128 + 4 + (1 - b) * 120) / 2048, 1 - (1024 + (1 - a) * 1023) / 2048);
    }
    as(c, '#fff', 0.42, !LATE.includes(i) ? PRINT : i === LATE[0] ? REEL : REEL2);
    const o = mesh(c, M, { cast: false });
    o.position.set(-2.5 + (i + 0.5) * PITCH, 1.95, -0.98);
    F.add(o);
    return o;
  });
  const lever = new T.Group();
  lever.position.set(3.35, 1.5, -1.0);
  lever.add(
    mesh(
      join([
        brass(at(can(0.13, 0.16, 2.5, 12), 0, 1.25, 0), '#d9a24b', 0.16),
        enamel(at(ball(0.36, 20, 14), 0, 2.7, 0), '#8e1b1e', 0.1),
        brass(at(can(0.34, 0.34, 0.5, 20), 0, 0, 0, 0, 0, PI / 2), '#d9a24b', 0.18),
      ]),
      M,
    ),
  );
  g.add(lever);
  return { F, reels, lever };
}
// Botch and Fetch in enamel, on top of the machine
function crew(w) {
  const dress = (g, name, role) => {
    const M = g.attributes.aM;
    for (let i = 0; i < M.count; i++)
      M.setXYZ(i, Math.min(0.2, M.getX(i)), 0, role === 'glow' ? GLOW : PLAIN); // roughness, metal, kind: see stuff.js
    return mesh(g, w.M.stuff);
  };
  const bot = robot({ dress, mug: false }).pose('wave'),
    dog = fetch({ dress }).pose('sit'),
    F = new T.Group();
  dog.group.position.set(1.5, 0, 0.1);
  dog.group.rotation.y = -0.35;
  F.add(bot.group, dog.group);
  return { F, bot, dog };
}
export class Studio {
  constructor(w, group, X, P, bodies, say) {
    // P: where things stand, for this shape of window
    this.w = w;
    this.g = group;
    this.X = X;
    this.B = bodies;
    this.say = say;
    const A = (this.wheelAt = new T.Group());
    A.position.set(X + P.wheel[0], 0, P.wheel[1]);
    A.scale.setScalar(P.wheel[2]);
    group.add(A);
    w.spinning = 0.42;
    this.rotor = wheel(w, A);
    this.ball = new Ball(w, A, this.rotor);
    this.ball.landed = (c) => {
      this.t0 = 0;
      w.click?.('drop');
    };
    const m = (this.mach = new T.Group());
    m.position.set(X + P.mach[0], 0, P.mach[1]);
    m.scale.setScalar(P.mach[2]);
    m.rotation.y = P.mach[3] || 0;
    group.add(m);
    Object.assign(this, machine(w, m));
    const f = (this.crew = crew(w));
    f.F.position.set(-1.35, 3.42, -3.45);
    f.F.scale.setScalar(0.98);
    f.F.rotation.y = 0.1;
    m.add(f.F);
    this.jump = 0;
    this.sparks = new Sparks(w, 500, { gravity: -14, drag: 1.2, soft: 0.8 });
    group.add(this.sparks.mesh);
    this.smoke = new Sparks(w, 120, { glow: false, gravity: 3, drag: 2.4, soft: 0.95 });
    group.add(this.smoke.mesh);
    this.tiles = tiles.map(({ letter: c, i }) => {
      const b = box(0.86, 0.24, 0.86, 0.07, 2);
      as(b, i % 3 === 2 ? '#e2ad3a' : '#f4eedc', 0.22);
      const t = new T.PlaneGeometry(0.72, 0.72);
      t.rotateX(-PI / 2);
      t.translate(0, 0.1215, 0);
      cut(t, ...cell(c));
      const u = t.attributes.uv;
      for (let k = 0; k < u.count; k++)
        u.setXY(k, u.getX(k), 1 - (128 + 8 + (1 - (k < 2 ? 1 : 0)) * 112) / 2048);
      as(t, '#fff', 0.22, PRINT);
      const o = mesh(join([b, t]), w.M.stuff);
      o.visible = false;
      group.add(o);
      const id = bodies.add(BOX, [0.43, 0.12, 0.43], X, -5, 0, { state: REST, bounce: 0.25, grip: 0.45 });
      return { o, id, on: false };
    });
    // one of each for every reel: whether it stands still, how far round it is, how fast it turns, and when it stops
    this.stop = this.reels.map((_, i) => !LATE.includes(i));
    this.ang = this.stop.map((on, i) => (on ? 0 : i * 1.7));
    this.vel = this.stop.map((on, i) => (on ? 0 : SPEED(i)));
    this.due = this.stop.map(() => 0);
    this.fuse = -1;
    this.dark = 0;
    this.boom = 0;
    this.queue = [];
    this.next = 1.5;
    this.pull = 0;
    this.aimReels();
    {
      const t = write([words.studio?.line?.[1]?.replace(/[^A-Za-z .]/g, '') || words.name], { gap: 0.3 }),
        k = Math.min(1.7, 20 / t.box.w),
        sc = (x, z, s, a) => {
          const c = Math.cos(a),
            n = Math.sin(a);
          return (q) => [X + x + (q[0] * c - q[1] * n) * s, z - (q[0] * n + q[1] * c) * s * 1.35];
        },
        big = sc(P.scrawl[0], P.scrawl[1], k * P.scrawl[2], 0.06),
        list = t.strokes.map((s) => ({ pts: s.map(big), w: 0.17 }));
      const rays = [];
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 3; j++) {
          const a = (j * PI) / 3 + 0.2,
            x = X + P.cron[0] + i * 1.7 * P.cron[2],
            z = P.cron[1],
            r = 0.55 * P.cron[2];
          rays.push({
            pts: [
              [x - Math.cos(a) * r, z - Math.sin(a) * r],
              [x, z],
              [x + Math.cos(a) * r, z + Math.sin(a) * r],
            ],
            w: 0.2,
          });
        }
      const foot = [];
      for (let i = 0; i < 9; i++) {
        const x = X + mix(P.foot[0], P.foot[2], i / 8),
          z = mix(P.foot[1], P.foot[3], i / 8) + (i % 2 ? 0.35 : -0.35);
        for (const a of [-0.5, 0, 0.5])
          foot.push({
            pts: [
              [x, z],
              [x - Math.cos(a) * 0.55, z + Math.sin(a) * 0.5],
            ],
            w: 0.15,
          });
      }
      group.add(
        mesh(strips(list, [1, 0.42, 0.1], -1), w.M.felt, { cast: false }),
        mesh(strips(rays, [0.45, 1, 0.35], -1), w.M.felt, { cast: false }),
        mesh(strips(foot, [0.25, 0.7, 1], -1), w.M.felt, { cast: false }),
      );
    }
    this.dial = mesh(
      join([
        brass(at(can(3.23, 3.17, 0.24, 64), 0, 1.55, 0), '#dcad51', 0.16),
        as(cut(at(new T.CircleGeometry(3.02, 64), 0, 1.68, 0, -PI / 2), ...MARKED), '#fff', 0.17, PRINT),
      ]),
      w.M.stuff,
    );
    this.dial.visible = false;
    A.add(this.dial);
    if (apps.app !== game) this.change({ app: apps.app, d: 1 });
    apps.onFrame((selection) => {
      this.change(selection);
      if (w.still) w.run?.(1);
    });
  }
  change({ app, d }) {
    this.other = app !== game ? app : null;
    this.direction = d;
    ticket(this.other);
    this.boom = this.dark = 0;
    this.fuse = -1;
    U.uDim.value = 1;
    U.uUV.value = 0;
    this.queue.length = 0;
    this.busy = false;
    this.reset();
    this.ball.settle();
    this.ball.lit = +!this.other;
    this.ball.body.visible = !this.other;
    this.ball.pearl.visible = this.dial.visible = !!this.other;
    this.dial.rotation.y = 0;
    this.kickback = 0;
    this.next = 2.5;
    for (let i = 0; i < this.ang.length; i++) this.ang[i] = i * 1.4 * +LATE.includes(i);
    document.querySelector('[data-fuse]').textContent = this.other ? 'Spin the wheel' : 'Light the fuse';
    if (this.other) this.spin(false);
    else this.aimReels();
  }
  spin(manual = true) {
    this.elapsed = this.w.still ? 2 : 0;
    this.pull = 1;
    this.jump = this.w.still ? 0 : 1;
    if (manual) this.w.click?.('lever');
    if (!this.w.still) this.ball.throw();
    else if (manual) {
      this.ball.spin = (this.ball.spin + FRET * 7) % TAU;
      this.dial.rotation.y = this.dial.rotation.y ? 0 : 0.23;
    }
  }
  spinReels(dt) {
    const t = (this.elapsed += dt);
    const role = this.other.motion;
    if (!this.w.still) {
      const k = 1 - clamp(t / 0.84);
      this.dial.rotation.y = this.direction * k ** 3 * TAU + 0.095 * Math.sin(t * 2.3);
      this.dial.position.y = 0.13 * Math.sin((1 - k) * PI);
    }
    this.reels.forEach((o, i) => {
      const dist = Math.abs((this.reels.length - 1) * 0.5 - i);
      const wave = role === 'attract' ? dist : role === 'pour' ? 2 - dist : i;
      const k = 1 - clamp((t - wave * 0.045) / 0.66);
      o.rotation.x =
        this.zero + this.direction * TAU * k * k * (role === 'attract' && i < this.reels.length / 2 ? -1 : 1);
    });
  }
  aimReels() {
    this.reels.forEach((o, i) => {
      o.rotation.x = this.ang[i] + this.zero;
    });
    const [a, b = a] = LATE;
    U.uSpin.value.set(Math.abs(this.vel[a] ?? 0) * 0.0052, Math.abs(this.vel[b] ?? 0) * 0.0052);
  }
  zero = -PI / 8;
  get done() {
    return this.stop.every(Boolean);
  }
  // every reel that still turns stops, one after the other. At rest they stop at once
  halts(first, each) {
    LATE.forEach((i, k) => (this.w.still ? this.halt(i) : (this.due[i] = first + k * each)));
  }
  wait() {
    if (this.other) return this.spin();
    if (!LATE.length || this.due.some(Boolean)) return;
    if (this.done) {
      this.reset();
      return;
    }
    this.pull = 1;
    this.w.click?.('lever');
    this.say('The last reels are still turning.');
    this.halts(1.1, 1.2);
  }
  halt(i) {
    this.stop[i] = true;
    this.vel[i] = 0;
    this.ang[i] = 0;
    this.w.click?.('stop');
    this.kickback = 0.12;
    if (this.done) this.pay(after);
  }
  take() {
    if (this.busy || !after) return;
    if (this.done) return this.pay(after);
    this.pull = 1;
    this.pay(before);
  }
  reset() {
    for (const i of LATE) {
      this.stop[i] = false;
      this.vel[i] = SPEED(i);
      this.due[i] = 0;
    }
    this.clear();
    this.say('');
  }
  clear() {
    for (const t of this.tiles) {
      t.on = false;
      t.o.visible = false;
      this.B.set(t.id, REST);
      this.B.put(t.id, this.X, -5, 0);
    }
  }
  pay(s) {
    this.clear();
    this.busy = true;
    this.jump = 1;
    [...s].forEach((c, i) => this.queue.push([0.25 + i * 0.22, i, s.length]));
    this.say(s === before ? `You took ${s}.` : `You waited. ${s}.`);
    if (this.w.still) for (const q of this.queue) q[0] = 0;
  }
  drop(i, n) {
    const t = this.tiles[i],
      m = this.mach,
      k = m.scale.x * Math.min(1, 5 / n),
      p = V(-1.3 + (i * 2.6) / Math.max(1, n - 1), 1.05, 1.0).applyMatrix4(m.matrixWorld),
      B = this.B;
    t.on = t.o.visible = true;
    B.put(t.id, p.x, p.y, p.z, [0, Math.sin(0.1), 0, Math.cos(0.1)]);
    B.half.set([0.43 * k, 0.12 * k, 0.43 * k], t.id * 3);
    t.o.scale.setScalar(k);
    const x = this.X + this.P0[0] + (i - (n - 1) / 2) * 1.12 * k,
      z = this.P0[1];
    if (this.w.still) B.put(t.id, x, 0.12 * k, z, [0, 0, 0, 1]);
    else B.toss(t.id, x, 0.13 * k, z, 0.5, { yaw: (Math.random() - 0.5) * 0.16, flips: 0 });
    this.w.click?.('tile');
  }
  light() {
    if (this.other) return this.spin();
    if (this.w.still && this.dark > 0) {
      this.dark = 0;
      this.ball.lit = 1;
      this.say('The lamp is back on.');
      return;
    }
    if (this.fuse >= 0 || this.dark > 0) return;
    this.fuse = 1.5;
    this.say('It’s lit.');
    if (this.w.still) {
      this.fuse = -1;
      this.bang();
    }
  }
  bang() {
    const w = this.w,
      b = this.ball,
      p = b.o.getWorldPosition(V());
    this.fuse = -1;
    this.boom = 1;
    this.dark = w.still ? 1e9 : 8.5;
    w.click?.('boom');
    this.B.blast(p.x, 0, p.z, 30, 46);
    w.swing?.(2.4);
    for (let i = 0; i < 160; i++) {
      const a = Math.random() * TAU,
        e = Math.random() * 1.4,
        s = 5 + Math.random() * 22;
      this.sparks.add(
        p.x,
        p.y,
        p.z,
        Math.cos(a) * Math.cos(e) * s,
        Math.sin(e) * s,
        Math.sin(a) * Math.cos(e) * s,
        0.5 + Math.random() * 0.9,
        0.05 + Math.random() * 0.1,
        5,
        2.2,
        0.6,
      );
    }
    for (let i = 0; i < 46; i++) {
      const a = Math.random() * TAU,
        s = 1 + Math.random() * 6;
      const q = 0.03 + Math.random() * 0.05;
      this.smoke.add(
        p.x,
        p.y,
        p.z,
        Math.cos(a) * s,
        1 + Math.random() * 4,
        Math.sin(a) * s,
        1.6 + Math.random() * 2,
        0.7 + Math.random() * 1.2,
        q * 1.3,
        q,
        q,
      );
    }
    if (!this.done) this.halts(0.7, 0.6);
    this.say('The lamp is out. Look what was on the table all along.');
    b.lit = 0;
    if (!w.still) {
      b.on = true;
      b.va = 7;
      b.vr = 1;
      b.r = Math.max(b.r, 5.2);
      b.hop(9);
      b.tumble = [14, 0, 9];
    }
    this.after?.();
  }
  /* runs at every stop, so the lamp comes back on even if you've scrolled away in the dark */
  lamp(dt) {
    const still = this.w.still,
      b = this.ball;
    if (this.fuse >= 0) {
      this.fuse -= dt;
      if (this.fuse < 0) this.bang();
    }
    if (this.dark > 0 && !still) {
      this.dark -= dt;
      if (this.dark <= 0) {
        b.lit = 1;
        this.next = 2;
      }
    }
    const out = this.dark > 0 ? 1 : 0,
      k = still ? 1 : Math.min(1, dt * (out ? 7 : 1.1));
    U.uDim.value += ((out ? 0.012 : 1) - U.uDim.value) * k;
    U.uUV.value += ((out ? 1 : 0) - U.uUV.value) * (still ? 1 : Math.min(1, dt * (out ? 1.6 : 1.6)));
    if (U.uUV.value < 0.002) U.uUV.value = 0;
  }
  update(dt, u) {
    const w = this.w,
      b = this.ball,
      still = w.still;
    this.rotor.rotation.y += still ? 0 : dt * w.spinning;
    if (!still) {
      b.update(dt);
      if (!b.on && this.fuse < 0 && this.dark <= 0 && (this.next -= dt) < 0) {
        this.next = 11;
        b.throw();
      }
    } else b.update(0);
    this.boom = Math.max(0, this.boom - dt * 2.5);
    this.kickback = Math.max(0, (this.kickback || 0) - dt);
    if (b.lit > 0 && !still) {
      const n = this.fuse >= 0 ? 5 : 1;
      for (let i = 0; i < n; i++)
        if (Math.random() < dt * 60) {
          const a = Math.random() * TAU,
            s = 1.2 + Math.random() * (this.fuse >= 0 ? 7 : 3);
          this.sparks.add(
            b.tip.x,
            b.tip.y,
            b.tip.z,
            Math.cos(a) * s,
            1 + Math.random() * s,
            Math.sin(a) * s,
            0.2 + Math.random() * 0.35,
            0.018 + Math.random() * 0.03,
            5,
            2.4,
            0.7,
          );
        }
    }
    if (this.other) this.spinReels(dt);
    else
      for (const i of LATE) {
        if (this.stop[i]) {
          this.ang[i] = this.kickback * Math.sin(this.kickback * 90) * 0.5;
        } else {
          this.ang[i] += still ? 0 : dt * this.vel[i];
          const d = this.due[i];
          if (d > 0) {
            this.due[i] = d - dt;
            if (d < 0.5) this.vel[i] = mix(this.vel[i], 4, Math.min(1, dt * 5));
            if (d - dt <= 0) {
              this.due[i] = 0;
              this.halt(i);
            }
          }
        }
      }
    if (!this.other) this.aimReels();
    if (this.queue.length)
      this.queue = this.queue.filter((q) => {
        q[0] -= dt;
        if (q[0] > 0) return true;
        this.drop(q[1], q[2]);
        return false;
      });
    if (!this.queue.length) this.busy = false;
    for (const o of this.tiles)
      if (o.on) {
        const i = o.id,
          B = this.B;
        o.o.position.set(B.p[i * 3], B.p[i * 3 + 1], B.p[i * 3 + 2]);
        o.o.quaternion.set(B.q[i * 4], B.q[i * 4 + 1], B.q[i * 4 + 2], B.q[i * 4 + 3]);
      }
    this.pull = Math.max(0, this.pull - dt * 1.4);
    this.lever.rotation.x = Math.sin(Math.min(1, this.pull) * PI) * 1.1;
    const f = this.crew;
    this.jump = Math.max(0, this.jump - dt * 1.1);
    const j = Math.abs(Math.sin(this.jump * PI * 2)) * Math.min(1, this.jump * 2);
    f.F.position.y = 3.42 + (still ? 0 : j * 0.9);
    const glad = this.fuse >= 0 || this.jump > 0;
    f.bot.pose(glad ? 'cheer' : 'wave');
    f.dog.pose(glad ? 'bow' : 'sit');
    if (w.pointing()) f.bot.look(clamp(w.mouse.px, -1, 1) * 0.5, 0);
    if (!still) for (const c of [f.bot, f.dog]) c.tick(dt);
  }
}
