/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot and his dog, built by a violin maker out of what lay about: varnished maple with a black line inlaid along the
// edge, ebony pegs for ears, a string that broke for an antenna. He has two small f-holes in his chest, so he is a little
// louder than he thinks. The dog is unvarnished spruce with teal hide glue on his ears and paws.
//
//   const c = yield* crew(shop);
//   c.botch(put, place, { turn, nod, tip, eyes, joy, left, right, lean, up })     `left`, `right`: where his hands are, in his own
//   c.fetch(put, place, { turn, nod, tip, eyes, joy, howl, wag, ear, paws, sit })   units, feet at 0, face to z, 11 high
import { gather, lathe, ball, peg, pill, tube, box, at, on, spin, scaled, towards, bent, moved, unit, METAL, LAMP, CLOTH, X, Y, Z } from './solids.js'; // prettier-ignore
import { sin, cos, PI, TAU, mix, hypot, max, min, clip } from './paintbox.js';

const VARNISH = { dye: [1, 0.5, 0.16], flame: 1.1, grain: 0.35, gloss: 0.86, fine: 0.6 },
  EBONY = { dye: [0.2, 0.15, 0.17], grain: 0.3, gloss: 0.8 },
  INLAY = { dye: [0.1, 0.05, 0.05], gloss: 0.5 },
  SPRUCE = { dye: [1, 0.93, 0.78], grain: 0.75, gloss: 0.5, fine: 0.8 },
  TEAL = { dye: [0.08, 0.5, 0.5], grain: 0.15, gloss: 0.7 },
  BRASS = { dye: [0.95, 0.72, 0.32], kind: METAL, gloss: 0.7 },
  SCREEN = { dye: [0.1, 0.1, 0.17], gloss: 1 },
  EYES = { dye: [0.72, 0.95, 1], kind: LAMP },
  COLLAR = { dye: [1, 0.42, 0.1], kind: CLOTH };

const circle = (r, y = 0, n = 28, squash = 1, part = TAU, from = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = from + (i / (part === TAU ? n : n - 1)) * part;
    return [r * sin(a), y, r * cos(a) * squash];
  });
// a head: a ball that wants to be a box. `front` flattens the face
const skull = (w, h, d, square = 0.72, n = 26) =>
  bent(ball(1, n, 18), (x, y, z) => {
    const q = (v) => Math.sign(v) * Math.abs(v) ** square;
    return [q(x) * w, q(y) * h, q(z) * d];
  });
// the outline of a face: the same, only its front
const visor = (w, h, d, square = 0.66) => {
  const s = skull(w, h, d, square, 26);
  const f = [];
  for (let i = 0; i < s.f.length; i += 3)
    if ([0, 1, 2].every((k) => s.p[s.f[i + k] * 3 + 2] > d * 0.18)) f.push(...s.f.slice(i, i + 3));
  return { ...s, f };
};

