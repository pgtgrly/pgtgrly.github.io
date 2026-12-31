/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Solid things out of numbers: eggs, pipes, boxes, things turned on a lathe, and what sculpt.js makes. All of them go into one
// list of corners, and a group of them (the field, the riders, the tent) is one stretch of that list, so it is one draw.
//
//   g.look({ a: '#b3202c', b: '#f3e3c0', kind: CLOTH, how: 2, joint: 4, gloss: 0.3 });   what the next things are made of
//   g.at([x, y, z], yaw, size);                                                          where they stand
//   g.egg(…); g.pipe(…);                                                                 and what they are
//   g.group('field');                                                                    from here on another group
import { sin, cos, hypot, PI, TAU, abs, max } from './paintbox.js';
import { axis, turned, unit, cross } from './eye.js';

// what a thing is made of. `how` says more: the pattern of a cloth, how bright a lamp is
export const MATT = 0,
  CLOTH = 1,
  METAL = 2,
  LAMP = 3,
  GLASS = 4,
  GREEN = 5,
  STONE = 6,
  THIN = 7, // cloth with the sun behind it
  HAIR = 8,
  SHADOWED = 9; // under a roof: no sun, light of its own place
export const PATTERNS = {
  plain: 0,
  stripes: 1,
  chequer: 2,
  lozenge: 3,
  semy: 4,
  bars: 5,
  chevron: 6,
  quarter: 7,
};
export const BYTES = 28;
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export function solids(most = 60000) {
  let room = most,
    many = 0,
    bytes = new ArrayBuffer(room * BYTES),
    f = new Float32Array(bytes),
    s = new Int8Array(bytes),
    u = new Uint8Array(bytes);
  const index = [],
    groups = {};
  let name = '',
    q = [0, 0, 0, 1],
    place = [0, 0, 0],
    size = [1, 1, 1],
    straight = true;
  let now = {
    a: [255, 255, 255],
    b: [255, 255, 255],
    kind: 0,
    how: 0,
    joint: 0,
    other: 0,
    share: 0,
    gloss: 60,
  };
  function grow() {
    room *= 2;
    const more = new ArrayBuffer(room * BYTES);
    new Uint8Array(more).set(u);
    [bytes, f, s, u] = [more, new Float32Array(more), new Int8Array(more), new Uint8Array(more)];
  }
  function put(p, n, l = now) {
    if (many >= room) grow();
    let a = [p[0] * size[0], p[1] * size[1], p[2] * size[2]],
      b = [n[0] / size[0], n[1] / size[1], n[2] / size[2]];
    if (!straight) [a, b] = [turned(q, a), turned(q, b)];
    const long = hypot(...b) || 1,
      i = many * 7,
      k = many * BYTES;
    f[i] = a[0] + place[0];
    f[i + 1] = a[1] + place[1];
    f[i + 2] = a[2] + place[2];
    for (let j = 0; j < 3; j++) {
      s[k + 12 + j] = (b[j] / long) * 127;
      u[k + 16 + j] = l.a[j];
      u[k + 20 + j] = l.b[j];
    }
    u[k + 19] = l.kind;
    u[k + 23] = l.how;
    u[k + 24] = l.joint;
    u[k + 25] = l.other;
    u[k + 26] = l.share;
    u[k + 27] = l.gloss;
    return many++;
  }
  // a net of rows and columns
  function net(rows, columns, at) {
    const first = many;
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= columns; j++) put(...at(i / rows, j / columns));
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < columns; j++) {
        const a = first + i * (columns + 1) + j,
          b = a + columns + 1;
        index.push(a, a + 1, b, a + 1, b + 1, b);
      }
  }
  const bend = (v, e) => Math.sign(v) * abs(v) ** e;
  const g = {
    get data() {
      return new Uint8Array(bytes, 0, many * BYTES);
    },
    get index() {
      return new Uint32Array(index);
    },
    get many() {
      return many;
    },
    groups,
    // cuts a group into slices along z, the nearest first, so that nobody draws what is behind the eye
    slices(name, edges) {
      const [first, long] = groups[name],
        sorted = edges.map(() => []);
      for (let i = first; i < first + long; i += 3) {
        const z = Math.min(...[0, 1, 2].map((k) => f[index[i + k] * 7 + 2]));
        let k = edges.findIndex((e) => z >= e);
        if (k < 0) k = edges.length - 1;
        sorted[k].push(index[i], index[i + 1], index[i + 2]);
      }
      let at = first;
      sorted.forEach((s, k) => {
        groups[name + k] = [at, s.length];
        for (const v of s) index[at++] = v;
      });
    },
    put,
    push: (...i) => index.push(...i),
    net,
    group(n) {
      if (name) groups[name][1] = index.length - groups[name][0];
      name = n;
      if (n) groups[n] = [index.length, 0];
    },
    look(l) {
      const c = { ...now, ...l };
      if (typeof c.a === 'string') c.a = rgb(c.a);
      if (typeof c.b === 'string') c.b = rgb(c.b);
      if (l.gloss !== undefined) c.gloss = Math.round(l.gloss * 255);
      now = c;
      return c;
    },
    at(p = [0, 0, 0], yaw = 0, k = 1, tilt) {
      place = p;
      size = typeof k === 'number' ? [k, k, k] : k;
      q = tilt ?? axis([0, 1, 0], yaw);
      straight = !yaw && !tilt;
    },
    // middle, half of its size each way. square: 1 an egg, 0.5 nearly a box
    egg([x, y, z], [a, b, c], { square = 1, fine = 12, tilt = 0, nod = 0 } = {}) {
      const ct = cos(tilt), st = sin(tilt), cn = cos(nod), sn = sin(nod); // prettier-ignore
      const way = ([p, r, t]) => {
        const r1 = r * cn - t * sn,
          t1 = r * sn + t * cn;
        return [p * ct - r1 * st, p * st + r1 * ct, t1];
      };
      net(fine, fine * 2, (i, j) => {
        const v = (i - 0.5) * PI,
          w = -j * TAU,
          e = square,
          k = 2 - e,
          p = way([bend(cos(v), e) * bend(sin(w), e) * a, bend(sin(v), e) * b, bend(cos(v), e) * bend(cos(w), e) * c]); // prettier-ignore
        return [
          [x + p[0], y + p[1], z + p[2]],
          way([
            (bend(cos(v), k) * bend(sin(w), k)) / a,
            bend(sin(v), k) / b,
            (bend(cos(v), k) * bend(cos(w), k)) / c,
          ]),
        ];
      });
    },
    // along a line of places, as thick as thick(0 to 1) says
    pipe(line, thick, { round = 8, ends = true } = {}) {
      const wide = typeof thick === 'number' ? () => thick : thick,
        n = line.length - 1,
        rows = [];
      let side = [1, 0, 0.01];
      for (let i = 0; i <= n; i++) {
        const t = unit(line[Math.max(0, i - 1)].map((v, j) => line[Math.min(n, i + 1)][j] - v)),
          d = side[0] * t[0] + side[1] * t[1] + side[2] * t[2];
        let e = side.map((v, j) => v - t[j] * d);
        if (hypot(...e) < 0.1) e = cross(t, [0, 0, 1]);
        side = unit(e);
        const up = cross(t, side),
          r = wide(i / n);
        const cap = (way) =>
          [0.35, 0.8, 1]
            .map((k) => [line[i].map((v, j) => v + way * t[j] * r * k * 0.8), side, up, r * Math.sqrt(1 - k * k) + 1e-4, t.map((v) => v * way * k), Math.sqrt(1 - k * k)]); // prettier-ignore
        if (!i && ends) rows.push(...cap(-1).reverse());
        rows.push([line[i], side, up, r, [0, 0, 0], 1]);
        if (i === n && ends) rows.push(...cap(1));
      }
      net(rows.length - 1, round, (i, j) => {
        const [at, a, b, r, more, k] = rows[Math.round(i * (rows.length - 1))],
          w = -j * TAU;
        return [
          at.map((v, m) => v + (a[m] * cos(w) + b[m] * sin(w)) * r),
          a.map((v, m) => (v * cos(w) + b[m] * sin(w)) * k + more[m]),
        ];
      });
    },
    // [how far out, how high] from top to bottom, turned round y. `each`: a look for every slice, with an edge between two of them
    lathe(line, { round = 24, each, sag = 0, from = 0, to = TAU, wave } = {}) {
      const n = line.length - 1,
        way = line.map((_, i) => {
          const a = line[Math.max(0, i - 1)],
            b = line[Math.min(n, i + 1)];
          return unit([-(b[1] - a[1]), b[0] - a[0], 0]);
        });
      const strip = (a0, a1, steps, k0) =>
        net(n, steps, (i, j) => {
          const m = Math.round(i * n),
            w = -(a0 + (a1 - a0) * j),
            // cloth hangs in between its ropes
            r = line[m][0] * (1 - sag * sin(j * PI) * (line[m][2] ?? 1)),
            y = line[m][1] - (wave && m === n ? wave * abs(sin((k0 + j) * PI * 2)) : 0);
          const lean = sag * PI * cos(j * PI) * 0.6 * (line[m][2] ?? 1) * (round / 12);
          return [
            [r * cos(w), y, r * sin(w)],
            [way[m][0] * cos(w + lean), way[m][1], way[m][0] * sin(w + lean)],
          ];
        });
      if (!each) return strip(from, to, round, 0);
      for (let k = 0; k < round; k++) {
        g.look(each(k));
        strip(from + ((to - from) * k) / round, from + ((to - from) * (k + 1)) / round, sag ? 4 : 2, k);
      }
    },
    box([x0, y0, z0], [x1, y1, z1]) {
      const c = [[x0, x1], [y0, y1], [z0, z1]]; // prettier-ignore
      for (let k = 0; k < 3; k++)
        for (const e of [0, 1]) {
          const a = (k + 1) % 3,
            b = (k + 2) % 3,
            n = [0, 0, 0];
          n[k] = e ? 1 : -1;
          const v = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => {
            const p = [0, 0, 0];
            p[k] = c[k][e];
            p[a] = c[a][i];
            p[b] = c[b][j];
            return put(p, n);
          }); // prettier-ignore
          if (e) index.push(v[0], v[1], v[2], v[2], v[1], v[3]);
          else index.push(v[0], v[2], v[1], v[2], v[3], v[1]);
        }
    },
    // what sculpt.js gives. `of(p, n)` may say what each corner is made of and which joints move it
    shape({ pos, nor, idx }, of) {
      const first = many;
      for (let i = 0; i < pos.length; i += 3) {
        const p = [pos[i], pos[i + 1], pos[i + 2]],
          n = [nor[i], nor[i + 1], nor[i + 2]];
        put(p, n, of ? { ...now, ...of(p, n) } : now);
      }
      for (const i of idx) index.push(first + i);
    },
  };
  return g;
}
// how far a corner follows the second joint, for `shape`
export const shareOf = (k) => Math.round(max(0, Math.min(1, k)) * 255);

export function solidMesh(kit, g) {
  const { gl } = kit,
    all = gl.createVertexArray();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, g.data, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.index, gl.STATIC_DRAW);
  const places = [
    [3, gl.FLOAT, false, 0],
    [3, gl.BYTE, true, 12],
    [4, gl.UNSIGNED_BYTE, false, 16],
    [4, gl.UNSIGNED_BYTE, false, 20],
    [4, gl.UNSIGNED_BYTE, false, 24],
  ];
  places.forEach(([n, kind, norm, from], i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, kind, norm, BYTES, from);
  });
  gl.bindVertexArray(null);
  const groups = { ...g.groups };
  return (...names) => {
    gl.bindVertexArray(all);
    for (const n of names) {
      const [first, many] = groups[n];
      if (many) gl.drawElements(gl.TRIANGLES, many, gl.UNSIGNED_INT, first * 4);
    }
  };
}
export const PLACES = ['at', 'way', 'tintA', 'tintB', 'joint'];
