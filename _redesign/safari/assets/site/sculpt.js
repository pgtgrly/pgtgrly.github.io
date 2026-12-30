/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Clay. A body is put together from round-ended limbs and eggs that melt into each other, and then gets a skin of triangles:
// only where the surface is, so an elephant takes some ten thousandths of a second per limb and not a whole block of space.
//
//   const m = clay();
//   m.limb([x, y, z], r, [x, y, z], r2, { ink, bone, melt, wide });   a rod that gets thinner. `wide` squeezes it sideways
//   m.egg([x, y, z], [rx, ry, rz], { lean, ink, bone, melt });        `lean` tips it forwards
//   m.pair(…)                          whatever is made in here is made on both sides
//   yield* m.skin(size, { rough });    `size` of a triangle in metres. Rests between its steps, for ahead.js
//   m.tube([[x, y, z], …], [r, …], …); m.blade(…); m.box(…)            thin and hard things, straight as triangles
//   m.done()                           { data, index }: 24 bytes for each corner, see SKIN below
//
// A corner knows where it is, which way it looks, its colour, how much sky it sees (its own shade), what it is made of, and
// which two bones it hangs on.
import { hypot, min, max, sin, cos, abs, PI } from './paintbox.js';

export const STRIDE = 24;
const BLOCK = 7, // cells of the grid that are looked at together
  REST = 9; // ms of work between two rests
const { floor, ceil, sqrt } = Math;

const bytes = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const inks = new Map();
export function ink(c) {
  if (typeof c !== 'string') return c;
  if (!inks.has(c)) inks.set(c, bytes(c));
  return inks.get(c);
}

