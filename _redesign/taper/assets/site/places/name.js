/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first table: the name in ten tall candles, and the lake that they leave. At the very end it has set, and it is the name again.
import * as T from '../kit/three.min.js';
import words from '../words.js';
import { $, calm, clamp, mix, smooth } from '../page.js';
import { letter, lines } from '../wax/glyph.js';
import { pillar } from '../wax/matter.js';
import { Place } from './place.js';

const THICK = 0.36;
const GAP = 0.07; // between two letters
const SQUAT = [0.47, 0.56]; // width to height of a phone on which there is less and less room above and below
const LESS = [0.42, 1]; // there the eye looks so much higher, and from so much further away
const FOOT = 0.2; // under the last line
const SPACE = 0.36; // between two words
const PEN = 0.1; // half the thickness of a letter that lies on the table
const SLOW = 1 / 420; // how much burns every second while one only looks
const GONE = 0.62; // the share of the way down at which they are stubs
const DRIFT = 0.12; // and no more than this
const KINDS = {
  wide: {
    tall: 2.2,
    cell: 0.028,
    edge: 3.9,
    frame: { at: [0, 0.62, 0], pitch: 8, wide: 9.3, high: 5.4, blur: 0.62 },
    lying: [[0.42, 1.95]], // each word that lies on the table: from this z, so deep
    text: [-3.5, -0.36],
    room: 3.9,
    note: 2.6,
  },
  tall: {
    tall: 2.3,
    cell: 0.033,
    edge: 6.7,
    frame: { at: [0, 1.45, 0], pitch: 8, wide: 4.6, high: 8.7, blur: 0.5 },
    lying: [
      [0.32, 1.42],
      [1.88, 1.42],
    ],
    text: [-1.68, -0.1],
    room: 3.4,
    note: 2.5,
  },
};
const SHELF = { y: 2.95, z: -1.3, deep: 0.62 }; // on a phone the first word stands up there

