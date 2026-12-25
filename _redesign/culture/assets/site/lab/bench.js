// Everything on the light box that isn't alive: dishes and their lids, tubes, a wire loop, the studio's bomb, and Fizz.
import * as T from '../kit/three.min.js';
import { V, paint, at, ball, box, can, join, turn, pipe, painted, ring, sheet, Many } from '../kit/geo.js';
import { bomb } from '../kit/studio.js';
import { rng } from '../kit/shape.js';
import { clear, broth, jelly, bench, pad, frame, LAMP, PAD } from './skin.js';
import { SIDE } from './grow.js';
export const TOP = 0.42,
  NEXT = 24,
  FLOOR = -0.44;
// a pressed dish: a wall, a floor and a small foot, r at the wall's middle
const pressed = (r, h, t = 0.07) =>
  turn(
    [
      [0, 0.03],
      [r * 0.98, 0.03],
      [r + t * 0.4, 0.1],
      [r + t, h - 0.03],
      [r + t * 0.7, h],
      [r + t * 0.1, h - 0.03],
      [r - t * 0.4, 0.12],
      [r * 0.96, 0.09],
      [0, 0.09],
    ],
    160,
  );
const lid = (r) =>
  turn(
    [
      [0, 0.1],
      [r * 0.9, 0.1],
      [r * 0.97, 0.1],
      [r + 0.02, 0.13],
      [r + 0.06, 0.2],
      [r + 0.07, 0.78],
      [r + 0.12, 0.8],
      [r + 0.12, 0.84],
      [r + 0.02, 0.84],
      [r - 0.01, 0.22],
      [r * 0.96, 0.17],
      [0, 0.17],
    ],
    160,
  );