export function clay() {
  const forms = []; // of the part that is being shaped
  let n = 0, // corners so far
    side = 0; // 1 and -1 while a pair is made
  const at = [],
    look = [],
    tone = [],
    hang = [],
    index = [];

  function corner(x, y, z, nx, ny, nz, open, c, kind, a, b, share, thin) {
    at.push(x, y, z);
    look.push(nx, ny, nz, open);
    tone.push(c[0], c[1], c[2], kind);
    hang.push(a, b, share, thin);
    return n++;
  }

  /* ---- soft forms ---- */
  const own = {};
  function add(f, o) {
    f.k = o.melt ?? 0.12;
    f.c = ink(o.ink ?? '#808080');
    f.kind = o.kind ?? 0;
    f.thin = o.thin ?? 0;
    f.bone = Array.isArray(o.bone) ? o.bone[side < 0 ? 1 : 0] : (o.bone ?? 0);
    f.carve = o.carve ? 1 : 0;
    forms.push(f);
  }
  // distance to one form
  function far(f, x, y, z) {
    if (f.egg) {
      x -= f.x;
      y -= f.y;
      z -= f.z;
      const Y = y * f.cos + z * f.sin,
        Z = z * f.cos - y * f.sin;
      const X = x * f.turned + Z * f.turn,
        W = Z * f.turned - x * f.turn;
      const a = X / f.rx,
        b = Y / f.ry,
        c = W / f.rz,
        k = sqrt(a * a + b * b + c * c),
        q = sqrt((a / f.rx) ** 2 + (b / f.ry) ** 2 + (c / f.rz) ** 2);
      return q < 1e-9 ? -min(f.rx, f.ry, f.rz) : (k * (k - 1)) / q;
    }
    const px = (x - f.x) / f.wide,
      py = y - f.y,
      pz = z - f.z,
      Y = px * f.bx + py * f.by + pz * f.bz,
      Z = Y - f.l2,
      ax = px * f.l2 - f.bx * Y,
      ay = py * f.l2 - f.by * Y,
      az = pz * f.l2 - f.bz * Y,
      X2 = ax * ax + ay * ay + az * az,
      Y2 = Y * Y * f.l2,
      Z2 = Z * Z * f.l2,
      k = f.k2 * X2;
    let d;
    if ((Z > 0 ? 1 : -1) * f.a2 * Z2 > k) d = sqrt(X2 + Z2) * f.i2 - f.r2;
    else if ((Y > 0 ? 1 : -1) * f.a2 * Y2 < k) d = sqrt(X2 + Y2) * f.i2 - f.r1;
    else d = (sqrt(X2 * f.a2 * f.i2) + Y * f.rr) * f.i2 - f.r1;
    return d * f.close;
  }
  function field(list, x, y, z) {
    let d = 1e3;
    for (let i = 0; i < list.length; i++) {
      const f = list[i],
        e = far(f, x, y, z);
      if (f.carve) {
        const h = max(0, f.k - abs(d + e)) / f.k;
        d = max(d, -e) + h * h * f.k * 0.25;
        continue;
      }
      const h = max(0, f.k - abs(d - e)) / f.k;
      d = min(d, e) - h * h * f.k * 0.25;
    }
    return d;
  }

  function* skin(size, { rough = null, floor: ground = -1e9, shade = 0.5, paint = null } = {}) {
    if (!forms.length) return;
    let clock = performance.now();
    const lo = [1e9, 1e9, 1e9],
      hi = [-1e9, -1e9, -1e9];
    for (const f of forms) {
      if (f.carve) continue;
      const ends = f.egg
        ? [[f.x, f.y, f.z, max(f.rx, f.ry, f.rz)]]
        : [
            [f.x, f.y, f.z, f.r1 * max(1, f.wide)],
            [f.x + f.bx * f.wide, f.y + f.by, f.z + f.bz, f.r2 * max(1, f.wide)],
          ];
      for (const e of ends)
        for (let i = 0; i < 3; i++) {
          lo[i] = min(lo[i], e[i] - e[3]);
          hi[i] = max(hi[i], e[i] + e[3]);
        }
    }
    lo[1] = max(lo[1], ground - size);
    const cells = lo.map((v, i) => ceil((hi[i] - v) / size) + 5),
      blocks = cells.map((v) => ceil(v / BLOCK));
    const [X, Y, Z] = blocks.map((b) => b * BLOCK + 1),
      grid = new Float32Array(X * Y * Z).fill(9),
      made = new Int32Array(X * Y * Z).fill(-1);
    const [ox, oy, oz] = lo.map((v) => v - 2 * size);
    const half = (BLOCK * size) / 2,
      reach = half * 1.7321 + size * 2;
    const deep = (list, x, y, z) => {
      let d = field(list, x, y, z);
      if (rough) d += rough(x, y, z);
      return ground > -1e8 ? max(d, ground - y) : d;
    };
    const kept = [];
    for (let k = 0; k < blocks[2]; k++)
      for (let j = 0; j < blocks[1]; j++)
        for (let i = 0; i < blocks[0]; i++) {
          const x = ox + (i * BLOCK * size + half),
            y = oy + (j * BLOCK * size + half),
            z = oz + (k * BLOCK * size + half);
          // eggs only guess how far away they are, so there is room to spare
          if (abs(deep(forms, x, y, z)) > reach * 1.35) continue;
          const near = [];
          let least = 1e9;
          const all = forms.map((f) => {
            const d = far(f, x, y, z);
            if (!f.carve) least = min(least, d);
            return d;
          });
          forms.forEach((f, q) => all[q] < max(least, 0) + reach * 2.2 + f.k && near.push(f));
          kept.push([i, j, k, near]);
          for (let c = 0; c <= BLOCK; c++)
            for (let b = 0; b <= BLOCK; b++)
              for (let a = 0, g = i * BLOCK + X * (j * BLOCK + b + Y * (k * BLOCK + c)); a <= BLOCK; a++, g++)
                if (grid[g] === 9)
                  grid[g] = deep(
                    near,
                    ox + (i * BLOCK + a) * size,
                    oy + (j * BLOCK + b) * size,
                    oz + (k * BLOCK + c) * size,
                  );
          if (performance.now() - clock > REST) {
            yield;
            clock = performance.now();
          }
        }
    const from = n,
      sx = 1,
      sy = X,
      sz = X * Y;
    const EDGES = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((a) =>
      [1, 2, 4].filter((bit) => !(a & bit)).map((bit) => [a, a | bit]),
    );
    const step = [0, sx, sy, sx + sy, sz, sx + sz, sy + sz, sx + sy + sz];
    const v = new Float64Array(8);
    const e = size * 0.5;
    for (const [i, j, k, near] of kept) {
      for (let c = 0; c < BLOCK; c++)
        for (let b = 0; b < BLOCK; b++)
          for (let a = 0; a < BLOCK; a++) {
            const x = i * BLOCK + a,
              y = j * BLOCK + b,
              z = k * BLOCK + c,
              g = x + X * (y + Y * z);
            let mask = 0;
            for (let q = 0; q < 8; q++) if ((v[q] = grid[g + step[q]]) < 0) mask |= 1 << q;
            if (!mask || mask === 255) continue;
            let px = 0,
              py = 0,
              pz = 0,
              m = 0;
            for (const [p, q] of EDGES) {
              if (v[p] < 0 === v[q] < 0) continue;
              const t = v[p] / (v[p] - v[q]);
              px += (p & 1) + ((q & 1) - (p & 1)) * t;
              py += ((p >> 1) & 1) + (((q >> 1) & 1) - ((p >> 1) & 1)) * t;
              pz += (p >> 2) + ((q >> 2) - (p >> 2)) * t;
              m++;
            }
            px = ox + (x + px / m) * size;
            py = oy + (y + py / m) * size;
            pz = oz + (z + pz / m) * size;
            // which way it looks, and then right onto the surface
            let nx, ny, nz;
            for (let turn = 0; turn < 2; turn++) {
              const d = deep(near, px, py, pz);
              nx = deep(near, px + e, py, pz) - d;
              ny = deep(near, px, py + e, pz) - d;
              nz = deep(near, px, py, pz + e) - d;
              const l = hypot(nx, ny, nz) || 1;
              nx /= l;
              ny /= l;
              nz /= l;
              if (turn) break;
              const by = max(-size * 0.6, min(size * 0.6, d));
              px -= nx * by;
              py -= ny * by;
              pz -= nz * by;
            }
            // how open the place is: what stands close by in front of it
            let open = 0;
            for (let q = 1; q < 4; q++) {
              const h = shade * q * q * 0.11;
              open += max(0, h - deep(near, px + nx * h, py + ny * h, pz + nz * h)) / h / q;
            }
            open = max(0, 1 - open * 0.72);
            // colour and bones of what is nearest, mixed where two meet
            let r = 0,
              gr = 0,
              bl = 0,
              w = 0,
              best = null,
              next = null,
              bd = 1e9,
              nd = 1e9;
            for (const f of near) {
              if (f.carve) continue;
              const d = far(f, px, py, pz);
              const u = max(0, 1 - max(0, d) / (f.k * 0.9 + size * 0.5));
              const s = u * u + 1e-6 / (1 + d * d);
              r += f.c[0] * s;
              gr += f.c[1] * s;
              bl += f.c[2] * s;
              w += s;
              if (d < bd) {
                if (best && best.bone !== f.bone) {
                  nd = bd;
                  next = best;
                }
                bd = d;
                best = f;
              } else if (d < nd && f.bone !== best.bone) {
                nd = d;
                next = f;
              }
            }
            let share = 1;
            if (next) share = min(1, 0.5 + (0.5 * (nd - bd)) / (0.6 * max(best.k, next.k) + size));
            let c3 = [r / w, gr / w, bl / w];
            if (paint) c3 = paint(px, py, pz, nx, ny, nz, c3) ?? c3;
            made[g] = corner(
              px,
              py,
              pz,
              nx,
              ny,
              nz,
              open,
              c3,
              best.kind,
              best.bone,
              (next ?? best).bone,
              share,
              best.thin,
            );
          }
      if (performance.now() - clock > REST) {
        yield;
        clock = performance.now();
      }
    }
    // a square of two triangles round each edge of the grid that goes through the surface
    const quad = (a, b, c, d, turn) => {
      if (min(a, b, c, d) < 0) return;
      if (turn) index.push(a, b, c, a, c, d);
      else index.push(a, c, b, a, d, c);
    };
    for (const [i, j, k] of kept)
      for (let c = 0; c < BLOCK; c++)
        for (let b = 0; b < BLOCK; b++)
          for (let a = 0; a < BLOCK; a++) {
            const x = i * BLOCK + a,
              y = j * BLOCK + b,
              z = k * BLOCK + c,
              g = x + X * (y + Y * z);
            if (made[g] < 0) continue;
            const s = grid[g] < 0;
            if (y && z && grid[g + sx] < 0 !== s)
              quad(made[g], made[g - sy], made[g - sy - sz], made[g - sz], s);
            if (x && z && grid[g + sy] < 0 !== s)
              quad(made[g], made[g - sz], made[g - sz - sx], made[g - sx], s);
            if (x && y && grid[g + sz] < 0 !== s)
              quad(made[g], made[g - sx], made[g - sx - sy], made[g - sy], s);
          }
    forms.length = 0;
    return n - from;
  }

  /* ---- thin and hard things ---- */
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => {
    const l = hypot(...a) || 1;
    return a.map((q) => q / l);
  };
  const S = (p) => (side < 0 ? [-p[0], p[1], p[2]] : p);
  const boneOf = (o, i = 0) => {
    const b = o.bones ? o.bones[min(i, o.bones.length - 1)] : (o.bone ?? 0);
    return Array.isArray(b) ? b[side < 0 ? 1 : 0] : b;
  };

  function tube(points, radii, o = own) {
    const p = points.map(S),
      round = o.round ?? 7,
      c = ink(o.ink ?? '#808080'),
      tip = ink(o.tip ?? o.ink ?? '#808080');
    let up = o.up ?? [0.02, 0.1, 1];
    const rows = p.map((q, i) => {
      const a = p[max(0, i - 1)],
        b = p[min(p.length - 1, i + 1)],
        way = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]),
        u = unit(cross(way, up)),
        w = cross(u, way);
      up = w;
      const t = i / (p.length - 1),
        r = radii[min(i, radii.length - 1)],
        row = [];
      for (let k = 0; k <= round; k++) {
        const g = (k / round) * PI * 2,
          x = cos(g),
          y = sin(g) * (o.flat ?? 1),
          m = [0, 1, 2].map((d) => u[d] * x + w[d] * y),
          l = unit([0, 1, 2].map((d) => (u[d] * x) / 1 + (w[d] * sin(g)) / (o.flat ?? 1)));
        row.push(
          corner(
            q[0] + m[0] * r,
            q[1] + m[1] * r,
            q[2] + m[2] * r,
            ...l,
            o.open ?? 0.9,
            [0, 1, 2].map((d) => c[d] + (tip[d] - c[d]) * t),
            o.kind ?? 0,
            boneOf(o, i),
            boneOf(o, i),
            1,
            o.thin?.length ? o.thin[min(i, o.thin.length - 1)] : (o.thin ?? 0),
          ),
        );
      }
      return row;
    });
    for (let i = 1; i < rows.length; i++)
      for (let k = 0; k < round; k++)
        index.push(
          rows[i - 1][k],
          rows[i][k],
          rows[i - 1][k + 1],
          rows[i][k],
          rows[i][k + 1],
          rows[i - 1][k + 1],
        );
  }
  // a sheet from a net of points, seen from both sides: an ear, a mane, a flag. `net` is rows of [x, y, z]
  function sheet(net, o = own) {
    const c = ink(o.ink ?? '#808080'),
      edge = ink(o.edge ?? o.ink ?? '#808080'),
      p = net.map((row) => row.map(S));
    for (const face of [1, -1]) {
      const made = p.map((row, i) =>
        row.map((q, j) => {
          const a = p[max(0, i - 1)][j],
            b = p[min(p.length - 1, i + 1)][j],
            d = row[max(0, j - 1)],
            e = row[min(row.length - 1, j + 1)];
          let nn = unit(
            cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [e[0] - d[0], e[1] - d[1], e[2] - d[2]]),
          );
          nn = nn.map((v) => v * face);
          const t = o.fade ? o.fade(i / (p.length - 1), j / (row.length - 1)) : 0,
            off = (o.deep ?? 0.01) * face;
          return corner(
            q[0] + nn[0] * off,
            q[1] + nn[1] * off,
            q[2] + nn[2] * off,
            ...nn,
            o.open ?? 0.92,
            [0, 1, 2].map((k) => c[k] + (edge[k] - c[k]) * t),
            o.kind ?? 0,
            boneOf(o),
            boneOf(o),
            1,
            o.thin ?? 1,
          );
        }),
      );
      for (let i = 1; i < made.length; i++)
        for (let j = 1; j < made[i].length; j++) {
          const [a, b, d, e] = [made[i - 1][j - 1], made[i - 1][j], made[i][j - 1], made[i][j]];
          if (face < 0) index.push(a, b, d, d, b, e);
          else index.push(a, d, b, d, e, b);
        }
    }
  }
  // a box with rounded edges, turned by `turn` [x, y, z]
  function box(middle, size, o = own) {
    const c = ink(o.ink ?? '#808080'),
      r = min(o.edge ?? 0.03, ...size.map((v) => v / 2)),
      [tx = 0, ty = 0, tz = 0] = o.turn ?? [],
      m = S(middle);
    const go = ([x, y, z]) => {
      [y, z] = [y * cos(tx) - z * sin(tx), y * sin(tx) + z * cos(tx)];
      [x, z] = [x * cos(ty) + z * sin(ty), z * cos(ty) - x * sin(ty)];
      [x, y] = [x * cos(tz) - y * sin(tz), x * sin(tz) + y * cos(tz)];
      return side < 0 ? [-x, y, z] : [x, y, z];
    };
    const h = size.map((v) => v / 2);
    // each face with its four edges bent over
    const steps = (a) => [
      [-a, -1],
      [-a + r, -0.35],
      [a - r, 0.35],
      [a, 1],
    ];
    for (let d = 0; d < 3; d++)
      for (const s of [-1, 1]) {
        const [u, w] = [(d + 1) % 3, (d + 2) % 3];
        const rows = steps(h[u]).map(([a, na]) =>
          steps(h[w]).map(([b, nb]) => {
            const p = [0, 0, 0],
              q = [0, 0, 0];
            const rim = abs(na) === 1 || abs(nb) === 1;
            p[d] = s * (h[d] - (rim ? r * 0.3 : 0));
            p[u] = a * (rim ? 1 - (r * 0.0) / h[u] : 1);
            p[w] = b;
            if (abs(na) === 1) p[u] = Math.sign(a) * (h[u] - r * 0.3);
            if (abs(nb) === 1) p[w] = Math.sign(b) * (h[w] - r * 0.3);
            q[d] = s;
            q[u] = abs(na) === 1 ? Math.sign(na) : 0;
            q[w] = abs(nb) === 1 ? Math.sign(nb) : 0;
            const P = go(p),
              N = unit(go(q));
            return corner(
              m[0] + P[0],
              m[1] + P[1],
              m[2] + P[2],
              ...N,
              o.open ?? 0.95,
              c,
              o.kind ?? 0,
              boneOf(o),
              boneOf(o),
              1,
              o.thin ?? 0,
            );
          }),
        );
        for (let i = 1; i < 4; i++)
          for (let j = 1; j < 4; j++) {
            const [a, b, e, f] = [rows[i - 1][j - 1], rows[i - 1][j], rows[i][j - 1], rows[i][j]];
            if (s > 0 === side >= 0) index.push(a, e, b, e, f, b);
            else index.push(a, b, e, e, b, f);
          }
      }
  }

  return {
    limb(a, r1, b, r2, o = own) {
      const p = S(a),
        q = S(b),
        wide = o.wide ?? 1,
        bx = (q[0] - p[0]) / wide,
        by = q[1] - p[1],
        bz = q[2] - p[2],
        l2 = max(1e-9, bx * bx + by * by + bz * bz),
        rr = r1 - r2;
      add(
        {
          x: p[0],
          y: p[1],
          z: p[2],
          bx,
          by,
          bz,
          r1,
          r2,
          l2,
          rr,
          a2: l2 - rr * rr,
          i2: 1 / l2,
          k2: Math.sign(rr) * rr * rr,
          wide,
          close: min(1, wide),
        },
        o,
      );
    },
    egg(c, [rx, ry, rz], o = own) {
      const p = S(c),
        turn = (o.turn ?? 0) * (side < 0 ? -1 : 1);
      add(
        {
          egg: 1,
          x: p[0],
          y: p[1],
          z: p[2],
          rx,
          ry,
          rz,
          cos: cos(o.lean ?? 0),
          sin: sin(o.lean ?? 0),
          turned: cos(turn),
          turn: sin(turn),
        },
        o,
      );
    },
    pair(make) {
      for (side of [1, -1]) make(side);
      side = 0;
    },
    skin,
    tube,
    sheet,
    box,
    get corners() {
      return n;
    },
    done() {
      const data = new ArrayBuffer(n * STRIDE),
        f = new Float32Array(data),
        i8 = new Int8Array(data),
        u8 = new Uint8Array(data);
      const byte = (v) => max(0, min(255, Math.round(v)));
      for (let i = 0; i < n; i++) {
        const k = i * STRIDE;
        for (let d = 0; d < 3; d++) {
          f[k / 4 + d] = at[i * 3 + d];
          i8[k + 12 + d] = Math.round(max(-1, min(1, look[i * 4 + d])) * 127);
          u8[k + 16 + d] = byte(tone[i * 4 + d]);
        }
        i8[k + 15] = Math.round(max(0, min(1, look[i * 4 + 3])) * 127);
        u8[k + 19] = tone[i * 4 + 3];
        u8[k + 20] = hang[i * 4];
        u8[k + 21] = hang[i * 4 + 1];
        u8[k + 22] = byte(hang[i * 4 + 2] * 255);
        u8[k + 23] = byte(hang[i * 4 + 3] * 255);
      }
      return { data, index: n > 65535 ? new Uint32Array(index) : new Uint16Array(index), corners: n };
    },
    size: floor,
  };
}
