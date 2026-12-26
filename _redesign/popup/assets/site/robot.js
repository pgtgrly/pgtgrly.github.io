/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's robot, as a pop-up: a folded box for a head and one for a body, card straps for arms, and behind the window in
// his face a disc with three pairs of eyes on it. Turn the disc and he looks different.
import * as T from './kit/three.min.js';
import { V, join } from './kit/geo.js';
import { TAU, clamp, mix } from './kit/shape.js';
import { N4, PI, put, smoothTop, sp, spring } from './pop.js';
import { arc, card, circle, move, rect, round, star, strip } from './paper.js';
import { Concertina, carton, disc, elbow, lay, pin, strap } from './carton.js';

const ORANGE = '#f2672a',
  DEEP = '#c9471a',
  CREAM = '#fbf1dc',
  DARK = '#1b1c21',
  GOLD = '#ffcb3d';
const HEAD = { w: 2.7, h: 2.3, d: 1.7 },
  EYES = 1.6, // how high the window sits in his head
  WHEEL = 0.98, // and the middle of the disc behind it
  ARM = [1.75, 1.75];
export const FACE = { calm: 0, glad: 1, ouch: 2 };

function pieces() {
  const { w, h, d } = HEAD,
    face = round(-0.95, EYES - 0.36, 1.9, 0.72, 0.2),
    petal = (i) =>
      card(move(round(-0.1, 0.05, 0.2, 0.4, 0.1), 0, 0, (i * TAU) / 6), DARK, { z: 0.09, t: 0.03 });
  const eyes = [0, 1, 2].map((k) =>
    [-1, 1].flatMap((s) => {
      const mark =
        k === FACE.calm
          ? [round(-0.12, -0.23, 0.24, 0.46, 0.1)]
          : k === FACE.glad
            ? [strip(arc(0, -0.16, 0.24, 180, 0, 14), 0.13)]
            : [
                strip(
                  [
                    [s * 0.2, 0.2],
                    [-s * 0.16, 0],
                    [s * 0.2, -0.2],
                  ],
                  0.13,
                ),
              ];
      return mark.map((q) =>
        card(move(move(q, s * 0.42, 0.62), 0, 0, (-k * TAU) / 3), '#fff6e2', { z: 0.05, t: 0.03 }),
      );
    }),
  );
  return {
    head: join([
      carton(w, h, d, ORANGE, { side: '#dd5721', top: '#ff8142', holes: [face] }),
      card(round(-1.12, EYES - 0.53, 2.24, 1.06, 0.3), CREAM, { z: d / 2, t: 0.05, holes: [face] }),
      card(rect(-1.25, 0.1, 2.5, 2.1), '#0e0f13', { z: d / 2 - 0.4, t: 0.03, edge: '#0e0f13' }),
      [0.22, 0.38, 0.54].map((y) =>
        card(round(-0.42, y, 0.84, 0.07, 0.035), DEEP, { z: d / 2, t: 0.03, edge: DEEP }),
      ),
      [-1, 1].flatMap((s) =>
        [0.46, 0.3].map((r, i) => {
          const g = disc(0, 0, r, i ? GOLD : CREAM, { t: 0.14 });
          g.rotateY((s * PI) / 2);
          return g.translate(s * (w / 2 + i * 0.12), 1.2, 0);
        }),
      ),
    ]),
    wheel: join([card(circle(0, 0, 0.95, 40), DARK, { t: 0.05, edge: '#33353e' })]),
    eyes: join(eyes.flat()),
    lid: card(round(-1.05, -0.42, 2.1, 0.84, 0.1), DEEP, { t: 0.03 }),
    body: join([
      carton(1.95, 1.7, 1.25, ORANGE, { side: '#dd5721', top: '#ff8142' }),
      disc(0, 0.86, 0.66, DEEP, { z: 0.63, t: 0.03 }).translate(0, 0, 0),
      disc(0, 0.86, 0.56, CREAM, { z: 0.66, t: 0.04 }),
      join([[0, 1, 2, 3, 4, 5].map(petal), disc(0, 0, 0.12, ORANGE, { z: 0.12, t: 0.03 })]).translate(
        0,
        0.86,
        0.61,
      ),
      [-1, 1].flatMap((x) => [0.2, 1.5].map((y) => pin(x * 0.8, y, 0.64, 0.07))),
    ]),
    foot: join([
      carton(0.78, 0.34, 1.05, DEEP, { top: ORANGE }),
      card(rect(-0.39, 0.1, 0.78, 0.1), CREAM, { z: 0.525, t: 0.02 }),
    ]),
    upper: join([strap(ARM[0], 0.34, ORANGE), pin(0, 0, 0.1), pin(0, ARM[0], 0.1)]),
    lower: strap(ARM[1], 0.3, '#ff8142', { z: 0.08 }),
    hand: join([
      disc(0, 0, 0.3, CREAM, { z: 0.14, t: 0.08 }),
      card(move(round(-0.1, 0, 0.2, 0.42, 0.1), 0.18, 0.1, -0.7), CREAM, { z: 0.16, t: 0.08 }),
    ]),
    stalk: join([
      strap(0.85, 0.13, DEEP),
      [0, 1, 2].map((i) => {
        const g = card(star(0, 0, 0.3, 0.2, 8), GOLD, { z: -0.03, t: 0.06 });
        g.rotateY((i * PI) / 3);
        return g.translate(0, 1.02, 0.03);
      }),
    ]),
    // a paper cup, eight folds round, with the label of the tea bag over its edge
    cup: join([
      Array.from({ length: 8 }, (_, i) => {
        const g = card(
          [
            [-0.13, 0],
            [0.13, 0],
            [0.19, 0.72],
            [-0.19, 0.72],
          ],
          i % 2 ? CREAM : '#e8dcc0',
          { t: 0.03 },
        );
        g.rotateX(0.2);
        g.translate(0, 0, 0.31);
        return g.rotateY((i * TAU) / 8);
      }),
      (() => {
        const g = card(circle(0, 0, 0.4, 16), '#7a3b16', { t: 0.02, edge: '#7a3b16' });
        g.rotateX(-PI / 2);
        return g.translate(0, 0.58, 0);
      })(),
      card(rect(-0.09, 0.2, 0.2, 0.26), GOLD, { z: 0.52, t: 0.03 }),
      card(rect(-0.01, 0.4, 0.025, 0.36), '#fff', { z: 0.5, t: 0.02 }),
    ]),
    steam: card(
      strip(
        smoothTop([
          [0, 0],
          [0.13, 0.25],
          [-0.08, 0.5],
          [0.1, 0.8],
          [0, 1.05],
        ]),
        (k) => 0.12 * Math.sin(Math.PI * clamp(k * 0.9 + 0.08)),
      ),
      '#ffffff',
      { t: 0.03 },
    ),
  };
}

