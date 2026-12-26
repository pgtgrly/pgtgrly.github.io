/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A peacock, a tiger and a pair of eyes.
import {
  TAU,
  K,
  W,
  RED,
  VERM,
  ORG,
  YEL,
  GRN,
  DGR,
  LIM,
  TUR,
  COB,
  NAVY,
  SKY,
  mix,
  c,
  tone,
  at,
  clip,
  P,
  fill,
  line,
  rect,
  disc,
  down,
  glow,
  solid,
  dab,
  arcdab,
  spine,
} from './board.js';

/* birds and beasts */
export function feather(x, y, R, a = 0) {
  at(x, y, R, a, () => {
    disc(0, 0, 1.12, K, 1.42);
    disc(0, 0, 1, '#1b9a4d', 1.3);
    for (let i = 0; i < 9; i++) {
      const t = -Math.PI / 2 + (i - 4) * 0.5;
      dab(Math.cos(t) * 0.5, Math.sin(t) * 0.66, Math.cos(t) * 0.98, Math.sin(t) * 1.26, 0.07, 0, LIM);
    }
    disc(0, 0.1, 0.78, '#e2a417', 1);
    disc(0, 0.16, 0.6, TUR, 0.76);
    disc(0, 0.24, 0.42, NAVY, 0.52);
    disc(-0.12, -0.02, 0.1, '#fff');
    const p = new Path2D();
    p.ellipse(0, 0.1, 0.78, 1, 0, 0, TAU);
    solid(p, 120, 26, 90);
  });
}
export function peacock(x, y, s, flip = 1) {
  // stands on (x, y), about 1 tall, its tail falling away behind
  at(x, y, s * flip, 0, () => {
    const tail = [];
    for (let row = 0; row < 5; row++)
      for (let i = 0; i < 6 + row; i++) {
        const t = (i + 0.5 * (row % 2)) / (5 + row),
          a = mix(2.05, 3.02, t),
          R = 0.34 + row * 0.17;
        tail.push([-0.08 + Math.cos(a) * R * 1.25, -0.44 + Math.sin(a) * R * 1.12 + row * 0.025, a, row]);
      }
    const hull = P('M-.02 -.62C-.3 -.7 -.9 -.52 -1.22 -.2C-1.34 .02 -1.2 .4 -.9 .5C-.6 .56 -.24 .2 .06 -.3Z');
    line(hull, K, 0.05);
    fill(hull, DGR);
    for (let i = 0; i < 46; i++) {
      const a = mix(1.98, 3.1, i / 45),
        R = 1.06 + 0.1 * Math.sin(i * 2.3);
      dab(
        -0.02,
        -0.44,
        -0.08 + Math.cos(a) * R * 1.18,
        -0.42 + Math.sin(a) * R,
        0.012,
        0.05,
        i % 3 ? '#1c8d50' : LIM,
      );
    }
    for (const [X, Y, a, row] of tail.reverse())
      feather(X, Y, 0.052 + row * 0.007, a - Math.PI / 2 - 0.1 + Math.PI);
    for (const q of [0, 0.12]) {
      line(
        `M${-0.02 + q} -.24L${0.0 + q} -.02M${q} -.02l-.07 .02M${q} -.02l.09 .02M${q} -.02l.02 .035`,
        K,
        0.04,
      );
      line(`M${-0.02 + q} -.24L${0.0 + q} -.02M${q} -.02l-.07 .02M${q} -.02l.09 .02`, ORG, 0.02);
    }
    const b = spine([
      [-0.3, -0.5, 0.02],
      [-0.2, -0.44, 0.1],
      [-0.02, -0.38, 0.165],
      [0.12, -0.45, 0.15],
      [0.19, -0.6, 0.095],
      [0.19, -0.76, 0.066],
      [0.24, -0.9, 0.056],
      [0.3, -0.955, 0.068],
      [0.35, -0.955, 0.04],
    ]);
    line(b, K, 0.045);
    c.fillStyle = down(-1, 0.8, [0, SKY], [0.35, COB], [1, NAVY]);
    c.fill(b);
    clip(b, () => {
      for (let j = 0; j < 17; j++)
        for (let i = 0; i < 9; i++)
          arcdab(
            -0.14 + i * 0.062 + (j % 2) * 0.031,
            -0.86 + j * 0.043,
            0.036,
            0.2,
            Math.PI - 0.2,
            0.015,
            j % 3 === 0 ? '#7fe0ff' : TUR,
          );
      dab(0.07, -0.35, 0.16, -0.8, 0.02, -0.09, '#bdf3ff');
    });
    const wing = P(
      'M.12 -.5C-.04 -.6 -.28 -.56 -.42 -.42C-.3 -.26 -.04 -.22 .08 -.34C.13 -.4 .14 -.46 .12 -.5Z',
    );
    line(wing, K, 0.035);
    fill(wing, ORG);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 7 - j; i++) {
        const X = 0.05 - i * 0.062 - j * 0.03,
          Y = -0.49 + j * 0.055 + i * 0.012;
        arcdab(X, Y, 0.046, -0.2, Math.PI + 0.1, 0.032, [RED, YEL, W, VERM][j]);
        arcdab(X, Y, 0.046, 0.1, Math.PI - 0.2, 0.01, K);
      }
    fill('M.38 -.985L.49 -.945L.375 -.925Z', K);
    fill('M.385 -.972L.468 -.946L.38 -.934Z', YEL);
    disc(0.325, -0.965, 0.036, W, 0.026);
    disc(0.332, -0.965, 0.015, K);
    dab(0.27, -1, 0.37, -0.99, 0.008, -0.015, W);
    for (const [a, l] of [
      [-0.62, 0.14],
      [-0.34, 0.165],
      [-0.05, 0.175],
      [0.24, 0.16],
    ]) {
      const X = 0.285 + Math.sin(a) * l,
        Y = -1.0 - Math.cos(a) * l;
      line(`M.285 -1.0L${X} ${Y}`, K, 0.012);
      disc(X, Y, 0.03, K);
      disc(X, Y, 0.022, TUR);
      disc(X, Y, 0.01, YEL);
    }
  });
}
export function tiger(x, y, s) {
  at(x, y, s, 0, () => {
    const two = (f) => {
      for (const q of [-1, 1]) at(0, 0, q, 0, () => f(q), 1);
    };
    two(() => {
      disc(-0.6, -0.62, 0.27, K);
      disc(-0.6, -0.62, 0.23, ORG);
      disc(-0.6, -0.6, 0.14, '#3a1408');
      dab(-0.72, -0.55, -0.52, -0.7, 0.03, 0, W);
    });
    const head = P(
      'M0 -.82C.5 -.84 .84 -.5 .86 -.08C.96 .1 .92 .34 .7 .44C.6 .72 .3 .92 0 .94C-.3 .92 -.6 .72 -.7 .44C-.92 .34 -.96 .1 -.86 -.08C-.84 -.5 -.5 -.84 0 -.82Z',
    );
    line(head, K, 0.09);
    c.fillStyle = glow(0, -0.1, 1.05, [0, '#ffd23c'], [0.45, ORG], [1, '#c9430c']);
    c.fill(head);
    two(() => {
      for (let i = 0; i < 9; i++)
        dab(
          -0.86 + i * 0.03,
          0.02 + i * 0.055,
          -1.02 + i * 0.05,
          0.16 + i * 0.075,
          0.03,
          0.02,
          i % 2 ? W : YEL,
        );
      fill('M-.12 .2C-.5 .06 -.78 .2 -.66 .46C-.56 .72 -.2 .74 0 .6V.2Z', W);
      fill('M-.14 -.24C-.3 -.44 -.58 -.4 -.66 -.2C-.5 -.2 -.3 -.14 -.14 -.24Z', W);
      for (const [a, b, d, e, w, k] of [
        [-0.06, -0.8, -0.1, -0.42, 0.05, 0.02],
        [-0.2, -0.82, -0.26, -0.5, 0.06, 0.03],
        [-0.4, -0.76, -0.38, -0.52, 0.05, 0.03],
        [-0.86, -0.2, -0.6, -0.08, 0.05, -0.03],
        [-0.88, 0.02, -0.62, 0.04, 0.055, -0.03],
        [-0.84, 0.24, -0.58, 0.16, 0.05, 0.02],
        [-0.72, 0.46, -0.52, 0.32, 0.045, 0.02],
        [-0.6, 0.64, -0.42, 0.46, 0.045, 0.02],
        [-0.72, -0.44, -0.52, -0.32, 0.045, -0.02],
      ])
        dab(a, b, d, e, w, k, K);
      fill('M-.6 -.12C-.48 -.3 -.24 -.26 -.14 -.02C-.3 .06 -.5 .04 -.6 -.12Z', K);
      fill('M-.53 -.11C-.45 -.23 -.27 -.2 -.19 -.03C-.31 .02 -.46 .01 -.53 -.11Z', '#e9f25a');
      disc(-0.35, -0.1, 0.085, GRN);
      disc(-0.35, -0.1, 0.055, K);
      disc(-0.375, -0.13, 0.022, '#fff');
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 3; i++) disc(-0.26 - i * 0.1, 0.36 + j * 0.09 + i * 0.01, 0.017, K);
      for (let i = 0; i < 4; i++) dab(-0.3, 0.38 + i * 0.07, -1.12, 0.22 + i * 0.17, 0.012, -0.06, '#fff');
    });
    fill('M-.2 .12C-.1 .06 .1 .06 .2 .12C.18 .24 .06 .32 0 .34C-.06 .32 -.18 .24 -.2 .12Z', K);
    fill('M-.16 .13C-.08 .09 .08 .09 .16 .13C.13 .21 .05 .27 0 .29C-.05 .27 -.13 .21 -.16 .13Z', '#e8506c');
    dab(-0.1, 0.13, 0.1, 0.13, 0.016, 0.01, W);
    line('M0 .33V.44M-.36 .5C-.24 .62 -.06 .58 0 .44C.06 .58 .24 .62 .36 .5', K, 0.035);
    fill('M-.24 .6C-.1 .66 .1 .66 .24 .6C.18 .82 -.18 .82 -.24 .6Z', '#8d0f1d');
    for (const q of [-1, 1]) fill(`M${q * 0.17} .6l${q * 0.045} .02l${-q * 0.04} .12Z`, '#fff');
    disc(0, 0.77, 0.09, '#ff8fa3', 0.045);
  });
}
export function eyes(x, y, s, iris = '#7a3d10') {
  for (const q of [-1, 1])
    at(x + q * s * 1.12, y, s * q, 0, () => {
      const e = P('M-.92 .1C-.6 -.42 .28 -.52 1.02 .06C.44 .46 -.5 .5 -.92 .1Z');
      line(e, K, 0.12);
      fill(e, '#fffdf4');
      clip(e, () => {
        c.fillStyle = glow(0, -0.02, 0.42, [0, iris], [0.6, tone(iris, 0.3)], [0.92, K], [1, K]);
        c.beginPath();
        c.arc(0, -0.02, 0.42, 0, TAU);
        c.fill();
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * TAU;
          dab(
            Math.cos(a) * 0.18,
            Math.sin(a) * 0.18 - 0.02,
            Math.cos(a) * 0.36,
            Math.sin(a) * 0.36 - 0.02,
            0.015,
            0,
            YEL,
          );
        }
        disc(0, -0.02, 0.17, K);
        disc(-0.13, -0.15, 0.085, '#fff');
        disc(0.12, 0.1, 0.04, '#fff');
        rect(-1, -0.6, 2.2, 0.24, 'rgba(60,10,20,.25)');
      });
      line('M-.92 .1C-.6 -.42 .28 -.52 1.02 .06', K, 0.13);
      dab(0.8, -0.06, 1.42, -0.26, 0.07, 0.05, K);
      for (let i = 0; i < 7; i++) {
        const t = i / 6;
        dab(
          mix(-0.5, 0.92, t),
          -0.36 + Math.abs(t - 0.35) * 0.42,
          mix(-0.62, 1.16, t),
          -0.62 + Math.abs(t - 0.3) * 0.4,
          0.025,
          -0.02,
          K,
        );
      }
      dab(-1, -0.62, 1.3, -0.56, 0.13, -0.44, K);
      dab(-0.8, -0.68, 0.9, -0.72, 0.03, -0.34, tone(RED, -0.2));
    });
}
