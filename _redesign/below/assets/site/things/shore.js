/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bottom: ten huge letters that stand in the water, a jetty, a boat that used to be the lid of a piano, reeds and lamps that float.
import { box, hook, ring, through, trace } from '../curve.js';
import { glyph } from './alphabet.js';
import { lantern } from './iron.js';

const { PI } = Math;

// stone, thick and thin, long since fallen into disrepair. About 4 high, standing on y = 0
export const letter = (ch, seed = 1) => {
  const { w, parts } = glyph(ch);
  return {
    seed,
    box: [-w / 2 - 0.95, -4.95, w / 2 + 1.15, 0.4],
    draw(p) {
      const shaken = parts().map((q) => p.shake(q, 0.03));
      for (const q of shaken) p.blot(q, 0.09);
      for (const q of shaken)
        p.solid(q, {
          tone: 0.62,
          foot: 0.44,
          lit: 0.8,
          line: 0,
          shake: 0,
          deep: 0.16,
          shade: 0.34,
          rim: 0.8,
          ticks: 0.7,
        });
      for (let i = 0; i < 7; i++) {
        const [x, y] = p.pick(p.pick(shaken));
        p.ink(
          through([
            [x, y],
            [x + p.between(-0.2, 0.2), y + p.between(0.1, 0.25)],
            [x + p.between(-0.3, 0.3), y + p.between(0.3, 0.6)],
          ]),
          0.03,
          { till: 0.05 },
        );
      }
      // a root over one side of it
      p.ink(
        through([
          [-0.9, -4.4],
          [-0.75, -3.5],
          [-1, -2.6],
          [-0.7, -1.9],
          [-0.85, -1.1],
        ]).map(([a, b], i, l) => [a, b, 1 - (0.85 * i) / l.length]),
        0.13,
        { tone: 0.05, till: 0.05 },
      );
      p.hook(-0.86, -2.9, 0.4, 0.8, 1, { w: 0.04, tone: 0.12, line: 0.01 });
    },
  };
};

export const jetty = (w = 7) => ({
  seed: 26,
  box: [-w / 2 - 0.4, -1, w / 2 + 0.5, 2.6],
  draw(p) {
    const h = w / 2;
    for (let x = -h + 0.4; x < h; x += 1.45) {
      p.solid(box(x - 0.11, -0.1, 0.22, 2.6), { tone: 0.34, foot: 0.2, lit: 0.5, deep: 0.05 });
      p.ink(
        [
          [x - 0.13, 1.1],
          [x + 0.13, 1.16],
        ],
        0.05,
        { from: 1, till: 1, tone: 0.6, lit: 0.7 },
      );
    }
    p.solid(box(-h, 0.08, w, 0.24), { tone: 0.42, foot: 0.3, lit: 0.6, deep: 0.04 });
    p.solid(
      trace(-h - 0.08, 0.1)
        .to(-h + 0.22, -0.2)
        .to(h - 0.18, -0.2)
        .to(h + 0.1, 0.1)
        .to(-h - 0.08, 0.1).p,
      { tone: 0.8, foot: 0.66, lit: 1, shade: 0, line: 0.026 },
    );
    for (let x = -h + 0.3; x < h; x += p.between(0.24, 0.34))
      p.ink(
        [
          [x * 0.97, -0.19],
          [x, 0.09],
        ],
        0.016,
        { from: 1, till: 1, a: 0.75 },
      );
    for (const x of [-h + 0.4, h - 0.35]) {
      p.solid(box(x - 0.12, -0.75, 0.24, 0.7), { tone: 0.46, foot: 0.34, lit: 0.7, deep: 0.05, line: 0.028 });
      p.solid(ring(x, -0.77, 0.15, 0.07), { tone: 0.66, lit: 1, shade: 0, line: 0.02 });
      for (let i = 0; i < 3; i++)
        p.ink(ring(x, -0.42 + i * 0.07, 0.15, 0.045), 0.035, { from: 1, till: 1, tone: 0.7, lit: 0.9 });
    }
  },
});

