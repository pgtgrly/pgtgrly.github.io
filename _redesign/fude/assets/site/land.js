/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The valley floor: how high it lies, where the stream runs, and the name, cut into it as terraced fields.
import { GLYPH } from './kit/strokes.js';
import { clamp, dice, mix, noise, smooth } from './chance.js';
import {
  BEGINS,
  ENDS,
  FLAT,
  FLOWS,
  GROWS,
  LINE,
  SLEEPS,
  SOAKS,
  SWAYS,
  SWELL,
  TAPER,
  TRAIL,
  pigment,
} from './brush.js';

const SPLIT = 26; // in front of this line the valley opens to the wide river
const TILE = 30; // the ground is drawn in tiles of so many squares a side
const PLOT = 7.6; // how long one field is before the next bank crosses the letter
const GRASS = pigment('#5b8f56');
const DEEP_GRASS = pigment('#2f7257');
const STRAW = pigment('#b98b45');
const WATER = pigment('#2f6592');

const segment = (px, pz, ax, az, bx, bz) => {
  const dx = bx - ax;
  const dz = bz - az;
  const t = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1e-9));
  return [Math.hypot(px - ax - dx * t, pz - az - dz * t), t];
};

export class Land {
  // rows: [{ text, x, near, far, wide }]: a line of the name, from which z to which z it lies and how wide it is
  // bank: half the width of a letter's stroke. squash: how much longer than wide things are laid out, because we look along the ground
  // eye: how far in front the opening view stands. The letters open like a fan from there, so that from there they stand up straight
  // waters: the stream and its ditches, paths: where people walk; both are lists of [x, z, half the width]
  constructor({ rows, waters, paths, bank, squash, rise, box, eye }) {
    Object.assign(this, { rows, waters, paths: [], bank, squash, rise, box, earth: bank * 0.27 }); // earth: how wide the bank round a field is
    this.walks = paths;
    this.lines = [];
    let row = 0;
    for (const r of rows) {
      const gap = (i) => (r.gap ?? 0.34) - (/AV|VA/.test(r.text.slice(i, i + 2)) ? 0.24 : 0); // slanting neighbours stand closer
      const letters = [...r.text];
      const total = letters.reduce((a, c, i) => a + GLYPH[c][0] + (i < letters.length - 1 ? gap(i) : 0), 0);
      const s = r.wide / total;
      let x = r.x - r.wide / 2;
      letters.forEach((c, i) => {
        const [w, parts] = GLYPH[c];
        for (const part of parts) {
          const line = part.map(([u, v]) => {
            const z = mix(r.near, r.far, v);
            return [((x + u * s) * (eye - z)) / (eye - (r.near + r.far) / 2), z / squash];
          });
          const far = [0];
          for (let k = 1; k < line.length; k++)
            far.push(far[k - 1] + Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]));
          this.lines.push({ line, far, letter: row * 10 + i, long: far.at(-1) });
        }
        x += (w + gap(i)) * s;
      });
      row++;
    }
    this.survey();
  }

  // how far every place is from the nearest letter, and from the stream, once, on a grid
  survey() {
    const [x0, z0, w, d] = this.box;
    const cell = 0.32;
    const nx = Math.ceil(w / cell) + 1;
    const nz = Math.ceil(d / cell) + 1;
    const letters = new Float32Array(nx * nz).fill(99);
    const plots = new Uint8Array(nx * nz);
    const q = this.squash;
    this.lines.forEach((l, li) => {
      const reach = this.bank * 2.6;
      const xs = l.line.map((p) => p[0]);
      const zs = l.line.map((p) => p[1] * q);
      const [i0, i1] = [
        Math.max(0, ((Math.min(...xs) - reach - x0) / cell) | 0),
        Math.min(nx - 1, ((Math.max(...xs) + reach - x0) / cell) | 0),
      ];
      const [j0, j1] = [
        Math.max(0, ((Math.min(...zs) - reach * q - z0) / cell) | 0),
        Math.min(nz - 1, ((Math.max(...zs) + reach * q - z0) / cell) | 0),
      ];
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const px = x0 + i * cell;
          const pz = (z0 + j * cell) / q;
          const k = j * nx + i;
          for (let s = 1; s < l.line.length; s++) {
            const [a, b] = [l.line[s - 1], l.line[s]];
            const [dist, t] = segment(px, pz, a[0], a[1], b[0], b[1]);
            if (dist < letters[k]) {
              letters[k] = dist;
              plots[k] = 1 + ((li * 7 + Math.floor(mix(l.far[s - 1], l.far[s], t) / PLOT + 0.5)) % 250);
            }
          }
        }
    });
    // less than nothing: in the water, or on the path
    const grid = (lines, rough) => {
      const out = new Float32Array(nx * nz).fill(99);
      const reach = 9;
      for (const s of lines)
        for (let n = 1; n < s.length; n++) {
          const [a, b] = [s[n - 1], s[n]];
          const r = Math.max(a[2], b[2]) + reach;
          const [i0, i1] = [
            Math.max(0, ((Math.min(a[0], b[0]) - r - x0) / cell) | 0),
            Math.min(nx - 1, ((Math.max(a[0], b[0]) + r - x0) / cell) | 0),
          ];
          const [j0, j1] = [
            Math.max(0, ((Math.min(a[1], b[1]) - r - z0) / cell) | 0),
            Math.min(nz - 1, ((Math.max(a[1], b[1]) + r - z0) / cell) | 0),
          ];
          for (let j = j0; j <= j1; j++)
            for (let i = i0; i <= i1; i++) {
              const [d, t] = segment(x0 + i * cell, z0 + j * cell, a[0], a[1], b[0], b[1]);
              const v = d - mix(a[2], b[2], t);
              if (v < out[j * nx + i]) out[j * nx + i] = v;
            }
        }
      for (let j = 0; j < nz; j++)
        for (let i = 0; i < nx; i++)
          if (out[j * nx + i] < reach)
            out[j * nx + i] += rough * noise((x0 + i * cell) * 0.3, (z0 + j * cell) * 0.3, 4);
      return out;
    };
    Object.assign(this, {
      nx,
      nz,
      cell,
      letters,
      plots,
      water: grid(this.waters, 0.5),
      paths: grid(this.walks, 0.4),
    });
  }

  read(grid, x, z) {
    const [x0, z0] = this.box;
    const u = clamp((x - x0) / this.cell, 0, this.nx - 1.001);
    const v = clamp((z - z0) / this.cell, 0, this.nz - 1.001);
    const i = u | 0;
    const j = v | 0;
    const k = j * this.nx + i;
    return mix(mix(grid[k], grid[k + 1], u - i), mix(grid[k + this.nx], grid[k + this.nx + 1], u - i), v - j);
  }

  base(x, z) {
    const back = clamp(this.rise.from - z, 0, this.rise.over);
    const edge = this.rise.side + 16 * smooth(20, 50, z);
    const side = smooth(edge, edge + 40, Math.abs(x));
    return (
      this.rise.high * (back / this.rise.over) ** 1.15 +
      side * 9 * (1 + noise(x * 0.03, z * 0.03)) +
      0.35 * noise(x * 0.07, z * 0.07, 2)
    );
  }

  // the height of the ground, with the letters raised and the stream sunk
  y(x, z) {
    const d = this.read(this.letters, x, z);
    const w = this.read(this.water, x, z);
    const { bank, earth } = this;
    const raised = 0.95 * (1 - smooth(bank - 0.1, bank + earth, d));
    const sunk = 0.42 * (1 - smooth(bank - earth * 1.67, bank - earth * 0.73, d));
    return this.base(x, z) + raised - sunk - 0.9 * (1 - smooth(-0.6, 0.5, w));
  }

  mesh() {
    const [x0, z0, w, d] = this.box;
    const [nx, nz] = [Math.min(420, Math.round(w / 0.32)), Math.min(420, Math.round(d / 0.45))];
    const out = new Float32Array((nx + 1) * (nz + 1) * 3);
    const index = new Uint32Array(nx * nz * 6);
    for (let j = 0, k = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const x = x0 + (w * i) / nx;
        const z = z0 + (d * j) / nz;
        out[k++] = x;
        out[k++] = this.y(x, z);
        out[k++] = z;
      }
    // tile by tile, so that only the ones in sight need to be drawn
    const tiles = [];
    let k = 0;
    for (let v = 0; v < nz; v += TILE)
      for (let u = 0; u < nx; u += TILE) {
        const it = { from: k, n: 0, low: [1e9, 1e9, 1e9], high: [-1e9, -1e9, -1e9] };
        const [i1, j1] = [Math.min(nx, u + TILE), Math.min(nz, v + TILE)];
        for (let j = v; j <= j1; j++)
          for (let i = u; i <= i1; i++) {
            const a = j * (nx + 1) + i;
            for (let e = 0; e < 3; e++) {
              const h = out[a * 3 + e];
              if (h < it.low[e]) it.low[e] = h;
              if (h > it.high[e]) it.high[e] = h;
            }
            if (i < i1 && j < j1)
              for (const c of [a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1]) index[k++] = c;
          }
        it.n = k - it.from;
        tiles.push(it);
      }
    return { out, index, tiles };
  }

  // the line where a grid passes a height, as long chains of places
  shore(grid, level) {
    const { nx, nz, cell } = this;
    const [x0, z0] = this.box;
    const ends = new Map();
    const links = [];
    const cut = (a, b, i, j, ii, jj) => {
      const t = (level - a) / (b - a);
      return [x0 + (i + (ii - i) * t) * cell, z0 + (j + (jj - j) * t) * cell];
    };
    for (let j = 0; j < nz - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const k = j * nx + i;
        const under = grid[k] < level;
        if (
          under === grid[k + 1] < level &&
          under === grid[k + nx + 1] < level &&
          under === grid[k + nx] < level
        )
          continue;
        const v = [grid[k], grid[k + 1], grid[k + nx + 1], grid[k + nx]];
        const c = [
          [i, j],
          [i + 1, j],
          [i + 1, j + 1],
          [i, j + 1],
        ];
        const on = [];
        for (let e = 0; e < 4; e++) {
          const f = (e + 1) % 4;
          if (v[e] < level !== v[f] < level)
            on.push([
              cut(v[e], v[f], ...c[e], ...c[f]),
              e < 2 ? (e ? k + 1 + 1e7 : k) : e === 2 ? k + nx : k + 1e7,
            ]);
        }
        for (let n = 0; n + 1 < on.length; n += 2) links.push([on[n], on[n + 1]]);
      }
    links.forEach((l, n) => l.forEach(([, key]) => ends.set(key, [...(ends.get(key) ?? []), n])));
    const used = new Uint8Array(links.length);
    const chains = [];
    for (let n = 0; n < links.length; n++) {
      if (used[n]) continue;
      used[n] = 1;
      const chain = [links[n][0], links[n][1]];
      for (const way of [1, 0])
        for (;;) {
          const tip = way ? chain.at(-1) : chain[0];
          const next = ends.get(tip[1]).find((m) => !used[m]);
          if (next === undefined) break;
          used[next] = 1;
          const [a, b] = links[next];
          const other = a[1] === tip[1] ? b : a;
          if (way) chain.push(other);
          else chain.unshift(other);
        }
      chains.push(chain.map((p) => p[0]));
    }
    return chains;
  }

  put(x, z, up = 0.02, press = 1) {
    return [x, this.y(x, z) + up, z, press];
  }

  // a long chain drawn as a painter draws it: strokes as long as a wrist allows, each lifted before the next is set down
  follow(chain, pad, { least, most, seed, up = 0.05, every = () => 1, ...o }) {
    const roll = dice(seed);
    const far = [0];
    for (let i = 1; i < chain.length; i++)
      far.push(
        far[i - 1] + Math.hypot(chain[i][0] - chain[i - 1][0], (chain[i][1] - chain[i - 1][1]) / this.squash),
      );
    const end = far.at(-1);
    let k = 1;
    const at = (s) => {
      while (k < chain.length - 1 && far[k] < s) k++;
      while (k > 1 && far[k - 1] > s) k--;
      const t = clamp((s - far[k - 1]) / (far[k] - far[k - 1] || 1));
      return [mix(chain[k - 1][0], chain[k][0], t), mix(chain[k - 1][1], chain[k][1], t)];
    };
    let s = roll.in(0, 0.6);
    while (s < end - 0.8) {
      const l = Math.min(roll.in(least, most), end - s + roll.in(0, 0.5));
      const places = [];
      for (let i = 0; i < 8; i++) {
        const [x, z] = at(Math.min(end, s + (l * i) / 7));
        const [x2, z2] = at(Math.min(end, s + (l * i) / 7 + 0.3));
        const w = every(x, z, x2 - x, z2 - z) * roll.in(0.7, 1.25);
        places.push(this.put(x + roll.in(-0.05, 0.05), z + roll.in(-0.08, 0.08), up, w));
      }
      pad.put(places, { seed: roll(), ...o, load: (o.load ?? 1) * roll.in(0.7, 1.15) });
      s += l + roll.in(-0.35, 0.28);
    }
  }

  // which way is downhill from the letter: the banks that face us are heavy, the ones that face away are lean
  facing(x, z) {
    const e = 0.4;
    const gx = this.read(this.letters, x + e, z) - this.read(this.letters, x - e, z);
    const gz = (this.read(this.letters, x, z + e) - this.read(this.letters, x, z - e)) * this.squash;
    const l = Math.hypot(gx, gz) || 1;
    return [gx / l, gz / l];
  }

  // name: strokes for the letters. up, down: for what lies behind them and in front of them, so that what is out of sight need not be drawn
  draw({ name: pad, up, down }) {
    const roll = dice(5);
    // the letters while they sleep: one sweep of a big dry brush for every stroke, round its corners in one go
    for (const l of this.lines) this.sweep(pad, l.line, roll);
    const weigh = (x, z) => {
      const [fx, fz] = this.facing(x, z);
      return 0.36 + 1.15 * smooth(-0.45, 0.85, fz * 0.85 + fx * 0.4);
    };
    for (const [i, chain] of this.shore(this.letters, this.bank + this.earth * 0.4).entries())
      this.follow(chain, pad, {
        least: 4,
        most: 11,
        seed: 40 + i,
        w: this.bank * 0.165,
        tone: 1.5,
        load: 1.12,
        asleep: 0.75,
        flags: SOAKS,
        every: weigh,
      });
    for (const [i, chain] of this.shore(this.letters, this.bank - this.earth * 1.2).entries())
      this.follow(chain, pad, {
        least: 2,
        most: 7,
        seed: 90 + i,
        w: 0.055,
        tone: 0.95,
        load: 0.85,
        asleep: 0.4,
        flags: GROWS,
      });
    // the face of the bank: short strokes down, and grass hanging over it
    for (const chain of this.shore(this.letters, this.bank + 0.1))
      for (let i = 0; i < chain.length; i += 1) {
        const [x, z] = chain[i];
        const [fx, fz] = this.facing(x, z);
        if (fz < 0.15 || roll() < 0.74) continue;
        const l = roll.in(0.3, 1) ** 1.4;
        pad.put(
          [
            this.put(x, z, 0.05),
            [x + fx * 0.25, this.y(x, z) - l * 0.35, z + 0.35],
            [x + fx * 0.3 + roll.in(-0.1, 0.1), this.y(x, z) - l * 0.95, z + 0.5],
          ],
          {
            w: 0.035,
            tone: 1,
            load: 0.9,
            kind: TAPER,
            short: true,
            seed: roll(),
            asleep: roll() < 0.3 ? 0.5 : 0.05,
            dye: roll() < 0.6 ? DEEP_GRASS : undefined,
            flags: SOAKS,
          },
        );
      }
    // banks across the letters, field by field
    for (const l of this.lines)
      for (let s = PLOT * 0.5; s < l.long - 1.2; s += PLOT) {
        let k = 1;
        while (k < l.line.length - 1 && l.far[k] < s) k++;
        const [a, b] = [l.line[k - 1], l.line[k]];
        const t = clamp((s - l.far[k - 1]) / (l.far[k] - l.far[k - 1]));
        const [cx, cz] = [mix(a[0], b[0], t), mix(a[1], b[1], t)];
        const m = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const [nx, nz] = [-(b[1] - a[1]) / m, (b[0] - a[0]) / m];
        const r = this.bank - this.earth;
        for (const o of [0, 0.32])
          pad.put(
            [-1, -0.4, 0.3, 1].map((v) =>
              this.put(
                cx + nx * r * v + (o * (b[0] - a[0])) / m,
                (cz + nz * r * v + (o * (b[1] - a[1])) / m) * this.squash,
                0.1,
                o ? 0.5 : 1,
              ),
            ),
            { w: 0.07, tone: 1, load: 0.9, seed: roll(), asleep: 0.2, flags: GROWS, turn: 0.5 },
          );
      }
    this.crops(pad, roll);
    this.banks({ up, down }, roll);
    this.meadow({ up, down }, roll);
  }

  // rice in rows, only in some fields; the others are open water with the wind on it
  crops(pad, roll) {
    const [x0, z0, w, d] = this.box;
    for (let z = z0; z < z0 + d; z += 0.62 * this.squash * 0.8)
      for (let x = x0; x < x0 + w; x += 0.62) {
        const dist = this.read(this.letters, x, z);
        if (dist > this.bank - this.earth * 1.8) continue;
        const plot =
          this.plots[Math.round((z - z0) / this.cell) * this.nx + Math.round((x - x0) / this.cell)];
        const kind = (plot * 13) % 5;
        if (kind > 2) {
          if (roll() < 0.055) {
            const l = roll.in(0.5, 1.3);
            pad.put(
              [
                this.put(x - l, z, 0.06, 0.5),
                this.put(x, z + 0.12, 0.06, 1),
                this.put(x + l * 0.8, z - 0.05, 0.06, 0.4),
              ],
              {
                w: 0.045,
                tone: 0.9,
                load: 0.8,
                kind: SWELL,
                short: true,
                dye: WATER,
                flags: GROWS,
                seed: roll(),
                turn: roll.in(0, 1),
              },
            );
          }
          continue;
        }
        const h = (kind === 2 ? 0.75 : 0.42) * roll.in(0.75, 1.2);
        const [px, pz] = [x + roll.in(-0.07, 0.07), z + roll.in(-0.1, 0.1)];
        const y = this.y(px, pz);
        for (const lean of kind === 2 ? [-0.3, 0.05, 0.36] : [-0.18, 0.2])
          pad.put(
            [
              [px, y, pz],
              [px + lean * h * 0.4, y + h * 0.7, pz],
              [px + lean * h, y + h, pz],
            ],
            {
              w: 0.062,
              tone: roll.in(0.8, 1.25),
              load: 1,
              kind: TAPER,
              short: true,
              dye: kind === 1 ? GRASS : DEEP_GRASS,
              flags: GROWS | SWAYS,
              seed: roll(),
              turn: roll.in(0, 1),
            },
          );
      }
  }

  // a path of the letters, its corners rounded as an arm rounds them, laid down in pieces that hang together
  sweep(pad, line, roll) {
    let path = line;
    for (let round = 0; round < 3; round++) {
      const next = [path[0]];
      for (let i = 1; i < path.length; i++) {
        const [a, b] = [path[i - 1], path[i]];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const cut = Math.min(0.3, (this.bank * (round ? 0.5 : 1.1)) / l);
        if (i > 1) next.push([mix(a[0], b[0], cut), mix(a[1], b[1], cut)]);
        if (i < path.length - 1) next.push([mix(b[0], a[0], cut), mix(b[1], a[1], cut)]);
      }
      next.push(path.at(-1));
      path = next;
    }
    const far = [0];
    for (let i = 1; i < path.length; i++)
      far.push(far[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    const long = far.at(-1);
    const on = (s) => {
      let k = 1;
      while (k < path.length - 1 && far[k] < s) k++;
      const t = clamp((s - far[k - 1]) / (far[k] - far[k - 1] || 1));
      return this.put(
        mix(path[k - 1][0], path[k][0], t),
        mix(path[k - 1][1], path[k][1], t) * this.squash,
        0.3,
        1,
      );
    };
    const pieces = Math.max(1, Math.round(long / 7));
    const seed = roll();
    let before = 0;
    for (let n = 0; n < pieces; n++) {
      const places = Array.from({ length: 8 }, (_, i) => on((long * (n + i / 7)) / pieces));
      pad.put(places, {
        w: this.bank * 0.86,
        tone: 1.5,
        load: 0.88 - (0.42 * n) / pieces,
        dip: 0.88 - (0.42 * (n + 1)) / pieces,
        shift: before,
        kind: TRAIL,
        flags: FLAT | SLEEPS | SOAKS | (n ? 0 : BEGINS) | (n === pieces - 1 ? ENDS : 0),
        seed,
        asleep: 1,
      });
      for (let i = 1; i < 8; i++)
        before += Math.hypot(...[0, 1, 2].map((k) => places[i][k] - places[i - 1][k]));
    }
  }

  // the stream: two uneven banks, stones in its bed, and curling water once it runs
  banks({ up, down }, roll) {
    const half = { put: (places, o) => (places[0][2] < SPLIT ? up : down).put(places, o) };
    for (const [i, chain] of this.shore(this.water, 0.05).entries())
      this.follow(chain, half, {
        least: 3,
        most: 9,
        seed: 300 + i,
        w: 0.13,
        tone: 1.15,
        load: 0.9,
        asleep: 0.6,
        flags: SOAKS,
        every: () => (roll() < 0.12 ? 0.1 : 1),
      });
    // long threads of water, side by side, following the bends. They run
    for (const way of this.waters)
      for (let k = 1; k < way.length; k++) {
        const [a, b] = [way[k - 1], way[k]];
        const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const broad = (a[2] + b[2]) / 2;
        for (let n = 0; n < long * (0.5 + 0.22 * broad); n++) {
          const side = roll.in(-0.86, 0.86);
          const t = k - 1 + roll();
          const l = roll.in(2.5, 8) / long;
          const drift = roll.in(-0.2, 0.2);
          const places = Array.from({ length: 8 }, (_, i) => {
            const f = i / 7;
            const [x, z] = this.along(
              way,
              t + f * l,
              clamp(side + drift * f + (0.12 / broad) * Math.sin(f * 7 + n) * (1 + broad * 0.3), -0.93, 0.93),
            );
            return this.put(x, z, 0.1, Math.sin(Math.PI * (0.08 + 0.84 * f)) * roll.in(0.8, 1.2));
          });
          half.put(places, {
            w: roll.in(0.04, 0.1) * (1 + broad * 0.04),
            tone: roll.in(0.5, 1.1),
            load: roll.in(0.7, 1.1),
            kind: LINE,
            dye: WATER,
            flags: GROWS | FLOWS,
            seed: roll(),
            turn: roll.in(0, 0.8),
          });
        }
      }
  }

  // a place on a stretch of water: t: which bend, and between them. side: -1 on one bank, 1 on the other
  along(way, t, side) {
    const k = clamp(t, 0, way.length - 1.001);
    const i = k | 0;
    const f = k - i;
    const c = [way[Math.max(0, i - 1)], way[i], way[i + 1], way[Math.min(way.length - 1, i + 2)]];
    const on = (n, u) =>
      0.5 *
      (2 * c[1][n] +
        (c[2][n] - c[0][n]) * u +
        (2 * c[0][n] - 5 * c[1][n] + 4 * c[2][n] - c[3][n]) * u * u +
        (3 * c[1][n] - c[0][n] - 3 * c[2][n] + c[3][n]) * u ** 3);
    const [x, z] = [on(0, f), on(1, f)];
    const [dx, dz] = [on(0, f + 0.05) - x, on(1, f + 0.05) - z];
    const l = Math.hypot(dx, dz) || 1;
    const half = mix(c[1][2], c[2][2], f) * side;
    return [x - (dz / l) * half, z + (dx / l) * half];
  }

  // grass in tufts, thick by the water, bare in between, and thin round the letters
  meadow({ up, down }, roll) {
    const [x0, z0, w, d] = this.box;
    for (let i = 0; i < (w * d) / 21; i++) {
      const x = x0 + roll() * w;
      const z = z0 + roll() * d;
      const letter = this.read(this.letters, x, z) - this.bank;
      const water = this.read(this.water, x, z);
      const path = this.read(this.paths, x, z);
      const near = Math.exp(-(water - 0.4) * 0.5) * 1.3;
      if (path < 0.3 || roll() > 0.04 + 0.5 * near + 0.6 * smooth(0.15, 0.55, noise(x * 0.09, z * 0.05, 9)))
        continue;
      if (letter < this.bank * 1.5 && roll() < 0.8) continue;
      // a clump: one or two that matter, small ones leaning on them, and then nothing for a while
      const big = roll.in(0.7, 1.5) * (roll() < 0.2 ? 1.4 : 1);
      const crowd = 1 + ((roll() * roll() * 9) | 0);
      for (let n = 0; n < crowd; n++) {
        const [cx, cz] = [x + (n && roll.in(-1, 1) * 1.7 * big), z + (n && roll.in(-1, 1) * 1.1)];
        if (
          this.read(this.letters, cx, cz) < this.bank + 0.45 ||
          this.read(this.water, cx, cz) < 0.35 ||
          this.read(this.paths, cx, cz) < 0.2
        )
          continue;
        tuft(
          cz < SPLIT ? up : down,
          roll,
          [cx, this.y(cx, cz), cz],
          big * (n ? roll.in(0.35, 0.75) : 1),
          n === 0 && roll() < 0.5,
        );
      }
    }
  }
}

// a handful of blades from one root. Asleep, only a few stubs of it show.
export function tuft(pad, roll, [x, y, z], h, stub, more = {}) {
  const n = 3 + ((roll() * 4) | 0);
  for (let i = 0; i < n; i++) {
    const lean = roll.in(-0.9, 0.9) + 0.25;
    const l = h * roll.in(0.6, 1.15);
    const px = x + roll.in(-0.2, 0.2) * h;
    pad.put(
      [
        [px, y - 0.05, z],
        [px + lean * l * 0.22, y + l * 0.62, z],
        [px + lean * l * 0.75, y + l * roll.in(0.7, 1), z],
      ],
      {
        w: 0.05 * h,
        tone: roll.in(0.7, 1.2),
        load: 0.95,
        kind: TAPER,
        short: true,
        dye: roll() < 0.18 ? STRAW : roll() < 0.6 ? GRASS : DEEP_GRASS,
        seed: roll(),
        asleep: 0.55,
        flags: SWAYS | (stub ? 0 : GROWS),
        turn: roll.in(0, 1),
        ...more,
      },
    );
  }
}
