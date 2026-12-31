/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, dressed for the occasion. He wears the wing cases of a ladybird and thinks nobody can tell. The dog got a
// teal saddle with a seam down the middle. It doesn't open.
//
//   const c = crew(shop);
//   c.botch(place, { turn, nod, tip, lean, up, left, right, joy, blink, x, y, wings, walk, sit })    feet at 0, face to z, 11 high.
//                                                    left, right: where his hands are. walk: where he is in his stride
//   c.fetch(place, { turn, nod, tip, howl, wag, flap, run, up, joy, blink, x, y })
import { gather, lathe, ball, peg, pill, tube, at, on, tilt, turn as yaw, roll, scaled, towards, unit, minus, dot, moved, METAL, LIGHT, SHELL } from './forms.js'; // prettier-ignore
import { sin, cos, PI, TAU, mix, hypot, max, min } from './paintbox.js';

const ENAMEL = { dye: [1, 0.4, 0.09], gloss: 0.88 },
  DOTS = { dye: [0.07, 0.05, 0.07], gloss: 0.9 },
  WINGS = { dye: [0.9, 0.1, 0.07], gloss: 0.95 },
  GOLD = { dye: [1, 0.76, 0.36], kind: METAL, gloss: 0.78 },
  IVORY = { dye: [1, 0.93, 0.8], gloss: 0.8 },
  TEAL = { kind: SHELL, hue: 0.36, gloss: 0.9 },
  SCREEN = { dye: [0.05, 0.05, 0.1], gloss: 1 },
  EYES = { dye: [0.62, 0.95, 1], kind: LIGHT };

const ring = (r, n = 26, squash = 1) =>
  Array.from({ length: n }, (_, i) => [r * sin((i / n) * TAU), 0, r * cos((i / n) * TAU) * squash]);
// a ball that would rather be a box
const block = (w, h, d, square = 0.7, n = 24) =>
  ball(1, n, 16, (x, y, z) => [x, y, z].map((v, i) => Math.sign(v) * Math.abs(v) ** square * [w, h, d][i]));
const plate = (w, h, d, square) => () => {
  const s = block(w, h, d, square)(),
    f = [];
  for (let i = 0; i < s.f.length; i += 3)
    if ([0, 1, 2].every((k) => s.p[s.f[i + k] * 3 + 2] > d * 0.15)) f.push(...s.f.slice(i, i + 3));
  return { ...s, f };
};

