/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Mountains, hills and boulders. All are the same thing: lumps piled on lumps, the way a painter builds a mountain out of stones.
// Each lump is solid. Its outline is found again for every place the camera stands, and drawn as two or three strokes, lean on the lit side and heavy on the dark one.
import { clamp, dice, mix, noise, smooth } from './chance.js';
import { BROAD, DAB, LINE, SOAKS, SUMI, SWELL, TAPER, pigment } from './brush.js';
import { onMap } from './wake.js';

const AROUND = 26; // how finely a lump is modelled
const DOWN = 20;
const depth = (j) => (j / DOWN) ** 1.3 * 0.99;
const DARK_SIDE = [0.05, 1.05]; // the light comes from the left: these angles are in shade

const MOSS = pigment('#2f6d57');

// the shapes a painter keeps in the hand: how wide a lump is, from its top (0) to its foot (1)
const SHAPES = {
  peak: (t) => 0.3 * dome(t, 0.13) + 0.7 * Math.pow(t, 0.95),
  loaf: (t) => 0.78 * dome(t, 0.42) + 0.22 * t,
  hill: (t) => Math.sin(Math.min(1, t * 1.02) * Math.PI * 0.5) ** 0.72,
  stone: (t) => 0.9 * dome(t, 0.55) + 0.1 * t,
};
const dome = (t, end) => Math.sqrt(1 - (1 - Math.min(t / end, 1)) ** 2);

// chance with corners in it: straight from one break to the next, as rock breaks
const crag = (t, seed) => {
  const i = Math.floor(t);
  return mix(noise(i * 7.31 + 0.5, seed), noise((i + 1) * 7.31 + 0.5, seed), t - i);
};

export class Lump {
  // x, z: where its foot stands. y: how high the foot is. w, h: how wide (from the middle) and how high. deep: how thick, against its width
  constructor(o) {
    Object.assign(this, { deep: 0.8, lean: 0, rough: 1, shape: 'peak', fade: 0.8, seed: 1 }, o);
    this.wide = SHAPES[this.shape];
  }
  on(a, t) {
    const { x, y, z, w, h, deep, seed, rough, lean } = this;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const ribs = this.ribs
      ? Math.abs(Math.sin(a * this.ribs * 0.5 + seed * 9 + noise(t * 3, seed) * 1.6)) - 0.5
      : 0;
    const ledges =
      noise(c * 1.3 + seed * 7, t * 4.2, s * 1.3) * 0.2 +
      noise(c * 2.8, t * 11 + seed * 3, s * 2.8) * 0.1 +
      ribs * 0.26;
    // every side breaks at its own heights: wide on a ledge, then straight down
    const side = Math.floor((a / 6.2832) * 5 + seed) + seed;
    const blend = ((a / 6.2832) * 5 + seed) % 1;
    const broken = this.ribs
      ? 0.55 * mix(crag(t * 6.5, side), crag(t * 6.5, side + 1), smooth(0.3, 0.7, blend))
      : 0;
    const r = w * this.wide(t) * (1 + (ledges + broken) * rough * smooth(0, 0.1, t));
    const off =
      w *
      (lean * (1 - t) + (this.ribs ? crag(t * 4 + 3, seed) * 0.3 : noise(seed * 5, t * 2.3) * 0.16) * rough);
    const top =
      1 - t - (this.ribs ? 0.13 * (0.5 + 0.5 * Math.cos(a - seed * 2.4)) * smooth(0, 0.1, t) * (1 - t) : 0); // the summit is not in the middle
    return [x + off + r * c, y + h * top * (1 + 0.05 * noise(c * 2, s * 2, seed)), z + r * s * deep];
  }
  // whether a line of sight that crosses it at [x, y] meets it
  holds(x, y) {
    const t = 1 - (y - this.y) / this.h;
    return t > 0 && Math.abs(x - this.x - this.w * this.lean * (1 - t)) < this.w * this.wide(Math.min(t, 1));
  }
  // its surface, ring by ring from the top, worked out once
  get skin() {
    if (!this.kept) {
      this.kept = new Float32Array((DOWN + 1) * AROUND * 3);
      for (let j = 0, k = 0; j <= DOWN; j++)
        for (let i = 0; i < AROUND; i++, k += 3)
          this.kept.set(this.on((i / AROUND) * Math.PI * 2, depth(j)), k);
    }
    return this.kept;
  }
}

// a boulder that a stroke went through: two halves, a little apart and leaning away from each other
export const halves = (l) =>
  [-1, 1].map(
    (s) =>
      new Lump({
        ...l,
        kept: null,
        halved: true,
        x: l.x + s * l.w * 0.62,
        w: l.w * 0.5,
        h: l.h * (s > 0 ? 0.92 : 1),
        lean: s * 0.22,
        deep: l.deep * 1.5,
        seed: l.seed + s * 3.1,
      }),
  );

