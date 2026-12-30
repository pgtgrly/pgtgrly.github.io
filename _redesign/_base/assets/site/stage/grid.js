/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small field of numbers that lies over a place: water, heat, damp, scent, light, sand, something that grows. It is worked
// out in script, sent to the card as one tiny picture, and read there smoothly, so that nobody ever sees its squares.
//
//   const g = grid({ cols: 64, room: [W, H], parts: 2 });   as many rows as make the cells square. Or { cols: 64, rows: 128 }
//   g.parts[0]                       one number for each cell, row by row from the top. There are one to four parts
//   g.drop(0, x, y, r, much);        a soft drop. x and y go from 0 to 1 across the field and down it, r is in cells
//   g.at(0, x, y)                    what is there, read smoothly
//
//   g.step(dt, () => {               calls it 30 times for each second, however the pictures come
//     g.wave(0, 1);                  water: part 0 is how high it stands, part 1 how fast it rises
//     g.spread(0, 0.2);              heat, damp, scent: a share runs over to the four neighbours
//     g.carry(0, 0, -0.4);           and all of it is moved on, in cells. Smoke rises, a river takes ink along
//     g.fade(0, 0.97);               and there is less of it
//     g.grow(0, 0.3);                something alive: from wherever there is some it eats its way on, up to 1
//     g.slump(0, 0.6);               sand: what is steeper than that slides down. None is lost
//     g.keep(0, 1);                  part 1 remembers the most there ever was of part 0: a print, a burn, a frozen ripple
//   });
//   g.block((x, y) => …);            where nothing goes: 1 for a wall, 0 for free. A canvas will do too: what is painted on it
//                                    is wall, so letters can stand in the water. Without anything: no walls
//
//   g.send(gl);                      once for each picture that needs it
//   kit.use(program, { map: g.map, … });   and in the shader, with READ in its text and v from 0 to 1, down from the top:
//     texture(map, v)                one look, and enough for what is soft anyway
//     lie(map, v)                    four looks: how much there is in x, and in y and z how it slopes to the right and down,
//                                    for each cell. Light it with normalize(vec3(-lie.yz * high, 1.0))
//
// Cost: with 64 by 128 cells 0.05 ms for wave(), carry() and slump() and 0.13 ms for spread() and grow() on a middling computer,
// and six to ten times that on a weak phone. So there two of them, 30 times a second, are plenty, and 48 columns look the same.
const STEP = 1 / 30,
  LATEST = 0.2; // seconds that are caught up with after a slow picture

export const READ = `
vec3 lie(sampler2D map, vec2 v) {
  vec2 e = 0.5 / vec2(textureSize(map, 0));
  float a = textureLod(map, v - e, 0.0).r, b = textureLod(map, v + vec2(e.x, -e.y), 0.0).r,
    c = textureLod(map, v + vec2(-e.x, e.y), 0.0).r, d = textureLod(map, v + e, 0.0).r;
  return vec3((a + b + c + d) * 0.25, (b + d - a - c) * 0.5, (c + d - a - b) * 0.5);
}
`;

