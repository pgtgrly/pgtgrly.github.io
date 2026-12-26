/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The latest posts on a wall of old picture tubes, none of them the same, stacked on a pallet in a side street. Each shows its own post running by, and its title stands on the glass as a real link.
import { WALL, block } from './city.js';
import { lights } from './solid.js';
import { GLOW, PAINT, bench, sag } from './build.js';
import { reach } from './joints.js';

const STOP = 3;
const [X, Z] = block(WALL.side, WALL.i, WALL.j);
export const FACE = -0.62; // the wall looks at the avenue
const PER = 48; // signs in one column of the writing, see engrave.js
// kinds of set: half the size, a lean, how far back, the shell, the light, and how many lines of writing go on it
const KINDS = [
  { back: 0, half: [6.1, 4.5], lean: 0.02, coat: PAINT.night, hue: GLOW.orange, lines: 15 },
  { back: -0.5, half: [5.7, 3.9], lean: -0.05, coat: PAINT.beige, hue: GLOW.green, lines: 12 },
  { back: -0.4, half: [4.7, 3.7], lean: -0.04, coat: PAINT.teal, hue: GLOW.cyan, lines: 12 },
  { back: 0.2, half: [5.4, 4.1], lean: 0.05, coat: PAINT.ivory, hue: GLOW.amber, lines: 13 },
  { back: -0.3, half: [5.2, 3.7], lean: -0.03, coat: PAINT.violet, hue: GLOW.violet, lines: 12 },
];

// a stack of n sets, two in a row, never a gap: each stands on the higher of the two below it
const stack = (n) => {
  const out = [];
  let floor = 0.75;
  for (let i = 0; i < n; i += 2) {
    const row = [KINDS[i % KINDS.length], ...(i + 1 < n ? [KINDS[(i + 1) % KINDS.length]] : [])];
    const wide = row.reduce((sum, k) => sum + k.half[0] * 2, 0);
    let x = -wide / 2 - (i ? 1.6 * Math.sin(i * 1.3) : 0);
    for (const k of row) {
      out.push({ ...k, at: [x + k.half[0], floor + k.half[1], k.back] });
      x += k.half[0] * 2 + 0.25;
    }
    floor += Math.max(...row.map((k) => k.half[1])) * 2 + 0.1;
  }
  return out;
};

