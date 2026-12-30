/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first and biggest doll, painted. Scarlet lacquer, a scarf full of flowers, dark hair, and room on her belly for a name.
import { sin, cos, PI, TAU } from './paintbox.js';
import {
  GOLD,
  CREAM,
  oval,
  down,
  glow,
  stroke,
  dots,
  bloom,
  peony,
  leaf,
  berry,
  bud,
  scroll,
  band,
  beads,
  scallops,
  cord,
  marks,
} from './flowers.js';

export const ROSE = ['#7c0f2c', '#e2344f', '#ff8d86', '#ffe3cf'],
  PALE = ['#b4532a', '#f7c690', '#fff0cf', '#ffffff'],
  FLAME = ['#8f1d12', '#ee5a24', '#ffa14e', '#ffe8b8'],
  LAKE = ['#0a3640', '#157383', '#4fb7b4', '#d2f4e2'],
  MOSS = ['#0c3527', '#1d7a4c', '#63b35c', '#d6ec9b'],
  PINE = ['#062a28', '#0f5a4a', '#2f9068', '#a9d98c'];

// Everybody here has the same warm skin and red cheeks. `w` and `h` are the half sizes of the opening of the scarf
export function face(
  c,
  x,
  y,
  w,
  h,
  { hair = '#2b1420', shine = '#a35a2c', lips = '#c1202f', brow = hair } = {},
) {
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.ellipse(0, 0, w, h, 0, 0, TAU);
  c.fillStyle = glow(c, -w * 0.25, -h * 0.25, h * 1.5, '#ffd9ae', '#f6ba88', '#dc8a58', '#b45f3a');
  c.fill();
  c.save();
  c.clip();
  // cheeks
  for (const s of [-1, 1]) {
    oval(
      c,
      s * w * 0.56,
      h * 0.3,
      w * 0.36,
      h * 0.3,
      glow(c, s * w * 0.56, h * 0.3, w * 0.36, '#ef4a3bcc', '#f05d4a80', '#f0604a00'),
    );
    dots(
      c,
      6,
      (i) => [s * w * 0.56 + cos((i / 6) * TAU) * w * 0.12, h * 0.3 + sin((i / 6) * TAU) * w * 0.12],
      w * 0.014,
      '#fff0d2c8',
    );
  }
  // hair, parted in the middle
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(s * -w * 0.02, -h * 1.1);
    c.bezierCurveTo(s * w * 0.02, -h * 0.62, s * w * 0.62, -h * 0.54, s * w * 0.8, h * 0.04);
    c.bezierCurveTo(s * w * 0.86, h * 0.26, s * w * 0.96, h * 0.3, s * w * 1.1, h * 0.34);
    c.lineTo(s * w * 1.2, -h * 1.2);
    c.closePath();
    c.fillStyle = hair;
    c.fill();
    for (let i = 0; i < 6; i++) {
      const k = i / 6;
      stroke(
        c,
        [
          s * w * (0.03 + k * 0.1),
          -h * (1.02 - k * 0.02),
          s * w * (0.12 + k * 0.5),
          -h * (0.68 + k * 0.14),
          s * w * (0.6 + k * 0.4),
          -h * (0.56 + k * 0.12),
          s * w * (0.84 + k * 0.14),
          h * (0.02 - k * 0.3),
        ],
        w * 0.022,
        shine,
        { full: 0.5 },
      );
    }
  }
  // the scarf throws its shade on her
  c.lineWidth = w * 0.2;
  c.strokeStyle = '#7a221c4d';
  c.beginPath();
  c.ellipse(0, h * 0.02, w * 1.04, h * 1.04, 0, PI * 0.98, TAU * 1.01);
  c.stroke();
  c.restore();
  // brows, lashes, nose and mouth. The eyes are beads that are glued on afterwards: see eyes() in crew.js
  for (const s of [-1, 1]) {
    stroke(c, [s * w * 0.14, -h * 0.25, s * w * 0.32, -h * 0.4, s * w * 0.56, -h * 0.22], h * 0.045, brow, {
      full: 0.45,
    });
    stroke(c, [s * w * 0.16, h * 0.02, s * w * 0.34, -h * 0.22, s * w * 0.55, h * 0.0], h * 0.05, '#4b1b22', {
      full: 0.6,
    });
    for (let i = 0; i < 3; i++)
      stroke(
        c,
        [
          s * w * (0.42 + i * 0.05),
          -h * (0.1 - i * 0.025),
          s * w * (0.52 + i * 0.04),
          -h * (0.13 - i * 0.035),
          s * w * (0.56 + i * 0.045),
          -h * (0.19 - i * 0.055),
        ],
        h * 0.028,
        '#4b1b22',
        { from: 1 },
      );
  }
  stroke(c, [-w * 0.045, h * 0.27, w * 0.01, h * 0.33, w * 0.07, h * 0.26], h * 0.028, '#b9533a', {
    full: 0.5,
  });
  c.fillStyle = lips;
  c.beginPath();
  c.moveTo(-w * 0.18, h * 0.5);
  c.bezierCurveTo(-w * 0.1, h * 0.42, -w * 0.04, h * 0.44, 0, h * 0.475);
  c.bezierCurveTo(w * 0.04, h * 0.44, w * 0.1, h * 0.42, w * 0.18, h * 0.5);
  c.bezierCurveTo(w * 0.1, h * 0.66, -w * 0.1, h * 0.66, -w * 0.18, h * 0.5);
  c.fill();
  stroke(c, [-w * 0.18, h * 0.5, 0, h * 0.56, w * 0.18, h * 0.5], h * 0.018, '#6c0d1e', {
    full: 0.5,
    from: 1,
    to: 1,
  });
  oval(c, -w * 0.045, h * 0.585, w * 0.045, h * 0.014, '#ff9f92c0');
  c.restore();
}

