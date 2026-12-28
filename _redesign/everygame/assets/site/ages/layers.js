/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Early 1990s. Several pictures lie behind each other and slide at their own speeds. The floor is one flat picture, turned and scaled anew for every line of the
// screen, which makes it lie down. The people are big, and drawn from models too fine for the machine itself; it only plays the drawings back, twelve a second.
import { BALL, BAT, DASHES, KERB, TAU, TELLY, chance, clamp, mix } from '../place.js';
import { PARTS, STUFF, moves, pose } from '../figure.js';
import { grid, per, sharp } from '../paper.js';
import { GRAIN, Raster, fifteen } from '../raster.js';
import { mesh } from '../solids.js';

const rgb = (c) => [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
const ramp = (text) => text.split(' ').map(rgb);
// from shadow to light, and the shadows lean towards blue
const INK = rgb('1c1028');
const RAMPS = {
  left: {
    [STUFF.shell]: ramp('6c1c30 a83828 dc5c20 f88c30 fcc470'),
    [STUFF.accent]: ramp('6c1c30 a83828 dc5c20 f88c30 fcc470'),
  },
  right: {
    [STUFF.shell]: ramp('0c2c48 0c5058 108070 30b088 90e0b0'),
    [STUFF.accent]: ramp('0c2c48 0c5058 108070 30b088 90e0b0'),
  },
  dog: {
    [STUFF.shell]: ramp('484860 88887c c0b890 e8e0b8 fffce8'),
    [STUFF.accent]: ramp('0c3040 105058 187070 309088 70c0a8'),
  },
  all: {
    [STUFF.pale]: ramp('8c5c58 c08c70 e8bc88 fce0b0 fffce8'),
    [STUFF.dark]: ramp('181428 242038 343450 505070 8080a0'),
    [STUFF.lamp]: ramp('a83018 e06018 fc9828 fcd060 fffcc0'),
    white: ramp('505080 8088b0 b0b8d8 e0e8f8 ffffff'),
    wood: ramp('3c1828 6c3028 a05030 d08040 f0b070'),
  },
};
const SOOT = ramp('0c0810 1c1420 30242c 4c3c40 74605c');
const BOMB = ramp('0c0a1c 1c1c38 343860 5c6898 c8d8f8');
// from the middle of a bang to the last of its smoke
const FIRE = [
  ramp('fcd060 fce890 fffcc0 ffffff ffffff'),
  ramp('e06018 f89020 fcc040 fce870 ffffd0'),
  ramp('982018 c83818 f06820 f89c30 fcd060'),
  ramp('401828 6c2020 a03820 d06028 f09038'),
  ramp('281c30 40303c 5c4850 7c6468 a08c88'),
  ramp('484058 605870 7c7488 a09cac c8c4d0'),
];
const SIGN = 96; // dots across an app's mark, before it is laid into the floor
const SUN = (() => {
  const v = [0.46, 0.72, 0.52];
  const l = Math.hypot(...v);
  return v.map((c) => c / l);
})();

// colours can be added to and taken from what is already there: shadows and light
const blend = (px, i, r, g, b) => {
  const c = px[i];
  const ch = (n, k) => Math.min(255, Math.round(((c >> n) & 255) * k));
  px[i] = (255 << 24) | (ch(16, b) << 16) | (ch(8, g) << 8) | ch(0, r);
};

export function layers(stage) {
  let sign = null;
  const woodcuts = new Map();
  const block = Object.assign(document.createElement('canvas'), { width: SIGN, height: SIGN });
  const ink = block.getContext('2d', { willReadFrequently: true });
  let g, out, tex, floor, inlay, ground, rows, scenery, wall, raster, tone, group, hue, shots, last, names;
  const models = { robot: mesh(PARTS.robot, 2), dog: mesh(PARTS.dog, 2) };

  // the flat picture of the floor: 20 dots to a metre, seen straight from above
  const SCALE = 20;
  function carpet(view, net = true) {
    const [hw, hz] = [Math.ceil(view.wall.side + 1) * SCALE, Math.ceil(view.Z + 3) * SCALE];
    const [w, h] = [hw * 2, hz * 2];
    const px = new Uint32Array(w * h);
    const put = (r, gg, b) =>
      (255 << 24) | (Math.round(b * 255) << 16) | (Math.round(gg * 255) << 8) | Math.round(r * 255);
    const boards = ramp('54283c 78383c 9c5040 b86c48 d08c58');
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const [x, z] = [(i - hw) / SCALE, (j - hz) / SCALE];
        const inside = Math.abs(x) < view.X + 0.28 && Math.abs(z) < view.Z;
        const row = Math.floor(j / 6);
        const board = Math.floor((i + row * 53) / 58);
        let k = 2 + chance(board, row) * 1.4;
        if (chance(i >> 2, row * 7 + (j % 6)) > 0.75) k -= 0.6;
        if (j % 6 === 5 || (i + row * 53) % 58 === 0) k = 0.8;
        if (!inside) k -= 0.9;
        // a ring in the middle and a border, let into the wood in a lighter one
        const r = Math.hypot(x, z * 1.0);
        const line =
          inside &&
          (Math.abs(r - 1.25) < 0.05 ||
            Math.abs(Math.abs(x) - view.X + 0.95) < 0.04 ||
            Math.abs(Math.abs(z) - view.Z + 0.28) < 0.04);
        let c = boards[clamp(Math.floor(k + 0.5 * ((i + j) & 1)), 0, 4)];
        if (line) c = [0.93, 0.78, 0.5];
        const n = ((z + view.Z) / (view.Z * 2)) * (DASHES * 2 - 1);
        if (net && inside && Math.abs(x) < 0.09 && n > 0 && Math.floor(n) % 2 === 0) c = [0.97, 0.97, 1];
        px[j * w + i] = put(...c);
      }
    return { px, w, h, hw, hz };
  }

  function room(view) {
    const { w, h } = g;
    floor = carpet(view);
    // for every line of the screen: how far away the floor is there, and how wide a dot is
    rows = Array.from({ length: h }, (_, y) => {
      const u = (g.y + (y + 0.5) * g.dot - view.cy) / view.f;
      const z = (u * view.d) / (view.sin + u * view.cos);
      const s = view.f / (view.d - z * view.cos);
      return { z, step: g.dot / s, from: (g.x + g.dot / 2 - view.cx) / s };
    });
    const foot = sharp(g.row(view.see(0, 0, view.wall.back)[1]));
    wall = { foot, solid: new Uint32Array(w * h) };
    const stone = ramp('2c2448 443860 645478 8c7890 b8a4a8 e0ccb8');
    const gaps = view.gaps.map((gap) =>
      [-1, 1].map((s) => sharp(g.col(view.see(gap.x + (s * gap.w) / 2, 0, view.wall.back)[0]))),
    );
    for (let y = 0; y < foot; y++)
      for (let x = 0; x < w; x++) {
        const near = gaps.find(([a, b]) => x >= a && x < b);
        if (near) {
          // a deep sill, and the frame's shadow
          const up = foot - y;
          if (up <= 5) wall.solid[y * w + x] = fifteen(...stone[up === 5 ? 5 : up > 2 ? 3 : 1], x, y);
          continue;
        }
        const row = Math.floor((foot - y) / 11);
        const i = (x + (row & 1) * 11) % 22;
        const j = (foot - y) % 11;
        let k =
          2.1 +
          chance(Math.floor((x + (row & 1) * 11) / 22), row) * 0.9 +
          (chance(x >> 1, y >> 1) - 0.5) * 0.5;
        if (i === 0 || j === 0) k = 0.6;
        else if (i === 1 || j === 10) k += 0.9;
        const right = gaps.find(([a]) => a > x);
        const leftOf = gaps.find(([, b]) => x >= b && x - b < 4);
        if (right && right[0] - x <= 4) k -= 1.2;
        if (leftOf) k = 4.4;
        k += (1 - y / foot) * 0.6;
        const [a, b] = [Math.floor(clamp(k, 0, 5)), Math.ceil(clamp(k, 0, 5))];
        wall.solid[y * w + x] = fifteen(...stone[GRAIN[(y & 3) * 4 + (x & 3)] < k - a ? b : a], x, y);
      }
    ground = lay(view, floor);
    // inside the ring there is room for a mark. For each dot there: which board lies under it, and which part of the mark it would show
    const whole = lay(view, carpet(view, false));
    inlay = [];
    for (let y = Math.max(0, foot); y < h; y++) {
      const { z, step, from } = rows[y];
      if (Math.abs(z) > 1.2) continue;
      for (let x = 0; x < w; x++) {
        const mx = from + x * step;
        if (Math.hypot(mx, z) < 1.2)
          inlay.push({ i: y * w + x, x, y, u: mx / 2.09 + 0.5, v: z / 2.09 + 0.5, wood: whole[y * w + x] });
      }
    }
    // three strips of country, each as wide as 512 dots and joined at the ends
    const wave = (x, list) =>
      list.reduce((s, [n, a, p]) => s + Math.sin((x / 512) * Math.PI * 2 * n + p) * a, 0);
    scenery = Array.from({ length: 512 }, (_, x) => ({
      far:
        46 +
        wave(x, [
          [2, 7, 0],
          [5, 4, 1],
          [11, 2.4, 4],
          [23, 1.2, 2],
        ]),
      mid:
        25 +
        wave(x, [
          [3, 5, 2],
          [7, 2, 0],
        ]),
      tree:
        13 +
        Math.abs(
          wave(x, [
            [13, 5, 1],
            [29, 3, 3],
            [47, 1.6, 0],
          ]),
        ),
    }));
  }
  // the floor, line by line: each line takes its own cut through the flat picture
  function lay(view, floor) {
    const { w, h } = g;
    const { foot } = wall;
    const ground = new Uint32Array(w * h);
    for (let y = Math.max(0, foot); y < h; y++) {
      const { z, step, from } = rows[y];
      const line = clamp(Math.floor(z * SCALE + floor.hz), 0, floor.h - 1) * floor.w;
      const deep = clamp((view.wall.back + 1.6 - z) / 1.6);
      for (let x = 0; x < w; x++) {
        const mx = from + x * step;
        const i = y * w + x;
        ground[i] = floor.px[line + clamp(Math.floor(mx * SCALE + floor.hw), 0, floor.w - 1)];
        if (deep > GRAIN[(y & 3) * 4 + (x & 3)]) blend(ground, i, 0.62, 0.55, 0.7);
        // the openings throw light on it
        const lit = view.gaps.some((q) => Math.abs(mx + (z - view.wall.back) * 0.34 - q.x) < q.w / 2 - 0.1);
        if (lit && z < view.Z + 0.3 && z > view.wall.back + 0.4) blend(ground, i, 1.2, 1.16, 0.98);
      }
    }
    return ground;
  }

  // The mark of the app that is being shown lies in the floor. It changes the way things changed then: into ever bigger squares, and out of them again.
  const inlaid = (k, t) => {
    if (!sign?.now || k <= 0) return;
    const turn = clamp((t - sign.t) / 0.37);
    const bits = sign.now;
    const coarse = Math.max(1 - turn, 1 - k);
    const square = 1 + Math.floor(coarse * 5) * 3;
    const at = (q) => clamp(Math.floor((Math.floor((q * SIGN) / square) + 0.5) * square), 0, SIGN - 1);
    const phase = (t * 0.55) % 1;
    const on = (u, v) => {
      return u > 0 && v > 0 && u < 1 && v < 1 && bits[at(v) * SIGN + at(u)] > 100;
    };
    for (const { i, x, y, u, v, wood } of inlay) {
      if (GRAIN[(y & 3) * 4 + (x & 3)] > k) continue;
      out[i] = wood;
      if (on(u, v)) {
        const c = wood & 255; // the grain of the boards goes on through it
        // A four-pixel highlight crosses the lacquer in the direction of the inlay.
        const g = c / 600;
        const strip =
          sign.mode === 'orbit'
            ? Math.hypot(u - 0.5, v - 0.5) * 2
            : sign.mode === 'attract'
              ? Math.abs(u - 0.5) * 2
              : sign.mode === 'pour'
                ? v
                : u;
        const glint = Math.abs(strip - phase) < 0.048 ? 0.21 : 0;
        const [r, b, a] = sign.ink;
        out[i] = fifteen(r + g + glint, b + g + glint, a + g + glint, x, y);
      } else if (on(u, v - 0.022)) blend(out, i, 0.6, 0.55, 0.6);
    }
  };

  // one figure, drawn small from its model: tones, not colours, and a dark line round it
  function shoot(view, model, parts, matrices, who, mood, soot = 0) {
    const { at, normal, part, faces } = model;
    const n = part.length;
    const corners = new Array(n);
    const id = ++group.n;
    const ramps = { ...RAMPS.all, ...RAMPS[who] };
    let box = [1e9, 1e9, -1e9, -1e9];
    for (let i = 0; i < n; i++) {
      const m = matrices[part[i]];
      const [x, y, z] = [at[i * 3], at[i * 3 + 1], at[i * 3 + 2]];
      const [a, b, c] = [normal[i * 3], normal[i * 3 + 1], normal[i * 3 + 2]];
      const [px, py, s] = view.see(
        m[0] * x + m[1] * y + m[2] * z + m[3],
        m[4] * x + m[5] * y + m[6] * z + m[7],
        m[8] * x + m[9] * y + m[10] * z + m[11],
      );
      let l =
        (m[0] * a + m[1] * b + m[2] * c) * SUN[0] +
        (m[4] * a + m[5] * b + m[6] * c) * SUN[1] +
        (m[8] * a + m[9] * b + m[10] * c) * SUN[2];
      l = l * 0.62 + 0.42;
      const [u, v] = [g.col(px), g.row(py)];
      box = [Math.min(box[0], u), Math.min(box[1], v), Math.max(box[2], u), Math.max(box[3], v)];
      corners[i] = [u, v, s, l, x, y, z];
    }
    const [ex, ey, shut, glad] = mood ?? [0, 0, 0, 0];
    for (let f = 0; f < faces.length; f += 3) {
      const [a, b, c] = [corners[faces[f]], corners[faces[f + 1]], corners[faces[f + 2]]];
      const p = parts[part[faces[f]]];
      // after a bang they are black all over, and come clean one piece at a time
      const dirty = soot > 0.2 + ((part[faces[f]] * 7) % 18) * 0.035;
      const colours = dirty
        ? SOOT
        : p.stuff === STUFF.face
          ? ramps[STUFF.shell]
          : (ramps[p.stuff] ?? ramps[p.ramp] ?? ramps.wood);
      const [hx, hy, hz] = p.half;
      const code = id * 64 + part[faces[f]] + 1;
      raster.triangle(a, b, c, (i, ka, kb, kc) => {
        const l = ka * a[3] + kb * b[3] + kc * c[3];
        let shade = colours[clamp(Math.floor(l * 5.2), 0, 4)];
        if (p.stuff === STUFF.face && ka * a[6] + kb * b[6] + kc * c[6] > hz * 0.8) {
          const [x, y] = [(ka * a[4] + kb * b[4] + kc * c[4]) / hx, (ka * a[5] + kb * b[5] + kc * c[5]) / hy];
          if (Math.abs(x) < 0.79 && Math.abs(y) < 0.72) {
            shade = x + y > 1.0 && x + y < 1.22 ? [0.2, 0.24, 0.36] : [0.07, 0.07, 0.14];
            const [qx, qy] = [Math.abs(x - ex * 0.12) - 0.36, y - ey * 0.12];
            const eye =
              glad > 0.3
                ? Math.abs(qy + Math.abs(qx) * 1.8 - 0.2) < 0.2 && Math.abs(qx) < 0.25
                : Math.abs(qx) < 0.14 && Math.abs(qy) < (shut > 0.5 ? 0.09 : 0.42);
            if (eye) shade = [0.78, 1, 0.72];
          } else shade = !dirty && Math.abs(x) < 0.86 && Math.abs(y) < 0.82 ? ramps[STUFF.pale][3] : shade;
        }
        if (p.stuff === 'glass')
          shade = p.show((ka * a[4] + kb * b[4] + kc * c[4]) / hx, (ka * a[5] + kb * b[5] + kc * c[5]) / hy);
        hue[i] = fifteen(...shade, 1, 1);
        tone[i] = code;
      });
    }
    group.boxes.push([id, ...box]);
  }

  // a dark line where a figure ends, and a soft one where one part lies over another
  function outline() {
    const { w, h } = g;
    const dark = fifteen(...INK, 1, 1);
    for (const [id, x0, y0, x1, y1] of group.boxes)
      for (let y = Math.max(1, Math.floor(y0) - 2); y < Math.min(h - 1, y1 + 2); y++)
        for (let x = Math.max(1, Math.floor(x0) - 2); x < Math.min(w - 1, x1 + 2); x++) {
          const i = y * w + x;
          const c = tone[i];
          const mine = c >> 6 === id;
          if (mine) {
            out[i] = hue[i];
            const under = tone[i + w];
            if (under >> 6 === id && under !== c && raster.near[i] > raster.near[i + w] * 1.0025)
              out[i] = dark;
          } else if (
            c >> 6 < id &&
            (tone[i - 1] >> 6 === id ||
              tone[i + 1] >> 6 === id ||
              tone[i - w] >> 6 === id ||
              tone[i + w] >> 6 === id)
          )
            out[i] = dark;
        }
  }

  const shadow = (view, x, z, rx, rz) => {
    const [px, py, s] = view.see(x, 0, z);
    const [cx, cy, a, b] = [g.col(px), g.row(py), (rx * s) / g.dot, (rz * s * view.sin) / g.dot];
    for (let y = Math.max(0, Math.floor(cy - b)); y <= Math.min(g.h - 1, cy + b); y++)
      for (let q = Math.max(0, Math.floor(cx - a)); q <= Math.min(g.w - 1, cx + a); q++)
        if (((q - cx) / a) ** 2 + ((y - cy) / b) ** 2 < 1) blend(out, y * g.w + q, 0.5, 0.46, 0.62);
  };

  // a ball of fire or smoke, five tones and a dark edge; hot: 0 white, 1 smoke. The last of it goes dot by dot
  const puff = (cx, cy, r, hot, left = 1) => {
    const tones = FIRE[clamp(Math.floor(hot * FIRE.length), 0, FIRE.length - 1)];
    for (let y = Math.max(0, Math.floor(cy - r - 1)); y <= Math.min(g.h - 1, cy + r + 1); y++)
      for (let x = Math.max(0, Math.floor(cx - r - 1)); x <= Math.min(g.w - 1, cx + r + 1); x++) {
        const [u, v] = [(x + 0.5 - cx) / r, (y + 0.5 - cy) / r];
        const l = u * u + v * v;
        if (l > 1 || GRAIN[(y & 3) * 4 + (x & 3)] > left) continue;
        const lit = clamp(-u * 0.4 - v * 0.6 + Math.sqrt(1 - l) * 0.55 + 0.1, 0, 1);
        out[y * g.w + x] = fifteen(...tones[clamp(Math.floor(lit * 5.4), 0, 4)], 1, 1);
      }
  };
  const bang = (view, { x, z, t: long }) => {
    const t = Math.floor(long * 15) / 15;
    const [px, py, s] = view.see(x, 0.4, z);
    const [cx, cy, m] = [g.col(px), g.row(py), s / g.dot];
    // light first: sixteen points around the middle
    if (t < 0.2) {
      const far = m * (1.3 + t * 7);
      for (let y = Math.max(0, Math.floor(cy - far)); y < Math.min(g.h, cy + far); y++)
        for (let q = Math.max(0, Math.floor(cx - far)); q < Math.min(g.w, cx + far); q++) {
          const [u, v] = [q - cx, y - cy];
          const reach = far * (0.45 + 0.55 * Math.abs(Math.cos(Math.atan2(v, u) * 8)) ** 6);
          if (Math.hypot(u, v) < reach)
            out[y * g.w + q] = fifteen(
              ...(Math.hypot(u, v) < reach * 0.7 ? [1, 1, 1] : [1, 0.86, 0.36]),
              1,
              1,
            );
        }
    }
    const list = [];
    for (let i = 0; i < 26; i++) {
      const [a, far, late] = [chance(i, 3) * TAU, chance(i, 5), chance(i, 8) * 0.22];
      const u = (t - late) / 1.9;
      if (u < 0 || u > 1) continue;
      const out_ = (1 - (1 - u) ** 4) * (0.35 + far * 1.15);
      list.push([
        cx + Math.cos(a) * out_ * m,
        cy + (Math.sin(a) * out_ * 0.62 - u * u * 1.5) * m,
        (0.2 + (1 - far) * 0.3) * m * clamp(u * 9) * (1 + u * 0.5),
        clamp(u * 1.9 + far * 0.15),
        clamp((1 - u) * 2.6),
        i,
      ]);
    }
    list.sort((a, b) => b[3] - a[3]);
    for (const [x0, y0, r, hot, left] of list) puff(x0, y0, r, hot, left);
    // and a few splinters, that fall where they like
    for (let i = 0; i < 14; i++) {
      const [vx, vy] = [(chance(i, 21) - 0.5) * 6.5, 2.4 + chance(i, 22) * 3.4];
      const [q, y] = [cx + vx * t * m * 0.7, cy - (vy * t - 4.4 * t * t) * m * 0.8];
      if (t > 1.4 || q < 1 || y < 1 || q >= g.w - 2 || y >= g.h - 2) continue;
      for (const o of [0, 1, g.w, g.w + 1])
        out[Math.floor(y) * g.w + Math.floor(q) + o] = fifteen(
          ...(i & 1 ? [0.99, 0.8, 0.3] : [0.14, 0.1, 0.18]),
          1,
          1,
        );
    }
  };
  // thin smoke from the top of somebody's head
  const fumes = (view, bat, t) => {
    const [px, py, s] = view.see(bat.side * (view.X + 0.5), 1.15, bat.z);
    for (let i = 0; i < 5; i++) {
      const u = (t * 0.7 + i / 5) % 1;
      puff(
        g.col(px) + (Math.sin(u * 7 + i) * 0.1 * s) / g.dot,
        g.row(py) - (u * 0.75 * s) / g.dot,
        ((0.05 + u * 0.09) * s) / g.dot,
        1,
        clamp((1 - u) * 1.8) * clamp(bat.soot * 3 - 0.6),
      );
    }
  };

  const plank = [{ shape: 'box', half: [BAT.thick, BAT.tall / 2, BAT.half], r: 0.03, ramp: 'white' }];
  const plankModel = mesh(plank, 1);
  const set = [
    { shape: 'box', half: [TELLY.w / 2, TELLY.h / 2, TELLY.d / 2], r: 0.05, ramp: 'wood' },
    {
      shape: 'box',
      half: [TELLY.w * 0.33, TELLY.h * 0.36, 0.02],
      r: 0.015,
      stuff: 'glass',
      show: () => [0.05, 0.06, 0.1],
    },
    { shape: 'rod', half: [0.012, 0.16, 0.012], r: 0.012, stuff: STUFF.dark },
    { shape: 'rod', half: [0.012, 0.16, 0.012], r: 0.012, stuff: STUFF.dark },
  ];
  const setModel = mesh(set, 1);

  return {
    // which app the floor belongs to: `draw` paints its mark on a small square canvas
    sign(app, draw, t, held) {
      if (!woodcuts.has(app)) {
        ink.clearRect(0, 0, SIGN, SIGN);
        draw(ink, app, SIGN / 2, SIGN / 2, SIGN);
        const data = ink.getImageData(0, 0, SIGN, SIGN).data;
        const bits = new Uint8Array(SIGN * SIGN);
        for (let i = 0; i < bits.length; i++) bits[i] = data[i * 4 + 3];
        if (woodcuts.size >= 8) woodcuts.delete(woodcuts.keys().next().value);
        woodcuts.set(app, bits);
      }
      const tint = { orbit: [0.21, 0.58, 0.79], attract: [0.76, 0.18, 0.27], pour: [0.24, 0.69, 0.55] }[
        app.motion
      ] ?? [0.75, 0.58, 0.2];
      sign = { now: woodcuts.get(app), mode: app.motion, ink: tint, t: sign && !held ? t : t - 1 };
    },
    size(view) {
      g = grid(view, per(view, 5, 3));
      out = new Uint32Array(g.w * g.h);
      hue = new Uint32Array(g.w * g.h);
      tone = new Uint32Array(g.w * g.h);
      raster = new Raster(g.w, g.h);
      stage?.drop(tex);
      tex = stage?.texture(g.w, g.h, { mips: true, data: new Uint8Array(out.buffer) });
      last = -1;
      room(view);
      names = null;
    },
    draw({ view, rally, lift = 0, t = 0 }) {
      const { w, h } = g;
      const { foot, solid } = wall;
      const slide = rally.ball.x * 1.6 + t * 2.2;
      /* the sky and the country, one strip behind the other */
      const [p1, p2, p3] = [slide * 0.6, slide * 1.8, slide * 4].map((v) => Math.floor(v) + 5120);
      for (let y = 0; y < foot; y++) {
        const k = y / foot;
        const sky = [mix(0.22, 1, k ** 1.4), mix(0.42, 0.84, k), mix(0.86, 0.66, k)];
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          if (solid[i]) {
            out[i] = solid[i];
            continue;
          }
          const up = foot - y;
          const [a, b, c] = [
            scenery[(x + p1) & 511].far,
            scenery[(x + p2) & 511].mid,
            scenery[(x + p3) & 511].tree,
          ];
          if (up < c)
            out[i] = fifteen(
              ...(up > c - 2
                ? [0.5, 0.72, 0.24]
                : chance((x + p3) >> 1, y >> 1) > 0.6
                  ? [0.2, 0.44, 0.26]
                  : [0.12, 0.3, 0.26]),
              x,
              y,
            );
          else if (up < b) {
            const l = up > b - 2 ? 1 : ((x + p2 + up * 2) % 23 < 9 ? 0.72 : 0.6) + (up / b) * 0.2;
            out[i] = fifteen(0.52 * l, 0.8 * l, 0.36 * l, x, y);
          } else if (up < a) {
            const l = scenery[(x + p1 + 3) & 511].far > a ? 0.9 : 0.68;
            out[i] = fifteen(
              mix(0.48, 0.86, l * (up / a)),
              mix(0.44, 0.74, l * (up / a)),
              mix(0.72, 0.84, l),
              x,
              y,
            );
          } else {
            const cloud =
              Math.sin((x + p1 * 1.4) * 0.05) + Math.sin((x + p1) * 0.021 + y * 0.12) + Math.sin(y * 0.4 + 1);
            out[i] = cloud > 1.35 ? fifteen(1, mix(0.9, 0.95, k), 0.94, x, y) : fifteen(...sky, x, y);
          }
        }
      }
      /* the floor, with a mark in it, and the sky: every second dot takes a little of what stands above the line */
      out.set(ground.subarray(foot * w), foot * w);
      inlaid(lift, rally.t);
      for (let y = foot; y < Math.min(h, foot * 2); y++) {
        const mirror = foot * 2 - y;
        const k = 0.19 * clamp(mirror / foot);
        for (let x = y & 1; x < w; x += 2) {
          if (solid[(foot - 8) * w + x] || mirror >= foot) continue;
          const i = y * w + x;
          const [c, o] = [out[mirror * w + x], out[i]];
          const add = (n) => Math.min(255, ((o >> n) & 255) + ((c >> n) & 255) * k) | 0;
          out[i] = (255 << 24) | (add(16) << 16) | (add(8) << 8) | add(0);
        }
      }
      /* two kerbs: a light top and a darker front */
      const kerb = (z0, z1) => {
        const [xa, top0] = view.see(-view.X - 0.3, KERB.tall, z0);
        const [, top1] = view.see(0, KERB.tall, z1);
        const [, low] = view.see(0, 0, z1);
        const [xb] = view.see(-view.X - 0.3, 0, z1);
        for (let y = sharp(g.row(top0)); y < sharp(g.row(low)); y++) {
          const k = (g.y + y * g.dot - top0) / (low - top0);
          const x0 = sharp(g.col(mix(xa, xb, k)));
          const face = g.y + y * g.dot > top1;
          for (let x = Math.max(0, x0); x < Math.min(w, w - x0); x++) {
            const seam = (x - w / 2 + 600) % 24 === 0;
            const c = RAMPS.all.white[seam ? 1 : face ? 1 : y === sharp(g.row(top0)) ? 4 : 3];
            out[y * w + x] = fifteen(...c, x, y);
          }
        }
      };
      kerb(-view.Z - KERB.wide, -view.Z);
      /* the name: metal, the way everybody drew metal then: sky above, earth below, a white line between */
      const { name } = view;
      const [bw, bh] = [sharp(name.bw / g.dot), Math.max(1, sharp(name.bh / g.dot))];
      const top = sharp(g.row(name.y) - lift * foot * 1.2);
      const left = w / 2 - sharp((name.cols * bw) / 2);
      names ??= new Set(name.blocks.map((b) => b.row * 999 + b.col));
      const is = (c, r) => names.has(r * 999 + c);
      const tall = bh * 6;
      const metal = (k) => {
        const stops = [
          [0, [0.1, 0.16, 0.5]],
          [0.3, [0.34, 0.6, 0.96]],
          [0.47, [0.94, 0.98, 1]],
          [0.5, [0.36, 0.14, 0.1]],
          [0.75, [0.95, 0.56, 0.16]],
          [1, [1, 0.96, 0.62]],
        ];
        const n = stops.findIndex(([at]) => at >= k);
        if (n <= 0) return stops[0][1];
        const [[a, ca], [b, cb]] = [stops[n - 1], stops[n]];
        return ca.map((v, i) => mix(v, cb[i], (k - a) / (b - a)));
      };
      for (const pass of [0, 1, 2])
        for (const b of name.blocks) {
          const [x0, y0] = [left + b.col * bw, top + b.row * bh];
          for (let j = pass ? 0 : -1; j < bh + (pass ? 0 : 2); j++)
            for (let i = pass ? 0 : -1; i < bw + (pass ? 0 : 2); i++) {
              const [x, y] = [x0 + i, y0 + j];
              if (y < 0 || x < 0 || x >= w || y >= foot + 20) continue;
              const o = y * w + x;
              if (pass === 0) out[o] = fifteen(...INK, 1, 1);
              else if (pass === 1) {
                const [l, r, u, d] = [
                  !is(b.col - 1, b.row) && i === 0,
                  !is(b.col + 1, b.row) && i === bw - 1,
                  !is(b.col, b.row - 1) && j === 0,
                  !is(b.col, b.row + 1) && j === bh - 1,
                ];
                const k = ((y - top) % (bh * 7)) / tall;
                const shine = Math.abs(((((x + y * 0.5 - t * 46) % 420) + 420) % 420) - 60) < 5;
                const c = u || l ? [1, 1, 0.94] : d || r ? [0.36, 0.2, 0.34] : shine ? [1, 1, 1] : metal(k);
                out[o] = fifteen(...c, x, y);
              }
            }
        }

      /* the people: twelve new drawings a second. Shadows first. */
      const beat = Math.floor(rally.t * 12);
      if (beat !== last || !shots) {
        last = beat;
        shots = pose(rally);
      }
      const { bats, ball, dog } = rally;
      for (const bat of bats) {
        shadow(view, bat.side * (rally.X + 0.55), bat.z + 0.03, 0.38, 0.3);
        shadow(view, bat.side * (rally.X + 0.06), bat.z + 0.05, 0.2, BAT.half + 0.12);
      }
      shadow(view, dog.x, dog.z + 0.05, 0.3, 0.22);
      if (rally.kind !== 'gone') shadow(view, ball.x + 0.05, ball.z + 0.05, BALL * 1.1, BALL * 1.1);
      if (rally.boom) shadow(view, rally.boom.x, rally.boom.z, 0.55, 0.42);
      raster.clear();
      tone.fill(0);
      group = { n: 0, boxes: [] };
      const back = -view.Z - TELLY.back;
      const place = (x, y, z) => moves.place(x, y, z);
      set[1].show = (x, y) => {
        const [u, v] = [x / 0.86, -y / 0.82];
        const near = (a, b, c) => Math.abs(a - b) < c;
        const lit =
          bats.some((bat) => near(u, bat.side * 0.95, 0.07) && near(v, bat.z / rally.Z, 0.2)) ||
          (near(u, ball.x / rally.X, 0.09) && near(v, ball.z / rally.Z, 0.12)) ||
          (near(u, 0, 0.03) && Math.floor(v * 8) & 1);
        return lit ? [0.92, 0.96, 1] : [0.05, 0.06, 0.12];
      };
      shoot(
        view,
        setModel,
        set,
        [
          place(TELLY.x, TELLY.h / 2 + 0.03, back),
          place(TELLY.x - TELLY.w * 0.1, TELLY.h / 2 + 0.04, back + TELLY.d / 2 + 0.005),
          moves.chain(place(TELLY.x - 0.09, TELLY.h + 0.15, back), moves.about.z(0.5)),
          moves.chain(place(TELLY.x + 0.09, TELLY.h + 0.15, back), moves.about.z(-0.55)),
        ],
        'all',
      );
      const { left: a, right: b, dog: c, faces } = shots;
      const people = [
        [bats[0].z, () => shoot(view, models.robot, PARTS.robot, a, 'left', faces[0], bats[0].soot)],
        [bats[1].z, () => shoot(view, models.robot, PARTS.robot, b, 'right', faces[1], bats[1].soot)],
        [dog.z, () => shoot(view, models.dog, PARTS.dog, c, 'dog', faces[2])],
        ...bats.map((bat) => [
          bat.z + 0.01,
          () =>
            shoot(
              view,
              plankModel,
              plank,
              [place(bat.side * (rally.X - bat.kick * 0.05), BAT.tall / 2 + 0.02, bat.z)],
              'all',
            ),
        ]),
      ];
      for (const [, draw] of people.sort((p, q) => p[0] - q[0])) draw();
      outline();
      /* the ball: four tones, a spot that turns, and where it was a moment ago */
      const bomb = rally.kind === 'bomb';
      const hurry = bomb && Math.floor(rally.t * (rally.burn > 0.4 ? 3 : 9)) & 1 && rally.burn < 0.75;
      const globe = (x, z, up, alpha) => {
        const [px, py, s] = view.see(x, BALL + up, z);
        const [cx, cy, r] = [g.col(px), g.row(py), (BALL * s) / g.dot];
        for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++)
          for (let q = Math.floor(cx - r - 1); q <= cx + r + 1; q++) {
            if (q < 0 || y < 0 || q >= w || y >= h) continue;
            const [u, v] = [(q + 0.5 - cx) / r, (y + 0.5 - cy) / r];
            const l = u * u + v * v;
            if (l > 1.25 || (alpha < 1 && (q + y) & 1)) continue;
            const i = y * w + q;
            if (l > 1) {
              if (alpha === 1) out[i] = fifteen(...INK, 1, 1);
              continue;
            }
            const n = Math.sqrt(1 - l);
            const m = ball.turn;
            const p = [0, 1, 2].map((k) => m[k] * u + m[3 + k] * -v + m[6 + k] * n);
            const band = !bomb && Math.abs(p[1]) < 0.17;
            const lit = u * 0.35 + -v * 0.7 + n * 0.62;
            const c0 = (band ? RAMPS.all[STUFF.lamp] : bomb ? (hurry ? FIRE[2] : BOMB) : RAMPS.all.white)[
              clamp(Math.floor(lit * 3.2 + 1.7), 0, 4)
            ];
            if (alpha < 1) blend(out, i, 1.25, 1.25, 1.3);
            else out[i] = fifteen(...c0, 1, 1);
          }
      };
      if (rally.kind !== 'gone') {
        if (!ball.held)
          for (const k of [3, 2, 1])
            globe(ball.x - ball.vx * k * 0.022, ball.z - ball.vz * k * 0.022, ball.h, 0.5);
        globe(ball.x, ball.z, ball.h, 1);
      }
      // the fuse gets shorter; whoever has the bomb at the end of it has bad luck
      if (bomb) {
        const [px, py, s] = view.see(ball.x, BALL * 2 + ball.h, ball.z);
        const [cx, cy, m] = [g.col(px), g.row(py), s / g.dot];
        const long = 5 + rally.burn * 9;
        for (let i = 0; i < long; i++) {
          const [q, y] = [Math.round(cx + Math.sin(i * 0.34) * 2.4), Math.round(cy + 0.04 * m - i)];
          if (y > 0 && q > 0 && q < w - 1)
            out[y * w + q] = out[y * w + q + 1] = fifteen(...(i < 3 ? BOMB[3] : [0.9, 0.82, 0.6]), 1, 1);
        }
        const [sx, sy] = [cx + Math.sin(long * 0.34) * 2.4 + 0.5, cy + 0.04 * m - long];
        const big = 3 + (Math.floor(rally.t * 20) & 1) * 2;
        for (let j = -big; j <= big; j++)
          for (let i = -big; i <= big; i++) {
            const ray =
              Math.min(Math.abs(i), Math.abs(j)) < 1 ||
              (Math.abs(i) === Math.abs(j) && Math.abs(i) < big - 1);
            const [q, y] = [Math.floor(sx) + i, Math.floor(sy) + j];
            if (ray && q >= 0 && y >= 0 && q < w && y < h)
              out[y * w + q] = fifteen(...(Math.abs(i) + Math.abs(j) < 2 ? [1, 1, 1] : [1, 0.76, 0.2]), 1, 1);
          }
      }
      for (const bat of bats) if (bat.soot > 0.25) fumes(view, bat, rally.t);
      if (rally.boom) bang(view, rally.boom);
      kerb(view.Z, view.Z + KERB.wide);
      stage?.upload(tex, w, h, new Uint8Array(out.buffer), { mips: true });
      return { tex, tube: 'tube', ...g.cover, px: out };
    },
  };
}