// p: the spread. at: { x, z, s: how large, lean }. star(): where the fuse ends, or null while there is none
export function robot(p, { x, z, s, lean, star: fuse }) {
  const g = pieces(),
    m = Object.fromEntries(
      Object.entries(g).map(([k, q]) => [k, p.mesh(q, k === 'eyes' ? p.w.glowMoon : p.w.paper)]),
    ),
    foot2 = p.mesh(g.foot),
    arm = [m.upper, p.mesh(g.upper)],
    fore = [m.lower, p.mesh(g.lower)],
    hand = [m.hand, p.mesh(g.hand)],
    legs = [0, 1].map(
      () => new Concertina({ folds: 4, leaf: 0.15, wide: 0.5, high: 0.5, a: CREAM, b: '#e2d3b2' }),
    ),
    leg = legs.map((c) => p.mesh(c.g)),
    neck = new Concertina({ folds: 3, leaf: 0.12, wide: 0.7, high: 0.7, a: CREAM, b: '#e2d3b2' }),
    throat = p.mesh(neck.g);
  const root = new T.Matrix4(),
    head = new T.Matrix4(),
    trunk = new T.Matrix4(),
    front = V(),
    S = V(),
    H = V(),
    B = V(),
    J = V(),
    UP = V(0, 1, 0),
    Zed = V(0, 0, 1);
  const o = {
    up: sp(1),
    bob: sp(),
    turn: sp(),
    sway: sp(),
    face: FACE.calm,
    faceAngle: sp(),
    sip: 0,
    look: [0, 0],
    blink: 0,
    down: false,
    t: 0,
  };
  // the fuse in his left hand if there is one, tea in the other
  const reach = (side, dt) => {
    const holds = side < 0 && !o.down && o.up.x > 0.7 ? fuse() : null,
      sip = side > 0 ? o.sip : 0;
    S.set(side * 1.02, 1.42, 0.35).applyMatrix4(trunk);
    if (holds) H.copy(holds);
    else H.set(side * mix(1.75, 0.5, sip), mix(1.15, 2.72, sip), mix(0.95, 1.42, sip)).applyMatrix4(root);
    const i = side < 0 ? 0 : 1,
      h = (o.hands[i] ??= H.clone());
    h.lerp(H, 1 - Math.exp(-dt * (holds ? 14 : 8)));
    B.set(side * 0.9, -1, 0.25).transformDirection(root);
    H.copy(h);
    elbow(S, H, ARM[0] * s, ARM[1] * s, B, J);
    for (const [q, a, b] of [
      [arm[i], S, J],
      [fore[i], J, H],
    ])
      lay(q, a, b, front).multiply(N4.makeScale(s, s, s * o.thick));
    hand[i].matrix
      .copy(fore[i].matrix)
      .multiply(put(0, ARM[1], 0, 0, 0, side < 0 ? 0.3 : -0.3, [side, 1, 1]));
    if (side > 0) {
      m.cup.matrix
        .copy(root)
        .setPosition(H)
        .multiply(put(0.1, -0.1, 0.42, sip * -0.75, 0, 0.05 * Math.sin(o.t * 1.3)));
      m.steam.matrix
        .copy(m.cup.matrix)
        .multiply(put(0, 0.8 + 0.08 * Math.sin(o.t * 1.7), 0, 0, o.t * 0.9, 0, 0.8));
      m.steam.visible = o.up.x > 0.6 && sip < 0.3;
    }
  };
  o.hands = [];
  o.step = (f, dt) => {
    o.t += dt;
    spring(o.up, o.down ? 0 : 1, dt, o.down ? 260 : 70, o.down ? 26 : 7);
    spring(o.bob, 0, dt, 90, 6);
    spring(o.sway, 0, dt, 60, 4);
    const over = Math.max(0, o.up.x - 1);
    const lie = mix(PI / 2 - 0.02, lean, p.flat);
    // the book shuts: he lies down flat. A bang: he is pressed down like a paper lantern
    o.thick = mix(0.07, 1, p.flat);
    const tall = mix(0.07, 1, clamp(o.up.x) || 0),
      broad = 1 + 0.16 * (1 - tall);
    root
      .copy(p.ground(x, z + (1 - p.flat) * 2.2))
      .multiply(put(0, 0.02, 0, -lie, 0, 0, [s * broad, s * tall * (1 + over * 0.5), s * o.thick * broad]));
    front.setFromMatrixColumn(root, 2).normalize();
    const pull = fuse() ? p.pull : 0,
      rise = 0.58 + o.bob.x * 0.3 + 0.03 * Math.sin(o.t * 1.9),
      tilt = -0.16 * pull + o.sway.x * 0.2;
    m.foot.matrix.copy(root).multiply(put(-0.52, 0, 0.1, 0, -0.12));
    foot2.matrix.copy(root).multiply(put(0.52, 0, 0.1, 0, 0.12));
    legs.forEach((c, i) => {
      const a = i ? 0.5 : -0.5;
      c.lay(V(a, 0.3, 0), UP, V(a - Math.sin(tilt) * 0.4, 0.36 + rise, 0), UP, Zed);
      leg[i].matrix.copy(root);
    });
    trunk.copy(root).multiply(put(0, 0.34 + rise, 0, 0, 0, tilt));
    m.body.matrix.copy(trunk);
    const [lx, ly] = o.look;
    spring(o.turn, lx * 0.34, dt, 60, 12);
    neck.lay(V(0, 1.66, 0), UP, V(0, 1.92, 0), UP, Zed);
    throat.matrix.copy(trunk);
    head
      .copy(trunk)
      .multiply(
        put(
          0,
          1.9,
          0.02,
          ly * 0.16 - 0.04,
          o.turn.x + 0.04 * Math.sin(o.t * 0.7),
          -tilt * 0.5 + o.sway.x * 0.25,
        ),
      );
    m.head.matrix.copy(head);
    // the disc clicks round to the next face, a little too far, and back
    spring(o.faceAngle, (o.face * TAU) / 3, dt, 120, 9);
    m.wheel.matrix
      .copy(head)
      .multiply(put(lx * 0.1, WHEEL + ly * -0.06, HEAD.d / 2 - 0.2, 0, 0, o.faceAngle.x - lx * 0.08));
    m.eyes.matrix.copy(m.wheel.matrix);
    o.blink = o.blink > 0 ? o.blink - dt : Math.sin(o.t * 0.61) > 0.995 ? 0.22 : 0;
    const shut = Math.sin(clamp(o.blink / 0.22) * PI);
    m.lid.matrix.copy(head).multiply(put(0, EYES + 0.82 * (1 - shut), HEAD.d / 2 - 0.09));
    m.stalk.matrix
      .copy(head)
      .multiply(put(0.5, HEAD.h - 0.05, 0, 0.12, 0.3, o.sway.x * 0.9 + 0.08 * Math.sin(o.t * 2.3)));
    reach(-1, dt);
    reach(1, dt);
  };
  o.meshes = [m.head, m.body, m.stalk, m.cup];
  o.touch = () => {
    o.bob.v = -7;
    o.sway.v = 5;
  };
  return o;
}