export function* crew(shop) {
  function* make(build) {
    const g = gather();
    build(g);
    yield;
    const thing = yield* shop.build(g);
    yield;
    return thing;
  }
  /* ---- Botch ---- */
  const torso = yield* make((g) => {
    // the waist of a violin, turned round
    const line = [[0.5, 5.1], [1.15, 4.95], [1.62, 4.4], [1.56, 3.8], [1.28, 3.3], [1.34, 2.85], [1.78, 2.2], [1.86, 1.6], [1.5, 1.05], [0.6, 0.85], [0, 0.8]]; // prettier-ignore
    g.put(lathe(line.flatMap((p, i) => (i ? [[(p[0] + line[i - 1][0]) / 2, (p[1] + line[i - 1][1]) / 2], p] : [p])), 26), scaled(1, 1, 0.84), VARNISH); // prettier-ignore
    for (const [r, y] of [[1.5, 4.62], [1.76, 1.36]]) g.put(tube(circle(r, y, 30, 0.84), 0.055, 6, { closed: true }), at(0, 0, 0), INLAY); // prettier-ignore
    for (const s of [-1, 1]) {
      // f-holes
      const hole = Array.from({ length: 9 }, (_, i) => {
        const t = i / 8;
        return [s * (0.62 - 0.12 * sin((t - 0.5) * PI)), mix(2.1, 3.7, t), 0];
      }).map(([x, y]) => [x, y, sqrtZ(line, x, y) + 0.01]);
      g.put(
        tube(hole, (t) => 0.07 + 0.03 * sin(PI * t), 6),
        at(0, 0, 0),
        INLAY,
      );
      g.put(ball(0.13, 10, 6), at(...hole[0]), INLAY).put(ball(0.13, 10, 6), at(...hole.at(-1)), INLAY);
    }
    g.put(peg(0.6, 0.7, 16), at(0, 4.9, 0), EBONY);
    g.put(tube(circle(0.62, 5.42, 18), 0.08, 6, { closed: true }), at(0, 0, 0), BRASS);
  });
  const head = yield* make((g) => {
    g.put(skull(2.75, 2.2, 2.25), at(0, 0, 0), VARNISH);
    g.put(visor(2.3, 1.72, 2.3), at(0, 0.02, 0.18), SCREEN);
    const s = [];
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * TAU,
        q = (v) => Math.sign(v) * Math.abs(v) ** 0.7;
      s.push([q(cos(a)) * 2.36, q(sin(a)) * 1.8, 1.02 + 0.3 * (1 - Math.abs(cos(a)) ** 3)]);
    }
    g.put(tube(s, 0.09, 6, { closed: true, up: Z }), at(0, 0.02, 0), BRASS);
    // ears are tuning pegs
    for (const e of [-1, 1]) {
      g.put(peg(0.32, 0.9, 12), on(at(e * 2.5, 0, 0), spin(0, 0, (-e * PI) / 2)), EBONY);
      g.put(ball(0.78, 18, 12), on(at(e * 3.65, 0, 0), scaled(0.34, 1, 0.9)), EBONY);
      g.put(ball(0.14, 10, 6), at(e * 3.96, 0, 0), BRASS);
    }
    // the antenna: a string that broke
    const wire = Array.from({ length: 14 }, (_, i) => {
      const t = i / 13;
      return [0.9 * sin(t * 2.6) * t, 2.1 + 2.1 * t, -0.25 * t];
    });
    g.put(tube(wire, 0.075, 6), at(0, 0, 0), BRASS).put(ball(0.26, 14, 10), at(...wire.at(-1)), BRASS);
    g.put(peg(0.42, 0.24, 14), at(0, 2.05, 0), EBONY);
  });
  const eye = yield* make((g) => g.put(pill(0.34, 0.62, 14), on(at(0, -0.31, 0), scaled(1, 1, 0.4)), EYES)),
    smile = yield* make((g) =>
      g.put(
        tube(
          Array.from({ length: 9 }, (_, i) => [0.52 * cos((PI * i) / 8), 0.42 * sin((PI * i) / 8) - 0.16, 0]),
          0.13,
          8,
          { up: Z },
        ),
        scaled(1, 1, 0.6),
        EYES,
      ),
    );
  // one unit long, from the joint upwards
  const limb = yield* make((g) => g.put(pill(0.36, 1, 12, 0.3), at(0, 0, 0), { ...VARNISH, flame: 0.6 })),
    joint = yield* make((g) => g.put(ball(0.44, 14, 9), at(0, 0, 0), BRASS)),
    hand = yield* make((g) => {
      g.put(ball(0.56, 14, 10), at(0, 0, 0), EBONY);
      for (const a of [-0.5, 0.1, 0.7]) g.put(pill(0.17, 0.5, 8), on(spin(0.5, 0, a), at(0, 0.35, 0.1)), EBONY); // prettier-ignore
    }),
    leg = yield* make((g) => {
      g.put(pill(0.42, 1.2, 12, 0.36), at(0, 0.4, 0), { ...VARNISH, flame: 0.4 });
      g.put(ball(0.78, 16, 10), on(at(0, 0.34, 0.22), scaled(0.92, 0.46, 1.3)), EBONY);
    });

  function arm(put, m, from, to, bend) {
    const long = 1.72,
      way = to.map((v, i) => v - from[i]),
      d = min(long * 2 - 0.02, hypot(...way)),
      dir = unit(way),
      end = from.map((v, i) => v + dir[i] * d),
      out = Math.sqrt(max(0, long * long - (d / 2) ** 2));
    const side = unit([
      bend[0] - dir[0] * dot(bend, dir),
      bend[1] - dir[1] * dot(bend, dir),
      bend[2] - dir[2] * dot(bend, dir),
    ]);
    const elbow = from.map((v, i) => v + (dir[i] * d) / 2 + side[i] * out);
    put(joint, on(m, at(...from)));
    put(limb, on(m, towards(from, elbow), scaled(1, long, 1)));
    put(joint, on(m, at(...elbow, 0.8)));
    put(limb, on(m, towards(elbow, end), scaled(0.86, long, 0.86)));
    put(hand, on(m, towards(end, end.map((v, i) => v + v - elbow[i])))); // prettier-ignore
    return end;
  }
  const eyes = (put, m, { open = 1, joy = 0, x = 0, y = 0, k = 1, far = 0.86, z = 2.34 }, look) => {
    for (const s of [-1, 1]) {
      const p = on(m, at(s * far + x * 0.32, 0.02 + y * 0.3, z, k), spin(-y * 0.1, (s * far + x) * 0.16, 0));
      if (joy > 0.5) put(smile, p, look);
      else put(eye, on(p, scaled(1, max(0.08, open), 1)), look);
    }
  };

  /* ---- Fetch ---- */
  const body = yield* make((g) => {
    const line = [[0, 2.3], [0.7, 2.2], [1.22, 1.8], [1.42, 1.1], [1.3, 0.2], [1.16, -0.5], [1.3, -1.2], [1.36, -1.8], [1.05, -2.3], [0.5, -2.55], [0, -2.6]]; // prettier-ignore
    g.put(lathe(line, 22), spin(PI / 2, 0, 0), SPRUCE);
    g.put(tube(circle(1.17, 0, 26).map(([x, , z]) => [x, z, -0.5]), 0.05, 6, { closed: true, up: Z }), at(0, 0, 0), INLAY); // prettier-ignore
    g.put(ball(1.0, 18, 10), on(at(0, 0.62, -1.2), scaled(1.12, 0.86, 1.1)), TEAL);
    g.put(pill(0.7, 1.2, 14), on(at(0, 0.7, 1.7), spin(0.45, 0, 0)), SPRUCE);
    g.put(
      tube(circle(0.84, 0, 22), 0.2, 8, { closed: true }),
      on(at(0, 1.65, 2.2), spin(0.45, 0, 0)),
      COLLAR,
    );
    g.put(ball(0.27, 12, 8), on(at(0, 1.05, 3.02), scaled(1, 1, 0.4)), BRASS);
  });
  const dogHead = yield* make((g) => {
    g.put(skull(1.75, 1.45, 1.6, 0.78), at(0, 0, 0), SPRUCE);
    g.put(visor(1.42, 1.02, 1.62, 0.7), at(0, 0.18, 0.12), SCREEN);
    g.put(skull(0.82, 0.6, 1.0, 0.85, 18), at(0, -0.62, 1.42), SPRUCE);
    g.put(ball(0.32, 14, 8), on(at(0, -0.3, 2.36), scaled(1.2, 0.85, 0.8)), EBONY);
    g.put(peg(0.3, 0.3, 12), at(0, 1.36, 0), EBONY);
  });
  const jaw = yield* make((g) => {
    g.put(skull(0.66, 0.26, 0.86, 0.85, 16), at(0, -0.1, 0.8), SPRUCE);
    g.put(ball(0.4, 12, 8), on(at(0, 0.08, 0.95), scaled(1, 0.3, 1.5)), { dye: [0.9, 0.3, 0.3], gloss: 0.7 });
  });
  const ear = yield* make((g) =>
    g.put(
      bent(ball(1, 16, 10), (x, y, z) => [x * 0.26, y * 1.05 - 0.95, z * 0.66 * (1.15 - 0.3 * y)]),
      at(0, 0, 0),
      TEAL,
    ),
  );
  const paw = yield* make((g) => {
    g.put(pill(0.36, 1.7, 12, 0.46), at(0, 0.35, 0), SPRUCE);
    g.put(ball(0.56, 14, 9), on(at(0, 0.3, 0.14), scaled(1, 0.62, 1.25)), TEAL);
  });
  const tail = yield* make((g) => {
    // wound like the lowest string
    const wire = Array.from({ length: 34 }, (_, i) => {
      const t = i / 33;
      return [0.2 * sin(t * 34) * (1 - t * 0.3), 2.3 * t, 0.2 * cos(t * 34) * (1 - t * 0.3)];
    });
    g.put(tube(wire, 0.07, 5), at(0, 0, 0), BRASS).put(ball(0.22, 12, 8), at(0, 2.4, 0), TEAL);
  });

  return {
    botch(
      put,
      m,
      {
        turn = 0,
        nod = 0,
        tip = 0,
        lean = 0,
        up = 0,
        left = [-2.6, 2, 1.4],
        right = [2.6, 2, 1.4],
        ...face
      } = {},
    ) {
      // prettier-ignore
      const b = on(m, at(0, up, 0), spin(0, 0, lean));
      for (const s of [-1, 1]) put(leg, on(m, at(s * 0.85, 0, 0)));
      put(torso, b);
      const h = on(b, at(0, 7.4, 0.1), spin(nod, turn, tip));
      put(head, h);
      eyes(put, h, face, { glow: 0.35, dim: false });
      arm(put, b, [-1.62, 4.25, 0.1], left, [-0.8, -0.7, -0.4]);
      arm(put, b, [1.62, 4.25, 0.1], right, [0.8, -0.7, -0.4]);
      return h;
    },
    fetch(
      put,
      m,
      {
        turn = 0,
        nod = 0,
        tip = 0,
        howl = 0,
        wag = 0,
        flap = 0,
        up = 0,
        sit = 0,
        paws = [],
        legs = [0, 0, 0, 0],
        ...face
      } = {},
    ) {
      // prettier-ignore
      const b = on(m, at(0, 2.75 + up - sit * 0.6, 0), spin(-sit * 0.75, 0, 0));
      put(body, b);
      const h = on(b, at(0, 2.75, 2.7), spin(sit * 0.75, 0, 0), spin(nod - howl * 0.75, turn, tip));
      put(dogHead, h);
      put(jaw, on(h, at(0, -1.0, 0.9), spin(0.12 + howl * 0.55, 0, 0)));
      put(ear, on(h, at(-1.62, 0.95, -0.1), spin(0, 0, -0.35 - flap)));
      put(ear, on(h, at(1.6, 1.0, -0.1), spin(0, 0, 2.5 + flap * 0.4), scaled(1, 0.8, 1)));
      eyes(
        put,
        h,
        { k: 0.62, far: 0.62, z: 1.72, ...face, y: (face.y ?? 0) + 0.7 },
        { glow: 0.35, dim: false },
      );
      for (const [i, [x, z]] of [
        [-0.82, 1.35],
        [0.82, 1.35],
        [-0.86, -1.6],
        [0.86, -1.6],
      ].entries()) {
        // prettier-ignore
        if (paws[i]) {
          const from = moved(b, [x, -0.5, z]),
            to = paws[i],
            l = hypot(...to.map((v, k) => v - from[k]));
          put(paw, on(towards(to, from), scaled(1, l / 2.05, 1)));
          continue;
        }
        const low = i > 1 ? sit : 0;
        put(paw, on(m, at(x * (1 + low * 0.35), up * 0.4, z + low * 1.0), spin(legs[i] - low * 1.0, 0, 0)));
      }
      put(tail, on(b, at(0, 0.7, -2.3), spin(-0.75 - 0.2 * Math.abs(wag), 0, wag * 0.6)));
      return h;
    },
  };
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// how far in front the belly is at that place
function sqrtZ(line, x, y) {
  let i = 0;
  while (i < line.length - 2 && line[i + 1][1] > y) i++;
  const [a, b] = [line[i], line[i + 1]],
    r = mix(a[0], b[0], clip((a[1] - y) / (a[1] - b[1] || 1)));
  return Math.sqrt(max(0, r * r - x * x)) * 0.84;
}
export { X, Y, Z, box };