export function crew(shop) {
  const make = (build) => {
    const g = gather();
    build(g);
    return shop.build(g);
  };
  /* ---- Botch ---- */
  const torso = make((g) => {
    g.put(lathe([[0, 5.3], [0.7, 5.25], [1.35, 4.95], [1.8, 4.3], [2.0, 3.5], [1.95, 2.7], [1.65, 1.9], [1.1, 1.35], [0.4, 1.12], [0, 1.1]], 24), scaled(1, 1, 0.86), ENAMEL); // prettier-ignore
    g.put(tube(ring(1.99, 28, 0.86), 0.12, 7, { closed: true }), at(0, 3.0, 0), GOLD);
    g.put(tube(ring(0.72, 18), 0.14, 7, { closed: true }), at(0, 5.3, 0), GOLD);
    g.put(peg(0.55, 0.8, 14), at(0, 5.1, 0), DOTS);
    // a round window in his chest, with a little amber light
    g.put(tube(ring(0.52, 20), 0.1, 6, { closed: true }), on(at(0, 4.05, 1.62), tilt(PI / 2 - 0.22)), GOLD);
    g.put(ball(0.5, 16, 8), on(at(0, 4.05, 1.55), scaled(1, 1, 0.45)), { dye: [1, 0.72, 0.2], kind: LIGHT });
  });
  // his wing cases, one half: from the shoulder down to the seat
  const wingCases = [-1, 1].map((s) =>
    make((g) => {
      const side = scaled(s, 1, 1);
      const half = ball(1, 20, 14, (x, y, z) => [max(0.02, (x + 1) * 0.5) ** 0.8 * 1.75 * Math.sqrt(max(0, 1 - y * y * 0.96)), y * 2.05, -(Math.abs(z) ** 0.8) * 0.95 * (1 - 0.25 * x)]); // prettier-ignore
      g.put(half, on(side, at(0, -1.9, 0)), WINGS);
      for (const [x, y, r] of [[0.62, -1.0, 0.33], [1.0, -2.1, 0.3], [0.5, -2.9, 0.26]]) g.put(ball(r, 12, 8), on(side, at(x, y, -0.93 * Math.sqrt(max(0, 1 - ((x - 0.5) / 1.6) ** 2)) + 0.02), scaled(1, 1, 0.28)), DOTS); // prettier-ignore
    }),
  );
  const head = make((g) => {
    g.put(block(2.7, 2.15, 2.2), at(0, 0, 0), ENAMEL);
    g.put(plate(2.28, 1.7, 2.26, 0.64), at(0, 0.02, 0.18), SCREEN);
    const s = Array.from({ length: 40 }, (_, i) => {
      const a = (i / 40) * TAU,
        q = (v) => Math.sign(v) * Math.abs(v) ** 0.68;
      return [q(cos(a)) * 2.34, q(sin(a)) * 1.77, 1.0 + 0.3 * (1 - Math.abs(cos(a)) ** 3)];
    });
    g.put(tube(s, 0.1, 6, { closed: true, up: [0, 0, 1] }), at(0, 0.02, 0), GOLD);
    for (const e of [-1, 1]) {
      g.put(ball(0.8, 16, 10), on(at(e * 2.75, 0, 0), scaled(0.4, 1, 1)), GOLD);
      g.put(ball(0.45, 14, 8), on(at(e * 3.05, 0, 0), scaled(0.35, 1, 1)), DOTS);
    }
    g.put(peg(0.4, 0.26, 14), at(0, 2.0, 0), GOLD);
  });
  // one feeler, home made
  const feeler = make((g) => {
    const wire = Array.from({ length: 10 }, (_, i) => [
      0.55 * sin((i / 9) * 2.4) * (i / 9),
      1.9 * (i / 9),
      0,
    ]);
    g.put(tube(wire, 0.085, 6), at(0, 0, 0), GOLD).put(ball(0.34, 14, 10), at(...wire.at(-1)), { dye: [1, 0.72, 0.2], kind: LIGHT }); // prettier-ignore
  });
  const eye = make((g) => g.put(pill(0.34, 0.62, 14), on(at(0, -0.31, 0), scaled(1, 1, 0.4)), EYES)),
    smile = make(
      (g) =>
      g.put(tube(Array.from({ length: 9 }, (_, i) => [0.52 * cos((PI * i) / 8), 0.42 * sin((PI * i) / 8) - 0.16, 0]), 0.13, 8, { up: [0, 0, 1] }), scaled(1, 1, 0.6), EYES), // prettier-ignore
    ),
    limb = make((g) => g.put(pill(0.33, 1, 10, 0.28), at(0, 0, 0), DOTS)),
    joint = make((g) => g.put(ball(0.42, 14, 9), at(0, 0, 0), GOLD)),
    hand = make((g) => {
      g.put(ball(0.56, 14, 10), at(0, 0, 0), ENAMEL);
      for (const a of [-0.5, 0.1, 0.7]) g.put(pill(0.17, 0.5, 8), on(tilt(0.5), roll(a), at(0, 0.35, 0.1)), ENAMEL); // prettier-ignore
    }),
    shoe = make((g) => g.put(ball(0.78, 16, 10), on(at(0, 0.34, 0.22), scaled(0.92, 0.5, 1.3)), ENAMEL));

  // two sticks with a joint between them. `bend`: where the elbow would like to be
  function arm(m, from, to, bend, long = 1.75) {
    const way = minus(to, from),
      d = min(long * 2 - 0.02, hypot(...way)),
      dir = unit(way),
      end = from.map((v, i) => v + dir[i] * d),
      out = Math.sqrt(max(0, long * long - (d / 2) ** 2)),
      k = dot(bend, dir),
      side = unit(bend.map((v, i) => v - dir[i] * k)),
      elbow = from.map((v, i) => v + (dir[i] * d) / 2 + side[i] * out);
    shop.put(joint, on(m, at(...from)));
    shop.put(limb, on(m, towards(from, elbow)));
    shop.put(joint, on(m, at(...elbow, 0.8)));
    shop.put(limb, on(m, towards(elbow, end, 0.86)));
    return [elbow, end];
  }
  const eyes = (m, { blink = 1, joy = 0, x = 0, y = 0, k = 1, far = 0.86, z = 2.34 }) => {
    for (const s of [-1, 1]) {
      const p = on(
        m,
        at(s * far + x * 0.32, 0.02 + y * 0.3, z, k),
        tilt(-y * 0.1),
        yaw((s * far + x) * 0.16),
      );
      if (joy > 0.5) shop.put(smile, p);
      else shop.put(eye, on(p, scaled(1, max(0.08, blink), 1)));
    }
  };

  /* ---- Fetch ---- */
  const body = make((g) => {
    g.put(lathe([[0, 2.3], [0.7, 2.2], [1.22, 1.8], [1.42, 1.1], [1.36, 0.2], [1.3, -0.5], [1.36, -1.2], [1.38, -1.8], [1.05, -2.3], [0.5, -2.55], [0, -2.6]], 20), tilt(PI / 2), IVORY); // prettier-ignore
    for (const s of [-1, 1])
      g.put(ball(1, 16, 10, (x, y, z) => [max(0.03, (x + 1) * 0.5) * 1.28, max(-0.1, y) * 1.0, z * 1.9]), on(at(0, 0.66, -0.5), scaled(s, 1, 1)), TEAL); // prettier-ignore
    g.put(pill(0.7, 1.2, 14), on(at(0, 0.7, 1.7), tilt(0.45)), IVORY);
    g.put(tube(ring(0.84, 22), 0.2, 8, { closed: true }), on(at(0, 1.65, 2.2), tilt(0.45)), ENAMEL);
    g.put(ball(0.27, 12, 8), on(at(0, 1.05, 3.02), scaled(1, 1, 0.4)), GOLD);
  });
  const dogHead = make((g) => {
    g.put(block(1.75, 1.45, 1.6, 0.76), at(0, 0, 0), IVORY);
    g.put(plate(1.42, 1.02, 1.64, 0.7), at(0, 0.18, 0.12), SCREEN);
    g.put(block(0.82, 0.6, 1.0, 0.85, 16), at(0, -0.62, 1.42), IVORY);
    g.put(ball(0.34, 14, 8), on(at(0, -0.3, 2.36), scaled(1.2, 0.85, 0.8)), DOTS);
  });
  const jaw = make((g) => {
    g.put(block(0.66, 0.26, 0.86, 0.85, 14), at(0, -0.1, 0.8), IVORY);
    g.put(ball(0.4, 12, 8), on(at(0, 0.08, 0.95), scaled(1, 0.3, 1.5)), {
      dye: [0.95, 0.3, 0.3],
      gloss: 0.7,
    });
  });
  const ear = make((g) => g.put(ball(1, 14, 10, (x, y, z) => [x * 0.26, y * 1.15 - 1.0, z * 0.7 * (1.15 - 0.3 * y)]), at(0, 0, 0), TEAL)); // prettier-ignore
  const paw = make((g) => {
    g.put(pill(0.34, 1.7, 10, 0.46), at(0, 0.35, 0), IVORY);
    g.put(ball(0.56, 14, 9), on(at(0, 0.3, 0.14), scaled(1, 0.62, 1.25)), TEAL);
  });
  const tail = make((g) => {
    const wire = Array.from({ length: 12 }, (_, i) => [0, 2.2 * (i / 11), -0.5 * (i / 11) ** 2]);
    g.put(tube(wire, (v) => 0.2 - 0.09 * v, 8), at(0, 0, 0), IVORY).put(ball(0.3, 12, 8), at(0, 2.3, -0.5), TEAL); // prettier-ignore
  });

  return {
    botch(
      m,
      {
        turn = 0,
        nod = 0,
        tip = 0,
        lean = 0,
        up = 0,
        left = [-2.7, 2.2, 1.4],
        right = [2.7, 2.2, 1.4],
        wings = 0,
        walk = null,
        sit = 0,
        stir = 0,
        ...face
      } = {},
    ) {
      // prettier-ignore
      const bob = walk === null ? 0 : 0.16 * Math.abs(sin(walk)),
        b = on(m, at(0, up + bob - sit * 1.1, 0), roll(lean));
      for (const s of [-1, 1]) {
        const p = walk === null ? 0 : walk + (s > 0 ? PI : 0),
          to = [
            s * 0.95,
            up + (walk === null ? 0 : 0.7 * max(0, sin(p))),
            walk === null ? 0.1 : 0.95 * cos(p),
          ];
        if (sit) ((to[1] = up - 0.2), (to[2] = 2.1));
        const from = [s * 0.85, up + bob - sit * 1.1 + 1.75, 0];
        arm(m, from, [to[0], to[1] + 0.55, to[2]], [0, 0, 1], 0.95);
        shop.put(shoe, on(m, at(...to), tilt(sit * -0.7 + (walk === null ? 0 : -0.35 * sin(p) * (cos(p) < 0 ? 1 : 0.4))))); // prettier-ignore
      }
      shop.put(torso, b);
      for (const s of [-1, 1])
        shop.put(wingCases[s > 0 ? 1 : 0], on(b, at(0, 5.0, -0.95), yaw(-s * wings * 0.4), roll(s * wings * 1.0), tilt(0.1 + wings * 0.35))); // prettier-ignore
      const h = on(b, at(0, 7.5, 0.1), tilt(nod), yaw(turn), roll(tip));
      shop.put(head, h);
      shop.put(feeler, on(h, at(0, 2.2, 0), roll(0.25 * sin(stir)), tilt(0.2 * cos(stir * 0.8))));
      eyes(h, face);
      const hands = [
        [[-1.75, 4.4, 0.1], left, [-0.8, -0.7, -0.4]],
        [[1.75, 4.4, 0.1], right, [0.8, -0.7, -0.4]],
      ].map(([from, to, bend]) => {
        const [elbow, end] = arm(b, from, to, bend);
        shop.put(
          hand,
          on(
            b,
            towards(
              end,
              end.map((v, i) => v + unit(minus(end, elbow))[i]),
            ),
          ),
        );
        return moved(b, end);
      });
      return { head: h, hands };
    },
    fetch(
      m,
      { turn = 0, nod = 0, tip = 0, howl = 0, wag = 0, flap = 0, run = null, up = 0, hang = 0, ...face } = {},
    ) {
      // prettier-ignore
      const b = on(m, at(0, 2.75 + up + (run === null ? 0 : 0.3 * Math.abs(sin(run))), 0), tilt(run === null ? 0 : 0.12 * cos(run * 2))); // prettier-ignore
      shop.put(body, b);
      const h = on(b, at(0, 2.75, 2.7), tilt(nod - howl * 0.75), yaw(turn), roll(tip));
      shop.put(dogHead, h);
      shop.put(jaw, on(h, at(0, -1.0, 0.9), tilt(0.12 + howl * 0.55)));
      shop.put(ear, on(h, at(-1.62, 0.95, -0.1), roll(-0.35 - flap), tilt(flap * 0.7)));
      shop.put(
        ear,
        on(
          h,
          at(1.6, 1.0, -0.1),
          roll(mix(2.5, 0.5, min(1, hang)) + flap),
          tilt(flap * 0.7),
          scaled(1, 0.85, 1),
        ),
      );
      eyes(h, { k: 0.62, far: 0.62, z: 1.74, ...face, y: (face.y ?? 0) + 0.7 });
      for (const [i, [x, z]] of [
        [-0.82, 1.35],
        [0.82, 1.35],
        [-0.86, -1.6],
        [0.86, -1.6],
      ].entries()) {
        // prettier-ignore
        const a = run === null ? 0 : 0.75 * sin(run + (i === 1 || i === 2 ? PI : 0) + (i > 1 ? 0.6 : 0));
        shop.put(paw, on(m, at(x, 2.75 + up, z), tilt(a + hang * (i > 1 ? 1.2 : -1.2)), at(0, -2.75, 0)));
      }
      shop.put(tail, on(b, at(0, 0.7, -2.3), roll(wag * 0.6), tilt(-0.75)));
      return h;
    },
  };
}