// lumps on lumps: a tall one, smaller ones leaning on it, smaller ones still at their feet
export function pile(top, roll, { kids = 6, levels = 2, spread = 0.85 } = {}) {
  const all = [new Lump(top)];
  if (!levels) return all;
  for (let i = 0; i < kids; i++) {
    const side = i % 2 ? 1 : -1;
    const f = (i + 0.6) / kids;
    const k = roll.in(0.34, 0.52) * mix(1.05, 0.8, f);
    const h = top.h * mix(0.8, 0.3, f) * roll.in(0.85, 1.12);
    const child = {
      ...top,
      seed: roll() * 99,
      w: top.w * k,
      h,
      x: top.x + side * top.w * spread * roll.in(0.25, 0.85) * mix(0.7, 1.15, f),
      z: top.z + top.w * (top.deep ?? 0.8) * roll.in(0.35, 0.8),
      lean: side * roll.in(-0.1, 0.25),
      tint: clamp((top.tint ?? 0.5) + roll.in(-0.35, 0.35)),
    };
    all.push(...pile(child, roll, { kids: Math.round(kids * 0.5), levels: levels - 1, spread }));
  }
  return all;
}

// solid shapes for the wash: place, then (how far down, how much in shade, tint, which lump), then (kind, fade, foot x, foot z)
export function solids(lumps, kind) {
  const out = new Float32Array(lumps.length * (DOWN + 1) * (AROUND + 1) * 11);
  const index = new Uint32Array(lumps.length * DOWN * AROUND * 6);
  let [n, m] = [0, 0];
  for (const l of lumps) {
    const first = n / 11;
    const id = 0.12 + ((l.seed * 37.7) % 1) * 0.8;
    const { skin } = l;
    for (let j = 0; j <= DOWN; j++)
      for (let i = 0; i <= AROUND; i++, n += 11) {
        const shade = Math.cos((i / AROUND) * Math.PI * 2 - 0.45) * 0.5 + 0.5;
        const k = (j * AROUND + (i % AROUND)) * 3;
        for (let c = 0; c < 3; c++) out[n + c] = skin[k + c];
        out[n + 3] = depth(j);
        out[n + 4] = shade;
        out[n + 5] = l.tint ?? 0.5;
        out[n + 6] = id;
        out[n + 7] = kind;
        out[n + 8] = l.fade;
        out[n + 9] = l.x;
        out[n + 10] = l.z;
      }
    for (let j = 0; j < DOWN; j++)
      for (let i = 0; i < AROUND; i++) {
        const k = first + j * (AROUND + 1) + i;
        for (const v of [k, k + 1, k + AROUND + 1, k + 1, k + AROUND + 2, k + AROUND + 1]) index[m++] = v;
      }
  }
  return { out, index };
}

// the outlines of a heap of lumps, found again whenever we look from another side
export class Outlines {
  constructor(lumps) {
    this.lumps = lumps;
    this.line = Array.from({ length: DOWN * 2 + 1 }, () => [0, 0, 0]);
  }
  // its edge as seen from the eye: from the left foot, over the top, to the right foot
  edge(l, eye) {
    const { line } = this;
    const { skin } = l;
    const [dx, dz] = [l.x - eye[0], l.z - eye[2]];
    const far = Math.hypot(dx, dz) || 1;
    const [rx, rz] = [-dz / far, dx / far];
    for (let j = 0; j <= DOWN; j++) {
      let [a, b, pa, pb] = [1e9, -1e9, 0, 0];
      for (let i = 0; i < AROUND; i++) {
        const k = (j * AROUND + i) * 3;
        const q = skin[k] * rx + skin[k + 2] * rz;
        if (q < a) [a, pa] = [q, k];
        if (q > b) [b, pb] = [q, k];
      }
      for (let n = 0; n < 3; n++) {
        line[DOWN - j][n] = skin[pa + n];
        line[DOWN + j][n] = skin[pb + n];
      }
    }
    return line;
  }
  draw(eye, pad) {
    for (const l of this.lumps) {
      if (l.hidden) continue;
      const line = this.edge(l, eye);
      const roll = dice(l.seed * 1000 + 3);
      const at = (s) => {
        const k = clamp(DOWN + s * DOWN, 0, line.length - 1.001);
        const i = k | 0;
        const f = k - i;
        return [0, 1, 2].map((n) => mix(line[i][n], line[i + 1][n], f));
      };
      const heavy = l.w * (l.line ?? 0.031) * roll.in(0.85, 1.2);
      // where one stroke ends and the next begins: never at the same place, sometimes with a gap
      const cuts = [
        -roll.in(0.78, 0.95),
        -roll.in(0.28, 0.5),
        roll.in(0.06, 0.3),
        roll.in(0.5, 0.68),
        roll.in(0.84, 0.97),
      ];
      for (let i = 0; i < cuts.length - 1; i++) {
        const [s0, s1] = [cuts[i] - roll.in(-0.01, 0.05), cuts[i + 1] + roll.in(-0.05, 0.02)];
        const places = [];
        for (let k = 0; k < 8; k++) {
          const s = mix(s0, s1, k / 7);
          const fade = 1 - smooth(l.fade * 0.62, l.fade * 1.02, Math.abs(s));
          const weight = s > 0 ? mix(0.75, 1.35, smooth(0, 0.5, s)) : mix(0.62, 0.42, smooth(0, 0.6, -s));
          places.push([...at(s), Math.max(0.03, weight * fade * roll.in(0.65, 1.25))]);
        }
        pad.put(places, {
          w: heavy,
          tone: s0 >= -0.1 ? 1.25 : 0.95,
          load: s0 > -0.3 ? roll.in(0.85, 1.15) : roll.in(0.5, 0.85),
          kind: LINE,
          flags: SOAKS,
          seed: roll(),
          asleep: 0.62,
          dip: 0.3,
        });
      }
    }
  }
}

