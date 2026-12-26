/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The people who watch: one body, cut in a few sizes and poses. The city puts them on its banks and the crowd round us is made of the same parts.
import { nets, smin, egg, bone, ball } from './kit/shape.js';

// far from its surface a shape need not be measured at every point: one look per small cube is enough
export const quick = (f, q) => {
  const seen = new Map();
  return (x, y, z) => {
    const a = Math.round(x / q),
      b = Math.round(y / q),
      c = Math.round(z / q),
      k = (a + 64) * 65536 + (b + 64) * 256 + c + 64;
    let d = seen.get(k);
    if (d === undefined) seen.set(k, (d = f(a * q, b * q, c * q)));
    return Math.abs(d) > q * 1.25 ? d : f(x, y, z);
  };
};
/* the bodies of the crowd on the steps */
export function figures() {
  // people, from the waist up. The head is tipped back: everyone is looking at the sky. Parts: 0 coat, 1 head, 2 hair, 3 hand
  const TIP = 0.27,
    ct = Math.cos(TIP),
    st = Math.sin(TIP),
    headAt = (x, y, z, py, k, hair) => {
      y = (y - py) / k;
      z = (z + 0.01) / k;
      x /= k;
      const Y = y * ct - z * st,
        Z = y * st + z * ct;
      let d = egg(x, Y, Z, 0, 0.168, 0, 0.077, 0.11, 0.094);
      d = smin(d, egg(x, Y, Z, 0, 0.092, 0.028, 0.054, 0.066, 0.058), 0.035);
      d = smin(d, egg(x, Y, Z, 0, 0.128, 0.098, 0.0125, 0.024, 0.017), 0.012);
      d = smin(d, egg(x, Y, Z, 0, 0.156, 0.083, 0.008, 0.03, 0.014), 0.014);
      d = Math.min(d, egg(Math.abs(x), Y, Z, 0.08, 0.142, -0.004, 0.012, 0.028, 0.018));
      let h = Math.max(egg(x, Y, Z, 0, 0.188, -0.012, 0.088, 0.104, 0.106), -(Y - 0.205 + (0.055 - Z) * 0.9));
      if (hair) h = smin(h, egg(x, Y, Z, 0, 0.07, -0.052, 0.092, 0.19, 0.062), 0.03);
      return [d * k, h * k];
    };
  const trunk = (x, y, z) =>
      smin(
        bone(x, y, z, 0, 1.28, -0.01, 0, 0.72, 0.01, 0.152, 0.16),
        bone(x, y, z, -0.155, 1.39, -0.015, 0.155, 1.39, -0.015, 0.07, 0.07),
        0.13,
      ),
    arm = (x, y, z, [a, b, c]) =>
      smin(bone(x, y, z, ...a, ...b, 0.062, 0.05), bone(x, y, z, ...b, ...c, 0.05, 0.038), 0.02),
    hand = (x, y, z, [, b, c]) => {
      const d = c.map((v, i) => v - b[i]),
        l = Math.hypot(...d),
        e = c.map((v, i) => v + (d[i] / l) * 0.055);
      return Math.min(
        bone(x, y, z, ...c, ...e, 0.034, 0.03),
        bone(x, y, z, ...e, ...e.map((v, i) => v + (d[i] / l) * 0.05), 0.028, 0.018),
      );
    };
  const L0 = [-0.215, 1.37, -0.01],
    R0 = [0.215, 1.37, -0.01],
    flip = (a) => a.map(([x, y, z]) => [-x, y, z]),
    DOWN = [L0, [-0.275, 1.1, 0], [-0.19, 0.92, 0.17]],
    FILM = [L0, [-0.25, 1.27, 0.23], [-0.085, 1.52, 0.36]],
    HIGH = [L0, [-0.29, 1.62, 0.12], [-0.1, 1.88, 0.22]],
    HOLD = [L0, [-0.3, 1.16, 0.1], [-0.12, 1.2, 0.25]],
    AWE = [L0, [-0.25, 1.2, 0.2], [-0.1, 1.475, 0.13]],
    CHEER = [L0, [-0.38, 1.6, 0.03], [-0.33, 1.93, 0.08]];
  const POSE = {
    rest: [0, DOWN, flip(DOWN)],
    film: [1, FILM, flip(FILM)],
    high: [0, HIGH, flip(HIGH)],
    point: [1, DOWN, [R0, [0.34, 1.6, 0.16], [0.45, 1.85, 0.3]]],
    near: [0, DOWN, [R0, [0.41, 1.22, -0.02], [0.6, 1.3, 0.04]]],
    awe: [1, AWE, flip(AWE)],
    carry: [0, HOLD, flip(HOLD)],
    cheer: [1, CHEER, flip(CHEER)],
  };
  const parts = (fs) => (x, y, z) => {
      let b = 9,
        k = 0;
      fs.forEach(([p, f]) => {
        const d = f(x, y, z);
        if (d < b) {
          b = d;
          k = p;
        }
      });
      return k;
    },
    person = (name, cell) => {
      const [hair, A, B] = POSE[name],
        fs = [
          [
            1,
            (x, y, z) =>
              Math.min(
                headAt(x, y, z, 1.5, 1, hair)[0],
                bone(x, y, z, 0, 1.42, -0.015, 0, 1.55, -0.005, 0.055, 0.05),
              ),
          ],
          [2, (x, y, z) => headAt(x, y, z, 1.5, 1, hair)[1]],
          [0, (x, y, z) => smin(trunk(x, y, z), Math.min(arm(x, y, z, A), arm(x, y, z, B)), 0.05)],
          [3, (x, y, z) => Math.min(hand(x, y, z, A), hand(x, y, z, B))],
        ];
      const m = nets(
        quick((x, y, z) => {
          let d = 9;
          for (const f of fs) {
            const e = f[1](x, y, z);
            if (e < d) d = e;
          }
          return d;
        }, 0.1),
        [-0.52, 0.74, -0.3],
        [0.76, 2.1, 0.52],
        cell,
      );
      return [m, parts(fs)];
    };
  const kid = (cell) => {
    const leg = [
        [-0.075, 0.02, 0.03],
        [-0.115, 0.02, 0.23],
        [-0.12, -0.3, 0.25],
      ],
      up = [
        [-0.12, 0.3, 0],
        [-0.22, 0.47, 0.06],
        [-0.2, 0.68, 0.1],
      ],
      fs = [
        [
          1,
          (x, y, z) =>
            Math.min(headAt(x, y, z, 0.38, 0.92, 1)[0], bone(x, y, z, 0, 0.3, 0, 0, 0.42, 0, 0.045, 0.04)),
        ],
        [2, (x, y, z) => headAt(x, y, z, 0.38, 0.92, 1)[1]],
        [
          0,
          (x, y, z) => {
            const s = -Math.abs(x);
            return smin(
              smin(
                bone(x, y, z, 0, 0.04, 0, 0, 0.25, 0, 0.1, 0.088),
                bone(s, y, z, ...up[0], ...up[1], 0.046, 0.036),
                0.05,
              ),
              Math.min(
                bone(s, y, z, ...up[1], ...up[2], 0.036, 0.03),
                smin(
                  bone(s, y, z, ...leg[0], ...leg[1], 0.062, 0.05),
                  bone(s, y, z, ...leg[1], ...leg[2], 0.05, 0.046),
                  0.02,
                ),
              ),
              0.03,
            );
          },
        ],
        [3, (x, y, z) => ball(-Math.abs(x), y, z, -0.197, 0.73, 0.106, 0.034)],
      ];
    const m = nets(
      quick((x, y, z) => {
        let d = 9;
        for (const f of fs) {
          const e = f[1](x, y, z);
          if (e < d) d = e;
        }
        return d;
      }, 0.1),
      [-0.32, -0.42, -0.28],
      [0.32, 0.82, 0.36],
      cell,
    );
    return [m, parts(fs)];
  };
  return { POSE, person, kid, headAt, TIP };
}