export class Wall {
  constructor({ model, play, at, two }) {
    Object.assign(this, { play, two });
    this.items = [...document.querySelectorAll('[data-tube]')];
    this.on = -1;
    this.t = 0;
    const b = bench([X, 0, Z], FACE);
    const posts = [];
    for (const p of at) if (p.of.kind === 'post' && !posts.some((q) => q.of === p.of)) posts.push(p);
    const sets = stack(this.items.length);
    this.high = sets.length ? Math.max(...sets.map((s) => s.at[1] + s.half[1])) : 0;
    this.sets = sets.map((s, i) => {
      const [w, h] = s.half;
      const t = bench(b.world(s.at), FACE + s.lean);
      t.box([0, 0, -3.4], [w * 0.98, h * 0.98, 3], s.coat, { round: 0.5, rough: 0.55 });
      t.box([0, 0, -6.6], [w * 0.62, h * 0.64, 1.2], s.coat, { round: 0.4, rough: 0.6 });
      // the frame round the glass, in four pieces
      for (const [x, y, a, c] of [
        [0, h - 0.36, w, 0.36],
        [0, -h + 0.52, w, 0.52],
        [-w + 0.36, 0, 0.36, h],
        [w - 0.36, 0, 0.36, h],
      ])
        t.box([x, y, 0], [a, c, 0.55], s.coat, { round: 0.22, rough: 0.4 });
      const [gw, gh, gy] = [w - 0.66, h - 0.82, 0.16];
      const p = posts[i];
      const glass = t.box([0, gy, 0.1], [gw, gh, 0.32], s.hue, {
        kind: 'tube',
        round: 0.3,
        glow: 1,
        seed: i * 1.7,
        extra: 0.42,
        say: p ? [p.column * PER, p.row, p.rows, s.lines] : undefined,
      });
      for (let k = 0; k < 3; k++)
        t.can([w - 1.2 - k * 0.75, -h + 0.5, 0.6], [0.2, 0.14, 0.2], k ? PAINT.steel : s.hue, {
          kind: k ? 'metal' : 'light',
          glow: 1.4,
          turn: [Math.PI / 2, 0, 0],
          round: 0.05,
        });
      b.parts.push(...t.parts);
      return { glass, base: t.base, gw, gh, gy, hue: s.hue, x: s.at[0] };
    });
    // a pallet, a stack of diskettes, and more wire than anybody needs
    for (let i = 0; i < 7; i++)
      b.box([-12 + i * 4, 0.55, 0.4], [1.8, 0.14, 4.6], [0.2, 0.13, 0.08], { rough: 0.8, round: 0.05 });
    for (const z of [-3.4, 0.4, 4])
      b.box([0, 0.2, z], [13.8, 0.2, 0.4], [0.16, 0.1, 0.06], { rough: 0.8, round: 0.05 });
    const covers = [GLOW.orange, GLOW.cyan, GLOW.amber, PAINT.steel, GLOW.green, PAINT.violet, GLOW.red];
    covers.forEach((c, i) => {
      const lean = 0.2 * Math.sin(i * 2.4);
      b.box(
        [12.6 + 0.2 * Math.sin(i * 3), 0.9 + i * 0.36, 4.4],
        [1.5, 0.14, 1.5],
        c.map((v) => v * 0.6),
        { round: 0.05, turn: [0, lean, 0], rough: 0.4 },
      );
      b.box([12.6 + 0.2 * Math.sin(i * 3), 0.9 + i * 0.36, 5.86], [0.8, 0.1, 0.1], PAINT.steel, {
        kind: 'metal',
        round: 0.02,
        turn: [0, lean, 0],
      });
    });
    sets.forEach((s, i) => {
      const out = Math.sign(s.at[0]) || 1;
      b.line(
        sag(
          [s.at[0] + out * s.half[0] * 0.9, s.at[1] - s.half[1] * 0.4, -2.4],
          [out * (12.4 + i * 0.5), 0.25, 1.2 + i * 0.6],
          0.3,
          12,
        ),
        0.13,
        PAINT.black,
        { kind: 'paint', glow: 0, rough: 0.3 },
      );
    });
    this.parts = b.parts;
    const lamps = this.sets.slice(0, 5).map((s) => ({
      at: reach(s.base, [0, s.gy, 0.6]),
      u: [Math.cos(FACE) * s.gw, 0, -Math.sin(FACE) * s.gw],
      v: [0, s.gh, 0],
      hue: s.hue.map((h) => h * 0.42),
      both: true,
    }));
    lamps.push({ at: b.world([-6, 26, 18]), u: [5, 0, 0], v: [0, 3, 3], hue: [0.95, 0.6, 1.5], both: true });
    this.group = model(
      b.parts.length + 4,
      lights(
        lamps,
        sets.map((s) => ({
          at: b.world([s.at[0], s.at[1], s.at[2] - 3.4]),
          half: [s.half[0] * 0.98, s.half[1] * 0.98, 3],
          turn: FACE + s.lean,
        })),
      ),
    );
    this.items.forEach((li, i) => {
      const look = () => this.wake(i);
      li.addEventListener('pointerenter', look);
      li.addEventListener('focusin', look);
      li.addEventListener('pointerleave', () => this.wake(-1));
      li.addEventListener('focusout', () => this.wake(-1));
    });
  }
  // the writing runs below the title, or over the whole glass when the title is not on it. `high` is what lay() gives a title
  measure(two) {
    this.sets.forEach((s, i) => {
      const el = this.items[i];
      const high = 400 * ((s.gh * 0.98) / (s.gw * 1.8));
      // a very long title is written smaller, until it fits
      const title = el.querySelector('a');
      title.style.fontSize = '';
      for (let size = 32; !two && size >= 20 && el.offsetHeight > high * 0.92; size -= 2)
        title.style.fontSize = `${size}px`;
      const used = two ? 0 : (el.offsetHeight / high) * 0.98;
      s.glass.extra = two ? 1 : (1.86 - used) / 2 - 0.05;
    });
  }
  wake(i) {
    if (i === this.on) return;
    this.on = i;
    if (i >= 0) this.play('tube', { pan: this.sets[i].x / 14 });
  }
  tick(dt, clock, ride) {
    this.t += dt;
    const near = Math.abs(ride.u - STOP) < 0.72;
    this.models = near ? [{ group: this.group, at: [X, 0, Z], wide: 8 }] : [];
    this.quads = [];
    this.pools = near ? [{ x: X - 10, z: Z + 13, wide: 15, hue: [0.12, 0.09, 0.08] }] : [];
    if (!near) return;
    this.sets.forEach((s, i) => {
      s.glass.glow += ((this.on === i ? 1.9 : 1) - s.glass.glow) * (1 - Math.exp(-dt * 10));
      const [w, h] = [s.gw * 0.9, s.gh];
      // the title has the upper part of the glass
      this.quads.push({
        el: this.items[i],
        corners: [
          [-w, s.gy + h * 0.86, 0.44],
          [w, s.gy + h * 0.86, 0.44],
          [w, s.gy - h * 0.12, 0.44],
          [-w, s.gy - h * 0.12, 0.44],
        ].map((p) => reach(s.base, p)),
        wide: 400,
        high: (400 * h * 0.98) / (w * 2),
      });
    });
    this.group.set(this.parts);
  }
}