export class Bench {
  constructor(w) {
    this.w = w;
    const g = (this.g = new T.Group());
    w.scene.add(g);
    const b = new T.Mesh(new T.PlaneGeometry(600, 260), bench());
    b.rotation.x = -Math.PI / 2;
    b.position.set(NEXT * 1.5, FLOOR, 0);
    g.add(b);
    const P = pad(),
      F = frame(),
      w2 = 0.22;
    for (let i = 0; i < 4; i++) {
      const p = new T.Mesh(new T.PlaneGeometry(PAD * 2, PAD * 2), P);
      p.rotation.x = -Math.PI / 2;
      p.position.set(NEXT * i, 0, 0);
      g.add(p);
      const h = 0.47,
        L = PAD * 2 + w2 * 2,
        f = new T.Mesh(
          join(
            [box(L, h, w2, 0.05), box(L, h, w2, 0.05), box(w2, h, L, 0.05), box(w2, h, L, 0.05)].map((q, j) =>
              at(
                q,
                j < 2 ? 0 : (j === 2 ? -1 : 1) * (PAD + w2 / 2),
                FLOOR + h / 2,
                j < 2 ? (j ? 1 : -1) * (PAD + w2 / 2) : 0,
              ),
            ),
          ),
          F,
        );
      f.position.x = NEXT * i;
      g.add(f);
    }
    this.glass = clear();
    this.wet = clear({ wet: 1 });
    this.spots = 0;
  }
  spot(x, z, r, k) {
    const i = this.spots++;
    LAMP.uSpot.value[i].set(x, z, r, k);
    return i;
  }
  // one sheet of jelly, in one dish or several
  dish(culture, x, z = 0, { lift = null, fine = this.w.weak ? 110 : this.w.phone ? 240 : 360 } = {}) {
    const m = new T.Mesh(
      sheet(fine, fine, (a, b) => [(a - 0.5) * SIDE, 0, (0.5 - b) * SIDE]),
      jelly(culture, { lift }),
    );
    m.position.set(x, TOP, z);
    m.geometry.computeBoundingSphere();
    m.geometry.boundingSphere.radius += 1;
    this.g.add(m);
    const walls = culture.walls.map(([a, b, r]) => {
      const o = new T.Mesh(pressed(r + 0.05, r > 3 ? 1.02 : 0.78), this.glass);
      o.position.set(x + a, 0, z - b);
      o.renderOrder = 3;
      this.g.add(o);
      return o;
    });
    return { m, walls, x, z };
  }
  lid(x, y, z, r, rx = 0, rz = 0, wet = true) {
    const o = new T.Mesh(lid(r), wet ? this.wet : this.glass);
    o.position.set(x, y, z);
    o.rotation.set(rx, 0, rz);
    o.renderOrder = 4;
    this.g.add(o);
    return o;
  }
  // culture tubes, lying in a row
  tubes(x, z, inks, { len = 5.2, gap = 1.02, turn: a = 0 } = {}) {
    const r = rng(11),
      body = [],
      dye = [],
      g = new T.Group(),
      shell = new Many(
        join([
          at(can(0.4, 0.4, len, 28, true), 0, 0, 0, 0, 0, Math.PI / 2),
          at(
            new T.SphereGeometry(0.4, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2),
            len / 2,
            0,
            0,
            0,
            0,
            -Math.PI / 2,
          ),
        ]),
        this.glass,
        inks.length,
        { shadow: false },
      ),
      caps = [];
    inks.forEach((c, i) => {
      const y = 0.4,
        zz = i * gap,
        sx = (r() - 0.5) * 0.5,
        f = 0.62 + r() * 0.22,
        b = join([
          at(can(0.34, 0.34, len * f, 26), len / 2 - (len * f) / 2, 0, 0, 0, 0, Math.PI / 2),
          at(ball(0.34, 26, 14), len / 2, 0, 0),
        ]),
        n = b.attributes.position.count,
        k = new Float32Array(n * 3);
      for (let j = 0; j < n; j++)
        k.set(
          c.map((v) => Math.log(v)),
          j * 3,
        );
      b.translate(sx, y, zz);
      body.push(b);
      dye.push(...k);
      shell.put(sx, y, zz);
      caps.push(
        paint(
          at(can(0.47, 0.45, 1.15, 26), -len / 2 - 0.25 + sx, y, zz, 0, 0, Math.PI / 2),
          ['#e8452c', '#2d6fd2', '#f0a81c', '#1d9a77', '#7b3fb8', '#e8e6df'][i % 6],
          0.42,
        ),
      );
    });
    const wetG = join(body);
    wetG.setAttribute('aInk', new T.BufferAttribute(new Float32Array(dye), 3));
    const liquid = new T.Mesh(wetG, broth());
    g.add(liquid);
    shell.done();
    shell.mesh.renderOrder = 3;
    g.add(shell.mesh);
    g.add(new T.Mesh(join(caps), (this.solid ||= painted())));
    g.position.set(x, FLOOR, z);
    g.rotation.y = a;
    this.g.add(g);
    return g;
  }
  // the wire you spread them with
  loop() {
    const g = new T.Group(),
      wire = join([
        at(ring(0.13, 0.016, 28, 8), 0, 0.02, 0, Math.PI / 2),
        pipe([V(0.13, 0.02, 0), V(0.5, 0.22, 0), V(1.7, 0.95, 0)], 0.017, 8, 14),
      ]);
    g.add(new T.Mesh(paint(wire, '#d9dadd', 0.22, 1), (this.solid ||= painted())));
    g.add(
      new T.Mesh(
        join([
          paint(
            pipe(
              [V(1.55, 0.86, 0), V(2.2, 1.26, 0), V(5.6, 3.36, 0)],
              (t) => (t < 0.06 ? 0.05 : 0.085),
              14,
              12,
            ),
            '#d8432a',
            0.35,
          ),
          paint(pipe([V(1.62, 0.9, 0), V(1.9, 1.075, 0)], 0.1, 14, 4), '#c9ccd1', 0.25, 1),
        ]),
        this.solid,
      ),
    );
    g.visible = false;
    this.g.add(g);
    return g;
  }
  bomb(x, y, z, r) {
    const q = bomb(),
      g = new T.Group(),
      m = (this.solid ||= painted()),
      s = q.star.clone();
    g.add(
      new T.Mesh(
        join([
          paint(q.body, '#14151a', 0.16),
          paint(q.cap, '#2a2c33', 0.35),
          paint(q.fuse, '#c9b48a', 0.85),
          paint(q.crack, '#f4f0e6', 0.5),
        ]),
        m,
      ),
    );
    s.translate(-q.end.x, -q.end.y, 0);
    const star = new T.Mesh(s, new T.MeshBasicMaterial({ color: new T.Color(3.2, 2.2, 0.7) }));
    star.position.copy(q.end);
    g.add(star);
    g.scale.setScalar(r);
    g.position.set(x, y + r, z);
    g.rotation.y = -0.35;
    this.g.add(g);
    return { g, star, end: q.end, r };
  }
  fizz(x, z, s) {
    const B = '#2f7fdc',
      D = '#1d58ab',
      I = '#fdf8ee',
      O = '#ff8a1f',
      p = (g, c, r = 0.34) => paint(g, c, r),
      o = new T.Mesh(
        join([
          p(at(ball(0.36, 40, 28), 0, 0.38, 0, 0, 0, 0, [1, 1.08, 0.94]), B),
          p(at(ball(0.27, 36, 24), 0, 0.72, 0), B),
          p(at(ball(0.3, 36, 24), 0, 0.34, 0.1, 0, 0, 0, [0.92, 1.05, 0.9]), I),
          p(at(ball(0.105, 20, 14), -0.095, 0.76, 0.2, 0, 0, 0, [1, 1.15, 0.7]), I),
          p(at(ball(0.105, 20, 14), 0.095, 0.76, 0.2, 0, 0, 0, [1, 1.15, 0.7]), I),
          p(at(ball(0.045, 16, 10), -0.075, 0.77, 0.275), '#101114', 0.1),
          p(at(ball(0.045, 16, 10), 0.075, 0.77, 0.275), '#101114', 0.1),
          p(at(new T.ConeGeometry(0.07, 0.16, 20), 0, 0.675, 0.31, Math.PI / 2), O),
          ...[-1, 1].flatMap((q) => [
            p(at(ball(0.12, 18, 14), q * 0.37, 0.42, 0.02, 0, 0, q * 0.35, [0.42, 1.9, 0.9]), D),
            p(at(ball(0.11, 18, 12), q * 0.15, 0.03, 0.12, 0, 0, 0, [1, 0.35, 1.4]), O),
          ]),
        ]),
        (this.solid ||= painted()),
      );
    o.position.set(x, 0, z);
    o.scale.setScalar(s);
    this.g.add(o);
    return o;
  }
}
