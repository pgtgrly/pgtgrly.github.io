/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name: every letter an outline of two strips, packed with coils, and no two letters packed the same way.
import { strokes, LETTERS } from '../letters/alphabet.js';
import { Field } from '../letters/field.js';
import { Fill, FILLS, KINDS } from '../letters/fills.js';
import { Sheet, GAP } from './sheet.js';
import { shelf } from '../ink.js';
import { clamp } from '../kit/shape.js';

const { hypot, max, min } = Math;
const DUSK = shelf(
  ['#ffc22e', '#ff8a1f', '#f4502c', '#e0244f', '#b3167a', '#6a1f9c', '#2f3bb0', '#1479b8'],
  60,
);
const [DARK, LINING, SPARK] = ['#3a1850', '#fff1da', '#22b8b0'];

/* Where every letter goes: [{ letter, x, y, w, h, unit }], y is its foot. high: how tall each row is */
function rows(words, [l, t], { gap, between, high, unit }) {
  const list = [];
  let y = t;
  words.forEach((word, k) => {
    let x = l;
    y -= high[k];
    for (const letter of word) {
      const w = unit[k] * (LETTERS[letter]?.wide ?? 0.6);
      list.push({ letter, x, y, w, h: high[k], unit: unit[k] });
      x += w + gap;
    }
    y -= between;
  });
  return list;
}
export const wide = (word) => [...word].reduce((s, c) => s + (LETTERS[c]?.wide ?? 0.6), 0);

export class Name extends Sheet {
  /* at: the upper left corner; form: { gap, between, high: [each row], unit: [each row] } */
  constructor(box, words, at, form, sizes) {
    super(box, sizes, 7);
    const { u, h, random } = this;
    const list = rows(words, at, form);
    const [top, low] = [at[1], min(...list.map((o) => o.y))];
    list.forEach((o, i) => {
      const r = min(o.unit * 0.172, o.h * 0.13);
      const s = strokes(o.letter, o.w, o.h, r);
      const field = new Field(s, o.w, o.h, 2 * max(0.6, u), 8);
      const fill = new Fill(field, s, { r: r - 5 * u, edge: 4.6 * u, u, random });
      FILLS[KINDS[i % KINDS.length]](fill);
      const shade = (x, y) => (top - (o.y + y)) / (top - low) + (x / o.w - 0.5) * 0.05;
      const put = (level, more) => {
        for (const p of field.lines(level, GAP))
          this.strips.push({ points: p.map(([x, y]) => [x + o.x, y + o.y]), letter: i, ...more });
      };
      put(0, { h: h * 1.5, a: DARK, gap: 2.4 * u, open: -1 });
      put(2.3 * u, { h: h * 1.24, a: LINING, gap: 2.4 * u });
      (fill.echo ?? []).forEach((d, k) =>
        put(4.6 * u + d, { h, a: DUSK(shade(o.w / 2, o.h / 2), k * 0.05 - 0.03), gap: 4 * u }),
      );
      for (const c of fill.list) {
        const t = shade(c.x, c.y) + (random() - 0.5) * 0.05;
        const light = (c.tone ?? 0) * 0.5 + (random() - 0.5) * 0.05;
        const a =
          c.dot && random() < 0.2 ? (random() < 0.4 ? SPARK : LINING) : DUSK(t, c.dot ? -0.08 : light);
        this.coil({
          ...c,
          x: c.x + o.x,
          y: c.y + o.y,
          h: h * (c.tight ? 0.86 : 1),
          a,
          b: DUSK(t + 0.05, light + 0.05),
          split: 0.45,
        });
      }
    });
    this.letters = list;
    this.done();
    // the coil that the opening starts with: a large one, near the middle
    const mid = [(box[0] + box[2]) / 2, (top + low) / 2];
    this.first = this.coils.list.reduce((a, c) =>
      c.r * 5 - hypot(c.x - mid[0], c.y - mid[1]) > a.r * 5 - hypot(a.x - mid[0], a.y - mid[1]) ? c : a,
    );
  }
  /* made while somebody looks on, from the first coil outwards: after `long` seconds everything is on the card */
  build(long) {
    const { first, springs, random } = this;
    const far = max(...this.list.map((c) => hypot(c.x - first.x, c.y - first.y)));
    springs.build((c) =>
      c === first
        ? 0
        : 0.12 + long * 0.74 * (hypot(c.x - first.x, c.y - first.y) / far) ** 0.8 + random() * 0.18,
    );
    this.making = { t: 0, long };
    for (const s of this.strips) {
      const [x, y] = s.points[0];
      s.from = long * 0.6 * (hypot(x - first.x, y - first.y) / far);
      s.live.front = 0;
    }
  }
  /* whole at once */
  finish() {
    if (!this.making) return;
    this.making = null;
    for (const s of this.strips) s.live.front = 1e9;
    this.springs.home();
  }
  tick(dt) {
    const moving = super.tick(dt);
    const m = this.making;
    if (!m) return moving;
    m.t += dt;
    for (const s of this.strips) s.live.front = s.live.long * clamp((m.t - s.from) / (m.long * 0.4));
    if (m.t > m.long) {
      for (const s of this.strips) s.live.front = 1e9;
      this.making = null;
    }
    return true;
  }
}
