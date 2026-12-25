// The pictures: one for each talk and each post, and the bomb. Flat shapes in the wall's own paints, as on a printed poster.
// Each has two states a little apart, so the wall can turn a few of its cards and the picture moves.
// Every painter gets a sheet whose shorter side runs from -1 to 1; ax and ay say how far the sheet reaches. f is 0 or 1.
import { PAL, C } from './board.js';
const TAU = Math.PI * 2;
function kit(x) {
  const k = {
    fill(c) {
      x.fillStyle = PAL[C[c]];
      return k;
    },
    line(c, w) {
      x.strokeStyle = PAL[C[c]];
      x.lineWidth = w;
      x.lineCap = x.lineJoin = 'round';
      return k;
    },
    disc(X, Y, r, c) {
      k.fill(c);
      x.beginPath();
      x.arc(X, Y, r, 0, TAU);
      x.fill();
      return k;
    },
    egg(X, Y, a, b, c, t = 0) {
      k.fill(c);
      x.beginPath();
      x.ellipse(X, Y, a, b, t, 0, TAU);
      x.fill();
      return k;
    },
    box(X, Y, w, h, c) {
      k.fill(c);
      x.fillRect(X, Y, w, h);
      return k;
    },
    poly(p, c) {
      k.fill(c);
      x.beginPath();
      p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
      x.closePath();
      x.fill();
      return k;
    },
    run(p, c, w) {
      k.line(c, w);
      x.beginPath();
      p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
      x.stroke();
      return k;
    },
    path(s, c) {
      k.fill(c);
      x.fill(new Path2D(s));
      return k;
    },
    trace(s, c, w) {
      k.line(c, w);
      x.stroke(new Path2D(s));
      return k;
    },
    ring(X, Y, r, c, w, a = 0, b = TAU) {
      k.line(c, w);
      x.beginPath();
      x.arc(X, Y, r, a, b);
      x.stroke();
      return k;
    },
    at(X, Y, t, s, f) {
      x.save();
      x.translate(X, Y);
      x.rotate(t);
      x.scale(s, s);
      f(k);
      x.restore();
      return k;
    },
    cut(s, f) {
      x.save();
      x.clip(new Path2D(s));
      f(k);
      x.restore();
      return k;
    },
  };
  return k;
}
const gem = (k, X, Y, s, t = 0) =>
  k.at(X, Y, t, s, () => {
    const top = [
      [-0.62, -0.42],
      [-0.3, -0.72],
      [0.3, -0.72],
      [0.62, -0.42],
    ];
    k.poly([...top, [0, 0.72]], 'wine');
    k.poly(
      [
        [-0.62, -0.42],
        [-0.3, -0.72],
        [-0.18, -0.42],
      ],
      'coral',
    )
      .poly(
        [
          [-0.3, -0.72],
          [0.3, -0.72],
          [0.18, -0.42],
          [-0.18, -0.42],
        ],
        'peach',
      )
      .poly(
        [
          [0.3, -0.72],
          [0.62, -0.42],
          [0.18, -0.42],
        ],
        'coral',
      )
      .poly(
        [
          [-0.62, -0.42],
          [-0.18, -0.42],
          [0, 0.72],
        ],
        'rust',
      )
      .poly(
        [
          [-0.18, -0.42],
          [0.18, -0.42],
          [0, 0.72],
        ],
        'coral',
      )
      .poly(
        [
          [0.18, -0.42],
          [0.62, -0.42],
          [0, 0.72],
        ],
        'wine',
      );
  });
const sunrays = (k, X, Y, r0, r1, n, c, t, w = 0.5) => {
  for (let i = 0; i < n; i++) {
    const a = ((i + t) / n) * TAU,
      d = (Math.PI / n) * w;
    k.poly(
      [
        [X + Math.cos(a - d) * r0, Y + Math.sin(a - d) * r0],
        [X + Math.cos(a - d) * r1, Y + Math.sin(a - d) * r1],
        [X + Math.cos(a + d) * r1, Y + Math.sin(a + d) * r1],
        [X + Math.cos(a + d) * r0, Y + Math.sin(a + d) * r0],
      ],
      c,
    );
  }
};
const cog = (k, X, Y, r, n, t, c, face, hub) => {
  const p = [];
  for (let i = 0; i < n; i++)
    for (const [a, q] of [
      [-0.27, 1],
      [-0.17, 1.16],
      [0.17, 1.16],
      [0.27, 1],
    ]) {
      const b = ((i + a + t) / n) * TAU;
      p.push([X + Math.cos(b) * r * q, Y + Math.sin(b) * r * q]);
    }
  k.poly(p, c);
  k.disc(X, Y, r * 0.74, face);
  for (let i = 0; i < 5; i++) {
    const b = (i / 5 + t / n) * TAU;
    k.disc(X + Math.cos(b) * r * 0.47, Y + Math.sin(b) * r * 0.47, r * 0.155, hub);
  }
  k.disc(X, Y, r * 0.2, hub);
};

