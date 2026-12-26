/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The capitals themselves: how wide each is, and how it is put together from the strokes in hand.js. Height 1, y goes down.
// A game may spell any word it likes with them, so the alphabet is whole.

// the leg that R and K kick out
const leg = (X, go, c) =>
  go(() => {
    c.moveTo(X(0.24), 0.505);
    c.bezierCurveTo(X(0.42), 0.5, X(0.4), 0.74, X(0.48), 0.87);
    c.bezierCurveTo(X(0.57), 1.05, X(0.78), 1.06, X(0.93), 0.93);
    c.lineTo(X(0.905), 0.905);
    c.bezierCurveTo(X(0.79), 0.985, X(0.73), 0.9, X(0.69), 0.77);
    c.bezierCurveTo(X(0.63), 0.56, X(0.52), 0.5, X(0.38), 0.495);
  });
// an arm that ends in a beak: along the top (way -1) or along the foot (way 1)
const arm = (X, go, c, from, to, way) =>
  go(() => {
    const y = (v) => (way < 0 ? v : 1 - v);
    c.moveTo(X(from), y(-0.01));
    c.lineTo(X(to - 0.03), y(-0.01));
    c.lineTo(X(to + 0.02), y(0.235));
    c.quadraticCurveTo(X(to - 0.05), y(0.07), X(to - 0.2), y(0.062));
    c.lineTo(X(from), y(0.05));
  });
// O, and Q before its tail
const ring = (X, go, c, T) => {
  for (const s of [-1, 1])
    go(() => {
      const m = X(0.46),
        o = m + s * X(0.44),
        i = o - s * T * 1.24;
      c.moveTo(m, -0.025);
      c.bezierCurveTo(m + s * X(0.28), -0.025, o, 0.2, o, 0.5);
      c.bezierCurveTo(o, 0.8, m + s * X(0.28), 1.025, m, 1.025);
      c.lineTo(m, 0.985);
      c.bezierCurveTo(m + s * X(0.14), 0.985, i, 0.8, i, 0.535);
      c.lineTo(i - s * T * 0.17, 0.5);
      c.lineTo(i, 0.465);
      c.bezierCurveTo(i, 0.2, m + s * X(0.14), 0.015, m, 0.015);
    });
};

