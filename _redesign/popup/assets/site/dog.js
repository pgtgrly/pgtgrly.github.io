/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's dog, as a concertina: two stiff plates with folded paper between them, so he gets as long as he has to.
// He has the end of the paper strip in his teeth, and he pulls backwards, tail first.
import * as T from './kit/three.min.js';
import { V, join } from './kit/geo.js';
import { clamp, mix } from './kit/shape.js';
import { PI, put, sp, spring } from './pop.js';
import { arc, card, move, rect, round, strip } from './paper.js';
import { Concertina, carton, disc, lay, pin, strap } from './carton.js';

const RED = '#d9402f',
  DEEP = '#a92a20',
  LIGHT = '#ef6a4f',
  CREAM = '#fbf1dc',
  DARK = '#1b1c21',
  GOLD = '#ffcb3d';
const HIP = 1.28, // how high the middle of him is
  LEG = 1.12,
  SHORT = 1.75, // from plate to plate, with nothing to pull
  LONG = 4.3;

// a stiff plate across him, and a leg on each side of it
const plate = (w, h) => {
  const g = card(round(-w / 2, -h / 2, w, h, 0.36), RED, { z: -0.14, t: 0.28 });
  const belly = card(round(-w / 2 + 0.16, -h / 2 + 0.16, w - 0.32, h - 0.32, 0.26), LIGHT, {
    z: 0.14,
    t: 0.03,
  });
  return join([g, belly]).rotateY(PI / 2);
};
const leg = () =>
  join([
    strap(LEG, 0.4, RED).rotateZ(PI),
    card(round(-0.24, -LEG - 0.2, 0.62, 0.34, 0.15), CREAM, { z: -0.03, t: 0.13 }),
    pin(0, 0, 0.1, 0.12),
    pin(0, 0, -0.03, 0.12),
  ]);

function pieces() {
  const ear = card(
    [[-0.2, 0.04], [-0.4, -0.55], ...arc(0, -0.72, 0.36, 180, 360, 12), [0.4, -0.55], [0.2, 0.04]],
    DEEP,
    { t: 0.06 },
  );
  // his head looks along +z here, and is turned to where he looks afterwards
  const visor = round(-0.58, 0.62, 1.16, 0.56, 0.24);
  return {
    hind: plate(1.5, 1.6),
    chest: plate(1.4, 1.55),
    leg: leg(),
    head: join([
      carton(1.5, 1.35, 1.3, RED, { side: '#c23528', top: LIGHT }),
      card(visor, DARK, { z: 0.65, t: 0.04 }),
      [-1, 1].flatMap((s) => [
        disc(s * 0.27, 0.9, 0.19, CREAM, { z: 0.69, t: 0.03 }),
        disc(s * 0.27, 0.9, 0.1, DARK, { z: 0.72, t: 0.02 }),
      ]),
      carton(0.86, 0.5, 0.75, CREAM, { side: '#ecdcbb', top: CREAM, y: 0.06 }).map((g) =>
        g.translate(0, 0, 0.98),
      ),
      disc(0, 0.5, 0.17, DARK, { z: 1.36, t: 0.05 }),
      card(rect(-0.05, 1.35, 0.1, 0.42), DEEP, { t: 0.06, z: -0.03 }),
      disc(0, 1.86, 0.16, GOLD, { z: -0.04, t: 0.08 }),
    ]),
    lids: join(
      [-1, 1].map((s) =>
        card(move(round(-0.22, -0.06, 0.44, 0.12, 0.05), s * 0.27, 0.9), CREAM, { z: 0.74, t: 0.02 }),
      ),
    ),
    ear,
    tag: join([disc(0, -0.2, 0.24, GOLD, { t: 0.05 }), disc(0, -0.2, 0.09, DARK, { z: 0.05, t: 0.02 })]),
    collar: join([carton(1.16, 0.26, 1.16, GOLD, { side: GOLD, top: GOLD })]),
    tip: disc(0, 0, 0.24, CREAM, { z: -0.04, t: 0.08 }),
    // the strip he pulls: far more of it lies under the page
    strip: join([
      card(rect(-0.36, -9, 0.72, 9), GOLD, { t: 0.05, edge: '#e0a31e' }),
      card(
        move(
          strip(
            [
              [-0.2, -0.16],
              [0, 0.1],
              [0.2, -0.16],
            ],
            0.1,
          ),
          0,
          -1.0,
        ),
        '#fffaf0',
        { z: 0.05, t: 0.02 },
      ),
      card(
        move(
          strip(
            [
              [-0.2, -0.16],
              [0, 0.1],
              [0.2, -0.16],
            ],
            0.1,
          ),
          0,
          -1.45,
        ),
        '#fffaf0',
        { z: 0.05, t: 0.02 },
      ),
    ]),
  };
}

