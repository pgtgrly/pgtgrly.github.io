/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Round things out of numbers: an egg that can be nearly a box, a pipe along a line, a box. Each vertex is x, y, z, what it is
// made of, then the way out of it and the joint it hangs on.
import { sin, cos, abs, hypot, PI, TAU } from './paintbox.js';

export function shapes() {
  const data = [],
    index = [];
  let many = 0;
  const put = (p, n, of, joint) => {
    data.push(...p, of, ...n, joint);
    return many++;
  };
  const grid = (rows, columns, at) => {
    const first = many;
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= columns; j++) at(i / rows, j / columns);
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < columns; j++) {
        const a = first + i * (columns + 1) + j,
          b = a + columns + 1;
        index.push(a, b, a + 1, a + 1, b, b + 1);
      }
  };
  const bend = (v, e) => Math.sign(v) * abs(v) ** e;
  const s = {
    get data() {
      return new Float32Array(data);
    },
    get index() {
      return new Uint16Array(index);
    },
    // middle, half of its size each way, square: 1 an egg, 0.5 nearly a box. tilt turns it round z, nod round x
    egg([x, y, z], [a, b, c], of, joint, { square = 1, fine = 16, tilt = 0, nod = 0 } = {}) {
      const ct = cos(tilt), st = sin(tilt), cn = cos(nod), sn = sin(nod); // prettier-ignore
      const turn = ([p, q, r]) => {
        const q1 = q * cn - r * sn,
          r1 = q * sn + r * cn;
        return [p * ct - q1 * st, p * st + q1 * ct, r1];
      };
      grid(fine, fine * 2, (i, j) => {
        const v = (i - 0.5) * PI,
          u = j * TAU,
          e = square,
          p = [bend(cos(v), e) * bend(sin(u), e), bend(sin(v), e), bend(cos(v), e) * bend(cos(u), e)],
          k = 2 - e,
          n = [
            (bend(cos(v), k) * bend(sin(u), k)) / a,
            bend(sin(v), k) / b,
            (bend(cos(v), k) * bend(cos(u), k)) / c,
          ],
          l = hypot(...n) || 1,
          w = turn([p[0] * a, p[1] * b, p[2] * c]);
        put([x + w[0], y + w[1], z + w[2]], turn(n.map((m) => m / l)), of, joint);
      });
    },
    // along a line of places, as thick as thick(0 to 1) says
    pipe(line, thick, of, joint, { round = 12, ends = true } = {}) {
      const wide = typeof thick === 'number' ? () => thick : thick,
        n = line.length - 1,
        steps = ends ? 4 : 0;
      let side = [1, 0, 0];
      const rows = [];
      for (let i = 0; i <= n; i++) {
        const a = line[Math.max(0, i - 1)],
          b = line[Math.min(n, i + 1)],
          d = a.map((v, j) => b[j] - v),
          l = hypot(...d),
          t = d.map((v) => v / l);
        // the frame is carried along, so the pipe doesn't twist
        let s = side.map((v, j) => v - t[j] * (side[0] * t[0] + side[1] * t[1] + side[2] * t[2]));
        if (hypot(...s) < 0.1) s = Math.abs(t[0]) > 0.9 ? [-t[2], 0, t[0]] : [0, t[2], -t[1]];
        const sl = hypot(...s);
        side = s.map((v) => v / sl);
        const up = [
            t[1] * side[2] - t[2] * side[1],
            t[2] * side[0] - t[0] * side[2],
            t[0] * side[1] - t[1] * side[0],
          ],
          r = wide(i / n);
        const cap = (from, to, way) => {
          for (let k = from; k !== to; k += Math.sign(to - from)) {
            const a = (k / steps) * (PI / 2);
            rows.push([
              line[i].map((v, j) => v + way * t[j] * r * sin(a)),
              side,
              up,
              r * cos(a),
              t.map((v) => v * way * sin(a)),
              cos(a),
            ]);
          }
        };
        if (!i && steps) cap(steps, 0, -1);
        rows.push([line[i], side, up, r, [0, 0, 0], 1]);
        if (i === n && steps) cap(1, steps + 1, 1);
      }
      grid(rows.length - 1, round, (i, j) => {
        const [at, s, u, r, more, k] = rows[Math.round(i * (rows.length - 1))],
          a = j * TAU,
          n = s.map((v, q) => (v * cos(a) + u[q] * sin(a)) * k + more[q]);
        put(
          at.map((v, q) => v + (s[q] * cos(a) + u[q] * sin(a)) * r),
          n,
          of,
          joint,
        );
      });
    },
    ring([x, y, z], wide, thick, of, joint, nod = 0) {
      const line = Array.from({ length: 25 }, (_, i) => {
        const a = (i / 24) * TAU,
          p = [wide * cos(a), 0, wide * sin(a)];
        return [x + p[0], y - p[2] * sin(nod), z + p[2] * cos(nod)];
      });
      s.pipe(line, thick, of, joint, { round: 8, ends: false });
    },
    box([x0, y0, z0], [x1, y1, z1], of, joint) {
      const c = [[x0, x1], [y0, y1], [z0, z1]]; // prettier-ignore
      for (let k = 0; k < 3; k++)
        for (const e of [0, 1]) {
          const a = (k + 1) % 3,
            b = (k + 2) % 3,
            n = [0, 0, 0];
          n[k] = e ? 1 : -1;
          const q = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => {
            const p = [0, 0, 0];
            p[k] = c[k][e];
            p[a] = c[a][i];
            p[b] = c[b][j];
            return put(p, n, of, joint);
          }); // prettier-ignore
          index.push(q[0], q[1], q[2], q[2], q[1], q[3]);
        }
    },
  };
  return s;
}