export class Name extends Place {
  constructor(world) {
    super(world, 'name');
    const layout = KINDS[this.kind];
    // Keep the letters and their reflections. On a shorter phone, move
    // the lip of the shelf back so that the first links sit above the fold.
    this.set =
      world.tall && world.h < 780
        ? { ...layout, edge: mix(4.08, layout.edge, smooth(568, 780, world.h)) }
        : layout;
    this.frame = this.squat(this.set.frame);
    this.letters = [];
    this.key = 13;
  }
  squat(frame) {
    const { tall, aspect } = this.world;
    if (this.world.low) return { ...frame, at: [0, 0.42, 0], high: 6.8 };
    const k = tall ? smooth(...SQUAT, aspect) : 0;
    const [x, y, z] = frame.at;
    return { ...frame, at: [x, y + LESS[0] * k, z], high: frame.high + LESS[1] * k };
  }
  plan() {
    this.front = this.set.edge;
    this.rise = 0;
  }
  build() {
    const { world, set } = this;
    const { tall } = world;
    const parts = words.name.toUpperCase().split(/\s+/);
    const rows = tall ? parts : [parts.join(' ')];
    let seed = 3;
    let reach = 0;
    const strokes = [];
    const gaps = [];
    rows.forEach((row, r) => {
      const up = tall && r < rows.length - 1;
      const shapes = [...row].map((c) => (c === ' ' ? null : { c, w: letter(c, set.tall).w }));
      const wide = shapes.reduce((s, g) => s + (g ? g.w + GAP : SPACE), -GAP);
      reach = Math.max(reach, wide / 2);
      const [z0, deep] = set.lying[Math.min(r, set.lying.length - 1)];
      let x = -wide / 2;
      for (const g of shapes) {
        if (!g) {
          gaps.push(x + SPACE / 2 - GAP / 2);
          x += SPACE;
          continue;
        }
        seed += 17;
        const at = [x + g.w / 2, up ? SHELF.y : 0, up ? SHELF.z : 0];
        this.stand(g, at, seed);
        for (const s of lines(g.c, g.w, deep, PEN))
          strokes.push(s.map(([a, b]) => [at[0] + a, z0 + deep - b]));
        x += g.w + GAP;
      }
    });
    if (tall) this.shelf(reach);
    this.pour(reach, strokes, gaps[0] ?? 0);
    const el = $('[data-pin="bio"]');
    const [, ty] = set.text;
    const compact = tall && set.edge < KINDS.tall.edge;
    const room = compact
      ? (world.w - 2 * Math.max(16, world.w * 0.055)) / (this.ppu * this.nearer([0, ty, set.edge + 0.01]))
      : set.room;
    const tx = compact ? -room / 2 : set.text[0];
    const bio = this.pin(el, room, [tx, ty, set.edge + 0.01]);
    const note = this.pin(
      $('.aside', this.el),
      set.note,
      tall ? [tx, ty - bio.high - 0.08, set.edge + 0.01] : [0.75, ty - 0.03, set.edge + 0.01],
    );
    // On a short phone, bring the last line into view before moving on.
    if (world.low) {
      const margin = Math.max(18, world.w * 0.052);
      const mark = world.w * 0.752;
      const top = world.h * 0.707;
      this.fit(bio, margin, top, mark - margin - 9);
      this.fit(note, mark, top + 3, world.w - mark - margin);
      return;
    }
    const bottom = Math.min(ty - bio.high, note.o[1] - note.high);
    this.fall = [0, Math.min(0, bottom - FOOT - this.foot(bio.o[2])), 0];
  }
  stand(g, at, seed) {
    const { set } = this;
    const pick = (k) => (seed * k) % 1;
    const spec = {
      shape: 'letter',
      c: g.c,
      tall: set.tall,
      thick: THICK,
      cell: set.cell,
      seed,
      low: 0.24 + 0.3 * pick(0.618),
      fresh: 0.05 + 0.16 * pick(0.377),
      runs: 24,
    };
    const c = this.candle(`${g.c}${seed}`, spec, at);
    this.letters.push(Object.assign(c, { pace: 0.86 + 0.28 * pick(0.731), seed }));
  }
  shelf(reach) {
    const g = new T.BoxGeometry(reach * 2 + 1.6, SHELF.y, SHELF.deep * 2);
    g.translate(0, SHELF.y / 2, 0);
    const m = new T.Mesh(g, this.world.steps.wood(5, null));
    m.position.set(0, 0, SHELF.z);
    this.group.add(m);
  }
  pour(reach, strokes, gap) {
    const { world, set, letters } = this;
    const { tall } = world;
    this.reach = reach;
    const feet = letters.map((l, i) => [
      l.mesh.position.x,
      tall && l.mesh.position.y ? 0.1 : 0,
      0.34 + 0.3 * ((l.seed * 0.53) % 1),
      i % 3 ? 0 : -0.1,
    ]);
    const deep = set.lying.at(-1)[0] + set.lying.at(-1)[1] + 0.2;
    this.lake = pillar(
      world,
      'lake',
      {
        box: [-reach - 0.65, -0.04, -0.75, reach + 0.65, 0.18, deep],
        cell: 0.04,
        thick: 0.075,
        feet,
        strokes,
        pen: PEN,
      },
      { kind: 'lake', glow: 0.5, rough: 0.34 },
    );
    this.group.add(this.lake.mesh);
    this.gap = tall ? 0.35 : gap;
  }
  // the first run comes down where the space between the two words is
  streams() {
    const x = this.gap;
    return [
      { x, long: 1, fat: 0.1 },
      { x: x + 0.34, born: 0.03, lasts: 0.8, long: 0.34, fat: 0.085 },
      { x: x - 0.42, born: 0, lasts: 0.9, long: 0.62 },
      { x: x + 0.86, born: 0.1, lasts: 0.8, long: 0.71, fat: 0.07 },
      { x: x - 0.95, born: 0.05, lasts: 0.6, long: 0.22, fat: 0.09 },
      { x: x - 1.5, born: 0.12, lasts: 0.8, long: 0.5, fat: 0.07 },
      { x: x + 1.55, born: 0.02, lasts: 0.7, long: 0.3 },
      { x: x + 2.3, born: 0.1, lasts: 0.8, long: 0.44, fat: 0.07 },
      { x: x - 2.35, born: 0, lasts: 0.7, long: 0.27 },
    ].filter((s) => Math.abs(s.x) < this.reach);
  }
  // go: how far one is on the way down. home: how far on the way back at the end
  step(part, dt, time) {
    const { go, home, seen } = part;
    this.waited = Math.min(DRIFT, (this.waited ?? 0) + (go === 0 && !calm() ? dt * SLOW : 0));
    const burnt = home > 0 ? 1 : clamp(this.waited + go / GONE);
    const { letters, lake } = this;
    const end = home > 0 ? this.world.places.at(-1) : null;
    letters.forEach((l, i) => {
      l.lump.want = clamp(burnt * l.pace);
      l.ready = end ? end.lit(i, letters.length) : 1;
      // low flames are close to the lake: less light, or all of it would be white
      l.give = mix(1, 0.42, burnt);
      this.tend(l, part, time);
    });
    lake.lump.on = seen;
    lake.lump.want = home > 0 ? 1 + clamp((home - 0.25) / 0.6) : burnt;
  }
}
