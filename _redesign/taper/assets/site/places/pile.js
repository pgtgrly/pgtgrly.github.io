/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fourth table: all the posts, wrapped and sealed, in one pile with a candle on top. The wax runs down over the pile and leaves the titles standing.
import * as T from '../kit/three.min.js';
import { $, $$, clamp, smooth } from '../page.js';
import { seal } from '../seal.js';
import { dish, paper, plain } from '../stuff.js';
import { pillar } from '../wax/matter.js';
import { Place } from './place.js';

const KINDS = {
  wide: {
    w: 5.3,
    x: 0.75,
    frame: { pitch: 6, wide: 9, high: 5.6, blur: 0.55 },
    head: [-4.1, -0.1],
    top: 2.05,
    foot: 0.55,
    title: 3.9,
  },
  tall: {
    w: 3.75,
    x: 0,
    frame: { pitch: 6, wide: 4.15, high: 8.2, blur: 0.48 },
    head: [-1.72, 1.35],
    top: 2.1,
    foot: 1.35,
    title: 2.55,
  },
};
const BACK = 0.55; // the pile stands so far in front of the step behind it
const DEEP = 1.7;
const PAD = 0.3; // paper above and below the words, together
const LEAST = 0.5;
const SEAL = 0.17;
const TINTS = [
  [0.76, 0.64, 0.46],
  [0.86, 0.75, 0.58],
  [0.8, 0.67, 0.49],
  [0.8, 0.69, 0.54],
  [0.83, 0.68, 0.52],
];

// something wrapped in paper: a box with soft edges, a fold across its front and the paper tucked in
function packet(w, h, d, seed) {
  const g = new T.BoxGeometry(w, h, d, 44, 12, 8);
  const p = g.attributes.position;
  const r = 0.05;
  const v = new T.Vector3();
  const c = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    c.set(
      Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)),
      Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)),
      Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z)),
    );
    const n = v.clone().sub(c);
    if (n.lengthSq() > 1e-9) v.copy(c).add(n.normalize().multiplyScalar(r));
    const loose = 0.012 * Math.sin(v.x * 2.1 + seed) * Math.sin(v.y * 7 + seed * 2);
    if (v.z > d / 2 - r)
      v.z += loose + 0.014 * smooth(0.02, 0, Math.abs(v.y + h * 0.18 + v.x * 0.02 * Math.sin(seed)));
    if (v.y > h / 2 - r) v.y -= 0.02 * Math.cos((v.x / w) * 3) ** 2;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

