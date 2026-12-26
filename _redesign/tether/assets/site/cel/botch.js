/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, drawn and painted: a small orange robot, all head and screen, with a roll of tape on his hip. He looks to the right; the picture is turned round for the left.
import { curve, oval, pillow, fill, line, paint, limb } from './ink.js';

const C = {
  shell: '#e8792c',
  shade: '#b54a26',
  lit: '#ffb25c',
  belly: '#f8d692',
  bellyShade: '#dfa35c',
  screen: '#152029',
  glass: '#25404a',
  eye: '#dff6d4',
  steel: '#8d9a93',
  steelShade: '#5f6f70',
  boot: '#5b3440',
  bootLit: '#84505a',
  tape: '#e9dfc4',
  tapeShade: '#b9a888',
};

/**
 * pose: { squash, lean, head, bob, feet: [[x, y, turn], [x, y, turn]], hands: [[x, y], [x, y]], eyes: { x, y, open, mood }, mast, tape, coil, seed, dark }
 * Feet and hands are where they are; everything between finds its own way.
 */
export const drawBotch = (g, p) => {
  const s = p.seed ?? 0;
  const w = 0.026;
  g.save();
  g.scale(1 / Math.sqrt(p.squash), p.squash);
  const hip = [0.0 + p.lean * 0.05, 0.24 + p.bob];
  const chest = [hip[0] + p.lean * 0.16, hip[1] + 0.2];
  const head = [chest[0] + 0.02 + p.lean * 0.1, chest[1] + 0.285 + p.head[1]];

  const foot = ([x, y, turn], far) => {
    const leg = limb(
      [hip[0] + (far ? 0.05 : -0.07), hip[1] - 0.02],
      [x - 0.02, y + 0.09],
      far ? 0.08 : 0.12,
      0.052,
      0.05,
    );
    paint(g, leg, {
      base: far ? C.steelShade : C.steel,
      shade: [C.steelShade, 0.016, 0.0],
      w: w * 0.8,
      seed: s + 1,
    });
    const c = Math.cos(turn);
    const q = Math.sin(turn);
    const boot = curve(
      [
        [-0.1, 0.0],
        [0.07, -0.005],
        [0.15, 0.025],
        [0.13, 0.085],
        [0.04, 0.13],
        [-0.06, 0.135],
        [-0.115, 0.07],
      ].map(([u, v]) => [x + u * c - v * q, y + u * q + v * c]),
    );
    paint(g, boot, {
      base: far ? '#48293a' : C.boot,
      lit: far ? null : [C.bootLit, 0.012, -0.03],
      w,
      seed: s + 2,
    });
  };
  const arm = (hand, far) => {
    const from = [chest[0] + (far ? 0.13 : -0.115), chest[1] + 0.045];
    const a = limb(from, hand, hand[1] > from[1] ? -0.16 : 0.2, 0.05, 0.042);
    paint(g, a, {
      base: far ? C.shade : C.shell,
      shade: far ? null : [C.shade, 0.0, 0.026],
      w: w * 0.85,
      seed: s + 3,
    });
    const d = Math.atan2(hand[1] - from[1], hand[0] - from[0]);
    const mitt = curve(
      [
        [-0.05, -0.05],
        [0.035, -0.062],
        [0.085, -0.02],
        [0.075, 0.035],
        [0.02, 0.06],
        [-0.045, 0.045],
      ].map(([u, v]) => [
        hand[0] + u * Math.cos(d) - v * Math.sin(d),
        hand[1] + u * Math.sin(d) + v * Math.cos(d),
      ]),
    );
    paint(g, mitt, {
      base: far ? C.shell : C.lit,
      shade: [far ? C.shade : C.shell, 0.0, 0.026],
      w: w * 0.9,
      seed: s + 4,
    });
  };

  foot(p.feet[1], true);
  arm(p.hands[1], true);
  foot(p.feet[0], false);

  // a body like a pear
  const body = curve([
    [hip[0] - 0.17, hip[1] - 0.03],
    [hip[0] - 0.05, hip[1] - 0.11],
    [hip[0] + 0.12, hip[1] - 0.09],
    [hip[0] + 0.185, hip[1] + 0.03],
    [chest[0] + 0.14, chest[1] + 0.05],
    [chest[0] + 0.02, chest[1] + 0.11],
    [chest[0] - 0.12, chest[1] + 0.06],
  ]);
  paint(g, body, {
    base: C.shell,
    shade: [C.shade, 0.05, 0.035],
    w,
    seed: s + 5,
    more: () => {
      const tummy = oval(hip[0] + 0.06, hip[1] + 0.055, 0.105, 0.125, -0.1);
      fill(g, tummy, C.bellyShade);
      fill(g, oval(hip[0] + 0.072, hip[1] + 0.066, 0.092, 0.11, -0.1), C.belly);
      line(g, [...tummy, tummy[0]], w * 0.45, { seed: s + 6, taper: 0, colour: '#8a3d26' });
    },
  });
  if (p.tape !== false) {
    const t = [hip[0] - 0.13, hip[1] - 0.015];
    paint(g, curve(oval(...t, 0.072, 0.078)), {
      base: C.tape,
      shade: [C.tapeShade, 0.02, 0.02],
      w: w * 0.75,
      seed: s + 7,
    });
    paint(g, curve(oval(...t, 0.03, 0.034)), { base: C.shade, w: w * 0.55, seed: s + 8 });
  }
  if (p.coil > 0.02) {
    const c = [chest[0] - 0.05, chest[1] - 0.03];
    for (let i = 0; i < Math.min(4, Math.ceil(p.coil * 1.1)); i++)
      line(
        g,
        curve(oval(c[0] + i * 0.012, c[1] - i * 0.012, 0.125 + i * 0.01, 0.17 + i * 0.012, 0.5)),
        0.03,
        { closed: true, seed: s + i, colour: i % 2 ? '#c9ab72' : '#a98652' },
      );
  }

  // the neck, and a head that is mostly screen
  paint(g, limb([chest[0] + 0.01, chest[1] + 0.07], [head[0], head[1] - 0.2], 0, 0.055, 0.06), {
    base: C.steelShade,
    w: w * 0.8,
    seed: s + 9,
  });
  g.save();
  g.translate(...head);
  g.rotate(p.head[2] ?? 0);
  const m = p.mast ?? [0, 0];
  const mast = curve(
    [
      [-0.1, 0.2],
      [-0.125 + m[0] * 0.3, 0.29],
      [-0.08 + m[0] * 0.7, 0.35 + m[1] * 0.5],
      [-0.11 + m[0], 0.44 + m[1]],
    ],
    false,
  );
  line(g, mast, 0.05, { taper: 0 });
  line(g, mast, 0.022, { taper: 0, colour: C.steel });
  const tip = pillow(-0.11 + m[0], 0.46 + m[1], 0.115, 0.105, 5, 18);
  paint(g, tip, {
    base: C.shell,
    shade: [C.shade, 0.0, 0.028],
    lit: ['#ffd68a', 0.03, -0.03],
    w: w * 0.85,
    seed: s + 10,
  });
  paint(g, curve(oval(0.315, -0.0, 0.045, 0.075)), { base: C.shade, w: w * 0.8, seed: s + 11 });
  const skull = curve(pillow(0, 0, 0.68, 0.47, 3.1, 20), true, 4);
  paint(g, skull, {
    base: C.shell,
    shade: [C.shade, 0.055, 0.06],
    lit: [C.lit, 0.03, -0.035],
    w: w * 1.1,
    seed: s + 12,
  });
  const face = curve(pillow(0.065, -0.005, 0.49, 0.315, 3.4, 20), true, 4);
  paint(g, face, {
    base: p.dark ? '#1a1f26' : C.screen,
    w: w * 0.9,
    seed: s + 13,
    more: () => {
      fill(
        g,
        [
          [-0.2, 0.16],
          [0.02, 0.16],
          [-0.1, -0.17],
          [-0.24, -0.17],
        ],
        C.glass,
      );
      if (p.dark) return;
      const e = p.eyes ?? {};
      for (const k of [-1, 1]) {
        const x = 0.075 + k * 0.092 + (e.x ?? 0) * 0.05;
        const y = 0.0 + (e.y ?? 0) * 0.04;
        if (e.mood === 'glad')
          line(
            g,
            curve(
              [
                [x - 0.045, y - 0.025],
                [x, y + 0.045],
                [x + 0.045, y - 0.025],
              ],
              false,
            ),
            0.034,
            { colour: C.eye, taper: 0.2 },
          );
        else if ((e.open ?? 1) < 0.25)
          line(
            g,
            [
              [x - 0.042, y],
              [x + 0.042, y],
            ],
            0.026,
            { colour: C.eye, taper: 0.2 },
          );
        else
          fill(g, pillow(x, y, 0.062 * (e.mood === 'wide' ? 1.2 : 1), 0.155 * (e.open ?? 1), 5, 16), C.eye);
      }
    },
  });
  const ear = curve(oval(-0.315, -0.005, 0.082, 0.098));
  paint(g, ear, { base: C.lit, shade: [C.shell, 0.02, 0.022], w: w * 0.95, seed: s + 14 });
  paint(g, curve(oval(-0.318, -0.005, 0.03, 0.036)), { base: C.steelShade, w: w * 0.5, seed: s + 15 });
  g.restore();
  if (p.mug) mug(g, p.mug, s);
  arm(p.hands[0], false);
  g.restore();
};

const mug = (g, [x, y], s) => {
  line(g, curve(oval(x + 0.085, y + 0.01, 0.035, 0.045)), 0.026, { closed: true, seed: s });
  paint(
    g,
    [
      [x - 0.065, y + 0.075],
      [x + 0.075, y + 0.075],
      [x + 0.068, y - 0.075],
      [x - 0.058, y - 0.075],
    ],
    { base: '#f4e6c6', shade: ['#c9b48e', -0.03, 0], w: 0.022, seed: s },
  );
  const steam = [0, 1, 2, 3].map((i) => [x + 0.03 * Math.sin(i * 1.8 + s * 2), y + 0.12 + i * 0.065]);
  line(g, curve(steam, false), 0.018, { colour: '#fff6e0b0', seed: s });
};
