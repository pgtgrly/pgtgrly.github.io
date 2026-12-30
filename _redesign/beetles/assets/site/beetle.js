/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The big one. Sixteen long from the head to the tail, and all of it moves as it does in a real one: the cases are lifted at
// the seam first and then swing out, the wings unfold twice, the feelers are never quite still.
//
//   const b = beetle(shop);
//   b.put(place, { open, spread, unfold, beat, blur, stand, feel, bow, hue, t });
import { gather, grid, ball, tube, pod, at, on, turn, tilt, roll, scaled, towards, unit, minus, SHELL, PAINT } from './forms.js'; // prettier-ignore
import { wingCase, skin, FRONT } from './shell.js';
import { sin, cos, PI, mix, ease, clip, max, min, hypot } from './paintbox.js';

export const GREEN = 0.4; // where in the row of colours the shell begins
const HINGE = [2.1, 1.1, FRONT + 0.4],
  ROOT = [1.75, 1.5, -2.9],
  HIPS = [
    [2.3, -1.2, -6.2],
    [2.7, -1.3, -2.2],
    [2.6, -1.2, 1.4],
  ],
  STAND = [
    [5.2, -3.6, -9.6],
    [7.4, -3.6, -2.6],
    [6.4, -3.6, 6.6],
  ],
  FLY = [
    [4.4, -2.6, -9.4],
    [6.6, -4.4, -0.6],
    [4.6, -4.6, 6.4],
  ];
const HORN = { kind: PAINT, dye: [0.14, 0.07, 0.07], gloss: 0.9 };

