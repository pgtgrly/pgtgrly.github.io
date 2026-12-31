/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is made of ice and of snow besides the ridge: floes on the fjord, the wall with a ledge that the small models stand
// on, and the shelf in front of it.
import { smooth } from './land.js';

const { sin, abs, floor, max, min, PI, cos } = Math;
export const FLOE = { from: 118, to: 172, long: 3.5, z: 4, top: 0.3 };

// how high the floes lie here, for whoever runs over them
export const onFloes = () => FLOE.top;

export function floes() {
  const nets = [],
    n = floor((FLOE.to - FLOE.from) / FLOE.long);
  for (let i = 0; i < n; i++) {
    const cx = FLOE.from + (i + 0.5) * FLOE.long,
      cz = FLOE.z + 0.5 * sin(i * 2.7),
      rx = FLOE.long * (0.455 + 0.02 * sin(i * 5.1)),
      rz = 1.7 + 0.5 * sin(i * 3.9 + 1);
    nets.push({
      nu: 12,
      nv: 5,
      flip: -1,
      f(u, v) {
        // rings from the middle of the top over the edge and down
        const a = u * 2 * PI,
          k = [0.001, 0.72, 0.96, 1, 0.93, 0.7][Math.round(v * 5)],
          y = [FLOE.top, FLOE.top, FLOE.top - 0.05, 0.02, -0.55, -0.8][Math.round(v * 5)];
        const r = k * (1 + 0.1 * sin(a * 3 + i) + 0.06 * sin(a * 7 + i * 2));
        const x = cx + cos(a) * rx * r,
          z = cz + sin(a) * rz * r;
        return [[x, y, z], [x * 1.4, z * 1.4 + y * 2], 0, v < 0.35 ? 1 : 0];
      },
    });
  }
  return nets;
}

// broken faces of ice: large ones, and small ones on them
const facets = (x, y) =>
  0.55 * abs(((x * 0.31 + y * 0.09 + 40) % 1) - 0.5) * 2 +
  0.34 * abs(((x * 0.57 - y * 0.23 + 60.3) % 1) - 0.5) * 2 +
  0.16 * abs(((x * 0.9 + y * 0.71 + 30.1) % 1) - 0.5) * 2;

// `x` is its middle, `ledge` how high the ledge is, `back` and `front` the two depths of the wall
export function wall({ x: middle, ledge, back = -2, front = 0.9, wide = 40, low = -1, high = 13 }) {
  const ys = [];
  for (let y = low; y < ledge - 0.4; y += 0.42) ys.push(y);
  ys.push(ledge - 0.3, ledge - 0.14, ledge - 0.05, ledge, ledge + 0.02, ledge + 0.06, ledge + 0.2);
  for (let y = ledge + 0.6; y < high; y += 0.42) ys.push(y);
  const nv = ys.length - 1,
    nu = 110;
  return [
    {
      nu,
      nv,
      f(u, v) {
        const x = middle + (u - 0.5) * wide,
          y = ys[Math.round(v * nv)],
          rough = facets(x, y);
        const edge = ledge + 0.05 * sin(x * 1.7) + 0.03 * sin(x * 4.1);
        const deep = smooth(edge - 0.16, edge + 0.04, y);
        let z = front + rough * 0.6 - 0.12 * sin(x * 0.8);
        // the wall steps back over the ledge, and leans over again far above
        z += (back - front - rough * 0.28) * deep + 0.35 * max(0, y - ledge - 3.4) ** 1.4 * 0.3;
        // it stands alone: to both sides it comes down
        const crown =
          high -
          1.6 +
          0.8 * sin(x * 0.4) +
          0.3 * sin(x * 1.3) -
          13 * smooth(11, 19, abs(x - middle) + 1.5 * sin(y * 0.9));
        if (y > crown) z -= (y - crown) * 3;
        const snow = max(
          smooth(edge - 0.34 - 0.12 * sin(x * 2.3), edge - 0.08, y) *
            (1 - smooth(edge + 0.05, edge + 0.4, y)),
          smooth(crown - 0.2, crown + 0.3, y),
        );
        return [[x, y, z], [x, y + z * 0.7], 0, min(1, snow)];
      },
    },
  ];
}
// the snow in front of the wall
export const shelf = (x, z) =>
  0.5 +
  0.1 * sin(x * 0.7 + z * 0.4) +
  0.06 * sin(x * 1.9 - z) -
  4 * smooth(6.5, 9, z) -
  4 * smooth(-172.5, -169, -x);
