/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Loden, Moss, Vane and Sexton.
import { Body, clamp, smooth, noise, fbm, TAU } from './clay.js';
import {
  HIPS,
  CHEST,
  NECK,
  HEAD,
  NOSE,
  EAR,
  EAR2,
  HAT,
  CLOTH,
  ink,
  dye,
  shadeOf,
  X2,
  coat,
  flap,
  dyeCoat,
  eye,
  socket,
  wash,
  line,
  joints,
} from './sewing.js';

export const FIRST = {
  // very tall, a long gourd of a face, bottle-green overcoat, mustard scarf
  loden() {
    const tone = ink('#8f9c93'),
      dark = ink('#4d5a57'),
      blush = ink('#b07f70'),
      pale = ink('#b9bfae'),
      green = ink('#33594a'),
      nap = ink('#1f3a33');
    const arm = [
        [0.3, 1.8, -0.01],
        [0.415, 1.38, 0.02],
        [0.4, 0.99, 0.17],
      ],
      body = coat({
        seed: 3,
        waist: 1.12,
        folds: 0.028,
        pleats: 12,
        arm,
        rows: [
          [0.1, 0.47, 0.4, 0],
          [0.6, 0.425, 0.36, 0.01],
          [1.05, 0.365, 0.31, 0.015],
          [1.45, 0.335, 0.275, 0.01],
          [1.7, 0.315, 0.24, 0],
          [1.87, 0.24, 0.2, 0.01],
          [1.98, 0.155, 0.15, 0.03],
        ],
        flaps: [
          flap(
            [
              [-0.03, 0.1],
              [0.6, 0.1],
              [0.6, 1.36],
              [0.028, 1.36],
              [-0.045, 1.1],
            ],
            0.013,
          ),
          flap(
            [
              [0.05, 1.99],
              [0.17, 1.92],
              [0.245, 1.7],
              [0.165, 1.63],
              [0.185, 1.58],
              [0.03, 1.3],
              [0.005, 1.36],
            ],
            0.022,
            { both: true, roll: 0.5, trim: { c: nap, cloth: CLOTH.nap } },
          ),
          flap(
            [
              [0.13, 1.0],
              [0.3, 1.02],
              [0.3, 0.93],
              [0.13, 0.91],
            ],
            0.016,
            { both: true },
          ),
          flap(
            [
              [0.1, 1.6],
              [0.2, 1.62],
              [0.2, 1.585],
              [0.1, 1.565],
            ],
            0.012,
          ),
        ],
      });
    const head = new Body(0.05);
    head.limb(
      [
        [0, 1.84, 0, 0.1],
        [0, 2.02, 0.02, 0.095],
        [0, 2.18, 0.03, 0.1],
      ],
      { bone: NECK, k: 0.06 },
    );
    head.limb(
      [
        [0, 2.6, -0.02, 0.1],
        [0, 2.5, 0.03, 0.15],
        [0, 2.37, 0.085, 0.17],
        [0, 2.2, 0.165, 0.14],
        [0, 2.05, 0.225, 0.108],
        [0, 1.945, 0.262, 0.09],
      ],
      { fine: 3, bones: [HEAD, HEAD, HEAD, HEAD, NOSE], k: 0.06, tag: 1 },
    );
    head.egg([0, 1.925, 0.272], [0.132, 0.066, 0.088], { bone: NOSE, k: 0.05, tag: 2 });
    const E = [1, -1].map((s) =>
      eye([0.09 * s, 2.405, 0.222], 0.047, {
        iris: '#9a6a2c',
        lid: '#77847c',
        open: 0.6,
        low: 0.42,
        out: 0.3 * s,
        tilt: -0.16 * s,
        pupil: 0.46,
      }),
    );
    for (const e of E) {
      socket(head, e, { side: 0.5 });
      head.limb(
        [
          [e.at[0] * 0.42, 2.482, 0.235, 0.016],
          [e.at[0] * 1.0, 2.475, 0.222, 0.025],
          [e.at[0] * 1.62, 2.425, 0.155, 0.016],
        ],
        { bone: HEAD, k: 0.035 },
      );
    }
    X2((s) => {
      head.egg([0.03 * s, 1.968, 0.35], [0.01, 0.015, 0.022], {
        cut: true,
        k: 0.012,
        bone: NOSE,
        turn: [0, 0.3 * s, 0.5 * s],
      });
      for (const [y, a, l] of [
        [2.53, 0.85, 0.2],
        [2.43, 0.12, 0.235],
        [2.33, -0.62, 0.205],
      ]) {
        const c = Math.cos(a),
          e = Math.sin(a),
          x = 0.125;
        head.limb(
          [
            [x * s, y, -0.02, 0.02],
            [(x + c * l * 0.35) * s, y + e * l * 0.35 + 0.012, -0.035, 0.04],
            [(x + c * l * 0.72) * s, y + e * l * 0.72 + 0.006, -0.03, 0.036],
            [(x + c * l) * s, y + e * l - 0.022, -0.005, 0.011],
          ],
          { fine: 3, flat: 0.34, across: [0, 0.15, 1], bone: s > 0 ? EAR : EAR2, k: 0.02, tag: 3 },
        );
      }
    });
    line(
      head,
      [
        [0.122, 1.925, 0.29],
        [0.085, 1.892, 0.335],
        [0, 1.878, 0.362],
        [-0.085, 1.892, 0.335],
        [-0.122, 1.925, 0.29],
      ],
      0.008,
      { bone: NOSE },
    );
    head.egg([0, 1.848, 0.27], [0.094, 0.04, 0.074], { bone: NOSE, k: 0.025, tag: 4 });
    const paint = wash(tone, dark, blush, {
      on: head,
      fuzz: 0.5,
      thin: (x) => smooth(0.17, 0.22, Math.abs(x)),
      more(c, x, y, z, n, g) {
        const dap = smooth(0.58, 0.64, noise(x * 19 + 3, y * 16, z * 19)) * smooth(2.15, 2.45, y),
          muz = smooth(2.06, 1.9, y);
        c = dye(c, dark, 0.55 * dap);
        c = dye(c, blush, 0.7 * muz * smooth(0.25, 0.6, g + 0.15));
        c = dye(c, pale, 0.55 * smooth(0.06, 0, Math.abs(x)) * smooth(2.56, 2.3, y) * (1 - muz));
        if (y > 2.2 && n[2] > -0.2) c = dye(c, blush, 0.75 * smooth(0.175, 0.22, Math.abs(x)));
        return c;
      },
    });
    const scarf = new Body(0.02),
      wrap = [];
    for (let i = 0; i <= 26; i++) {
      const a = (i / 26) * TAU + 0.4;
      wrap.push([
        Math.sin(a) * 0.155,
        1.945 + 0.022 * Math.cos(a + 0.6) + 0.008 * Math.sin(a * 5),
        0.035 + Math.cos(a) * 0.15,
        0.058 + 0.008 * Math.sin(a * 3),
      ]);
    }
    scarf.limb(wrap, { bone: CHEST, flat: 1.25, across: [0, 1, 0], k: 0.02 });
    scarf.limb(
      [
        [-0.03, 1.95, 0.2, 0.05],
        [-0.055, 1.8, 0.275, 0.066],
        [-0.08, 1.6, 0.315, 0.072],
        [-0.09, 1.4, 0.325, 0.074],
        [-0.095, 1.24, 0.33, 0.076],
      ],
      { fine: 3, flat: 0.3, across: [0, 0, 1], bone: CHEST, k: 0.02 },
    );
    scarf.limb(
      [
        [0.03, 1.945, 0.2, 0.048],
        [0.06, 1.84, 0.27, 0.06],
        [0.08, 1.68, 0.295, 0.066],
        [0.09, 1.54, 0.3, 0.066],
      ],
      { fine: 3, flat: 0.3, across: [0, 0, 1], bone: CHEST, k: 0.02 },
    );
    scarf.after = (x, y, z, d) =>
      d -
      0.01 * (fbm(x * 14, y * 14, z * 14) - 0.5) -
      0.007 * Math.sin(x * 70 + noise(x * 9, y * 5, z * 9) * 6) * smooth(1.93, 1.8, y);
    const mus = ink('#b47c22');
    return {
      tone,
      joints: joints(arm, {
        [NECK]: [0, 1.9, 0],
        [HEAD]: [0, 2.24, 0.04],
        [NOSE]: [0, 2.05, 0.2],
        [EAR]: [0.12, 2.43, -0.02],
        [EAR2]: [-0.12, 2.43, -0.02],
      }),
      eyes: E,
      hands: { size: 1.18, long: 1.22, fat: 0.92, tone, pad: blush, tip: dark },
      parts: [
        {
          body,
          box: [-0.62, -0.03, -0.46, 0.62, 2.05, 0.48],
          cell: 0.0135,
          soft: 0.035,
          paint: dyeCoat(body, green, { warm: ink('#5b6f3c') }),
        },
        {
          body: head,
          box: [-0.4, 1.77, -0.2, 0.4, 2.86, 0.42],
          cell: 0.0078,
          soft: 0.02,
          paint,
          reach: [
            [0.012, 0.8],
            [0.04, 0.9],
            [0.12, 0.7],
          ],
        },
        {
          body: scarf,
          box: [-0.26, 1.14, -0.2, 0.26, 2.05, 0.43],
          cell: 0.0085,
          soft: 0.03,
          paint: (x, y, z, n, ao) => {
            const st = y < 1.42 ? smooth(0.3, 0.5, Math.abs(((y * 14) % 1) - 0.5)) : 0;
            return [
              ...shadeOf(
                dye(mus, ink('#5d3a22'), st * 0.8),
                (0.75 + 0.4 * fbm(x * 20, y * 20, z * 20)) * (0.45 + 0.55 * ao),
              ),
              0.12,
              0,
              0.9,
              CLOTH.knit,
              0,
            ];
          },
        },
      ],
      fur: [
        {
          on: 1,
          count: 15000,
          grow: (x, y, z, n, r) => {
            const ear = Math.abs(x) > 0.18 && y > 2.2,
              g = noise(x * 17 + 3, y * 15, z * 17),
              top = smooth(2.5, 2.6, y);
            return {
              len: (ear ? 0.013 : 0.01 + 0.05 * top * smooth(0.11, 0.03, Math.abs(x))) * (0.6 + 0.8 * r()),
              dir: [n[0] * 0.5 + x * (1 + 3 * top), -1 + 1.3 * top, 0.15 + 0.8 * top],
              c: dye(dye(tone, dark, smooth(0.45, 0.7, g) + top * 0.4), pale, r() * 0.22),
              wide: 0.0017,
              sag: 0.15,
            };
          },
        },
      ],
      buttons: {
        at: [
          [-0.012, 1.2],
          [-0.012, 1.0],
          [-0.012, 0.8],
        ],
        size: 0.024,
        ink: ink('#4a3524'),
      },
    };
  },
  // a great heap of hair in a plum coat. Somewhere in there, two small eyes
  moss() {
    const tone = ink('#86703f'),
      dark = ink('#43341d'),
      light = ink('#b79e63'),
      nose = ink('#a2604e'),
      plum = ink('#5a2f45'),
      nap = ink('#33192b');
    const arm = [
        [0.455, 1.62, -0.01],
        [0.6, 1.18, 0.05],
        [0.55, 0.8, 0.24],
      ],
      body = coat({
        seed: 8,
        waist: 1.0,
        folds: 0.034,
        pleats: 13,
        lumps: 0.026,
        pow: 2.2,
        thick: [0.165, 0.145, 0.125, 0.135],
        arm,
        rows: [
          [0.09, 0.66, 0.54, 0],
          [0.55, 0.67, 0.55, 0.02],
          [1.0, 0.62, 0.52, 0.04],
          [1.4, 0.535, 0.44, 0.02],
          [1.65, 0.43, 0.34, 0],
          [1.82, 0.3, 0.26, 0.01],
          [1.92, 0.2, 0.2, 0.02],
        ],
        flaps: [
          flap(
            [
              [-0.06, 0.08],
              [0.9, 0.08],
              [0.9, 1.22],
              [0.03, 1.22],
              [-0.06, 0.95],
            ],
            0.018,
          ),
          flap(
            [
              [0.03, 1.95],
              [0.27, 1.9],
              [0.385, 1.62],
              [0.34, 1.42],
              [0.19, 1.18],
              [0.045, 1.05],
              [-0.01, 1.1],
            ],
            0.034,
            { both: true, roll: 0.4, trim: { c: nap, cloth: CLOTH.nap } },
          ),
          flap(
            [
              [0.24, 0.86],
              [0.47, 0.9],
              [0.47, 0.74],
              [0.24, 0.7],
            ],
            0.022,
            { both: true },
          ),
        ],
      });
    const head = new Body(0.06);
    head.egg([0, 1.98, 0.02], [0.335, 0.3, 0.285], { bone: HEAD });
    head.egg([0, 2.2, -0.01], [0.235, 0.215, 0.215], { bone: HEAD, k: 0.12 });
    head.egg([0, 1.8, 0.1], [0.31, 0.2, 0.25], { bone: HEAD, k: 0.1 });
    head.egg([0, 1.955, 0.335], [0.088, 0.072, 0.08], { bone: NOSE, k: 0.03, tag: 2 });
    head.egg([0.03, 1.925, 0.395], [0.014, 0.01, 0.016], { cut: true, k: 0.012, bone: NOSE });
    head.egg([-0.03, 1.925, 0.395], [0.014, 0.01, 0.016], { cut: true, k: 0.012, bone: NOSE });
    const E = [1, -1].map((s) =>
      eye([0.1 * s, 2.058, 0.268], 0.05, {
        iris: '#4a6b52',
        lid: '#8a6f45',
        open: 0.72,
        low: 0.5,
        out: 0.22 * s,
        tilt: 0.06 * s,
        pupil: 0.5,
      }),
    );
    for (const e of E) socket(head, e, { side: 0.4 });
    X2((s) =>
      head.limb(
        [
          [0.11 * s, 2.33, -0.02, 0.04],
          [0.165 * s, 2.45, -0.03, 0.034],
          [0.235 * s, 2.5, -0.02, 0.03],
        ],
        { fine: 3, bone: HEAD, k: 0.04, tag: 6 },
      ),
    );
    X2((s) =>
      head.limb(
        [
          [0.165 * s, 2.44, -0.03, 0.028],
          [0.15 * s, 2.52, -0.01, 0.027],
        ],
        { bone: HEAD, k: 0.02, tag: 6 },
      ),
    );
    const isNose = (x, y, z) => Math.hypot(x / 0.095, (y - 1.955) / 0.08, (z - 0.345) / 0.085) < 1.12,
      isKnob = (x, y) => y > 2.4 && Math.abs(x) > 0.09;
    const paint = wash(tone, dark, light, {
      fuzz: 0.7,
      more: (c, x, y, z) =>
        isNose(x, y, z)
          ? dye(nose, ink('#6b3a33'), 0.5 * noise(x * 60, y * 60, z * 60))
          : isKnob(x, y)
            ? dye(ink('#8a6a48'), ink('#c4a67c'), smooth(2.44, 2.53, y))
            : c,
    });
    const eyesAt = E.map((e) => e.at),
      grow = (x, y, z, n, r) => {
        if (isNose(x, y, z)) return null;
        if (isKnob(x, y)) return { len: 0.012, dir: [x, 0.6, 0], c: ink('#bfa37a'), wide: 0.0016 };
        const lock = noise(x * 13, y * 6, z * 13),
          near = Math.min(...eyesAt.map((e) => Math.hypot(x - e[0], (y - e[1]) * 1.05, z - e[2]))),
          brow = smooth(0.055, 0.11, near),
          up = smooth(2.12, 2.34, y);
        const part = Math.sign(x + 0.012 * Math.sin(y * 30));
        if (near < 0.07) return null;
        const fringe = y > 2.05 && z > 0.05 && Math.abs(x) < 0.24 ? Math.max(0.022, near - 0.045) : 1;
        return {
          len:
            Math.min(fringe, 0.03 + 0.17 * brow * (0.5 + 0.9 * lock)) *
            (0.7 + 0.5 * r()) *
            (1 - 0.45 * smooth(0.16, 0.05, Math.abs(x)) * smooth(2.0, 2.08, y)),
          dir: [
            part * (0.25 + 0.7 * up) + n[0] * 0.5 + (lock - 0.5) * 1.2,
            -0.95 + 0.35 * up,
            n[2] * 0.3 + 0.1,
          ],
          c: dye(
            dye(dark, tone, 0.25 + lock * 1.1),
            light,
            clamp(up * 0.3 + r() * 0.55 + (lock - 0.5) * 0.7),
          ),
          wide: 0.0046,
          sag: 0.75,
        };
      };
    return {
      tone,
      joints: joints(arm, {
        [HIPS]: [0, 0.8, 0],
        [CHEST]: [0, 1.1, 0],
        [NECK]: [0, 1.72, 0],
        [HEAD]: [0, 1.8, 0.02],
        [NOSE]: [0, 1.955, 0.28],
        [EAR]: [0, 2, 0],
        [EAR2]: [0, 2, 0],
      }),
      eyes: E,
      hands: {
        size: 1.5,
        long: 0.86,
        fat: 1.25,
        tone: ink('#a08552'),
        pad: ink('#cf9379'),
        tip: ink('#a8705a'),
      },
      parts: [
        {
          body,
          box: [-0.86, -0.03, -0.62, 0.86, 2.0, 0.68],
          cell: 0.0165,
          soft: 0.045,
          paint: dyeCoat(body, plum, { warm: ink('#7a4038'), fuzz: 0.8 }),
        },
        { body: head, box: [-0.4, 1.56, -0.32, 0.4, 2.6, 0.46], cell: 0.0092, soft: 0.02, paint },
      ],
      fur: [
        { on: 1, count: 17000, grow },
        {
          on: 'hand',
          count: 2600,
          grow: (x, y, z, n, r) =>
            n[2] > 0.1 || y > 0.22
              ? null
              : {
                  len: 0.035 * (0.5 + r()),
                  dir: [n[0] * 0.4, 1, n[2] * 0.5],
                  c: dye(tone, light, r()),
                  wide: 0.0024,
                  sag: 0.1,
                },
        },
      ],
      buttons: {
        at: [
          [-0.02, 1.02],
          [-0.02, 0.78],
          [-0.02, 0.54],
        ],
        size: 0.04,
        ink: ink('#8a6a42'),
      },
    };
  },
  // a long neck, a soft wide bill, camel herringbone, heavy lids
  vane() {
    const tone = ink('#b57c74'),
      dark = ink('#7a4a50'),
      pale = ink('#dcb29a'),
      bill = ink('#d8a05e'),
      camel = ink('#a57a48'),
      fox = ink('#3b2a26');
    const arm = [
        [0.245, 1.62, -0.01],
        [0.35, 1.22, 0.03],
        [0.34, 0.86, 0.18],
      ],
      body = coat({
        seed: 5,
        waist: 1.05,
        folds: 0.024,
        pleats: 11,
        thick: [0.108, 0.092, 0.08, 0.092],
        arm,
        rows: [
          [0.09, 0.43, 0.38, 0],
          [0.55, 0.385, 0.33, 0.01],
          [1.0, 0.3, 0.255, 0.01],
          [1.35, 0.275, 0.225, 0.01],
          [1.56, 0.245, 0.19, 0],
          [1.66, 0.15, 0.13, 0.0],
          [1.7, 0.09, 0.09, 0.01],
        ],
        flaps: [
          flap(
            [
              [-0.03, 0.1],
              [0.55, 0.1],
              [0.55, 1.36],
              [0.03, 1.36],
              [-0.05, 1.15],
            ],
            0.012,
          ),
          flap(
            [
              [0.02, 1.62],
              [0.16, 1.58],
              [0.205, 1.38],
              [0.02, 1.14],
              [-0.01, 1.18],
            ],
            0.02,
            { both: true, roll: 0.4 },
          ),
        ],
      });
    const head = new Body(0.04),
      up = 2.6;
    head.limb(
      [
        [0, 1.66, -0.01, 0.078],
        [0, 1.9, -0.035, 0.06],
        [0, 2.15, -0.03, 0.054],
        [0, 2.4, -0.005, 0.056],
        [0, up - 0.06, 0.03, 0.075],
      ],
      { fine: 3, bones: [NECK, NECK, NECK, HAT, HEAD], k: 0.05 },
    );
    head.egg([0, up, 0.045], [0.128, 0.112, 0.13], { bone: HEAD, k: 0.06 });
    head.limb(
      [
        [0, up - 0.055, 0.11, 0.08],
        [0, up - 0.085, 0.185, 0.08],
        [0, up - 0.09, 0.255, 0.092],
        [0, up - 0.078, 0.3, 0.074],
      ],
      { fine: 3, flat: 0.36, across: [0, 1, 0], bone: HEAD, k: 0.045, tag: 2 },
    );
    head.limb(
      [
        [0, up - 0.105, 0.12, 0.066],
        [0, up - 0.13, 0.195, 0.066],
        [0, up - 0.13, 0.258, 0.064],
      ],
      { fine: 3, flat: 0.3, across: [0, 1, 0], bone: NOSE, k: 0.02, tag: 4 },
    );
    const E = [1, -1].map((s) =>
      eye([0.084 * s, up + 0.08, 0.08], 0.068, {
        iris: '#3f7a74',
        lid: '#9c5f66',
        open: 0.52,
        low: 0.34,
        out: 0.34 * s,
        tilt: -0.1 * s,
        pupil: 0.4,
        big: 0.66,
      }),
    );
    for (const e of E) socket(head, e, { side: 0.6, tall: 1.2 });
    line(
      head,
      [
        [0.118, up - 0.066, 0.19],
        [0.106, up - 0.104, 0.255],
        [0.06, up - 0.11, 0.325],
        [0, up - 0.114, 0.345],
        [-0.06, up - 0.11, 0.325],
        [-0.106, up - 0.104, 0.255],
        [-0.118, up - 0.066, 0.19],
      ],
      0.007,
    );
    X2((s) => {
      head.egg([0.022 * s, up - 0.058, 0.3], [0.007, 0.008, 0.014], { cut: true, k: 0.008, bone: HEAD });
      head.limb(
        [
          [0.075 * s, up + 0.1, -0.02, 0.022],
          [0.17 * s, up + 0.16, -0.06, 0.026],
          [0.255 * s, up + 0.06, -0.07, 0.034],
          [0.275 * s, up - 0.12, -0.05, 0.042],
          [0.255 * s, up - 0.3, -0.03, 0.034],
          [0.235 * s, up - 0.4, -0.02, 0.012],
        ],
        { fine: 4, flat: 0.5, across: [0, 0, 1], bone: s > 0 ? EAR : EAR2, k: 0.02, tag: 3 },
      );
    });
    const isBill = (x, y, z) => smooth(0.135, 0.175, z) * smooth(up + 0.01, up - 0.02, y);
    const paint = wash(tone, dark, pale, {
      on: head,
      gloss: 0.36,
      fuzz: 0.3,
      thin: (x, y) => smooth(0.12, 0.2, Math.abs(x)),
      more(c, x, y, z, n, g) {
        const sp = smooth(0.62, 0.7, noise(x * 34, y * 26, z * 34));
        c = dye(c, dark, 0.75 * sp * (1 - isBill(x, y, z)));
        c = dye(c, dye(bill, ink('#7d4a33'), smooth(0.3, 0.39, z) * 0.7), isBill(x, y, z));
        c = dye(c, pale, 0.6 * smooth(0.02, 0.08, z) * smooth(2.5, 2.2, y) * smooth(1.8, 2.0, y));
        return c;
      },
    });
    const ruff = new Body(0.03),
      ring = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * TAU;
      ring.push([
        Math.sin(a) * (0.15 + 0.012 * Math.sin(a * 4)),
        1.72 - 0.06 * Math.cos(a),
        0.005 + Math.cos(a) * 0.135,
        0.072 + 0.01 * Math.sin(a * 5 + 1),
      ]);
    }
    ruff.limb(ring, { bone: CHEST, k: 0.03 });
    ruff.limb(
      [
        [0.07, 1.67, 0.13, 0.07],
        [0.1, 1.52, 0.2, 0.066],
        [0.085, 1.36, 0.235, 0.05],
      ],
      { fine: 3, bone: CHEST, k: 0.04 },
    );
    ruff.limb(
      [
        [-0.07, 1.67, 0.13, 0.07],
        [-0.1, 1.52, 0.2, 0.066],
        [-0.085, 1.36, 0.235, 0.05],
      ],
      { fine: 3, bone: CHEST, k: 0.04 },
    );
    return {
      tone,
      joints: joints(arm, {
        [CHEST]: [0, 1.2, 0],
        [NECK]: [0, 1.74, -0.01],
        [HAT]: [0, 2.15, -0.03],
        [HEAD]: [0, 2.5, 0.01],
        [NOSE]: [0, up - 0.07, 0.12],
        [EAR]: [0.08, up + 0.1, -0.02],
        [EAR2]: [-0.08, up + 0.1, -0.02],
      }),
      eyes: E,
      hands: { size: 1.05, long: 1.35, fat: 0.78, tone, pad: pale, tip: ink('#96626a') },
      parts: [
        {
          body,
          box: [-0.54, -0.03, -0.44, 0.54, 1.86, 0.46],
          cell: 0.0125,
          soft: 0.03,
          paint: dyeCoat(body, camel, { warm: ink('#8a4f35'), cloth: CLOTH.bone, fuzz: 0.7 }),
        },
        {
          body: head,
          box: [-0.35, 1.6, -0.16, 0.35, 2.82, 0.42],
          cell: 0.0072,
          soft: 0.016,
          paint,
          reach: [
            [0.01, 0.8],
            [0.035, 0.9],
            [0.1, 0.7],
          ],
        },
        {
          body: ruff,
          box: [-0.27, 1.28, -0.24, 0.27, 1.88, 0.32],
          cell: 0.011,
          soft: 0.03,
          paint: (x, y, z, n, ao) => [...shadeOf(fox, 0.6 + 0.6 * ao), 0.1, 0, 0.9, CLOTH.nap, 0],
        },
      ],
      fur: [
        {
          on: 2,
          count: 9000,
          grow: (x, y, z, n, r) => {
            const l = noise(x * 20, y * 20, z * 20);
            return {
              len: 0.055 * (0.6 + 0.7 * r()),
              dir: [n[0] * 0.7 + (l - 0.5), -0.7 + n[1] * 0.3, n[2] * 0.7],
              c: dye(dye(fox, ink('#6d4a38'), l), ink('#a88a72'), r() * r() * 0.9),
              wide: 0.0026,
              sag: 0.25,
            };
          },
        },
        {
          on: 1,
          count: 6000,
          grow: (x, y, z, n, r) =>
            isBill(x, y, z) > 0.3
              ? null
              : {
                  len: 0.008 * (0.5 + r()),
                  dir: [n[0] * 0.3, -1, 0.1],
                  c: dye(tone, pale, r() * 0.7),
                  wide: 0.0013,
                  sag: 0,
                },
        },
      ],
      buttons: {
        at: [
          [-0.015, 1.1],
          [-0.015, 0.92],
          [-0.015, 0.74],
        ],
        size: 0.021,
        ink: ink('#2c1d18'),
      },
    };
  },
  // wide as a loaf, eyes at the corners, a moustache, and a museum's navy with brass
  sexton() {
    const tone = ink('#6f8292'),
      dark = ink('#3f4c5b'),
      warm = ink('#a07d78'),
      hair = ink('#d8cdb4'),
      navy = ink('#27324f'),
      gold = ink('#b8862f');
    const arm = [
        [0.335, 1.66, -0.01],
        [0.445, 1.25, 0.03],
        [0.43, 0.87, 0.18],
      ],
      body = coat({
        seed: 12,
        waist: 1.05,
        folds: 0.02,
        pleats: 10,
        thick: [0.125, 0.108, 0.095, 0.108],
        arm,
        rows: [
          [0.12, 0.43, 0.37, 0],
          [0.6, 0.4, 0.345, 0.02],
          [1.05, 0.385, 0.34, 0.04],
          [1.4, 0.365, 0.29, 0.03],
          [1.62, 0.335, 0.235, 0.01],
          [1.75, 0.22, 0.19, 0.01],
          [1.86, 0.145, 0.145, 0.02],
        ],
        flaps: [
          flap(
            [
              [-0.115, 0.1],
              [0.6, 0.1],
              [0.6, 1.72],
              [-0.115, 1.72],
            ],
            0.013,
          ),
          flap(
            [
              [-0.17, 1.775],
              [0.17, 1.775],
              [0.17, 1.9],
              [-0.17, 1.9],
            ],
            0.012,
          ),
          flap(
            [
              [-0.17, 1.775],
              [0.17, 1.775],
              [0.17, 1.79],
              [-0.17, 1.79],
            ],
            0.018,
            { trim: { c: gold, cloth: CLOTH.cord } },
          ),
          flap(
            [
              [0.17, 0.92],
              [0.33, 0.94],
              [0.33, 0.85],
              [0.17, 0.83],
            ],
            0.015,
            { both: true },
          ),
        ],
      });
    X2((s) =>
      body.egg([0.345 * s, 1.795, 0], [0.105, 0.026, 0.085], {
        bone: CHEST,
        k: 0.01,
        turn: [0, 0, -0.36 * s],
      }),
    );
    const head = new Body(0.05);
    head.limb(
      [
        [0, 1.78, 0, 0.115],
        [0, 1.96, 0.02, 0.12],
      ],
      { bone: NECK, k: 0.07 },
    );
    head.limb(
      [
        [-0.27, 2.1, 0.02, 0.125],
        [-0.12, 2.06, 0.06, 0.16],
        [0.12, 2.06, 0.06, 0.16],
        [0.27, 2.1, 0.02, 0.125],
      ],
      { fine: 3, bone: HEAD, k: 0.07, across: [0, 0, 1], flat: 1.0 },
    );
    X2((s) => head.egg([0.295 * s, 2.165, 0.045], [0.082, 0.08, 0.08], { bone: HEAD, k: 0.06 }));
    const E = [1, -1].map((s) =>
      eye([0.3 * s, 2.18, 0.092], 0.05, {
        iris: '#a8782f',
        lid: '#5d6f80',
        open: 0.66,
        low: 0.46,
        out: 0.34 * s,
        tilt: 0.05 * s,
        pupil: 0.48,
      }),
    );
    for (const e of E) socket(head, e, { side: 0.3 });
    head.egg([0, 2.085, 0.225], [0.062, 0.048, 0.055], { bone: NOSE, k: 0.04, tag: 2 });
    line(
      head,
      [
        [0.235, 2.02, 0.135],
        [0.15, 1.965, 0.195],
        [0, 1.945, 0.215],
        [-0.15, 1.965, 0.195],
        [-0.235, 2.02, 0.135],
      ],
      0.01,
    );
    head.egg([0, 1.905, 0.13], [0.15, 0.05, 0.09], { bone: HEAD, k: 0.04 });
    const paint = wash(tone, dark, warm, {
      on: head,
      fuzz: 0.45,
      more: (c, x, y, z, n, g) => {
        c = dye(c, warm, 0.8 * smooth(0.09, 0.05, Math.hypot(x, y - 2.085)) * smooth(0.15, 0.22, z));
        return dye(c, warm, 0.4 * smooth(0.09, 0.03, Math.hypot(Math.abs(x) - 0.2, y - 2.03)));
      },
    });
    const cap = new Body(0.012);
    cap.trunk(
      [
        [2.205, 0.135, 0.135, 0.03],
        [2.255, 0.138, 0.138, 0.03],
        [2.285, 0.155, 0.15, 0.032],
        [2.325, 0.195, 0.18, 0.04],
        [2.35, 0.19, 0.176, 0.035],
        [2.362, 0.12, 0.11, 0.02],
      ],
      { bone: HEAD, pow: 2 },
    );
    cap.egg([0, 2.225, 0.165], [0.125, 0.012, 0.088], { bone: HEAD, turn: [0.32, 0, 0], k: 0.012, tag: 1 });
    const capInk = ink('#222b45');
    return {
      tone,
      joints: joints(arm, {
        [NECK]: [0, 1.82, 0],
        [HEAD]: [0, 1.95, 0.02],
        [NOSE]: [0, 2.08, 0.18],
        [EAR]: [0, 2, 0],
        [EAR2]: [0, 2, 0],
      }),
      eyes: E,
      hands: {
        size: 1.16,
        long: 1.0,
        fat: 1.1,
        tone: ink('#cfc7b4'),
        pad: ink('#cfc7b4'),
        tip: ink('#b5aa94'),
      },
      parts: [
        {
          body,
          box: [-0.62, -0.03, -0.46, 0.62, 1.94, 0.48],
          cell: 0.0135,
          soft: 0.035,
          paint: (() => {
            const d = dyeCoat(body, navy, { warm: ink('#3a3560'), fuzz: 0.55 });
            return (x, y, z, n, ao) => {
              const X = Math.abs(x) - 0.345,
                u = X * 0.936 - (y - 1.795) * -0.352,
                v = (y - 1.795) * 0.936 + X * 0.352,
                a = Math.hypot(u / 0.112, v / 0.036, z / 0.092);
              if (a < 1.0)
                return [
                  ...shadeOf(gold, (0.55 + 0.6 * fbm(x * 40, y * 40, z * 40)) * (0.4 + 0.6 * ao)),
                  0.5,
                  0,
                  0.3,
                  CLOTH.cord,
                  0,
                ];
              return d(x, y, z, n, ao);
            };
          })(),
        },
        { body: head, box: [-0.44, 1.68, -0.2, 0.44, 2.3, 0.33], cell: 0.008, soft: 0.02, paint },
        {
          body: cap,
          box: [-0.22, 2.17, -0.2, 0.22, 2.38, 0.29],
          cell: 0.0066,
          soft: 0.02,
          paint: (x, y, z, n, ao) => {
            const visor = z > 0.16 && y < 2.262,
              band = !visor && y < 2.262 && y > 2.212;
            return [
              ...shadeOf(
                visor ? ink('#14121a') : band ? gold : capInk,
                (0.8 + 0.3 * fbm(x * 20, y * 20, z * 20)) * (0.5 + 0.5 * ao),
              ),
              visor ? 0.95 : band ? 0.5 : 0.15,
              0,
              visor ? 0 : 0.5,
              visor ? CLOTH.hide : band ? CLOTH.cord : CLOTH.wool,
              0,
            ];
          },
        },
      ],
      fur: [
        {
          on: 1,
          count: 9000,
          grow: (x, y, z, n, r) => {
            const m = Math.hypot((Math.abs(x) - 0.1) / 0.13, (y - 2.015 + Math.abs(x) * 0.12) / 0.042);
            if (z > 0.12 && m < 1)
              return {
                len: 0.095 * (0.6 + 0.6 * r()) * (0.6 + Math.abs(x) * 5),
                dir: [x < 0 ? -1 : 1, -0.55 + Math.abs(x) * 1.6, 0.35],
                c: dye(hair, ink('#8f7f63'), r() * 0.6),
                wide: 0.0032,
                sag: 0.25,
                p: 1,
              };
            return {
              len: 0.009 * (0.5 + r()),
              dir: [n[0] * 0.4, -1, 0.1],
              c: dye(tone, warm, r() * 0.4),
              wide: 0.0014,
              sag: 0,
              p: 0.5,
            };
          },
        },
        {
          on: 1,
          count: 2600,
          grow: (x, y, z, n, r) => {
            const m = Math.hypot((Math.abs(x) - 0.09) / 0.12, (y - 2.02 + Math.abs(x) * 0.12) / 0.036);
            return z > 0.13 && m < 1
              ? {
                  len: 0.12 * (0.6 + 0.6 * r()),
                  dir: [x < 0 ? -1 : 1, -0.5 + Math.abs(x) * 1.8, 0.4],
                  c: dye(hair, ink('#fff4dc'), r()),
                  wide: 0.0034,
                  sag: 0.25,
                }
              : null;
          },
        },
      ],
      buttons: {
        at: [1.62, 1.42, 1.22, 1.02].flatMap((y) => [
          [-0.075, y],
          [0.105, y],
        ]),
        size: 0.021,
        ink: ink('#c9983f'),
        metal: true,
      },
    };
  },
};