// the boat, and the side of it that is nearer to us
export const boat = {
  box: [-1.9, -2.8, 2.2, 0.4],
  draw(p) {
    p.solid(ring(0, -0.36, 1.45, 0.2), { tone: 0.2, foot: 0.12, shade: 0, line: 0.03 });
    const mast = p.hook(1.3, -0.35, -PI / 2 + 0.12, 2.5, -1, {
      w: 0.09,
      tone: 0.4,
      wind: 0.5,
      lean: 0.12,
      tight: 2.4,
      drop: 0.5,
    });
    const [x, y] = mast.at(-1);
    lantern(p, x, y, 0.85);
  },
};
export const boatFront = {
  box: [-1.9, -0.75, 2.2, 0.4],
  draw(p) {
    p.solid(
      trace(-1.62, -0.52)
        .bend(0, -0.12, 1.62, -0.44)
        .curve(1.9, -0.55, 1.75, 0.0, 1.05, 0.18)
        .to(-1.1, 0.2)
        .curve(-1.5, 0.1, -1.55, -0.2, -1.62, -0.52).p,
      { tone: 0.46, foot: 0.24, lit: 0.8, deep: 0.1, ticks: 1, line: 0.036 },
    );
    p.ink(trace(-1.62, -0.54).bend(0, -0.14, 1.66, -0.47).p, 0.09, { from: 1, till: 1 });
    p.ink(trace(-1.62, -0.55).bend(0, -0.15, 1.66, -0.48).p, 0.05, { from: 1, till: 1, tone: 0.86, lit: 1 });
    p.hook(-1.5, -0.4, PI + 0.4, 0.5, 1, { w: 0.06, tone: 0.4 });
    p.hook(0.2, 0.02, -0.2, 0.7, -1, { w: 0.03, tone: 0.6, line: 0.01, drop: 0.8 });
    p.hook(0.1, 0.02, PI + 0.2, 0.7, 1, { w: 0.03, tone: 0.6, line: 0.01, drop: 0.8 });
  },
};

export const reeds = (seed, many = 26) => ({
  seed,
  box: [-2, -3.6, 2, 0.3],
  draw(p) {
    for (let i = 0; i < many; i++) {
      const x = p.between(-1.2, 1.2);
      const h = p.between(1.1, 3) * (1 - 0.3 * Math.abs(x));
      const lean = x * 0.12 + p.between(-0.1, 0.1);
      if (i % 4 === 0) {
        p.ink(trace(x, 0.15).bend(x + lean * 0.4, -h * 0.6, x + lean * h, -h).p, 0.035, {
          from: 1,
          till: 0.6,
          tone: 0.2,
        });
        p.at(x + lean * h, -h + 0.1, lean * 1.4, () =>
          p.solid(ring(0, 0, 0.07, 0.27), {
            tone: 0.44,
            foot: 0.3,
            lit: 0.7,
            deep: 0.02,
            line: 0.02,
            wet: 0,
          }),
        );
      } else if (i % 9 === 5)
        p.ink(hook(x, 0.15, -PI / 2 + lean, h * 1.3, lean > 0 ? 1 : -1, { wind: 0.9 }), 0.05, {
          tone: 0.24,
          lit: 0.6,
        });
      else
        p.ink(
          trace(x, 0.15).bend(x + lean * h * 0.3, -h * 0.65, x + lean * h * 2.1, -h).p,
          p.between(0.05, 0.09),
          { from: 0.8, till: 0.02, tone: p.pick([0.1, 0.26, 0.42]), lit: 0.6 },
        );
    }
  },
});
export const floater = {
  box: [-0.75, -1.35, 0.75, 0.25],
  draw(p) {
    p.solid(
      trace(-0.6, -0.08).bend(0, -0.24, 0.6, -0.08).bend(0.4, 0.16, 0, 0.17).bend(-0.4, 0.16, -0.6, -0.08).p,
      { tone: 0.5, foot: 0.3, lit: 0.8, deep: 0.03 },
    );
    for (const k of [-1, 1])
      p.hook(k * 0.5, -0.06, k > 0 ? -0.6 : PI + 0.6, 0.36, k, { w: 0.05, tone: 0.5, line: 0.012 });
    p.solid(box(-0.2, -0.86, 0.4, 0.7), {
      tone: 1,
      foot: 0.86,
      glow: 1,
      shade: 0,
      rim: 0,
      line: 0.022,
      wet: 0,
    });
    for (const x of [-0.07, 0.07])
      p.ink(
        [
          [x, -0.85],
          [x, -0.17],
        ],
        0.014,
        { from: 1, till: 1 },
      );
    p.solid(trace(-0.3, -0.84).to(0, -1.14).to(0.3, -0.84).to(-0.3, -0.84).p, {
      tone: 0.44,
      lit: 0.8,
      deep: 0.03,
      line: 0.022,
    });
  },
};
// a round stone that looks out of the water
export const rockIn = (seed) => ({
  seed,
  box: [-1.5, -1, 1.5, 0.3],
  draw(p) {
    p.solid(
      trace(-1.3, 0.12)
        .curve(-1.2, -0.5, -0.5, -0.72, 0.1, -0.64)
        .curve(0.8, -0.56, 1.2, -0.3, 1.32, 0.12)
        .to(-1.3, 0.12).p,
      { tone: 0.46, foot: 0.26, lit: 0.7, deep: 0.12, ticks: 1.3, line: 0.036, shake: 0.03 },
    );
    p.ink(
      through([
        [-0.6, -0.5],
        [-0.2, -0.36],
        [0.1, -0.42],
      ]),
      0.02,
      { a: 0.7 },
    );
  },
});