// what is drawn on the stones themselves, and stays where it is: the folds of the rock on its dark side, moss, small pines on the ridges
export function folds(lumps, pad, { moss = 1, pines = 0, axe = 1, fibre = 1 } = {}) {
  for (const l of lumps) {
    const roll = dice(l.seed * 1000 + 77);
    const o = { flags: SOAKS };
    // the side of a dry brush, dragged down the dark face
    for (let i = 0; i < 5 * axe; i++) {
      const a = roll.in(-0.1, 1.15);
      const t0 = roll.in(0.03, 0.42);
      const t1 = t0 + roll.in(0.12, 0.3);
      pad.put(
        down(l, a, t0, t1, roll, (u) => mix(1, 0.35, u)),
        {
          ...o,
          w: l.w * roll.in(0.03, 0.075),
          tone: roll.in(0.3, 0.55),
          load: roll.in(0.42, 0.66),
          kind: BROAD,
          seed: roll(),
          asleep: 0.4,
        },
      );
    }
    // long loose hairs, side by side, down from the ridge
    for (let i = 0; i < 11 * fibre; i++) {
      const lit = i % 4 === 3;
      const a = lit ? roll.in(1.7, 2.7) : roll.in(DARK_SIDE[0] - 0.1, DARK_SIDE[1] + 0.35);
      const t0 = roll.in(0.05, 0.5);
      const t1 = t0 + roll.in(0.09, lit ? 0.16 : 0.3);
      pad.put(
        down(l, a, t0, t1, roll, (u) => 1 - 0.5 * u),
        {
          ...o,
          w: l.w * roll.in(0.006, 0.016),
          tone: roll.in(0.85, 1.3),
          load: roll.in(0.6, 0.95),
          kind: i % 3 ? TAPER : SWELL,
          seed: roll(),
          asleep: 0.35,
        },
      );
    }
    for (let i = 0; i < 9 * moss; i++) {
      const a = roll.in(-0.4, 3.4);
      const t = roll.in(0.0, 0.2) + (roll() < 0.3 ? roll.in(0, 0.35) : 0);
      const p = l.on(a, t);
      const s = l.w * roll.in(0.016, 0.034);
      pad.put([p, [p[0] + s * 1.6, p[1] - s * 0.25, p[2]]], {
        ...o,
        w: s,
        tone: roll.in(0.7, 1.1),
        dye: roll() < 0.5 ? MOSS : SUMI,
        kind: DAB,
        short: true,
        seed: roll(),
        asleep: 0.25,
      });
    }
    for (let i = 0; i < pines * roll.in(0, 5); i++) {
      const p = l.on(roll.in(0.2, 2.9), roll.in(0.02, 0.24));
      smallPine(pad, p, l.w * roll.in(0.09, 0.15), roll);
    }
  }
}
const down = (l, a, t0, t1, roll, press) =>
  Array.from({ length: 6 }, (_, k) => {
    const u = k / 5;
    const t = mix(t0, t1, u);
    const seen = 1 - smooth(l.fade * 0.6, l.fade, t);
    return [
      ...l.on(a + 0.16 * noise(u * 2.5, l.seed, a * 9), t),
      press(u) * seen * roll.in(0.8, 1.15) + 0.02,
    ];
  });

// a pine seen from far away: one upright and a few level touches
export function smallPine(pad, [x, y, z], h, roll) {
  const at = onMap([x, y, z]);
  const lean = roll.in(-0.18, 0.18) * h;
  const top = [x + lean, y + h, z];
  pad.put([[x, y - h * 0.08, z], [x + lean * 0.2, y + h * 0.5, z], top], {
    w: h * 0.034,
    kind: TAPER,
    short: true,
    at,
    seed: roll(),
    turn: 0.5,
    asleep: 0.5,
  });
  const n = 5;
  for (let i = 0; i < n; i++) {
    const f = 0.42 + (0.56 * i) / (n - 1);
    const s = h * mix(0.34, 0.12, i / (n - 1)) * roll.in(0.75, 1.2);
    const c = [mix(x, top[0], f) + roll.in(-0.1, 0.1) * h, y + h * f, z];
    pad.put(
      [
        [c[0] - s, c[1] - s * 0.12, z, 0.7],
        [c[0], c[1] + s * 0.16, z, 1],
        [c[0] + s, c[1] - s * 0.16, z, 0.6],
      ],
      {
        w: h * 0.062,
        kind: SWELL,
        short: true,
        dye: MOSS,
        tone: roll.in(0.9, 1.3),
        load: 0.95,
        at,
        seed: roll(),
        turn: roll.in(0.5, 1),
        asleep: 0.3,
      },
    );
  }
}
