/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visitors. Each one is modelled standing straight, facing +z, feet on y = 0, in metres.
import { Body, skin, mix, smooth, noise, fbm } from './clay.js';
import {
  HIPS,
  CHEST,
  NECK,
  HEAD,
  NOSE,
  EAR,
  EAR2,
  CLOTH,
  ink,
  dye,
  shadeOf,
  inside,
  X2,
  coat,
  flap,
  dyeCoat,
  hand,
  fur,
  eye,
  socket,
  wash,
  line,
  joints,
} from './sewing.js';
import { FIRST } from './cast-one.js';

export const CAST = {
  ...FIRST,
  // the small one: a red duffel coat and a nose made for pressing against things
  pip() {
    const tone = ink('#c98a5c'),
      dark = ink('#8a5236'),
      pale = ink('#efc79a'),
      red = ink('#a82f22'),
      tip = ink('#a3503f');
    const arm = [
        [0.165, 0.76, -0.005],
        [0.235, 0.56, 0.03],
        [0.22, 0.385, 0.115],
      ],
      body = coat({
        seed: 21,
        waist: 0.5,
        folds: 0.016,
        pleats: 9,
        lumps: 0.014,
        pow: 2.2,
        thick: [0.076, 0.068, 0.062, 0.068],
        arm,
        rows: [
          [0.06, 0.275, 0.245, 0],
          [0.25, 0.265, 0.235, 0.01],
          [0.5, 0.235, 0.205, 0.01],
          [0.68, 0.185, 0.16, 0],
          [0.78, 0.125, 0.12, 0],
          [0.85, 0.09, 0.09, 0],
        ],
        flaps: [
          flap(
            [
              [-0.035, 0.06],
              [0.35, 0.06],
              [0.35, 0.8],
              [-0.035, 0.8],
            ],
            0.011,
          ),
          flap(
            [
              [0.08, 0.34],
              [0.2, 0.35],
              [0.2, 0.235],
              [0.08, 0.225],
            ],
            0.012,
            { both: true },
          ),
        ],
      });
    const head = new Body(0.035);
    head.limb(
      [
        [0, 0.78, 0, 0.062],
        [0, 0.88, 0.005, 0.062],
      ],
      { bone: NECK, k: 0.04 },
    );
    head.egg([0, 1.0, 0.0], [0.178, 0.165, 0.165], { bone: HEAD });
    head.egg([0, 0.935, 0.045], [0.165, 0.095, 0.13], { bone: HEAD, k: 0.06 });
    head.limb(
      [
        [0, 0.985, 0.13, 0.06],
        [0, 0.96, 0.205, 0.044],
        [0, 0.955, 0.275, 0.04],
        [0, 0.965, 0.325, 0.045],
      ],
      { fine: 3, bones: [HEAD, NOSE, NOSE, NOSE], k: 0.045, tag: 2 },
    );
    X2((s) => {
      head.limb(
        [
          [0.13 * s, 1.075, -0.015, 0.026],
          [0.205 * s, 1.125 + 0.018 * s, -0.03, 0.036],
          [0.262 * s, 1.07 + 0.03 * s, -0.02, 0.04],
          [0.275 * s, 0.985 + 0.05 * s, -0.005, 0.018],
        ],
        { fine: 3, flat: 0.36, across: [0, 0, 1], bone: s > 0 ? EAR : EAR2, k: 0.03, tag: 3 },
      );
    });
    const E = [1, -1].map((s) =>
      eye([0.066 * s, 1.05, 0.128], 0.036, {
        iris: '#5a3a20',
        lid: '#b87a50',
        open: 0.95,
        low: 0.62,
        out: 0.2 * s,
        tilt: 0.1 * s,
        pupil: 0.56,
        big: 0.8,
      }),
    );
    for (const e of E) socket(head, e, { side: 0.4 });
    line(
      head,
      [
        [0.095, 0.915, 0.13],
        [0.055, 0.89, 0.165],
        [0, 0.884, 0.176],
        [-0.055, 0.89, 0.165],
        [-0.095, 0.915, 0.13],
      ],
      0.0065,
    );
    const paint = wash(tone, dark, pale, {
      on: head,
      fuzz: 0.5,
      thin: (x, y) => smooth(0.17, 0.2, Math.abs(x)) * smooth(1.03, 1.06, y),
      more(c, x, y, z, n, g) {
        const fr =
          smooth(0.66, 0.72, noise(x * 62, y * 62, z * 62)) *
          smooth(0.12, 0.06, Math.abs(y - 0.985)) *
          smooth(0.03, 0.1, z);
        c = dye(c, dark, 0.8 * fr);
        c = dye(c, pale, 0.7 * smooth(0.95, 0.9, y) * smooth(0, 0.08, z));
        c = dye(c, tip, 0.85 * smooth(0.26, 0.35, z));
        return dye(c, tip, 0.35 * smooth(0.07, 0.02, Math.hypot(Math.abs(x) - 0.115, y - 0.955)));
      },
    });
    const hood = new Body(0.03),
      h = [];
    for (let i = 0; i <= 16; i++) {
      const a = mix(-2.05, 2.05, i / 16);
      h.push([
        Math.sin(a) * 0.15,
        0.845 + 0.022 * Math.cos(a) * -1 + 0.02,
        -0.035 - Math.cos(a) * 0.125,
        0.052,
      ]);
    }
    hood.limb(h, { bone: CHEST, k: 0.02 });
    hood.egg([0, 0.8, -0.17], [0.12, 0.1, 0.06], { bone: CHEST, k: 0.05 });
    const pegs = new Body(0.006);
    for (const y of [0.66, 0.52, 0.38]) {
      const z = 0.232 - (y - 0.38) * 0.2;
      pegs.limb(
        [
          [-0.075, y, z, 0.0075],
          [-0.03, y, z + 0.01, 0.0095],
          [0.015, y, z, 0.0075],
        ],
        { bone: y > 0.5 ? CHEST : HIPS },
      );
      pegs.limb(
        [
          [0.015, y + 0.009, z - 0.006, 0.0042],
          [0.1, y + 0.012, z - 0.03, 0.0042],
        ],
        { bone: y > 0.5 ? CHEST : HIPS, tag: 1 },
      );
      pegs.limb(
        [
          [0.015, y - 0.009, z - 0.006, 0.0042],
          [0.1, y - 0.012, z - 0.03, 0.0042],
        ],
        { bone: y > 0.5 ? CHEST : HIPS, tag: 1 },
      );
    }
    return {
      tone,
      joints: joints(arm, {
        [HIPS]: [0, 0.4, 0],
        [CHEST]: [0, 0.55, 0],
        [NECK]: [0, 0.79, 0],
        [HEAD]: [0, 0.87, 0],
        [NOSE]: [0, 0.97, 0.17],
        [EAR]: [0.12, 1.09, -0.01],
        [EAR2]: [-0.12, 1.09, -0.01],
      }),
      eyes: E,
      hands: { size: 0.72, long: 0.86, fat: 1.25, tone, pad: ink('#d98f74'), tip: tip },
      parts: [
        {
          body,
          box: [-0.36, -0.03, -0.29, 0.36, 0.9, 0.3],
          cell: 0.0085,
          soft: 0.02,
          paint: dyeCoat(body, red, { warm: ink('#c4552a'), fuzz: 0.9 }),
        },
        {
          body: head,
          box: [-0.3, 0.7, -0.2, 0.3, 1.22, 0.39],
          cell: 0.0058,
          soft: 0.012,
          paint,
          reach: [
            [0.008, 0.8],
            [0.028, 0.9],
            [0.08, 0.7],
          ],
        },
        {
          body: hood,
          box: [-0.25, 0.66, -0.28, 0.25, 0.94, 0.12],
          cell: 0.009,
          soft: 0.02,
          paint: (x, y, z, n, ao) => [
            ...shadeOf(red, (0.7 + 0.4 * fbm(x * 12, y * 12, z * 12)) * (0.45 + 0.55 * ao)),
            0.12,
            0,
            0.9,
            CLOTH.wool,
            0,
          ],
        },
        {
          body: pegs,
          box: [-0.1, 0.34, 0.1, 0.13, 0.7, 0.27],
          cell: 0.0036,
          soft: 0.01,
          paint: (x, y, z, n, ao) => [
            ...shadeOf(x < 0.012 ? ink('#c79a62') : ink('#e2cfa6'), 0.6 + 0.4 * ao),
            x < 0.012 ? 0.5 : 0.1,
            0,
            0.3,
            x < 0.012 ? CLOTH.hide : CLOTH.cord,
            0,
          ],
        },
      ],
      fur: [
        {
          on: 1,
          count: 9000,
          grow: (x, y, z, n, r) => {
            const top = smooth(1.09, 1.16, y) * smooth(0.09, 0.03, Math.abs(x));
            if (z > 0.24) return null;
            return {
              len: (0.011 + 0.055 * top) * (0.6 + 0.8 * r()),
              dir: [n[0] * 0.5 + x * 3 * top + (r() - 0.5) * top, -1 + 2 * top, 0.1 + 0.5 * top],
              c: dye(dye(tone, dark, noise(x * 12, y * 12, z * 12) * 0.55), pale, r() * 0.25),
              wide: 0.0016,
              sag: 0.1,
            };
          },
        },
        {
          on: 2,
          count: 5000,
          grow: (x, y, z, n, r) =>
            n[1] < -0.1
              ? null
              : {
                  len: 0.032 * (0.6 + 0.6 * r()),
                  dir: [n[0], n[1] * 0.6 - 0.2, n[2]],
                  c: dye(ink('#c9b08a'), ink('#f4e6c8'), r()),
                  wide: 0.0022,
                  sag: 0.2,
                },
        },
      ],
    };
  },
  // stands at the back and never sees a thing, so the eyes go up on stalks
  wick() {
    const tone = ink('#b9a25e'),
      dark = ink('#6d6a3a'),
      warm = ink('#c98a63'),
      pale = ink('#e6d6a0'),
      rust = ink('#6d3b26');
    const arm = [
        [0.25, 1.3, 0],
        [0.34, 0.98, 0.04],
        [0.32, 0.7, 0.19],
      ],
      body = coat({
        seed: 44,
        waist: 0.85,
        folds: 0.022,
        pleats: 11,
        thick: [0.105, 0.092, 0.08, 0.09],
        arm,
        rows: [
          [0.08, 0.39, 0.34, 0],
          [0.5, 0.37, 0.32, 0.01],
          [0.9, 0.34, 0.29, 0.02],
          [1.18, 0.3, 0.25, 0.01],
          [1.34, 0.23, 0.19, 0],
          [1.44, 0.13, 0.13, 0.01],
        ],
        flaps: [
          flap(
            [
              [-0.03, 0.07],
              [0.5, 0.07],
              [0.5, 1.3],
              [-0.03, 1.3],
            ],
            0.012,
          ),
          flap(
            [
              [0.02, 1.36],
              [0.15, 1.32],
              [0.19, 1.14],
              [0.02, 0.96],
              [-0.01, 1.0],
            ],
            0.018,
            { both: true, roll: 0.4 },
          ),
        ],
      });
    const head = new Body(0.05);
    head.limb(
      [
        [0, 1.36, 0, 0.1],
        [0, 1.48, 0.02, 0.12],
      ],
      { bone: NECK },
    );
    head.egg([0, 1.56, 0.04], [0.19, 0.135, 0.17], { bone: HEAD });
    const up = 1.98,
      E = [1, -1].map((s) =>
        eye([0.105 * s, up, 0.055], 0.052, {
          iris: '#6d7f2f',
          lid: '#a08b4c',
          open: 0.85,
          low: 0.56,
          out: 0.22 * s,
          tilt: 0.06 * s,
          pupil: 0.5,
        }),
      );
    X2((s) => {
      head.limb(
        [
          [0.075 * s, 1.62, 0.03, 0.05],
          [0.088 * s, 1.74, 0.01, 0.036],
          [0.098 * s, 1.86, 0.015, 0.034],
          [0.105 * s, up - 0.02, 0.025, 0.05],
        ],
        { fine: 3, bone: HEAD, k: 0.03 },
      );
      head.egg([0.105 * s, up, 0.035], [0.064, 0.066, 0.06], { bone: HEAD, k: 0.02 });
    });
    for (const e of E) socket(head, e, { side: 0.15 });
    line(
      head,
      [
        [0.1, 1.535, 0.185],
        [0.05, 1.512, 0.208],
        [0, 1.506, 0.214],
        [-0.05, 1.512, 0.208],
        [-0.1, 1.535, 0.185],
      ],
      0.008,
    );
    const paint = wash(tone, dark, warm, {
      on: head,
      fuzz: 0.3,
      gloss: 0.4,
      more: (c, x, y, z) =>
        dye(c, pale, 0.6 * smooth(0.05, 0.0, Math.abs(((y * 17) % 1) - 0.5) - 0.28) * smooth(1.66, 1.74, y)),
    });
    const hat = new Body(0.02);
    hat.trunk(
      [
        [1.655, 0.118, 0.115, 0.02],
        [1.7, 0.112, 0.108, 0.02],
        [1.76, 0.108, 0.104, 0.02],
        [1.8, 0.085, 0.08, 0.02],
        [1.812, 0.03, 0.03, 0.02],
      ],
      { bone: HEAD, pow: 2 },
    );
    hat.egg([0, 1.662, 0.02], [0.175, 0.012, 0.16], { bone: HEAD, k: 0.012 });
    return {
      tone,
      joints: joints(arm, {
        [HIPS]: [0, 0.7, 0],
        [CHEST]: [0, 0.95, 0],
        [NECK]: [0, 1.38, 0],
        [HEAD]: [0, 1.46, 0.02],
        [NOSE]: [0, 1.5, 0.15],
        [EAR]: [0, 1.6, 0],
        [EAR2]: [0, 1.6, 0],
      }),
      eyes: E,
      hands: { size: 0.95, long: 1.1, fat: 0.95, tone, pad: warm, tip: dark },
      parts: [
        {
          body,
          box: [-0.5, -0.03, -0.4, 0.5, 1.5, 0.42],
          cell: 0.0155,
          soft: 0.035,
          paint: dyeCoat(body, rust, { warm: ink('#8f5a30'), cloth: CLOTH.cord }),
        },
        {
          body: head,
          box: [-0.23, 1.28, -0.18, 0.23, 2.08, 0.25],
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
          body: hat,
          box: [-0.2, 1.63, -0.17, 0.2, 1.83, 0.21],
          cell: 0.0068,
          soft: 0.02,
          paint: (x, y, z, n, ao) => [
            ...shadeOf(
              y < 1.7 && y > 1.672 ? ink('#1f2a2c') : ink('#3b4a48'),
              (0.7 + 0.5 * fbm(x * 20, y * 20, z * 20)) * (0.5 + 0.5 * ao),
            ),
            0.12,
            0,
            0.9,
            CLOTH.nap,
            0,
          ],
        },
      ],
      fur: [
        {
          on: 1,
          count: 3000,
          grow: (x, y, z, n, r) => ({
            len: 0.006 * (0.5 + r()),
            dir: [n[0] * 0.3, -1, 0.1],
            c: dye(tone, pale, r() * 0.5),
            wide: 0.0013,
            sag: 0,
          }),
        },
      ],
    };
  },
  // an old one, round as an onion, with a single large eye and a shawl
  onion() {
    const tone = ink('#a597a6'),
      dark = ink('#64546b'),
      warm = ink('#c08f8c'),
      pale = ink('#d9ccc4'),
      wool = ink('#2a6f70');
    const arm = [
        [0.275, 1.34, 0.0],
        [0.37, 1.0, 0.05],
        [0.33, 0.72, 0.21],
      ],
      body = coat({
        seed: 31,
        waist: 0.85,
        folds: 0.024,
        pleats: 12,
        thick: [0.115, 0.1, 0.085, 0.095],
        arm,
        rows: [
          [0.07, 0.44, 0.38, 0],
          [0.45, 0.43, 0.37, 0.01],
          [0.85, 0.4, 0.35, 0.03],
          [1.15, 0.36, 0.3, 0.02],
          [1.35, 0.29, 0.235, 0],
          [1.47, 0.19, 0.17, 0.01],
          [1.55, 0.12, 0.12, 0.02],
        ],
        flaps: [
          flap(
            [
              [-0.03, 0.07],
              [0.6, 0.07],
              [0.6, 1.4],
              [-0.03, 1.4],
            ],
            0.012,
          ),
        ],
      });
    const head = new Body(0.04);
    head.trunk(
      [
        [1.49, 0.11, 0.11, 0.02],
        [1.57, 0.195, 0.185, 0.03],
        [1.68, 0.245, 0.225, 0.035],
        [1.8, 0.232, 0.215, 0.03],
        [1.92, 0.165, 0.155, 0.015],
        [2.03, 0.085, 0.083, 0.0],
        [2.12, 0.042, 0.042, -0.005],
      ],
      { bone: HEAD, pow: 2.05 },
    );
    head.limb(
      [
        [0, 2.08, -0.004, 0.044],
        [0.005, 2.18, -0.012, 0.026],
        [0.03, 2.27, -0.005, 0.018],
        [0.075, 2.31, 0.01, 0.015],
        [0.1, 2.28, 0.02, 0.018],
      ],
      { fine: 4, bone: EAR, k: 0.02, tag: 3 },
    );
    head.limb(
      [
        [0, 1.42, 0, 0.09],
        [0, 1.54, 0.01, 0.1],
      ],
      { bone: NECK },
    );
    const E = [
      eye([0, 1.775, 0.188], 0.074, {
        iris: '#8b4f86',
        lid: '#8d7c92',
        open: 0.7,
        low: 0.46,
        pupil: 0.42,
        big: 0.7,
      }),
    ];
    socket(head, E[0], { side: 0, tall: 1.3 });
    head.egg([0, 1.685, 0.268], [0.03, 0.025, 0.032], { bone: NOSE, k: 0.03, tag: 2 });
    line(
      head,
      [
        [0.125, 1.652, 0.212],
        [0.07, 1.612, 0.25],
        [0, 1.598, 0.262],
        [-0.07, 1.612, 0.25],
        [-0.125, 1.652, 0.212],
      ],
      0.0105,
    );
    X2((s) => {
      head.egg([0.125 * s, 1.645, 0.185], [0.062, 0.052, 0.052], { bone: HEAD, k: 0.05 });
      head.limb(
        [
          [0.245 * s, 1.72, 0.02, 0.03],
          [0.285 * s, 1.74, 0.015, 0.026],
        ],
        { bone: HEAD, k: 0.03 },
      );
    });
    const paint = wash(tone, dark, warm, {
      on: head,
      fuzz: 0.35,
      more(c, x, y, z, n, g) {
        const a = Math.atan2(x, z - 0.02),
          rib =
            Math.pow(0.5 + 0.5 * Math.cos(a * 13 + noise(x * 5, y * 5, z * 5) * 1.4), 6) *
            smooth(1.8, 1.95, y);
        c = dye(c, dark, 0.55 * rib);
        c = dye(
          c,
          warm,
          0.75 * smooth(0.075, 0.02, Math.hypot(Math.abs(x) - 0.125, y - 1.655)) +
            0.5 * smooth(0.05, 0.02, Math.hypot(x, y - 1.665)) * smooth(0.2, 0.26, z),
        );
        const lines =
          Math.max(
            ...[0.115, 0.14].map((r) => Math.exp(-(((Math.hypot(x * 0.85, y - 1.785) - r) / 0.004) ** 2))),
          ) * smooth(0.0, 0.05, 1.775 - y + 0.02);
        c = dye(c, dark, 0.45 * lines);
        return dye(c, pale, 0.4 * smooth(2.1, 2.28, y));
      },
    });
    const shawl = new Body(0.05);
    shawl.trunk(
      [
        [1.02, 0.47, 0.4, 0.02],
        [1.18, 0.445, 0.375, 0.02],
        [1.36, 0.36, 0.3, 0.01],
        [1.48, 0.245, 0.225, 0.01],
        [1.555, 0.185, 0.18, 0.02],
      ],
      {
        bones: [
          [1.0, CHEST],
          [1.6, CHEST],
        ],
        pow: 2.1,
      },
    );
    shawl.after = (x, y, z, d) => {
      const a = Math.atan2(x, z),
        f =
          Math.sin(a * 11 + noise(a * 2 + 5, y * 3, 1) * 4 + (1.5 - y) * 3 * Math.sign(x)) *
            0.018 *
            smooth(1.52, 1.2, y) +
          (fbm(x * 8, y * 8, z * 8) - 0.5) * 0.02,
        v = Math.abs(x) - 0.035 - (1.48 - y) * 0.52;

      return Math.max(d - f, -v * (z > 0 ? 1 : -1) * 0.8 - (z > 0 ? 0 : 9));
    };
    return {
      tone,
      joints: joints(arm, {
        [HIPS]: [0, 0.7, 0],
        [CHEST]: [0, 0.95, 0],
        [NECK]: [0, 1.45, 0],
        [HEAD]: [0, 1.54, 0.02],
        [NOSE]: [0, 1.665, 0.23],
        [EAR]: [0, 2.08, 0],
        [EAR2]: [0, 2.08, 0],
      }),
      eyes: E,
      hands: { size: 1.02, long: 0.98, fat: 1.0, tone, pad: warm, tip: dark },
      parts: [
        {
          body,
          box: [-0.54, -0.03, -0.44, 0.54, 1.6, 0.46],
          cell: 0.0135,
          soft: 0.035,
          paint: dyeCoat(body, ink('#3b3530'), { warm: ink('#5c4433') }),
        },
        {
          body: head,
          box: [-0.33, 1.36, -0.24, 0.33, 2.36, 0.34],
          cell: 0.0075,
          soft: 0.018,
          paint,
          reach: [
            [0.01, 0.8],
            [0.035, 0.9],
            [0.1, 0.7],
          ],
        },
        {
          body: shawl,
          box: [-0.54, 0.96, -0.46, 0.54, 1.6, 0.5],
          cell: 0.0115,
          soft: 0.03,
          paint: (x, y, z, n, ao) => {
            const b = smooth(0.35, 0.45, Math.abs(((y * 9 + Math.abs(x) * 2.2) % 1) - 0.5));
            return [
              ...shadeOf(
                dye(wool, ink('#c9a765'), b * 0.55),
                (0.72 + 0.4 * fbm(x * 18, y * 18, z * 18)) * (0.45 + 0.55 * ao),
              ),
              0.1,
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
          count: 7000,
          grow: (x, y, z, n, r) => {
            const tuft = y > 2.24;
            if (!tuft && y < 1.74) return null;
            return {
              len: (tuft ? 0.05 : 0.007) * (0.5 + r()),
              dir: tuft ? [x * 4, 0.4, 1] : [n[0] * 0.3, -1, 0.1],
              c: dye(tone, pale, r() * 0.8),
              wide: 0.0014,
              sag: tuft ? 0.2 : 0,
            };
          },
        },
        {
          on: 2,
          count: 5000,
          grow: (x, y, z, n, r) =>
            y > 1.12 && r() > 0.25
              ? { len: 0.014 * r(), dir: [n[0], -0.6, n[2]], c: wool, wide: 0.0016, sag: 0 }
              : {
                  len: y < 1.06 ? 0.075 : 0.01,
                  dir: [0, -1, 0],
                  c: dye(wool, ink('#c9a765'), r() * 0.7),
                  wide: 0.0034,
                  sag: 0.4,
                },
        },
      ],
    };
  },
};

export const RECIPE = [coat, dyeCoat, wash, socket, line, hand, fur, flap, inside, Body, skin]
  .map(String)
  .join('');
