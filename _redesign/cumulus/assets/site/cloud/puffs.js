/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Letters as cumulus. A stroke is a row of towers: swollen cauliflower heads at the top, calm and slim below, torn into wisps on the side away from the wind.
import { GLYPH } from '../kit/strokes.js';

/** What a cloud letter is like. Lengths are in units: a letter is about one unit wide with its gap. */
export const LETTER = {
  thick: 0.12, // half of a stroke, on average
  gap: 0.33,
  space: 0.35,
  deep: 0.12, // how far towers stray towards us and away
};
const SLIM = 0.78; // how thick a stroke is low down, and how much a head and the slow swellings add
const HEAD = 0.7;
const SWELL = 0.4;
const CORE = 0.62; // what holds a stroke together between its towers
const APART = 1.02; // from one tower to the next, in their own size: few big ones, not many small ones
const BUDS = 9; // middle lumps on each big one
const CRUMBS = 9; // and small ones, up in the heads only
const INSIDE = 1.3; // strokes: so far out a cloud may grow between the strokes of a letter, so that its holes stay open
const LEFT = 2.3; // and so far to the side of it, above it, and down the wind
const RIGHT = 2.3;
const UP = 4.2;
const WISPS = 0.4; // how many towers trail one

export const dice = (seed) => {
  let q = seed | 0;
  const next = () => {
    q = (q + 0x6d2b79f5) | 0;
    let t = Math.imul(q ^ (q >>> 15), 1 | q);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return (a = 0, b = 1) => a + (b - a) * next();
};
const smooth = (a, b, v) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const toLine = (x, y, [ax, ay], [bx, by]) => {
  const [dx, dy] = [bx - ax, by - ay];
  const k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - ax - dx * k, y - ay - dy * k);
};

/** The strokes of one word, its letters `tall` high, in the middle of x = 0, and from where to where each letter goes. */
export function strokesOf(word, tall, gap = LETTER.gap) {
  const strokes = [];
  const letters = [];
  let x = 0;
  for (const letter of word.toUpperCase()) {
    const [wide, lines] = GLYPH[letter] ?? GLYPH[' '];
    if (letter === ' ') {
      x += LETTER.space;
      continue;
    }
    for (const line of lines) strokes.push(line.map(([a, b]) => [x + a, b * tall]));
    letters.push([x, x + wide]);
    x += wide + gap;
  }
  const wide = x - gap;
  return {
    wide,
    strokes: strokes.map((s) => s.map(([a, b]) => [a - wide / 2, b])),
    letters: letters.map((l) => l.map((a) => a - wide / 2)),
  };
}

/** How far a place is from the nearest stroke. */
const reach = (strokes) => (x, y) => {
  let d = 9;
  for (const s of strokes) for (let i = 1; i < s.length; i++) d = Math.min(d, toLine(x, y, s[i - 1], s[i]));
  return d;
};

/** The room a word has: below zero where its cloud may be, above it where it must not, or nobody could read it. */
export function roomOf(word, tall, thick = LETTER.thick, gap = LETTER.gap) {
  const { strokes, letters } = strokesOf(word, tall, gap);
  const far = reach(strokes),
    last = letters.at(-1)?.[1];
  return (x, y) => {
    if (y < -0.16) return -1;
    let side = 0;
    let inside = 0;
    let clear = 0;
    for (const [a, b] of letters) {
      inside = Math.max(inside, smooth(a - 0.1, a, x) * smooth(b + 0.1, b, x));
      // A soft corridor through the wind between two letters keeps
      // the swelling tops from turning PR into one large cloud.
      if (b !== last) {
        const d = Math.abs(x - (b + gap * 0.5));
        clear = Math.max(clear, smooth(gap * 0.36, gap * 0.06, d));
      }
      side = Math.max(side, smooth(b - 0.05, b + 0.1, x) * smooth(b + gap, b + gap * 0.5, x));
    }
    const beside = LEFT + (RIGHT - LEFT) * side;
    let k = beside + (INSIDE - beside) * inside;
    k += (UP - k) * smooth(tall - 0.12, tall + 0.08, y);
    k *= 1 + 0.14 * Math.sin(x * 9.3 + y * 4.1) * Math.sin(y * 11.7 - x * 3.7);
    k *= 1 - 0.77 * clear;
    k += 9 * smooth(0.04, -0.16, y);
    return far(x, y) - k * thick;
  };
}