export function beetle(shop) {
  const make = (build, how) => {
    const g = gather();
    build(g);
    return shop.build(g.done(), how);
  };
  const cases = [-1, 1].map((side) => {
    const { top, inner } = wingCase(side);
    return {
      top: shop.build(
        gather()
          .put(top, at(0, 0, 0), {
            kind: SHELL,
            hue: GREEN,
            // a broad stripe along each of them has thicker layers: copper in the green
            dye: [0.5, 0.5, 0.5],
          })
          .done(),
        { kind: 'back' },
      ),
      inner: shop.build(
        gather()
          .put(inner, at(0, 0, 0), { kind: SHELL, hue: 0.74, gloss: 0.6, more: 0.12, shade: 0.75 })
          .done(),
        { both: true },
      ),
    };
  });
  const fore = make((g) => {
    // the shield behind the head
    const w = (v) => (v < 0.06 ? 2.7 * Math.sqrt(v / 0.06) : v > 0.95 ? 4.0 * Math.sqrt(max(0, (1 - v) / 0.05)) : mix(2.7, 4.0, ((v - 0.06) / 0.89) ** 0.7)); // prettier-ignore
    const h = (v) => (v < 0.06 ? 1.75 * Math.sqrt(v / 0.06) : v > 0.95 ? 2.3 * Math.sqrt(max(0, (1 - v) / 0.05)) : mix(1.75, 2.35, sin(((v - 0.06) / 0.89) * PI * 0.62)) - 0.1 * Math.exp(-(((v - 0.11) / 0.04) ** 2)) - 0.1 * Math.exp(-(((v - 0.9) / 0.03) ** 2))); // prettier-ignore
    g.put(pod(44, 30, -8.5, -3.95, w, h, (v) => h(v) * 0.85, { edge: 0.88, skin: (u, v) => [u * 9, v * 3] }), at(0, 0, 0), { kind: SHELL, hue: GREEN + 0.03, gloss: 0.9, more: 0.34 }); // prettier-ignore
    // the head, with a flat plate in front
    const hw = (v) => 1.95 * max(0, 1 - Math.abs((v - 0.62) / 0.62) ** 2.6) ** 0.5 + 0.16 * Math.exp(-(((v - 0.16) / 0.1) ** 2)), // prettier-ignore
      hh = (v) => 1.25 * max(0, 1 - Math.abs((v - 0.7) / 0.7) ** 2) ** 0.55 * mix(0.55, 1, ease(v * 1.8));
    g.put(pod(28, 20, -10.9, -7.6, hw, hh, (v) => hh(v) * 0.8, { edge: 0.85, skin: (u, v) => [u * 5, v * 2] }), at(0, 0.05, 0), { kind: SHELL, hue: GREEN + 0.08, gloss: 0.9, more: 0.3 }); // prettier-ignore
    for (const s of [-1, 1]) {
      g.put(ball(0.66, 18, 12), on(at(s * 1.78, 0.32, -8.95), scaled(0.86, 1, 1.1)), { kind: SHELL, hue: 0.9, gloss: 1, more: 0.5, shade: 0.55, tile: [9, 6] }); // prettier-ignore
      // jaws
      const jaw = Array.from({ length: 9 }, (_, i) => [s * (0.75 + 0.35 * sin((i / 8) * PI) - 0.5 * (i / 8) ** 2), -0.15, -10.4 - 0.95 * (i / 8)]); // prettier-ignore
      g.put(
        tube(jaw, (v) => 0.24 * (1 - v * 0.75), 8, { flat: 0.7 }),
        at(0, 0, 0),
        { ...HORN, dye: [0.35, 0.12, 0.08] },
      );
    }
  });
  const body = make((g) => {
    // what is under the shield and the cases
    const under = (v) => max(0, 1 - Math.abs(v * 2 - 1) ** 2.4) ** 0.5;
    g.put(pod(30, 14, -7.6, 1.8, (v) => 3.3 * under(v), (v) => 0.9 * under(v), (v) => 2.5 * under(v), { skin: (u, v) => [u * 8, v * 5] }), at(0, 0, 0), { kind: SHELL, hue: 0.7, gloss: 0.7, more: 0.35 }); // prettier-ignore
    // the hind body: rings that slide into each other
    const ring = (v) => {
      const q = v * 7.2,
        f = q % 1;
      return under(mix(0.12, 1, v)) * (1 + 0.055 * (1 - f) - 0.05 * Math.exp(-(((f - 0.97) / 0.05) ** 2)));
    };
    g.put(pod(36, 58, -4, 7.0, (v) => 3.55 * ring(v), (v) => 1.35 * ring(v), (v) => 2.35 * ring(v), { edge: 0.94, skin: (u, v) => [u * 10, v * 6] }), at(0, 0.05, 0), { kind: SHELL, hue: 0.1, gloss: 0.9, more: 0.1, shade: 0.72, dye: (x, y, z) => { const f = ((z + 4) / 11) * 7.2 % 1; return [0.44 + 0.5 * Math.exp(-(((f - 0.93) / 0.16) ** 2)) + 0.08 * cos(x * 0.8), 0.5, 0.5]; } }); // prettier-ignore
    // the little shield between the cases
    const [, top] = skin(0.03, 0);
    g.put(
      grid(
        12,
        10,
        (u, v) => {
          const x = (u * 2 - 1) * 0.78 * (1 - v ** 1.7) ** 0.8;
          return [
            x,
            top + 0.2 - 0.32 * v - 0.12 * (u * 2 - 1) ** 2 - (u === 0 || u === 1 ? 0.25 : 0),
            -4.3 + v * 1.7,
          ];
        },
        { flip: false },
      ),
      at(0, 0, 0),
      { kind: SHELL, hue: 0.62, gloss: 1, more: 0.1 },
    );
  });

  /* ---- legs: one long is 1, from the joint upwards ---- */
  const thigh = make((g) => {
      const line = (v) => 0.5 + 0.35 * sin(PI * v ** 0.8);
      g.put(tube(way(12, (v) => [0, v, 0]), (v) => line(v) * 0.62 * endsOf(v), 12, { flat: 0.72 }), at(0, 0, 0), { kind: SHELL, hue: 0.5, gloss: 0.9, more: 0.25, tile: [3, 5] }); // prettier-ignore
      g.put(ball(0.3, 12, 8), on(at(0, 1, 0), scaled(1, 0.1, 1)), HORN);
    }),
    shin = make((g) => {
      g.put(tube(way(12, (v) => [0.1 * sin(PI * v), v, 0]), (v) => (0.24 + 0.24 * v) * endsOf(v), 10, { flat: 0.62 }), at(0, 0, 0), { kind: SHELL, hue: 0.72, gloss: 0.8, more: 0.25, tile: [3, 5] }); // prettier-ignore
      for (const [y, x] of [[0.45, 0.42], [0.7, 0.55], [0.96, 0.62]]) g.put(tube([[0.1, y, 0], [x * 0.8, y + 0.045, 0], [x, y + 0.1, 0]], (v) => 0.13 * (1 - v * 0.9), 6, { up: [0, 0, 1] }), at(0, 0, 0), HORN); // prettier-ignore
    }),
    foot = make((g) => {
      for (let i = 0; i < 5; i++) g.put(ball(1, 10, 7), on(at(0, 0.09 + i * 0.185, 0), scaled(0.24 - i * 0.018, 0.115, 0.2)), { kind: SHELL, hue: 0.6, gloss: 0.8 }); // prettier-ignore
      for (const s of [-1, 1]) g.put(tube(way(7, (v) => [s * 0.34 * sin(v * 2), 0.95 + 0.17 * v, 0.24 * v * v]), (v) => 0.075 * (1 - v * 0.8), 6), at(0, 0, 0), HORN); // prettier-ignore
    });
  /* ---- feelers ---- */
  const stem = make((g) => {
      g.put(tube(way(10, (v) => [0.18 * sin(v * PI), v, 0]), (v) => mix(0.17, 0.21, v) * endsOf(v), 9), at(0, 0, 0), { kind: SHELL, hue: 0.72, gloss: 0.9 }); // prettier-ignore
    }),
    fans = [-1, 1].map((s) =>
      make((g) => {
        for (let i = 0; i < 6; i++) g.put(ball(1, 10, 7), on(at(0, 0.2 + i * 0.3, 0), scaled(0.15 + 0.012 * i, 0.17, 0.15)), { kind: SHELL, hue: 0.7, gloss: 0.9 }); // prettier-ignore
        // seven leaves that open like a fan
        for (let i = 0; i < 7; i++) {
          const a = mix(-0.5, 0.72, i / 6);
          g.put(ball(1, 12, 9), on(scaled(s, 1, 1), at(0, 1.95 + i * 0.06, 0), roll(-a), at(0, 0.85, 0), scaled(0.17, 0.95 - 0.09 * Math.abs(i - 3), 0.32)), { kind: SHELL, hue: mix(0.6, 0.8, i / 6), gloss: 0.8, more: 0.2, tile: [3, 3] }); // prettier-ignore
        }
      }),
    );

  function leg(m, side, hip, to, own) {
    const A = [hip[0] * side, hip[1], hip[2]],
      B = [to[0] * side, to[1], to[2]],
      l1 = 4.0,
      l2 = 4.2,
      gap = minus(B, A),
      d = min(l1 + l2 - 0.05, hypot(...gap)),
      dir = unit(gap),
      out = Math.sqrt(max(0, l1 * l1 - ((d * d + l1 * l1 - l2 * l2) / (2 * d)) ** 2)),
      along = (d * d + l1 * l1 - l2 * l2) / (2 * d),
      up = unit([side * 0.5, 1, 0]),
      k = up[0] * dir[0] + up[1] * dir[1] + up[2] * dir[2],
      away = unit(up.map((v, i) => v - dir[i] * k)),
      knee = A.map((v, i) => v + dir[i] * along + away[i] * out),
      ankle = A.map((v, i) => v + dir[i] * d);
    shop.put(thigh, on(m, towards(A, knee)), own);
    shop.put(shin, on(m, towards(knee, ankle, 0.9, [dir[2], 0, -dir[0]])), own);
    const toe = [
      ankle[0] + side * 1.3,
      ankle[1] - 0.25,
      ankle[2] + (hip[2] < -4 ? -1.7 : hip[2] > 0 ? 1.7 : 0.4),
    ];
    shop.put(foot, on(m, towards(ankle, toe, 1.5)), own);
  }
  return {
    // open: the cases, 0 closed, 1 as in flight. unfold, spread: the wings. beat: how far up they are (radians), blur: how many
    // pictures of them lie over each other. stand: 1 on its feet, 0 in the air. feel: where the feelers are
    put(
      m,
      {
        open = 0,
        spread = 0,
        unfold = 0,
        beat = 0,
        blur = 0,
        stand = 1,
        feel = [0, 0],
        walk = null,
        hue = 0,
        t = 0,
        lift = 0,
        bow = 0,
        legs = true,
      },
    ) {
      // prettier-ignore
      const own = [1, 0, hue, 0];
      shop.put(body, m, own);
      // the head can be tucked in so far that nobody sees it from behind
      const front = bow ? on(m, at(0, -1.7 * bow, -4), tilt(-0.75 * bow), at(0, 0, 4)) : m;
      shop.put(fore, front, own);
      const k1 = ease(open * 1.7),
        k2 = ease((open - 0.22) / 0.78);
      cases.forEach(({ top, inner }, i) => {
        const side = i ? 1 : -1,
          h = [HINGE[0] * side, HINGE[1], HINGE[2]],
          q = on(m, at(...h), turn(side * 1.12 * k2), tilt(-0.62 * k2 - 0.10 * k1 - lift), roll(-side * (0.62 * k1 + 0.1 * k2 + lift * 1.3)), at(-h[0], -h[1], -h[2])); // prettier-ignore
        shop.put(top, q, own);
        shop.put(inner, q, own);
      });
      if (legs)
        HIPS.forEach((hip, i) => {
          for (const side of [-1, 1]) {
            const to = STAND[i].map((v, j) => mix(FLY[i][j], v, stand));
            if (walk) {
              const p = t * walk + (i + (side > 0 ? 0 : 1)) * PI;
              to[2] += 1.1 * cos(p);
              to[1] += 0.8 * max(0, sin(p));
            } else to[1] += (1 - stand) * 0.25 * sin(t * 2.1 + i * 2 + side);
            leg(m, side, hip, to, own);
          }
        });
      for (const side of [-1, 1]) {
        const a = feel[side > 0 ? 1 : 0] + 0.1 * sin(t * 1.3 + side) + 0.05 * sin(t * 3.7 + side * 2),
          b = on(front, at(side * 1.15, 0.75, -10.0), roll(-side * (0.75 + a * 0.4)), tilt(-0.75 + a * 0.5));
        shop.put(stem, on(b, scaled(1, 2.0, 1)), own);
        shop.put(fans[side > 0 ? 1 : 0], on(b, at(0, 1.95, 0), roll(-side * (0.35 + 0.3 * a)), tilt(0.35 - a * 0.5)), own); // prettier-ignore
      }
      if (open > 0.05) {
        const n = blur > 0.02 ? (blur > 0.6 ? 5 : 3) : 1;
        for (const side of [-1, 1]) {
          const root = on(m, at(ROOT[0] * side, ROOT[1], ROOT[2]), roll(side * 0.1), scaled(side, 1, 1));
          for (let i = 0; i < n; i++) {
            const off = n > 1 ? (i / (n - 1) - 0.5) * 2 : 0;
            shop.wing(root, [unfold, spread, beat + off * 0.8 * blur, n > 1 ? (1.15 - 0.55 * Math.abs(off)) / (n * 0.52) : 1]); // prettier-ignore
          }
        }
      }
    },
    // where something is that sits on it
    top: (z) => skin(clip((z - FRONT) / 11.6), 0)[1],
  };
}
const way = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
const endsOf = (v) => Math.sqrt(max(0.02, 1 - Math.abs(v * 2 - 1) ** 7));
