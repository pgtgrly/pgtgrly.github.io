/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot, who fires the shells: a big square head that is mostly a dark screen, round ears, a bent aerial, a mug, and a burning stick to light the fuses with.
import { TAU } from './kit/shape.js';
import { BURN, elbow, eye, joint, loop, on } from './puppet.js';

export const REACH = 0.62;

// p: where it stands and how it feels, see acting.js. Gives back where the fire at the end of the stick is, the mug and the head
export function robot(fig, p) {
  const { gold, pale, white } = BURN,
    c = p.crouch,
    root = joint({ o: [p.x, p.y + p.hop, p.z], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, [0, 0, 0], p.yaw),
    step = (s) => Math.max(0, Math.sin(p.walk + (s > 0 ? 0 : Math.PI))) * p.pace;
  for (const s of [-1, 1])
    fig.solid(
      'orb',
      joint(root, [s * (0.15 + 0.03 * c), 0.075 + step(s) * 0.09, 0.05 + step(s) * 0.05], s * 0.25),
      [0.125, 0.085, 0.175],
      20,
      gold,
    );
  const body = joint(root, [0, 0.45 - 0.13 * c + p.breath * 0.008, 0], 0, p.lean, p.tilt * 0.6);
  fig.solid('orb', body, [0.27 + 0.03 * c, 0.31 - 0.04 * c, 0.24], 42, gold);
  const front = (k, a) =>
    on(body, 0.27 * k * Math.sin(a), 0.31 * k * Math.cos(a) - 0.02, 0.246 * Math.sqrt(1 - k * k) + 0.012);
  for (const [k, n] of [
    [0.56, 22],
    [0.3, 12],
  ])
    fig.row(
      Array.from({ length: 20 }, (_, i) => front(k, (i / 20) * TAU)),
      n,
      pale,
      0.8,
      true,
    );

  const head = joint(body, [0, 0.6 - 0.05 * c, 0.02], p.headYaw, p.headPitch, p.tilt);
  fig.limb(on(body, 0, 0.26, 0), on(head, 0, -0.2, 0), 0.07);
  for (const s of [-1, 1])
    fig.solid('orb', joint(head, [s * 0.41, 0, -0.02]), [0.075, 0.125, 0.125], 18, gold);
  fig.solid('soft', head, [0.41, 0.33, 0.3], 72, gold);
  fig.row(loop(head, 0.315, 0.225, 0.09, 0.318), 52, gold, 0.62, true);
  const mood = { open: p.open, glad: p.glad, dx: p.lookX * 0.045, dy: p.lookY * 0.035 };
  for (const s of [-1, 1]) eye(fig, head, [s * 0.125, 0.005, 0.33], 0.034, 0.112, 3, 8, mood);
  const top = joint(head, [0.07, 0.32, -0.04], 0, 0, p.spring),
    bend = on(top, 0.015, 0.13, 0),
    tip = joint(top, [0.115, 0.25, 0], 0, 0, 0.5);
  fig.row([on(top, 0, 0, 0), bend, tip.o], 11, gold);
  fig.solid('soft', tip, [0.045, 0.045, 0.045], 12, white);

  // the hands: one has the stick, the other the mug
  const hand = (s, to) => {
    const a = on(body, s * 0.245, 0.17, 0.02),
      d = to.map((v, i) => v - a[i]),
      l = Math.hypot(...d),
      b = l > REACH ? a.map((v, i) => v + (d[i] / l) * REACH) : to,
      e = elbow(a, b, REACH, [s * 0.75 * root.x[0], -0.65, 0.12]);
    fig.limb(a, e, 0.042, 18, gold, 0.8);
    fig.limb(e, b, 0.042, 18, gold, 0.8);
    fig.solid('orb', { ...root, o: b }, [0.062, 0.062, 0.062], 11, gold);
    return b;
  };
  const right = hand(1, on(root, ...p.right)),
    left = hand(-1, on(root, ...p.left)),
    stick = joint({ ...root, o: right }, [0, 0, 0], p.stick[0], p.stick[1]),
    fire = on(stick, 0, 0, 0.4);
  fig.limb(on(stick, 0, 0, -0.08), fire, 0.011);
  fig.row([on(stick, 0, 0, 0.05), fire], 9, BURN.ember, 0.7);
  for (let i = 0; i < 4; i++) fig.spot(fire, white);
  const mug = joint({ ...root, o: left }, [-0.02, -0.03, 0.09], 0, 0, p.mug);
  fig.solid('rod', mug, [0.072, 0.15, 0.072], 26, pale);
  fig.row(
    Array.from({ length: 12 }, (_, i) =>
      on(mug, 0.072 * Math.cos((i / 12) * TAU), 0.15, 0.072 * Math.sin((i / 12) * TAU)),
    ),
    12,
    pale,
    0.8,
    true,
  );
  fig.row(
    [
      on(mug, -0.075, 0.12, 0),
      on(mug, -0.135, 0.105, 0),
      on(mug, -0.135, 0.05, 0),
      on(mug, -0.075, 0.035, 0),
    ],
    9,
    pale,
  );
  return { fire, mug: on(mug, 0, 0.17, 0), head: head.o, tip: tip.o };
}