export class Pile extends Place {
  constructor(world) {
    super(world, 'writing');
    this.set = KINDS[this.kind];
    this.items = $$('.packet', this.el);
    this.frame = { ...this.set.frame, at: [0, 0, 0] };
    this.key = 125; // enough to read the lowest title by
  }
  plan() {
    const { set, items } = this;
    this.frame.at[2] = BACK + DEEP;
    this.packs = items.map((el, i) => {
      const wobble = [Math.sin(i * 2.7 + 1), Math.sin(i * 4.1 + 2), Math.sin(i * 1.3)];
      const w = set.w * (1 - 0.05 * (0.5 + 0.5 * wobble[0]));
      const pin = this.pin(el, set.title, [0, 0, BACK + DEEP]);
      return {
        el,
        h: Math.max(LEAST, pin.high + PAD),
        w,
        x: set.x + wobble[1] * 0.09,
        z: wobble[2] * 0.06,
        pin,
        i,
      };
    });
    this.tallness = this.packs.reduce((s, p) => s + p.h, 0);
    this.front = BACK + DEEP + 0.9;
    this.rise = this.tallness + set.top + 1.9;
    const seen = this.high * 0.985;
    const all = this.tallness + set.top + set.foot;
    const from = this.tallness + set.top - seen / 2;
    const to = -set.foot + seen / 2;
    this.frame.at = [0, all > seen ? from : (from + to) / 2, BACK + DEEP];
    this.fall = [0, all > seen ? to - from : 0, 0];
  }
  build() {
    const { set, group, world, packs } = this;
    const front = [];
    let y = this.tallness;
    const twine = plain([0.42, 0.26, 0.12], 0.8);
    packs.forEach((p) => {
      const mid = y - p.h / 2;
      const m = new T.Mesh(packet(p.w, p.h, DEEP, p.i), paper(TINTS[p.i % TINTS.length]));
      m.position.set(p.x, mid, BACK + DEEP / 2 + p.z);
      group.add(m);
      const z = BACK + DEEP + p.z;
      const band = new T.Mesh(new T.BoxGeometry(0.035, p.h + 0.02, DEEP + 0.03), twine);
      band.position.set(p.x - p.w * 0.455, mid, BACK + DEEP / 2 + p.z);
      group.add(band);
      const wax = seal(p.el.textContent, SEAL, { own: p.i === 3 });
      wax.position.set(p.x + p.w / 2 - 0.42, mid - 0.02, z + 0.004);
      wax.rotation.x = Math.PI / 2;
      group.add(wax);
      p.wax = wax;
      p.pin.o = [p.x - p.w / 2 + 0.42, mid + p.pin.high / 2, z + 0.02];
      front.push([y - this.tallness, p.z]);
      y -= p.h;
      const { signal } = world.events;
      p.el.addEventListener(
        'focusin',
        () => {
          if (!p.asked) world.sound('crack', world.side(p.x + 2));
          p.asked = true;
        },
        { signal },
      );
      p.el.addEventListener('focusout', () => (p.asked = false), { signal });
    });
    this.top(front);
    const [hx, hy] = set.head;
    const heading = this.pin($('.heading', this.el), 2.4, [
      hx,
      this.tallness + (world.tall ? hy : 1.1),
      0.03,
    ]);
    if (world.low) this.fit(heading, world.w * 0.062, Math.max(58, world.h * 0.13), world.w * 0.26);
    const aside = $('.aside', this.el);
    this.pin(aside, world.tall ? 2.2 : 2.1, world.tall ? [hx, -0.42, this.front + 0.01] : [hx, 0.95, 0.03]);
  }
  // the candle, the lake round its foot, and what runs over the edge
  top(front) {
    const { world, group, packs } = this;
    const first = packs[0];
    const x = first.x + (world.tall ? 0.95 : 0.9);
    const z = BACK + DEEP * 0.6;
    this.light = this.candle(
      'candle',
      { shape: 'round', r: 0.27, tall: 1.35, cell: 0.029, seed: 23, low: 0.4, fresh: 0.06, runs: 26 },
      [x, this.tallness - 0.02, z],
      { give: 2.4, size: 1.15, from: 0.92 },
    );
    const small = world.tall
      ? []
      : [
          [-4.05, 0.62, 1.6, 0.16],
          [4.15, 0.95, 1.9, 0.18],
        ];
    this.others = small.map(([a, tall, b, r], i) => {
      const plate = dish(r);
      plate.position.set(a, 0, b);
      group.add(plate);
      return this.candle(
        `low${i}`,
        { shape: 'round', r, tall, cell: 0.026, seed: 31 + i * 5, low: 0.3, fresh: 0.04, runs: 9, fat: 0.8 },
        [a, 0.02, b],
        { give: 2, from: 0.94 },
      );
    });
    const half = first.w / 2;
    const feet = [
      [x, z, 0.62, -0.2],
      [x + 0.35, z + 0.5, 0.42, 0],
      [x - 0.5, z + 0.55, 0.36, 0.1],
    ];
    this.lake = pillar(
      world,
      'pile lake',
      {
        box: [x - 1.4, -0.04, BACK + 0.1, Math.min(x + 1.3, first.x + half), 0.16, BACK + DEEP + 0.02],
        cell: 0.036,
        thick: 0.05,
        feet,
      },
      { kind: 'lake', glow: 0.7, rough: 0.34 },
    );
    this.lake.mesh.position.y = this.tallness - 0.025;
    // two broad runs keep to the ends of the pile, where nothing is written. The others stop at the first title they come to
    const long = this.tallness;
    const right = first.x + half - 0.1;
    const left = first.x - half + 0.12;
    const s = (at, born, lasts, way, fat) => ({ x: at, born, lasts, long: way, fat, wild: 0.045 });
    const streams = [
      s(right + 0.05, -0.3, 1.1, long * 0.98, 0.09),
      s(right - 0.06, -0.2, 0.9, long * 0.62, 0.07),
      s(right + 0.02, -0.4, 0.5, long * 0.3, 0.08),
      s(left, 0, 1, long * 0.8, 0.075),
      s(left + 0.05, -0.3, 0.6, long * 0.34, 0.06),
      ...Array.from({ length: 7 }, (_, i) =>
        s(x - 1.25 + i * 0.27, -0.6 + (i % 3) * 0.2, 0.4, 0.07 + 0.08 * ((i * 0.618) % 1), 0.05),
      ),
    ];
    this.falls = pillar(
      world,
      'pile falls',
      {
        box: [first.x - half - 0.25, -long - 0.06, -0.62, first.x + half + 0.25, 0.14, 0.24],
        cell: long > 5 ? 0.05 : 0.042,
        seed: 9,
        back: 0.5,
        streams,
        front,
      },
      { kind: 'fall', glow: 1, rough: 0.34 },
    );
    this.falls.mesh.position.set(0, this.tallness, BACK + DEEP);
    group.add(this.lake.mesh, this.falls.mesh);
  }
  streams(below) {
    // the text of the studio is on the left, so it keeps to the right
    if (this.world.tall)
      return [
        { x: below.rim, long: 1, fat: 0.07, wild: 0.04 },
        { x: 1.6, long: 0.1, born: 0.1, lasts: 0.6 },
        { x: -below.rim, long: 0.5, born: 0, lasts: 0.8, fat: 0.07, wild: 0.04 },
      ];
    return [
      { x: 0.25, long: 1 },
      { x: 0.6, long: 0.26, born: 0.1, lasts: 0.6 },
      { x: -0.1, long: 0.55, born: 0.05, lasts: 0.8, fat: 0.07 },
      { x: 4.3, long: 0.6, born: 0, lasts: 0.8, fat: 0.07 },
      { x: 4.62, long: 0.3, born: 0.1, lasts: 0.6 },
    ];
  }
  step(part, dt, time) {
    const { come, read, go, seen } = part;
    const burnt = clamp(0.1 + 0.25 * smooth(0.3, 1, come) + 0.4 * read + 0.25 * go);
    for (const c of [this.light, ...this.others]) {
      c.lump.want = burnt;
      this.tend(c, part, time);
    }
    for (const c of [this.lake, this.falls]) {
      c.lump.on = seen;
      c.lump.want = clamp(smooth(0.35, 1, come) * 0.55 + 0.3 * read + 0.15 * go);
    }
    // the wax on the pile glows by the light of its candle
    const f = this.light.burning[0];
    for (const c of [this.lake, this.falls])
      c.mat.own.uWick.value[0].set(f.x, f.y - 0.5, f.z + 0.3, 0.9 * (f.light > 0 ? f.lit : 0));
    if (!seen) return;
    for (const p of this.packs) {
      p.open = (p.open ?? 0) + ((p.asked ? 1 : 0) - (p.open ?? 0)) * (1 - Math.exp(-dt * 9));
      p.wax.own.uCrack.value = p.open * 0.8;
    }
  }
}
