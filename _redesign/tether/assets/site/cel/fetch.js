/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch, drawn and painted: ivory and deep teal, one floppy ear, a tail of bent wire. He looks to the right; the picture is turned round for the left.
import { curve, oval, pillow, fill, line, paint, limb } from './ink.js';

const C = {
  coat: '#f1e8c8',
  coatShade: '#c4b991',
  coatLit: '#fffbe6',
  under: '#22616a',
  underShade: '#143f4b',
  ear: '#2c8288',
  earShade: '#1a5a66',
  screen: '#142029',
  eye: '#dff6d4',
  collar: '#ee7d2a',
  collarShade: '#b54a22',
  joint: '#7f8d84',
  tail: '#3d8f86',
  tip: '#c9f0cd',
  nose: '#2a2430',
};

/**
 * pose: { squash, stretch, pitch, bob, legs: [near front, near hind, far front, far hind] as [x, y], head: [dx, dy, turn], ear, tail: [dx, dy], eyes, jaw, seed }
 */
export const drawFetch = (g, p) => {
  const s = p.seed ?? 0;
  const w = 0.026;
  g.save();
  g.translate(0, 0.34 + p.bob);
  g.rotate(p.pitch);
  g.scale(p.stretch, p.squash);
  const back = (v) => {
    // a paw is given where it stands; bring it into the turned and squashed body
    const x = v[0];
    const y = v[1] - 0.34 - p.bob;
    const c = Math.cos(-p.pitch);
    const q = Math.sin(-p.pitch);
    return [(x * c - y * q) / p.stretch, (x * q + y * c) / p.squash];
  };
  const leg = (from, paw, far, hind) => {
    const to = back(paw);
    const l = limb(from, to, hind ? -0.2 : 0.12, hind ? 0.066 : 0.052, 0.034);
    paint(g, l, {
      base: far ? C.underShade : hind ? C.under : C.coat,
      shade: far ? null : [hind ? C.underShade : C.coatShade, 0.016, 0],
      w: w * 0.85,
      seed: s + 1,
    });
    const foot = curve([
      [to[0] - 0.055, to[1] - 0.035],
      [to[0] + 0.06, to[1] - 0.037],
      [to[0] + 0.085, to[1] - 0.005],
      [to[0] + 0.045, to[1] + 0.035],
      [to[0] - 0.045, to[1] + 0.03],
    ]);
    paint(g, foot, {
      base: far ? C.coatShade : C.coatLit,
      shade: far ? null : [C.coatShade, 0, 0.02],
      w: w * 0.85,
      seed: s + 2,
    });
  };

  // the tail, a wire with a bend in it
  const t = p.tail;
  const root = [-0.3, 0.06];
  const wire = curve(
    [
      root,
      [root[0] - 0.1 + t[0] * 0.25, root[1] + 0.05 + t[1] * 0.2],
      [root[0] - 0.09 + t[0] * 0.7, root[1] + 0.17 + t[1] * 0.7],
      [root[0] - 0.17 + t[0], root[1] + 0.3 + t[1]],
    ],
    false,
  );
  line(g, wire, 0.062, { taper: 0 });
  line(g, wire, 0.03, { taper: 0, colour: C.tail });
  paint(g, curve(oval(root[0] - 0.175 + t[0], root[1] + 0.325 + t[1], 0.04, 0.046)), {
    base: C.tip,
    w: w * 0.8,
    seed: s + 3,
  });

  leg([0.17, -0.02], p.legs[2], true, false);
  leg([-0.2, -0.01], p.legs[3], true, true);

  const trunk = curve([
    [-0.33, 0.0],
    [-0.25, -0.115],
    [-0.02, -0.1],
    [0.18, -0.12],
    [0.29, -0.02],
    [0.25, 0.115],
    [0.05, 0.12],
    [-0.2, 0.14],
  ]);
  paint(g, trunk, {
    base: C.under,
    shade: [C.underShade, 0.02, 0.05],
    w,
    seed: s + 4,
    more: () => {
      const saddle = curve([
        [-0.38, 0.03],
        [-0.22, 0.02],
        [-0.05, 0.045],
        [0.13, 0.0],
        [0.34, 0.03],
        [0.32, 0.22],
        [-0.36, 0.22],
      ]);
      paint(g, saddle, {
        base: C.coat,
        shade: [C.coatShade, 0.0, 0.032],
        lit: [C.coatLit, 0.0, -0.036],
        w: w * 0.6,
        seed: s + 5,
      });
    },
  });
  // the pad on his hip
  const hip = curve(oval(-0.205, -0.02, 0.1, 0.108));
  leg([-0.215, -0.03], p.legs[1], false, true);
  paint(g, hip, { base: C.under, shade: [C.underShade, 0.02, 0.03], w: w * 0.8, seed: s + 6 });
  for (const [a, b] of [
    [0.052, 0.018],
    [0.018, 0.052],
  ])
    fill(g, pillow(-0.205, -0.015, a * 2, b * 2, 6, 12), C.joint);
  leg([0.19, -0.03], p.legs[0], false, false);

  // neck, collar, head
  const h = [0.36 + p.head[0], 0.235 + p.head[1]];
  paint(g, limb([0.2, 0.05], [h[0] - 0.07, h[1] - 0.05], -0.12, 0.092, 0.08), {
    base: C.coat,
    shade: [C.coatShade, 0.03, 0.0],
    w: w * 0.9,
    seed: s + 7,
  });
  const k = [0.2 + (h[0] - 0.27) * 0.55, 0.05 + (h[1] - 0.1) * 0.5];
  const tilt = Math.atan2(h[1] - 0.05, h[0] - 0.2) + Math.PI / 2;
  paint(g, curve(oval(...k, 0.108, 0.034, tilt)), {
    base: C.collar,
    shade: [C.collarShade, 0.0, 0.02],
    w: w * 0.8,
    seed: s + 8,
  });
  g.save();
  g.translate(...h);
  g.rotate((p.head[2] ?? 0) - p.pitch * 0.7);
  const mast = curve(
    [
      [-0.02, 0.12],
      [-0.035, 0.17],
      [-0.01, 0.215],
    ],
    false,
  );
  line(g, mast, 0.042, { taper: 0 });
  line(g, mast, 0.018, { taper: 0, colour: C.joint });
  paint(g, pillow(-0.005, 0.235, 0.075, 0.07, 5, 16), {
    base: C.collar,
    lit: ['#ffc06a', 0.02, -0.02],
    w: w * 0.75,
    seed: s + 9,
  });
  const jaw = p.jaw ?? 0;
  if (jaw > 0.05)
    paint(
      g,
      curve([
        [0.02, -0.07],
        [0.2, -0.085 - jaw * 0.07],
        [0.225, -0.05 - jaw * 0.05],
        [0.05, -0.02],
      ]),
      { base: C.coatShade, w: w * 0.7, seed: s + 10 },
    );
  const skull = curve([
    [-0.17, 0.02],
    [-0.13, 0.12],
    [0.0, 0.15],
    [0.12, 0.115],
    [0.17, 0.035],
    [0.265, 0.005],
    [0.285, -0.045],
    [0.2, -0.082],
    [0.03, -0.1],
    [-0.12, -0.085],
  ]);
  paint(g, skull, {
    base: C.coat,
    shade: [C.coatShade, 0.0, 0.045],
    lit: [C.coatLit, 0.015, -0.032],
    w,
    seed: s + 11,
  });
  paint(g, curve(oval(0.272, 0.0, 0.03, 0.026)), { base: C.nose, w: 0 });
  const face = curve(pillow(0.04, 0.03, 0.2, 0.13, 3.6, 18), true, 4);
  paint(g, face, {
    base: C.screen,
    w: w * 0.75,
    seed: s + 12,
    more: () => {
      const e = p.eyes ?? {};
      for (const q of [-1, 1]) {
        const x = 0.05 + q * 0.042 + (e.x ?? 0) * 0.018;
        const y = 0.028 + (e.y ?? 0) * 0.016;
        if (e.mood === 'glad')
          line(
            g,
            curve(
              [
                [x - 0.024, y - 0.014],
                [x, y + 0.026],
                [x + 0.024, y - 0.014],
              ],
              false,
            ),
            0.02,
            { colour: C.eye, taper: 0.2 },
          );
        else if ((e.open ?? 1) < 0.25)
          line(
            g,
            [
              [x - 0.022, y],
              [x + 0.022, y],
            ],
            0.016,
            { colour: C.eye, taper: 0.2 },
          );
        else
          fill(g, pillow(x, y, 0.034 * (e.mood === 'wide' ? 1.25 : 1), 0.074 * (e.open ?? 1), 5, 14), C.eye);
      }
    },
  });
  // the ear: held at the top, and late for everything
  const e = p.ear ?? [0, 0];
  const lobe = curve([
    [-0.075, 0.125],
    [-0.145, 0.12],
    [-0.2 + e[0] * 0.45, 0.045 + e[1] * 0.4],
    [-0.215 + e[0], -0.085 + e[1]],
    [-0.15 + e[0], -0.13 + e[1]],
    [-0.095 + e[0] * 0.7, -0.045 + e[1] * 0.6],
    [-0.045, 0.06],
  ]);
  paint(g, lobe, { base: C.ear, shade: [C.earShade, 0.03, 0.02], w: w * 0.95, seed: s + 13 });
  g.restore();
  g.restore();
};
