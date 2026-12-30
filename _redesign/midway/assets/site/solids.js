/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A builder's yard: turned wood, pipes, boards, boxes, tent roofs. Everything goes into one list of points, so a whole fair is
// one draw. A point is where it is (3), what it is made of, the way out of it (3), the joint it hangs on, and a place on the
// sheet of painted ornament (2).
import { sin, cos, abs, hypot, PI, TAU, mix } from './paintbox.js';

export const NUMBERS = 10;

export function solids() {
  const data = [],
    index = [];
  let many = 0,
    joint = 0,
    mark = null,
    m = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; // three columns and a place
  const spot = ([x, y, z]) => [
    m[0] * x + m[3] * y + m[6] * z + m[9],
    m[1] * x + m[4] * y + m[7] * z + m[10],
    m[2] * x + m[5] * y + m[8] * z + m[11],
  ];
  const way = ([x, y, z]) => {
    const v = [
        m[0] * x + m[3] * y + m[6] * z,
        m[1] * x + m[4] * y + m[7] * z,
        m[2] * x + m[5] * y + m[8] * z,
      ],
      l = hypot(...v) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  };
  function put(p, n, of, u = 0, v = 0) {
    const a = spot(p),
      b = way(n);
    if (mark) [u, v] = mark(p);
    data.push(a[0], a[1], a[2], of, b[0], b[1], b[2], joint, u, v);
    return many++;
  }
  function grid(rows, columns, at) {
    const from = many;
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= columns; j++) at(i / rows, j / columns, i, j);
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < columns; j++) {
        const a = from + i * (columns + 1) + j,
          b = a + columns + 1;
        index.push(a, b, a + 1, a + 1, b, b + 1);
      }
  }
  const s = {
    put,
    grid,
    spot,
    get many() {
      return many;
    },
    get data() {
      return new Float32Array(data);
    },
    get index() {
      return many > 65535 ? new Uint32Array(index) : new Uint16Array(index);
    },
    // everything that `make` builds stands there, turned round y, as large as `size`; nod: tipped round x before that
    at([x, y, z], turn, size, make, nod = 0, roll = 0) {
      const was = m,
        [k, l, d] = typeof size === 'number' ? [size, size, size] : size,
        c = cos(turn),
        e = sin(turn),
        f = cos(nod),
        g = sin(nod),
        h = cos(roll),
        i = sin(roll);
      // first roll (z), then nod (x), then turn (y)
      const local = [
        [c * h + e * g * i, f * i, -e * h + c * g * i].map((v) => v * k),
        [-c * i + e * g * h, f * h, e * i + c * g * h].map((v) => v * l),
        [e * f, -g, c * f].map((v) => v * d),
      ];
      const place = spot([x, y, z]);
      const turned = local.map(([p, q, r]) => [
        was[0] * p + was[3] * q + was[6] * r,
        was[1] * p + was[4] * q + was[7] * r,
        was[2] * p + was[5] * q + was[8] * r,
      ]);
      m = [...turned.flat(), ...place];
      make(s);
      m = was;
      return s;
    },
    on(j, make) {
      const was = joint;
      joint = j;
      make(s);
      joint = was;
      return s;
    },
    // every point that `make` puts down gets its last two numbers from there
    marked(how, make) {
      const was = mark;
      mark = how;
      make(s);
      mark = was;
    },
    // points and triangles from elsewhere (carve.js): xyz, nxyz
    mesh({ points, faces }, of, paint) {
      const from = many;
      for (let i = 0; i < points.length; i += 6) {
        const p = [points[i], points[i + 1], points[i + 2]],
          n = [points[i + 3], points[i + 4], points[i + 5]],
          w = paint ? paint(p, n) : null;
        put(p, n, w?.of ?? of, w?.u ?? p[0], w?.v ?? p[1]);
      }
      for (const i of faces) index.push(from + i);
    },
    // turned on a lathe: [how far out, how high] from the bottom up. `of` may differ from strip to strip and from gore to gore.
    // hard: edges stay sharp. u goes round `round` times, v goes up from v0 to v1
    lathe(line, of, { round = 24, from = 0, to = TAU, hard = true, u: us = 1, v = [0, 1], out = 1 } = {}) {
      const what = typeof of === 'function' ? of : () => of,
        whole = line.reduce(
          (sum, p, i) => (i ? sum + hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0),
          0,
        );
      let gone = 0;
      const slope = (i) => {
        const a = line[Math.max(0, i - 1)],
          b = line[Math.min(line.length - 1, i + 1)],
          l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [((b[1] - a[1]) / l) * out, (-(b[0] - a[0]) / l) * out];
      };
      for (let i = 0; i < line.length - 1; i++) {
        const a = line[i],
          b = line[i + 1],
          l = hypot(b[0] - a[0], b[1] - a[1]);
        if (l < 1e-6) continue;
        const own = [((b[1] - a[1]) / l) * out, (-(b[0] - a[0]) / l) * out],
          na = hard ? own : slope(i),
          nb = hard ? own : slope(i + 1),
          va = mix(v[0], v[1], gone / whole);
        gone += l;
        const vb = mix(v[0], v[1], gone / whole);
        for (let j = 0; j < round; j++) {
          const k = [];
          const kind = what(i, j);
          if (kind < 0) continue;
          for (const [e, n, vv] of [
            [a, na, va],
            [b, nb, vb],
          ])
            for (const t of [j, j + 1]) {
              const g = from + ((to - from) * t) / round,
                q = cos(g),
                r = sin(g);
              k.push(put([e[0] * r, e[1], e[0] * q], [n[0] * r, n[1], n[0] * q], kind, (us * t) / round, vv));
            }
          index.push(k[0], k[1], k[2], k[2], k[1], k[3]);
        }
      }
    },
    disc(r, y, of, { round = 24, up = 1, u = 1 } = {}) {
      const c = put([0, y, 0], [0, up, 0], of, 0.5 * u, 0.5 * u),
        e = [];
      for (let j = 0; j <= round; j++) {
        const a = (j / round) * TAU;
        e.push(put([r * sin(a), y, r * cos(a)], [0, up, 0], of, (0.5 + 0.5 * sin(a)) * u, (0.5 + 0.5 * cos(a)) * u)); // prettier-ignore
      }
      for (let j = 0; j < round; j++) index.push(c, e[j], e[j + 1]);
    },
    // middle, half of its size each way. square: 1 an egg, 0.5 nearly a box
    egg([x, y, z], [a, b, c], of, { square = 1, fine = 10 } = {}) {
      const bend = (v, e) => Math.sign(v) * abs(v) ** e;
      grid(fine, fine * 2, (i, j) => {
        const v = (i - 0.5) * PI,
          u = j * TAU,
          e = square,
          k = 2 - e;
        const p = [bend(cos(v), e) * bend(sin(u), e), bend(sin(v), e), bend(cos(v), e) * bend(cos(u), e)],
          n = [(bend(cos(v), k) * bend(sin(u), k)) / a, bend(sin(v), k) / b, (bend(cos(v), k) * bend(cos(u), k)) / c]; // prettier-ignore
        put([x + p[0] * a, y + p[1] * b, z + p[2] * c], n, of, j, i);
      });
    },
    // along a line of places, as thick as thick(0 to 1) says. flat: how high it is for its width
    pipe(line, thick, of, { round = 8, ends = false, flat = 1 } = {}) {
      const wide = typeof thick === 'number' ? () => thick : thick,
        n = line.length - 1,
        rows = [];
      let side = [1, 0, 0],
        gone = 0;
      for (let i = 0; i <= n; i++) {
        const a = line[Math.max(0, i - 1)],
          b = line[Math.min(n, i + 1)],
          d = a.map((v, j) => b[j] - v),
          l = hypot(...d) || 1,
          t = d.map((v) => v / l);
        let e = side.map((v, j) => v - t[j] * (side[0] * t[0] + side[1] * t[1] + side[2] * t[2]));
        if (hypot(...e) < 0.1) e = abs(t[1]) < 0.9 ? [t[2], 0, -t[0]] : [0, t[2], -t[1]];
        const el = hypot(...e);
        side = e.map((v) => v / el);
        const up = [t[1] * side[2] - t[2] * side[1], t[2] * side[0] - t[0] * side[2], t[0] * side[1] - t[1] * side[0]], // prettier-ignore
          r = wide(i / n);
        if (i) gone += hypot(...line[i].map((v, j) => v - line[i - 1][j]));
        if (!i && ends) rows.push([line[0], side, up, 1e-4, t.map((v) => -v), 0, gone]);
        rows.push([line[i], side, up, r, [0, 0, 0], 1, gone]);
        if (i === n && ends) rows.push([line[n], side, up, 1e-4, t, 0, gone]);
      }
      grid(rows.length - 1, round, (i, j, row) => {
        const [at, e, u, r, more, k, l] = rows[row],
          a = j * TAU,
          nn = e.map((v, q) => (v * cos(a) + u[q] * sin(a)) * k + more[q]);
        put(at.map((v, q) => v + (e[q] * cos(a) + u[q] * sin(a) * flat) * r), nn, of, j, l); // prettier-ignore
      });
    },
    // four corners: low left, low right, high left, high right as one stands in front of it. uv: [u0, v0, u1, v1]
    sheet(a, b, c, d, of, uv = [0, 0, 1, 1], { both = false, rows = 1, columns = 1 } = {}) {
      const p = (i, j) => a.map((v, k) => mix(mix(v, b[k], j), mix(c[k], d[k], j), i)),
        // from corner to corner, so that a sheet may also have only three
        e = d.map((v, k) => v - a[k]),
        f = c.map((v, k) => v - b[k]),
        n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      for (const side of both ? [1, -1] : [1])
        grid(
          rows,
          columns,
          (i, j) =>
          put(p(i, j), n.map((v) => v * side), of, mix(uv[0], uv[2], j), mix(uv[1], uv[3], i)), // prettier-ignore
        );
    },
    box([x0, y0, z0], [x1, y1, z1], of, k = 1) {
      const c = [[x0, x1], [y0, y1], [z0, z1]]; // prettier-ignore
      for (let i = 0; i < 3; i++)
        for (const e of [0, 1]) {
          const a = (i + 1) % 3,
            b = (i + 2) % 3,
            n = [0, 0, 0];
          n[i] = e ? 1 : -1;
          const q = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([g, h]) => {
            const p = [0, 0, 0];
            p[i] = c[i][e];
            p[a] = c[a][g];
            p[b] = c[b][h];
            // the grain runs along the longer side
            return put(p, n, of, (i === 0 ? p[2] : p[0]) * k, (i === 1 ? p[2] : p[1]) * k);
          }); // prettier-ignore
          index.push(q[0], q[1], q[2], q[2], q[1], q[3]);
        }
    },
    // an outline from [x, y] points, so thick towards z
    plank(ring, z0, z1, of, edge = of) {
      const n = ring.length;
      let x = 0,
        y = 0;
      for (const p of ring) {
        x += p[0] / n;
        y += p[1] / n;
      }
      for (const [z, d] of [
        [z0, -1],
        [z1, 1],
      ]) {
        const c = put([x, y, z], [0, 0, d], of, x, y),
          e = ring.map((p) => put([p[0], p[1], z], [0, 0, d], of, p[0], p[1]));
        for (let i = 0; i < n; i++) index.push(c, e[i], e[(i + 1) % n]);
      }
      ring.forEach((p, i) => {
        const q = ring[(i + 1) % n],
          o = [q[1] - p[1], p[0] - q[0], 0],
          k = [put([p[0], p[1], z0], o, edge), put([q[0], q[1], z0], o, edge), put([p[0], p[1], z1], o, edge), put([q[0], q[1], z1], o, edge)]; // prettier-ignore
        index.push(k[0], k[1], k[2], k[2], k[1], k[3]);
      });
    },
  };
  return s;
}

// Puts points and triangles on the card, and draws them, also many times in one go
export function mesh(gl, s) {
  const all = gl.createVertexArray(),
    index = s.index,
    kind = index instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, s.data, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  [4, 4, 2].forEach((n, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, NUMBERS * 4, i * 16);
  });
  gl.bindVertexArray(null);
  return {
    triangles: index.length / 3,
    draw(times = 1) {
      if (times < 1) return;
      gl.bindVertexArray(all);
      if (times > 1) gl.drawElementsInstanced(gl.TRIANGLES, index.length, kind, 0, times);
      else gl.drawElements(gl.TRIANGLES, index.length, kind, 0);
    },
  };
}
