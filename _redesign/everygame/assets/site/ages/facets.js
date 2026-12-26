/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Mid 1990s. The first real depth: about a thousand triangles. Corners can only stand on whole dots, so everything shivers as it moves; pictures are stretched
// over the triangles without a thought for distance, so they swim; nothing is smoothed; and fog hides the end of the world.
import { BALL, DASHES, chance, clamp, mix } from '../place.js';
import { PARTS, STUFF, moves, pose } from '../figure.js';
import { grid, per, sharp } from '../paper.js';
import { Raster, fifteen } from '../raster.js';
import { bat as plank, furnish, sway } from '../room.js';
import { boxes, mesh } from '../solids.js';

const SIZE = 64; // of a texture
const FOG = [0.56, 0.6, 0.74];
const SUN = [0.34, 0.76, 0.55];
const rgb = (c) => [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
const COATS = {
  left: { [STUFF.shell]: rgb('e8702c'), [STUFF.accent]: rgb('e8702c'), [STUFF.pale]: rgb('f4c890') },
  right: { [STUFF.shell]: rgb('2c9080'), [STUFF.accent]: rgb('2c9080'), [STUFF.pale]: rgb('c8f0d8') },
  dog: { [STUFF.shell]: rgb('dcd4b0'), [STUFF.accent]: rgb('2c7c7c'), [STUFF.pale]: rgb('f8f4e0') },
};
const COAT = {
  [STUFF.dark]: rgb('3c3c50'),
  [STUFF.lamp]: rgb('fc9c30'),
  wall: [0.86, 0.8, 0.78],
  step: [0.7, 0.66, 0.66],
  trim: [0.44, 0.34, 0.32],
  kerb: [1, 1, 1],
  telly: [0.62, 0.4, 0.26],
  knobs: [0.4, 0.34, 0.3],
  bench: [0.72, 0.5, 0.32],
  letter: [1, 0.84, 0.2],
  bat: [1, 1, 1],
  grip: [0.5, 0.5, 0.56],
  floor: [1, 1, 1],
  hill: [0.36, 0.52, 0.3],
  lawn: [0.46, 0.6, 0.34],
};

// 64 by 64, and not one dot more
const texture = (fn) => {
  const px = new Float32Array(SIZE * SIZE * 3);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) px.set(fn(x, y), (y * SIZE + x) * 3);
  return px;
};
const grey = (v) => [v, v, v];
const lump = (x, y, n, seed) => {
  // noise that joins at the edges
  const s = SIZE / n;
  const [i, j] = [Math.floor(x / s), Math.floor(y / s)];
  const [u, v] = [x / s - i, y / s - j];
  const at = (a, b) => chance(((a % n) + n) % n, (((b % n) + n) % n) + seed);
  return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), v);
};
const TEXTURES = {
  boards: texture((x, y) => {
    const row = y >> 4;
    const seam = (y & 15) === 0 || (x + row * 23) % 64 === 0;
    const k = seam
      ? 0.42
      : 0.7 + chance(row, 4) * 0.16 + (chance(x >> 2, y) - 0.5) * 0.16 + ((y & 15) === 1 ? 0.12 : 0);
    return [k * 0.92, k * 0.58, k * 0.36];
  }),
  bricks: texture((x, y) => {
    const row = y >> 4;
    const [i, j] = [(x + (row & 1) * 16) & 31, y & 15];
    const k =
      i < 2 || j < 2
        ? 0.44
        : 0.62 +
          chance((x + (row & 1) * 16) >> 5, row) * 0.2 +
          (lump(x, y, 16, 3) - 0.5) * 0.3 +
          (i === 2 || j === 14 ? 0.14 : 0);
    return [k * 1.06, k * 0.9, k * 0.84];
  }),
  grass: texture((x, y) => grey(0.62 + chance(x >> 1, y >> 1) * 0.5)),
  paint: texture((x, y) => {
    const k = 0.8 + lump(x, y, 8, 9) * 0.24;
    const worn = lump(x, y, 16, 1) > 0.8 || (x % 32 < 2 && lump(x, y, 16, 5) > 0.4);
    return worn ? [0.52, 0.42, 0.36] : [k, k, k * 0.97];
  }),
  enamel: texture((x, y) => {
    const chip = lump(x, y, 16, 12) > 0.93;
    const k = 0.86 + lump(x, y, 8, 9) * 0.16;
    return chip ? [0.6, 0.5, 0.44] : [k, k, k * 0.98];
  }),
  shell: texture((x, y) => grey(0.8 + lump(x, y, 16, 7) * 0.24 - (x % 32 === 0 || y % 32 === 0 ? 0.2 : 0))),
  plain: texture((x, y) => grey(0.9 + lump(x, y, 8, 2) * 0.12)),
};
const WEAR = {
  floor: ['boards', 34],
  wall: ['bricks', 40],
  step: ['plain', 60],
  trim: ['plain', 60],
  kerb: ['paint', 40],
  telly: ['plain', 90],
  knobs: ['plain', 200],
  bench: ['boards', 70],
  letter: ['enamel', 64],
  bat: ['paint', 60],
  grip: ['plain', 90],
  lawn: ['grass', 12],
  hill: ['grass', 9],
};

