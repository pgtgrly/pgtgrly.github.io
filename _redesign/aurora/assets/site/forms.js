/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Hard things: balls, rods, boxes with round corners, tubes and plates. Each is added to a list with its colour, how much it
// shines, and the bone it hangs on, so that a whole dog is one draw.
//
//   const f = forms();
//   f.ball([x, y, z], [rx, ry, rz], { hue: [r, g, b], gloss: 0.6, bone: 5, turn: [x axis, y axis, z axis] });
//   gloss below 0 glows by itself, that strongly
import { cross, less, unit } from './rig.js';

const { sin, cos, PI, abs, sign } = Math;
export const SIZE = 11;

// `share`: with how many points round things are made, 1 is all of them
export function forms(share = 1) {
  const points = [],
    index = [];
  let n = 0;
  const point = (p, m, { hue = [1, 1, 1], gloss = 0.3, bone = 0 }) => {
    points.push(p[0], p[1], p[2], m[0], m[1], m[2], hue[0], hue[1], hue[2], gloss, bone);
    return n++;
  };
  // a net of points, `f(u, v)` gives [place, normal]
  const few = (fine) => Math.max(5, Math.round(fine * share));
  function net(nu, nv, f, how) {
    const first = n;
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const [p, m, hue] = f(i / nu, j / nv);
        point(p, m, hue ? { ...how, hue } : how);
      }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = first + j * (nu + 1) + i,
          b = a + nu + 1;
        index.push(a, a + 1, b, a + 1, b + 1, b);
      }
  }
  const AXES = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  const put = (at, axes, p) =>
    [0, 1, 2].map((i) => at[i] + axes[0][i] * p[0] + axes[1][i] * p[1] + axes[2][i] * p[2]);
  const f = {
    net,
    // `square` below 1 makes a box with round corners out of it, 1 is a ball. `part` is how much of it from the top
    ball(at, r, { square = 1, fine = 14, turn = AXES, part = 1, ...how } = {}) {
      const [rx, ry, rz] = typeof r === 'number' ? [r, r, r] : r;
      const pow = (v) => sign(v) * abs(v) ** square;
      net(
        few(fine) + 4,
        few(fine),
        (u, v) => {
          const a = u * 2 * PI,
            b = v * PI * part,
            [cx, cy, cz] = [sin(b) * cos(a), cos(b), sin(b) * sin(a)];
          const p = [rx * pow(cx), ry * pow(cy), rz * pow(cz)];
          const back = (c, k) => (sign(c) * abs(c) ** (2 - square)) / k;
          const m = unit([back(cx, rx), back(cy, ry), back(cz, rz)]);
          return [put(at, turn, p), put([0, 0, 0], turn, m)];
        },
        how,
      );
    },
    // from a to b, thick ends r0 and r1, with round caps
    rod(a, b, r0, r1 = r0, { fine = 10, ...how } = {}) {
      const x = unit(less(b, a)),
        s = unit(cross(x, abs(x[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
        t = cross(x, s);
      const rows = [
        [0, -1, 0, a, r0],
        [0.7, -0.7, 0, a, r0],
        [1, 0, 0, a, r0],
        [1, 0, 0, b, r1],
        [0.7, 0.7, 0, b, r1],
        [0, 1, 0, b, r1],
      ];
      net(
        few(fine),
        5,
        (u, v) => {
          const [w, l, , at, r] = rows[Math.round(v * 5)],
            c = cos(u * 2 * PI),
            d = sin(u * 2 * PI);
          const m = [0, 1, 2].map((i) => w * (c * s[i] + d * t[i]) + l * x[i]);
          return [[0, 1, 2].map((i) => at[i] + m[i] * r), m];
        },
        how,
      );
    },
    // along a list of places, `r(t)` thick
    tube(places, r, { fine = 8, ...how } = {}) {
      const last = places.length - 1;
      net(
        few(fine),
        last,
        (u, v) => {
          const i = Math.round(v * last),
            x = unit(less(places[Math.min(last, i + 1)], places[Math.max(0, i - 1)])),
            s = unit(cross(x, abs(x[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0])),
            t = cross(x, s);
          const c = cos(u * 2 * PI),
            d = sin(u * 2 * PI),
            m = [0, 1, 2].map((k) => c * s[k] + d * t[k]),
            w = typeof r === 'number' ? r : r(v);
          return [[0, 1, 2].map((k) => places[i][k] + m[k] * w), m];
        },
        how,
      );
    },
    done: () => ({ data: new Float32Array(points), index: new Uint16Array(index), count: index.length }),
  };
  return f;
}