export const CAPITALS = {
  A: [
    0.88,
    ({ X, go, stem, foot, T }, c) => {
      stem(0.64, T, 0.0, 1, [0.0, 0.05, 0.07, 0.085]);
      go(() => {
        c.moveTo(X(0.64), -0.01);
        c.bezierCurveTo(X(0.34), 0.02, X(0.17), 0.4, X(0.13), 0.97);
        c.lineTo(X(0.13) + T * 0.62, 0.97);
        c.bezierCurveTo(X(0.13) + T * 0.62, 0.55, X(0.4), 0.12, X(0.64), 0.055);
      });
      foot(0.13, 1, 1, 0.075, T * 0.62 + 0.075);
      go(() => {
        c.moveTo(X(0.64), -0.01);
        c.lineTo(X(0.2), -0.01);
        c.bezierCurveTo(X(0.06), -0.01, X(0.05), 0.1, X(0.09), 0.165);
        c.bezierCurveTo(X(0.12), 0.2, X(0.19), 0.185, X(0.185), 0.125);
        c.bezierCurveTo(X(0.18), 0.09, X(0.14), 0.075, X(0.17), 0.04);
        c.quadraticCurveTo(X(0.19), 0.026, X(0.25), 0.026);
        c.lineTo(X(0.64), 0.026);
      });
      go(() => {
        c.moveTo(X(0.22), 0.575);
        c.quadraticCurveTo(X(0.33), 0.6, X(0.43), 0.665);
        c.quadraticCurveTo(X(0.53), 0.6, X(0.64), 0.575);
        c.lineTo(X(0.64), 0.612);
        c.quadraticCurveTo(X(0.54), 0.645, X(0.43), 0.73);
        c.quadraticCurveTo(X(0.31), 0.64, X(0.21), 0.612);
      });
    },
  ],
  B: [
    0.78,
    ({ stem, bowl, T }) => {
      stem(0.21, T, 0, 1, [0.085, 0, 0.085, 0]);
      bowl(0.21, -0.008, 0.5, 0.42, T * 1.02);
      bowl(0.21, 0.47, 1.008, 0.52, T * 1.14);
    },
  ],
  C: [
    0.84,
    ({ X, go, moon, drop, T }) => {
      moon(0.47, 0.43, T * 1.22);
      drop(0.835, 0.055, 0.235);
      drop(0.86, 0.925, 0.16, -1);
    },
  ],
  D: [
    0.86,
    ({ stem, bowl, T }) => {
      stem(0.2, T, 0, 1, [0.085, 0, 0.085, 0]);
      bowl(0.2, -0.008, 1.008, 0.62, T * 1.24);
    },
  ],
  E: [
    0.82,
    ({ X, go, moon, drop, T }, c) => {
      moon(0.47, 0.43, T * 1.22);
      drop(0.835, 0.055, 0.2);
      drop(0.86, 0.925, 0.16, -1);
      go(() => {
        c.moveTo(X(0.2), 0.478);
        c.quadraticCurveTo(X(0.45), 0.47, X(0.66), 0.455);
        c.quadraticCurveTo(X(0.74), 0.44, X(0.77), 0.39);
        c.quadraticCurveTo(X(0.8), 0.5, X(0.77), 0.6);
        c.quadraticCurveTo(X(0.73), 0.545, X(0.66), 0.53);
        c.quadraticCurveTo(X(0.45), 0.515, X(0.2), 0.522);
      });
    },
  ],
  F: [
    0.74,
    ({ X, go, stem, T }, c) => {
      stem(0.22, T, 0, 1, [0.085, 0, 0.085, 0.085]);
      arm(X, go, c, 0.22, 0.7, -1);
      go(() => {
        c.moveTo(X(0.22), 0.462);
        c.quadraticCurveTo(X(0.4), 0.46, X(0.5), 0.45);
        c.quadraticCurveTo(X(0.57), 0.435, X(0.59), 0.385);
        c.quadraticCurveTo(X(0.63), 0.49, X(0.59), 0.6);
        c.quadraticCurveTo(X(0.57), 0.545, X(0.5), 0.53);
        c.quadraticCurveTo(X(0.4), 0.52, X(0.22), 0.518);
      });
    },
  ],
  G: [
    0.9,
    ({ X, go, moon, stem, drop, T }) => {
      moon(0.47, 0.43, T * 1.22);
      stem(0.755, T * 0.9, 0.53, 0.93, [0.075, 0.07, 0, 0], 0.6);
      drop(0.835, 0.055, 0.235);
    },
  ],
  H: [
    0.86,
    ({ X, go, stem, T }, c) => {
      stem(0.2, T, 0, 1, [0.085, 0.05, 0.085, 0.06]);
      go(() => {
        const r = X(0.8);
        c.moveTo(X(0.2), 0.47);
        c.bezierCurveTo(X(0.42), 0.34, r, 0.34, r, 0.68);
        c.bezierCurveTo(r, 0.88, X(0.72), 1.02, X(0.54), 1.08);
        c.lineTo(X(0.53), 1.05);
        c.bezierCurveTo(X(0.62), 0.98, r - T * 1.14, 0.86, r - T * 1.14, 0.7);
        c.bezierCurveTo(r - T * 1.14, 0.5, X(0.42), 0.45, X(0.2), 0.52);
      });
    },
  ],
  I: [0.38, ({ stem, T }) => stem(0.19, T, 0, 1, [0.085, 0.085, 0.085, 0.085])],
  J: [
    0.46,
    ({ X, go, stem, T }, c) => {
      stem(0.28, T, 0, 0.78, [0.085, 0.085, 0, 0], 0.6);
      go(() => {
        const a = X(0.28);
        c.moveTo(a + T / 2, 0.7);
        c.bezierCurveTo(a + T / 2, 0.98, X(0.16), 1.1, X(0.0), 1.07);
        c.lineTo(X(0.0), 1.04);
        c.bezierCurveTo(X(0.13), 1.03, a - T / 2, 0.93, a - T / 2, 0.7);
      });
    },
  ],
  K: [
    0.86,
    ({ X, go, stem, slant, foot, T }, c) => {
      stem(0.21, T, 0, 1, [0.085, 0.05, 0.085, 0.06]);
      slant(0.7, 0.01, 0.26, 0.54, 0.075, 0.05, 0.03);
      foot(0.7, 0, -1, 0.1, 0.075);
      leg(X, go, c);
    },
  ],
  L: [
    0.72,
    ({ X, go, stem, T }, c) => {
      stem(0.21, T, 0, 1, [0.085, 0.085, 0.085, 0]);
      arm(X, go, c, 0.21, 0.69, 1);
    },
  ],
  M: [
    1.06,
    ({ X, go, stem, T }, c) => {
      stem(0.53, T * 0.92, 0.0, 1, [0, 0, 0.06, 0.06], 0.7);
      for (const s of [-1, 1])
        go(() => {
          const m = X(0.53),
            at = (u) => m + s * X(u),
            o = at(0.49);
          c.moveTo(m, -0.012);
          c.bezierCurveTo(at(0.3), -0.05, o, 0.2, o, 0.54);
          c.bezierCurveTo(o, 0.78, at(0.43), 0.96, at(0.27), 1.05);
          c.lineTo(at(0.26), 1.02);
          c.bezierCurveTo(at(0.34), 0.9, o - s * T * 1.1, 0.74, o - s * T * 1.1, 0.5);
          c.bezierCurveTo(o - s * T * 1.1, 0.22, at(0.2), 0.0, m, 0.045);
        });
    },
  ],
  N: [
    0.92,
    ({ X, go, stem, slant, foot, T }, c) => {
      stem(0.17, 0.068, 0, 1, [0.1, 0, 0.085, 0.085], 0);
      stem(0.77, 0.068, 0, 1, [0.085, 0.085, 0, 0], 0);
      go(() => {
        const a = X(0.17),
          b = X(0.77);
        c.moveTo(a - 0.06, -0.01);
        c.lineTo(a + T * 0.62, -0.01);
        c.bezierCurveTo(a + T * 0.9, 0.3, b - T * 0.18, 0.66, b + 0.034, 0.93);
        c.lineTo(b + 0.034, 1.012);
        c.lineTo(b - T * 0.42, 1.012);
        c.bezierCurveTo(b - T * 1.15, 0.72, a + T * 0.1, 0.36, a - 0.02, 0.06);
      });
    },
  ],
  O: [0.92, ({ X, go, T }, c) => ring(X, go, c, T)],
  P: [
    0.7,
    ({ stem, bowl, T }) => {
      stem(0.21, T, 0, 1, [0.085, 0, 0.085, 0.085]);
      bowl(0.21, -0.008, 0.57, 0.49, T * 1.12);
    },
  ],
  Q: [
    0.92,
    ({ X, go, T }, c) => {
      ring(X, go, c, T);
      go(() => {
        c.moveTo(X(0.36), 0.8);
        c.bezierCurveTo(X(0.58), 0.74, X(0.64), 1.02, X(0.94), 0.99);
        c.lineTo(X(0.945), 1.02);
        c.bezierCurveTo(X(0.72), 1.16, X(0.56), 0.98, X(0.36), 0.84);
      });
    },
  ],
  R: [
    0.86,
    ({ X, go, stem, bowl, T }, c) => {
      stem(0.21, T, 0, 1, [0.085, 0, 0.085, 0.06]);
      bowl(0.21, -0.008, 0.53, 0.46, T * 1.08);
      leg(X, go, c);
    },
  ],
  S: [
    0.74,
    ({ X, go, drop }, c) => {
      go(() => {
        c.moveTo(X(0.63), 0.1);
        c.bezierCurveTo(X(0.5), -0.06, X(0.06), -0.07, X(0.06), 0.25);
        c.bezierCurveTo(X(0.06), 0.51, X(0.5), 0.52, X(0.5), 0.78);
        c.bezierCurveTo(X(0.5), 1.0, X(0.24), 1.02, X(0.09), 0.9);
        c.lineTo(X(0.07), 0.925);
        c.bezierCurveTo(X(0.22), 1.07, X(0.7), 1.07, X(0.7), 0.7);
        c.bezierCurveTo(X(0.7), 0.42, X(0.25), 0.42, X(0.25), 0.19);
        c.bezierCurveTo(X(0.25), -0.01, X(0.46), 0.0, X(0.605), 0.125);
      });
      drop(0.63, 0.07, 0.21);
      drop(0.08, 0.93, 0.18, -1);
    },
  ],
  T: [
    0.8,
    ({ X, go, stem, T }, c) => {
      stem(0.4, T, 0.02, 1, [0, 0, 0.085, 0.085]);
      go(() => {
        c.moveTo(X(0.015), 0.215);
        c.bezierCurveTo(X(0.03), 0.06, X(0.1), -0.03, X(0.21), -0.012);
        c.quadraticCurveTo(X(0.4), 0.045, X(0.59), -0.012);
        c.bezierCurveTo(X(0.7), -0.03, X(0.77), 0.06, X(0.785), 0.215);
        c.bezierCurveTo(X(0.72), 0.1, X(0.66), 0.085, X(0.56), 0.092);
        c.lineTo(X(0.24), 0.092);
        c.bezierCurveTo(X(0.14), 0.085, X(0.08), 0.1, X(0.015), 0.215);
      });
    },
  ],
  U: [
    0.86,
    ({ X, go, stem, foot, T }, c) => {
      stem(0.66, T, 0, 1, [0.085, 0, 0, 0.085]);
      go(() => {
        const a = X(0.18);
        c.moveTo(a - T / 2, 0);
        c.bezierCurveTo(a - T * 0.42, 0.3, a - T / 2, 0.5, a - T / 2, 0.64);
        c.bezierCurveTo(a - T / 2, 0.92, X(0.3), 1.04, X(0.44), 1.015);
        c.bezierCurveTo(X(0.54), 1.0, X(0.62), 0.93, X(0.66), 0.86);
        c.lineTo(X(0.66), 0.8);
        c.bezierCurveTo(X(0.56), 0.93, a + T / 2, 0.98, a + T / 2, 0.62);
        c.bezierCurveTo(a + T / 2, 0.46, a + T * 0.42, 0.3, a + T / 2, 0);
      });
      foot(0.18, 0, -1, T / 2 + 0.075, T / 2 + 0.065);
    },
  ],
  V: [
    0.86,
    ({ X, go, foot, T }, c) => {
      go(() => {
        const a = X(0.17);
        c.moveTo(a - T / 2, 0.0);
        c.bezierCurveTo(a - T * 0.3, 0.42, X(0.36) - T * 0.2, 0.74, X(0.45), 1.02);
        c.lineTo(X(0.45) + 0.055, 1.02);
        c.bezierCurveTo(X(0.62), 0.72, X(0.76), 0.44, X(0.745), 0.02);
        c.lineTo(X(0.745) - 0.058, 0.02);
        c.bezierCurveTo(X(0.7), 0.36, X(0.62), 0.6, X(0.47) + 0.045, 0.82);
        c.bezierCurveTo(X(0.4) + T * 0.25, 0.6, a + T * 0.55, 0.36, a + T / 2, 0.0);
      });
      foot(0.17, 0, -1, T / 2 + 0.075, T / 2 + 0.065);
      foot(0.745, 0, -1, 0.125, 0.065);
    },
  ],
  W: [
    1.24,
    ({ X, go, foot, T }, c) => {
      for (const d of [0, 0.42])
        go(() => {
          const a = X(0.17 + d),
            z = X(d);
          c.moveTo(a - T * 0.46, 0.0);
          c.bezierCurveTo(a - T * 0.3, 0.42, X(0.32) + z - T * 0.2, 0.74, X(0.4) + z, 1.02);
          c.lineTo(X(0.4) + z + 0.05, 1.02);
          c.bezierCurveTo(X(0.54) + z, 0.72, X(0.65) + z, 0.44, X(0.64) + z, 0.02);
          c.lineTo(X(0.64) + z - 0.055, 0.02);
          c.bezierCurveTo(X(0.6) + z, 0.36, X(0.53) + z, 0.6, X(0.42) + z + 0.04, 0.82);
          c.bezierCurveTo(X(0.36) + z + T * 0.24, 0.6, a + T * 0.52, 0.36, a + T * 0.46, 0.0);
        });
      foot(0.17, 0, -1, T / 2 + 0.075, T / 2 + 0.05);
      foot(0.59, 0, -1, T / 2 + 0.05, T / 2 + 0.05);
      foot(1.06, 0, -1, 0.115, 0.065);
    },
  ],
  X: [
    0.86,
    ({ slant, foot, T }) => {
      slant(0.2, 0, 0.67, 1, T * 1.15, T * 1.15);
      slant(0.7, 0, 0.17, 1, 0.065, 0.065);
      foot(0.2, 0, -1, T * 0.55 + 0.07, T * 0.55 + 0.05);
      foot(0.67, 1, 1, T * 0.55 + 0.05, T * 0.55 + 0.07);
      foot(0.7, 0, -1, 0.1, 0.075);
      foot(0.17, 1, 1, 0.075, 0.1);
    },
  ],
  Y: [
    0.84,
    ({ stem, slant, foot, T }) => {
      slant(0.17, 0, 0.42, 0.6, T * 1.05, T * 0.86);
      slant(0.7, 0, 0.46, 0.62, 0.06, 0.07);
      stem(0.42, T * 0.95, 0.5, 1, [0, 0, 0.085, 0.085], 0);
      foot(0.17, 0, -1, T * 0.5 + 0.07, T * 0.5 + 0.055);
      foot(0.7, 0, -1, 0.1, 0.075);
    },
  ],
  Z: [
    0.8,
    ({ X, go, slant, T }, c) => {
      slant(0.63, 0.0, 0.17, 1, T * 1.1, T * 1.1);
      for (const s of [-1, 1])
        go(() => {
          // the same bar twice: across the top, and turned half round along the foot
          const x = (u) => X(0.4 - s * (u - 0.4)),
            y = (v) => 0.5 + s * (v - 0.5);
          c.moveTo(x(0.03), y(0.77));
          c.quadraticCurveTo(x(0.08), y(0.9), x(0.2), y(0.93));
          c.lineTo(x(0.72), y(0.95));
          c.lineTo(x(0.75), y(1.01));
          c.lineTo(x(0.1), y(1.01));
          c.quadraticCurveTo(x(0.04), y(0.95), x(0.03), y(0.77));
        });
    },
  ],
};