// a scarf's edge of gold round a face
export function trim(c, x, y, w, h, dark) {
  const ring = (k, t, ink) => {
    c.beginPath();
    c.ellipse(x, y, w * k, h * k, 0, 0, TAU);
    c.lineWidth = t;
    c.strokeStyle = ink;
    c.stroke();
  };
  const n = 34;
  dots(c, n, (i) => [x + cos((i / n) * TAU) * w * 1.13, y + sin((i / n) * TAU) * h * 1.12], w * 0.085, dark);
  dots(
    c,
    n,
    (i) => [x + cos((i / n) * TAU) * w * 1.125, y + sin((i / n) * TAU) * h * 1.115],
    w * 0.062,
    GOLD,
  );
  dots(c, n, (i) => [x + cos((i / n) * TAU) * w * 1.13, y + sin((i / n) * TAU) * h * 1.12], w * 0.022, dark);
  ring(1.045, w * 0.1, dark);
  ring(1.045, w * 0.062, GOLD);
  ring(0.995, w * 0.02, dark);
}

const RED = '#b8121f',
  DEEP = '#7d0a1c',
  DARK = '#4a0718';

// `name` leaves room for letters across the seam at `seam` px below her neck. Without it her belly is for the words of the page,
// which begin at `calm` px, and stays plain there
export const mother = (doll, { calm = 0 } = {}) =>
  function* ({ head, belly }) {
    const h = doll.head,
      b = doll.belly,
      seam = doll.down(doll.seam);
    yield* head((c, w, high, back) => {
      c.fillStyle = down(c, 0, high, '#e0372a', '#c81c22', '#9c0f20');
      c.fillRect(-w, 0, 2 * w, high);
      marks(c, w, 0, high, '#ffb089', 40);
      if (back) {
        for (const x of [-0.95, 0, 0.95]) {
          bloom(c, x * h, h * 1.35, h * 0.34, x, PALE, [GOLD, DEEP]);
          for (const s of [-1, 1]) leaf(c, x * h + s * h * 0.24, h * 1.5, h * 0.34, s * 2, PINE);
        }
      }
    });
    yield;
    yield* head((c, w, high, back) => {
      if (back) return;
      // a garland over the crown: she carries it like a hat
      const items = [
        [-1.36, 0.92, 0.3, -1.1, FLAME, 0],
        [-1.2, 1.62, 0.34, -1.6, PALE, 1],
        [-1.12, 2.22, 0.24, -1.9, ROSE, 0],
        [-0.72, 0.42, 0.26, -0.6, ROSE, 0],
        [0, 0.36, 0.36, 0, PALE, 1],
      ];
      for (const s of [1, -1]) {
        c.save();
        c.scale(s, 1);
        for (const [x, y, r, a] of [
          [-0.34, 0.5, 0.3, -1.9], [-0.42, 0.28, 0.26, -1.2], [-0.98, 0.62, 0.3, -2.3], [-1.02, 0.86, 0.32, -0.4],
          [-1.44, 1.24, 0.32, -0.2], [-0.98, 1.34, 0.24, 0.2], [-1.42, 1.92, 0.3, -0.7], [-0.99, 1.98, 0.24, 0.4], [-1.24, 2.0, 0.26, 3.4],
        ]) leaf(c, x * h, y * h, r * h, a, MOSS); // prettier-ignore
        c.restore();
      }
      for (const s of [1, -1])
        for (const [x, y, r, a, inks, big] of items) {
          if (!x && s < 0) continue;
          (big ? peony : bloom)(c, s * x * h, y * h, r * h, s * a, inks, [GOLD, DEEP]);
        }
      for (const s of [1, -1]) {
        for (const [x, y] of [
          [-0.45, 0.62],
          [-0.53, 0.52],
          [-0.4, 0.16],
          [-1.18, 0.6],
          [-1.24, 0.7],
          [-1.0, 1.7],
          [-0.93, 1.64],
        ])
          // prettier-ignore
          berry(c, s * x * h, y * h, h * 0.052, FLAME);
        scroll(c, s * 1.3 * h, 0.55 * h, h * 0.32, s * 0.3, GOLD, s);
      }
    });
    yield;
    yield* head((c, w, high, back) => {
      if (back) return;
      const y = h * 1.5,
        fw = h * 0.7,
        fh = h * 0.76;
      trim(c, 0, y, fw, fh, DARK);
      face(c, 0, y, fw, fh);
      // the knot
      for (const s of [-1, 1]) {
        stroke(c, [0, h * 2.42, s * h * 0.34, h * 2.24, s * h * 0.5, h * 2.52], h * 0.26, DARK, {
          full: 0.6,
        });
        stroke(c, [0, h * 2.42, s * h * 0.34, h * 2.25, s * h * 0.47, h * 2.5], h * 0.19, '#f0492d', {
          full: 0.6,
        });
        stroke(
          c,
          [s * h * 0.08, h * 2.37, s * h * 0.28, h * 2.28, s * h * 0.42, h * 2.4],
          h * 0.04,
          '#ffc08a',
          { full: 0.5 },
        );
      }
    });
    yield;
    yield* belly((c, w, high, back) => {
      c.fillStyle = down(c, 0, high, '#a50f1f', RED, '#b3111f', '#8b0b1d', '#6b081b');
      c.fillRect(-w, 0, 2 * w, high);
      marks(c, w, 0, high, '#ff8a6a', 60, 9);
      // the tails of the scarf
      if (!back) {
        for (const s of [-1, 1]) {
          stroke(c, [0, -h * 0.05, s * h * 0.2, h * 0.24, s * h * 0.62, h * 0.52], h * 0.32, DARK, {
            full: 0.75,
            to: 0.5,
          });
          stroke(c, [0, -h * 0.05, s * h * 0.2, h * 0.23, s * h * 0.6, h * 0.49], h * 0.25, '#e83c28', {
            full: 0.75,
            to: 0.5,
          });
          stroke(
            c,
            [s * h * 0.06, h * 0.05, s * h * 0.18, h * 0.24, s * h * 0.5, h * 0.4],
            h * 0.04,
            '#ffb27c',
            { full: 0.5 },
          );
          dots(c, 5, (i) => [s * h * (0.16 + i * 0.085), h * (0.2 + i * 0.062)], h * 0.022, CREAM);
        }
        oval(c, 0, h * 0.0, h * 0.17, h * 0.15, DARK);
        oval(
          c,
          0,
          -h * 0.01,
          h * 0.14,
          h * 0.12,
          glow(c, -h * 0.05, -h * 0.06, h * 0.2, '#ff9a5e', '#e83c28', '#9c0f20'),
        );
      }
    });
    yield;
    yield* belly((c, w, high, back) => {
      const y = seam;
      if (!calm) {
        // over the shoulders, two garlands that leave the front to the name
        for (const s of back ? [] : [1, -1]) {
          const X = (k) => s * k * b;
          for (const [x, dy, r, a] of [
            [0.98, 0.42, 0.22, -0.6],
            [1.2, 0.5, 0.24, 0.5],
            [0.98, 0.72, 0.2, -2.2],
            [1.42, 0.66, 0.2, 0.3],
            [1.3, 0.92, 0.22, 2.3],
            [1.02, 0.94, 0.18, -2.7],
          ])
            // prettier-ignore
            leaf(c, X(x), y * dy, b * r, s * a, MOSS);
          peony(c, X(1.18), y * 0.7, b * 0.2, s * 0.5, PALE);
          bloom(c, X(1.42), y * 0.42, b * 0.14, 0.4, FLAME, [GOLD, DEEP]);
          bloom(c, X(1.0), y * 0.5, b * 0.1, 0.4, LAKE, [GOLD, DEEP]);
          berry(c, X(0.92), y * 0.66, b * 0.026, FLAME);
          berry(c, X(0.88), y * 0.72, b * 0.026, FLAME);
          berry(c, X(1.44), y * 0.86, b * 0.03, FLAME);
          scroll(c, X(0.9), y * 0.4, b * 0.2, s * -0.7, GOLD, -s);
        }
      }
      band(c, w, y, 12, DARK);
      band(c, w, y - 4.2, 2.6, GOLD);
      band(c, w, y + 4.2, 2.6, GOLD);
      beads(c, w, y - 10, 1.9, 9, GOLD);
      beads(c, w, y + 10, 1.9, 9, GOLD);
      // the hem
      const foot = high - b * 0.36;
      if (foot > y + b * 0.3) {
        band(c, w, foot + b * 0.17, b * 0.34, '#5d0a20');
        const n = Math.round(w / (b * 0.2));
        for (let i = 0; i < n; i++) {
          const x = -w + ((i + 0.5) / n) * 2 * w;
          leaf(c, x - b * 0.02, foot + b * 0.2, b * 0.13, -1.25, PINE);
          leaf(c, x + b * 0.02, foot + b * 0.2, b * 0.13, 1.25, PINE);
          bloom(c, x, foot + b * 0.15, b * 0.082, 0.2, i % 2 ? PALE : FLAME, [GOLD, DEEP], 6);
        }
        cord(c, w, foot, b * 0.036, DARK, GOLD, '#fff2b0');
        scallops(c, w, foot + b * 0.03, b * 0.05, [GOLD, DEEP]);
        band(c, w, foot + b * 0.325, b * 0.02, GOLD);
      }
      if (!back && !calm) {
        // under the second half of the name
        const dy = (foot + y) / 2;
        for (const s of [1, -1]) {
          leaf(c, s * b * 1.06, dy + b * 0.12, b * 0.2, s * 0.7, MOSS);
          leaf(c, s * b * 1.12, dy + b * 0.1, b * 0.18, s * 2.0, MOSS);
          bloom(c, s * b * 1.12, dy, b * 0.13, 0.3, ROSE, [GOLD, DEEP]);
          bud(c, s * b * 0.98, dy - b * 0.13, b * 0.11, s * -0.5, PALE, MOSS);
          bloom(c, s * b * 1.42, dy + b * 0.02, b * 0.12, 0.3, PALE, [GOLD, DEEP]);
        }
      }
    });
    yield;
    if (calm)
      yield* belly((c, w, high, back) => {
        if (back) return;
        // round the words: a frame of gold with flowers at its shoulders
        const x = b * 1.24;
        for (const s of [1, -1]) {
          for (const [dx, dy, r, a] of [[1.14, 0.3, 0.2, -0.7], [1.36, 0.34, 0.2, 0.6], [1.16, 0.62, 0.18, -2.4], [1.4, 0.6, 0.2, 2.2]]) leaf(c, s * dx * b, dy * b, r * b, s * a, MOSS); // prettier-ignore
          peony(c, s * x, b * 0.46, b * 0.17, s * 0.4, PALE);
          bloom(c, s * b * 1.04, b * 0.27, b * 0.1, 0.2, FLAME, [GOLD, DEEP]);
          for (let y = calm + b * 0.4; y < seam - b * 0.3; y += b * 0.46) {
            leaf(c, s * x, y + b * 0.02, b * 0.16, s * 0.9, MOSS);
            leaf(c, s * x, y + b * 0.02, b * 0.16, s * -0.9, MOSS);
            bud(c, s * x, y, b * 0.12, s * 0.12, ROSE, MOSS);
            berry(c, s * x, y + b * 0.18, b * 0.022, FLAME);
          }
        }
      });
    yield;
  };
