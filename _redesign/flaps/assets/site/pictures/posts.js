/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pictures for the posts.
// Every picture has two states a little apart (f is 0 or 1), so the wall can turn a few of its cards and the picture moves.
// ax and ay say how far the sheet reaches; its shorter side runs from -1 to 1. `high`: how far each paint stands out.
import { gem, sunrays, TAU } from './parts.js';

// the god of sample packages, with his snake and his parcel
export const python = {
  high: {
    moss: 2.2,
    mint: 2.5,
    bottle: 1.6,
    butter: 0.7,
    peach: 1.3,
    sand: 1.2,
    wine: 1.5,
    cream: 0.8,
    white: 0.9,
  },
  draw(k, ax, ay, f) {
    k.box(-ax, -ay, 2 * ax, 2 * ay, 'lake');
    sunrays(k, 0, -0.12, 0.1, 3, 16, 'sky', f * 0.5, 0.5);
    k.disc(0, -0.12, 0.7, 'butter');
    k.box(-0.52, 0.72, 1.04, 0.1, 'white')
      .box(-0.44, 0.82, 0.88, 2, 'cream')
      .box(-0.44, 0.82, 0.14, 2, 'white');
    for (let i = 0; i < 5; i++) k.box(-0.26 + i * 0.15, 0.86, 0.035, 2, 'sand');
    k.box(-0.4, 0.02, 0.8, 0.7, 'peach')
      .box(-0.4, 0.02, 0.2, 0.7, 'sand')
      .box(-0.06, 0.02, 0.12, 0.7, 'wine')
      .box(-0.4, 0.32, 0.8, 0.1, 'wine')
      .path('M0 .02C-.30 -.22-.34 .06 0 .02C.30-.22 .34 .06 0 .02z', 'wine')
      .disc(0, 0.02, 0.05, 'coral');
    const S =
      'M-.66 .70C-.20 .92 .66 .86 .62 .60C.58 .40 -.50 .62 -.60 .34C-.68 .10 .56 .32 .58 .02C.60-.26-.06-.08-.10-.36C-.13-.60 .16-.66 .30-.60';
    k.trace(S, 'bottle', 0.235).trace(S, 'moss', 0.175);
    for (const [X, Y] of [
      [-0.34, 0.8],
      [0, 0.82],
      [0.36, 0.77],
      [0.56, 0.63],
      [-0.26, 0.53],
      [0.1, 0.51],
      [-0.56, 0.3],
      [-0.3, 0.23],
      [0.06, 0.22],
      [0.38, 0.17],
      [0.54, -0.02],
      [0.26, -0.13],
      [-0.02, -0.2],
    ])
      k.egg(X, Y, 0.062, 0.042, 'mint');
    k.egg(0.34, -0.6, 0.2, 0.135, 'moss', 0.1)
      .egg(0.36, -0.635, 0.13, 0.05, 'mint', 0.1)
      .disc(0.41, -0.625, 0.042, 'cream')
      .disc(0.42, -0.622, 0.022, 'night');
    k.trace(f ? 'M.53-.575l.14 .03l.05-.05m-.05 .05l.07 .04' : 'M.53-.575l.06 .012', 'coral', 0.022);
    for (let i = 0; i < 7; i++) {
      const a = -2.75 + i * 0.3;
      k.egg(
        0.27 + Math.cos(a) * 0.19,
        -0.6 + Math.sin(a) * 0.17,
        0.075,
        0.032,
        i % 2 ? 'orange' : 'butter',
        a + 1.9,
      );
    }
  },
};