export function facets(stage) {
  let g, out, tex, raster, still, room, blur;
  const [robot, dog] = [mesh(PARTS.robot, 0), mesh(PARTS.dog, 0)];
  const ball = mesh([{ shape: 'egg', half: [BALL, BALL, BALL], r: 0, stuff: 0 }], 1);
  const beams = [-1, 1].map((s) => plank(s));
  const beamMesh = beams.map((b) => boxes(b));

  // a corner of the world on the screen: always on a whole dot
  const corner = (view, x, y, z, light, u, v, fog = 0) => {
    const [px, py, s] = view.see(x, y, z);
    return [sharp(g.col(px)), sharp(g.row(py)), s, light, u, v, fog];
  };
  const lit = (nx, ny, nz) => 0.5 + 0.62 * Math.max(0, nx * SUN[0] + ny * SUN[1] + nz * SUN[2]);

  // stretch a texture over a triangle by its corners alone
  const cover = (a, b, c, skin, [r, gg, bl], w) => {
    raster.triangle(a, b, c, (i, ka, kb, kc) => {
      const u = (ka * a[4] + kb * b[4] + kc * c[4]) & (SIZE - 1);
      const v = (ka * a[5] + kb * b[5] + kc * c[5]) & (SIZE - 1);
      const k = (v * SIZE + u) * 3;
      const l = ka * a[3] + kb * b[3] + kc * c[3];
      const f = ka * a[6] + kb * b[6] + kc * c[6];
      out[i] = fifteen(
        mix(skin[k] * r * l, FOG[0], f),
        mix(skin[k + 1] * gg * l, FOG[1], f),
        mix(skin[k + 2] * bl * l, FOG[2], f),
        i % w,
        (i / w) | 0,
      );
    });
  };

  // a mesh of boxes that stand still or hang on something
  function lay(view, m, list, shift = [0, 0, 0], light = 1) {
    const { at, normal, part, faces } = m;
    for (let f = 0; f < faces.length; f += 3) {
      const b = list[part[faces[f]]];
      const [skin, scale] = WEAR[b.stuff] ?? ['plain', 60];
      const c = [0, 1, 2].map((k) => {
        const q = faces[f + k];
        const [x, y, z] = [at[q * 3] + shift[0], at[q * 3 + 1] + shift[1], at[q * 3 + 2] + shift[2]];
        const [nx, ny, nz] = [normal[q * 3], normal[q * 3 + 1], normal[q * 3 + 2]];
        const [u, v] = nx ? [z, y] : ny ? [x, z] : [x, y];
        // the light from the openings is painted on the corners
        const near =
          b.stuff === 'floor'
            ? 0.75 + 0.35 * clamp(1 - (z - view.wall.back) / 5)
            : b.stuff === 'letter'
              ? 1.3 - (0.5 * (((view.name.y1 - at[q * 3 + 1]) / view.name.h) % 7)) / 6
              : 1;
        return corner(
          view,
          x,
          y,
          z,
          lit(nx, ny, nz) * near * light,
          u * scale + 4096,
          4096 - v * scale,
          b.fog ?? 0,
        );
      });
      cover(c[0], c[1], c[2], TEXTURES[skin], COAT[b.stuff], g.w);
    }
  }

  function figure(view, m, parts, matrices, coat, mood) {
    const { at, normal, part, faces } = m;
    for (let f = 0; f < faces.length; f += 3) {
      const n = part[faces[f]];
      const p = parts[n];
      const M = matrices[n];
      let front = p.stuff === STUFF.face;
      const c = [0, 1, 2].map((k) => {
        const q = faces[f + k];
        const [x, y, z] = [at[q * 3], at[q * 3 + 1], at[q * 3 + 2]];
        const [a, b, d] = [normal[q * 3], normal[q * 3 + 1], normal[q * 3 + 2]];
        front &&= d > 0.9;
        const l = lit(
          M[0] * a + M[1] * b + M[2] * d,
          M[4] * a + M[5] * b + M[6] * d,
          M[8] * a + M[9] * b + M[10] * d,
        );
        const o = corner(
          view,
          M[0] * x + M[1] * y + M[2] * z + M[3],
          M[4] * x + M[5] * y + M[6] * z + M[7],
          M[8] * x + M[9] * y + M[10] * z + M[11],
          l,
          0,
          0,
        );
        [o[4], o[5]] = front
          ? [((x / p.half[0]) * 0.5 + 0.5) * 32, (0.5 - (y / p.half[1]) * 0.5) * 32]
          : [x * 90 + y * 20 + 4096, z * 90 + y * 70 + 4096];
        return o;
      });
      const colour = coat[p.stuff === STUFF.face ? STUFF.shell : p.stuff] ?? COAT[p.stuff];
      if (!front) {
        cover(c[0], c[1], c[2], TEXTURES.shell, colour, g.w);
        continue;
      }
      // the face is a picture of 32 by 32
      const [ex, ey, shut, glad] = mood;
      const [a, b, d] = c;
      raster.triangle(a, b, d, (i, ka, kb, kc) => {
        const u = Math.floor(ka * a[4] + kb * b[4] + kc * d[4]);
        const v = Math.floor(ka * a[5] + kb * b[5] + kc * d[5]);
        const l = ka * a[3] + kb * b[3] + kc * d[3];
        let k = colour;
        if (u > 2 && u < 29 && v > 3 && v < 28) k = coat[STUFF.pale];
        if (u > 3 && u < 28 && v > 5 && v < 26) {
          k = [0.05, 0.06, 0.1];
          const qx = Math.abs(u - 15.5 - Math.round(ex * 2));
          const qy = v - 15 + Math.round(ey * 2);
          const eye =
            glad > 0.3
              ? qx > 2 && qx < 9 && Math.abs(qy + 3 - Math.abs(qx - 5.5)) < 1.6
              : qx > 3 && qx < 7 && Math.abs(qy) < (shut > 0.5 ? 1 : 6);
          if (eye) k = [0.7, 1.4, 0.7];
        }
        out[i] = fifteen(k[0] * l, k[1] * l, k[2] * l, i % g.w, (i / g.w) | 0);
      });
    }
  }

  // shadows are dark patches laid on the floor
  const patch = (view, x, z, rx, rz) => {
    const n = 8;
    const at = (k) =>
      corner(view, x + Math.cos((k / n) * 6.2832) * rx, 0.012, z - Math.sin((k / n) * 6.2832) * rz, 0, 0, 0);
    const m = corner(view, x, 0.012, z, 0, 0, 0);
    for (let k = 0; k < n; k++)
      raster.triangle(m, at(k), at(k + 1), (i) => {
        const c = out[i];
        out[i] = (255 << 24) | (((c >> 17) & 127) << 16) | (((c >> 9) & 127) << 8) | ((c >> 1) & 127);
        return false;
      });
  };

  function build(view) {
    room = furnish(view);
    out.fill(fifteen(...FOG, 0, 0));
    for (let i = 0; i < out.length; i++) out[i] = fifteen(...FOG, i % g.w, (i / g.w) | 0);
    raster.clear();
    // outside: a lawn and some hills, as far as the fog lets them
    const { back } = view.wall;
    const far = (z) => clamp((back - 0.4 - z) / 5);
    const quad = (p, stuff, light) => {
      const c = p.map(([x, y, z]) =>
        corner(view, x, y, z, light, x * WEAR[stuff][1] + 4096, z * WEAR[stuff][1] + 4096 + y * 9, far(z)),
      );
      cover(c[0], c[1], c[2], TEXTURES.grass, COAT[stuff], g.w);
      cover(c[0], c[2], c[3], TEXTURES.grass, COAT[stuff], g.w);
    };
    for (let i = -4; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const [x0, x1, z0, z1] = [i * 2.4, i * 2.4 + 2.4, back - j * 2.2, back - (j + 1) * 2.2];
        const up = (z) => Math.max(0, back - 1.5 - z) * 0.32;
        quad(
          [
            [x0, up(z0) - 0.05, z0],
            [x1, up(z0) - 0.05, z0],
            [x1, up(z1) - 0.05, z1],
            [x0, up(z1) - 0.05, z1],
          ],
          'lawn',
          0.86 + chance(i, j) * 0.2,
        );
      }
    // trees with five sides
    for (const [x, z, h] of [
      [-3.7, -1.9, 2.4],
      [-2.1, -3.6, 3],
      [0.7, -2.6, 2.7],
      [3.1, -2.1, 2.5],
      [4.2, -4, 3.2],
      [-0.7, -4.4, 3],
    ]) {
      const foot = Math.max(0, -z - 1.5) * 0.32;
      for (let k = 0; k < 5; k++) {
        const [a, b] = [k, k + 1].map((n) => (n / 5) * 6.2832 + x);
        const P = (r, ang, y) =>
          corner(
            view,
            x + Math.cos(ang) * r,
            foot + y,
            back + z + Math.sin(ang) * r,
            0.55 + 0.5 * Math.max(0, Math.cos((a + b) / 2 - 0.9)),
            ang * 20 + 4096,
            y * 14 + 4096,
            far(back + z),
          );
        cover(P(0.75, b, 0.4), P(0.75, a, 0.4), P(0, a, h), TEXTURES.grass, COAT.hill, g.w);
      }
    }
    // the floor in big pieces, so that its boards bend; the rest of the room as it comes
    const list = room.list.filter((b) => b.stuff !== 'glass');
    lay(
      view,
      boxes(list, (b, long) => (b.stuff === 'floor' ? 3 : Math.max(1, Math.round(long / 2.4)))),
      list,
    );
    // painted lines are triangles too
    const line = (x0, z0, x1, z1) => {
      const c = [
        [x0, z1],
        [x1, z1],
        [x1, z0],
        [x0, z0],
      ].map(([x, z]) => corner(view, x, 0.014, z, 1.05, x * 60 + 4096, z * 60 + 4096));
      cover(c[0], c[1], c[2], TEXTURES.paint, [1, 1, 1], g.w);
      cover(c[0], c[2], c[3], TEXTURES.paint, [1, 1, 1], g.w);
    };
    const n = DASHES * 2 - 1;
    for (let i = 0; i < n; i += 2)
      line(-0.08, -view.Z + (i * 2 * view.Z) / n, 0.08, -view.Z + ((i + 1) * 2 * view.Z) / n);
    // light from the openings, laid down in patches
    for (const gap of view.gaps) {
      const [z0, z1] = [back + 0.5, back + 3.4];
      const off = (z) => (z - back) * -0.34;
      const c = [
        [gap.x - gap.w / 2 + off(z1), z1],
        [gap.x + gap.w / 2 + off(z1), z1],
        [gap.x + gap.w / 2 + off(z0), z0],
        [gap.x - gap.w / 2 + off(z0), z0],
      ].map(([x, z]) => corner(view, x, 0.06, z, 0, 0, 0));
      for (const [a, b, d] of [
        [0, 1, 2],
        [0, 2, 3],
      ])
        raster.triangle(c[a], c[b], c[d], (i) => {
          const o = out[i];
          const add = (s, k) => Math.min(255, ((o >> s) & 255) + k);
          out[i] = (255 << 24) | (add(16, 24) << 16) | (add(8, 40) << 8) | add(0, 48);
          return false;
        });
    }
    still = { out: out.slice(), near: raster.near.slice() };
  }

  return {
    size(view) {
      g = grid(view, per(view, 5, 3));
      out = new Uint32Array(g.w * g.h);
      raster = new Raster(g.w, g.h);
      stage?.drop(tex);
      tex = stage?.texture(g.w, g.h, { mips: true, data: new Uint8Array(out.buffer) });
      build(view);
      blur = room.letters.map((l) => boxes(l));
    },
    draw({ view, rally, lift = 0, t = 0, shots }) {
      out.set(still.out);
      raster.near.set(still.near);
      const people = shots ?? pose(rally);
      const { bats, ball: b, dog: d } = rally;
      for (const p of bats) {
        patch(view, p.side * (rally.X + 0.57), p.z + 0.04, 0.36, 0.3);
        patch(view, p.side * rally.X, p.z + 0.04, 0.2, 0.62);
      }
      patch(view, d.x, d.z + 0.02, 0.3, 0.24);
      patch(view, b.x + 0.04, b.z + 0.03, BALL * 1.05, BALL * 1.05);
      // the name swings on its ropes: this is where the triangles shiver
      const up = lift * view.high;
      const tie = view.high + 0.3;
      if (lift < 0.98)
        room.letters.forEach((l, i) => {
          const s = sway(i, t, 2.4);
          lay(view, blur[i], l, [s, up, s * 0.6], 1);
          for (const [x, y] of room.ropes[i]) {
            const c = [
              [x - 0.012, y],
              [x + 0.012, y],
              [x + 0.012, tie],
              [x - 0.012, tie],
            ].map(([px, py]) => corner(view, px + s * (py === tie ? 0 : 1), py + up, view.name.z, 0.6, 0, 0));
            cover(c[0], c[1], c[2], TEXTURES.plain, COAT.trim, g.w);
            cover(c[0], c[2], c[3], TEXTURES.plain, COAT.trim, g.w);
          }
        });
      for (const [k, p] of bats.entries())
        lay(view, beamMesh[k], beams[k], [p.side * (rally.X - p.kick * 0.05), 0, p.z]);
      figure(view, robot, PARTS.robot, people.left, COATS.left, people.faces[0]);
      figure(view, robot, PARTS.robot, people.right, COATS.right, people.faces[1]);
      figure(view, dog, PARTS.dog, people.dog, COATS.dog, people.faces[2]);
      // the ball: a hundred triangles at the most, and one band of paint
      const m = b.turn;
      const at = moves.place(b.x, BALL + b.h, b.z);
      for (let f = 0; f < ball.faces.length; f += 3) {
        const c = [0, 1, 2].map((k) => {
          const q = ball.faces[f + k] * 3;
          const p = [ball.at[q], ball.at[q + 1], ball.at[q + 2]];
          const v = [0, 3, 6].map((r) => m[r] * p[0] + m[r + 1] * p[1] + m[r + 2] * p[2]);
          return corner(
            view,
            v[0] + at[3],
            v[1] + at[7],
            v[2] + at[11],
            lit(v[0] / BALL, v[1] / BALL, v[2] / BALL) * 1.05,
            (p[0] + BALL) * 90,
            64 + p[1] * 90,
          );
        });
        const band =
          Math.abs(
            ball.at[ball.faces[f] * 3 + 1] +
              ball.at[ball.faces[f + 1] * 3 + 1] +
              ball.at[ball.faces[f + 2] * 3 + 1],
          ) <
          BALL * 1.1;
        cover(c[0], c[1], c[2], TEXTURES.paint, band ? [1, 0.62, 0.2] : [1, 1, 1], g.w);
      }
      // the television shows the game as it was
      const glass = room.list.find((q) => q.stuff === 'glass');
      const [hw, hh] = glass.half;
      const c = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([x, y]) =>
        corner(view, glass.at[0] + x * hw, glass.at[1] + y * hh, glass.at[2] + 0.01, 1, x * 16, y * 12),
      );
      for (const [i0, i1, i2] of [
        [0, 1, 2],
        [0, 2, 3],
      ]) {
        const [p, q, r] = [c[i0], c[i1], c[i2]];
        raster.triangle(p, q, r, (i, ka, kb, kc) => {
          const u = Math.round(ka * p[4] + kb * q[4] + kc * r[4]);
          const v = Math.round(ka * p[5] + kb * q[5] + kc * r[5]);
          const on =
            bats.some((o) => Math.abs(u - o.side * 13) < 1 && Math.abs(v + (o.z / rally.Z) * 9) < 3) ||
            (Math.abs(u - (b.x / rally.X) * 12) < 1.5 && Math.abs(v + (b.z / rally.Z) * 9) < 1.5) ||
            (u === 0 && (v + 40) % 4 < 2);
          out[i] = on ? fifteen(0.9, 0.95, 1, 0, 0) : fifteen(0.06, 0.07, 0.12, i % g.w, 0);
        });
      }
      stage?.upload(tex, g.w, g.h, new Uint8Array(out.buffer), { mips: true });
      return { tex, tube: 'dots', ...g.cover, px: out };
    },
  };
}
