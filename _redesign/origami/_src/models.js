/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How each model is folded: the instructions, one step after another. Fetch and Botch have theirs in cast.js.
import { bake, pose } from './bake.js';
import { Sheet, app, inside } from './fold.js';
import { CAST } from './cast.js';

/* the instructions. Corners of the paper: T top, L left, B bottom, R right (with the front showing) */
const T = [0, 0.999],
  B = [0, -0.999],
  L = [-0.999, 0],
  R = [0.999, 0];
const RECIPES = {
  crane() {
    const s = new Sheet(1),
      k = 0.41421356 / 1.41421356,
      K = [k, -k],
      J = [-k, -k],
      O = [0, 0],
      tip = [0, -1];
    s.step(
      (o) =>
        o.fold(T, [-1, 0], [1, 0], -1).fold(R, O, [0.5, -0.5], 1, 'in').fold(L, O, [-0.5, -0.5], 1, 'in'),
      true,
    ); // the square base
    s.step(
      (o) => o.fold([0.495, -0.5], tip, K, 1).fold([-0.495, -0.5], tip, J, 1).fold(B, J, K, 1, 'keep'),
      true,
    ); // one petal
    s.step(
      (o) => o.fold([0.495, 0.5], tip, K, -1).fold([-0.495, 0.5], tip, J, -1).fold(T, J, K, -1, 'keep'),
      true,
    ); // and the other
    s.step((o) => o.fold(R, [0, -0.13], [0.285, -0.302], 1, 'in'), true).step(
      (o) => o.fold(L, [0, -0.13], [-0.285, -0.302], 1, 'in'),
      true,
    ); // neck and tail
    s.step((o) => {
      const g = o.f.find((h) => inside(h.P, R)),
        n = app(g.M, [1, 0]),
        m = app(g.M, [0.8, 0]),
        d = [n[0] - m[0], n[1] - m[1]];
      const p = app(g.M, [0.74, 0]),
        q = [d[1] + d[0] * 0.55, -d[0] + d[1] * 0.55];
      o.fold(R, p, [p[0] + q[0], p[1] + q[1]], 1, 'in');
    }, true); // head
    return s.step((o) => {
      for (const [y, a] of [
        [0.28, 7],
        [0.17, 8],
        [0.07, 9],
        [-0.02, 10],
        [-0.12, 70],
      ])
        o.fold(B, [-1, y], [1, y], 1, 'over', a, 'wing').fold(T, [-1, y], [1, y], -1, 'over', a, 'wing');
    });
  }, // wings
  fox() {
    const s = new Sheet(-1);
    s.step((o) => o.fold(T, [-1, 0], [1, 0], 1))
      .step((o) => o.fold(L, [0, 0], [0.5, -0.5], 1))
      .step((o) => o.fold(R, [0, 0], [-0.5, -0.5], 1)); // a triangle, its corners brought down
    s.step((o) => o.fold(L, [0.5, -0.5], [0, -0.33], 1)).step((o) => o.fold(R, [-0.5, -0.5], [0, -0.33], 1)); // and up again: ears
    s.step((o) => o.fold([0.02, 0.03], [-1, -0.2], [1, -0.2], -1)).step((o) =>
      o.fold(T, [-1, -0.87], [1, -0.87], 1),
    );
    return s.step((o) =>
      o
        .fold(L, [0.34, -0.44], [0.2, 0.2], 1, 'over', 26, 'right')
        .fold(R, [-0.34, -0.44], [-0.2, 0.2], 1, 'over', 26, 'left')
        .beyond([0.4, -0.5], [0.02, -1], [0.02, 1], -1, 'over', 15)
        .beyond([-0.4, -0.5], [-0.02, -1], [-0.02, 1], -1, 'over', 15),
    );
  },
  boat() {
    const s = new Sheet(1);
    s.step((o) => o.fold(B, [-1, -0.56], [1, -0.56], 1))
      .step((o) => o.beyond([0, -0.5], [-1, -0.28], [1, -0.28], 1))
      .step((o) => o.fold(T, [-1, 0], [1, 0], -1));
    return s
      .step((o) => o.fold(T, [-1, -0.19], [1, -0.13], -1))
      .step((o) => o.fold(T, [-0.02, -1], [0.02, 1], 1, 'over', 14, 'sail'));
  },
  frog() {
    const h = Math.SQRT1_2,
      s = new Sheet(-1, 45),
      both = (f) => {
        for (const q of [1, -1]) f((x, y) => [x * q, y - h]);
      },
      way = (P, x, y, deg) => {
        const a = (deg * Math.PI) / 180;
        return [P(x, y), P(x + Math.cos(a), y + Math.sin(a))];
      };
    s.step((o) => o.beyond([0, 0.5], [-1, 0], [1, 0], 1)).step(
      (o) => both((P) => o.beyond(P(h, h), P(0, h), P(h, 0), 1, 'in')),
      true,
    ); // a triangle with four free corners
    s.step((o) =>
      both((P) => {
        const q = P(h - 0.02, 0.008);
        o.fold(o.at(q), ...way(P, 0, 0, 33), 1);
      }),
    ); // front legs
    s.step((o) =>
      both((P) => {
        const q = P(h - 0.02, 0.008);
        o.fold(o.at(q), ...way(P, 0.47, 0, 112), 1);
      }),
    ); // back legs, knees
    s.step((o) =>
      both((P) => {
        const q = P(0.3, 0.56);
        o.fold(o.at(q), ...way(P, 0.28, 0.43, 38), 1);
      }),
    ); // front feet
    s.step((o) => o.beyond([0, 0], [-1, -0.13], [1, -0.13], -1)); // a blunt nose
    return s.step((o) => {
      for (const [x, a] of [
        [0.3, 16],
        [0.16, 12],
        [0.03, 9],
      ])
        both((P) => o.beyond(P(1, 0), P(x, 0), P(x, 1), -1, 'over', a, 'back'));
    });
  },
  bomb() {
    const s = new Sheet(-1),
      k = Math.tan(Math.PI / 10),
      c = -0.45,
      r = (1 - c) * k * Math.cos(Math.PI / 10),
      top = c + r,
      cut = (o, d) => {
        const a = (d * Math.PI) / 180,
          x = Math.cos(a),
          y = Math.sin(a),
          p = [x * r, c + y * r];
        o.beyond([x, c + y], p, [p[0] - y, p[1] + x], -1);
      };
    s.step((o) => o.beyond([1, 0], T, [k, 0], -1).beyond([-1, 0], T, [-k, 0], -1))
      .step((o) => [-12, 192, -90].forEach((d) => cut(o, d)))
      .step((o) => [-37, -63, -117, -143].forEach((d) => cut(o, d)))
      .step((o) => o.beyond([0, 0.9], [-1, top], [1, top], -1))
      .step((o) => [44, 136, 67, 113].forEach((d) => cut(o, d)));
    s.step((o) => o.fold([0, 0.9], [-1, top - 0.15], [1, top - 0.15], -1));
    s.step((o) => o.fold(T, [0, top + 0.3], [0.9, top + 0.3 + 0.46], 1));
    return s.step((o) => {
      for (const [x, a] of [
        [0.3, 15],
        [0.19, 13],
        [0.07, 11],
      ])
        for (const q of [1, -1]) o.beyond([q, 0], [q * x, 0], [q * x, 1], -1, 'over', a, 'round');
    });
  },
  penguin() {
    const s = new Sheet(1),
      side = (f) => {
        for (const q of [1, -1]) f((x, y) => [x * q, y], q);
      },
      A = [0.45, 0.55],
      D = [0.55, -0.5];
    s.step((o) => o.beyond([0, 0.9], [-1, 0.6], [1, 0.6], 1)).step((o) =>
      side((P) => o.beyond(P(0.42, 0.62), P(0.28, 0.6), P(0.45, 0.55), -1)),
    ); // the head
    s.step((o) => {
      o.beyond([0.99, 0], [0.84, 1], [0.87, -1], 1);
      o.beyond([-0.99, 0], [-0.78, 1], [-0.81, -1], 1);
    }); // the coat
    s.step((o) => side((P, q) => q > 0 && o.beyond([P(1, 0)[0], 0], P(...A), P(...D), 1))).step((o) =>
      side((P, q) => q < 0 && o.beyond([P(1, 0)[0], 0], P(...A), P(...D), 1)),
    );
    s.step((o) => o.beyond([0, -0.9], [-1, -0.7], [1, -0.7], -1)); // and it can stand
    return s.step((o) => {
      side((P, q) => o.fold(o.at(P(0.42, -0.1)), P(...A), P(...D), 1, 'over', 14, q > 0 ? 'right' : 'left'));
      for (const [x, a] of [
        [0.36, 13],
        [0.22, 11],
        [0.07, 8],
      ])
        side((P) => o.beyond([P(1, 0)[0], 0], P(x, 0), P(x, 1), -1, 'over', a, 'round'));
    });
  },
  // the picture frame everybody has folded once: corners to the middle, and their tips out again
  frame() {
    const s = new Sheet(-1),
      sides = (f) =>
        [
          [1, 0],
          [0, 1],
          [-1, 0],
          [0, -1],
        ].forEach(([x, y]) =>
          f((far) => [
            [x * 0.99, y * 0.99],
            [x * far - y, y * far + x],
            [x * far + y, y * far - x],
          ]),
        );
    s.step((o) => sides((at) => o.beyond(...at(0.5), 1)));
    s.step((o) =>
      sides((at) => {
        const [[x, y], ...line] = at(0.35);
        o.fold(o.at([x * 0.02, y * 0.02]), ...line, 1);
      }),
    );
    return s.step((o) => sides((at) => o.beyond(...at(0.51), 1, 'over', 26, 'petal')));
  },
};

// the middle of a model, so that it turns about it
const middle = (X) =>
  [0, 1, 2].map((i) => {
    let lo = 9,
      hi = -9;
    for (let j = i; j < X.length; j += 3) {
      lo = Math.min(lo, X[j]);
      hi = Math.max(hi, X[j]);
    }
    return (lo + hi) / 2;
  });
export const make = (name) => {
  const m = bake((RECIPES[name] ?? CAST[name])());
  m.name = name;
  m.mid = Array.from({ length: m.steps }, (_, k) => middle(pose(m, k, 0)));
  const X = pose(m, m.steps - 1, 1),
    top = m.V.findIndex(([x, y]) => Math.abs(x) < 1e-4 && y > 0.999);
  m.mid.push(middle(X));
  m.tip = [...X.slice(top * 3, top * 3 + 3)]; // where the top corner of the paper ends up: on the bomb, the end of the fuse
  return m;
};
