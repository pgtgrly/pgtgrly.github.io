/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A candle of any outline that burns down from the top: a letter, a pillar, a bomb, a picture out of a mould.
// How it looks follows from how much of it has burnt (0 is new, 1 is a stub) and a seed, so that burning backwards un-melts it.
import { noise, rng, smax, smin, smooth } from '../kit/shape.js';
import { Outline, letter, wicksOf } from './glyph.js';
import { skin } from './skin.js';
import { CLEAR, Volume, clamp } from './volume.js';

const ROUND = 0.045; // how round the edges of the mould were
const PAD = 0.17; // room for what runs down the outside
const BLEND = 0.02; // how softly a run melts into what it runs over
const SINK = 0.12; // the share of a run that is sunk into the surface
const RIM = 0.042; // the edge of the pool stands so much higher than the pool
const UNDER = 0.72; // a surface that looks down more than this can't hold a run

/* Where a run goes: straight down, holding on to the surface; where the wax ends under it, it hangs. */
function runFrom(v, x, z, y, long, hang) {
  const path = [];
  const step = v.cell * 0.55;
  const h = v.cell * 0.7;
  const at = (a, b, c) => v.read(v.base, a, b, c);
  let left = long;
  while (left > 0 && y > 0.02) {
    const d = at(x, y, z);
    const nx = at(x + h, y, z) - at(x - h, y, z);
    const ny = at(x, y + h, z) - at(x, y - h, z);
    const nz = at(x, y, z + h) - at(x, y, z - h);
    const l = Math.hypot(nx, ny, nz) || 1;
    if (ny / l < -UNDER || d > 0.07) {
      // under an edge: a drop that stretches and stays
      for (let s = 0; s < hang && y - s > 0.02; s += step) path.push([x, y - s, z, clamp(1 - s / hang)]);
      return { path, edge: y };
    }
    x -= (d * nx) / l;
    z -= (d * nz) / l;
    path.push([x, y, z, 1]);
    y -= step;
    left -= step;
  }
  return { path, edge: null };
}

// what each shape is: its width, its depth, and the wax itself when it came out of the mould
const SHAPES = {
  letter({ c, tall, pen, thick }) {
    const { w, far } = letter(c, tall, pen);
    return { w, deep: thick, far };
  },
  round({ r, tall }) {
    const far = (x, y) => Math.max(Math.abs(x) - r, -y, y - tall);
    const solid = (x, y, z) => {
      const a = Math.hypot(x, z) - r + ROUND;
      const b = Math.abs(y - tall / 2) - tall / 2 + ROUND;
      return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - ROUND;
    };
    return { w: r * 2, deep: r * 2, far, solid };
  },
  // a ball with a neck
  bomb({ r }) {
    const [neck, top] = [r * 0.34, r * 2.2];
    const solid = (x, y, z) => {
      const ball = Math.max(Math.hypot(x, (y - r * 0.97) * 1.0, z) - r, -y);
      const stub = Math.max(Math.hypot(x, z) - neck, Math.abs(y - r * 1.8) - (top - r * 1.8));
      return smin(ball, stub, 0.05);
    };
    return { w: r * 2, deep: r * 2, far: (x, y) => solid(x, y, 0), solid };
  },
  // any picture, as a map of distances: { nx, ny, cell, min, list }
  map({ map, thick }) {
    const { nx, ny, cell, min, list } = map;
    const far = (x, y) => {
      const i = clamp((x - min[0]) / cell, 0, nx - 1.001);
      const j = clamp((y - min[1]) / cell, 0, ny - 1.001);
      const [a, b] = [i | 0, j | 0];
      const n = a + b * nx;
      const [u, v] = [i - a, j - b];
      return Math.max(
        (list[n] * (1 - u) + list[n + 1] * u) * (1 - v) + (list[n + nx] * (1 - u) + list[n + nx + 1] * u) * v,
        -y,
      );
    };
    return { w: (nx - 1) * cell - 0.1, deep: thick, far };
  },
};