// at: { x, z: where his front paws are before he pulls, s: how large, lean, slit: how far in front of them the strip comes out, back: how far he walks }
export function dog(p, { x, z, s, lean, slit, back, strip: label }) {
  const g = pieces(),
    mesh = (q) => p.mesh(q),
    hind = mesh(g.hind),
    chest = mesh(g.chest),
    head = mesh(g.head),
    lids = mesh(g.lids),
    ears = [mesh(g.ear), mesh(g.ear)],
    legs = [0, 1, 2, 3].map(() => mesh(g.leg)),
    tag = mesh(g.tag),
    collar = mesh(g.collar),
    tip = mesh(g.tip),
    tab = mesh(g.strip),
    hole = mesh(card(round(-0.09, -0.52, 0.18, 1.04, 0.08), '#120c08', { t: 0.012, edge: '#120c08' })),
    bellows = new Concertina({ folds: 9, leaf: 0.46, wide: 1.06, high: 1.12, a: RED, b: DEEP }),
    neck = new Concertina({ folds: 3, leaf: 0.22, wide: 0.62, high: 0.62, a: LIGHT, b: RED }),
    wag = new Concertina({ folds: 9, leaf: 0.16, wide: 0.2, high: 0.2, a: RED, b: DEEP }),
    trunk = mesh(bellows.g),
    throat = mesh(neck.g),
    tail = mesh(wag.g);
  const root = new T.Matrix4(),
    skull = new T.Matrix4(),
    mouth = V(),
    from = V(),
    up3 = V(),
    UP = V(0, 1, 0),
    AHEAD = V(1, 0, 0);
  const o = {
    up: sp(1),
    front: sp(), // how far his front paws have gone back
    rear: sp(), // and his hind ones
    hop: sp(),
    turn: sp(0.7),
    nod: sp(),
    flop: sp(),
    tug: 0, // he pulls harder for a moment
    look: [0, 0],
    down: false,
    peek: 0, // how far up he comes to look, while he is still down
    t: 0,
  };
  const paws = (hx, fx, y) => {
    const step = (o.front.v + o.rear.v) * 0.12;
    legs.forEach((m, i) => {
      const side = i % 2 ? 1 : -1,
        behind = i > 1,
        pull = clamp(o.tug + Math.abs(o.rear.v) * 0.2),
        swing =
          Math.sin(o.t * 13 + i * 2.4) * clamp(Math.abs(step) * 2) * 0.5 + (behind ? 0.34 : 0.5) * pull * 0.8;
      m.matrix
        .copy(root)
        .multiply(put(behind ? hx : fx, y - 0.16, side * 0.68, 0, 0, swing - (behind ? 0.06 : 0)));
    });
  };
  const face = (fx, y) => {
    const [lx, ly] = o.look;
    spring(o.turn, clamp(0.85 + lx * 0.42, 0.3, 1.35) * (1 - o.tug * 0.35), dt_, 50, 10);
    spring(o.nod, -ly * 0.18 + o.tug * 0.2, dt_, 60, 9);
    // out of the plate, up, and level again
    neck.lay(V(fx + 0.14, y + 0.42, 0), AHEAD, V(fx + 0.62, y + 0.86, 0), UP, UP);
    throat.matrix.copy(root);
    // the head box looks along +z, so a quarter turn makes it look ahead. The viewer is on his right, at -z
    skull
      .copy(root)
      .multiply(put(fx + 0.66, y + 0.92, 0))
      .multiply(put(0, 0, 0, 0, PI / 2 + o.turn.x))
      .multiply(put(0, 0, 0.2, o.nod.x, 0, Math.sin(o.t * 0.9) * 0.03 + o.tug * Math.sin(o.t * 21) * 0.05));
    head.matrix.copy(skull);
    collar.matrix.copy(skull).multiply(put(0, -0.2, -0.12));
    tag.matrix.copy(skull).multiply(put(0, -0.16, 0.5, 0, 0, o.flop.x * 0.3));
    lids.matrix.copy(skull);
    lids.visible = Math.sin(o.t * 0.77 + 1) > 0.992 || o.tug > 0.6 || o.up.x < 0.4;
    ears.forEach((m, i) => {
      const e = i ? 1 : -1;
      m.matrix
        .copy(skull)
        .multiply(put(e * 0.76, 1.33, 0.05, 0.1, (e * PI) / 2, 0))
        .multiply(put(0, 0, 0.02, -0.25 - o.flop.x * 0.5));
    });
  };
  const behind = (hx, y) => {
    const sway = Math.sin(o.t * (o.tug > 0.3 ? 5 : 9)) * (0.3 + 0.25 * o.tug),
      a = V(hx - 0.15, y + 0.42, 0),
      b = V(hx - 1.0, y + 1.42 + Math.abs(sway) * 0.1, sway);
    wag.lay(a, V(-1, 0.1, 0), b, V(-0.2, 1, sway).normalize(), V(0, 1, 0.01));
    tail.matrix.copy(root);
    tip.matrix.copy(root).multiply(put(b.x, b.y + 0.2, b.z, 0, 0, 0));
  };
  let dt_ = 0;
  o.step = (f, dt) => {
    dt_ = dt;
    o.t += dt;
    const goal = p.wait + o.tug * 0.12;
    // after a bang he looks first, and then gets up
    spring(o.up, o.down ? o.peek : 1, dt, o.down && !o.peek ? 260 : 75, o.down && !o.peek ? 26 : 7);
    spring(o.rear, goal + o.tug * 0.25, dt, 70, 8);
    spring(o.front, goal, dt, 46, 9);
    spring(o.hop, 0, dt, 130, 7);
    spring(o.flop, (o.front.v + o.hop.v * 0.2) * 0.25, dt, 90, 6);
    const up = p.flat,
      thick = mix(0.05, 1, up),
      tall = mix(0.06, 1, clamp(o.up.x)) + Math.max(0, o.up.x - 1) * 0.5,
      broad = 1 + 0.14 * (1 - Math.min(1, tall));
    p.ground(x, z + (1 - p.flat) * 1.2, root);
    from.set(-slit, 0, 0).applyMatrix4(root);
    hole.matrix.copy(root).multiply(put(-slit, 0.012, 0, -PI / 2));
    root
      .multiply(put(0, 0.03, 0, -mix(PI / 2 - 0.02, lean, up)))
      .multiply(put(0, 0, 0, 0, 0, 0, [s, s * tall, s * thick * broad]))
      .multiply(put(0, 0, 0, 0, PI + 0.14 * up));
    const fx = -o.front.x * back,
      hx = fx - mix(SHORT, LONG, clamp(o.rear.x, -0.1, 1.25)) - (o.rear.x - o.front.x) * 1.5,
      y = HIP + Math.abs(o.hop.x) * 0.5 + 0.02 * Math.sin(o.t * 2.1);
    const low = o.tug * 0.16;
    chest.matrix.copy(root).multiply(put(fx, y - low, 0, 0, 0, -o.tug * 0.12));
    hind.matrix.copy(root).multiply(put(hx, y - low * 0.4 + Math.abs(o.hop.x) * 0.25, 0, 0, 0, o.tug * 0.1));
    bellows.lay(V(hx + 0.12, y - low * 0.4, 0), AHEAD, V(fx - 0.12, y - low, 0), AHEAD, UP);
    trunk.matrix.copy(root);
    paws(hx, fx, y);
    face(fx, y - low);
    behind(hx, y);
    // the strip runs from the slit to his teeth
    mouth.set(0, 0.2, 1.2).applyMatrix4(skull);
    up3.set(0, 1, 0.35).normalize();
    lay(tab, mouth, V().copy(mouth).multiplyScalar(2).sub(from), up3);
    tab.visible = hole.visible = o.up.x > 0.5;
  };
  o.touch = () => {
    o.hop.v = 9;
    o.flop.v += 4;
  };
  o.back = () => skull; // where confetti may land
  for (const m of [head, trunk, chest, hind]) p.handle(m, { kind: 'press', tile: 'dog' });
  p.handle(tab, { kind: 'pull', key: 'wait', axis: () => V(1, 0, 0), length: back * s, label, size: 1 });
  p.handle(collar, { kind: 'pull', key: 'wait', axis: () => V(1, 0, 0), length: back * s, label });
  return o;
}