// a surface that rolls like a sea, and a ruby coming up over it
export const surface = {
  high: {
    wine: 0.4,
    rust: 0.7,
    coral: 1,
    orange: 1.3,
    butter: 1.6,
    mint: 1.9,
    lake: 2.2,
    blue: 2.5,
    cobalt: 0.3,
    peach: 2.4,
  },
  draw(k, ax, ay, f) {
    k.box(-ax, -ay, 2 * ax, 2 * ay, 'navy');
    for (let i = 0; i < 26; i++) {
      const a = (Math.sin(i * 12.9) * 43.7) % 1,
        b = (Math.sin(i * 7.7) * 91.3) % 1;
      k.disc(a * ax, -Math.abs(b) * ay, (i + f) % 3 ? 0.009 : 0.018, 'cream');
    }
    sunrays(k, 0, -0.3, 0.5, 0.96, 18, 'cobalt', f * 0.5, 0.44);
    k.disc(0, -0.3, 0.5, 'cobalt');
    gem(k, 0, -0.3 - f * 0.03, 0.56);
    const cols = ['wine', 'rust', 'coral', 'orange', 'butter', 'mint', 'lake', 'blue'];
    cols.forEach((c, j) => {
      const y0 = 0.1 + j * 0.135,
        s = 1 + j * 0.12,
        p = [];
      for (let i = 0; i <= 60; i++) {
        const X = (i / 30 - 1) * ax * 1.02,
          u = X / s;
        p.push([
          X,
          y0 -
            (0.2 * Math.exp(-(((u + 0.46) / 0.24) ** 2)) +
              0.27 * Math.exp(-(((u - 0.44) / 0.28) ** 2)) -
              0.05 * Math.cos(u * 3)) *
              (1 - j * 0.085) +
            0.022 * Math.sin(u * 7 + j * 1.3 + f * 3.1),
        ]);
      }
      k.poly([...p, [ax * 1.1, ay * 1.1], [-ax * 1.1, ay * 1.1]], c);
      k.run(p, j < 5 ? 'cream' : 'white', 0.012);
    });
    for (let i = -5; i < 6; i++)
      k.run(
        Array.from({ length: 9 }, (_, j) => {
          const s = 1 + j * 0.12,
            X = i * 0.19 * s,
            u = i * 0.19;
          return [
            X,
            0.1 +
              j * 0.135 -
              (0.2 * Math.exp(-(((u + 0.46) / 0.24) ** 2)) +
                0.27 * Math.exp(-(((u - 0.44) / 0.28) ** 2)) -
                0.05 * Math.cos(u * 3)) *
                (1 - j * 0.085),
          ];
        }),
        'cream',
        0.01,
      );
  },
};

// midnight tea, and a C done up in ruby ribbon
export const wrap = {
  high: {
    butter: 1.8,
    orange: 2,
    rust: 2.1,
    coral: 2.6,
    cream: 1.6,
    white: 1.7,
    wine: 0.5,
    sky: 2,
    peach: 2.8,
  },
  draw(k, ax, ay, f) {
    k.box(-ax, -ay, 2 * ax, 2 * ay, 'night');
    for (let i = 0; i < 30; i++) {
      const a = (Math.sin(i * 12.9 + 2) * 43.7) % 1,
        b = (Math.sin(i * 7.7 + 1) * 91.3) % 1;
      k.disc(a * ax, b * ay * 0.95 - 0.1, (i + f) % 4 ? 0.01 : 0.022, i % 5 ? 'cream' : 'butter');
    }
    k.ring(-0.02, -0.26, 0.47, 'butter', 0.3, 0.72, TAU - 0.72).ring(
      -0.02,
      -0.26,
      0.575,
      'orange',
      0.05,
      0.78,
      TAU - 0.95,
    );
    k.cut('M-.80-.40H-.30V-.12H-.80zM-.16-.90H.12V-.50H-.16z', () => {
      k.ring(-0.02, -0.26, 0.47, 'rust', 0.305, 0.72, TAU - 0.72);
    });
    k.run(
      [
        [-0.645, -0.4],
        [-0.33, -0.36],
      ],
      'coral',
      0.025,
    ).run(
      [
        [-0.645, -0.12],
        [-0.33, -0.16],
      ],
      'coral',
      0.025,
    );
    k.at(-0.03, -0.76, -0.08, 1, () => {
      k.path('M0 0C-.34-.30-.42 .10 0 0zM0 0C.34-.30 .42 .10 0 0z', 'coral')
        .path('M-.02 0L-.22 .24L-.12 .23L-.08 .32L.02 .02zM.02 0L.20 .26L.11 .24L.05 .33L-.02 .02z', 'rust')
        .disc(0, 0, 0.055, 'peach');
    });
    k.box(-ax, 0.86, 2 * ax, 2, 'wine').box(-ax, 0.86, 2 * ax, 0.03, 'rust');
    k.egg(0.02, 0.87, 0.52, 0.075, 'cream')
      .path('M-.36 .42H.40C.40 .74 .22 .86 .02 .86C-.18 .86-.36 .74-.36 .42z', 'cream')
      .trace('M.38 .50C.62 .46 .60 .74 .32 .70', 'cream', 0.065)
      .egg(0.02, 0.425, 0.38, 0.06, 'sand')
      .egg(0.02, 0.43, 0.32, 0.042, 'rust')
      .path('M-.36 .42C-.36 .74-.18 .86 .02 .86C-.10 .80-.20 .64-.21 .47z', 'white');
    k.disc(0.12, 0.62, 0.115, 'butter')
      .disc(0.12, 0.62, 0.082, 'sky')
      .trace('M.16 .53L.10 .66', 'white', 0.022)
      .trace('M.20 .70C.34 .90 .46 .80 .54 .96', 'butter', 0.018);
    for (const [X, s] of [
      [-0.14, 0],
      [0.06, 1],
      [0.24, 0],
    ]) {
      const d = s ^ f ? 0.07 : -0.07;
      k.trace(`M${X} .36c${d}-.06 ${d}-.10 0-.15s${-d}-.09 0-.14`, 'bone', 0.03);
    }
  },
};