export const ART = {
  // a part swapped while the machine runs
  reload(k, ax, ay, f) {
    const t = f * 0.5;
    k.box(-ax, -ay, 2 * ax, 2 * ay, 'bottle');
    k.disc(-0.02, -0.1, 0.92, 'moss');
    sunrays(k, -0.02, -0.1, 0.96, 3, 22, 'moss', t, 0.34);
    cog(k, -0.52, 0.46, 0.4, 12, t, 'cream', 'mint', 'bottle');
    cog(k, 0.5, 0.52, 0.34, 10, -t + 0.25, 'butter', 'cream', 'bottle');
    cog(k, -0.68, -0.44, 0.26, 8, -t, 'mint', 'cream', 'bottle');
    const Y = f ? -0.34 : -0.27;
    for (let i = 0; i < 12; i++) {
      const a = ((i + t) / 12) * TAU;
      k.run(
        [
          [0.03 + Math.cos(a) * 0.5, Y + Math.sin(a) * 0.5],
          [0.03 + Math.cos(a) * (i % 2 ? 0.57 : 0.63), Y + Math.sin(a) * (i % 2 ? 0.57 : 0.63)],
        ],
        'butter',
        0.034,
      );
    }
    cog(k, 0.03, Y, 0.33, 10, 0.1, 'coral', 'butter', 'wine');
    k.box(-0.02, -ay, 0.1, ay + Y - 0.2, 'cream').box(0.045, -ay, 0.035, ay + Y - 0.2, 'sand');
    k.trace(`M.03 ${Y - 0.22}v.12a.10 .10 0 1 1-.10 .10`, 'cream', 0.075);
    k.box(-ax, 0.93, 2 * ax, 2, 'night').box(-ax, 0.93, 2 * ax, 0.035, 'sand');
    for (let i = -6; i < 7; i++) k.disc(i * 0.24 + 0.1, 1.04, 0.026, 'sand');
  },
  // the plans, drawn after the house is up
  retro(k, ax, ay, f) {
    const m = 0.02,
      house = () => {
        k.poly(
          [
            [-0.62, -0.16],
            [0, -0.66],
            [0.62, -0.16],
          ],
          'coral',
        )
          .box(-0.5, -0.16, 1.0, 0.92, 'butter')
          .box(0.24, -0.7, 0.15, 0.34, 'wine')
          .box(-0.12, 0.34, 0.26, 0.42, 'wine')
          .box(-0.38, -0.02, 0.24, 0.24, 'sky')
          .box(0.2, -0.02, 0.24, 0.24, 'sky')
          .box(-0.38, 0.42, 0.16, 0.22, 'sky')
          .box(0.26, 0.42, 0.18, 0.22, 'sky')
          .poly(
            [
              [-0.62, -0.16],
              [0, -0.66],
              [0, -0.54],
              [-0.5, -0.13],
            ],
            'peach',
          );
        k.box(-0.5, 0.7, 1, 0.06, 'rust');
      };
    k.box(-ax, -ay, 2 * ax, 2 * ay, 'cream');
    k.disc(-0.62, -0.54, 0.2, 'coral');
    k.box(-ax, 0.76, 2 * ax, 2, 'moss');
    for (const [X, s] of [
      [-0.92, 1],
      [-1.18, 0.8],
      [-0.74, 0.6],
    ])
      k.egg(X, 0.76 - 0.22 * s, 0.13 * s, 0.26 * s, 'moss').box(X - 0.012, 0.5, 0.024, 0.3, 'bottle');
    house();
    k.cut(`M${m} ${-ay}H${ax}V${ay}H${m}z`, () => {
      k.box(m, -ay, 2 * ax, 2 * ay, 'cobalt');
      for (let i = -20; i < 21; i++) {
        k.box(-ax, i * 0.125, 2 * ax, 0.008, 'blue').box(i * 0.125, -ay, 0.008, 2 * ay, 'blue');
      }
      const w = 0.026,
        L = 'white';
      k.run(
        [
          [-0.62, -0.16],
          [0, -0.66],
          [0.62, -0.16],
          [-0.62, -0.16],
        ],
        L,
        w,
      )
        .run(
          [
            [0.5, -0.16],
            [0.5, 0.76],
            [-0.5, 0.76],
          ],
          L,
          w,
        )
        .run(
          [
            [0.24, -0.47],
            [0.24, -0.7],
            [0.39, -0.7],
            [0.39, -0.35],
          ],
          L,
          w,
        )
        .run(
          [
            [0.14, 0.76],
            [0.14, 0.34],
            [0, 0.34],
          ],
          L,
          w,
        );
      for (const [X, Y, a, b] of [
        [0.2, -0.02, 0.24, 0.24],
        [0.26, 0.42, 0.18, 0.22],
      ])
        k.run(
          [
            [X, Y],
            [X + a, Y],
            [X + a, Y + b],
            [X, Y + b],
            [X, Y],
          ],
          L,
          w,
        ).run(
          [
            [X + a / 2, Y],
            [X + a / 2, Y + b],
          ],
          L,
          w * 0.6,
        );
      k.run(
        [
          [0.62, -0.1],
          [0.62, 0.76],
        ],
        'butter',
        0.014,
      )
        .run(
          [
            [0.58, -0.1],
            [0.66, -0.1],
          ],
          'butter',
          0.014,
        )
        .run(
          [
            [0.58, 0.76],
            [0.66, 0.76],
          ],
          'butter',
          0.014,
        )
        .run(
          [
            [m, 0.88],
            [0.5, 0.88],
          ],
          'butter',
          0.014,
        )
        .run(
          [
            [0.5, 0.84],
            [0.5, 0.92],
          ],
          'butter',
          0.014,
        );
    });
    k.at(f ? 0.52 : 0.5, f ? 0.3 : 0.74, -0.62, 1, () => {
      k.poly(
        [
          [0, 0],
          [0.16, -0.055],
          [0.16, 0.055],
        ],
        'peach',
      )
        .poly(
          [
            [0, 0],
            [0.055, -0.019],
            [0.055, 0.019],
          ],
          'night',
        )
        .box(0.16, -0.055, 0.62, 0.11, 'butter')
        .box(0.16, -0.055, 0.62, 0.036, 'orange')
        .box(0.78, -0.055, 0.07, 0.11, 'sand')
        .box(0.85, -0.055, 0.09, 0.11, 'rose');
    });
  },
  // a chart with a ruby at the top of it
  plot(k, ax, ay, f) {
    k.box(-ax, -ay, 2 * ax, 2 * ay, 'butter');
    k.disc(0.42, -0.42, 0.74, 'orange');
    sunrays(k, 0.42, -0.42, 0.78, 3, 20, 'peach', f * 0.5, 0.42);
    const B = f ? [0.34, 0.62, 0.5, 0.92, 1.12] : [0.46, 0.48, 0.7, 0.8, 1.18],
      n = B.length;
    for (let i = 0; i < n; i++) {
      const X = -0.76 + i * 0.34,
        h = B[i];
      k.box(X, 0.7 - h, 0.24, h, ['wine', 'cobalt', 'bottle', 'wine', 'cobalt'][i]).box(
        X,
        0.7 - h,
        0.07,
        h,
        ['rust', 'blue', 'moss', 'rust', 'blue'][i],
      );
    }
    const P = B.map((h, i) => [-0.64 + i * 0.34, 0.7 - h - 0.13]);
    k.run(P, 'cream', 0.062);
    P.slice(0, 4).forEach(([X, Y]) => k.disc(X, Y, 0.062, 'cream').disc(X, Y, 0.032, 'coral'));
    k.box(-0.94, -0.86, 0.05, 1.61, 'night')
      .box(-0.94, 0.7, 1.88, 0.05, 'night')
      .poly(
        [
          [-1.0, -0.82],
          [-0.915, -0.98],
          [-0.83, -0.82],
        ],
        'night',
      )
      .poly(
        [
          [0.9, 0.64],
          [1.06, 0.725],
          [0.9, 0.81],
        ],
        'night',
      );
    for (let i = 0; i < 5; i++)
      k.box(-1.01, 0.42 - i * 0.28, 0.07, 0.035, 'night').box(-0.655 + i * 0.34, 0.75, 0.035, 0.07, 'night');
    gem(k, P[4][0], P[4][1] - 0.11, 0.34, f ? 0.1 : -0.06);
  },
  // the god of sample packages, with his snake and his parcel
  python(k, ax, ay, f) {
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
  // a surface that rolls like a sea, and a ruby coming up over it
  surface(k, ax, ay, f) {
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
  // midnight tea, and a C done up in ruby ribbon
  wrap(k, ax, ay, f) {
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
  // change
  change(k, ax, ay, f) {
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
  // a book, and the day coming up out of it
  preface(k, ax, ay, f) {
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
  // the studio's mark: a cracked bomb on an orange disc in an ivory ring
  bomb(k, ax, ay) {
    k.disc(0, 0, 0.985, 'ivory').disc(0, 0, 0.885, 'orange');
    k.disc(-0.08, 0.14, 0.58, 'ink');
    k.at(0.3, -0.36, 0.6, 1, () => {
      k.box(-0.19, -0.16, 0.38, 0.3, 'ink');
    });
    k.trace('M.40-.52C.50-.72 .66-.70 .70-.60', 'ink', 0.06);
    k.trace('M-.44 .02A.40 .40 0 0 1-.20-.24', 'sand', 0.05);
    k.run(
      [
        [0.3, -0.12],
        [0.2, 0.04],
        [0.06, 0.02],
        [-0.05, 0.2],
        [-0.2, 0.16],
        [-0.32, 0.34],
      ],
      'ivory',
      0.055,
    )
      .run(
        [
          [-0.05, 0.2],
          [0.06, 0.34],
        ],
        'ivory',
        0.04,
      )
      .run(
        [
          [0.2, 0.04],
          [0.3, 0.12],
        ],
        'ivory',
        0.035,
      );
  },
};
// draws a picture into a box of a sheet and says, for every cell, which two paints it needs; the sheet keeps the line between them
export const HIGH = {
  reload: { cream: 1.2, mint: 1.5, butter: 1.9, coral: 2.7, wine: 1.4, moss: 0.5, sand: 0.8, night: 0.3 },
  retro: { coral: 1.6, butter: 1.5, peach: 1.9, wine: 1.2, white: 0.5, orange: 2.6, moss: 0.4, sky: 0.8 },
  plot: {
    wine: 1.6,
    cobalt: 1.8,
    bottle: 1.5,
    rust: 1.8,
    cream: 2.2,
    coral: 2.6,
    orange: 0.5,
    night: 1,
    moss: 1.5,
    blue: 1.8,
  },
  python: {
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
  surface: {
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
  wrap: {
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
  change: {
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
  preface: { white: 2, cream: 2, sand: 1.9, wine: 1.2, butter: 1, coral: 0.7, peach: 0.4, bottle: 0.5 },
};
const RGB = PAL.map((h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)));
export function etch(name, f, r, sheet, cw, ch) {
  // r: the cells it fills; cw, ch: the size of a cell on the sheet, in dots
  const w = Math.round(r.w * cw),
    h = Math.round(r.h * ch),
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }),
    m = Math.min(w, h) / 2;
  x.translate(w / 2, h / 2);
  x.scale(m, m);
  ART[name](kit(x), w / 2 / m, h / 2 / m, f);
  const d = x.getImageData(0, 0, w, h).data,
    near = new Map(),
    SW = sheet.width,
    X0 = Math.round(r.x * cw),
    Y0 = Math.round(r.y * ch),
    out = new Uint8Array(r.w * r.h * 3),
    n = new Uint16Array(24); // each dot's nearest paint
  const which = (a, b, g) => {
    const k = ((a >> 2) << 12) | ((b >> 2) << 6) | (g >> 2);
    let v = near.get(k);
    if (v === undefined) {
      let best = 1e9;
      RGB.forEach((q, i) => {
        const e = (q[0] - a) ** 2 + (q[1] - b) ** 2 + (q[2] - g) ** 2;
        if (e < best) {
          best = e;
          v = i;
        }
      });
      near.set(k, v);
    }
    return v;
  };
  for (let j = 0; j < r.h; j++)
    for (let i = 0; i < r.w; i++) {
      const x0 = Math.round(i * cw),
        x1 = Math.min(w, Math.round((i + 1) * cw)),
        y0 = Math.round(j * ch),
        y1 = Math.min(h, Math.round((j + 1) * ch));
      n.fill(0);
      for (let y = y0; y < y1; y += 2)
        for (let q = x0; q < x1; q += 2) {
          const o = (q + y * w) * 4;
          n[which(d[o], d[o + 1], d[o + 2])]++;
        }
      let a = 0,
        b = -1;
      for (let q = 1; q < 24; q++) if (n[q] > n[a]) a = q;
      for (let q = 0; q < 24; q++) if (q !== a && n[q] > 1 && (b < 0 || n[q] > n[b])) b = q;
      const o3 = (i + j * r.w) * 3;
      if (b < 0) {
        out[o3] = a;
        out[o3 + 1] = a;
        out[o3 + 2] = 0;
        continue;
      }
      out[o3] = Math.min(a, b);
      out[o3 + 1] = Math.max(a, b);
      out[o3 + 2] = a < b ? 1 : 2;
      const A = RGB[out[o3]],
        B = RGB[out[o3 + 1]],
        u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]],
        l = u[0] ** 2 + u[1] ** 2 + u[2] ** 2;
      for (let y = y0; y < y1; y++)
        for (let q = x0; q < x1; q++) {
          const o = (q + y * w) * 4,
            t = ((d[o] - A[0]) * u[0] + (d[o + 1] - A[1]) * u[1] + (d[o + 2] - A[2]) * u[2]) / l,
            sx = X0 + q,
            sy = Y0 + y;
          if (sx >= 0 && sx < SW && sy >= 0 && sy < sheet.height)
            sheet.data[sx + sy * SW] = t <= 0 ? 0 : t >= 1 ? 255 : t * 255;
        }
    }
  return out;
}
