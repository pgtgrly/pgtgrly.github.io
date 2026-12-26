/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Sleeves, hands in the air, hands that point, mittens, hands round a phone.
import { smin, egg, bone } from './kit/shape.js';
import { HELD } from './crowd.js';

export function limbs() {
  const sleeve = (a, b) => (x, y, z) =>
      Math.min(
        smin(bone(x, y, z, 0, 0, 0, ...a, 0.07, 0.057), bone(x, y, z, ...a, ...b, 0.055, 0.041), 0.02),
        bone(x, y, z, b[0] * 0.985 + a[0] * 0.015, b[1] - 0.018, b[2] - 0.002, ...b, 0.045, 0.044),
      ),
    UP = [
      [0.085, 0.26, 0.02],
      [0.045, 0.485, 0.06],
    ],
    HOLD = [
      [0.095, 0.25, 0.055],
      [0.045, 0.47, 0.118],
    ];
  const open = (x, y, z) => {
    x -= 0.04;
    y -= 0.552;
    z -= 0.072;
    let d = Math.min(
      egg(x, y, z, 0, 0, 0, 0.043, 0.053, 0.019),
      bone(x, y, z, 0, -0.075, -0.01, 0, -0.03, -0.003, 0.027, 0.028),
    );
    [
      [-0.031, 0.075, -0.022],
      [-0.011, 0.092, -0.006],
      [0.01, 0.088, 0.01],
      [0.03, 0.07, 0.024],
    ].forEach(([a, l, t]) => {
      d = Math.min(d, bone(x, y, z, a, 0.035, 0.002, a + t, 0.035 + l, 0.004, 0.0112, 0.0088));
    });
    return smin(d, bone(x, y, z, -0.03, -0.012, 0.004, -0.076, 0.03, 0.01, 0.0135, 0.0105), 0.01);
  };
  const point = (x, y, z) => {
    x -= 0.04;
    y -= 0.535;
    z -= 0.075;
    return Math.min(
      smin(
        egg(x, y, z, 0, 0, 0.004, 0.04, 0.044, 0.03),
        bone(x, y, z, 0, -0.06, -0.012, 0, -0.02, 0, 0.027, 0.029),
        0.01,
      ),
      bone(x, y, z, -0.022, 0.028, 0.006, -0.026, 0.125, 0.012, 0.0125, 0.0095),
      bone(x, y, z, -0.03, -0.01, -0.022, 0.006, 0.022, -0.032, 0.012, 0.01),
    );
  };
  const mitt = (x, y, z) => {
    x -= 0.042;
    y -= 0.545;
    z -= 0.07;
    return smin(
      egg(x, y, z, 0, 0.012, 0, 0.044, 0.072, 0.026),
      bone(x, y, z, -0.03, -0.01, 0, -0.066, 0.026, 0.004, 0.018, 0.015),
      0.012,
    );
  };
  const grip = (x, y, z) => {
    x -= HELD[0];
    y -= HELD[1] - 0.042;
    z -= HELD[2];
    let d = Math.min(
      egg(x, y, z, 0.008, -0.022, 0.034, 0.04, 0.054, 0.02),
      bone(x, y, z, 0.014, -0.1, 0.006, 0.01, -0.055, 0.024, 0.027, 0.027),
    );
    for (let i = 0; i < 4; i++)
      d = Math.min(
        d,
        bone(x, y, z, 0.0, -0.03 + i * 0.02, 0.034, -0.048, -0.026 + i * 0.02, 0.004, 0.0095, 0.0085),
      );
    return Math.min(d, bone(x, y, z, 0.046, -0.04, 0.018, 0.043, 0.018, -0.012, 0.0125, 0.0095));
  };
  return { sleeve, UP, HOLD, open, point, mitt, grip };
}