// the one thing that stays: change
export const change = {
  high: {
    wine: 1.2,
    coral: 1.5,
    orange: 2,
    cobalt: 1.6,
    night: 1.5,
    butter: 2.1,
    white: 1.6,
    cream: 0.3,
    moss: 0.7,
  },
  draw(k, ax, ay, f) {
    k.box(-ax, -ay, 2 * ax, 2 * ay, 'mint');
    sunrays(k, 0, 0.06, 0.2, 3, 18, 'cream', f * 0.5, 0.46);
    k.disc(0, 0.02, 0.8, 'cream');
    const w = f ? 0.66 : 1;
    k.trace('M-.98 1.02C-.5 .60 .2 .92 1.02 .40', 'moss', 0.06)
      .path(
        'M-.62 .80c-.20-.02-.28-.16-.26-.30c.18 0 .28 .12 .26 .30zM.46 .74c.05-.22 .22-.30 .40-.28c0 .20-.18 .32-.40 .28z',
        'moss',
      )
      .path('M.62 .62c-.04 .10-.10 .26-.02 .40c.10-.02 .16-.20 .12-.42z', 'sand');
    for (const s of [-1, 1]) {
      k.at(0, 0, 0, 1, () => {
        const X = (v) => (v * s * w).toFixed(3),
          P = (a, c) => k.path(a, c),
          wing = (g, dx = 0) =>
            `M0-.06C${X(0.16 + dx)} ${(-0.62 * g).toFixed(3)} ${X(0.6 * g)} ${(-0.82 * g).toFixed(3)} ${X(0.86 * g)} ${(-0.62 * g).toFixed(3)}C${X(1.0 * g)} ${(-0.4 * g).toFixed(3)} ${X(0.74 * g)} ${(-0.02 * g).toFixed(3)} 0 .06z`,
          low = (g) =>
            `M0 .04C${X(0.5 * g)} ${(-0.02 * g).toFixed(3)} ${X(0.76 * g)} ${(0.2 * g).toFixed(3)} ${X(0.62 * g)} ${(0.5 * g).toFixed(3)}C${X(0.52 * g)} ${(0.78 * g).toFixed(3)} ${X(0.2 * g)} ${(0.72 * g).toFixed(3)} 0 .12z`;
        P(low(1), 'wine');
        P(low(0.86), 'coral');
        P(low(0.58), 'butter');
        P(wing(1), 'night');
        P(wing(0.9), 'cobalt');
        P(wing(0.68), 'orange');
        P(wing(0.42), 'butter');
        for (const [a, b, r] of [
          [0.78, -0.55, 0.05],
          [0.7, -0.4, 0.035],
          [0.86, -0.44, 0.03],
        ])
          k.egg(a * s * w, b, r * w, r, 'white');
        k.egg(0.44 * s * w, 0.4, 0.1 * w, 0.1, 'cobalt').egg(0.44 * s * w, 0.4, 0.045 * w, 0.045, 'white');
      });
    }
    k.egg(0, 0.1, 0.055, 0.34, 'night').disc(0, -0.27, 0.07, 'night');
    for (const s of [-1, 1])
      k.trace(`M0-.30C${0.06 * s}-.50 ${0.14 * s}-.58 ${0.22 * s}-.62`, 'night', 0.022).disc(
        0.23 * s,
        -0.625,
        0.032,
        'night',
      );
    for (let i = 0; i < 4; i++) k.box(-0.05, 0.06 + i * 0.085, 0.1, 0.024, 'orange');
  },
};