export class Candle {
  /* spec: { shape, tall, cell, seed, low: the height of the stub, fresh: how much is gone before the first look, runs: how many there will be,
     early: when the first ones ran, held: loose parts stay where they are, and what the shape needs } */
  constructor(spec) {
    Object.assign(this, { early: -0.42, fat: 1, ...spec });
    const { cell, seed, tall } = this;
    const { w, deep, far, solid } = SHAPES[spec.shape](spec);
    const half = deep / 2;
    Object.assign(this, { deep });
    const v = new Volume([-w / 2 - PAD, -cell, -half - PAD, w / 2 + PAD, tall + cell * 4, half + PAD], cell);
    this.v = v;
    this.outline = new Outline(far, v.nx, v.ny, v.min, cell, this.held);
    this.wicks = wicksOf(this.outline, tall);
    const { flat } = this.outline;
    const layer = v.nx * v.ny;
    const body =
      solid ??
      ((x, y, z, n) => {
        const a = flat[n % layer] + ROUND;
        const b = Math.abs(z) - half + ROUND;
        return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - ROUND;
      });
    // cast by hand: the sides are never quite flat
    v.each(v.base, (x, y, z, n) => body(x, y, z, n) + 0.007 * noise(x * 4 + seed, y * 3.1, z * 4));
    this.lips = this.lipsOf(rng(seed));
  }
  level(burnt) {
    const { tall, fresh, low } = this;
    return tall - fresh - (tall - fresh - low) * burnt;
  }
  // the places where the pool runs over, when, and how far each run gets before it sets
  lipsOf(any) {
    const out = [];
    const { v, deep, tall, early } = this;
    for (let i = 0; i < this.runs; i++) {
      const born = early + ((0.82 - early) * (i + any() * 0.8)) / this.runs; // the first ones had run before anybody came
      const y = this.level(Math.max(born, -0.02)) - 0.05;
      const [pick, turn, spin, short, far, fat, lasts, hang, seed] = Array.from({ length: 9 }, any);
      const wicks = this.wicks(y).filter((k) => k.w > 0.4);
      if (!wicks.length || y < 0.2) continue;
      const wick = wicks[Math.floor(pick * wicks.length)];
      // mostly to the front, where one can see it
      const way = (turn < 0.72 ? 0.5 : 1.5) * Math.PI + (spin - 0.5) * 2.3;
      let [x, z] = [wick.x, 0];
      for (let s = 0; s < 90 && v.read(v.base, x, y, z) < 0; s++) {
        x += Math.cos(way) * 0.02;
        z += Math.sin(way) * 0.02;
        if (Math.abs(z) > deep) break;
      }
      // many short ones that thicken the rim, a few that go a long way
      const long = (short < 0.45 ? 0.12 + 0.3 * far : 0.5 + 0.9 * far) * Math.min(1.35, tall * 0.62);
      const run = runFrom(v, x, z, y, long, 0.1 + 0.22 * hang);
      if (run.path.length > 3)
        out.push({
          ...run,
          born,
          fat: (0.036 + 0.026 * fat) * this.fat,
          lasts: 0.08 + 0.14 * lasts,
          seed: seed * 99,
        });
    }
    return out;
  }
  // how the pool lies: lowest at the wicks, a soft rim, higher where it once ran over
  top(burnt) {
    const { v, seed } = this;
    const y = this.level(burnt);
    const wicks = this.wicks(y);
    const tops = (this.tops ??= new Float32Array(v.nx * v.nz));
    for (let k = 0; k < v.nz; k++)
      for (let i = 0; i < v.nx; i++) {
        const [x, z] = [v.min[0] + i * v.cell, v.min[2] + k * v.cell];
        const deep = -v.read(v.base, x, y - 0.03, z);
        let near = CLEAR;
        for (const w of wicks) near = Math.min(near, Math.hypot(x - w.x, z) + (1 - w.w) * 0.4);
        const dish = 0.2 * smooth(0.12, 0.6, near);
        const ragged = 0.6 + 0.7 * noise(x * 6 + seed, z * 6, y * 0.8 + seed);
        tops[i + k * v.nx] = y + dish + RIM * ragged * (1 - smooth(0, 0.085, deep));
      }
    return { y, wicks, tops };
  }
  at(burnt) {
    const { v } = this;
    const { y, wicks, tops } = this.top(burnt);
    v.run.fill(CLEAR, 0, v.length);
    for (const r of this.lips) this.pour(r, burnt, y);
    const { nx, ny, nz, base, run, g, cell, min } = v;
    const { lift } = this.outline;
    const edge = Math.ceil((y + 0.36 - min[1]) / cell);
    const stop = Math.min(ny, edge + 2); // one more neighbour for the surface normal
    for (let k = 0; k < nz; k++)
      for (let j = 0, n = k * nx * ny; j < stop; j++) {
        const h = min[1] + j * cell;
        for (let i = 0; i < nx; i++, n++) {
          let d = base[n];
          if (run[n] < 0.12) d = smin(d, run[n], BLEND);
          const over = h + lift[i + j * nx] - tops[i + k * nx];
          if (over > -0.1) d = smax(d, over * 0.8, 0.03);
          g[n] = d;
        }
      }
    return { ...skin(v, edge), y, wicks };
  }
  pour({ born, path, fat, lasts, seed, edge }, burnt, level) {
    const t = (burnt - born) / lasts;
    if (t <= 0) return;
    const far = (1 - (1 - Math.min(1, t)) ** 2.2) * (path.length - 1);
    // a drop that hangs goes when the edge it hangs from does
    const holds = edge === null ? 1 : smooth(edge - 0.04, edge + 0.1, level);
    for (let i = 0; i <= far; i++) {
      const [x, y, z, thin] = path[i];
      const head = Math.exp(-(((far - i) / 5) ** 2)); // the drop at the end is the thickest
      const slim = thin < 0.999 ? (0.3 + 0.7 * thin ** 0.7) * holds : 1;
      const r = fat * (0.78 + 0.2 * noise(i * 0.12, seed, 0) + 0.45 * head) * slim;
      if (r > 0.012) this.v.ball(x, y, z - Math.sign(z) * r * SINK, r);
    }
  }
}