/** Puffs for one word, as flat [x, y, z, r, …]. `bank`: how deep the heap is that it stands on; none if something else hides its feet. */
export function wordPuffs(
  word,
  { tall = 1, seed = 5, bank = 0, thick = LETTER.thick, gap = LETTER.gap } = {},
) {
  const r = dice(seed);
  const { wide, strokes, letters } = strokesOf(word, tall, gap);
  const far = reach(strokes);
  const out = [];
  const add = (x, y, z, q) => out.push(x, y, z, q);
  // slow swellings, so that no two strokes are alike
  const heave = (x, y) => 0.5 + 0.5 * Math.sin(x * 5.1 + seed * 3) * Math.cos(y * 5.7 + x * 2.3 + seed * 2);
  /** Which way is out of the letter: -1 to the left, 1 to the right. */
  const outward = (x) => {
    const [a, b] = letters.find(([, end]) => x <= end + 0.01) ?? letters[letters.length - 1];
    return Math.max(-1, Math.min(1, ((x - (a + b) / 2) / (b - a)) * 2.4));
  };

  /** Smaller lumps on a big one: up and outwards, where a cloud grows. Low down there are few, and flat ones. */
  const grow = (x, y, z, q, head) => {
    const lumps = [];
    const many = Math.round(BUDS * (0.45 + 0.55 * head));
    for (let i = 0; i < many; i++) {
      const a = r(-0.45, Math.PI + 0.45);
      const c = r(-0.75, 1);
      const s = Math.sqrt(1 - c * c);
      const small = q * r(0.34, 0.6) * (0.75 + 0.25 * head);
      const k = q * r(0.78, 1) - small * 0.3 * (1 - head);
      lumps.push([x + Math.cos(a) * s * k, y + Math.sin(a) * s * k, z + c * k, small]);
    }
    lumps.forEach((l) => add(...l));
    for (let i = 0; i < CRUMBS * head; i++) {
      const [lx, ly, lz, lr] = lumps[Math.floor(r(0, lumps.length))];
      const a = r(-0.5, Math.PI + 0.5);
      const c = r(-0.4, 1);
      const s = Math.sqrt(1 - c * c);
      add(lx + Math.cos(a) * s * lr, ly + Math.sin(a) * s * lr, lz + c * lr, lr * r(0.3, 0.5));
    }
  };
  /** A torn rag that the wind has pulled out of a tower. */
  const trail = (x, y, z, q) => {
    const lift = r(-0.12, 0.3);
    let from = q * 0.85;
    for (let i = 0; i < 8; i++) {
      const s = q * (0.4 - 0.04 * i) * r(0.7, 1.1);
      from += s * r(0.55, 1.4);
      add(x + from, y + from * lift + r(-1, 1) * s * 0.6, z + r(-1, 1) * s, s * 0.8);
    }
  };
  /** Along a stroke, tower by tower: go(x, y) says how large this one is. */
  const walk = (s, go) => {
    let left = 0;
    for (let i = 1; i < s.length; i++) {
      const [a, b] = [s[i - 1], s[i]];
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      while (left <= long) {
        const k = left / (long || 1);
        left += go(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k);
      }
      left -= long;
    }
  };

  for (const s of strokes) {
    walk(s, (x, y) => {
      add(x + r(-1, 1) * 0.012, y, r(-0.5, 0.5) * LETTER.deep, thick * CORE * r(0.9, 1.15));
      return 0.07;
    });
    walk(s, (x, y) => {
      const head = smooth(0.3, 0.95, y / tall);
      const q = thick * (SLIM + HEAD * head + SWELL * (heave(x, y) - 0.3)) * r(0.88, 1.14);
      const over = Math.max(0, q - thick); // what is too much for the stroke goes up and outwards
      const [px, py, pz] = [
        x + outward(x) * over * 0.9,
        y + over * (0.3 + 0.7 * smooth(0.8, 1, y / tall)),
        r(-1, 1) * LETTER.deep,
      ];
      add(px, py, pz, q);
      grow(px, py, pz, q, head);
      if (y > tall * 0.9) {
        // the very top: a head on the head
        const up = q * r(0.62, 0.9);
        const [hx, hy, hz] = [px + r(-0.55, 0.3) * q, py + q * r(0.5, 0.95), pz + r(-0.4, 0.5) * q];
        add(hx, hy, hz, up);
        grow(hx, hy, hz, up, 1);
      }
      if (r() < WISPS && y > tall * 0.2 && far(x + thick * 2.1, y) > thick * 1.4) trail(px, py, pz, q);
      return q * APART;
    });
    // where a leg ends it widens and goes into the bank
    for (const [x, y] of [s[0], s[s.length - 1]])
      if (y < 0.02)
        for (let i = 0; i < 8; i++)
          add(x + r(-0.05, 0.05) * i, y - 0.07 * i, r(-1, 1) * 0.1, thick * (0.8 + (bank ? 0.2 : 0.06) * i));
  }
  if (bank) mound(add, r, { wide, bank, seed, grow });
  return { puffs: new Float32Array(out), wide };
}

/** What a word rises from: one long mound of big calm heads, which goes down at both ends. */
function mound(add, r, { wide, bank, seed, grow }) {
  const end = wide / 2 + 0.95;
  for (const [z, down] of [
    [-0.2, 0],
    [0.12, 0.1],
    [0.36, 0.26],
  ]) {
    for (let x = -end; x < end;) {
      const edge = 1 - (Math.abs(x) / end) ** 3;
      const q = (0.13 + 0.3 * r() ** 2) * (0.7 + 0.3 * edge);
      const y =
        -0.05 -
        q * 0.75 -
        down -
        bank * (0.32 * (0.5 + 0.5 * Math.sin(x * 2.3 + seed + z * 9)) + 0.9 * (1 - edge));
      add(x, y, z, q);
      grow(x, y, z, q, 0.75);
      add(x, y - q, z, q);
      add(x, y - q * 2, z, q * 1.1);
      x += q * r(0.8, 1.15);
    }
  }
}