// a book, and the day coming up out of it
export const preface = {
  high: { white: 2, cream: 2, sand: 1.9, wine: 1.2, butter: 1, coral: 0.7, peach: 0.4, bottle: 0.5 },
  draw(k, ax, ay, f) {
    k.box(-ax, -ay, 2 * ax, 2 * ay, 'rose');
    sunrays(k, 0, 0.3, 0.56, 3, 24, 'pink', f * 0.5, 0.5);
    k.disc(0, 0.3, 0.62, 'peach').disc(0, 0.3, 0.5, 'coral').disc(0, 0.3, 0.36, 'butter');
    for (const [X, Y, s, g] of [
      [-0.58, -0.52, 1, 0],
      [0.5, -0.64, 0.8, 1],
      [0.78, -0.36, 0.6, 0],
      [-0.22, -0.78, 0.6, 1],
    ])
      k.trace(
        g ^ f
          ? `M${X - 0.15 * s} ${Y - 0.1 * s}Q${X - 0.06 * s} ${Y - 0.1 * s} ${X} ${Y}Q${X + 0.06 * s} ${Y - 0.1 * s} ${X + 0.15 * s} ${Y - 0.1 * s}`
          : `M${X - 0.16 * s} ${Y + 0.05 * s}Q${X - 0.08 * s} ${Y - 0.05 * s} ${X} ${Y}Q${X + 0.08 * s} ${Y - 0.05 * s} ${X + 0.16 * s} ${Y + 0.05 * s}`,
        'wine',
        0.042 * s,
      );
    k.path(
      'M-.98 .30C-.62 .16-.24 .20 0 .38C.24 .20 .62 .16 .98 .30V.84C.62 .72 .24 .74 0 .90C-.24 .74-.62 .72-.98 .84z',
      'wine',
    )
      .path('M-.90 .22C-.60 .10-.22 .14 0 .32V.82C-.22 .66-.60 .64-.90 .74z', 'white')
      .path('M.90 .22C.60 .10 .22 .14 0 .32V.82C.22 .66 .60 .64 .90 .74z', 'cream')
      .path('M-.14 .20C-.06 .24-.02 .28 0 .32V.82C-.03 .78-.08 .74-.14 .71z', 'sand');
    for (let i = 0; i < 5; i++) {
      const y = 0.3 + i * 0.085;
      k.trace(
        `M-.80 ${y}C-.56 ${y - 0.1}-.32 ${y - 0.08}-.18 ${y + 0.02}`,
        i ? 'sand' : 'coral',
        0.022,
      ).trace(`M.80 ${y}C.56 ${y - 0.1} .32 ${y - 0.08} .16 ${y + 0.02}`, 'sand', 0.022);
    }
    if (f)
      k.path('M0 .32C.14 .02 .34-.06 .56 .00C.44 .10 .30 .40 .24 .70C.18 .68 .06 .72 0 .82z', 'white').trace(
        'M0 .32C.14 .02 .34-.06 .56 .00',
        'sand',
        0.016,
      );
    k.box(-ax, 0.96, 2 * ax, 2, 'bottle');
  },
};