export function grid({ cols = 64, rows, room, parts: many = 1 } = {}) {
  rows ??= Math.max(4, Math.round(room ? (cols * room[1]) / room[0] : cols));
  const n = cols * rows,
    parts = Array.from({ length: many }, () => new Float32Array(n)),
    wide = many > 2 ? 4 : many, // three numbers can't be sent, four can
    all = wide > 1 ? new Float32Array(n * wide) : parts[0];
  let spare = new Float32Array(n),
    wall = null,
    owed = 0,
    gl = null,
    map = null;

  // goes over all cells with the numbers of its four neighbours. Beside a wall or an edge it is its own neighbour
  function each(a, f) {
    for (let y = 0, i = 0; y < rows; y++)
      for (let x = 0; x < cols; x++, i++) {
        if (wall?.[i]) continue;
        const l = x > 0 && !wall?.[i - 1] ? a[i - 1] : a[i],
          r = x < cols - 1 && !wall?.[i + 1] ? a[i + 1] : a[i],
          u = y > 0 && !wall?.[i - cols] ? a[i - cols] : a[i],
          d = y < rows - 1 && !wall?.[i + cols] ? a[i + cols] : a[i];
        f(i, l + r + u + d - 4 * a[i], (r - l) / 2, (d - u) / 2);
      }
  }
  // what was worked out in the spare field is the part now
  function swap(p) {
    parts[p].set(spare);
  }
  function read(a, x, y) {
    x = Math.min(cols - 1.001, Math.max(0, x));
    y = Math.min(rows - 1.001, Math.max(0, y));
    const i = Math.floor(x),
      j = Math.floor(y),
      s = x - i,
      t = y - j,
      k = j * cols + i;
    return (a[k] * (1 - s) + a[k + 1] * s) * (1 - t) + (a[k + cols] * (1 - s) + a[k + cols + 1] * s) * t;
  }

  const g = {
    cols,
    rows,
    parts,
    get map() {
      return map;
    },
    at: (p, x, y) => read(parts[p], x * cols - 0.5, y * rows - 0.5),
    // `how`: 'add', or 'most' where drops that lie on each other should not become more
    drop(p, x, y, r, much = 1, how = 'add') {
      const a = parts[p],
        cx = x * cols - 0.5,
        cy = y * rows - 0.5,
        y1 = Math.min(rows - 1, Math.floor(cy + r)),
        x1 = Math.min(cols - 1, Math.floor(cx + r));
      for (let j = Math.max(0, Math.ceil(cy - r)); j <= y1; j++)
        for (let i = Math.max(0, Math.ceil(cx - r)); i <= x1; i++) {
          const far = ((i - cx) ** 2 + (j - cy) ** 2) / (r * r),
            k = j * cols + i;
          if (far >= 1 || wall?.[k]) continue;
          const v = much * (1 - far) * (1 - far);
          a[k] = how === 'add' ? a[k] + v : Math.max(a[k], v);
        }
    },
    clear(p, to = 0) {
      if (p === undefined) for (const a of parts) a.fill(to);
      else parts[p].fill(to);
    },
    block(what) {
      if (!what) return void (wall = null);
      wall = new Uint8Array(n);
      if (typeof what === 'function') {
        for (let i = 0; i < n; i++)
          wall[i] = what(((i % cols) + 0.5) / cols, (Math.floor(i / cols) + 0.5) / rows);
        return;
      }
      const small = document.createElement('canvas');
      small.width = cols;
      small.height = rows;
      const c = small.getContext('2d', { willReadFrequently: true });
      c.drawImage(what, 0, 0, cols, rows);
      const dots = c.getImageData(0, 0, cols, rows).data;
      for (let i = 0; i < n; i++) wall[i] = +(dots[i * 4 + 3] > 110);
    },
    step(dt, f) {
      for (owed = Math.min(LATEST, owed + dt); owed >= STEP; owed -= STEP) f(STEP);
    },

    // `fast`: cells that a ripple runs in one step, 0.7 at the most. `drag`: how much of it is lost in one step. That may be a
    // part or a list of its own, so that a ripple dies on dry sand and runs on over wet. `back`: how strongly it goes back to 0
    wave(high, rise, { fast = 0.5, drag = 0.02, back = 0 } = {}) {
      const h = parts[high],
        v = parts[rise],
        c = Math.min(0.49, fast * fast),
        slow = typeof drag === 'number' ? null : drag;
      each(h, (i, bend) => {
        v[i] = (v[i] + c * bend - back * h[i]) * (1 - (slow ? slow[i] : drag));
      });
      for (let i = 0; i < n; i++) h[i] += v[i];
    },
    spread(p, share = 0.2) {
      const a = parts[p],
        k = Math.min(0.24, share);
      each(a, (i, bend) => (spare[i] = a[i] + k * bend));
      swap(p);
    },
    // `x` and `y` are cells for one step, or lists with one number for each cell, such as two other parts
    carry(p, x, y) {
      const a = parts[p],
        by = typeof x === 'number' ? null : x;
      for (let j = 0, i = 0; j < rows; j++)
        for (let k = 0; k < cols; k++, i++) spare[i] = read(a, k - (by ? by[i] : x), j - (by ? y[i] : y));
      swap(p);
    },
    fade(p, left) {
      const a = parts[p];
      for (let i = 0; i < n; i++) a[i] *= left;
    },
    // `over`: a list with 0 where it can't live and 1 where it does best
    grow(p, fast = 0.3, { over = null, share = 0.2 } = {}) {
      const a = parts[p];
      each(a, (i, bend) => {
        const v = a[i] + (over ? over[i] : 1) * (share * bend + fast * a[i] * (1 - a[i]));
        spare[i] = v < 1e-5 ? 0 : Math.min(1, v);
      });
      swap(p);
    },
    // `steep` is the difference in height that two cells can bear. Gives back how much ran, for a sound
    slump(p, steep = 0.6, share = 0.22) {
      const a = parts[p];
      let ran = 0;
      spare.fill(0);
      const pass = (i, j) => {
        const over = a[i] - a[j];
        if (Math.abs(over) <= steep) return;
        const v = (over - Math.sign(over) * steep) * share;
        spare[i] -= v;
        spare[j] += v;
        ran += Math.abs(v);
      };
      for (let y = 0, i = 0; y < rows; y++)
        for (let x = 0; x < cols; x++, i++) {
          if (wall?.[i]) continue;
          if (x < cols - 1 && !wall?.[i + 1]) pass(i, i + 1);
          if (y < rows - 1 && !wall?.[i + cols]) pass(i, i + cols);
        }
      if (ran) for (let i = 0; i < n; i++) a[i] += spare[i];
      return ran;
    },
    keep(from, to) {
      const a = parts[from],
        b = parts[to];
      for (let i = 0; i < n; i++) if (a[i] > b[i]) b[i] = a[i];
    },

    // half floats: heights below 0 and light above 1 arrive as they are, and every WebGL2 card reads them smoothly
    send(on) {
      const [inside, outside] = [null, [on.R16F, on.RED], [on.RG16F, on.RG], null, [on.RGBA16F, on.RGBA]][
        wide
      ];
      on.activeTexture(on.TEXTURE0);
      if (gl !== on) {
        gl = on;
        map = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, map);
        gl.texStorage2D(gl.TEXTURE_2D, 1, inside, cols, rows);
        for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
          gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
        for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
          gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      } else gl.bindTexture(gl.TEXTURE_2D, map);
      if (wide > 1)
        for (let p = 0; p < many; p++)
          for (let i = 0, k = p, a = parts[p]; i < n; i++, k += wide) all[k] = a[i];
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, outside, gl.FLOAT, all);
      return map;
    },
    putAway() {
      if (gl && !gl.isContextLost()) gl.deleteTexture(map);
      gl = map = null;
    },
  };
  return g;
}
