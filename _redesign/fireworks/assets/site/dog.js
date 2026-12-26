/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dog, who brings the next one: a small dark visor with two eyes, one ear up and one down, a collar, a plus on each hip, and a tail of bent wire.
import { BURN, eye, joint, loop, on } from './puppet.js';

export function dog(fig, p) {
  const { gold, pale, white } = BURN,
    c = p.crouch,
    root = joint({ o: [p.x, p.y + p.hop, p.z], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, [0, 0, 0], p.yaw),
    body = joint(root, [0, 0.47 - 0.17 * c - 0.05 * p.sit, 0], 0, p.pitch + 0.42 * p.sit, p.tilt * 0.3);
  fig.solid('soft', body, [0.165, 0.15, 0.33], 54, pale);
  for (const [k, z] of [
    [0, 0.23],
    [1, -0.23],
  ])
    for (const s of [-1, 1]) {
      const a = p.walk + (s > 0 ? 0 : Math.PI) + k * 2.2,
        hip = on(body, s * 0.105, -0.06, z),
        paw = on(
          root,
          s * (0.125 + 0.02 * c),
          0.045 + Math.max(0, Math.cos(a)) * 0.13 * p.pace,
          z + (k ? -0.02 + 0.12 * p.sit : 0.06) + Math.sin(a) * 0.15 * p.pace,
        );
      paw[1] = Math.max(paw[1], p.y + 0.045);
      fig.limb(hip, paw, 0.036, 16, pale, 0.85);
      fig.solid('orb', { ...root, o: paw }, [0.052, 0.045, 0.075], 10, pale);
    }
  for (const s of [-1, 1]) {
    const x = s * 0.178,
      P = [
        [0.02, 0.062],
        [-0.02, 0.062],
        [-0.02, 0.02],
        [-0.062, 0.02],
        [-0.062, -0.02],
        [-0.02, -0.02],
        [-0.02, -0.062],
        [0.02, -0.062],
        [0.02, -0.02],
        [0.062, -0.02],
        [0.062, 0.02],
        [0.02, 0.02],
      ];
    fig.row(
      P.map(([a, b]) => on(body, x, b, a - 0.17)),
      18,
      gold,
      1,
      true,
    );
  }
  // neck and collar
  const head = joint(
      body,
      [0, 0.29 - 0.1 * c, 0.38],
      p.headYaw,
      p.headPitch - p.pitch - 0.42 * p.sit,
      p.tilt,
    ),
    n0 = on(body, 0, 0.08, 0.26),
    n1 = on(head, 0, -0.08, -0.06);
  fig.limb(n0, n1, 0.08, 8, pale, 0.6);
  const mid = joint(body, [0, 0.15 - 0.04 * c, 0.3], 0, -0.6);
  fig.row(
    Array.from({ length: 14 }, (_, i) =>
      on(mid, 0.1 * Math.cos((i / 14) * 6.283), 0, 0.1 * Math.sin((i / 14) * 6.283)),
    ),
    16,
    gold,
    1,
    true,
  );
  // head, muzzle, visor
  fig.solid('soft', joint(head, [0, -0.07, 0.22]), [0.095, 0.065, 0.13], 26, pale);
  fig.solid('soft', head, [0.2, 0.165, 0.19], 50, pale);
  for (let i = 0; i < 6; i++) fig.spot(on(head, ((i % 3) - 1) * 0.02, -0.028 - 0.018 * (i > 2), 0.352), gold);
  fig.row(loop(head, 0.17, 0.076, 0.05, 0.205, 0, 0.055), 34, gold, 0.75, true);
  const mood = { open: p.open, glad: p.glad, dx: p.lookX * 0.03, dy: p.lookY * 0.014 };
  for (const s of [-1, 1]) eye(fig, head, [s * 0.072, 0.055, 0.215], 0.016, 0.05, 2, 6, mood);
  // one ear hangs and swings, the other listens
  const down = joint(head, [0.17, 0.14, -0.03], 0, 0, 0.3 + p.ear);
  fig.solid('soft', joint(down, [0.05, -0.13, 0]), [0.03, 0.155, 0.095], 30, gold);
  const up = joint(head, [-0.12, 0.13, -0.02], 0, 0, -0.12 - 0.1 * p.prick);
  for (const [w, h, n] of [
    [0.075, 0.25, 22],
    [0.035, 0.15, 9],
  ])
    fig.row([on(up, -w, 0, 0), on(up, -0.01, h + 0.03 * p.prick, 0), on(up, w, 0, 0)], n, gold);
  const top = joint(head, [0.04, 0.16, -0.05], 0, 0, p.spring * 1.4);
  fig.row([on(top, 0, 0, 0), on(top, 0.02, 0.1, 0)], 5, gold);
  fig.solid('soft', joint(top, [0.025, 0.125, 0]), [0.026, 0.026, 0.026], 9, white);
  // the tail
  const root2 = joint(body, [0, 0.09, -0.31], p.wag, 0.35),
    tail = [
      on(root2, 0, 0, 0),
      on(root2, 0, 0.07, -0.14),
      on(root2, 0, 0.22, -0.13),
      on(root2, 0, 0.42, -0.25),
    ];
  fig.row(tail, 28, gold);
  fig.solid('soft', { ...root2, o: tail[3] }, [0.032, 0.032, 0.032], 10, white);
  // the next shell, carried by its string
  const shell = on(head, 0, -0.21, 0.33);
  fig.solid(
    'orb',
    { ...root, o: shell },
    p.holds ? [0.088, 0.088, 0.088] : [0.001, 0.001, 0.001],
    18,
    p.holds ? gold : BURN.ember,
    p.holds ? 0.8 : 0,
  );
  return { tail: tail[3], head: head.o, shell };
}
